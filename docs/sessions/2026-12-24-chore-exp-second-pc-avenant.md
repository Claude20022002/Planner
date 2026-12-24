# Session du 2026-12-24 · EXP, second PC de calcul · `chore/exp-second-pc-avenant`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session dédiée au second PC |
| Chantier | EXP (bloc A, « Héberger une école seule ») |
| Dossier de travail | `..\travaux-planner\exp-second-pc-avenant` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Préparer le second PC sous Windows du même réseau, pour le solveur (MOT-14, mesures) et les tâches lourdes (parcours, intégration), selon la décision du chef du 24 déc., 18 h 29.

## Plan

- Plan d'origine, visé le 22 déc. : [exp-second-pc-calculs.md](../conception/exploitation/exp-second-pc-calculs.md) (#597).
- **Avenant 1**, visé par le chef le 24 déc., réponse lue à 18 h 47 : [exp-second-pc-avenant-1.md](../conception/exploitation/exp-second-pc-avenant-1.md). Il prévoit Docker Desktop, le solveur en Java joint par un tunnel SSH (port local 18080), un jeton propre au PC, les parcours et l'intégration sur le PC, et des lancements par les seules sessions Claude.

## Fait

**Dépôt** (branche `chore/exp-second-pc-avenant`, depuis `origin/main` `660bb6a5`) :

| Commit | Contenu |
|---|---|
| `b1f873a9` | avenant 1, à viser |
| `d28d8e38` | visa du chef inscrit |
| `9707c546`, `00c938de` | propriétaire du PC : un membre de l'équipe (Whissy) ; son accord, rapporté par le chef |
| `a45613cd` | commande du jeton valable dans PowerShell 5.1 |
| commit de cette fiche | avenant sans nom de compte, et cette fiche |

