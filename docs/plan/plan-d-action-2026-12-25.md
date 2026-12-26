# Plan d'action du 25 décembre 2026 : avancer plus vite sur Planner

Proposé par le coordinateur de VS Code le 25 déc. à 0 h 10, à la demande du chef (« propose un plan pour avancer efficacement sur le projet et mets-le en place »). Les points marqués **(chef)** attendent sa décision. Le reste relève du coordinateur, qui le met en place.

## 1. Constat (24 déc. au soir)

- **Avancement** : 53 fonctions faites sur 234, soit 22,6 %. Hors fonctions reportées ou gelées, 26,4 % sont faites, et 38,3 % avec celles en cours (`etat-modules.mjs` sur `suivi.md`).
- **La mise en production a pris environ une heure et demie de retard.** Neuf fusions sont entrées sur main entre 22 h 39 et 23 h 55, une par une. Chaque fusion a annulé la CI de la précédente (`cancel-in-progress: true` sur toute branche, y compris main), si bien qu'aucune image n'a été publiée. La production est restée à `61fde397`.
- **Codex est resté sans mission** de 10 h 31 à minuit.
- **Quatre chantiers sont ouverts**, pour une règle de trois au plus : A, B et D, plus C, rouvert par exception jusqu'à la fin d'E3. E3 est fusionnée, alors qu'E4 et l'étape 4 d'IAG-02 démarrent.
- **Les fichiers des modules MOB, EDT et ADM sont en retard sur main.** Plusieurs fonctions faites y figurent encore « à faire ».

## 2. Rythme de fusion et de mise en production

1. **(chef) Deux fenêtres de fusion par jour**, par exemple vers 13 h et vers 20 h. Pendant une fenêtre, les PR prêtes entrent dans l'ordre donné par les coordinateurs. Entre deux fenêtres, rien n'entre sur main, sauf un correctif urgent annoncé dans `fusions.md`.
2. **Une mise en production par jour au plus**, après la fenêtre du soir, quand la CI du dernier commit a publié les images. Elle se fait en deux messages séparés : l'essai (`--essai`), puis la mise en ligne. `--retour` ne figure jamais dans la même liste. La version en ligne est lue d'abord.
3. **Gel de main** depuis le début de la CI de la mise en production jusqu'à la publication des images. Le coordinateur de VS Code l'ouvre et le ferme dans `fusions.md`.
4. **La CI de main ne s'annule plus elle-même** : chore `chore/exp-ci-main-sans-annulation`, une ligne dans `.github/workflows/ci-cd.yml` (`cancel-in-progress` vrai pour les PR seulement). C'est une fonction S, sans migration ni enjeu de sécurité : plan court visé par le coordinateur, puis code. Elle est confiée à Codex, après ses deux plans en cours.

## 3. Chantiers : finir D, avancer B et A, borner C

| Bloc | But | Prochaines actions | Qui |
|---|---|---|---|
| **D. Application mobile** | une version sur le test interne de Google Play, données fictives | MOB-22 : marche de #616 à pousser, puis sa fusion ; MOB-08 (#579) : preuve du chiffrement et essai d'une nuit **(chef, sur son téléphone)** ; MOB-01 : essai complet T1 à T5 ; MOB-03 : téléphone de référence et mesure ; MOB-20 : recette d'accessibilité ; **MOB-19 : plan de la publication** ; ADM-03b : plan de la synchronisation avec Odoo | chef ; équipe 2 de Cursor ; **Codex (MOB-19)** ; session Claude neuve (ADM-03b) |
| **B. L'école se configure seule** | les douze rôles séparés de bout en bout, puis l'import | ADM-01d (#671) : **conforme** pour l'équipe 6 (23 h 53), à fusionner après la mise en production ; **`routes.declarees`** : session neuve ; lots e et f d'ADM-01 ensuite ; **ADM-03 : plan de l'import** ; ADM-04 après ADM-03 | Cursor (#671) ; session neuve ; **Codex (ADM-03, lancé à 0 h 07)** |
| **A. Héberger une école seule** | l'installation tenue, sauvegardée et éprouvée | QUA-19, limite des corps JSON : code de l'avenant visé à 23 h 52 ; EXP-08 : premier passage de Strix (10 $) une fois #642 et E3 dans main, ce qui est fait **(chef : le lancement)** ; EXP-04 et EXP-05 : mises en service **(chef)** ; PLA-03b : plan du 7 déc. à remettre à jour | équipe 6 ; chef ; **Codex (PLA-03b, après MOB-19)** |
| **C. Studio** | rouvert jusqu'à la fin d'E3, qui est faite | **(chef)** recommandation : C reste ouvert pour E4 et l'étape 4 d'IAG-02 seulement, déjà engagées, sans aucune fonction nouvelle ; il se referme à la fin d'E4 | équipe du studio ; session d'IAG-02 |

Le prochain bloc reste **F** (inscriptions, heures et frais du supérieur). Il s'ouvre à la fermeture de D.

## 4. Codex : une file de missions qui ne se vide pas

1. **ADM-03**, plan de l'import : fait à 0 h 27, poussé, **#676** (31 questions, au visa du chef).
2. **MOB-19**, plan de la publication sur Google Play (`doc/mob-19-plan-google-play`) : lancée à 0 h 28.
3. **`chore/exp-ci-main-sans-annulation`** : plan court, puis code.
4. **PLA-03b** : mise à jour du plan du 7 déc. (83 migrations alors, 0129 aujourd'hui).

Le coordinateur relit chaque rapport, pousse après la vérification de neutralité et la recherche d'adresses IP, et remet aussitôt la mission suivante.

## 5. Tenue des fichiers d'état

- `suivi.md` : un état court à chaque tour. Les tableaux des modules MOB, EDT et ADM sont remis à jour au prochain commit de coordination.
- Le pourcentage est recompté chaque soir par `etat-modules.mjs`, sur une copie, et noté dans l'état du soir.
- Une session qui a été résumée une fois écrit sa fiche, puis laisse la place à une session neuve (AGENTS.md, point 13).

## 6. Décisions du chef (25 déc., vers 0 h 15) : P1 à P4 acceptées comme proposé

| N° | Question | Proposition |
|---|---|---|
| P1 | Fenêtres de fusion | deux par jour, vers 13 h et vers 20 h ; correctif urgent hors fenêtre, annoncé dans `fusions.md` |
| P2 | Mise en production | une par jour au plus, après la fenêtre du soir, en deux messages (essai, puis mise en ligne) |
| P3 | Bloc C | ouvert pour E4 et l'étape 4 d'IAG-02 seulement, refermé à la fin d'E4 |
| P4 | Strix (EXP-08) | premier passage dès que l'équipe 6 a fini la limite des corps JSON, plafond de 10 $ |
