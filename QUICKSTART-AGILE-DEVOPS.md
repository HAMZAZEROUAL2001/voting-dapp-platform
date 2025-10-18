# 🚀 Guide Rapide - Scripts Agile & DevOps avec WSL

## ✅ Scripts Disponibles

Tous les scripts sont dans `.devops/scripts/` et s'exécutent avec WSL.

### 📊 Gestion Agile

#### 1. Démarrer un nouveau Sprint
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/start-sprint.sh <numero> '<objectif>'"
```

**Exemple :**
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/start-sprint.sh 1 'Setup CI/CD infrastructure'"
```

#### 2. Daily Standup
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/daily-standup.sh <numero-sprint>"
```

**Exemple :**
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/daily-standup.sh 1"
```

#### 3. Vérifier le Progrès du Sprint
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/check-sprint-progress.sh <numero-sprint>"
```

**Exemple :**
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/check-sprint-progress.sh 1"
```

### 🔧 Scripts DevOps

#### 4. Pipeline CI Local
```powershell
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/local-ci.sh"
```
Exécute : Linting → Security Audit → Compilation → Tests → Coverage → Gas Analysis

#### 5. Monitoring
```powershell
# À créer si nécessaire
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/monitor.sh"
```

---

## 🎯 Workflow Quotidien Recommandé

### Matin (10h)
```powershell
# 1. Daily Standup
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/daily-standup.sh 1"

# 2. Vérifier le progrès
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/check-sprint-progress.sh 1"
```

### Avant chaque Commit
```powershell
# Exécuter le CI local
wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/local-ci.sh"

# Si tout passe, commit !
git add .
git commit -m "feat(contract): add new feature"
git push
```

### Fin de Sprint (tous les 2 semaines)
1. Sprint Review - Présenter ce qui a été fait
2. Sprint Retrospective - Amélioration continue
3. Démarrer le nouveau sprint

---

## 📁 Structure Créée

```
.agile/
├── sprints/
│   └── sprint-1/
│       ├── planning.md          # User stories et planning
│       └── daily-tracking.md    # Suivi quotidien
├── daily-standups/
│   └── standup-2025-10-18.md   # Standups quotidiens
├── retrospectives/              # À remplir en fin de sprint
└── user-stories/                # Stories détaillées

.devops/
├── scripts/
│   ├── start-sprint.sh          ✅ Créé
│   ├── daily-standup.sh         ✅ Créé
│   ├── check-sprint-progress.sh ✅ Créé
│   └── local-ci.sh              ✅ Créé
├── configs/                     # Configurations
├── monitoring/                  # Dashboards
└── metrics/                     # Métriques collectées
```

---

## 🎓 Compétences Apprises

### Agile
- ✅ Sprint Planning
- ✅ Daily Standups
- ✅ Sprint Review & Retrospective
- ✅ User Stories
- ✅ Velocity tracking

### DevOps
- ✅ CI/CD local
- ✅ Automated testing
- ✅ Script automation avec bash
- ✅ WSL integration
- ✅ Git workflow

---

## 💡 Astuces

### Créer des Alias PowerShell
Ajoutez dans votre profil PowerShell (`notepad $PROFILE`) :

```powershell
# Agile aliases
function Start-Sprint {
    param($Number, $Goal)
    wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/start-sprint.sh $Number '$Goal'"
}

function Daily-Standup {
    param($SprintNumber)
    wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/daily-standup.sh $SprintNumber"
}

function Check-Sprint {
    param($SprintNumber)
    wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/check-sprint-progress.sh $SprintNumber"
}

function Run-CI {
    wsl bash -c "cd /mnt/d/cursor_projets && ./.devops/scripts/local-ci.sh"
}

# Ensuite utilisez simplement :
# Start-Sprint 1 "My goal"
# Daily-Standup 1
# Check-Sprint 1
# Run-CI
```

### Tester dans WSL directement
```powershell
# Ouvrir un terminal WSL dans le projet
wsl bash -c "cd /mnt/d/cursor_projets && bash"

# Puis utiliser directement :
./.devops/scripts/start-sprint.sh 2 "New sprint"
./.devops/scripts/daily-standup.sh 2
./.devops/scripts/check-sprint-progress.sh 2
```

---

## 🐛 Debugging

### Si un script ne s'exécute pas
```powershell
# Vérifier les permissions
wsl bash -c "cd /mnt/d/cursor_projets && ls -la .devops/scripts/"

# Rendre exécutable
wsl bash -c "cd /mnt/d/cursor_projets && chmod +x .devops/scripts/*.sh"
```

### Voir les erreurs détaillées
```powershell
# Ajouter bash -x pour debug
wsl bash -x -c "cd /mnt/d/cursor_projets && ./.devops/scripts/your-script.sh"
```

---

## 📚 Prochaines Étapes

1. **Remplir le Sprint Planning** : `.agile/sprints/sprint-1/planning.md`
2. **Définir vos User Stories** avec critères d'acceptation
3. **Faire votre premier Daily Standup**
4. **Exécuter le CI local avant chaque commit**
5. **Suivre le progrès quotidiennement**

---

**Créé le :** 2025-10-18  
**Version :** 1.0  
**Auteur :** HAMZA ZEROUAL