**Sur le PC** (avec le chef, qui a lancé toutes les commandes d'administrateur) :

- **Réseau et accès** :
  - Tailscale est sur le PC et le portable, avec le compte du chef ;
  - compte Windows standard créé, puis profil ouvert une fois ;
  - OpenSSH Server actif, règle du pare-feu limitée à la plage de Tailscale ;
  - `sshd_config` : clé seule, mot de passe et `keyboard-interactive` refusés, un seul compte admis. La copie d'origine est `sshd_config.avant-planner`.
- **Énergie** : jamais de veille ni d'hibernation sur secteur.
- **Outils** :
  - Git, Python 3.13 et Docker Desktop pour toute la machine. Java 21 (Temurin) y était déjà ;
  - Node 22.24.0 (comme la CI) et Maven 3.10.3 dans le seul compte standard. Le Node 24 de Whissy n'a pas été touché. L'environnement se charge par `env.ps1`, dans le dossier `outils` du compte ;
  - politique d'exécution `RemoteSigned` pour ce compte seul.
- **Dépôt sur le PC** : clone public sans jeton dans `C:\calculs\Planner` (`f6ecfc11`), `npm ci` du backend et du frontend, Chromium de Playwright.
- **Solveur** :
  - construit en 126 s, `hestim-solver.jar` (27,2 Mo), copié dans `C:\calculs\solveur` ;
  - lanceur `lancer.cmd` : priorité processeur basse, relance automatique, jeton lu dans le registre du compte ;
  - tâche planifiée `Planner-solveur` : au démarrage, avec mot de passe enregistré (le mode S4U a été refusé), priorité 5, sans limite de durée, sur secteur seulement.
- **Jeton** : `SOLVER_TOKEN` propre au PC, généré par le chef dans la session du compte standard. Il est copié sur le portable dans `SOLVER_TOKEN_PC_CALCUL` sans jamais être affiché ; seule son empreinte a été comparée.
- **Droit Windows** : « Ouvrir une session en tant que tâche » donné au compte standard. Java est exempté du bridage d'énergie (EcoQoS).
- **Docker Desktop** : premier lancement fait par le chef dans la session du compte standard. Ce compte est membre de `docker-users`.

**Sur le portable** (essai iPhone, demandé par le chef) :

- dossier `..\travaux-planner\essai-iphone`, détaché sur `origin/main` `f6ecfc11` ;
- base MySQL jetable `planner_essai_iphone` (127.0.0.1:3390) avec le jeu de démonstration fictif ;
- `backend/.env` local, ignoré par Git ;
- serveur sur le port 5000, branché sur le solveur du PC par le tunnel 18080 ;
- la double authentification des administrateurs est coupée sur cette base jetable seulement (`MFA_ADMINS_OBLIGATOIRE=false`).

## Vérifié

| Contrôle | Résultat |
|---|---|
| Connexion SSH par clé | passe, avec le compte standard |
| Connexion sans clé | refusée ; seule `publickey` est proposée |
| Port 22 depuis le réseau de la maison, hors Tailscale | fermé (le PC répond au ping sur son adresse locale) |
| Port 8080 par Tailscale et par le réseau de la maison | fermé ; le solveur n'écoute que sur `127.0.0.1:8080` |
| Tunnel 18080 | `/health` 200 ; sans jeton 401 ; avec jeton, la demande passe le filtre (404 sur un calcul inexistant) |
| Connexion à l'API locale de l'essai iPhone | 200 (étudiant de démonstration et administrateur) |
| Génération de la démonstration (S1, 120 s) | **échec** : « Service de génération injoignable ». Le client du backend attend 15 s (`DELAI_MS`) ; le solveur, alors bridé, a mis plus longtemps à accepter le problème, puis l'a résolu seul (265 séances, score final −124 dur / −53 souple, phase de construction non finie en 120 s). Pas relancée après la correction de la priorité. |
| Démarrage du solveur | 96 à 104 s avec la tâche à la priorité 7 par défaut (mémoire et disque à priorité basse) ; **17 s** après le passage à la priorité 5 |

Pas lancés :
- la connexion par Tailscale depuis un autre réseau (vérification 1 du plan d'origine) ;
- l'intégration et les parcours sur le PC (vérification 10 de l'avenant) ;
- le banc court d'EDT-03 à 960 étudiants.

## Écarts avec le plan

- **Propriétaire** : le PC est celui de Whissy, pas du chef. Son accord est rapporté par le chef et noté dans l'avenant.
- **Node 22 et non 24** : la CI de `main` utilise Node 22. Node 22 est installé dans le compte standard seul, parce que le Node 24 de Whissy occupe déjà l'emplacement commun.
- **Docker** : il était déjà installé par Whissy ; il a été mis à jour. Docker Desktop ne tourne en principe que dans une session à la fois. La question de savoir si Whissy s'en sert dans sa propre session reste ouverte.
- **Lancement du solveur** (§ 3 de l'avenant) : la tâche « une fois » de l'avenant ne marche pas.
  - un processus lancé par SSH meurt à la déconnexion ;
  - une tâche interactive créée par le compte standard démarre, mais reste figée ;
  - le mode S4U est refusé, même avec le droit « tâche » ;
  - d'où la tâche au démarrage, avec mot de passe enregistré (prévue par le § 2.4 du plan d'origine). Si le mot de passe du compte change, il faut recréer la tâche.
- **Sur secteur seulement** : la tâche ne démarre pas sur batterie. Le PC de Whissy est un portable : c'est voulu.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Whissy se sert-il de Docker Desktop dans sa propre session ? | S'il ne s'en sert pas ou rarement, garder A1 (Docker dans la session du compte standard) | au chef |
| 2 | Combien de cœurs donner aux bancs ? Le PC a 16 processeurs logiques. | Jusqu'à 12 fils de calcul pour les bancs, en gardant 4 cœurs pour Whissy ; plusieurs calculs en parallèle plutôt que plus de fils par calcul (P1 est sortie NON FAVORABLE ce soir) | au chef et à l'équipe 3 « Solveur » |
| 3 | Les mesures de MOT-14 passent-elles du serveur de production à ce PC ? | Oui, plus aucun banc long sur la production (proposition 4 du plan d'origine) | au chef |
| 4 | Le commit `a45613cd` contient le nom du compte standard (corrigé dans cette fiche). Faut-il réécrire l'historique avant le push ? | Non : c'est un nom générique, sans adresse ni secret | au chef |

## État laissé

- Pour `suivi.md` (le coordinateur le reporte) : second PC de calcul → **installé** (accès, outils, solveur au démarrage, tunnel et jeton vérifiés) ; restent l'essai de génération, l'intégration et les parcours sur le PC, puis le premier banc.
- **Le coordinateur doit inscrire dans `decisions.md`** :
  - le visa de l'avenant 1 (24 déc., 18 h 47) ;
  - l'accord du propriétaire du PC ;
  - le choix « cette session continue » après la session en double (chef, 24 déc.).
- **Sur le portable**, ces processus tournent encore et s'arrêtent avec cette session :
  - le serveur de l'essai (port 5000) ;
  - le tunnel SSH 18080.
  Le conteneur `planner_essai_iphone` reste en marche.

## Reste à faire, dans l'ordre

1. Rouvrir le tunnel, relancer le serveur de l'essai iPhone, puis relancer la génération de la démonstration sur le solveur, désormais à 17 s de démarrage. Si le solveur met encore plus de 15 s à accepter le problème, le noter : c'est le délai du client (`DELAI_MS`), à traiter dans un plan à part.
2. Essai iPhone du chef : ouvrir le pare-feu du portable (Wi-Fi en Privé, règle sur les ports 5000 et 8081), lancer Expo, se connecter avec un compte étudiant de démonstration.
3. Sur le PC : une suite d'intégration (base MySQL jetable sur `127.0.0.1`), puis les parcours ; comparer au portable sur le même commit (vérifications 9 et 10).
4. Premier banc court (EDT-03 à 960 étudiants), puis répondre aux questions 2 et 3 avec l'équipe 3 « Solveur ».
5. Vérifier la connexion par Tailscale depuis un autre réseau (partage de connexion du téléphone).

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\exp-second-pc-avenant" push -u origin chore/exp-second-pc-avenant
gh pr create --base main --head chore/exp-second-pc-avenant --title "EXP : avenant 1 du second PC de calcul (solveur par tunnel, Docker, parcours)" --fill
```

## Prompt de reprise

```text
Tu reprends la mise en place du second PC de calcul (chantier EXP), sur la branche
chore/exp-second-pc-avenant, dans le dossier ..\travaux-planner\exp-second-pc-avenant.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/exploitation/exp-second-pc-calculs.md, son avenant
docs/conception/exploitation/exp-second-pc-avenant-1.md (visé le 24 déc.) et cette fiche
(docs/sessions/2026-12-24-chore-exp-second-pc-avenant.md).
Le PC appartient à Whissy (accord rapporté par le chef). On le joint depuis le portable
avec l'alias SSH pc-calcul : clé dédiée, via l'agent SSH de Windows. Utilise
C:\Windows\System32\OpenSSH\ssh.exe et non le ssh de Git Bash. Pour les scripts, passe
par powershell -EncodedCommand. Son adresse, ses comptes et son jeton restent hors du
dépôt.
Fait : accès par clé seule sur Tailscale ; outils ; clone ; solveur lancé par la tâche
Planner-solveur au démarrage, sur 127.0.0.1:8080, démarrage en 17 s ; tunnel 18080 et
jeton vérifiés.
Pièges : un processus lancé par SSH meurt à la déconnexion ; une tâche interactive reste
figée ; le PC ne lance la tâche que sur secteur.
Reste : rouvrir le tunnel
(ssh -N -L 18080:127.0.0.1:8080 pc-calcul), relancer le backend de l'essai iPhone
(..\travaux-planner\essai-iphone\backend, node server.js, base jetable sur le port 3390),
relancer la génération du S1 de la démonstration ; puis l'intégration et les parcours sur
le PC, le banc court d'EDT-03 et la vérification depuis un autre réseau.
Questions en attente : Docker de Whissy, cœurs donnés aux bancs, mesures MOT-14 sur ce PC
plutôt que sur la production, historique de a45613cd.
Règles : rien sur le PC sans l'accord du chef ; pas de code hors du plan validé ;
questions avant toute supposition ; fiche de session à jour en fin de session ;
suivi.md non modifié ; jamais de git push ; pas de co-auteur.
```
