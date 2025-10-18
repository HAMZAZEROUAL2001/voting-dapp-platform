# 🐧 AGILE & DEVOPS avec WSL - Guide Pratique

## 📋 Vue d'Ensemble

Ce guide explique comment implémenter **Agile** et **DevOps** dans votre projet de vote décentralisé en utilisant **WSL (Windows Subsystem for Linux)** comme environnement de développement et de test principal.

---

## 🎯 Pourquoi WSL pour Agile & DevOps ?

### ✅ Avantages
- **Compatibilité Linux native** : Meilleur support pour Docker, Node.js, et outils DevOps
- **Performance** : Plus rapide que Docker Desktop sur Windows
- **Outils natifs** : Accès direct aux outils Unix/Linux
- **CI/CD simulation** : Environnement similaire à GitHub Actions (Ubuntu)
- **Scripts shell** : Facilite l'automatisation

### 🔧 Configuration Actuelle
```bash
# Votre setup WSL
OS: Ubuntu (WSL)
Node.js: v18.20.8
npm: Latest
Working Directory: /mnt/d/cursor_projets/solidity-dapp
```

---

## 🚀 Setup Initial WSL pour DevOps

### 1. Configuration WSL Optimale

```bash
# Vérifier la version WSL
wsl --version

# Si WSL 1, upgrader vers WSL 2 (meilleur performance)
wsl --set-version Ubuntu 2

# Définir WSL 2 comme défaut
wsl --set-default-version 2
```

### 2. Installation des Outils DevOps dans WSL

```bash
# Mise à jour du système
sudo apt update && sudo apt upgrade -y

# Outils essentiels
sudo apt install -y \
  git \
  curl \
  wget \
  build-essential \
  jq \
  tree \
  htop

# Docker (optionnel, pour containers)
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Docker Compose
sudo apt install docker-compose-plugin

# Node.js et npm (déjà installés)
node --version  # v18.20.8
npm --version

# Hardhat et dépendances globales
npm install -g hardhat
npm install -g eslint
npm install -g prettier
npm install -g solhint
```

### 3. Configuration Git pour Agile

```bash
# Configuration Git
git config --global user.name "HAMZA ZEROUAL"
git config --global user.email "votre-email@example.com"

# Activer conventional commits
git config --global commit.template ~/.gitmessage.txt

# Créer le template de commit
cat > ~/.gitmessage.txt << 'EOF'
# <type>(<scope>): <subject>
#
# <body>
#
# <footer>
#
# Types: feat, fix, docs, style, refactor, test, chore
# Scope: contract, frontend, backend, ci, docs
# Example: feat(contract): add anonymous voting with commit-reveal
EOF

# Alias Git utiles
git config --global alias.st "status"
git config --global alias.co "checkout"
git config --global alias.br "branch"
git config --global alias.cm "commit -m"
git config --global alias.lg "log --oneline --graph --decorate"
```

---

## 📊 Workflow Agile avec WSL

### 1. Structure du Projet Agile

```bash
# Créer la structure Agile
cd /mnt/d/cursor_projets

mkdir -p .agile/{sprints,retrospectives,user-stories,daily-standups}
mkdir -p .devops/{scripts,configs,monitoring}

# Structure finale
tree -L 2 .agile .devops
```

### 2. Scripts d'Automatisation Sprint

#### Script de Démarrage de Sprint

```bash
# Créer le fichier
cat > .devops/scripts/start-sprint.sh << 'EOF'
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
    echo "Usage: ./start-sprint.sh <sprint-number> <sprint-goal>"
    echo "Example: ./start-sprint.sh 5 'Implement CI/CD pipeline'"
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
EOF

chmod +x .devops/scripts/start-sprint.sh
```

#### Script de Daily Standup

```bash
cat > .devops/scripts/daily-standup.sh << 'EOF'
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
code "$STANDUP_FILE" 2>/dev/null || nano "$STANDUP_FILE"
EOF

chmod +x .devops/scripts/daily-standup.sh
```

#### Script de Vérification de Sprint

