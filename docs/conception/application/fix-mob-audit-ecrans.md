# Dix améliorations des écrans du téléphone : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branches | `fix/mob-audit-direct` (lot A), `fix/mob-audit-cours` (lot B) ; lots C, D et E : une branche chacun |
| Rédigé par | coordination de Cursor (Claude), le 29 décembre 2026 |
| **Validé** | les dix améliorations, par Claude20022002 le 29 décembre 2026 (« Oui, j'accepte les dix améliorations »). Lots A et B visés par la coordination : taille S, ni migration, ni sécurité |

## 1. Objet

Un audit des écrans du téléphone a porté sur trois groupes : les cours de l'étudiant, la classe et les devoirs du prof, le quiz en direct. Le chef a accepté les dix améliorations proposées.

| N° | Amélioration | Lot |
|---|---|---|
| 3 | Prof, quiz en direct : le bouton de la suite reste fixe en bas de l'écran | A |
| 4 | Étudiant, correction : l'explication du prof s'affiche | A |
| 5 | Étudiant, quiz en direct : l'écran reste allumé ; « Temps écoulé » à zéro | A |
| 10 | Prof, fin du direct : « Voir les résultats », et les mêmes résultats depuis l'historique | A |
| 7 | Prof, Mes classes : date lisible, liste affichée sans attendre les supports, glisser pour actualiser | B |
| 8 | Étudiant : une phrase dans un onglet vide, « Réessayer » sur un devoir mal chargé | B |
| 9 | Étudiant, Flux : un devoir à rendre n'est plus écrit deux fois | B |
| 1 | Étudiant : rendre un devoir en photo | C, plan à part |
| 2 | Prof : une ligne par copie, la copie et sa note ensemble, « Copie suivante » | D, plan à part |
| 6 | Prof : donner un devoir sur son écran, l'essentiel d'abord | E, plan à part |

Les lots C, D et E touchent les écrans des devoirs, modifiés par d'autres branches en cours. Leur plan est [à part](mob-audit-devoirs.md) ; leur code commence après la fusion de ces branches.

## 2. Lot A, le quiz en direct

- **N° 3.** `app/direct/quiz/[id].jsx` place le bouton plein de l'étape dans `ui/PiedAction.jsx`, sous la page qui défile. Le refus d'une action s'écrit juste au-dessus de lui. « Montrer le classement » et « Terminer » restent dans la page.
- **N° 4.** Le serveur envoie déjà `explication` à la correction (`directJoueur.js`). `app/quiz-direct/[id].jsx` l'affiche sous les réponses. Sans explication, rien ne change.
- **N° 5.** L'écran de l'étudiant reste allumé jusqu'à la fin de la partie, comme celui du prof (`direct/ecranAllume.js`). À zéro seconde sans réponse envoyée, « Valider » laisse sa place à « Temps écoulé. La correction arrive. » Le serveur ferme la question lui-même.
- **N° 10.** Le serveur rend déjà les résultats d'un direct terminé, sans aucun nom (`resultatsDirect.js`). Le pied de l'écran final mène à la page des résultats d'un quiz fait seul. L'historique y mène aussi pour un direct terminé ; un direct ouvert garde son écran de pilotage. Pour un direct, la page compte des participants et ne parle pas de copies.

## 3. Lot B, les cours et les classes

- **N° 7.** La date passe par `quand.js`. Le nombre de supports arrive ensuite, classe par classe, sans bloquer la liste. L'ordre vient du serveur : la prochaine séance d'abord.
- **N° 8.** « Travaux et devoirs » dit qu'il est vide quand le prof n'a publié ni support, ni devoir, ni projet. La fiche d'un devoir propose « Réessayer » quand sa lecture échoue.
- **N° 9.** `shared/cours/flux.js` retire de « Publications » les devoirs déjà écrits dans « À venir ». Un devoir rendu ou fermé y revient. Un quatrième devoir, absent d'« À venir » qui en montre trois, reste dans « Publications ». Cette règle remplace celle du § 4.2 de [COU-16](../espace-de-cours/cou-16-flux-du-cours.md), pour le téléphone et le site.

## 4. Tests

- Lot A : le pied porte le bouton de chaque étape et le refus ; l'explication présente, puis absente ; écran allumé, puis relâché à la fin ; « Temps écoulé » seulement à zéro et sans réponse ; adresse d'un direct ouvert et d'un direct terminé ; résultats d'un direct sans le mot « copie ».
- Lot B : date écrite, liste affichée avant les supports, échec d'un seul compte ; onglet vide ; « Réessayer » ; aucun devoir écrit deux fois, quatrième devoir gardé.
- Les suites entières du téléphone et du site passent dans la CI de la PR.

## 5. Ce qui ne change pas

Aucune route, aucune donnée, aucune dépendance. Les textes suivent `unslop`, en français et en anglais, les deux langues de l'application.
