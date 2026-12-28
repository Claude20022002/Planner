# Correctif : les parcours du site ne dépendent plus de la date du passage · plan

| | |
|---|---|
| Module | QUA · correctif de test, sans chantier. Suite de [fix-qua-parcours-seance-fixe.md](fix-qua-parcours-seance-fixe.md) (#728) |
| Branche | `fix/qua-parcours-dates`, depuis `0a98e4703` ; `main` y sera réunie après la fusion de #728 |
| À fusionner | au plus tard le 2 janvier 2027 |
| Rédigé par | Claude Code (Opus 5.6), le 28 décembre 2026 |
| **Validé** | par la coordination (Cursor), le 28 décembre 2026, avec le troisième correctif du § 5 |

Tout ce qui suit est lu dans le code, non essayé, sauf mention contraire. Aucun fichier de l'application ne change, et aucun attendu n'est affaibli.

## 1. Ce qui casse, et quand

| Parcours ou données | Date en dur | Échec attendu |
|---|---|---|
| `reservations` | salle réservée le 5 janvier | les 4 et 5 janvier, puis tous les jours dès le 6 : date passée |
| `report` | séance du 4 janvier, reports aux 11 et 18 janvier, puis en février | les 4 et 10 janvier, puis tous les jours dès le 11 ; le 3 à vérifier |
| `affectations` | séance créée le 11 janvier | les 4, 10 et 11 janvier, puis tous les jours dès le 12 |
| Studio (`donneesStudio.mjs`) | semaine déjà glissante, mais elle peut tomber sur le férié d'essai du 15 mars | du 15 au 21 février ; du 25 au 31 janvier, sa semaine vide contient ce férié, à vérifier |
| IIIA (`donneesIiia.mjs`) | semaine déjà glissante, même férié | du 7 au 13 mars : les modules du lundi manquent |

Second risque, sans date fixe : la génération du second semestre (1er mars au 22 mai) cherche une salle d'au moins 40 places, **à la taille du groupe**. Les salles de la classe, de l'appel hors ligne et du studio en ont justement 40. Elle peut les prendre, et bloquer les parcours qui y posent une séance en mars.

## 2. Les dates deviennent glissantes

`jours.mjs` calcule **six lundis** : les six premiers à partir de J+8. La dernière séance de 24 h de la classe est à J+7 : ils sont donc tous à venir et libres. Trois lundis sont sautés : le 15 mars (férié d'essai), les 5 et 12 juillet (les horaires saisonniers occupent la salle à 9 h).

| Lundi | Sert à | Remplace | Passage du 28 décembre | Passage du 4 janvier |
|---|---|---|---|---|
| L1 | séance fixe ; le mardi suivant, réservation de 18 h à 20 h | 4 et 5 janvier | 11 et 12 janvier | 18 et 19 janvier |
| L2 | `affectations`, séance créée ; `report`, premier report | 11 janvier | 18 janvier | 25 janvier |
| L3 | `report`, deuxième report | 18 janvier | 25 janvier | 1er février |
| L4 | `publication` | premier lundi libre dès le 25 janvier (#728) | 1er février | 8 février |
| L5 | `report`, refus, du lundi au vendredi | 1er au 5 février | 8 février | 15 février |
| L6 | `report`, date fixée plus tard, du lundi au vendredi | 8 au 12 février | 15 février | 22 février |

- Les usages gardent leur ordre et leur écart d'aujourd'hui. `affectations` et `report` partagent L2 comme ils partageaient le 11 janvier : le premier retire sa séance.
- **La séance fixe** se déplace dans `donnees.mjs`, juste après sa création. `createPlanningFixture` appartient aux tests du serveur, qui vérifient le 4 janvier : il ne change pas.
- Les mois de la séance fixe et de L4 sont publiés, comme aujourd'hui.
- Les parcours lisent les dates dans les données préparées. Les textes attendus (« 11/01/2027 », « lundi 11 janvier ») se calculent avec le même format.
- `jourDePublication` et sa limite du 28 juin disparaissent : L4 les remplace. Le garde-fou reste : sans six lundis en un an, la préparation s'arrête et le dit.

**Studio et IIIA** : si leur semaine tombe sur le férié du 15 mars, elle recule d'une semaine.

**Salles** : N-101 (classe), N-102 (appel hors ligne) et STU-101 (studio) passent de 40 à 28 places. Leurs groupes comptent 20 à 25 étudiants. La promotion à générer en compte 40 : elle n'y tient plus. Elle garde sa propre salle de 50 places et celles d'IIIA.

Le férié et les lundis de juillet sont écrits une seule fois, dans `jours.mjs`, et les données de la génération et des horaires les y lisent.

## 3. Le test léger, sur une année entière

`jours.test.mjs`, sans base ni navigateur, essaie **chaque jour de passage du 28 décembre 2026 au 31 décembre 2027**, dimanches, fériés, vacances et changement d'année universitaire compris. Pour chacun :

1. six lundis différents, dans l'ordre, tous à venir ;
2. aucun ne tombe sur une séance de 24 h de la classe, sur le férié ni sur une séance d'horaires saisonniers ; le mardi de la réservation non plus ;
3. les semaines du studio et d'IIIA évitent le férié.

La base des parcours n'a ni vacances ni autre férié : ceux du Maroc, ajoutés par `calendrier.spec.cjs`, sont retirés à la fin de ce parcours.

Le test échoue d'abord avec les dates actuelles, et cette sortie va dans la fiche. **Sa limite** : il prouve que les dates sont bonnes, pas que toute la suite passera ce jour-là (§ 4).

## 4. Les autres dates de 2027 : jusqu'à quand elles tiennent

| Où | Date | Tient jusqu'au | Ensuite |
|---|---|---|---|
| `donneesGeneration.mjs` | S2 du 1er mars au 22 mai | **17 mai au plus tard** | aucun mardi ne reste pour placer les TP |
| `convocations.spec.cjs` | examen le 20 juin | **20 juin** | l'étudiante ne voit que ses examens à venir |
| `donneesHoraires.mjs` | 2 au 12 juillet | 4 juillet au moins | effet d'une période passée non établi |
| `calendrier`, `annees`, `referentiel-*`, `projetsFiliere`, `livrablesProjets`… | année « 2026-2027 », jusqu'au 31 juillet | marquée active à la main : aucune échéance trouvée | à vérifier avant août |
| `projetsFiliere.spec.cjs` | jalon le 16 mars | tant que l'année essayée le contient | — |
| `conventions.spec.cjs` | stage du 1er février au 31 mai | aucune règle trouvée sur une date passée | — |
| `calendrier`, `evenements-fichiers` | septembre 2026 | déjà passées, sans effet | — |
| `adm-11-feries-pays.spec.cjs` | août 2028 | août 2028 | — |

**Le second semestre ne bloque pas les dates glissantes**, une fois les salles à 28 places et le 15 mars sauté. C'est lui, en revanche, qui arrête la suite en premier, le 18 mai.

## 5. Question

| N° | Question | Proposition |
|---|---|---|
| 1 | Rendre glissants aussi la génération, l'examen, les horaires saisonniers et l'année universitaire ? | **Oui, dans un troisième correctif, à fusionner avant fin avril.** Le libellé « 2026-2027 » est écrit dans une quinzaine de fichiers : trop pour le 2 janvier, sans urgence avant mai. |

## 6. Fichiers

Dans `frontend/tests/parcours/` : `jours.mjs`, `jours.test.mjs`, `donnees.mjs`, `donneesGeneration.mjs`, `donneesHoraires.mjs`, `donneesIiia.mjs`, `donneesStudio.mjs`, `serveur.mjs`, `affectations.spec.cjs`, `reservations.spec.cjs`, `report.spec.cjs`, `publication.spec.cjs`. Puis la fiche de session.

## 7. Vérification

1. Le test léger, avant puis après ; les tests unitaires du site ; ESLint sur `frontend` ; `verifier-neutre.mjs`.
2. **La CI de la PR**, qui joue tous les parcours. Lancée avant le 3 janvier, elle ne tombe sur aucun jour en défaut de ces parcours : elle prouve que les dates glissantes marchent, pas qu'elles réparent un échec.
3. Pour une vraie preuve : relancer la CI le 4 janvier, premier jour où l'ancien code échouait.
