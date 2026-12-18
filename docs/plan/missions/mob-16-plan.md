> Fiche de mission, tenue par le coordinateur. Agent : Codex, après DOC-03 lot B. Dossier : `..\travaux-planner\mob-16-plan`. État : **à remettre** (après la mission en cours de l'agent). Inscrite le 18 déc.

# MOB-16 · le prof sur l'application mobile, comme dans Google Classroom ou Moodle (plan court, au chef)

Le chef veut que l'enseignant ait sur son téléphone **les mêmes fonctions qu'un prof dans Google Classroom ou Moodle** (décision du 18 déc.). Aujourd'hui l'app prof (MOB-02, #544 fusionnée dans `feat/mob-ab-c`) n'a que Journée, Semaine, Compte et l'appel ; tout le reste se fait sur le site. **Plan seul, aucun code** : il contient des choix de produit, le chef le vise.

## Où

Dossier `mob-16-plan`, branche `doc/mob-16-prof-mobile`, partie de `origin/main`. Le code de l'app est sur `origin/feat/mob-ab-c` : lis-le avec `git show origin/feat/mob-ab-c:<chemin>`. Le plan : `docs/conception/application/mob-16-prof-mobile.md`, d'après le modèle `docs/plan/modeles/conception.md`.

## Ce que le plan établit

1. **L'écart**, fonction par fonction : ce qu'un prof fait dans Classroom et dans Moodle (flux et annonces, supports de cours, devoirs avec rendu et correction, notes et retours, questions des élèves, quiz, présences), ce que Planner fait déjà **sur le site** (cite le fichier et la ligne : dépôt de supports BIB-07a, devoirs COU-02, annonces COU-12, questions, quiz du Studio, appel), et ce qui manque **sur le mobile**.
2. **Ce qui vaut sur un téléphone** et ce qui reste sur le site (correction longue, barèmes). Propose un découpage en lots courts, du plus utile au moins utile, chacun avec ses fichiers.
3. **Réutiliser l'existant** : les routes du serveur déjà là (devoirs, supports, annonces, questions) ; l'espace de cours de l'étudiant (`cours/[classe].jsx`, « à la Google Classroom ») ; la barre du prof (`ONGLETS_ENSEIGNANT`). Dis si une route ou une migration manque : une migration ou un droit nouveau remonte au chef.
4. **Les interrupteurs** : les devoirs (`DEVOIRS_ACTIFS`, `DEVOIRS_FICHIER_ACTIFS`) sont éteints ; dis ce que le prof voit tant qu'ils le sont.
5. **Hors réseau, petit écran, EP-18** (élève sans appareil, connexion coupée), sécurité (le prof ne voit que ses groupes), poids (EP-19).
6. **Tests, risques, étapes, et les questions au chef**, numérotées, chacune avec sa proposition.

L'application prof est la mission d'Alexis (MOB-02, puis MOB-08, appel sans réseau) : le plan n'écrit dans aucun de ses fichiers et dit où les lots se branchent sur son travail.

## Rendre

Fichiers permis : ce plan, et ta fiche `docs/sessions/2026-12-18-doc-mob-16-prof-mobile.md`. Commits sur la branche, sans push, sans co-auteur. Rapport dans `sortie/`. Si le bac à sable refuse le commit, dis-le : le coordinateur commitera.

Modèle : le plus fort, effort élevé (choix de produit).
