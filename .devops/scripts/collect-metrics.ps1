# Script de collecte de métriques
# Usage: .\collect-metrics.ps1

$MetricsDir = ".devops\metrics"
if (-not (Test-Path $MetricsDir)) {
    New-Item -ItemType Directory -Path $MetricsDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$MetricsFile = "$MetricsDir\metrics-$Timestamp.json"

Write-Host "📊 Collecting Metrics..." -ForegroundColor Blue

Push-Location solidity-dapp

# Collecter les métriques
$Metrics = @{
    timestamp = $Timestamp
    git = @{
        total_commits = 0
        commits_last_7_days = 0
        branches = 0
    }
    code = @{
        total_lines_solidity = 0
        total_lines_javascript = 0
        total_files = 0
    }
    tests = @{
        test_files = 0
        last_test_run = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
    }
    dependencies = @{
        npm_packages = 0
        dev_packages = 0
    }
}

# Git stats
try {
    $Metrics.git.total_commits = (git rev-list --all --count 2>$null)
    $Metrics.git.commits_last_7_days = (git log --since="7 days ago" --oneline 2>$null | Measure-Object).Count
    $Metrics.git.branches = (git branch -a 2>$null | Measure-Object).Count
} catch {
    Write-Host "⚠️  Git stats not available" -ForegroundColor Yellow
}

# Code stats
try {
    $SolidityFiles = Get-ChildItem -Path "contracts" -Filter "*.sol" -Recurse -ErrorAction SilentlyContinue
    $Metrics.code.total_lines_solidity = ($SolidityFiles | Get-Content | Measure-Object -Line).Lines
    
    $JsFiles = Get-ChildItem -Path "scripts","test" -Filter "*.js" -Recurse -ErrorAction SilentlyContinue
    $Metrics.code.total_lines_javascript = ($JsFiles | Get-Content | Measure-Object -Line).Lines
    
    $Metrics.code.total_files = (Get-ChildItem -Recurse -File | Where-Object { $_.FullName -notmatch "node_modules|\.git" } | Measure-Object).Count
} catch {
    Write-Host "⚠️  Code stats not fully available" -ForegroundColor Yellow
}

# Test stats
try {
    $TestFiles = Get-ChildItem -Path "test" -Filter "*.js" -ErrorAction SilentlyContinue
    $Metrics.tests.test_files = ($TestFiles | Measure-Object).Count
} catch {
    Write-Host "⚠️  Test stats not available" -ForegroundColor Yellow
}

# Dependencies
try {
    if (Test-Path "package.json") {
        $PackageJson = Get-Content "package.json" | ConvertFrom-Json
        $Metrics.dependencies.npm_packages = ($PackageJson.dependencies | Get-Member -MemberType NoteProperty).Count
        $Metrics.dependencies.dev_packages = ($PackageJson.devDependencies | Get-Member -MemberType NoteProperty).Count
    }
} catch {
    Write-Host "⚠️  Dependency stats not available" -ForegroundColor Yellow
}

Pop-Location

# Sauvegarder les métriques
$Metrics | ConvertTo-Json -Depth 10 | Set-Content $MetricsFile

Write-Host "✅ Metrics collected: $MetricsFile" -ForegroundColor Green
Write-Host "`n📊 Summary:" -ForegroundColor Yellow
Write-Host "   Total Commits: $($Metrics.git.total_commits)"
Write-Host "   Commits (7d): $($Metrics.git.commits_last_7_days)"
Write-Host "   Solidity LOC: $($Metrics.code.total_lines_solidity)"
Write-Host "   JavaScript LOC: $($Metrics.code.total_lines_javascript)"
Write-Host "   Test Files: $($Metrics.tests.test_files)"
Write-Host "   npm Packages: $($Metrics.dependencies.npm_packages)"
Write-Host ""
