# Guide de Test Local - Système de Vote Multi-Chaîne

Ce guide vous montre comment tester le système de vote sur votre machine locale avec Hardhat.

## 🚀 Configuration Rapide

### Étape 1 : Démarrer le réseau Hardhat

Dans un terminal (WSL recommandé) :

```bash
cd /mnt/d/cursor_projets/solidity-dapp
npm run node
```

Laissez ce terminal ouvert. Hardhat affichera 20 comptes de test avec leurs clés privées.

### Étape 2 : Déployer le contrat

Dans un **nouveau terminal** :

```bash
cd /mnt/d/cursor_projets/solidity-dapp
npx hardhat run scripts/deploy-local.js --network localhost
```

Ce script va :
- ✅ Déployer le contrat `MultiChainVotingSystem`
- ✅ Créer une session de vote de test
- ✅ Ajouter 3 candidats
- ✅ Inscrire 3 électeurs
- ✅ Démarrer le vote
- ✅ Sauvegarder l'adresse du contrat dans `frontend/src/utils/contract-address.json`

## 🦊 Configuration MetaMask

### Ajouter le réseau Hardhat Local

1. Ouvrez MetaMask
2. Cliquez sur le sélecteur de réseau en haut
3. Cliquez sur "Ajouter un réseau"
4. Cliquez sur "Ajouter un réseau manuellement"
5. Entrez ces informations :
   - **Nom du réseau** : `Hardhat Local`
   - **URL RPC** : `http://localhost:8545`
   - **ID de chaîne** : `31337`
   - **Symbole de la devise** : `ETH`
6. Cliquez sur "Enregistrer"

### Importer un compte de test

Dans le terminal où vous avez lancé `npm run node`, vous verrez 20 comptes avec leurs clés privées.

```
Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account #2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC (10000 ETH)
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
```

Pour importer un compte :

