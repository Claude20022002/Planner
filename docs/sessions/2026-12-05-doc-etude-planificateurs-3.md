# Session du 2026-12-05 (soir, 20 h à 23 h) · coordination · `doc/etude-planificateurs`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef |
| Chantier | coordination (COU, EDT, MOT, UIX, BIB, STA, QUA, MOB) |
| Dossier de travail | `..\travaux-planner\etude-planificateurs` |
| Dernier commit | voir `git log -1` (cette fiche) ; état précédent `241a2461` |

## Objectif de la session

Le chef est en déplacement. Il a demandé de faire travailler tous les agents en parallèle, de vérifier chaque livraison et de donner la tâche suivante dès qu'un agent finit. Cette session reprend la fiche `-2`.

## Plan

Skills `coordination`, `relecture-branche`, `fin-de-session`. Règles d'interface (`docs/plan/regles-interface.md`) : leur contrôle n° 13 s'applique à chaque relecture.

## Fait

Sur cette branche (suivi et décisions) :

| Commit | Contenu |
|---|---|
| `a65f39ac` | COU-02 lot a à corriger ; visa de COU-05 ; COU-04 programmé |
| `6be11da4` | réponses du chef (STA-03, style du mobile) ; décisions du coordinateur : QUA-02, BIB-11, STA-03 (0103), UIX-10h, MOB-09, EDT-09, IAG-02 ; canal de Whissy par les issues ; `gh` installé |
| `4b8e1d09`, `4fdb5262`, `1fffd991` | COU-02 lots b et c ; recette CX-29 arrêtée par la mémoire ; ligne COU-02 remise en colonnes ; UIX-12 lancé |
| `404a5248` | COU-04 visé (0104) ; COU-05 étape 3 relancée et correctif N3 à part ; UIX-12 prête (#388) |
| `c6a13b7a` | EDT-02 étape 2 prête (Q8 tranchée, 0105) ; MOT-16a 4a prête ; protocole XHSTT |
| `241a2461` | N3 : réponses du chef (Q3, Q6), plan validé, code lancé |

Sur les branches relues ou tenues par le coordinateur (toutes poussées) :

- **COU-02** (agent de Cursor) : trois PR, à fusionner **dans l'ordre**. Les deux drapeaux restent éteints.
  - **#385** : lot a (`21ec017b`, migration 0101).
  - **#386** : lot b (`6f52e3b9`).
  - **#387** : lot c (`cbe8aef3`).
- **COU-05** : `feat/cou-05-vu` (`27db1089`).
  - Ligne « Validé » remplie (`5b6261dc`).
  - Constat N3 de Codex importé : le mobile efface le partiel, et le poids manque quand `file_size` est absent.
- **COU-05 N3** : `fix/cou-05-n3-reprise`, plan validé (`ec80f38e`).
- **COU-04** : `feat/cou-04-questions-classe`.
  - Plan de Codex (`2fe42a1b`, `6fd2689d`).
  - **Visé par le chef tel quel** (`a2bf5ebc`).
- **UIX-12** : `feat/uix-12-design` (`86128bb0`), **PR #388**.
- **EDT-02** (Claude n° 2) : `feat/edt-02-horaires-saisonniers` (`12bbbe70`), poussée après relecture.

Hors dépôt :
- messages dans les boîtes (`codex`, `cursor`, `claude-2`) ;
- commentaires de PR à RLufwa (#381, #382), Alexis (#369, #372, #373) et Whissy (#383, #384).

## Vérifié

- **COU-02** : intégration relancée sur MySQL 8.4.13 jetable (port 3362, supprimé ensuite).
  - Lot a : d'abord 30/32 (deux fautes de test), puis vert après correction.
  - Lot c : 52/52 sur six suites.
  - Lot b : unitaires du site 243/243.
- **UIX-12** :
  - `verifier-neutre` passe ;
  - les six chemins cités existent ;
  - 23 règles [B] sur 23 identiques à `regles-interface.md`.
- **EDT-02, étape 2** : intégration **60/60** sur sept suites, dans une base à part (`coord_test`) du conteneur de Claude n° 2 (port 3317), supprimée ensuite.
  - Les quatre routes sont sous `requireAdmin`.
  - L'aperçu est annulé dans `finally`.
- **MOT-16a, étape 4a**, avec `bench-venv` et `--basetemp` dans le scratchpad (le dossier temporaire de pytest par défaut est refusé) :
  - ITC 2019 : 28/28 ;
  - `bench/public bench/field bench/verifier` : 223/223 ;
  - mutants : 1 détecté sur 2. Le mutant `<=` de `_chevauche` survit, sans effet sur le résultat.
- **Non lancé** :
  - le parcours `devoirs-fichier.spec.cjs` avec axe-core, faute de mémoire sur le poste ;
  - la recette CX-29 (E6a), arrêtée à 2 sur 6 par la garde mémoire du banc (moins de 900 Mio libres).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | CX-29 : où relancer la recette ? | proposition : sur le serveur, en même temps qu'E6b ; ou ce poste, agents arrêtés | **au chef**, sans réponse |
| 2 | COU-02 avant la mise en service | parcours axe-core drapeaux allumés, compte des anciens BLOB, puis les deux drapeaux ensemble | au chef, à la mise en service |
| 3 | BIB-11 (#372), PR de code | relecture au chef | au chef |
| 4 | #230 et #366 | au chef | au chef |

Réponses du chef reçues dans cette session :
- STA-03 (quatre réponses) ;
- style du mobile (Lucide, pilule et 8 px, fond plein) ;
- `gh` installé, conteneurs supprimés ;
- **COU-04 visé tel quel** ;
- **N3 : Q3 et Q6 selon les propositions**.

Toutes sont dans `decisions.md`.

## État laissé

Agents au travail au moment de la fiche :

- **Codex**, depuis 22 h 32 : **COU-05 étape 3** (serveur, migration 0102), dans `cou-05-vu`.
  - Il écrit les tests d'intégration sans les lancer : le coordinateur les lance.
  - Il livre par un bundle sur `refs/codex/cou-05`.
- **Agent de Cursor**, depuis 22 h 57 : **code mobile de N3** dans `cou-05-n3`.
  - Transfert par morceaux bornés (§ 4 bis du plan).
  - Preuves de morsure.
  - Recette pas à pas pour le téléphone.
- **Claude n° 2** :
  - **EDT-02 étape 3** ;
  - message de 22 h 45 à lire (Q8 sous trois conditions, 0105, 4a prête, `s07` et HSEval).
- **Alexis** (Destroya2) : rien de neuf depuis 20 h 47. Il doit :
  - corriger STA-03 (#373) ;
  - corriger BIB-11 (#372) ;
  - coder QUA-02 (#369) avec sa preuve de morsure.
- **RLufwa** (rluf01) : rien de neuf depuis 20 h 47. EDT-09 (#381) est renvoyé ; IAG-02 (#382) est à compléter.
- **Whissy** :
  - essai de MOB-09 (#384) sur téléphone ;
  - question de produit de MOB-07 ;
  - plan d'UIX-10h.

Migrations : 0101 COU-02, 0102 COU-05, 0103 STA-03, 0104 COU-04, 0105 EDT-02b ; **0106 libre**.

## Reste à faire, dans l'ordre

1. **Rapport de Codex (COU-05 étape 3)** :
   - importer le bundle ;
   - lancer l'intégration sur une base jetable. Il faut un nom de base en `*_test`, et regarder la mémoire avant de lancer un conteneur ;
   - faire les preuves de morsure listées dans sa fiche ;
   - vérifier qu'une deuxième ouverture ne crée pas de second « Vu » (question 7 de N3) ;
   - pousser, puis ouvrir la PR : la migration va au chef.
2. **Puis donner à Codex** :
   - le test de propriétés de CX-02 qui échoue parfois (`bench/verifier/tests/test_properties.py::test_properties_hypothesis`, graine `190760584096496683925169259459652499722`). Décision déjà inscrite, message pas encore envoyé ;
   - ensuite le code de COU-04 (migration 0104).
3. **Rapport de Cursor (N3)** :
   - relire, relancer les tests du mobile, pousser, ouvrir la PR ;
   - demander à Whissy la recette sur téléphone, par une issue. Le `206` est exigé.
   - La partie serveur de N3 (poids des anciens supports, preuve `Range`) se confie après la relecture de l'étape 3.
4. **Claude n° 2** : relire l'étape 3 d'EDT-02 et ouvrir la PR. MOT-16a étape 5 attend le verdict de MOT-14.
5. **Suivre les PR** d'Alexis, de RLufwa et de Whissy, puis résumer au chef pour ses visas.
6. **Ordre de fusion pour le chef** :
   - #345, puis #376, #368, #377, #229, #265 ;
   - puis #367, #371, #375, #380 ;
   - puis #370, #374 ;
   - puis #385, #386, #387 (dans cet ordre), #388 (après #345), #384 ;
   - #230 et #366 au chef.

## Commandes pour le chef de projet

Toutes les branches de cette session sont déjà poussées. Il ne reste que les fusions, une PR à la fois, CI verte :

```powershell
gh pr checks 345 && gh pr merge 345 --merge
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, fin-de-session).
Le chef (Claude20022002) est en déplacement : il a demandé de faire travailler tous les agents en parallèle,
de vérifier chaque livraison et de donner la tâche suivante dès qu'un agent finit.
Tu peux pousser tes branches et celles que tu relèves, jamais main ni --force ; la fusion reste au chef.
Lance boites\envoyer.ps1 depuis PowerShell 7 seulement, message par -Fichier (jamais -Message par Start-Process).
Claude n° 2 se joint par fichier à la racine de ..\travaux-planner\boites\claude-2\ (pas par message direct).
Whissy, Alexis et RLufwa se joignent par leurs PR et issues, avec gh (chemin complet, voir decisions.md).
Pas de code hors d'un plan validé ; décisions simples par toi, dans decisions.md (« (coordinateur) ») ;
le reste au chef par l'outil de questions. Rien de publié en ligne ; jamais Claude en co-auteur.

Lis d'abord : AGENTS.md, docs/plan/regles-interface.md (contrôle n° 13), puis sur
origin/doc/etude-planificateurs : docs/plan/suivi.md (« Missions en cours »), la fin de
docs/plan/decisions.md, et la fiche docs/sessions/2026-12-05-doc-etude-planificateurs-3.md
(« État laissé » et « Reste à faire »). Relève les boîtes (..\travaux-planner\boites\<codex, cursor,
claude-2>\sortie) et l'état des agents : pwsh -NoProfile -File ..\travaux-planner\boites\envoyer.ps1 -Etat.

Au moment de la fiche : Codex code l'étape 3 de COU-05 (serveur, migration 0102) dans cou-05-vu ;
l'agent de Cursor code la reprise des téléchargements N3 (mobile) dans cou-05-n3 ; Claude n° 2 fait
l'étape 3 d'EDT-02. Premier travail : relire et vérifier ce qu'ils ont livré (intégration lancée par toi
sur une base jetable nommée *_test, mémoire du poste regardée avant tout conteneur), pousser, ouvrir les PR,
puis donner à Codex le test de propriétés de CX-02 qui échoue parfois, et ensuite le code de COU-04 (0104).
Question toujours en attente du chef : où relancer la recette de CX-29 (serveur avec E6b, recommandé).
```
