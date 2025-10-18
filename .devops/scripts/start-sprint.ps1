# Script de démarrage de Sprint
# Usage: .\start-sprint.ps1 -SprintNumber 1 -SprintGoal "Implement CI/CD pipeline"

param(
    [Parameter(Mandatory=$true)]
    [int]$SprintNumber,
    
    [Parameter(Mandatory=$true)]
    [string]$SprintGoal
)

Write-Host "🚀 Starting Sprint $SprintNumber" -ForegroundColor Blue
Write-Host "Goal: $SprintGoal`n" -ForegroundColor Blue

# Créer le dossier du sprint
$SprintDir = ".agile\sprints\sprint-$SprintNumber"
New-Item -ItemType Directory -Path $SprintDir -Force | Out-Null

# Date de fin (2 semaines)
$StartDate = Get-Date -Format "yyyy-MM-dd"
$EndDate = (Get-Date).AddDays(14).ToString("yyyy-MM-dd")

# Créer le fichier de planning
$PlanningContent = @"
# Sprint $SprintNumber Planning

## Sprint Goal
$SprintGoal

## Sprint Duration
- Start: $StartDate
- End: $EndDate

## User Stories
### Planned
- [ ] US-XXX: Description (X points)

### In Progress
(Empty at start)

### Completed
(Empty at start)

## Sprint Backlog
Total Points: 0
Velocity Target: 15-20 points

## Notes
- Daily standups at 10:00 AM
- Sprint review on $EndDate
- Sprint retrospective after review

---
Created: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")
"@

Set-Content -Path "$SprintDir\planning.md" -Value $PlanningContent

# Créer le fichier de tracking quotidien
$TrackingContent = @"
# Sprint $SprintNumber - Daily Tracking

## $StartDate
### Team Updates
- Dev Team: 
- Frontend Team: 
- DevOps Team: 

### Completed Today
- 

### Planned for Tomorrow
- 

### Blockers
- None

---
"@

Set-Content -Path "$SprintDir\daily-tracking.md" -Value $TrackingContent

Write-Host "✅ Sprint $SprintNumber created successfully!" -ForegroundColor Green
Write-Host "`n📝 Files created:" -ForegroundColor Yellow
Write-Host "   - $SprintDir\planning.md"
Write-Host "   - $SprintDir\daily-tracking.md"
Write-Host "`n🎯 Next steps:" -ForegroundColor Blue
Write-Host "1. Fill in user stories in planning.md"
Write-Host "2. Update daily-tracking.md each day"
Write-Host "3. Track progress with '.\check-sprint-progress.ps1 -SprintNumber $SprintNumber'"