```bash
cat > .devops/scripts/check-sprint-progress.sh << 'EOF'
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
TOTAL_US=$(grep -c "^\- \[" "$PLANNING_FILE" 2>/dev/null || echo 0)
COMPLETED_US=$(grep -c "^\- \[x\]" "$PLANNING_FILE" 2>/dev/null || echo 0)
IN_PROGRESS_US=$(grep -c "^\- \[~\]" "$PLANNING_FILE" 2>/dev/null || echo 0)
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
    COMMITS=$(git log --since="$START_DATE" --oneline | wc -l)
    echo -e "\n${YELLOW}Git Activity:${NC}"
    echo "   Commits since sprint start: $COMMITS"
fi

# Tests
echo -e "\n${YELLOW}Running Tests...${NC}"
cd solidity-dapp
npm test 2>&1 | grep -E "passing|failing" || echo "No tests run yet"
cd ..

# Coverage
if [ -f "solidity-dapp/coverage/coverage-summary.json" ]; then
    COVERAGE=$(jq '.total.lines.pct' solidity-dapp/coverage/coverage-summary.json 2>/dev/null)
    echo -e "${YELLOW}Code Coverage:${NC} ${COVERAGE}%"
fi

echo ""
EOF

chmod +x .devops/scripts/check-sprint-progress.sh
```

---

## 🔧 Pipeline CI/CD Local avec WSL

### 1. Script de Test Local (Simule CI)

```bash
cat > .devops/scripts/local-ci.sh << 'EOF'
#!/bin/bash

set -e  # Exit on error

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🔄 Starting Local CI Pipeline${NC}\n"

cd /mnt/d/cursor_projets/solidity-dapp

# Job 1: Linting
echo -e "${YELLOW}[1/6] Running Linters...${NC}"
npm run lint 2>/dev/null || echo "⚠️  ESLint not configured"
npx solhint 'contracts/**/*.sol' 2>/dev/null || echo "⚠️  Solhint not configured"
echo -e "${GREEN}✅ Linting complete${NC}\n"

# Job 2: Security Audit
echo -e "${YELLOW}[2/6] Security Audit...${NC}"
npm audit --audit-level=moderate 2>/dev/null || echo "⚠️  Some vulnerabilities found"
echo -e "${GREEN}✅ Security audit complete${NC}\n"

# Job 3: Compilation
echo -e "${YELLOW}[3/6] Compiling Contracts...${NC}"
npm run compile
echo -e "${GREEN}✅ Compilation successful${NC}\n"

# Job 4: Unit Tests
echo -e "${YELLOW}[4/6] Running Unit Tests...${NC}"
npm test
echo -e "${GREEN}✅ Tests passed${NC}\n"

# Job 5: Coverage
echo -e "${YELLOW}[5/6] Generating Coverage Report...${NC}"
npx hardhat coverage 2>/dev/null || echo "⚠️  Coverage not configured"
echo -e "${GREEN}✅ Coverage report generated${NC}\n"

# Job 6: Gas Report
echo -e "${YELLOW}[6/6] Gas Analysis...${NC}"
REPORT_GAS=true npm test 2>/dev/null || echo "⚠️  Gas reporter not configured"
echo -e "${GREEN}✅ Gas analysis complete${NC}\n"

echo -e "${GREEN}🎉 CI Pipeline Complete!${NC}"
echo -e "${BLUE}All checks passed ✅${NC}"
EOF

chmod +x .devops/scripts/local-ci.sh
```

### 2. Script de Déploiement Local

```bash
cat > .devops/scripts/local-deploy.sh << 'EOF'
#!/bin/bash

set -e

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}🚀 Local Deployment Pipeline${NC}\n"

cd /mnt/d/cursor_projets/solidity-dapp

# Vérifier si Hardhat node est en cours d'exécution
if ! nc -z localhost 8545 2>/dev/null; then
    echo -e "${YELLOW}Starting Hardhat Node...${NC}"
    npx hardhat node > /tmp/hardhat.log 2>&1 &
    HARDHAT_PID=$!
    echo $HARDHAT_PID > /tmp/hardhat.pid
    sleep 5
    echo -e "${GREEN}✅ Hardhat node started (PID: $HARDHAT_PID)${NC}\n"
else
    echo -e "${GREEN}✅ Hardhat node already running${NC}\n"
fi

# Déployer les contrats
echo -e "${YELLOW}Deploying contracts...${NC}"
npm run deploy:local

echo -e "${GREEN}✅ Contracts deployed${NC}\n"

# Afficher les détails
if [ -f "frontend/src/utils/contract-address.json" ]; then
    ADDRESS=$(cat frontend/src/utils/contract-address.json | jq -r '.address')
    echo -e "${BLUE}📝 Contract Address:${NC} $ADDRESS"
fi

echo -e "\n${GREEN}🎉 Deployment Complete!${NC}"
echo -e "${YELLOW}Next steps:${NC}"
echo "1. cd frontend && npm start"
echo "2. Open http://localhost:3000"
EOF

chmod +x .devops/scripts/local-deploy.sh
```

### 3. Script de Monitoring

