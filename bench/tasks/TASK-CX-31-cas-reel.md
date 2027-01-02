# CX-31 : mesurer le noyau et Timefold sur un cas réel, découpé en semaines

Plan visé par le chef le 18 déc., avec ses avenants 1 et 2 : `docs/conception/moteur-planification/mot-14-cas-reel.md` (§ 3, § 4.2, § 4.3, § 5, § 7).

Branche **`etude/mot-14-cas-reel`**, dossier `..\travaux-planner\mot-14-cas-reel` (base `etude/mot-14-e6`, `e2a37cba`). Livraison par bundle vers `refs/codex/cx-31`.

## Règle des données : la plus importante

**Tu ne lis rien dans `..\travaux-planner\donnees-terrain\`**, ni ailleurs hors du dépôt, sauf ta boîte. Tu n'en as pas besoin : tu écris le code et ses tests sur un cas **synthétique** que tu fabriques toi-même. Le coordinateur lance ensuite la mesure sur l'instance codée de l'école, sur le poste. Aucune donnée réelle, aucun nom d'école, de classe ou de salle dans le dépôt, les commits, les messages ou ton rapport.

## Forme des instances réelles (ce que tes fixtures doivent imiter)

Ce sont 18 instances hebdomadaires `instance.v1`, **sans `calendrier`**, une par semaine, chacune avec sa référence `solution.v1` (le planning de l'école). Chaque instance est lisible par le service, comme celles d'E6.

- **Leçons** : 9 à 45 par semaine, `longueur` 1.
  - La durée passe par le régime : `regime` = `d105`, `d90`, `d120`, `d75`, `d210`… Les créneaux sont les couples (jour, début, durée) observés, de 1 à 6 (samedi), et ils se chevauchent d'un régime à l'autre.
  - `suivantId` et `finAvecSuivant` sont nuls. `type` vaut toujours `CM`. `typeSalleRequis` est nul.
- **Groupes** : des classes, dont certaines ont deux groupes enfants (A et B).
  - Une leçon peut viser une classe entière, un groupe, ou deux classes à la fois (leçon commune).
  - `groupes` est la hiérarchie complète, `feuilles` les groupes les plus fins.
- **Examens épinglés** : `epinglee: true`, avec `creneau` et `salle` (parfois `salle: null`). Un examen dans plusieurs salles donne plusieurs leçons au même créneau ; les leçons d'ombre ont `groupes`, `groupesDirects` et `feuilles` vides.
- **Vœux** : seulement `INDISPONIBLE`, sur des demi-journées entières (matin avant 13 h, après-midi).
- **Paramètres** : `trajetDefautMinutes` vaut 0, et 3 campus.
- **Référence** : certaines séances ont `room_id: null` (aucune salle dans le planning de l'école), et deux ont `slot_id: null`. La référence a des fautes dures, qui sont le point de départ à comparer.

## Ce qui est à faire

1. **`bench/reel/comparer.py`** (< 250 lignes). Il lit une instance et une solution, et rend en JSON les critères du § 4.3 du plan.
   - **Fautes** : par le vérificateur du banc (`bench.verifier.verify`), dures et souples, comme elles sortent.
   - **Faux conflits de groupes disjoints**, comptés à part : paires de leçons qui se chevauchent, avec une classe parente en commun et des feuilles disjointes.
   - **Séances placées** : la part, au total et par feuille.
   - **Trous** : minutes creuses par feuille et par jour.
   - **Samedis** : nombre de séances par classe racine.
   - **Salles** : taux d'occupation (minutes occupées sur minutes des créneaux), dépassements de capacité, changements de campus d'une feuille dans une journée.
   - Les leçons sans salle dans la solution sont comptées à part, sans être mêlées aux autres critères de salle.
   - **La sortie ne contient que des identifiants et des nombres**, jamais un `nom` ni un `type` de salle tiré de l'instance.
2. **`bench/reel/agreger.py`** (< 150 lignes) : il somme ou moyenne les sorties de plusieurs semaines, par moteur, avec la médiane des répétitions.
3. **`bench/runner/cas_reel.py`** (< 200 lignes). Il prend un dossier d'instances hebdomadaires et un dossier de sortie, tous deux **passés en argument** (hors du dépôt), sans chemin écrit en dur.
   - **Calcul** : pour chaque semaine, le noyau puis Timefold par le service, avec l'adaptateur `planner_noyau` d'E6. Ordre des moteurs alterné, 60 s, 3 répétitions, mêmes ressources de conteneur qu'E6.
   - **Fichiers écrits** : `passages.jsonl` (`run_record.v1`, comme E6), `comparaisons.jsonl` (sortie de `comparer.py` par calcul et pour la référence de chaque semaine) et `synthese.json` (`agreger.py`).
   - **Verdict** : un relais vers Timefold reste un échec du noyau, comme dans E6.
4. **Fixtures** : `bench/reel/fixtures/`, 2 ou 3 petites semaines synthétiques, de même forme que ci-dessus, avec leur référence fautive.

## Épreuves

- **Un test par critère** de `comparer.py`, qui échoue sur un code faux (fais-en la preuve sur au moins trois critères, par un mutant).
- **Un test d'étanchéité** : les noms et types de salles d'une fixture (des chaînes uniques) n'apparaissent nulle part dans la sortie de `comparer.py` ni dans celle d'`agreger.py`.
- **Un test du lanceur** contre le faux service HTTP de `bench/adapters/tests/test_planner_noyau.py` : réussite, relais, partiel.
- **Suite du banc complète** : aucun test cassé, et les empreintes existantes ne changent pas.
- Tu ne peux lancer ni Docker ni le service : écris la commande exacte de la mesure, que le coordinateur lancera.

## Hors périmètre

`solver/`, `backend/`, `frontend/`, le générateur, le vérificateur (lecture seule), `docs/plan/`, toute mesure, et toute donnée réelle.

## Rapport

Dans `..\boites\codex\sortie\` :
- les commits, le bundle et son SHA-256 ;
- les tests lancés et leurs chiffres, et les mutants ;
- la commande exacte de la mesure ;
- la fiche de session sur la branche.

Pas de `git push`, pas de ligne de co-auteur. **Point d'arrêt** : un besoin de lire une donnée hors du dépôt, ou une empreinte existante qui change. Dans les deux cas, tu poses la question au coordinateur et tu t'arrêtes.
