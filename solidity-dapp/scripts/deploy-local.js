// scripts/deploy-local.js
const { ethers } = require("hardhat");
const fs = require('fs');
const path = require('path');

/**
 * Script de déploiement local pour tester rapidement le contrat MultiChainVotingSystem
 */
async function main() {
  console.log("🚀 Démarrage du déploiement local du MultiChainVotingSystem...\n");
  
  // Récupérer le compte déployeur
  const [deployer] = await ethers.getSigners();
  console.log("📍 Déploiement avec le compte:", deployer.address);
  
  // Vérifier le solde
  const balance = await deployer.getBalance();
  console.log("💰 Solde du compte:", ethers.utils.formatEther(balance), "ETH\n");
  
  // Déployer le contrat MultiChainVotingSystem
  console.log("📝 Déploiement du contrat MultiChainVotingSystem...");
  const MultiChainVotingSystem = await ethers.getContractFactory("MultiChainVotingSystem");
  
  // Paramètre spécifique à la chaîne (0 pour utiliser les valeurs par défaut)
  const chainSpecificParam = 0;
  
  const votingSystem = await MultiChainVotingSystem.deploy(
    deployer.address,
    chainSpecificParam
  );
  
  await votingSystem.deployed();
  console.log("✅ MultiChainVotingSystem déployé à:", votingSystem.address);
  
  // Récupérer les informations de la chaîne
  const chainInfo = await votingSystem.getChainParameters();
  console.log("\n📊 Paramètres de la chaîne:");
  console.log("   - Gas Limit:", chainInfo[0].toString());
  console.log("   - Vote Fee:", ethers.utils.formatEther(chainInfo[1]), "ETH");
  console.log("   - Max Candidates:", chainInfo[2].toString());
  console.log("   - Max Voters per Batch:", chainInfo[3].toString());
  console.log("   - Chain ID:", chainInfo[4].toString());
  
  // Sauvegarder l'adresse du contrat
  const contractAddressPath = path.join(__dirname, '../frontend/src/utils/contract-address.json');
  let contractAddresses = {};
  
  // Lire les adresses existantes
  if (fs.existsSync(contractAddressPath)) {
    const fileContent = fs.readFileSync(contractAddressPath, 'utf8');
    contractAddresses = JSON.parse(fileContent);
  }
  
  // Mettre à jour avec la nouvelle adresse
  const chainId = (await ethers.provider.getNetwork()).chainId;
  contractAddresses[chainId] = {
    address: votingSystem.address,
    networkName: chainId === 31337 ? "Hardhat Local" : "Unknown",
    isMultiChain: true,
    deployedAt: new Date().toISOString()
  };
  
  // Sauvegarder
  fs.writeFileSync(
    contractAddressPath,
    JSON.stringify(contractAddresses, null, 2),
    'utf8'
  );
  console.log("\n💾 Adresse sauvegardée dans:", contractAddressPath);
  
  // Créer une session de vote de démonstration
  console.log("\n🗳️  Création d'une session de vote de démonstration...");
  
  const sessionTx = await votingSystem.createVotingSession(
    "Élection de test",
    0, // SingleChoice
    86400, // 24 heures
    false // Pas anonyme
  );
  await sessionTx.wait();
  console.log("✅ Session de vote créée (ID: 0)");
  
  // Ajouter des candidats
  console.log("\n👥 Ajout des candidats...");
  
  const candidates = [
    { name: "Candidat A", metadata: "Programme: Éducation et santé" },
    { name: "Candidat B", metadata: "Programme: Économie et emploi" },
    { name: "Candidat C", metadata: "Programme: Environnement et climat" }
  ];
  
  for (const candidate of candidates) {
    const tx = await votingSystem.addCandidate(0, candidate.name, candidate.metadata);
    await tx.wait();
    console.log(`   ✓ ${candidate.name} ajouté`);
  }
  
  // Accorder le rôle de modérateur au déployeur (pour les tests)
  const MODERATOR_ROLE = await votingSystem.MODERATOR_ROLE();
  const grantTx = await votingSystem.grantRole(MODERATOR_ROLE, deployer.address);
  await grantTx.wait();
  console.log("\n👮 Rôle MODERATOR accordé au déployeur");
  
  // Inscrire quelques électeurs (utiliser les comptes Hardhat)
  console.log("\n📝 Inscription des électeurs...");
  const accounts = await ethers.getSigners();
  const voters = accounts.slice(1, 4); // Comptes 1, 2, 3
  
  for (let i = 0; i < voters.length; i++) {
    const tx = await votingSystem.registerVoter(0, voters[i].address);
    await tx.wait();
    console.log(`   ✓ Électeur ${i + 1} inscrit: ${voters[i].address}`);
  }
  
  // Démarrer le vote
  console.log("\n▶️  Démarrage de la session de vote...");
  const startTx = await votingSystem.startVoting(0);
  await startTx.wait();
  console.log("✅ Vote démarré!");
  
  // Résumé final
  console.log("\n" + "=".repeat(60));
  console.log("🎉 DÉPLOIEMENT TERMINÉ AVEC SUCCÈS!");
  console.log("=".repeat(60));
  console.log("\n📋 Résumé:");
  console.log(`   • Contrat: ${votingSystem.address}`);
  console.log(`   • Réseau: Hardhat Local (${chainId})`);
  console.log(`   • Session de vote: ID 0 - "Élection de test"`);
  console.log(`   • Candidats: ${candidates.length}`);
  console.log(`   • Électeurs inscrits: ${voters.length}`);
  console.log(`   • Statut: Vote actif`);
  
  console.log("\n🔧 Commandes utiles:");
  console.log("   • Frontend: cd frontend && npm start");
  console.log("   • Tests: npm test");
  console.log("   • Console Hardhat: npx hardhat console --network localhost");
  
  console.log("\n💡 Pour voter:");
  console.log("   • Connectez MetaMask au réseau Hardhat Local");
  console.log("   • Importez un des comptes de test");
  console.log("   • Utilisez le frontend pour voter");
  
  return {
    contract: votingSystem.address,
    sessionId: 0,
    candidates: candidates.length,
    voters: voters.length
  };
}

// Exécuter le déploiement
main()
  .then((result) => {
    console.log("\n✨ Déploiement réussi:", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Erreur lors du déploiement:", error);
    process.exit(1);
  });
