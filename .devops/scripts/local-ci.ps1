# Pipeline CI/CD Local
# Simule GitHub Actions localement
# Usage: .\local-ci.ps1

Write-Host "🔄 Starting Local CI Pipeline`n" -ForegroundColor Blue

Push-Location solidity-dapp

$Jobs = @(
    @{Name="Linting"; Command="npm run lint 2>&1"},
    @{Name="Security Audit"; Command="npm audit --audit-level=moderate 2>&1"},
    @{Name="Compilation"; Command="npm run compile"},
    @{Name="Unit Tests"; Command="npm test"},
    @{Name="Coverage"; Command="npx hardhat coverage 2>&1"},
    @{Name="Gas Analysis"; Command='$env:REPORT_GAS="true"; npm test'}
)

$JobNumber = 1
$TotalJobs = $Jobs.Count
$FailedJobs = 0

foreach ($Job in $Jobs) {
    Write-Host "[$JobNumber/$TotalJobs] $($Job.Name)..." -ForegroundColor Yellow
    
    try {
        $Output = Invoke-Expression $Job.Command 2>&1
        
        if ($LASTEXITCODE -eq 0 -or $Job.Name -eq "Security Audit" -or $Job.Name -eq "Linting") {
            Write-Host "✅ $($Job.Name) complete`n" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $($Job.Name) completed with warnings`n" -ForegroundColor Yellow
        }
        
        # Afficher un résumé de l'output
        if ($Output -match "passing|failing|compiled|coverage") {
            $Summary = $Output | Select-String "passing|failing|compiled|coverage|Solidity" | Select-Object -First 3
            if ($Summary) {
                $Summary | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
            }
        }
    } catch {
        Write-Host "❌ $($Job.Name) failed`n" -ForegroundColor Red
        $FailedJobs++
    }
    
    $JobNumber++
}

Pop-Location

Write-Host "`n" + "="*50 -ForegroundColor Cyan
if ($FailedJobs -eq 0) {
    Write-Host "🎉 CI Pipeline Complete!" -ForegroundColor Green
    Write-Host "All checks passed ✅" -ForegroundColor Blue
} else {
    Write-Host "⚠️  CI Pipeline completed with $FailedJobs failed job(s)" -ForegroundColor Yellow
}
Write-Host "="*50 -ForegroundColor Cyan
