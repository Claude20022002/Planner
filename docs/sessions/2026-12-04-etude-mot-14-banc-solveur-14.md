# Session du 2026-12-04 (soir, 23 h 15 à minuit) · MOT-14 et coordination · `etude/mot-14-banc-solveur`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur et agent principal de MOT-14 |
| Chantier | MOT ; T5 (parcours et applications) à la demande du chef |
| Dossier de travail | `..\travaux-planner\mot-14-banc-solveur` |
| Suite de | `2026-12-04-etude-mot-14-banc-solveur-13.md` |

## Fait

| Objet | Où |
|---|---|
| **CX-24 recettée, mesurée sur le serveur, E1 intégrée au banc** | `etude/mot-14-banc-solveur` (`723961c7`), résultats hors dépôt `..\travaux-planner\hors-depot\mesure-cx24-2026-12-04\` |
| Étape 5 de la marge : mutant du report rejoué (tué) ; **défaut de lint trouvé**, correction envoyée à Cursor à 23 h 24 | `feat/mot-14-marge-activation` |
| T5 (#332) relue : **prête** | `doc/parcours-applications` (`b66d2883`, poussée par le chef) |
| État des PR : #335 et #336 vertes | GitHub |

## Vérifié

### PR (gh, 23 h 16)

- **#335** (`5af70ba6`) et **#336** (`35a64c88`) : CI entièrement verte, `CLEAN`, base `main`.
- **#329, #333, #334, #332** : seul « Build Frontend » échoue, l'audit de `dompurify` hérité de `main` (vérifié : les étapes 3 et 4 de la marge n'ont aucune clé en double, lint propre). Elles passeront après #335 et `gh pr update-branch`.

### CX-24 (fichier d'arrêt lu toutes les 50 ms)

- Bundle : SHA-256 `7d34bd05…` conforme au rapport, base `2b253790`, importé vers `refs/codex/cx-24` (`ce2c309d`). Dossier `mot-14-epinglees` identique au bundle (aux fins de ligne près, fiche `-6` comprise) : branche avancée par `git reset --mixed`.
- Diff relu (`Execution.java`) : même logique d'arrêt ; seule la lecture du fichier est espacée (`System.nanoTime()` déjà lu à chaque coup), première lecture immédiate, `arretDemande()` lit toujours le fichier hors boucle.
- Suite complète rejouée (`bench-venv`, `--basetemp` à moi, profil `ci`) : **780 réussis, 1 916 sous-tests**, 7 min 47.
- Mutant (copie à part) : lecture périodique retirée de `continuer()` → `test_arret_demande_pendant_le_recuit` échoue (délai de 200 ms dépassé), les trois autres réussissent. **Tué.**
- **Serveur** (arbre envoyé par `git bundle`, `~/planner-bench/mesure-cx24`, script `mesure-cx24-stop.sh` = `mesure-e1.sh` réduit au mode `stop`, cœurs 2 et 3, `nice`, machine libre au départ) : 15 paires alternées, privé 800, graine 201, 3 000 000 coups. Débit avec fichier absent / sans fichier : **médiane 99,2 %** (min 85,9 %, max 108,7 % ; avant : 36,5 %), empreintes identiques dans chaque paire (le script s'arrête sinon). **Critère (≥ 95 %) tenu.**
- `etude/mot-14-epinglees` entre dans le banc sans conflit (`git merge-tree`) ; intégrée (`723961c7`). Suite du banc rejouée après l'intégration : voir « Suite ».

### Étape 5 de la marge (`ed88c823`, `153d5b1b`)

- Le test du report forcé au-delà du plafond est juste (salle à `capacite_max` 10, effectif 25 : 409, violation `capacite` non forçable, séance et demande inchangées). Rejoué dans `mot-14-marge-recette` (sur `153d5b1b`, base `planner_marge_test`, port 3331 ; Docker Desktop démarré pour l'occasion ; mot de passe lu dans la configuration du conteneur, jamais affiché) : **7/7** ; avec le mutant de `reportDecision.js:30` : **1 échec** (409 attendu, 200 reçu). Fichier rétabli, dossier propre.
- **Défaut** : `cb8c3cf1` a écrit deux fois les mêmes clés de traduction. Le lint du dépôt (`no-dupe-keys`, passé par l'entrée standard sur chaque fichier) refuse **20 clés** : `configuration.fr.js` et `configuration.en.js` (bloc `marge`, `confirmation_requise`, `type_inconnu`, `null_interdit`), `fr.js` et `en.js` (`extraSeatsInvalid`, `ceilingInvalid`, `extraSeats`, `extraSeatsHelp`, `ceiling`, `ceilingHelp`). Les copies sont identiques (aucun effet à l'exécution) mais « Build Frontend » serait rouge. Le rapport de Cursor ne cite pas le lint. Consigne envoyée (retirer la seconde copie, rejouer tout le job « Build Frontend »).
- Parcours Playwright du § 8 : écrits hors dépôt (`..\travaux-planner\hors-depot\recette-marge-etape5-2026-12-04\marge.spec.cjs`), lancés sur l'infrastructure `frontend/tests/parcours` (base jetable `planner_marge_parcours_test` sur le port 3331, sans solveur) : **8 sur 8** — refus sans la case ; activation avec la case et auteur « Admin Parcours » dans Historique ; fiche salle (places en plus, plafond, axe sur la fiche) ; import (deux champs, colonne absente qui n'efface rien) ; séance dans la marge avec la phrase « 2 places de trop (8 %) » ; forçage justifié au-delà du plafond refusé (409, aucune séance) ; désactivation puis refus d'une place de trop ; clavier et axe sur la section.
  - Mutant à la main (`seances.js:66`, `forceable === false` retiré) : il **survivait** à ma première version du test 6, qui lisait la liste de la page (janvier 2027 n'y figure pas). Test renforcé (réponse du serveur et lecture par l'API) : le mutant est **tué** (201 au lieu de 409) ; 8 sur 8 de nouveau sur le code rétabli.
  - Non couvert : la ligne du **rapport de génération** (il faut le vrai solveur) ; la règle du rapport est couverte par les tests d'intégration de l'étape 4.
- **Correction de Cursor `0efc9c00`** (23 h 41) : 40 lignes supprimées, aucune ajoutée dans `frontend/src` ; chaque clé reste une fois. Rejoué par moi dans `mot-14-marge-recette` (sur `0efc9c00`) : lint 0 erreur (14 avertissements anciens), `verifier-neutre`, charte (10 sur 10), build réussis ; tests unitaires du frontend **239 sur 239**. Ni `suivi.md` ni `decisions.md` ; co-auteurs : Cursor et le compte du chef (hook), aucune ligne Claude. Dossier de recette remis à `5d6d7886`.
- **Verdict : étape 5 prête** (`feat/mot-14-marge-activation`, `0efc9c00`, 8 commits sur l'étape 4), à pousser et à fusionner après #334.

### T5 (#332), relecture

- Périmètre : 28 fichiers, tous sous `docs/plan/` et `docs/sessions/` ; ni `suivi.md` ni `decisions.md`. Fichiers sous 300 lignes (document 171, README 222).
- Liens relatifs : tous valides (les chemins entre chevrons avec espaces compris).
- `backend/models/` : `Evenement`, `AnneeUniversitaire`, `Periode`, `AbonnementCalendrier` ; aucune table `Calendrier` (ce que dit la réponse 22).
- Fusion simulée avec #334 et #329 : **sans conflit** (`MOT-moteur.md` touché des deux côtés, sans recouvrement).
- Verdict : **prête**, à fusionner une fois la CI verte. Les réponses 16 à 24 sont rapportées par Claude n° 2 (outil de questions de sa session) : **non inscrites** dans `decisions.md` tant que le chef ne les a pas confirmées ici.

### Claude n° 2 : R13 et R8b (demande du chef, 23 h 35)

- Reçus à la fiche 12 sans relecture de fond ; relus maintenant. **R13** (`ce2740e7`, seuils et compromis) et **R8b** (`2a75f0a3`, campus éloignés) : aucun écart. Vérifié à `7b8fe23d` : 498 paramètres au catalogue, 48 `strict`, 87 `souple` (décompte refait, défauts de groupe compris) ; la pause de 30 min de la séance double (`probleme.js:45`) et la tolérance de volume de moins d'un créneau (`deploiement.js:146`) ; la décision des campus (`decisions.md` l. 925, branche de coordination) et D-20. La propriété de Z2 (aucun changement de campus dans une demi-journée) est juste. Le plafond marocain de 10 h (art. 184) reste « à vérifier », comme le document le dit.
- `etude/mot-14-recherche` : rien de neuf depuis `8303fb46` (13 h 01), à jour avec `origin`.
- Relecture de T5, R13 et R8b déposée dans `boites\claude-2\2026-12-04-2340-relecture-t5-r13-r8b.md` ; ses deux rapports de T5 rangés dans `sortie\traites\`.

## Décisions du coordinateur (réversibles)

- **E1 intégrée au banc** (`723961c7`) : le critère fixé pour CX-24 est tenu ; la réserve 2 (construction avec paquets durs) reste ouverte, inscrite dans `STATUS.md`.

## À faire remonter au chef

1. Fusions, dans l'ordre : #335, #336, puis `gh pr update-branch` et fusion de #329, #333 (migration 0100), #334, puis #332 (T5, prête). #331 : brouillon jusqu'au gel du protocole.
2. Confirmer les réponses 16 à 24 de T5 pour que le coordinateur les inscrive dans `decisions.md` et `suivi.md` (RES-01, RES-02, SUI-01, IAG-01 « à concevoir » ; VEN-01 « conception à écrire »).
3. Questions toujours ouvertes : visa de VIT-27 ; étude de la construction avec paquets durs (plan sans code) ; Q41 à Q51 ; exception `picomatch` ; autres alertes d'audit.

## Suite du banc après l'intégration d'E1

`723961c7`, suite entière `bench` : **851 réussis, 1 916 sous-tests, 1 échec** : `test_runtime.py::test_external_timeout`, au nettoyage du dossier temporaire (Windows : `stderr.txt` encore tenu par le processus tué). Fichier inchangé depuis CX-08 ; rejoué seul, **3 fois sur 3 réussi**. Instable sous charge (les parcours Playwright tournaient en même temps), sans lien avec E1.

## En cours à minuit

Rien. Codex et Cursor sont au repos.

## Prompt de reprise (remplace les précédents)

> Lis `docs/sessions/PROMPT-REPRISE-2026-12-04.md` (garde-fous), puis `docs/sessions/2026-12-04-etude-mot-14-banc-solveur-14.md` dans `..\travaux-planner\mot-14-banc-solveur`. Tu es le coordinateur de Planner et l'agent principal de MOT-14 (skills `coordination`, `relecture-branche`, `fin-de-session`). `gh` : `%LOCALAPPDATA%\Microsoft\WinGet\Packages\GitHub.cli_*\bin\gh.exe`, `--repo Claude20022002/Planner`. Commence par `boites\envoyer.ps1 -Etat`, les `sortie\` de Codex, de Cursor et de `claude-2`, et `gh pr list`. Puis :
> 1. **Étape 5 de la marge** : prête (`0efc9c00`) ; vérifier que le chef l'a poussée et a ouvert la PR, puis sa CI ; fusion après #334.
> 2. **Fusions** : suivre l'ordre de la fiche 14 ; vérifier la CI après chaque `update-branch`.
> 3. **T5** : si le chef confirme les réponses 16 à 24, les inscrire dans `decisions.md` et `suivi.md` sur la branche de coordination.
> 4. **Questions en attente du chef** : visa de VIT-27 (puis phase (b) chez Codex avec les deux corrections de la fiche 13) ; étude de la construction avec paquets durs (plan sans code) ; Q41 à Q51 ; exception `picomatch` ; autres alertes d'audit.
>
> Aucune ligne de code du modèle adaptatif sans plan validé. Jamais de `git push` ni de fusion sur `main`. Fiche de session après chaque étape (45 minutes au plus).
