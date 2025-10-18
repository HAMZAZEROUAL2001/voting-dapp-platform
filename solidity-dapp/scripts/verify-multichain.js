// scripts/verify-multichain.js
const hre = require("hardhat");
const fs = require('fs');
const path = require('path');

/**
 * Verifies deployed MultiChainVotingSystem contracts on multiple chains
 * using the configured explorer APIs
 */
async function main() {
  // Load contract-address.json
  const addressesPath = path.join(__dirname, '../frontend/src/utils/contract-address.json');
  let contractAddresses;
  
  try {
    contractAddresses = JSON.parse(fs.readFileSync(addressesPath, 'utf8'));
  } catch (error) {
    console.error("Error loading contract addresses:", error);
    return;
  }

  // Networks to verify contracts on
  const networks = [
    { name: "ethereum", chainId: 1 },
    { name: "polygon", chainId: 137 },
    { name: "bsc", chainId: 56 },
    { name: "avalanche", chainId: 43114 },
    { name: "sepolia", chainId: 11155111 },
    { name: "mumbai", chainId: 80001 },
    { name: "bscTestnet", chainId: 97 }
  ];

  console.log("Starting contract verification on multiple networks...\n");
  
  // Verify on each network
  for (const network of networks) {
    // Skip if network doesn't exist in contract addresses
    if (!contractAddresses[network.chainId] || !contractAddresses[network.chainId].address) {
      console.log(`No contract address found for ${network.name} (Chain ID: ${network.chainId}). Skipping...`);
      continue;
    }

    const contractAddress = contractAddresses[network.chainId].address;
    
    // Skip if address is empty
    if (!contractAddress || contractAddress === "") {
      console.log(`Empty contract address for ${network.name}. Skipping...`);
      continue;
    }
    
    console.log(`Verifying contract on ${network.name} at address ${contractAddress}...`);
    
    try {
      // Get the admin address (owner) - In real scenario this would be loaded from deployment data
      const [deployer] = await ethers.getSigners();
      const adminAddress = deployer.address;
      
      // Get chain specific param from the contract (again, in real scenario this would be loaded from deployment data)
      // Default values for demonstration
      const chainSpecificParams = {
        1: 1000000, // Ethereum
        137: 500000, // Polygon
        56: 450000,  // BSC
        43114: 700000, // Avalanche
        11155111: 1000000, // Sepolia
        80001: 500000,  // Mumbai
        97: 450000    // BSC Testnet
      };
      
      // Switch to the target network
      await hre.changeNetwork(network.name);
      
      // Verify the contract
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [
          adminAddress,
          chainSpecificParams[network.chainId]
        ],
      });
      
      console.log(`✅ Contract verified on ${network.name}\n`);
    } catch (error) {
      if (error.message.includes("Already Verified")) {
        console.log(`✅ Contract already verified on ${network.name}\n`);
      } else {
        console.error(`❌ Error verifying contract on ${network.name}:`, error);
        console.log("");
      }
    }
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });