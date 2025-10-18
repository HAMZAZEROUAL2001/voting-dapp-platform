// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title MultiChainVotingSystem
 * @dev A voting system contract designed to work efficiently across multiple chains
 * @author Hamza ZEROUAL
 * @notice This contract implements a flexible voting system with multi-chain optimizations
 */
contract MultiChainVotingSystem is AccessControl, ReentrancyGuard {
    using Counters for Counters.Counter;

    // Roles
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MODERATOR_ROLE = keccak256("MODERATOR_ROLE");
    
    // Chain-specific configurations
    uint256 public gasLimit;
    uint256 public voteFee;
    uint256 public maxCandidatesPerSession;
    uint256 public maxVotersPerBatch;

    // Voting session types
    enum VotingType { 
        SingleChoice,   // One vote per voter
        MultipleChoice, // Multiple votes allowed
        Ranked,         // Preferential voting
        Weighted        // Votes with different weights
    }

    // Voting session stages
    enum VotingStage {
        Registration,   // Registering candidates and voters
        Voting,         // Active voting period
        Revealing,      // For commit-reveal schemes
        Ended           // Voting has concluded
    }

    // Voting session structure
    struct VotingSession {
        string name;
        VotingType votingType;
        uint256 startTime;
        uint256 endTime;
        bool isAnonymous;
        VotingStage stage;
        uint256 totalVotes;
        mapping(uint256 => Candidate) candidates;
        Counters.Counter candidateCount;
        mapping(address => bool) voters;
        mapping(address => bool) hasVoted;
        mapping(address => bytes32) commitments; // For commit-reveal
    }

    // Candidate structure
    struct Candidate {
        uint256 id;
        string name;
        string metadata;
        uint256 voteCount;
    }

    // Sessions mapping and counter
    mapping(uint256 => VotingSession) public votingSessions;
    Counters.Counter private sessionCounter;
    
    // Events
    event VotingSessionCreated(uint256 indexed sessionId, string name, VotingType votingType);
    event CandidateAdded(uint256 indexed sessionId, uint256 candidateId, string name);
    event VoterRegistered(uint256 indexed sessionId, address voter);
    event VoteCast(uint256 indexed sessionId, address indexed voter);
    event VoteCommitted(uint256 indexed sessionId, address indexed voter);
    event VoteRevealed(uint256 indexed sessionId, address indexed voter, uint256 candidateId);
    event VotingSessionStageChanged(uint256 indexed sessionId, VotingStage newStage);
    event BatchProcessed(uint256 indexed sessionId, uint256 batchSize, uint256 gasUsed);

    /**
     * @dev Constructor to initialize the contract with chain-specific parameters
     * @param _admin Address of the admin
     * @param _chainSpecificParameter Parameter that varies based on deployment chain
     */
    constructor(
        address _admin,
        uint256 _chainSpecificParameter
    ) {
        _setupRole(DEFAULT_ADMIN_ROLE, _admin);
        _setupRole(ADMIN_ROLE, _admin);
        
        // Chain-specific configurations based on chain ID
        if (block.chainid == 137) { // Polygon
            gasLimit = 500000;
            voteFee = 0.0001 ether; // Much lower on Polygon
            maxCandidatesPerSession = 100;
            maxVotersPerBatch = 50;
        } else if (block.chainid == 56) { // BSC
            gasLimit = 450000;
            voteFee = 0.0005 ether; // Lower on BSC
            maxCandidatesPerSession = 80;
            maxVotersPerBatch = 40;
        } else if (block.chainid == 43114) { // Avalanche
            gasLimit = 700000;
            voteFee = 0.001 ether; // Lower on Avalanche
            maxCandidatesPerSession = 90;
            maxVotersPerBatch = 45;
        } else { // Ethereum or other chains
            gasLimit = 850000;
            voteFee = 0.005 ether; // Higher on Ethereum
            maxCandidatesPerSession = 50;
            maxVotersPerBatch = 25;
        }
        
        // Custom parameter override if needed
        if (_chainSpecificParameter > 0) {
            gasLimit = _chainSpecificParameter;
        }
    }

    /**
     * @dev Create a new voting session
     * @param _name Name of the voting session
     * @param _type Type of voting (single, multiple, ranked, weighted)
     * @param _duration Duration of the voting session in seconds
     * @param _isAnonymous Whether votes should be anonymous (commit-reveal)
     */
    function createVotingSession(
        string memory _name,
        VotingType _type,
        uint256 _duration,
        bool _isAnonymous
    ) external onlyRole(ADMIN_ROLE) returns (uint256) {
        uint256 sessionId = sessionCounter.current();
        sessionCounter.increment();
        
        VotingSession storage session = votingSessions[sessionId];
        session.name = _name;
        session.votingType = _type;
        session.startTime = block.timestamp;
        session.endTime = block.timestamp + _duration;
        session.isAnonymous = _isAnonymous;
        session.stage = VotingStage.Registration;
        
        emit VotingSessionCreated(sessionId, _name, _type);
        return sessionId;
    }

    /**
     * @dev Add a candidate to a voting session
     * @param _sessionId ID of the voting session
     * @param _name Name of the candidate
     * @param _metadata Additional information about the candidate
     */
    function addCandidate(
        uint256 _sessionId,
        string memory _name,
        string memory _metadata
    ) external onlyRole(ADMIN_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Registration, "Not in registration stage");
        require(session.candidateCount.current() < maxCandidatesPerSession, "Too many candidates");
        
        uint256 candidateId = session.candidateCount.current();
        session.candidateCount.increment();
        
        Candidate storage candidate = session.candidates[candidateId];
        candidate.id = candidateId;
        candidate.name = _name;
        candidate.metadata = _metadata;
        candidate.voteCount = 0;
        
        emit CandidateAdded(_sessionId, candidateId, _name);
    }

    /**
     * @dev Register a voter for a specific voting session
     * @param _sessionId ID of the voting session
     * @param _voter Address of the voter to register
     */
    function registerVoter(
        uint256 _sessionId,
        address _voter
    ) external onlyRole(MODERATOR_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Registration, "Not in registration stage");
        require(!session.voters[_voter], "Voter already registered");
        
        session.voters[_voter] = true;
        emit VoterRegistered(_sessionId, _voter);
    }

    /**
     * @dev Register multiple voters in a batch to save gas
     * @param _sessionId ID of the voting session
     * @param _voters Array of voter addresses to register
     */
    function batchRegisterVoters(
        uint256 _sessionId,
        address[] memory _voters
    ) external onlyRole(MODERATOR_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Registration, "Not in registration stage");
        require(_voters.length <= maxVotersPerBatch, "Batch too large");
        
        uint256 startGas = gasleft();
        
        for (uint256 i = 0; i < _voters.length; i++) {
            if (!session.voters[_voters[i]]) {
                session.voters[_voters[i]] = true;
                emit VoterRegistered(_sessionId, _voters[i]);
            }
        }
        
        uint256 gasUsed = startGas - gasleft();
        emit BatchProcessed(_sessionId, _voters.length, gasUsed);
    }

    /**
     * @dev Start the voting phase of a session
     * @param _sessionId ID of the voting session
     */
    function startVoting(uint256 _sessionId) external onlyRole(ADMIN_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Registration, "Not in registration stage");
        require(session.candidateCount.current() > 0, "No candidates registered");
        
        session.stage = VotingStage.Voting;
        emit VotingSessionStageChanged(_sessionId, VotingStage.Voting);
    }

    /**
     * @dev Cast a vote in a voting session
     * @param _sessionId ID of the voting session
     * @param _candidateId ID of the candidate to vote for
     */
    function vote(
        uint256 _sessionId,
        uint256 _candidateId
    ) external payable nonReentrant {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Voting, "Voting is not active");
        require(session.voters[msg.sender], "Not registered to vote");
        require(!session.hasVoted[msg.sender], "Already voted");
        require(_candidateId < session.candidateCount.current(), "Invalid candidate");
        require(!session.isAnonymous, "Session uses commit-reveal scheme");
        require(msg.value >= voteFee, "Insufficient vote fee");
        
        session.candidates[_candidateId].voteCount++;
        session.hasVoted[msg.sender] = true;
        session.totalVotes++;
        
        emit VoteCast(_sessionId, msg.sender);
    }

    /**
     * @dev Commit a vote hash for anonymous voting
     * @param _sessionId ID of the voting session
     * @param _commitment Hash of the vote (candidateId + secret)
     */
    function commitVote(
        uint256 _sessionId,
        bytes32 _commitment
    ) external payable nonReentrant {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Voting, "Voting is not active");
        require(session.voters[msg.sender], "Not registered to vote");
        require(!session.hasVoted[msg.sender], "Already voted");
        require(session.isAnonymous, "Session doesn't use commit-reveal");
        require(msg.value >= voteFee, "Insufficient vote fee");
        
        session.commitments[msg.sender] = _commitment;
        session.hasVoted[msg.sender] = true;
        
        emit VoteCommitted(_sessionId, msg.sender);
    }

    /**
     * @dev Start the revealing phase for anonymous voting
     * @param _sessionId ID of the voting session
     */
    function startRevealing(uint256 _sessionId) external onlyRole(ADMIN_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Voting, "Not in voting stage");
        require(session.isAnonymous, "Not an anonymous session");
        require(block.timestamp >= session.endTime, "Voting period not ended");
        
        session.stage = VotingStage.Revealing;
        emit VotingSessionStageChanged(_sessionId, VotingStage.Revealing);
    }

    /**
     * @dev Reveal a previously committed vote
     * @param _sessionId ID of the voting session
     * @param _candidateId ID of the candidate voted for
     * @param _secret Secret used in the commitment
     */
    function revealVote(
        uint256 _sessionId,
        uint256 _candidateId,
        bytes32 _secret
    ) external nonReentrant {
        VotingSession storage session = votingSessions[_sessionId];
        require(session.stage == VotingStage.Revealing, "Not in revealing stage");
        require(_candidateId < session.candidateCount.current(), "Invalid candidate");
        
        bytes32 commitment = keccak256(abi.encodePacked(_candidateId, _secret, msg.sender));
        require(session.commitments[msg.sender] == commitment, "Invalid revelation");
        
        session.candidates[_candidateId].voteCount++;
        session.totalVotes++;
        
        emit VoteRevealed(_sessionId, msg.sender, _candidateId);
    }

    /**
     * @dev End a voting session
     * @param _sessionId ID of the voting session
     */
    function endVotingSession(uint256 _sessionId) external onlyRole(ADMIN_ROLE) {
        VotingSession storage session = votingSessions[_sessionId];
        
        // For normal voting, require voting phase and time ended
        if (!session.isAnonymous) {
            require(session.stage == VotingStage.Voting, "Not in voting stage");
            require(block.timestamp >= session.endTime, "Voting period not ended");
        } 
        // For anonymous voting, require revealing phase
        else {
            require(session.stage == VotingStage.Revealing, "Not in revealing stage");
        }
        
        session.stage = VotingStage.Ended;
        emit VotingSessionStageChanged(_sessionId, VotingStage.Ended);
    }

    /**
     * @dev Get candidate information
     * @param _sessionId ID of the voting session
     * @param _candidateId ID of the candidate
     * @return id, name, metadata, and vote count
     */
    function getCandidate(
        uint256 _sessionId,
        uint256 _candidateId
    ) external view returns (uint256 id, string memory name, string memory metadata, uint256 voteCount) {
        VotingSession storage session = votingSessions[_sessionId];
        require(_candidateId < session.candidateCount.current(), "Invalid candidate");
        
        Candidate storage candidate = session.candidates[_candidateId];
        return (candidate.id, candidate.name, candidate.metadata, candidate.voteCount);
    }

    /**
     * @dev Get the number of candidates in a voting session
     * @param _sessionId ID of the voting session
     * @return Number of candidates
     */
    function getCandidateCount(uint256 _sessionId) external view returns (uint256) {
        return votingSessions[_sessionId].candidateCount.current();
    }

    /**
     * @dev Check if an address is registered as a voter
     * @param _sessionId ID of the voting session
     * @param _voter Address to check
     * @return true if registered, false otherwise
     */
    function isVoterRegistered(uint256 _sessionId, address _voter) external view returns (bool) {
        return votingSessions[_sessionId].voters[_voter];
    }

    /**
     * @dev Check if an address has voted
     * @param _sessionId ID of the voting session
     * @param _voter Address to check
     * @return true if voted, false otherwise
     */
    function hasVoted(uint256 _sessionId, address _voter) external view returns (bool) {
        return votingSessions[_sessionId].hasVoted[_voter];
    }

    /**
     * @dev Get voting session details
     * @param _sessionId ID of the voting session
     * @return name, votingType, startTime, endTime, isAnonymous, stage, totalVotes, candidateCount
     */
    function getVotingSessionDetails(uint256 _sessionId) external view returns (
        string memory name,
        VotingType votingType,
        uint256 startTime,
        uint256 endTime,
        bool isAnonymous,
        VotingStage stage,
        uint256 totalVotes,
        uint256 candidateCount
    ) {
        VotingSession storage session = votingSessions[_sessionId];
        return (
            session.name,
            session.votingType,
            session.startTime,
            session.endTime,
            session.isAnonymous,
            session.stage,
            session.totalVotes,
            session.candidateCount.current()
        );
    }

    /**
     * @dev Get the chain-specific parameters
     * @return gasLimit, voteFee, maxCandidatesPerSession, maxVotersPerBatch, chainId
     */
    function getChainParameters() external view returns (
        uint256, uint256, uint256, uint256, uint256
    ) {
        return (gasLimit, voteFee, maxCandidatesPerSession, maxVotersPerBatch, block.chainid);
    }

    /**
     * @dev Withdraw collected fees (admin only)
     */
    function withdrawFees() external onlyRole(DEFAULT_ADMIN_ROLE) {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(msg.sender).transfer(balance);
    }
}