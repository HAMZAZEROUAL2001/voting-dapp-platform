# Script de Daily Standup
# Usage: .\daily-standup.ps1 -SprintNumber 1

param(
    [Parameter(Mandatory=$true)]
    [int]$SprintNumber
)

$SprintDir = ".agile\sprints\sprint-$SprintNumber"

if (-not (Test-Path $SprintDir)) {
    Write-Host "❌ Sprint $SprintNumber not found!" -ForegroundColor Red
    Write-Host "Run: .\start-sprint.ps1 -SprintNumber $SprintNumber -SprintGoal 'Your goal'" -ForegroundColor Yellow
    exit 1
}

$Today = Get-Date -Format "yyyy-MM-dd"
$Tomorrow = (Get-Date).AddDays(1).ToString("yyyy-MM-dd")

Write-Host "📅 Daily Standup - Sprint $SprintNumber" -ForegroundColor Blue
Write-Host "Date: $Today`n" -ForegroundColor Blue

# Créer le fichier standup du jour
$StandupFile = ".agile\daily-standups\standup-$Today.md"

$StandupContent = @"
# Daily Standup - $Today
## Sprint: $SprintNumber

### What I did yesterday:
- [ ] Task 1
- [ ] Task 2

### What I will do today:
- [ ] Task 1
- [ ] Task 2

### Blockers:
- [ ] None
- [ ] Issue description (if any)

### Team Updates
#### Dev Team
- Status: 

#### Frontend Team
- Status: 

#### DevOps Team
- Status: 

---
**Duration:** 15 minutes
**Next Standup:** $Tomorrow
**Created:** $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
"@

Set-Content -Path $StandupFile -Value $StandupContent

Write-Host "✅ Standup file created!" -ForegroundColor Green
Write-Host "📝 File: $StandupFile`n" -ForegroundColor Yellow
Write-Host "Opening in editor..." -ForegroundColor Cyan

# Ouvrir dans VSCode ou notepad
if (Get-Command code -ErrorAction SilentlyContinue) {
    code $StandupFile
} else {
    notepad $StandupFile
}
