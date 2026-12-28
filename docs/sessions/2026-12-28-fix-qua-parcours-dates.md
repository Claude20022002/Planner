# Session du 2026-12-28 · correctif QUA · `fix/qua-parcours-dates`

| | |
|---|---|
| Fait par | session Claude « PR à terminer » (Opus 5.6) |
| Chantier | QUA, correctif de test sans chantier. Suite de `fix/qua-parcours-seance-fixe` (#728) |
| Dossier de travail | `..\travaux-planner\fix-qua-parcours-dates` |
| Dernier commit de code | `0b29823ba` |
| À fusionner | **au plus tard le 2 janvier 2027**, après #728 |

## Objectif de la session

Trois parcours du site (`affectations`, `reservations`, `report`) ont des dates en dur qui passent à partir du 4 janvier : la CI de toutes les PR échouerait. Les dates se calculent maintenant à partir du jour du passage.

## Plan

[fix-qua-parcours-dates.md](../conception/qualite/fix-qua-parcours-dates.md), visé par la coordination de Cursor le 28 déc., avec quatre conditions (voir plus bas).

## Fait

- `fc0e00b15` : plan.
- `0b29823ba` :
  - `jours.mjs` calcule six lundis libres à partir de J+8. Il saute le férié d'essai du 15 mars et les 5 et 12 juillet, où la salle est prise ;
  - la séance fixe passe au premier de ces lundis dans `donnees.mjs`. Les tests du serveur, qui vérifient le 4 janvier, ne changent pas ;
  - la semaine du studio et celle d'IIIA reculent d'une semaine si leur lundi est le 15 mars ;
  - les salles N-101, N-102 et STU-101 passent de 40 à 28 places. La promotion de 40 à générer au second semestre ne peut plus les prendre ;
  - `jours.test.mjs` essaie chaque jour de passage, du 28 décembre 2026 au 31 décembre 2027.

Aucun fichier de l'application ne change. Aucun attendu n'est affaibli.

## Les quatre conditions du visa

**1. Qui lit la capacité des salles passées à 28 places ?** Recherche dans tous les parcours et leurs données (40, capacité, places, occupation, « trop petite »). Aucun attendu à changer.

| Parcours | Ce qu'il lit | Effet des 28 places |
|---|---|---|
| `generation` | une salle d'au moins 40 places pour la promotion | aucun : il reste N-GEN1 et N-Salle Polyvalente (50), S-Amphi C (80) et S-Amphi G (60) |
| `iiia` | une salle au moins aussi grande que le groupe (40, 30 ou 20) | aucun : les salles d'IIIA et N-GEN1 suffisent |
| `convocations` | la plus grande salle | aucun : c'est S-Amphi C (80) |
| `entreRoles` | une autre salle d'au moins 8 places | aucun |
| `ressources-salles` | N-101 par son nom, puis un nombre de places quelconque | aucun |
| `horaires-saisonniers` | « Aucune place libre ce jour-là », pour un groupe de 20 | aucun : 28 places suffisent au groupe, comme 40 |
| `configurationRegles` | les créneaux qui restent à un groupe | aucun : ce ne sont pas des places de salle |
| `tableauDeBord` | l'occupation des salles : un bouton, puis une réponse simulée | aucun |
| studio | rien | aucun |

**2. La séance fixe est-elle copiée avant son déplacement ?** Non. Elle est déplacée juste après sa création, avant l'écriture de l'emploi du temps publié. À la lecture, ni crochet du modèle, ni historique, ni notification ne reprend le 4 janvier. Son créneau reste « lundi 9 h ».

**3. Les semaines L5 et L6** sont contrôlées du lundi au vendredi, contre le férié et les séances de 24 h.

**4. Les dates attendues** sont calculées dans les fichiers de test, sans le code du site. La coordination a demandé de vérifier « lundi 1 février » : `dateLongue` (`components/reports/format.js`) utilise la même mise en forme (`toLocaleDateString`, `fr-FR`), qui n'écrit pas « 1er ».

## Vérifié

- **Test léger avec les anciennes dates** (copie hors du dépôt) : 6 échecs sur 7. Quatre montrent les dates en défaut. Les deux autres échouent par construction : ils vérifient les nouvelles dates et le nouveau garde-fou. Extrait :

  ```text
  '2027-01-04', "pas dans l'ordre : 2027-01-04,2027-01-11,…"      puis tous les jours suivants
  '2027-01-25', 'férié : 2027-02-22, 2027-03-15, 2027-02-01'      semaine vide du studio, jusqu'au 31 janvier
  '2027-02-15', 'férié : 2027-03-15, 2027-04-05, 2027-02-22'      semaine du studio, jusqu'au 21 février
  '2027-03-07', 'férié : 2027-03-29, 2027-04-19, 2027-03-15'      IIIA, jusqu'au 13 mars
  ```

- **Avec le correctif** : 7 tests verts sur 7.
- **Tests unitaires du site : passage incomplet sur le poste**, faute de mémoire. Trois essais, tous coupés sous 0,4 Go libre. Le plus long a joué 215 tests, tous verts ; le dernier, 165, tous verts. Le journal de l'autre essai n'a pas été gardé. Aucun test de `src` ne lit un fichier de `tests/parcours`, le seul dossier de code modifié ; son unique test unitaire est le test léger. **À lire dans la CI, « Build Frontend » : 590 tests**, soit les 586 de #728, dont 3 sont remplacés par 7.
- ESLint sur `frontend` : 0 erreur, 16 avertissements, aucun dans `tests/parcours`. `verifier-neutre.mjs` sans erreur.
- **Pas lancé sur le poste** : les parcours eux-mêmes (MySQL, solveur et navigateur). C'est la CI de la PR qui les joue.

**Ce que la CI prouve.** Lancée le 28 ou le 29 décembre, elle prouve que les dates glissantes marchent. Elle ne prouve rien pour le 4 janvier et après. La coordination relancera la CI de `main` le 4 janvier.

## Les dates qui restent, et jusqu'à quand

| Quoi | Tient jusqu'au |
|---|---|
| Génération du second semestre (`donneesGeneration.mjs`) | **17 mai au plus tard** : c'est la première limite |
| Examen de `convocations.spec.cjs` | 20 juin |
| Horaires saisonniers (`donneesHoraires.mjs`) | 4 juillet au moins |
| Année « 2026-2027 », écrite dans 14 fichiers | aucune échéance trouvée ; à vérifier avant août |
| `adm-11-feries-pays.spec.cjs` | août 2028 |

**Troisième correctif, à fusionner avant fin avril 2027** : rendre glissants la génération, l'examen, les horaires saisonniers et l'année universitaire. Accepté par la coordination, hors de ce lot. Plan d'abord.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` (le coordinateur le reporte) : correctif codé et relu par la coordination, CI attendue. Le troisième correctif et la limite de la mi-mai sont à y reporter.
- `frontend/node_modules` est une **jonction** vers `adm-01d-navigation` (`package-lock.json` identique), créée le 28 déc. Le dossier est partagé : n'y lancer aucune installation. Retirer le lien seul (`cmd /c rmdir "frontend\node_modules"`), en premier, avant `git worktree remove`.

## Reste à faire, dans l'ordre

1. Fusion de #728, puis réunir `main` dans cette branche.
2. PR, CI verte, puis fusion au plus tard le 2 janvier.
3. CI de `main` relancée le 4 janvier.
4. Troisième correctif, avant fin avril.

## Commandes pour le chef de projet

La coordination pousse et ouvre la PR. Sinon :

```powershell
git -C "..\travaux-planner\fix-qua-parcours-dates" push -u origin fix/qua-parcours-dates
```

## Prompt de reprise

```text
Tu reprends le correctif fix/qua-parcours-dates (module QUA), dans le dossier ..\travaux-planner\fix-qua-parcours-dates.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/qualite/fix-qua-parcours-dates.md (visé)
et cette fiche (docs/sessions/2026-12-28-fix-qua-parcours-dates.md).
Fait : dates des parcours calculées, salles à 28 places, test léger sur un an.
Reste : réunir main après la fusion de #728, corrections de la CI, fusion au plus tard le 2 janvier ; puis un troisième correctif avant fin avril (plan d'abord).
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; suivi.md non modifié ; pas de co-auteur ; jamais de git push.
```
