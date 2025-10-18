// scripts/deploy-multi-chain.js
const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

/**
 * Main deployment function for multi-chain deployment
 * Deploys the MultiChainVotingSystem contract to multiple networks
 */
async function main() {
  // Define target networks
  const networks = [
    { 
      name: "polygon", 
      chainId: 137, 
      rpc: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
      chainSpecificParam: 500000 
    },
    { 
      name: "avalanche", 
      chainId: 43114, 
      rpc: process.env.AVALANCHE_RPC_URL || "https://api.avax.network/ext/bc/C/rpc",
      chainSpecificParam: 700000 
    },
    { 
      name: "bsc", 
      chainId: 56, 
      rpc: process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org/",
      chainSpecificParam: 450000 
    },
    // Add more networks here as needed
  ];
  
  // Get deployer wallet
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);
  
  // Iterate through each network and deploy
  for (const network of networks) {
    try {
      console.log(`\n----- Deploying to ${network.name} (Chain ID: ${network.chainId}) -----`);
      
      // Configure provider for this network
      const provider = new ethers.providers.JsonRpcProvider(network.rpc);
      const deployerWithProvider = new ethers.Wallet(process.env.PRIVATE_KEY || deployer.privateKey, provider);
      
      // Log balance
      const balance = await deployerWithProvider.getBalance();
      console.log(`Account balance: ${ethers.utils.formatEther(balance)} native tokens`);
      
      // Check if balance is sufficient
      if (balance.eq(0)) {
        console.log(`Insufficient balance on ${network.name}. Skipping...`);
        continue;
      }
      
      // Deploy contract
      console.log("Deploying MultiChainVotingSystem...");
      const MultiChainVotingSystem = await ethers.getContractFactory("MultiChainVotingSystem", deployerWithProvider);
      const votingSystem = await MultiChainVotingSystem.deploy(
        deployerWithProvider.address, 
        network.chainSpecificParam
      );
      
      // Wait for deployment and log
      await votingSystem.deployed();
      console.log(`MultiChainVotingSystem deployed to ${network.name} at: ${votingSystem.address}`);
      
      // Save the contract address
      updateContractAddresses(network.chainId, network.name, votingSystem.address);
      
      // Verify if on supported network
      if (['polygon', 'bsc', 'avalanche'].includes(network.name)) {
        console.log(`\nTo verify on ${network.name}scan:`);
        console.log(`npx hardhat verify --network ${network.name} ${votingSystem.address} ${deployerWithProvider.address} ${network.chainSpecificParam}`);
      }
    } catch (error) {
      console.error(`Error deploying to ${network.name}:`, error);
    }
  }
}

/**
 * Update contract addresses in config file
 * @param {number} chainId - Blockchain network ID
 * @param {string} networkName - Human readable network name
 * @param {string} address - Deployed contract address
 */
function updateContractAddresses(chainId, networkName, address) {
  const configPath = path.join(__dirname, '../frontend/src/utils/contract-address.json');
  
  // Ensure directory exists
  const dir = path.dirname(configPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Read existing config or create new one
  let config = {};
  if (fs.existsSync(configPath)) {
    try {
      const fileContent = fs.readFileSync(configPath, 'utf8');
      config = JSON.parse(fileContent);
    } catch (error) {
      console.error('Error reading contract-address.json:', error);
    }
  }
  
  // Update config with new address
  config[chainId] = {
    address,
    networkName
  };
  
  // Write updated config back to file
  fs.writeFileSync(
    configPath, 
    JSON.stringify(config, null, 2), 
    'utf8'
  );
  
  console.log(`Updated contract-address.json for chain ID ${chainId} (${networkName})`);
}

// Execute deployment
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });