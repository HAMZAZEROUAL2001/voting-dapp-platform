#!/bin/bash

# Couleurs
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Arguments
SPRINT_NUMBER=$1
SPRINT_GOAL=$2

if [ -z "$SPRINT_NUMBER" ] || [ -z "$SPRINT_GOAL" ]; then
    echo "Usage: ./start-sprint.sh <sprint-number> 'Sprint Goal'"
    echo "Example: ./start-sprint.sh 1 'Setup Agile and DevOps'"
    exit 1
fi

echo -e "${BLUE}🚀 Starting Sprint ${SPRINT_NUMBER}${NC}"
echo -e "${BLUE}Goal: ${SPRINT_GOAL}${NC}\n"

# Créer le dossier du sprint
SPRINT_DIR=".agile/sprints/sprint-${SPRINT_NUMBER}"
mkdir -p "${SPRINT_DIR}"

# Créer le fichier de planning
cat > "${SPRINT_DIR}/planning.md" << PLANNING
# Sprint ${SPRINT_NUMBER} Planning

## Sprint Goal
${SPRINT_GOAL}

## Sprint Duration
- Start: $(date +%Y-%m-%d)
- End: $(date -d "+14 days" +%Y-%m-%d)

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
- Sprint review on $(date -d "+14 days" +%Y-%m-%d)
- Sprint retrospective after review
PLANNING

# Créer le fichier de tracking quotidien
cat > "${SPRINT_DIR}/daily-tracking.md" << TRACKING
# Sprint ${SPRINT_NUMBER} - Daily Tracking

## $(date +%Y-%m-%d)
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
TRACKING

echo -e "${GREEN}✅ Sprint ${SPRINT_NUMBER} created successfully!${NC}"
echo -e "${YELLOW}📝 Files created:${NC}"
echo "   - ${SPRINT_DIR}/planning.md"
echo "   - ${SPRINT_DIR}/daily-tracking.md"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Fill in user stories in planning.md"
echo "2. Update daily-tracking.md each day"
echo "3. Track progress with './check-sprint-progress.sh ${SPRINT_NUMBER}'"
