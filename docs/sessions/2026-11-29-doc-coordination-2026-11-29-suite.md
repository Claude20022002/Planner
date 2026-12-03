# Session du 2026-11-29 (après-midi) · coordination · `doc/coordination-2026-11-29-suite`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef ; session ouverte à 13 h 47, redémarrée vers 14 h 50 (nom `plan-b-projet-pacte-86`), close vers 16 h 30 |
| Branche | `doc/coordination-2026-11-29-suite`, partie de `e39f2357` (dernier commit de `doc/coordination-2026-11-29`, PR #302, non fusionnée à l'ouverture) |
| Dossier de travail | `..\travaux-planner\coordination-2026-11-29-suite` |

## Fait

**Commits de la branche** : `09b6a0e5` (14 h 10), `7c53e51b` (14 h 20), `6ff86719` (14 h 25), `d9c9251d` et `459bddf5` (ADM-02 close), `18027eda` (fiche de VIT-26), `25d04e5e` (EXP-06 relue), `b4a2868a` (16 h), `6b1d27e8` (EDT-08 inscrite), `b97a760a` (16 h 25), puis le commit de cette fiche. Fichiers : `suivi.md`, `decisions.md`, modules VIT et EDT, missions `ep18-correctifs` et `adm-02` (closes), `vit-26-personnages` (créée).

**Passation** : confirmée par la session précédente (`plan-b-projet-pacte-07`, message direct à 13 h 48) : aucun dossier ni agent tenu.

**Fusionnées par le chef le 29 nov. après-midi** : #294 (ADM-02b), #300 (M-1), #295 (VIT-24), #298 (VIT-25, premier lot), #303 (ADM-02c), #304 (EXP-06).

**Écrit hors de cette branche par le coordinateur** (dossiers des agents, sans push) :
- ADM-02c : bundle de Codex importé en avance rapide (`b5426a19`), `main` fusionnée (`18bdd063`) ;
- BIB-06 : `main` fusionnée (`8f0aa555`) ; trois bundles de Codex importés (`52b766fb`, `de252723`, `a7f7b6ae`) ;
- MOB-08 : `main` fusionnée (`8b2d5487`) ; bundle importé (`3d0fbea8`) ;
- QJE-15 : fusion de `main` commencée par le chef à 13 h 58 et terminée par le coordinateur (`87b2ef18` : le module QJE garde la version de `main`, la ligne QJE-15 et son critère passent au module JEU), puis `a997d935` ;
- EXP-06 : fiche du sous-agent commitée (`fbaf8fa8`).

**Relectures et verdicts** :
- ADM-02c : prête (unitaires du serveur 571, intégration 56 sur 56, site 211 puis 231 après `main`, trois mutants qui mordent) ; fusionnée (#303) ;
- #298 : condition du QR code levée (décodé dans les MP4 : `https://example.test/appel/demo`) ;
- EXP-06 : prête, relecture de sécurité (intégration 37 sur 37 sur base neuve, refus neutralisé : 3 échecs sur 20) ; fusionnée (#304) ;
- QJE-15 `b4bbb1d6` : texte de remplacement corrigé (`6c8c9006`) ; puis **CI de #285 rouge** (mobile : `GroupeJeux.jsx:63`, `couleurs` non défini depuis `f995af02`) : correction urgente demandée ;
- BIB-06 `a7f7b6ae` : **à corriger** (MySQL neuve : 25 réussis, 2 échecs, 1 sauté ; `actions.js:47` écrit `modere_le` à la milliseconde, la colonne garde la seconde) ; preuves de Codex rejouées : droits et contenu mordent.

**Visas et décisions du chef** (détail dans `decisions.md`) : réglages de MOB-08 (0089, 7 jours et 20 séances, 10 minutes, purge, 12 mois) puis ses trois arbitrages (clé web, trace 12 mois, provenance dans 0089) ; BIB-06 (périmètre des cinq fichiers, purge sur le registre d'hôtes, ouverture par colonne `bibliotheque_active` en 0092, lecture Office sans dépendance) ; plans EP-18 copie saisie (0090), sondage papier (0091), Robot Route (sans migration) ; VIT-25 lot Emploi du temps (textes, puis médias) ; VIT-26 (personnages animés, comparaison plus vivante) ; EDT-08 inscrite (modèles d'emploi du temps par établissement) ; **consigne : les missions de Codex et de l'agent de Cursor se déposent dans leur boîte, jamais confiées à un sous-agent Claude à leur place**.

**Migrations réservées** : 0089 (MOB-08), 0090 (copie saisie), 0091 (sondage papier), 0092 (BIB-06).

## Vérifié

- Les chiffres de relecture ci-dessus ont été relancés par le coordinateur dans des dossiers à lui (copies de travail du bac à brouillon, `node_modules` reliés), sur des bases MySQL 8.4 jetables (ports 3317, 3323, 3324), supprimées à la clôture.
- Non vérifié : la recette MinIO de BIB-06 (le lancement d'un conteneur MinIO a été refusé par le contrôle des permissions) ; la suite d'intégration complète d'EXP-06 hors CI (la CI de #304 l'a passée) ; le code de la copie saisie (`64b51cce`) et l'intégration du lot Emploi du temps de VIT-25 (`05eaa2d2`, `b8290b7f`), arrivés à la clôture.

## Écarts et incidents

- **Agent de Cursor sans éditeur** : quota épuisé (`resource_exhausted`, 13 h 26 et 13 h 49) ; il travaille dans l'éditeur, sur « lis ta boîte » du chef.
- **EXP-06 confiée à un sous-agent Claude** (prévu par le prompt de reprise) : Fable 5.2 demande des crédits d'usage, relancé sur Opus 5.5 ; coupé par le redémarrage de la session, après ses commits ; le chef a ensuite interdit ce remplacement (mémoire `missions-codex-cursor-en-boite`).
- **Codex s'arrête souvent sur des questions** : BIB-06 deux fois, MOB-08 une fois ; consigne donnée de ne s'arrêter que pour une question de sécurité, de schéma ou de produit vraiment nouvelle. Codex n'a ni Docker ni écriture dans `.git` : il livre des bundles et le coordinateur joue MySQL à l'import.
- **Relecture incomplète** : la relecture de `b4bbb1d6` (QJE-15) ne portait que sur ce commit ; le défaut du mobile, plus ancien, a été vu par la CI. Une relecture de branche lit tout le diff contre `main`.
- La base du port 3321 (`planner_mysql_premier_admin`) est restée à moitié migrée : ne plus s'en servir sans la recréer.

## État des agents à la clôture

| Agent | Travail | État |
|---|---|---|
| Codex, sans éditeur | MOB-08, code (étapes 2 et 3, migration 0089) | en cours depuis 16 h 22 ; bundle attendu depuis `3d0fbea8` ; ensuite `bib-06-correction-modere-le` (en boîte) |
| Codex, éditeur | VIT-25 lot Emploi du temps | intégration livrée (`05eaa2d2`, `b8290b7f`, rapport `sortie/2026-11-29-1620-vit-25-lot-emploi-du-temps.md`) **à relire** ; visa des médias en boîte ; puis VIT-26 (en boîte) |
| Agent de Cursor, éditeur | QJE-15 correction du mobile (urgent), puis EP-18 | `qje-15-ci-mobile-couleurs` en boîte ; copie saisie codée (`64b51cce`, rapport `sortie/2026-11-29-1610-ep18-copie-saisie.md`) **à relire** ; puis sondage papier, Robot Route |
| Alexis | #229, #265, #230, #269 | messages à transmettre par le chef |
| QJE-18 | session Claude neuve à ouvrir par le chef | prompt prêt (voir ci-dessous) ; aucune session ouverte |

## Reste à faire, dans l'ordre

1. **#285** : attendre la correction du mobile de l'agent de Cursor, la relire (tout le diff contre `main`), CI verte, puis fusion par le chef.
2. **Relire la copie saisie** (`feat/ep18-copie-saisie`, migration 0090) : relecture de branche, migration sur base neuve et remplie, tests qui mordent ; PR au chef (migration).
3. **Relire l'intégration VIT-25** (lot Emploi du temps) : axe-core, poids des pages, empreinte ; PR.
4. **MOB-08** : importer le bundle de Codex, jouer MySQL et les preuves (droits, conflit), relire ; puis lancer `bib-06-correction-modere-le`.
5. **BIB-06** : importer la correction, rejouer la recette MySQL ; recette MinIO par le chef (commande dans la fiche de BIB-06) ou avec son accord pour lancer `pgsty/minio` ; PR (DEPLOIEMENT.md : garder les sections d'EXP-06 et de BIB-06).
6. VIT-26 (planche au chef), sondage papier et Robot Route (relectures), QJE-18 (session à ouvrir), QUA-13 ensuite.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (désigné par le chef). Lis AGENTS.md, le skill coordination,
docs/plan/README.md, docs/plan/suivi.md (section « État au 29 novembre 2026, 16 h 25 » en tête)
et docs/plan/decisions.md sur main (après la fusion de la PR de doc/coordination-2026-11-29-suite,
sinon sur cette branche), puis la fiche docs/sessions/2026-11-29-doc-coordination-2026-11-29-suite.md.
Crée ta branche de coordination depuis origin/main (doc/coordination-2026-11-29-soir), dans ..\travaux-planner\.
Canal direct : ..\travaux-planner\boites\envoyer.ps1 (lire boites\README.md) : -Agent codex|cursor|alexis,
-Dossier, -Etat, -SansLancer, -Fichier. Codex (sans éditeur) livre des bundles : vérifie-les, compare les
fichiers du dossier au bundle, importe en avance rapide. Il n'a pas Docker : joue toi-même MySQL (base jetable
neuve à toi, jamais celle du port 3321) et les preuves qu'il désigne. L'agent de Cursor n'a plus de quota
sans éditeur : dépose ses messages avec -SansLancer, le chef lui dit « lis ta boîte ».
RÈGLE DU CHEF : les missions de Codex et de l'agent de Cursor se déposent dans leur boîte, jamais confiées
à un sous-agent Claude à leur place.
Tour d'état d'abord : PR ouvertes (#285, #302 si encore ouverte, #280), CI de #285 ; boîtes (codex, cursor :
sortie\ et entree\) ; envoyer.ps1 -Etat ; ListAgents. AVANT de reprendre un dossier : dates d'écriture des
fichiers et sessions ouvertes.
Puis, dans l'ordre : #285 (correction du mobile de l'agent de Cursor, relire TOUT le diff contre main, CI) ;
relire la copie saisie (feat/ep18-copie-saisie, 0090) ; relire l'intégration du lot Emploi du temps de VIT-25 ;
MOB-08 (bundle de Codex, MySQL, preuves) puis lancer la correction de BIB-06 ; BIB-06 (recette MySQL, MinIO
par le chef) ; VIT-26, sondage papier, Robot Route ; QJE-18 (prompt dans la fiche de mission, session Claude
à ouvrir par le chef).
Rappels : recharger le PATH pour gh ; jamais d'emplacement <n> dans une commande donnée au chef ; une PR
brouillon se passe en « prête » avant la fusion ; prouver qu'un test mord dans un dossier à soi ; un plan de
choix de produit ou une migration se vise par le chef ; deux agents Claude à la fois au plus ;
jamais de git push ; fiche de session en fin de session.
```
