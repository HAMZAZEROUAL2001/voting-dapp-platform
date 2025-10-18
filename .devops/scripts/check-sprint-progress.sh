#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

SPRINT_NUMBER=$1

if [ -z "$SPRINT_NUMBER" ]; then
    echo "Usage: ./check-sprint-progress.sh <sprint-number>"
    exit 1
fi

SPRINT_DIR=".agile/sprints/sprint-${SPRINT_NUMBER}"

if [ ! -d "$SPRINT_DIR" ]; then
    echo "Sprint ${SPRINT_NUMBER} not found!"
    exit 1
fi

echo -e "${BLUE}📊 Sprint ${SPRINT_NUMBER} Progress Report${NC}\n"

# Lire le fichier de planning
PLANNING_FILE="${SPRINT_DIR}/planning.md"

# Compter les user stories
TOTAL_US=$(grep -c "^- \[" "$PLANNING_FILE" 2>/dev/null || echo "0")
COMPLETED_US=$(grep -c "^- \[x\]" "$PLANNING_FILE" 2>/dev/null || echo "0")
IN_PROGRESS_US=$(grep -c "^- \[~\]" "$PLANNING_FILE" 2>/dev/null || echo "0")
# Assurer que les variables sont des nombres
TOTAL_US=${TOTAL_US//[^0-9]/}
COMPLETED_US=${COMPLETED_US//[^0-9]/}
IN_PROGRESS_US=${IN_PROGRESS_US//[^0-9]/}
PENDING_US=$((TOTAL_US - COMPLETED_US - IN_PROGRESS_US))

echo -e "${YELLOW}User Stories:${NC}"
echo "   Total: $TOTAL_US"
echo -e "   ${GREEN}Completed: $COMPLETED_US${NC}"
echo -e "   ${BLUE}In Progress: $IN_PROGRESS_US${NC}"
echo -e "   ${RED}Pending: $PENDING_US${NC}"

if [ $TOTAL_US -gt 0 ]; then
    COMPLETION=$((COMPLETED_US * 100 / TOTAL_US))
    echo -e "\n${YELLOW}Completion: ${COMPLETION}%${NC}"
    
    # Barre de progression
    FILLED=$((COMPLETION / 5))
    EMPTY=$((20 - FILLED))
    BAR=$(printf "█%.0s" $(seq 1 $FILLED))
    BAR="${BAR}$(printf "░%.0s" $(seq 1 $EMPTY))"
    echo "[$BAR] $COMPLETION%"
fi

# Compter les commits Git depuis le début du sprint
START_DATE=$(grep "Start:" "$PLANNING_FILE" | awk '{print $3}')
if [ ! -z "$START_DATE" ]; then
    COMMITS=$(git log --since="$START_DATE" --oneline 2>/dev/null | wc -l)
    echo -e "\n${YELLOW}Git Activity:${NC}"
    echo "   Commits since sprint start: $COMMITS"
fi

# Tests
echo -e "\n${YELLOW}Running Tests...${NC}"
cd solidity-dapp
npm test 2>&1 | grep -E "passing|failing" || echo "No tests run yet"
cd ..

echo ""
