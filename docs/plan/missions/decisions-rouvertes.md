# Mission · MOB-11, COU-12, COU-02 · les trois décisions rouvertes : un plan de produit chacune

| | |
|---|---|
| État | ouverte : conception seule, un plan à la fois |
| Agent | agent de Cursor (éditeur) |
| Modèle recommandé | le plus fort de Cursor, effort élevé : sécurité (mot de passe, fichiers rendus) et choix de produit |
| Attribuée le | 2026-11-30, par le coordinateur ; accord du chef : oui, le 2026-11-30 vers 19 h 45 (les trois, un à la fois, dans cet ordre) |
| Module et chantier | [MOB](../modules/MOB-application.md), [COU](../modules/COU-espace-de-cours.md) · **hors chantier, conception seule** (accord du chef du 30 nov.) |
| Fonctions | 1) **MOB-11** (nouvelle) : premier accès et mot de passe oublié depuis le téléphone seul · M ; 2) **COU-12** : annonces de l'école et de la classe, rallumer l'envoi des enseignants à leur classe · M ; 3) **COU-02** : devoirs avec rendu de fichier, après une revue de sécurité · L |
| Branches | `feat/mob-11-acces-mobile`, puis `feat/cou-12-annonces-enseignants`, puis `feat/cou-02-devoirs`, chacune depuis `origin/main` au moment où elle commence |
| Dossiers de travail | `..\travaux-planner\mob-11-acces-mobile`, `..\travaux-planner\cou-12-annonces-enseignants`, `..\travaux-planner\cou-02-devoirs` |

## Pourquoi

Le 28 nov., d'après l'étude des parcours par rôle (`etude/parcours-par-role`, `docs/recette/parcours-par-role.md`), le chef a rouvert quatre décisions, un plan de produit chacune. Le relevé du vacataire est traité par RHP-01 (visé le 30 nov.). Restent :

1. **Premier accès et récupération depuis le téléphone** : aujourd'hui, un étudiant au mot de passe provisoire doit passer par le web avant d'entrer dans l'application ; la remise à zéro web dépend d'une adresse qui reçoit le lien, ou de l'administration pour un compte sans adresse.
2. **Annonces des enseignants à leur classe** : l'envoi est masqué (drapeau web et configuration serveur) ; la lecture existe.
3. **Devoirs** : masqués par `DEVOIRS_ACTIFS` ; le rendu de fichier suppose une revue de sécurité (taille, type, signature, stockage de BIB-05).

## Ce que chaque plan doit faire

- Partir du code de `main` et de l'étude des parcours ; dire ce qui existe, ce qui est masqué et pourquoi (lire `decisions.md` : 11 oct., devoirs masqués ; les décisions sur les annonces).
- Questions numérotées, une proposition chacune, « Bloque » oui ou non ; le chef tranche les choix de produit et la sécurité.
- Aucun pays, aucune école, aucune personne réelle ; exemples fictifs ; EP-18 (sans appareil), EP-19 (poids) traités.
- Une migration : numéro demandé au coordinateur au visa, jamais choisi.

## Périmètre d'écriture

Pour chaque plan : `docs/conception/<module>/<identifiant>-<mot>.md`, la ligne de la fonction dans le fichier de son module (pour MOB-11 : **ajouter** la ligne au tableau de `MOB-application.md`), la fiche de session. Rien d'autre ; `docs/plan/suivi.md` jamais ; aucun code.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-11-30 | mission écrite sur l'accord du chef ; consigne en boîte (`2026-11-30-1949-decisions-rouvertes.md`) | à lire par l'agent |
| 2026-11-30 20 h 54 | MOB-11 (`afa8bfb6`) relu, faits vérifiés dans le code ; **visé par le chef** (coller le lien dans l'app, TOTP dans l'app, outil admin existant) ; corrections et report du visa en boîte (`2026-11-30-2054-mob-11-vise.md`), puis COU-12 | plan visé |