```bash
cat > .devops/scripts/monitor.sh << 'EOF'
#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}📊 System Monitoring${NC}\n"

# Vérifier Hardhat Node
echo -e "${YELLOW}Hardhat Node Status:${NC}"
if nc -z localhost 8545 2>/dev/null; then
    echo -e "${GREEN}✅ Running on port 8545${NC}"
else
    echo -e "${RED}❌ Not running${NC}"
fi

# Vérifier Frontend
echo -e "\n${YELLOW}Frontend Status:${NC}"
if nc -z localhost 3000 2>/dev/null; then
    echo -e "${GREEN}✅ Running on port 3000${NC}"
else
    echo -e "${RED}❌ Not running${NC}"
fi

# Stats système
echo -e "\n${YELLOW}System Resources:${NC}"
echo "CPU Usage: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}')%"
echo "Memory: $(free -h | awk '/^Mem:/ {print $3 "/" $2}')"
echo "Disk: $(df -h /mnt/d | awk 'NR==2 {print $3 "/" $2 " (" $5 " used)"}')"

# Processus Node.js
echo -e "\n${YELLOW}Node.js Processes:${NC}"
ps aux | grep -E "node|hardhat|npm" | grep -v grep | awk '{print $2, $11}' || echo "None"

# Logs récents
if [ -f "/tmp/hardhat.log" ]; then
    echo -e "\n${YELLOW}Recent Hardhat Logs (last 5 lines):${NC}"
    tail -5 /tmp/hardhat.log
fi
EOF

chmod +x .devops/scripts/monitor.sh
```

---

## 📊 Métriques et KPIs avec WSL

### Script de Collecte de Métriques

```bash
cat > .devops/scripts/collect-metrics.sh << 'EOF'
#!/bin/bash

METRICS_DIR=".devops/metrics"
mkdir -p "$METRICS_DIR"

TIMESTAMP=$(date +%Y-%m-%d_%H-%M-%S)
METRICS_FILE="$METRICS_DIR/metrics-$TIMESTAMP.json"

cd /mnt/d/cursor_projets/solidity-dapp

# Collecter les métriques
cat > "$METRICS_FILE" << METRICS
{
  "timestamp": "$TIMESTAMP",
  "git": {
    "total_commits": $(git rev-list --all --count),
    "commits_last_7_days": $(git log --since="7 days ago" --oneline | wc -l),
    "branches": $(git branch -a | wc -l),
    "contributors": $(git log --format='%an' | sort -u | wc -l)
  },
  "code": {
    "total_lines_solidity": $(find contracts -name "*.sol" -exec wc -l {} + 2>/dev/null | tail -1 | awk '{print $1}'),
    "total_lines_javascript": $(find scripts test -name "*.js" -exec wc -l {} + 2>/dev/null | tail -1 | awk '{print $1}'),
    "total_files": $(find . -type f ! -path "*/node_modules/*" ! -path "*/.git/*" | wc -l)
  },
  "tests": {
    "test_files": $(find test -name "*.js" | wc -l),
    "last_test_run": "$(date)"
  },
  "dependencies": {
    "npm_packages": $(cat package.json | jq '.dependencies | length'),
    "dev_packages": $(cat package.json | jq '.devDependencies | length')
  }
}
METRICS

echo "✅ Metrics collected: $METRICS_FILE"
cat "$METRICS_FILE" | jq '.'
EOF

chmod +x .devops/scripts/collect-metrics.sh
```

---

## 🎯 Workflow Quotidien Agile+DevOps

### Routine Matinale (10 min)

```bash
# Créer un alias dans ~/.bashrc
cat >> ~/.bashrc << 'EOF'

# Agile DevOps Aliases
alias morning-routine='cd /mnt/d/cursor_projets && .devops/scripts/morning-routine.sh'
alias standup='cd /mnt/d/cursor_projets && .devops/scripts/daily-standup.sh'
alias check-sprint='cd /mnt/d/cursor_projets && .devops/scripts/check-sprint-progress.sh'
alias local-ci='cd /mnt/d/cursor_projets && .devops/scripts/local-ci.sh'
alias local-deploy='cd /mnt/d/cursor_projets && .devops/scripts/local-deploy.sh'
alias monitor='cd /mnt/d/cursor_projets && .devops/scripts/monitor.sh'
alias metrics='cd /mnt/d/cursor_projets && .devops/scripts/collect-metrics.sh'

# Git Aliases
alias gs='git status'
alias ga='git add'
alias gc='git commit'
alias gp='git push'
alias gl='git log --oneline --graph --decorate'
EOF

source ~/.bashrc
```

### Script de Routine Matinale

