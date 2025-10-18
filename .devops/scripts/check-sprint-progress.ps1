# Script de vérification du progrès du Sprint
# Usage: .\check-sprint-progress.ps1 -SprintNumber 1

param(
    [Parameter(Mandatory=$true)]
    [int]$SprintNumber
)

$SprintDir = ".agile\sprints\sprint-$SprintNumber"

if (-not (Test-Path $SprintDir)) {
    Write-Host "❌ Sprint $SprintNumber not found!" -ForegroundColor Red
    exit 1
}

Write-Host "📊 Sprint $SprintNumber Progress Report`n" -ForegroundColor Blue

$PlanningFile = "$SprintDir\planning.md"

if (Test-Path $PlanningFile) {
    $Content = Get-Content $PlanningFile -Raw
    
    # Compter les user stories
    $TotalUS = ([regex]::Matches($Content, "- \[[ x~]\]")).Count
    $CompletedUS = ([regex]::Matches($Content, "- \[x\]")).Count
    $InProgressUS = ([regex]::Matches($Content, "- \[~\]")).Count
    $PendingUS = $TotalUS - $CompletedUS - $InProgressUS
    
    Write-Host "📝 User Stories:" -ForegroundColor Yellow
    Write-Host "   Total: $TotalUS"
    Write-Host "   Completed: $CompletedUS" -ForegroundColor Green
    Write-Host "   In Progress: $InProgressUS" -ForegroundColor Cyan
    Write-Host "   Pending: $PendingUS" -ForegroundColor Red
    
    if ($TotalUS -gt 0) {
        $Completion = [math]::Round(($CompletedUS / $TotalUS) * 100, 2)
        Write-Host "`n📈 Completion: $Completion%" -ForegroundColor Yellow
        
        # Barre de progression
        $Filled = [math]::Floor($Completion / 5)
        $Empty = 20 - $Filled
        $Bar = "█" * $Filled + "░" * $Empty
        Write-Host "[$Bar] $Completion%"
    }
}

# Statistiques Git
Write-Host "`n📊 Git Activity:" -ForegroundColor Yellow
try {
    $Commits = (git log --oneline --since="2 weeks ago" 2>$null | Measure-Object).Count
    Write-Host "   Commits (last 2 weeks): $Commits"
} catch {
    Write-Host "   Git not available or not in a repository"
}

# Tests
Write-Host "`n🧪 Running Tests..." -ForegroundColor Yellow
Push-Location solidity-dapp
try {
    $TestResult = npm test 2>&1 | Select-String "passing|failing"
    if ($TestResult) {
        Write-Host "   $TestResult" -ForegroundColor Green
    } else {
        Write-Host "   No tests run yet" -ForegroundColor Gray
    }
} catch {
    Write-Host "   Tests not available" -ForegroundColor Gray
}
Pop-Location

Write-Host ""
