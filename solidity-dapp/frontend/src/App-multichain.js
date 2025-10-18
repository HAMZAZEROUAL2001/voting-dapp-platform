import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useWeb3Connection } from './utils/web3-multi-chain';
import NetworkSelector from './components/NetworkSelector';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
  const { 
    account, 
    contract, 
    chainId, 
    networkInfo, 
    availableNetworks,
    error: web3Error,
    loading: web3Loading,
    switchNetwork 
  } = useWeb3Connection();
  
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [sessionDetails, setSessionDetails] = useState(null);
  const [userRoles, setUserRoles] = useState({ isAdmin: false, isModerator: false });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chainParams, setChainParams] = useState(null);

  /**
   * Fetch chain-specific parameters
   */
  const fetchChainParameters = useCallback(async () => {
    if (!contract) return;
    
    try {
      const params = await contract.getChainParameters();
      setChainParams({
        gasLimit: params[0].toString(),
        voteFee: params[1],
        maxCandidates: params[2].toString(),
        maxVoters: params[3].toString(),
        chainId: params[4].toString()
      });
    } catch (err) {
      console.error("Error fetching chain parameters:", err);
    }
  }, [contract]);

  /**
   * Check user roles
   */
  const checkUserRoles = useCallback(async () => {
    if (!contract || !account) return;
    
    try {
      const DEFAULT_ADMIN_ROLE = await contract.DEFAULT_ADMIN_ROLE();
      const ADMIN_ROLE = await contract.ADMIN_ROLE();
      const MODERATOR_ROLE = await contract.MODERATOR_ROLE();
      
      const isDefaultAdmin = await contract.hasRole(DEFAULT_ADMIN_ROLE, account);
      const isAdmin = await contract.hasRole(ADMIN_ROLE, account);
      const isModerator = await contract.hasRole(MODERATOR_ROLE, account);
      
      setUserRoles({
        isAdmin: isDefaultAdmin || isAdmin,
        isModerator
      });
    } catch (err) {
      console.error("Error checking roles:", err);
    }
  }, [contract, account]);

  /**
   * Fetch all voting sessions
   */
  const fetchSessions = useCallback(async () => {
    if (!contract) return;
    
    setLoading(true);
    try {
      // Get session count - assuming we can track this
      // For now, we'll just try to fetch first 10 sessions
      const sessionsList = [];
      
      for (let i = 0; i < 10; i++) {
        try {
          const details = await contract.getVotingSessionDetails(i);
          sessionsList.push({
            id: i,
            name: details.name,
            votingType: details.votingType,
            startTime: new Date(details.startTime.toNumber() * 1000),
            endTime: new Date(details.endTime.toNumber() * 1000),
            isAnonymous: details.isAnonymous,
            stage: details.stage,
            totalVotes: details.totalVotes.toNumber(),
            candidateCount: details.candidateCount.toNumber()
          });
        } catch (err) {
          // Session doesn't exist, stop fetching
          break;
        }
      }
      
      setSessions(sessionsList);
    } catch (err) {
      console.error("Error fetching sessions:", err);
      setError("Erreur lors de la récupération des sessions");
    } finally {
      setLoading(false);
    }
  }, [contract]);

  /**
   * Fetch candidates for selected session
   */
  const fetchCandidates = useCallback(async (sessionId) => {
    if (!contract || sessionId === null) return;
    
    try {
      const candidateCount = await contract.getCandidateCount(sessionId);
      const candidatesList = [];
      
      for (let i = 0; i < candidateCount; i++) {
        const candidate = await contract.getCandidate(sessionId, i);
        candidatesList.push({
          id: candidate.id.toNumber(),
          name: candidate.name,
          metadata: candidate.metadata,
          voteCount: candidate.voteCount.toNumber()
        });
      }
      
      setCandidates(candidatesList);
    } catch (err) {
      console.error("Error fetching candidates:", err);
      setError("Erreur lors de la récupération des candidats");
    }
  }, [contract]);

  /**
   * Vote for a candidate
   */
  const handleVote = async (sessionId, candidateId) => {
    if (!contract || !chainParams) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const tx = await contract.vote(sessionId, candidateId, {
        value: chainParams.voteFee
      });
      
      await tx.wait();
      alert("Vote enregistré avec succès !");
      
      // Refresh data
      await fetchCandidates(sessionId);
    } catch (err) {
      console.error("Error voting:", err);
      setError(err.message || "Erreur lors du vote");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle network switch
   */
  const handleNetworkSwitch = async (targetChainId) => {
    setLoading(true);
    const success = await switchNetwork(targetChainId);
    if (!success) {
      setError("Échec du changement de réseau");
    }
    setLoading(false);
  };

  // Initialize data when contract is available
  useEffect(() => {
    if (contract && account) {
      fetchChainParameters();
      checkUserRoles();
      fetchSessions();
    }
  }, [contract, account, fetchChainParameters, checkUserRoles, fetchSessions]);

  // Fetch candidates when session is selected
  useEffect(() => {
    if (selectedSession !== null) {
      fetchCandidates(selectedSession);
    }
  }, [selectedSession, fetchCandidates]);

  // Get stage name
  const getStageName = (stage) => {
    const stages = ['Inscription', 'Vote', 'Révélation', 'Terminé'];
    return stages[stage] || 'Inconnu';
  };

  // Get voting type name
  const getVotingTypeName = (type) => {
    const types = ['Choix unique', 'Choix multiples', 'Vote classé', 'Vote pondéré'];
    return types[type] || 'Inconnu';
  };

  return (
    <Container className="mt-4 mb-5">
      {/* Header with Network Info */}
      <Row className="mb-4">
        <Col>
          <Card>
            <Card.Body>
              <Row className="align-items-center">
                <Col md={8}>
                  <h1 className="mb-0">🗳️ Système de Vote Multi-Chaîne</h1>
                  <p className="text-muted mb-0">
                    Plateforme de vote décentralisée et sécurisée
                  </p>
                </Col>
                <Col md={4} className="text-end">
                  {networkInfo && availableNetworks.length > 0 && (
                    <NetworkSelector
                      networks={availableNetworks}
                      currentChainId={chainId}
                      onNetworkSwitch={handleNetworkSwitch}
                    />
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Connection Status */}
      {web3Loading && (
        <Alert variant="info">
          <Spinner animation="border" size="sm" className="me-2" />
          Connexion en cours...
        </Alert>
      )}

      {web3Error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <strong>Erreur de connexion :</strong> {web3Error}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Account Info */}
      {account && networkInfo && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Body>
                <Row>
                  <Col md={6}>
                    <p className="mb-1">
                      <strong>Compte connecté :</strong>{' '}
                      <code>{account.substring(0, 6)}...{account.substring(38)}</code>
                    </p>
                    <p className="mb-0">
                      <strong>Réseau :</strong> {networkInfo.name}{' '}
                      {networkInfo.isTestnet && <Badge bg="warning">Testnet</Badge>}
                    </p>
                  </Col>
                  <Col md={6} className="text-end">
                    {userRoles.isAdmin && <Badge bg="danger" className="me-2">Admin</Badge>}
                    {userRoles.isModerator && <Badge bg="info">Modérateur</Badge>}
                  </Col>
                </Row>
                
                {chainParams && (
                  <Row className="mt-3">
                    <Col>
                      <small className="text-muted">
                        <strong>Paramètres de la chaîne :</strong>{' '}
                        Frais de vote: {window.ethers?.utils.formatEther(chainParams.voteFee)} {networkInfo.currency} | 
                        Max candidats: {chainParams.maxCandidates} | 
                        Max électeurs/lot: {chainParams.maxVoters}
                      </small>
                    </Col>
                  </Row>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Sessions List */}
      {contract && (
        <Row className="mb-4">
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Sessions de vote disponibles</h5>
              </Card.Header>
              <Card.Body>
                {loading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" />
                    <p className="mt-2">Chargement des sessions...</p>
                  </div>
                ) : sessions.length === 0 ? (
                  <p className="text-muted text-center py-4">
                    Aucune session de vote disponible pour le moment.
                  </p>
                ) : (
                  <Row>
                    {sessions.map((session) => (
                      <Col key={session.id} md={6} lg={4} className="mb-3">
                        <Card 
                          className={`h-100 ${selectedSession === session.id ? 'border-primary' : ''}`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => setSelectedSession(session.id)}
                        >
                          <Card.Body>
                            <h6>{session.name}</h6>
                            <p className="mb-1">
                              <Badge bg="secondary">{getVotingTypeName(session.votingType)}</Badge>
                              {' '}
                              <Badge bg={['warning', 'success', 'info', 'dark'][session.stage]}>
                                {getStageName(session.stage)}
                              </Badge>
                            </p>
                            <small className="text-muted">
                              Votes: {session.totalVotes} | Candidats: {session.candidateCount}
                            </small>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Candidates for Selected Session */}
      {selectedSession !== null && candidates.length > 0 && (
        <Row>
          <Col>
            <Card>
              <Card.Header>
                <h5 className="mb-0">Candidats</h5>
              </Card.Header>
              <Card.Body>
                <Row>
                  {candidates.map((candidate) => (
                    <Col key={candidate.id} md={6} lg={4} className="mb-3">
                      <Card>
                        <Card.Body>
                          <h6>{candidate.name}</h6>
                          {candidate.metadata && (
                            <p className="text-muted small">{candidate.metadata}</p>
                          )}
                          <p className="mb-2">
                            <strong>Votes :</strong> {candidate.voteCount}
                          </p>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleVote(selectedSession, candidate.id)}
                            disabled={loading}
                          >
                            {loading ? 'En cours...' : 'Voter'}
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Footer */}
      <Row className="mt-5">
        <Col className="text-center text-muted">
          <small>
            Système de vote décentralisé | Multi-chaîne | Sécurisé et transparent
          </small>
        </Col>
      </Row>
    </Container>
  );
}

export default App;