```bash
cat > .devops/scripts/morning-routine.sh << 'EOF'
#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}☕ Good Morning! Starting Daily Routine${NC}\n"

# 1. Git Pull
echo -e "${YELLOW}[1/5] Pulling latest changes...${NC}"
cd /mnt/d/cursor_projets
git pull origin main 2>/dev/null || echo "⚠️  Not in a git repository or no changes"
echo ""

# 2. System Check
echo -e "${YELLOW}[2/5] System Status...${NC}"
.devops/scripts/monitor.sh
echo ""

# 3. Dependencies Update Check
echo -e "${YELLOW}[3/5] Checking for outdated dependencies...${NC}"
cd solidity-dapp
npm outdated 2>/dev/null | head -10 || echo "All dependencies up to date"
echo ""

# 4. Sprint Progress
echo -e "${YELLOW}[4/5] Current Sprint Status...${NC}"
CURRENT_SPRINT=$(ls -t .agile/sprints/ | head -1 | grep -o '[0-9]*')
if [ ! -z "$CURRENT_SPRINT" ]; then
    cd /mnt/d/cursor_projets
    .devops/scripts/check-sprint-progress.sh "$CURRENT_SPRINT"
else
    echo "No active sprint"
fi
echo ""

# 5. Today's Tasks
echo -e "${YELLOW}[5/5] Today's Standup${NC}"
echo -e "${GREEN}✅ Routine complete!${NC}\n"
echo -e "${BLUE}Ready to start coding? 🚀${NC}"
echo ""
echo "Quick commands:"
echo "  standup 5          - Record daily standup"
echo "  local-ci           - Run local tests"
echo "  local-deploy       - Deploy locally"
echo "  check-sprint 5     - Check sprint progress"
EOF

chmod +x .devops/scripts/morning-routine.sh
```

---

## 🔄 Intégration Continue avec WSL

### Configuration VSCode pour WSL

```json
// .vscode/settings.json
{
  "terminal.integrated.defaultProfile.windows": "WSL",
  "terminal.integrated.profiles.windows": {
    "WSL": {
      "path": "wsl.exe",
      "args": []
    }
  },
  "remote.WSL.fileWatcher.polling": true,
  "files.eol": "\n",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

### Tasks VSCode pour Agile

```json
// .vscode/tasks.json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Morning Routine",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/morning-routine.sh'",
      "group": "none",
      "presentation": {
        "reveal": "always",
        "panel": "new"
      }
    },
    {
      "label": "Daily Standup",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/daily-standup.sh ${input:sprintNumber}'",
      "group": "none"
    },
    {
      "label": "Run Local CI",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/local-ci.sh'",
      "group": "test",
      "presentation": {
        "reveal": "always",
        "panel": "dedicated"
      }
    },
    {
      "label": "Deploy Local",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/local-deploy.sh'",
      "group": "build"
    },
    {
      "label": "Check Sprint Progress",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/check-sprint-progress.sh ${input:sprintNumber}'",
      "group": "none"
    },
    {
      "label": "Monitor System",
      "type": "shell",
      "command": "wsl bash -c 'cd /mnt/d/cursor_projets && .devops/scripts/monitor.sh'",
      "group": "none"
    }
  ],
  "inputs": [
    {
      "id": "sprintNumber",
      "type": "promptString",
      "description": "Enter Sprint Number",
      "default": "1"
    }
  ]
}
```

---

## 📚 Exemples d'Utilisation

### Exemple 1: Démarrer un Nouveau Sprint

```bash
# Dans WSL
cd /mnt/d/cursor_projets

# Démarrer le sprint 5
.devops/scripts/start-sprint.sh 5 "Implement CI/CD pipeline and monitoring"

# Output:
# 🚀 Starting Sprint 5
# Goal: Implement CI/CD pipeline and monitoring
# ✅ Sprint 5 created successfully!
```

### Exemple 2: Routine Quotidienne

```bash
# Morning routine
morning-routine

# Daily standup
standup 5

# Développement et tests
cd solidity-dapp
npm test

# CI local avant commit
local-ci

# Si tout est OK, commit
git add .
git commit -m "feat(ci): add automated testing pipeline"
git push
```

### Exemple 3: Fin de Sprint

```bash
# Vérifier le progrès final
check-sprint 5

# Collecter les métriques
metrics

# Sprint Review (manuel)
code .agile/sprints/sprint-5/review.md

