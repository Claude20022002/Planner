# MOT-14 · Plan court : le noyau devient le moteur de production

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) (partie de Planification) |
| Branche | `chore/mot-14-bascule-noyau` (depuis `origin/main`, `506e8cd6`) |
| Rédigé par | coordinateur (session Claude Code), le 21 déc. 2026 |
| Taille | S : un réglage du serveur, aucun code |
| Décision | **chef, 21 déc. 2026, 10 h 17** (outil de questions) : le noyau passe en production, après le verdict réussi d'E6c ([decisions.md](../../plan/decisions.md), 21 déc., 9 h 04) |
| **Validé** | **visé par le chef le 21 déc. 2026 à 13 h 50** (message) ; commandes lancées par le coordinateur, sur autorisation du chef |

## 1. Ce qui change

Le solveur choisit son moteur au démarrage par la variable `SOLVER_MOTEUR` (`solver.moteur` dans `solver/src/main/resources/application.properties`). Le `docker-compose.yml` la règle à `${SOLVER_MOTEUR:-timefold}` ; le serveur ne la définit pas dans `.env.docker`, il tourne donc sur Timefold.

Après la bascule, `SOLVER_MOTEUR=noyau` : chaque calcul part sur le noyau ; s'il échoue ou ne place rien, un **unique** calcul Timefold prend le relais (`MoteurNoyau`, `raisonRelais` dans le rapport). C'est le montage mesuré par E6 et E6c.

Rien d'autre ne change : ni image, ni code, ni base, ni migration. Le conteneur `hestim_solver` est recréé avec la même image (révision `d51ccbcc`, dont `solver/src/main` est identique à `main` au 21 déc.).

## 2. Quand

**Après la fin de CX-33** (vers 17 h 30, heure du serveur). La recréation du conteneur et la première génération d'essai prennent du processeur sur la machine qui mesure CX-33 : les faire pendant la mesure fausserait ses temps.

## 3. Les commandes (lancées par le chef, sur le serveur)

```bash
cd /opt/hestim
COMPOSE="docker compose --env-file .env.docker -f docker-compose.yml -f deploy/vps/docker-compose.vps.yml"
grep -c '^SOLVER_MOTEUR=' .env.docker          # attendu : 0 (sinon, corriger la ligne existante)
cp .env.docker .env.docker.avant-noyau
echo 'SOLVER_MOTEUR=noyau' >> .env.docker
$COMPOSE config --quiet && $COMPOSE up -d --no-deps --force-recreate solver
docker exec hestim_solver printenv SOLVER_MOTEUR                 # attendu : noyau (une variable nommée, jamais l'environnement complet : skill coordination, § 6 bis)
docker inspect hestim_solver --format '{{.State.Health.Status}}'  # attendu : healthy (après une minute)
```

**Fait le 21 déc. 2026 à 16 h 27** (heure du serveur) par le coordinateur, après la fin de CX-33 (16 h 22) : aucune ligne `SOLVER_MOTEUR` avant ; copie `.env.docker.avant-noyau` ; solveur recréé seul ; `printenv` donne `noyau`, conteneur `healthy`, journaux sans erreur, site 200. Le serveur et le site sont ensuite passés à `ed20c127` par `deployer.sh` (16 h 47), le solveur gardé tel quel, toujours sur `noyau`.

## 4. La vérification

1. Le conteneur est `healthy` et le site répond comme avant.
2. Le chef lance **une** génération depuis le site, sur l'école de démonstration : le rapport de génération affiche « Noyau Planner » comme moteur utilisé, sans raison de relais. Aucune lecture directe de la base de démonstration.
3. Les journaux du solveur ne montrent ni « Calcul noyau … refusé ou en échec » ni erreur : `docker logs --since 15m hestim_solver 2>&1 | grep -iE 'noyau|error' | tail -20`.

## 5. Le retour arrière

```bash
cd /opt/hestim
sed -i '/^SOLVER_MOTEUR=/d' .env.docker    # retire la seule ligne ajoutée, sans perdre un réglage changé depuis
$COMPOSE up -d --no-deps --force-recreate solver
docker exec hestim_solver printenv SOLVER_MOTEUR   # attendu : timefold
```

À faire si la vérification échoue, ou si un calcul de production passe en relais Timefold de façon répétée. Le relais reste de toute façon actif : un échec du noyau ne laisse pas l'école sans planning.

## 6. Ce que ce plan ne fait pas

- Il ne change pas la valeur par défaut du dépôt (`timefold` dans `docker-compose.yml` et `application.properties`). Une nouvelle installation reste sur Timefold tant qu'une PR ne la change pas ; proposée après une semaine sans relais en production.
- Il ne retire pas Timefold : il reste le relais.
- Il ne touche ni au banc (`planner-bench`) ni à CX-33.
