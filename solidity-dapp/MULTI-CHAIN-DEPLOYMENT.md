# Multi-Chain Deployment for Voting System

This guide outlines how to deploy the MultiChainVotingSystem contract to multiple blockchain networks and configure the frontend to interact with these deployments.

## Supported Networks

The voting system currently supports the following networks:

| Network | Chain ID | Type | Notes |
|---------|----------|------|-------|
| Ethereum Mainnet | 1 | Mainnet | Production use |
| Polygon | 137 | Mainnet | Lower gas fees |
| Binance Smart Chain | 56 | Mainnet | High throughput |
| Avalanche | 43114 | Mainnet | Fast finality |
| Sepolia | 11155111 | Testnet | Ethereum testnet |
| Mumbai | 80001 | Testnet | Polygon testnet |
| BSC Testnet | 97 | Testnet | BSC testnet |
| Hardhat Local | 31337 | Local | Development |

## Prerequisites

1. Create a `.env` file in the root directory with your credentials (see `.env.example` for format)
2. Ensure you have native tokens on each network for deployment gas fees
3. Get API keys for explorers (Etherscan, Polygonscan, etc.) if you want to verify contracts

## Deployment Steps

### 1. Check Network Connections

First, check the connection to all configured networks:

```bash
npm run network:check
```

This will test connections to all networks and display your account balance on each.

### 2. Deploy to Multiple Networks

You can deploy to all networks at once:

```bash
npm run deploy:multi
```

Or deploy to specific networks:

```bash
npm run deploy:polygon
npm run deploy:bsc
npm run deploy:avalanche
```

### 3. Verify Contracts

To verify contracts on all block explorers:

```bash
npm run verify:multi
```

## Contract Configuration

The `MultiChainVotingSystem` contract automatically detects the chain it's deployed on and sets appropriate parameters:

- Gas limits
- Fee structures
- Batch processing sizes
- Network-specific optimizations

## Frontend Integration

The frontend automatically detects available networks where the contract is deployed and allows users to switch between them.

### Network Selector Component

A `NetworkSelector` component is included that:

1. Shows the currently connected network
2. Displays a dropdown of other available networks
3. Handles network switching via MetaMask

### Web3 Multi-Chain Provider

The `web3-multi-chain.js` file provides a React hook that:

1. Manages connections across multiple chains
2. Handles account and network changes
3. Loads the appropriate contract ABI based on the network
4. Provides helper functions for network switching

## Chain-Specific Settings

Each chain has optimized parameters for:

- Ethereum: Higher gas limits, standard transaction processing
- Polygon: Lower fees, higher throughput
- BSC: Optimized for frequent transactions
- Avalanche: Fast finality settings

## Managing Contract Addresses

Contract addresses for each network are stored in:
```
frontend/src/utils/contract-address.json
```

This file is automatically updated during deployment with the new addresses.

## Testing Cross-Chain Functionality

To test a voting scenario across multiple chains:

1. Deploy to at least two networks
2. Create a poll with the same `crossChainId` on both networks
3. Cast votes on both chains
4. Use the frontend to aggregate results

## Troubleshooting

- **Network Connection Issues**: Ensure you have the correct RPC URLs in your `.env` file
- **Failed Deployments**: Check your account balance on the target network
- **Verification Failures**: Make sure you have the correct API keys in your `.env` file
- **Frontend Network Switching**: Some wallets may require manual approval for network switching