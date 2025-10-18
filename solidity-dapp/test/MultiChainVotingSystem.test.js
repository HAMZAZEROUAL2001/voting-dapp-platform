const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("MultiChainVotingSystem", function () {
  let votingSystem;
  let admin, moderator, voter1, voter2, voter3;
  
  beforeEach(async function () {
    // Get signers
    [admin, moderator, voter1, voter2, voter3] = await ethers.getSigners();
    
    // Deploy contract
    const MultiChainVotingSystem = await ethers.getContractFactory("MultiChainVotingSystem");
    votingSystem = await MultiChainVotingSystem.deploy(admin.address, 0);
    await votingSystem.deployed();
    
    // Grant MODERATOR_ROLE to moderator
    const MODERATOR_ROLE = await votingSystem.MODERATOR_ROLE();
    await votingSystem.grantRole(MODERATOR_ROLE, moderator.address);
  });

  describe("Deployment", function () {
    it("Should set the correct admin", async function () {
      const DEFAULT_ADMIN_ROLE = await votingSystem.DEFAULT_ADMIN_ROLE();
      expect(await votingSystem.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("Should set chain-specific parameters correctly", async function () {
      const [gasLimit, voteFee, maxCandidates, maxVoters, chainId] = await votingSystem.getChainParameters();
      
      // Hardhat local network should use default Ethereum settings
      expect(gasLimit).to.equal(850000);
      expect(voteFee).to.equal(ethers.utils.parseEther("0.005"));
      expect(maxCandidates).to.equal(50);
      expect(maxVoters).to.equal(25);
      expect(chainId).to.equal(31337); // Hardhat chain ID
    });
  });

  describe("Voting Session Creation", function () {
    it("Should create a new voting session", async function () {
      const duration = 86400; // 1 day
      
      await expect(
        votingSystem.createVotingSession(
          "Test Election",
          0, // SingleChoice
          duration,
          false // not anonymous
        )
      ).to.emit(votingSystem, "VotingSessionCreated")
        .withArgs(0, "Test Election", 0);
      
      const details = await votingSystem.getVotingSessionDetails(0);
      expect(details.name).to.equal("Test Election");
      expect(details.votingType).to.equal(0);
      expect(details.isAnonymous).to.be.false;
    });

    it("Should only allow admin to create sessions", async function () {
      await expect(
        votingSystem.connect(voter1).createVotingSession(
          "Unauthorized Election",
          0,
          86400,
          false
        )
      ).to.be.reverted;
    });
  });

  describe("Candidate Management", function () {
    beforeEach(async function () {
      // Create a voting session
      await votingSystem.createVotingSession("Test Election", 0, 86400, false);
    });

    it("Should add candidates to a session", async function () {
      await expect(
        votingSystem.addCandidate(0, "Candidate 1", "Description 1")
      ).to.emit(votingSystem, "CandidateAdded")
        .withArgs(0, 0, "Candidate 1");
      
      const candidate = await votingSystem.getCandidate(0, 0);
      expect(candidate.name).to.equal("Candidate 1");
      expect(candidate.metadata).to.equal("Description 1");
      expect(candidate.voteCount).to.equal(0);
    });

    it("Should prevent adding candidates after registration stage", async function () {
      await votingSystem.addCandidate(0, "Candidate 1", "Description 1");
      await votingSystem.startVoting(0);
      
      await expect(
        votingSystem.addCandidate(0, "Candidate 2", "Description 2")
      ).to.be.revertedWith("Not in registration stage");
    });
  });

  describe("Voter Registration", function () {
    beforeEach(async function () {
      await votingSystem.createVotingSession("Test Election", 0, 86400, false);
      await votingSystem.addCandidate(0, "Candidate 1", "Description 1");
      await votingSystem.addCandidate(0, "Candidate 2", "Description 2");
    });

    it("Should register a single voter", async function () {
      await expect(
        votingSystem.connect(moderator).registerVoter(0, voter1.address)
      ).to.emit(votingSystem, "VoterRegistered")
        .withArgs(0, voter1.address);
      
      expect(await votingSystem.isVoterRegistered(0, voter1.address)).to.be.true;
    });

    it("Should batch register multiple voters", async function () {
      const voters = [voter1.address, voter2.address, voter3.address];
      
      await votingSystem.connect(moderator).batchRegisterVoters(0, voters);
      
      expect(await votingSystem.isVoterRegistered(0, voter1.address)).to.be.true;
      expect(await votingSystem.isVoterRegistered(0, voter2.address)).to.be.true;
      expect(await votingSystem.isVoterRegistered(0, voter3.address)).to.be.true;
    });

    it("Should only allow moderator to register voters", async function () {
      await expect(
        votingSystem.connect(voter1).registerVoter(0, voter2.address)
      ).to.be.reverted;
    });
  });

  describe("Voting Process", function () {
    beforeEach(async function () {
      // Create session, add candidates, register voters
      await votingSystem.createVotingSession("Test Election", 0, 86400, false);
      await votingSystem.addCandidate(0, "Candidate 1", "Description 1");
      await votingSystem.addCandidate(0, "Candidate 2", "Description 2");
      await votingSystem.connect(moderator).registerVoter(0, voter1.address);
      await votingSystem.connect(moderator).registerVoter(0, voter2.address);
      await votingSystem.startVoting(0);
    });

    it("Should allow registered voters to vote", async function () {
      const voteFee = ethers.utils.parseEther("0.005");
      
      await expect(
        votingSystem.connect(voter1).vote(0, 0, { value: voteFee })
      ).to.emit(votingSystem, "VoteCast")
        .withArgs(0, voter1.address);
      
      expect(await votingSystem.hasVoted(0, voter1.address)).to.be.true;
      
      const candidate = await votingSystem.getCandidate(0, 0);
      expect(candidate.voteCount).to.equal(1);
    });

    it("Should prevent double voting", async function () {
      const voteFee = ethers.utils.parseEther("0.005");
      
      await votingSystem.connect(voter1).vote(0, 0, { value: voteFee });
      
      await expect(
        votingSystem.connect(voter1).vote(0, 1, { value: voteFee })
      ).to.be.revertedWith("Already voted");
    });

    it("Should prevent unregistered voters from voting", async function () {
      const voteFee = ethers.utils.parseEther("0.005");
      
      await expect(
        votingSystem.connect(voter3).vote(0, 0, { value: voteFee })
      ).to.be.revertedWith("Not registered to vote");
    });

    it("Should require sufficient vote fee", async function () {
      const insufficientFee = ethers.utils.parseEther("0.001");
      
      await expect(
        votingSystem.connect(voter1).vote(0, 0, { value: insufficientFee })
      ).to.be.revertedWith("Insufficient vote fee");
    });
  });

  describe("Anonymous Voting (Commit-Reveal)", function () {
    let sessionId;
    const voteFee = ethers.utils.parseEther("0.005");

    beforeEach(async function () {
      // Create anonymous session
      await votingSystem.createVotingSession("Secret Election", 0, 3600, true);
      sessionId = 0;
      
      await votingSystem.addCandidate(sessionId, "Candidate A", "Description A");
      await votingSystem.addCandidate(sessionId, "Candidate B", "Description B");
      await votingSystem.connect(moderator).registerVoter(sessionId, voter1.address);
      await votingSystem.startVoting(sessionId);
    });

    it("Should commit a vote hash", async function () {
      const candidateId = 0;
      const secret = ethers.utils.formatBytes32String("my-secret");
      const commitment = ethers.utils.solidityKeccak256(
        ["uint256", "bytes32", "address"],
        [candidateId, secret, voter1.address]
      );

      await expect(
        votingSystem.connect(voter1).commitVote(sessionId, commitment, { value: voteFee })
      ).to.emit(votingSystem, "VoteCommitted")
        .withArgs(sessionId, voter1.address);
    });

    it("Should reveal vote correctly", async function () {
      const candidateId = 1;
      const secret = ethers.utils.formatBytes32String("my-secret");
      const commitment = ethers.utils.solidityKeccak256(
        ["uint256", "bytes32", "address"],
        [candidateId, secret, voter1.address]
      );

      // Commit vote
      await votingSystem.connect(voter1).commitVote(sessionId, commitment, { value: voteFee });
      
      // Advance time past voting period
      await time.increase(3601);
      
      // Start revealing phase
      await votingSystem.startRevealing(sessionId);
      
      // Reveal vote
      await expect(
        votingSystem.connect(voter1).revealVote(sessionId, candidateId, secret)
      ).to.emit(votingSystem, "VoteRevealed")
        .withArgs(sessionId, voter1.address, candidateId);
      
      const candidate = await votingSystem.getCandidate(sessionId, candidateId);
      expect(candidate.voteCount).to.equal(1);
    });

    it("Should reject invalid revelation", async function () {
      const candidateId = 0;
      const secret = ethers.utils.formatBytes32String("my-secret");
      const wrongSecret = ethers.utils.formatBytes32String("wrong-secret");
      const commitment = ethers.utils.solidityKeccak256(
        ["uint256", "bytes32", "address"],
        [candidateId, secret, voter1.address]
      );

      await votingSystem.connect(voter1).commitVote(sessionId, commitment, { value: voteFee });
      await time.increase(3601);
      await votingSystem.startRevealing(sessionId);
      
      await expect(
        votingSystem.connect(voter1).revealVote(sessionId, candidateId, wrongSecret)
      ).to.be.revertedWith("Invalid revelation");
    });
  });

  describe("Session Finalization", function () {
    beforeEach(async function () {
      await votingSystem.createVotingSession("Test Election", 0, 3600, false);
      await votingSystem.addCandidate(0, "Candidate 1", "Description 1");
      await votingSystem.addCandidate(0, "Candidate 2", "Description 2");
      await votingSystem.connect(moderator).registerVoter(0, voter1.address);
      await votingSystem.connect(moderator).registerVoter(0, voter2.address);
      await votingSystem.startVoting(0);
      
      const voteFee = ethers.utils.parseEther("0.005");
      await votingSystem.connect(voter1).vote(0, 0, { value: voteFee });
      await votingSystem.connect(voter2).vote(0, 1, { value: voteFee });
    });

    it("Should end voting session after time expires", async function () {
      await time.increase(3601);
      
      await expect(
        votingSystem.endVotingSession(0)
      ).to.emit(votingSystem, "VotingSessionStageChanged")
        .withArgs(0, 3); // VotingStage.Ended
      
      const details = await votingSystem.getVotingSessionDetails(0);
      expect(details.stage).to.equal(3);
    });

    it("Should not allow ending before time expires", async function () {
      await expect(
        votingSystem.endVotingSession(0)
      ).to.be.revertedWith("Voting period not ended");
    });
  });

  describe("Fee Withdrawal", function () {
    beforeEach(async function () {
      await votingSystem.createVotingSession("Test Election", 0, 86400, false);
      await votingSystem.addCandidate(0, "Candidate 1", "Description 1");
      await votingSystem.connect(moderator).registerVoter(0, voter1.address);
      await votingSystem.startVoting(0);
      
      const voteFee = ethers.utils.parseEther("0.005");
      await votingSystem.connect(voter1).vote(0, 0, { value: voteFee });
    });

    it("Should allow admin to withdraw fees", async function () {
      const initialBalance = await ethers.provider.getBalance(admin.address);
      
      const tx = await votingSystem.withdrawFees();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed.mul(receipt.effectiveGasPrice);
      
      const finalBalance = await ethers.provider.getBalance(admin.address);
      const expectedBalance = initialBalance.add(ethers.utils.parseEther("0.005")).sub(gasUsed);
      
      expect(finalBalance).to.be.closeTo(expectedBalance, ethers.utils.parseEther("0.0001"));
    });

    it("Should only allow admin to withdraw fees", async function () {
      await expect(
        votingSystem.connect(voter1).withdrawFees()
      ).to.be.reverted;
    });
  });
});
