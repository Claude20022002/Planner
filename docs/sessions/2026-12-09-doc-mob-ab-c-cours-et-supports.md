# Session du 2026-12-09 · MOB-ab-c, « Mes cours et supports » · `doc/mob-ab-c-cours-et-supports`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), pour WhissyMt |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c-cours-et-supports` (branche issue de `origin/feat/mob-ab-c`, `0e2fceb8`) |
| Dernier commit | `842598f9` (conception), puis cette fiche |

## Objectif de la session

Lot décidé par le chef le 9 déc. à 13 h 49 (consigne du coordinateur dans #459, 13 h 50) : la conception de « Mes cours et supports », à la Google Classroom. Les cours, TD et TP quittent la Bibliothèque pour l'espace d'un cours. Livrable : une conception seule, sans code.

## Plan

[docs/conception/application/mob-ab-c-cours-et-supports.md](../conception/application/mob-ab-c-cours-et-supports.md), **en attente du « validé » du chef**.

## Fait

- Lu : la consigne de #459, la fiche précédente (`2026-12-09-feat-mob-ab-c-cours-classe.md`, sur `feat/mob-ab-c-cours-classe`), le modèle de conception, les six conceptions de `docs/conception/espace-de-cours/`, le code de l'application (`cours/`, `bibliotheque.jsx`, `document/[id].jsx`, `rubriques.js`, `donnees.js`) et du serveur (`espaceCoursRoutes.js`, `services/cours/`, `bibliothequeRoutes.js` et `filtres.js`, `models/bibliotheque.js`, devoirs, annonces, sondages, lectures).
- Q1 à Q12 posées par l'outil de questions : toutes les propositions retenues, sauf Q10, retenue **sans le code ni le groupe** sur la carte.
- `842598f9` : la conception, avec Q13 (une carte par cours quand l'étudiant suit deux groupes : au chef) et Q14 à Q16 (fichiers d'autres agents : au coordinateur).
- Q13 répondue ensuite dans la session : une carte par cours, comme proposé ; reportée au § 3 de la conception.
- Q14 à Q16 répondues ensuite dans la session : comme proposé (Cursor pour la fiche du document, l'intégrateur pour le chemin de l'entrée, bloc `app.cours.*` dans `i18n.js`) ; reportées au § 3 de la conception.

## Vérifié

- Tous les liens relatifs de la conception mènent à un fichier existant (contrôle par `node`).
- `node scripts/verifier-neutre.mjs` : propre.
- Aucun code, donc ni `jest` ni `eslint`.

## Trouvé en lisant le code

1. `GET /api/etudiant/cours` ne rend une classe que si elle a une section publiée ou des questions ouvertes (`services/cours/supports.js`, l. 160) : manque S1 de la conception.
2. Les fichiers des sections de cours sont toujours des documents StudyLib (`services/cours/studylib.js`) ; StudyLib est arrêté (décision du 22 nov.) : ils ne s'ouvrent qu'après BIB-07.
3. La Bibliothèque de l'application lit encore StudyLib (`chargerSupports`, `chargerDocuments`) : c'est BIB-10.
4. Une annonce n'est liée à aucun cours (`Annonce.portee`, `id_cible`) ; les listes de devoirs de l'étudiant n'ont pas de date de création.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 13 | Une carte par cours, qui réunit les classes (CM et TD) ? | proposition : oui, groupe en sous-titre dans l'espace seulement | retenue (9 déc.), reportée au § 3 de la conception |
| 14 | Qui fait lire la Bibliothèque de Planner à `document/[id].jsx` ? | proposition : Cursor, avec le retrait des étagères | retenue (9 déc.), reportée au § 3 de la conception |
| 15 | Qui change le chemin de l'entrée dans `navigation/rubriques.js` ? | proposition : l'intégrateur, une ligne | retenue (9 déc.), reportée au § 3 de la conception |
| 16 | Bloc `app.cours.*` et nouvelle aide de l'entrée dans `i18n.js` ? | proposition : oui, sans toucher aux autres blocs | retenue (9 déc.), reportée au § 3 de la conception |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-ab-c, lot « Mes cours et supports » → conception écrite, en attente du chef.
- PR #465 (restyle du cours d'une classe) toujours en relecture : le code de ce lot refera `cours/[classe].jsx` et partira de `feat/mob-ab-c` après sa fusion.

## Reste à faire, dans l'ordre

1. Le chef valide la conception ; le coordinateur transmet Q11 et Q14 à Cursor, Q15 à l'intégrateur, et confie le lot serveur S1 (et S2).
2. Après le « validé » : branche `feat/mob-ab-c-cours-et-supports` depuis `feat/mob-ab-c` à jour, lot 1 de l'application (§ 9, étape 3).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c-cours-et-supports" push -u origin doc/mob-ab-c-cours-et-supports
gh pr create --repo Claude20022002/Planner --base feat/mob-ab-c --head doc/mob-ab-c-cours-et-supports --title "MOB-ab-c : conception « Mes cours et supports »" --fill
```

## Prompt de reprise

```text
Tu reprends le lot « Mes cours et supports » de MOB-ab-c (version C de l'application), chantier MOB,
dans le dossier ..\travaux-planner\mob-ab-c-cours-et-supports (branche doc/mob-ab-c-cours-et-supports, PR vers feat/mob-ab-c).
Lis d'abord AGENTS.md, CLAUDE.md, la conception docs/conception/application/mob-ab-c-cours-et-supports.md,
cette fiche (docs/sessions/2026-12-09-doc-mob-ab-c-cours-et-supports.md), les commentaires de la PR et de #459.
Fait : conception écrite ; Q1 à Q16 répondues (Q10 : carte sans code ni groupe ; Q13 : une carte par cours ; Q14 à Q16 comme proposé).
Reste : attendre le « validé » du chef ; le reporter
et à la ligne « Validé » ; puis, et seulement puis, le code sur feat/mob-ab-c-cours-et-supports (lot 1, § 9 étape 3).
Fichiers à moi : app/cours/, cours/, l'entrée « Mes supports » d'Études. À Cursor : app/bibliotheque.jsx, document/[id].jsx.
À l'intégrateur : navigation/ et verre/.
Règles : pas de code avant le « validé » ; suivi.md non modifié ; git add <fichiers> ; jamais de git push ;
rien de réel dans le dépôt ni dans les captures.
```
