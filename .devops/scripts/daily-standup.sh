#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

SPRINT_NUMBER=$1

if [ -z "$SPRINT_NUMBER" ]; then
    echo "Usage: ./daily-standup.sh <sprint-number>"
    exit 1
fi

SPRINT_DIR=".agile/sprints/sprint-${SPRINT_NUMBER}"

if [ ! -d "$SPRINT_DIR" ]; then
    echo "Sprint ${SPRINT_NUMBER} not found!"
    exit 1
fi

echo -e "${BLUE}📅 Daily Standup - Sprint ${SPRINT_NUMBER}${NC}"
echo -e "${BLUE}Date: $(date +%Y-%m-%d)${NC}\n"

# Créer le fichier standup du jour
STANDUP_FILE=".agile/daily-standups/standup-$(date +%Y-%m-%d).md"

cat > "$STANDUP_FILE" << STANDUP
# Daily Standup - $(date +%Y-%m-%d)
## Sprint: ${SPRINT_NUMBER}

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
**Next Standup:** $(date -d "+1 day" +%Y-%m-%d)
STANDUP

echo -e "${GREEN}✅ Standup file created!${NC}"
echo -e "${YELLOW}📝 File: ${STANDUP_FILE}${NC}"
echo ""
echo "Please fill in your updates!"
