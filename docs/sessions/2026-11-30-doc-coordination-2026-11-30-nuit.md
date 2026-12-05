# Session du 2026-11-30 · coordination (nuit) · `doc/coordination-2026-11-30-nuit`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef ; suite de la session du soir (fiche `2026-11-30-doc-coordination-2026-11-30-soir.md`) ; close le 2 déc. vers 22 h 15 |
| Chantier | coordination |
| Dossier de travail | `..\travaux-planner\coordination-2026-11-30-nuit` |
| Branche | partie de `origin/main` `59a688d7` (#318 fusionnée) ; PR #322 ouverte à `8a2be6db`, la branche a avancé depuis (à repousser) |

## Objectif de la session

Après les fusions du soir : clore la conception de l'étape 3, lancer la suite choisie par le chef (QUA-13, QJE-18, décisions rouvertes) et répartir le travail.

## Fait

- **INS-03** : report du visa relu (`14c1517d`) ; conception de l'étape 3 terminée (six plans visés).
- **QUA-13** :
  - plan de Codex importé et relu (`b92a7253`), **visé par le chef** avec un verdict à deux niveaux (une régression ou une panne d'infrastructure en rouge ; les étapes attendues listées sans faire échouer la CI) ;
  - report du visa et deux corrections importés (`ecd1e755`, bundles vérifiés, fichiers identiques aux objets) ;
  - lot a confié à une session Claude (prompt dans la fiche de mission).
- **QJE-18** :
  - étape A relue (`7085bb5d`) ;
  - **J1 « Le Courrier du port » visé par le chef**, questions 3 et 4 tranchées par le coordinateur ;
  - code relu : `1e602d37`, puis `922c2fa1` ;
  - **image de J1 livrée par Codex** dans `boites\ressources\qje-18\j1\` (14 984 o, 512 × 512, planche avec trois images existantes). Le coordinateur l'a regardée : style conforme, aucun texte, chiffre, logo, drapeau ni personne. Elle attend le visa du chef sur la planche.
- **Agent de Cursor** :
  - mission `decisions-rouvertes` : MOB-11, COU-12 et COU-02, un plan à la fois ;
  - **MOB-11 relu (faits vérifiés dans le code) et visé par le chef** : coller le lien reçu dans l'app, code TOTP dans l'app, outil d'administration existant, aucune migration.
- **Trouvé en relisant** :
  - `mobile/app.json` porte le nom de l'école pilote (slug, schéma, paquet) : plan court au chef ;
  - le texte commun « cadre » des simulations parle de « sécurité robotique » ;
  - les deux plans courts sont confiés à Codex.
- **Fichiers d'état** : `decisions.md`, `suivi.md` (état de 19 h 45 en tête, lignes QUA-13, QJE-18, MOB et COU, étude des parcours), fiches de mission `qua-13-recette-automatique.md`, `qje-18-atelier-jeux.md` et `decisions-rouvertes.md`.

## Vérifié

- **J1**, rejoué dans une copie du coordinateur, supprimée ensuite (les `node_modules` du dépôt principal sont intacts) :
  - 114 tests serveur, 20 tests mobile, neutralité ;
  - deux mutants détectés : la bonne position qui fuit dans le tableau, et une solution inversée ;
  - le tableau montre la position choisie par l'élève (pas de fuite).
- **Fusions** : `git merge-tree` sans conflit pour INS-03, l'étude des parcours et l'étude de QJE-18.

## Non relu à la clôture (pour le coordinateur suivant)

- Codex, `sortie\2026-11-30-2323-deux-plans-courts-rapport.md` et deux bundles (`mob-identifiants-neutres`, `simulations-cadre-neutre`). **#324 (`fix/mob-identifiants-neutres`) est déjà ouverte** : relire avant toute fusion.
- Agent de Cursor, `sortie\2026-11-30-2118-mob-11-vise-cou-12-plan.md` : report du visa de MOB-11 et plan de COU-12.
- **#319 (DOC-02) en conflit** avec `main` : trouver le fichier, résoudre sur la branche ou le renvoyer à l'agent.

## État laissé

| Travail | État |
|---|---|
| PR ouvertes | #319 DOC-02 (en conflit), #320 INS-03, #321 étude des parcours, #322 cette coordination (à repousser), #323 étude de QJE-18, #324 identifiants de l'app (à relire) |
| Non poussées | `test/qua-13-recette-automatique` (`ecd1e755`, plan visé) ; `feat/qje-18-courrier-du-port` (`922c2fa1`, prête sauf l'image) ; `feat/mob-11-acces-mobile` |
| Sessions | aucune session Claude ouverte au 2 déc. 22 h 15 ; la session du lot a de QUA-13 n'est pas encore ouverte |
| BIB-06 | recette MinIO par le chef (base sur le port 3326) |
| FIN-01 | relecture d'un expert-comptable avant le chantier FIN |

## Reste à faire, dans l'ordre

1. Relire les deux plans courts de Codex (et #324), le rapport de l'agent de Cursor (MOB-11, COU-12) et le conflit de #319.
2. Montrer au chef la planche de l'image de J1 ; après son visa, une session reprend J1 (fiche `docs/sessions/2026-11-30-feat-qje-18-courrier-du-port.md` sur la branche) pour ajouter l'image, sa ligne de crédits et le `require` du mobile.
3. Faire ouvrir par le chef la session du lot a de QUA-13 (prompt dans `docs/plan/missions/qua-13-recette-automatique.md`).
4. Ensuite : COU-02 (agent de Cursor), J2 L'Archipel après la fusion de J1.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\coordination-2026-11-30-nuit" push
git -C "..\travaux-planner\qua-13-recette-automatique" push -u origin test/qua-13-recette-automatique
gh pr create --base main --head test/qua-13-recette-automatique --title "QUA-13 : plan des profils de recette automatiques" --fill
```

## Prompt de reprise (coordinateur)

```text
Tu es le coordinateur de Planner (désigné par le chef). Lis AGENTS.md, le skill coordination,
docs/plan/README.md, docs/plan/suivi.md et docs/plan/decisions.md (lignes du 30 nov.) sur la branche
doc/coordination-2026-11-30-nuit (PR #322, sinon main après sa fusion), puis la fiche
docs/sessions/2026-11-30-doc-coordination-2026-11-30-nuit.md (sections « Non relu à la clôture » et
« Reste à faire »). Crée ta branche de coordination depuis origin/main si #322 est fusionnée, sinon depuis
sa pointe ; dans ..\travaux-planner\.
Canal direct : ..\travaux-planner\boites\envoyer.ps1 (boites\README.md) : -Agent codex|cursor|alexis,
-Dossier, -Etat, -SansLancer. Codex livre des bundles : vérifie-les (git bundle verify), compare les
fichiers laissés dans le dossier aux objets, importe en avance rapide ; il ne lance ni MySQL ni Docker :
joue-les toi-même (base jetable à toi, jamais les ports 3321 ni 3326). Dans chaque consigne à Codex :
« ne range que CE message ». L'agent de Cursor n'a de quota que dans l'éditeur : dépose, le chef lui dit
« lis ta boîte ». Missions de Codex et de l'agent de Cursor : dans leur boîte, jamais à un sous-agent Claude.
Tour d'état d'abord : PR ouvertes et CI (#319 en conflit, #320 à #324) ; boîtes (sortie\ et entree\) ;
envoyer.ps1 -Etat ; ListAgents (session du lot a de QUA-13 ouverte ?).
À relire en premier : les deux plans courts de Codex (rapport de 23 h 23, deux bundles ; #324 déjà
ouverte : identifiants neutres de l'app mobile, au visa du chef ; texte « cadre » des simulations, ton
visa) ; le rapport de l'agent de Cursor de 21 h 18 (report du visa de MOB-11, plan de COU-12 : choix de
produit, au chef) ; le conflit de #319 (DOC-02).
Puis : montrer au chef la planche de l'image de J1 (..\travaux-planner\boites\ressources\qje-18\j1\,
regardée par le coordinateur : conforme) ; après son visa, faire reprendre J1 par une session Claude
(image, ligne de crédits, require du mobile ; branche feat/qje-18-courrier-du-port à 922c2fa1, non
poussée). Faire ouvrir la session du lot a de QUA-13 (prompt dans sa fiche de mission). Ensuite COU-02,
J2 L'Archipel. En attente du chef : recette MinIO de BIB-06, expert-comptable pour FIN-01.
Rappels : recharger le PATH pour gh ; heure réelle du poste dans les noms des messages ; pas d'accents
graves dans une chaîne PowerShell entre guillemets doubles (chaîne littérale) ; jamais d'emplacement <n>
dans une commande donnée au chef ; simuler la suite de fusions ; regarder une image avant de la décrire ;
deux agents Claude à la fois au plus ; jamais de git push ; fiche de session en fin de session.
```