1. Dans MetaMask, cliquez sur l'icône de compte en haut à droite
2. Cliquez sur "Importer un compte"
3. Collez une clé privée (par exemple Account #1 ou #2 pour voter)
4. Cliquez sur "Importer"

**Note** : Le Account #0 est le déployeur/admin. Utilisez les Account #1, #2, #3 pour voter (ils sont déjà inscrits).

## 🖥️ Démarrer le Frontend

Dans un **nouveau terminal** :

```bash
cd /mnt/d/cursor_projets/solidity-dapp/frontend
npm install
npm start
```

Le frontend s'ouvrira sur `http://localhost:3000`

## 🗳️ Tester le Vote

### Scénario de Test Complet

1. **Connecter MetaMask**
   - Ouvrez le frontend (`http://localhost:3000`)
   - Assurez-vous d'être sur le réseau "Hardhat Local"
   - Cliquez sur "Connect Wallet" ou MetaMask se connectera automatiquement

2. **Vérifier les informations**
   - Vous devriez voir votre compte connecté
   - La session "Élection de test" devrait apparaître
   - Les 3 candidats devraient être listés

3. **Voter (avec Account #1, #2, ou #3)**
   - Basculez vers un des comptes inscrits dans MetaMask
   - Sélectionnez la session de vote
   - Cliquez sur "Voter" pour un candidat
   - Confirmez la transaction dans MetaMask
   - Attendez la confirmation

4. **Vérifier le résultat**
   - Le nombre de votes du candidat devrait augmenter
   - Essayez de voter à nouveau → devrait échouer ("Already voted")

5. **Tester avec un compte non inscrit**
   - Importez Account #4 ou #5 dans MetaMask
   - Essayez de voter → devrait échouer ("Not registered to vote")

## 🧪 Tests Avancés

### Test 1 : Vote Anonyme (Commit-Reveal)

Dans Hardhat Console :

```bash
npx hardhat console --network localhost
```

```javascript
const MultiChainVotingSystem = await ethers.getContractFactory("MultiChainVotingSystem");
const contract = await MultiChainVotingSystem.attach("ADRESSE_DU_CONTRAT");

// Créer une session anonyme
await contract.createVotingSession("Vote Secret", 0, 3600, true);

// Ajouter des candidats...
// Inscrire des électeurs...
// Démarrer le vote...

// Commit d'un vote
const candidateId = 0;
const secret = ethers.utils.formatBytes32String("mon-secret");
const voter = "ADRESSE_ELECTEUR";
const commitment = ethers.utils.solidityKeccak256(
  ["uint256", "bytes32", "address"],
  [candidateId, secret, voter]
);

await contract.commitVote(1, commitment, { value: ethers.utils.parseEther("0.005") });

// Après la fin du vote...
await contract.startRevealing(1);
await contract.revealVote(1, candidateId, secret);
```

### Test 2 : Inscription par Lots

```javascript
const voters = [
  "0x...",
  "0x...",
  "0x..."
];

await contract.batchRegisterVoters(0, voters);
```

### Test 3 : Retrait des Frais

```javascript
// En tant qu'admin
const balance = await ethers.provider.getBalance(contract.address);
console.log("Frais collectés:", ethers.utils.formatEther(balance), "ETH");

await contract.withdrawFees();
```

## 📊 Monitoring

### Voir les événements en temps réel

Dans le terminal Hardhat Node, vous verrez tous les événements :
- `VotingSessionCreated`
- `CandidateAdded`
- `VoterRegistered`
- `VoteCast`
- `VoteCommitted`
- `VoteRevealed`

### Console Hardhat

Pour interagir directement avec le contrat :

```bash
npx hardhat console --network localhost
```

```javascript
// Charger le contrat
const contractAddress = "VOTRE_ADRESSE";
const MultiChainVotingSystem = await ethers.getContractFactory("MultiChainVotingSystem");
const contract = await MultiChainVotingSystem.attach(contractAddress);

// Interroger le contrat
await contract.getVotingSessionDetails(0);
await contract.getCandidateCount(0);
await contract.getCandidate(0, 0);
```

## 🐛 Dépannage

### Erreur : "Nonce too high"
```bash
# Réinitialisez votre compte MetaMask :
# Settings → Advanced → Reset Account
```

### Erreur : "Cannot find contract"
```bash
# Redéployez le contrat
npx hardhat run scripts/deploy-local.js --network localhost
```

### Le frontend ne se connecte pas
```bash
# Vérifiez que :
# 1. Hardhat node est lancé (npm run node)
# 2. Le contrat est déployé
# 3. MetaMask est sur "Hardhat Local"
# 4. L'adresse dans contract-address.json est correcte
```

### Les transactions échouent
```bash
# Vérifiez :
# 1. Que vous avez assez d'ETH
# 2. Que vous êtes inscrit comme électeur
# 3. Que la session de vote est active
# 4. Que vous n'avez pas déjà voté
```

## 🎯 Checklist de Test

- [ ] Déploiement réussi du contrat
- [ ] Session de vote créée
- [ ] Candidats ajoutés
- [ ] Électeurs inscrits
- [ ] Vote démarré
- [ ] MetaMask configuré
- [ ] Frontend connecté
- [ ] Vote réussi avec Account #1
- [ ] Vote réussi avec Account #2
- [ ] Tentative de double vote échoue
- [ ] Vote non inscrit échoue
- [ ] Résultats affichés correctement

## 📝 Commandes Utiles

```bash
# Compiler
npm run compile

# Tester
npm test

# Déployer local
npx hardhat run scripts/deploy-local.js --network localhost

# Console
npx hardhat console --network localhost

# Nettoyer
npx hardhat clean

# Vérifier les comptes
npx hardhat accounts

# Voir la config
npx hardhat config
```

## 🎉 Prochaines Étapes

Une fois que tout fonctionne localement :

1. **Testnet** : Déployez sur Sepolia ou Mumbai
2. **Frontend** : Testez avec la version multi-chaîne
3. **Optimisations** : Ajustez les paramètres par chaîne
4. **Production** : Déployez sur mainnet après audit

---

**Bon test !** 🚀
