# 🗳️ Système de Vote Décentralisé Multi-Chaîne

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-blue)](https://soliditylang.org/)
[![Hardhat](https://img.shields.io/badge/Hardhat-2.26.3-orange)](https://hardhat.org/)

## 📖 Description

Un système de vote blockchain **transparent**, **sécurisé** et **multi-chaîne** construit avec Solidity et Hardhat. Cette plateforme permet de gérer des élections décentralisées sur plusieurs blockchains (Ethereum, Polygon, BSC, Avalanche) avec des optimisations spécifiques à chaque réseau.

## ✨ Fonctionnalités Principales

### 🌐 Multi-Chaîne
- ✅ Support de **8+ réseaux** (Ethereum, Polygon, BSC, Avalanche + testnets)
- ✅ Détection automatique de la blockchain
- ✅ Paramètres optimisés par réseau (gas, frais, limites)
- ✅ Interface de changement de réseau intégrée

### 🔐 Sécurité
- ✅ Contrôle d'accès basé sur les rôles (Admin, Modérateur)
- ✅ Protection contre la réentrance
- ✅ Bibliothèques OpenZeppelin auditées
- ✅ Vote anonyme avec système commit-reveal

### 🎯 Flexibilité
- ✅ 4 types de votes (Simple, Multiple, Classé, Pondéré)
- ✅ Sessions de vote personnalisables
- ✅ Inscription par lots pour économiser le gas
- ✅ Système d'événements complet pour l'audit

### 💰 Économique
- ✅ Frais adaptés selon la blockchain
- ✅ Optimisations gas par réseau
- ✅ Traitement par lots pour réduire les coûts

## 🚀 Démarrage Rapide

### Installation

```bash
git clone https://github.com/HAMZAZEROUAL2001/voting-dapp-platform.git
cd voting-dapp-platform/solidity-dapp
npm install
```

### Configuration

Créez un fichier `.env` :

```env
PRIVATE_KEY=votre-cle-privee
POLYGON_RPC_URL=https://polygon-rpc.com
ETHERSCAN_API_KEY=votre-api-key
```

### Test Local

```bash
# Terminal 1 - Démarrer Hardhat
npm run node

# Terminal 2 - Déployer
npm run deploy:local

# Terminal 3 - Frontend
cd frontend && npm start
```

📚 **Documentation complète** :
- [Guide de démarrage rapide](./QUICKSTART.md)
- [Guide de test local](./TESTING-LOCAL.md)
- [Déploiement multi-chaîne](./MULTI-CHAIN-DEPLOYMENT.md)

## 📋 Commandes Disponibles

### Compilation et Tests

```bash
npm run compile              # Compiler les contrats
npm test                     # Lancer tous les tests
npm run test:multichain      # Tests du contrat multi-chaîne
npm run coverage             # Rapport de couverture des tests
```

### Déploiement

```bash
npm run deploy:local         # Déploiement local avec démo
npm run deploy:multi         # Déploiement multi-chaîne
npm run deploy:polygon       # Déploiement sur Polygon
npm run deploy:bsc           # Déploiement sur BSC
npm run deploy:avalanche     # Déploiement sur Avalanche
```

### Utilitaires

```bash
npm run node                 # Démarrer un nœud Hardhat local
npm run console:local        # Console interactive Hardhat
npm run network:check        # Vérifier les connexions réseau
npm run verify:multi         # Vérifier les contrats déployés
```

## 🏗️ Architecture

### Smart Contracts

```
contracts/
├── MultiChainVotingSystem.sol    # Contrat principal multi-chaîne
├── AdvancedVotingSystem.sol      # Fonctionnalités avancées
└── VotingSystem.sol               # Contrat de base
```

**Contrat Principal** : `MultiChainVotingSystem.sol`
- Détection automatique de la chaîne via `block.chainid`
- Optimisations spécifiques par réseau
- Système de rôles avec AccessControl
- Vote anonyme commit-reveal
- Traitement par lots

### Frontend

```
frontend/
└── src/
    ├── App.js                     # Version simple
    ├── App-multichain.js          # Version multi-chaîne
    ├── components/
    │   └── NetworkSelector.js     # Sélecteur de réseau
    └── utils/
        ├── web3.js                # Hook Web3 simple
        ├── web3-multi-chain.js    # Hook Web3 multi-chaîne
        ├── MultiChainVotingSystem.json
        └── contract-address.json   # Adresses des contrats
```

## 📊 Optimisations par Réseau

| Réseau | Gas Limit | Frais Vote | Max Candidats | Max Électeurs/Lot |
|--------|-----------|------------|---------------|-------------------|
| **Ethereum** | 850,000 | 0.005 ETH | 50 | 25 |
| **Polygon** | 500,000 | 0.0001 MATIC | 100 | 50 |
| **BSC** | 450,000 | 0.0005 BNB | 80 | 40 |
| **Avalanche** | 700,000 | 0.001 AVAX | 90 | 45 |

## 🎮 Utilisation

### 1. Créer une Session de Vote (Admin)

```javascript
await contract.createVotingSession(
  "Élection 2025",        // Nom
  0,                      // Type: SingleChoice
  86400,                  // Durée: 24h
  false                   // Non anonyme
);
```

### 2. Ajouter des Candidats (Admin)

```javascript
await contract.addCandidate(
  0,                      // Session ID
  "Candidat A",          // Nom
  "Programme détaillé"   // Métadonnées
);
```

### 3. Inscrire des Électeurs (Modérateur)

```javascript
// Inscription simple
await contract.registerVoter(0, voterAddress);

// Inscription par lots
await contract.batchRegisterVoters(0, [addr1, addr2, addr3]);
```

### 4. Démarrer le Vote (Admin)

```javascript
await contract.startVoting(0);
```

### 5. Voter (Électeur)

```javascript
const voteFee = await contract.voteFee();
await contract.vote(0, candidateId, { value: voteFee });
```

## 🔑 Rôles et Permissions

### DEFAULT_ADMIN_ROLE
- Gestion complète des rôles
- Retrait des frais collectés

### ADMIN_ROLE
- Créer des sessions de vote
- Ajouter des candidats
- Gérer les étapes du vote
- Démarrer/arrêter les votes

### MODERATOR_ROLE
- Inscrire des électeurs
- Inscription par lots

### Électeur (Voter)
- Voter une fois par session
- Consulter les résultats

## 🧪 Tests

Le projet inclut une suite de tests complète :

```bash
npm test
```

**Couverture des tests** :
- ✅ Déploiement et configuration
- ✅ Création de sessions
- ✅ Gestion des candidats
- ✅ Inscription des électeurs
- ✅ Vote normal
- ✅ Vote anonyme (commit-reveal)
- ✅ Finalisation des sessions
- ✅ Retrait des frais
- ✅ Gestion des rôles
- ✅ Cas d'erreur

## 🔐 Sécurité

### Audits et Standards
- ✅ OpenZeppelin Contracts v4.9.3
- ✅ ReentrancyGuard sur toutes les fonctions payables
- ✅ AccessControl pour la gestion des permissions
- ✅ SafeMath pour les opérations arithmétiques

### Bonnes Pratiques
- ✅ Checks-Effects-Interactions pattern
- ✅ Pull payment pour les retraits
- ✅ Validation stricte des entrées
- ✅ Événements complets pour l'audit
- ✅ Gas optimizations

## 📱 Frontend Multi-Chaîne

Le frontend React permet :
- 🔗 Connexion MetaMask automatique
- 🌐 Changement de réseau facile
- 📊 Affichage des paramètres par chaîne
- 🗳️ Interface de vote intuitive
- 📈 Résultats en temps réel
- 🔄 Support multi-sessions

## 🌍 Réseaux Supportés

### Mainnets
- ✅ Ethereum (Chain ID: 1)
- ✅ Polygon (Chain ID: 137)
- ✅ Binance Smart Chain (Chain ID: 56)
- ✅ Avalanche C-Chain (Chain ID: 43114)

### Testnets
- ✅ Sepolia (Chain ID: 11155111)
- ✅ Mumbai (Chain ID: 80001)
- ✅ BSC Testnet (Chain ID: 97)

### Development
- ✅ Hardhat Local (Chain ID: 31337)

## 🛠️ Technologies

- **Smart Contracts** : Solidity 0.8.19
- **Framework** : Hardhat 2.26.3
- **Testing** : Chai, Hardhat Network Helpers
- **Security** : OpenZeppelin Contracts
- **Frontend** : React, ethers.js, Bootstrap
- **Development** : Node.js, npm

## 📝 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👤 Auteur

**Hamza ZEROUAL**
- GitHub: [@HAMZAZEROUAL2001](https://github.com/HAMZAZEROUAL2001)
- Repository: [voting-dapp-platform](https://github.com/HAMZAZEROUAL2001/voting-dapp-platform)

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
1. Fork le projet
2. Créer une branche pour votre fonctionnalité
3. Commit vos changements
4. Push vers la branche
5. Ouvrir une Pull Request

## 📧 Support

Pour toute question ou problème :
- Ouvrez une [issue](https://github.com/HAMZAZEROUAL2001/voting-dapp-platform/issues)
- Consultez la documentation
- Vérifiez les tests pour des exemples

## 🙏 Remerciements

- [OpenZeppelin](https://openzeppelin.com/) pour les bibliothèques de sécurité
- [Hardhat](https://hardhat.org/) pour le framework de développement
- La communauté Ethereum pour les ressources et le support

---

⭐ **Si ce projet vous est utile, n'hésitez pas à lui donner une étoile !** ⭐
