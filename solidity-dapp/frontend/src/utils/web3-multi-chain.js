import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import VotingSystemABI from './VotingSystem.json';
import MultiChainVotingSystemABI from './MultiChainVotingSystem.json';
import contractAddresses from './contract-address.json';

// Supported networks configuration
const NETWORKS = {
  // Mainnets
  1: {
    name: 'Ethereum Mainnet',
    currency: 'ETH',
    explorerUrl: 'https://etherscan.io',
    rpcUrl: 'https://mainnet.infura.io/v3/your-infura-key', // Replace with your API key
    blockTime: 12, // seconds
    isTestnet: false
  },
  137: {
    name: 'Polygon',
    currency: 'MATIC',
    explorerUrl: 'https://polygonscan.com',
    rpcUrl: 'https://polygon-rpc.com',
    blockTime: 2,
    isTestnet: false
  },
  56: {
    name: 'Binance Smart Chain',
    currency: 'BNB',
    explorerUrl: 'https://bscscan.com',
    rpcUrl: 'https://bsc-dataseed.binance.org/',
    blockTime: 3,
    isTestnet: false
  },
  43114: {
    name: 'Avalanche C-Chain',
    currency: 'AVAX',
    explorerUrl: 'https://snowtrace.io',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    blockTime: 2,
    isTestnet: false
  },
  
  // Testnets
  11155111: {
    name: 'Sepolia Testnet',
    currency: 'ETH',
    explorerUrl: 'https://sepolia.etherscan.io',
    rpcUrl: 'https://rpc.sepolia.org',
    blockTime: 12,
    isTestnet: true
  },
  80001: {
    name: 'Mumbai Testnet',
    currency: 'MATIC',
    explorerUrl: 'https://mumbai.polygonscan.com',
    rpcUrl: 'https://rpc-mumbai.maticvigil.com',
    blockTime: 2,
    isTestnet: true
  },
  97: {
    name: 'BSC Testnet',
    currency: 'BNB',
    explorerUrl: 'https://testnet.bscscan.com',
    rpcUrl: 'https://data-seed-prebsc-1-s1.binance.org:8545/',
    blockTime: 3,
    isTestnet: true
  },
  
  // Development
  31337: {
    name: 'Hardhat Local',
    currency: 'ETH',
    explorerUrl: '',
    rpcUrl: 'http://localhost:8545',
    blockTime: 1,
    isTestnet: true
  }
};

/**
 * React hook for managing Web3 connections across multiple chains
 * @returns {Object} Web3 connection state and helper functions
 */