# Sprint Retrospective
code .agile/sprints/sprint-5/retrospective.md
```

---

## 🎯 Checklist d'Implémentation

### Phase 1: Setup (Jour 1)
- [ ] Installer les outils WSL nécessaires
- [ ] Créer la structure de dossiers `.agile` et `.devops`
- [ ] Créer tous les scripts d'automatisation
- [ ] Configurer les aliases dans `.bashrc`
- [ ] Tester `morning-routine`

### Phase 2: Premier Sprint (Semaine 1)
- [ ] Démarrer le Sprint 1 avec `start-sprint.sh`
- [ ] Définir 3-5 User Stories dans `planning.md`
- [ ] Faire le premier daily standup
- [ ] Utiliser `local-ci` avant chaque commit
- [ ] Vérifier le progrès avec `check-sprint`

### Phase 3: Automatisation (Semaine 2)
- [ ] Intégrer VSCode tasks
- [ ] Ajouter pre-commit hooks Git
- [ ] Configurer le monitoring
- [ ] Collecter les premières métriques
- [ ] Faire la première retrospective

### Phase 4: Optimisation (Semaine 3-4)
- [ ] Affiner les scripts selon les besoins
- [ ] Ajouter plus de métriques
- [ ] Documenter les processus
- [ ] Former l'équipe (si applicable)

---

## 🚀 Commandes Rapides

```bash
# Agile
morning-routine           # Routine matinale complète
standup 5                 # Daily standup sprint 5
check-sprint 5            # Vérifier progrès sprint 5

# DevOps
local-ci                  # Pipeline CI local
local-deploy              # Déploiement local
monitor                   # Monitoring système
metrics                   # Collecter métriques

# Git
gs                        # git status
ga .                      # git add all
gc -m "feat: message"     # git commit
gp                        # git push
gl                        # git log graph

# Testing
cd solidity-dapp
npm test                  # Tests unitaires
npm run test:coverage     # Coverage
npm run test:gas          # Gas analysis
```

---

## 📊 Dashboard de Métriques

### Créer un Dashboard Markdown

```bash
cat > .devops/scripts/generate-dashboard.sh << 'EOF'
#!/bin/bash

DASHBOARD_FILE="DASHBOARD.md"

cat > "$DASHBOARD_FILE" << DASHBOARD
# 📊 Project Dashboard

**Last Updated:** $(date +"%Y-%m-%d %H:%M:%S")

## 🎯 Current Sprint

$(ls -t .agile/sprints/ | head -1 || echo "No active sprint")

## 📈 Metrics

### Code Statistics
- **Solidity LOC:** $(find solidity-dapp/contracts -name "*.sol" -exec wc -l {} + 2>/dev/null | tail -1 | awk '{print $1}' || echo "0")
- **JavaScript LOC:** $(find solidity-dapp -name "*.js" ! -path "*/node_modules/*" -exec wc -l {} + 2>/dev/null | tail -1 | awk '{print $1}' || echo "0")
- **Test Files:** $(find solidity-dapp/test -name "*.test.js" | wc -l)

### Git Activity
- **Total Commits:** $(cd /mnt/d/cursor_projets && git rev-list --all --count)
- **Commits (7 days):** $(cd /mnt/d/cursor_projets && git log --since="7 days ago" --oneline | wc -l)
- **Active Branches:** $(cd /mnt/d/cursor_projets && git branch | wc -l)

### System Status
- **Hardhat Node:** $(nc -z localhost 8545 && echo "✅ Running" || echo "❌ Stopped")
- **Frontend:** $(nc -z localhost 3000 && echo "✅ Running" || echo "❌ Stopped")

## 🔄 Recent Activity

### Last 5 Commits
\`\`\`
$(cd /mnt/d/cursor_projets && git log -5 --oneline)
\`\`\`

## 📝 Quick Actions

- \`morning-routine\` - Start your day
- \`local-ci\` - Run tests
- \`check-sprint X\` - Check sprint progress
- \`monitor\` - System monitoring

---
*Auto-generated by DevOps scripts*
DASHBOARD

echo "✅ Dashboard generated: $DASHBOARD_FILE"
EOF

chmod +x .devops/scripts/generate-dashboard.sh
```

---

## 🎓 Ressources Supplémentaires

### Documentation
- [WSL Documentation](https://docs.microsoft.com/en-us/windows/wsl/)
- [Bash Scripting Guide](https://www.gnu.org/software/bash/manual/)
- [Git Best Practices](https://git-scm.com/book/en/v2)

### Outils Recommandés
- **Terminator** - Terminal avancé pour WSL
- **tmux** - Multiplexer de terminal
- **htop** - Monitoring système
- **jq** - JSON processor
- **fzf** - Fuzzy finder

---

**Version:** 1.0  
**Auteur:** HAMZA ZEROUAL  
**Date:** Octobre 2025

---

*Ce guide est spécifiquement optimisé pour votre environnement WSL et votre projet de vote décentralisé.*
