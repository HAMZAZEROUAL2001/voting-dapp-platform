# Guide de Démarrage Rapide - Système de Vote Multi-Chaîne

## 🚀 Installation et Configuration

### Prérequis
- Node.js v16+ (recommandé v18 ou v20)
- MetaMask installé dans votre navigateur
- Git

### 1. Cloner et Installer

```bash
# Cloner le projet
git clone https://github.com/HAMZAZEROUAL2001/voting-dapp-platform.git
cd voting-dapp-platform/solidity-dapp

# Installer les dépendances
npm install
```

### 2. Configuration

Créez un fichier `.env` à la racine du projet `solidity-dapp/` :

```env
# Clés privées (JAMAIS commit ce fichier!)
PRIVATE_KEY=votre-cle-privee-ici

# RPC URLs (optionnel, des valeurs par défaut existent)
POLYGON_RPC_URL=https://polygon-rpc.com
BSC_RPC_URL=https://bsc-dataseed.binance.org/
AVALANCHE_RPC_URL=https://api.avax.network/ext/bc/C/rpc

# API Keys pour vérification des contrats (optionnel)
ETHERSCAN_API_KEY=votre-api-key
POLYGONSCAN_API_KEY=votre-api-key
BSCSCAN_API_KEY=votre-api-key
```

## 🔧 Développement Local

### Compiler les Contrats

```bash
npm run compile
```

### Lancer les Tests

```bash
# Tous les tests
npm test

# Tests spécifiques
npx hardhat test test/MultiChainVotingSystem.test.js
```

### Démarrer un Réseau Local

```bash
# Terminal 1 - Démarrer Hardhat Node
npm run node

# Terminal 2 - Déployer sur le réseau local
npm run deploy:local
```

### Configurer MetaMask pour le Réseau Local

1. Ouvrez MetaMask
2. Ajoutez un réseau personnalisé :
   - **Nom du réseau** : Hardhat Local
   - **URL RPC** : http://localhost:8545
   - **ID de chaîne** : 31337
   - **Symbole** : ETH

## 🌐 Déploiement Multi-Chaîne

### Vérifier les Connexions Réseau

```bash
npm run network:check
```

### Déployer sur Plusieurs Réseaux

```bash
# Déploiement sur tous les réseaux configurés
npm run deploy:multi

# Ou déploiement sur un réseau spécifique
npm run deploy:polygon
npm run deploy:bsc
npm run deploy:avalanche
```

### Vérifier les Contrats

```bash
npm run verify:multi
```

## 💻 Frontend

### Installation

```bash
cd frontend
npm install
```

### Utiliser le Frontend Multi-Chaîne

Le frontend a deux versions :
- `App.js` - Version originale (une seule chaîne)
- `App-multichain.js` - Version multi-chaîne améliorée

Pour utiliser la version multi-chaîne, renommez les fichiers :

```bash
# Sauvegarder l'ancienne version
mv src/App.js src/App-original.js

# Activer la version multi-chaîne
mv src/App-multichain.js src/App.js
```

### Démarrer le Frontend

```bash
npm start
```

Le frontend sera disponible sur `http://localhost:3000`

## 📱 Utilisation

### Créer une Session de Vote (Admin)

1. Connectez votre wallet MetaMask
2. Sélectionnez le réseau souhaité (via NetworkSelector)
3. En tant qu'admin, créez une nouvelle session de vote
4. Ajoutez des candidats
5. Inscrivez des électeurs (ou utilisez l'inscription par lots)
6. Démarrez le vote

### Voter (Électeur)

1. Connectez votre wallet
2. Vérifiez que vous êtes sur le bon réseau
3. Sélectionnez la session de vote
4. Choisissez votre candidat
5. Confirmez la transaction (avec les frais de vote)

### Vote Anonyme

Pour les sessions avec commit-reveal :

1. **Phase de Commit** : Soumettez un hash de votre vote
2. **Phase de Révélation** : Révélez votre vote avec le secret
3. Le système vérifie automatiquement l'authenticité

## 🔑 Rôles et Permissions

### DEFAULT_ADMIN_ROLE
- Peut accorder/révoquer tous les rôles
- Retirer les frais collectés

### ADMIN_ROLE
- Créer des sessions de vote
- Ajouter des candidats
- Démarrer/arrêter les votes
- Gérer les phases de révélation

### MODERATOR_ROLE
- Inscrire des électeurs
- Inscription par lots

## 🛠️ Scripts Utiles

```bash
# Vérifier la syntaxe Solidity
npm run compile

# Exécuter les tests avec couverture
npm run coverage

# Nettoyer les artefacts
npx hardhat clean

# Vérifier un contrat spécifique sur Etherscan
npx hardhat verify --network sepolia ADRESSE_CONTRAT ADMIN_ADDRESS CHAIN_PARAM
```

## 🐛 Dépannage

### Erreur "Insufficient vote fee"
- Vérifiez que vous envoyez suffisamment de fonds avec la transaction
- Les frais varient selon la chaîne (voir `getChainParameters()`)

### Erreur "Not registered to vote"
- Un modérateur doit d'abord vous inscrire
- Contactez l'administrateur de la session

### Erreur de connexion MetaMask
- Vérifiez que MetaMask est installé
- Assurez-vous d'être sur le bon réseau
- Rechargez la page et reconnectez

### Contrat non déployé sur ce réseau
- Vérifiez `contract-address.json`
- Déployez le contrat sur la chaîne actuelle
- Ou changez de réseau vers une chaîne supportée

## 📊 Optimisations par Chaîne

| Réseau | Gas Limit | Frais de Vote | Max Candidats | Max Électeurs/Lot |
|--------|-----------|---------------|---------------|-------------------|
| Ethereum | 850,000 | 0.005 ETH | 50 | 25 |
| Polygon | 500,000 | 0.0001 MATIC | 100 | 50 |
| BSC | 450,000 | 0.0005 BNB | 80 | 40 |
| Avalanche | 700,000 | 0.001 AVAX | 90 | 45 |

## 🔐 Sécurité

### Bonnes Pratiques

1. **Ne jamais partager** votre clé privée ou votre phrase de récupération
2. **Utilisez un wallet séparé** pour les tests (ne pas utiliser votre wallet principal)
3. **Vérifiez toujours** l'adresse du contrat avant d'interagir
4. **Testez d'abord** sur les testnets (Sepolia, Mumbai, BSC Testnet)
5. **Auditez le code** avant un déploiement en production

### Vérification des Transactions

Toutes les transactions sont publiques et vérifiables sur les explorateurs :
- Ethereum/Sepolia : etherscan.io
- Polygon/Mumbai : polygonscan.com
- BSC : bscscan.com
- Avalanche : snowtrace.io

## 📚 Ressources Supplémentaires

- [Documentation Hardhat](https://hardhat.org/docs)
- [Documentation OpenZeppelin](https://docs.openzeppelin.com/)
- [Documentation MetaMask](https://docs.metamask.io/)
- [Guide Multi-Chain Deployment](./MULTI-CHAIN-DEPLOYMENT.md)

## 🆘 Support

Pour toute question ou problème :
- Ouvrez une issue sur GitHub
- Consultez la documentation complète
- Vérifiez les tests unitaires pour des exemples d'utilisation

---

**Auteur** : Hamza ZEROUAL  
**Licence** : MIT  
**Version** : 1.0.0