export function useWeb3Connection() {
  // State variables
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [availableNetworks, setAvailableNetworks] = useState([]);

  /**
   * Initialize Web3 connection
   * @returns {Promise<void>}
   */
  const connectWallet = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Check if MetaMask is installed
      if (!window.ethereum) {
        setError("MetaMask is not installed. Please install the MetaMask extension.");
        setLoading(false);
        return;
      }

      // Request account access
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      // Set connected account
      const selectedAccount = accounts[0];
      setAccount(selectedAccount);

      // Create Ethereum provider
      const ethersProvider = new ethers.BrowserProvider(window.ethereum);
      setProvider(ethersProvider);

      // Get network information
      const network = await ethersProvider.getNetwork();
      const currentChainId = Number(network.chainId);
      setChainId(currentChainId);
      
      // Get network details
      const currentNetwork = NETWORKS[currentChainId];
      setNetworkInfo(currentNetwork || { 
        name: `Unknown Network (${currentChainId})`,
        currency: 'ETH',
        isTestnet: false
      });
      
      // Check if contract is deployed on this chain
      await setupContract(ethersProvider, currentChainId, selectedAccount);
      
      // Build list of available networks where contract is deployed
      const networks = Object.keys(contractAddresses)
        .filter(id => contractAddresses[id]?.address)
        .map(id => ({
          chainId: Number(id),
          ...NETWORKS[id],
          contractAddress: contractAddresses[id].address
        }));
      
      setAvailableNetworks(networks);
      
    } catch (connectionError) {
      let errorMessage = "Error connecting to wallet";
      
      if (connectionError.code === 4001) {
        errorMessage = "You rejected the connection request";
      } else if (connectionError.code === -32002) {
        errorMessage = "A connection request is already pending. Please check MetaMask.";
      }

      setError(errorMessage);
      console.error("Connection error:", connectionError);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Setup contract instance for the current chain
   * @param {Object} provider - Ethers provider
   * @param {number} currentChainId - Current chain ID
   * @param {string} userAddress - Connected account address
   */
  const setupContract = async (provider, currentChainId, userAddress) => {
    try {
      // Check if contract is deployed on this chain
      const contractData = contractAddresses[currentChainId];
      
      if (!contractData || !contractData.address) {
        setError(`Voting contract is not deployed on ${NETWORKS[currentChainId]?.name || `Chain ID ${currentChainId}`}. 
          Please switch to a supported network.`);
        setContract(null);
        return;
      }
      
      // Get signer
      const signer = await provider.getSigner();
      
      // Create contract instance
      const contractABI = contractData.isMultiChain ? MultiChainVotingSystemABI : VotingSystemABI;
      const votingContract = new ethers.Contract(
        contractData.address, 
        contractABI.abi, 
        signer
      );
      
      // Verify contract connection
      try {
        // Try a read-only call to verify contract connectivity
        // This may need to be adjusted based on your contract's functions
        const chainInfo = await votingContract.getChainInfo();
        console.log("Connected to contract on chain:", chainInfo);
      } catch (contractError) {
        console.error("Contract connection error:", contractError);
        setError(`Error connecting to contract: ${contractError.message}. 
          Check if the contract is deployed and the address is correct.`);
        setContract(null);
        return;
      }
      
      setContract(votingContract);
    } catch (error) {
      console.error("Error setting up contract:", error);
      setError(`Failed to setup contract: ${error.message}`);
      setContract(null);
    }
  };

  /**
   * Switch to a different network
   * @param {number} targetChainId - Chain ID to switch to
   * @returns {Promise<boolean>} Success status
   */
  const switchNetwork = async (targetChainId) => {
    if (!window.ethereum) {
      setError("MetaMask is not installed");
      return false;
    }
    
    const targetChainIdHex = `0x${targetChainId.toString(16)}`;
    
    try {
      setLoading(true);
      // Request network switch
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainIdHex }]
      });
      
      // Network change will trigger chainChanged event, which reloads the page
      return true;
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          const network = NETWORKS[targetChainId];
          
          if (!network) {
            setError(`Network configuration not found for chain ID ${targetChainId}`);
            return false;
          }
          
          // Add the network to MetaMask
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: targetChainIdHex,
              chainName: network.name,
              nativeCurrency: {
                name: network.currency,
                symbol: network.currency,
                decimals: 18
              },
              rpcUrls: [network.rpcUrl],
              blockExplorerUrls: [network.explorerUrl]
            }]
          });
          
          // Try switching again
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: targetChainIdHex }]
          });
          
          return true;
        } catch (addError) {
          setError(`Failed to add network: ${addError.message}`);
          console.error("Failed to add network:", addError);
          return false;
        }
      } else {
        setError(`Failed to switch network: ${switchError.message}`);
        console.error("Failed to switch network:", switchError);
        return false;
      }
    } finally {
      setLoading(false);
    }
  };

  // Initialize connection on component mount
  useEffect(() => {
    // Attempt initial connection
    connectWallet();
    
    // Listen for account changes
    const handleAccountsChanged = (accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        connectWallet(); // Reconnect with new account
      } else {
        setAccount(null);
        setContract(null);
        setError("No account connected");
      }
    };

    // Listen for network changes
    const handleChainChanged = () => {
      window.location.reload();
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    // Cleanup listeners on unmount
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  return {
    account,
    provider,
    contract,
    chainId,
    networkInfo,
    availableNetworks,
    error,
    loading,
    connectWallet,
    switchNetwork
  };
}