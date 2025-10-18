// scripts/network-check.js
const { ethers } = require("hardhat");

/**
 * Script to check network connection and wallet configuration
 * before attempting multi-chain deployment
 */
async function main() {
  // Get available networks from hardhat config
  const networks = Object.keys(hre.config.networks).filter(
    name => name !== 'hardhat' && name !== 'localhost'
  );
  
  console.log(`Checking network connections for ${networks.length} networks...\n`);
  
  // Check each network
  for (const networkName of networks) {
    try {
      console.log(`----- Testing ${networkName} -----`);
      
      // Connect to the network
      await hre.changeNetwork(networkName);
      const provider = ethers.provider;
      
      // Get chain ID
      const chainId = (await provider.getNetwork()).chainId;
      console.log(`Chain ID: ${chainId}`);
      
      // Get block number to verify connection
      const blockNumber = await provider.getBlockNumber();
      console.log(`Current block number: ${blockNumber}`);
      
      // Check account setup
      const [account] = await ethers.getSigners();
      console.log(`Connected account: ${account.address}`);
      
      // Check balance
      const balance = await account.getBalance();
      console.log(`Balance: ${ethers.utils.formatEther(balance)} ETH/native token`);
      
      // Connection status
      if (balance.eq(0)) {
        console.log(`⚠️ WARNING: Account has no funds on ${networkName}\n`);
      } else {
        console.log(`✅ Connection to ${networkName} successful\n`);
      }
    } catch (error) {
      console.error(`❌ Failed to connect to ${networkName}:`, error.message);
      console.log("");
    }
  }
  
  console.log("Network check complete!");
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });