# Script de déploiement local
# Usage: .\local-deploy.ps1

Write-Host "🚀 Local Deployment Pipeline`n" -ForegroundColor Blue

Push-Location solidity-dapp

# Vérifier si Hardhat node est en cours d'exécution
$HardhatRunning = Get-NetTCPConnection -LocalPort 8545 -ErrorAction SilentlyContinue

if (-not $HardhatRunning) {
    Write-Host "Starting Hardhat Node..." -ForegroundColor Yellow
    
    # Démarrer Hardhat en arrière-plan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npx hardhat node" -WindowStyle Minimized
    
    Write-Host "Waiting for Hardhat node to start..." -ForegroundColor Cyan
    Start-Sleep -Seconds 5
    Write-Host "✅ Hardhat node started`n" -ForegroundColor Green
} else {
    Write-Host "✅ Hardhat node already running`n" -ForegroundColor Green
}

# Déployer les contrats
Write-Host "Deploying contracts..." -ForegroundColor Yellow
try {
    npm run deploy:local
    Write-Host "✅ Contracts deployed`n" -ForegroundColor Green
    
    # Afficher les détails
    if (Test-Path "frontend\src\utils\contract-address.json") {
        $ContractInfo = Get-Content "frontend\src\utils\contract-address.json" | ConvertFrom-Json
        Write-Host "📝 Contract Address: $($ContractInfo.address)" -ForegroundColor Blue
    }
    
    Write-Host "`n🎉 Deployment Complete!" -ForegroundColor Green
    Write-Host "`n📋 Next steps:" -ForegroundColor Yellow
    Write-Host "1. cd frontend"
    Write-Host "2. npm start"
    Write-Host "3. Open http://localhost:3000"
    
} catch {
    Write-Host "❌ Deployment failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Pop-Location
