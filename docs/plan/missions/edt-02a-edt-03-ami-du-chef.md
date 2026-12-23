# Mission · EDT-02a puis EDT-03 · finir les horaires saisonniers, puis expliquer les refus et les conflits

| | |
|---|---|
| État | **ouverte** le 2026-12-12, 12 h 29 |
| Agent | **l'ami du chef** et sa session Claude Code |
| Modèle recommandé | le plus capable disponible : le lot 2 touche le solveur, le serveur et le site |
| Attribuée le | 2026-12-12, par le coordinateur ; accord du chef : oui, le 2026-12-12 (le bloc C, en pause, rouvre pour cette seule mission) |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) · bloc C (la planification et son studio) |
| Fonction | lot 1 : EDT-02a, horaires saisonniers, déjà codés (#391) · S ; lot 2 : EDT-03, chaque refus et chaque conflit dit sa règle, ses cibles et une solution · M |
| Branches | lot 1 : `feat/edt-02-horaires-saisonniers` (#391, tête `df36c3b4`) · lot 2 : `feat/edt-03-explication-conflits` (`9adc1022`, locale) |
| Dossiers de travail | `..\travaux-planner\edt-02-horaires-saisonniers` · `..\travaux-planner\edt-03-explication` |
| Plans de conception | `docs/conception/emploi-du-temps/edt-02-horaires-saisonniers.md` et `edt-03-explication-conflits.md`, chacun sur sa branche · **validés par le chef le 5 déc.** |

## Pourquoi cette mission

C'est la suite du cap du chef (12 déc.) : après l'application mobile, la planification avec l'IA. Le studio (EDT-09) attend #391, et l'assistant (IAG-02) devra expliquer un refus : EDT-03 lui donne les faits. Aucun fichier du mobile n'est touché : la version C, Codex et RLufwa (conception seule) ne sont pas gênés.

## Lot 1 : finir #391

La CI est verte depuis le 8 déc., sur un `main` d'alors. Les deux points de la relecture du 6 déc. sont corrigés (push des avis en lot, essai en `dir="rtl"`).

1. Le dossier porte **trois fichiers modifiés et non commités** (6 déc.), et sa branche locale est en retard sur GitHub. Avant toute mise à jour, en garder une copie hors du dépôt (`git diff > ..\edt-02-non-commite.patch`), vérifier que le fichier n'est pas vide, puis mettre ces changements de côté.
2. Mettre la branche à jour depuis GitHub, puis fusionner `origin/main` (fusion simple, sans rebase). Essai du coordinateur le 12 déc. : aucun conflit.
3. **Avis en lot** (`backend/services/planning/avisHoraire.js`) : avec `individualHooks`, Sequelize écrit une ligne par requête, au contraire de ce que dit le commentaire. Les changements mis de côté appellent `planifierPush` après une seule écriture par lot ; leur auteur a noté 1,2 s pour 3 000 avis, contre 7 à 8 s. Reprendre cette variante, garder le test qui compte les envois, corriger le commentaire.
4. `main` a retiré l'arabe du sélecteur de langue (#492) : vérifier que le parcours en `dir="rtl"` passe encore.
5. Suite du serveur, tests du site, fiche de session. Le chef pousse ; le coordinateur relit, puis fusionne à CI verte.

## Lot 2 : EDT-03

Le plan est la consigne ; rien n'est codé.

1. Fusionner `origin/main` dans la branche. #375 (MOT-14) y est depuis le 6 déc. Comparer les champs vraiment livrés par le solveur à ceux que le plan cite (§ 9, étape 1) ; **tout écart est une question avant le code**.
2. Étape 2 du plan : catalogue des 38 motifs, preuves, contrat de lecture, tests du solveur et du serveur. Mesurer le coût du diagnostic : **son budget de calcul est une question au chef**. S'arrêter là pour une relecture.
3. Étape 3 : écrans (génération, conflits, refus d'une séance) et parcours.

## Critère de « terminé »

- Lot 1 : #391 fusionnée.
- Lot 2, fichier du module : « chaque refus du solveur, et chaque conflit, s'affiche avec ses trois éléments. Un parcours le prouve. »

## Périmètre d'écriture

- Lot 1 : les fichiers déjà modifiés par #391.
- Lot 2 : les fichiers du § 5 du plan d'EDT-03.
- Les deux : la ligne de la fonction dans `docs/plan/modules/EDT-emploi-du-temps.md` et la fiche de session.

Ne pas toucher : `mobile/**`, les conceptions d'EDT-09 et d'IAG-02 (RLufwa), les règles de placement du solveur, `docs/plan/suivi.md`, `docs/plan/decisions.md`. Aucune migration : s'il en faut une, s'arrêter et demander.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Ouvrir cette mission pendant que le bloc C est en pause ? | **tranché** (chef, 12 déc.) : oui | chef |
| 2 | Budget de calcul du diagnostic (lot 2) | après la mesure de l'étape 2 | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : EDT-02a (finir #391), puis EDT-03 (explication des refus et des conflits).
Lis d'abord AGENTS.md, docs/plan/README.md, le haut de docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/edt-02a-edt-03-ami-du-chef.md.
Si elle n'est pas encore sur main : git show origin/doc/coordination-2026-12-12-midi:<chemin>.

Lot 1 : dossier ..\travaux-planner\edt-02-horaires-saisonniers. Trois fichiers y sont modifiés et non commités :
garde-en une copie hors du dépôt et vérifie-la avant toute mise à jour. Ensuite les points 2 à 5 de la fiche.
Lot 2 : dossier ..\travaux-planner\edt-03-explication, après la relecture du lot 1.

Les deux plans sont validés par le chef (5 déc.). Si le code les contredit, arrête-toi et pose la question,
numérotée, avec ta proposition. Ne suppose rien.
Tu n'écris que dans le périmètre de la fiche. Dépôt public : rien de réel dedans.
Commits en français, git add fichier par fichier, aucune ligne de co-auteur ni « généré par ».
Jamais de git push : donne les commandes au chef. suivi.md et decisions.md ne se modifient pas.
En fin de session : fiche de session avec prompt de reprise, commitée. Le coordinateur relit avant la fusion.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | fiche écrite ; #391 relue : points du 6 déc. corrigés, reste `main` à fusionner et l'écriture des avis | proposée |
| 2026-12-12, 12 h 29 | accord du chef ; prompt remis au chef pour son ami | ouverte |
