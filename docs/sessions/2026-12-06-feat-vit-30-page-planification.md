# Session du 2026-12-06 · VIT-30 · `feat/vit-30-page-planification`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5) |
| Chantier | VIT (ouvert le 5 déc.) |
| Dossier de travail | `..\travaux-planner\vit-30-page-planification`, branche partie de `origin/feat/vit-29c-captures-pages` (`c9706ac0`) |
| Dernier commit | `ee6b4cda` (plan), puis cette fiche |

## Objectif de la session

Commencer VIT-30 (issue #396) : la page du module Planification, sur l'ordre du modèle choisi par le chef (le problème, la démonstration, les preuves). Avant tout code, écrire le plan court et poser les questions dans l'issue.

Juste avant, dans la même session : les deux finitions demandées par #396.
- #389 : étude renumérotée 19, chemin du poste retiré, réponses au § 7, prototype versé.
- #393 : réponse redirigée vers une autre origine refusée, avec un test.

Elles ont leurs propres fiches, sur leurs branches.

## Plan

[docs/conception/vitrine/vit-30-page-planification.md](../conception/vitrine/vit-30-page-planification.md), **en attente du « validé » du coordinateur**.

## Fait

- Lu : la fiche de mission `docs/plan/missions/vit-30.md` et la comparaison `comparaison-vitrine-planification.md` (branche `doc/etude-planificateurs`), la page, le gabarit `PageModule`, les textes FR, le calcul du poids EP-19, le script de captures de VIT-29b, `mesures.md` et le code qui prouve les phrases de P4.
- `ee6b4cda` : le plan court. Il fixe l'ordre de la page, le nouveau nom et les renvois, les preuves de P4, des onglets P6 qui tiennent le seuil, le poids prévu et 12 questions.
- Branche poussée. Les questions sont posées dans #396 ([commentaire](https://github.com/Claude20022002/Planner/issues/396#issuecomment-7457854823)).

## Vérifié

- `astro build` sur `c9706ac0` : 43 pages construites. `node scripts/verifier-poids-ep19.mjs` : la page la plus lourde est `fr/applications/emploi-du-temps/` avec **201 210 octets** (sous le seuil de 204 800). Le détail par ressource est au § 2 du plan.
- Le calcul du poids compte toute image du HTML, même cachée, mais pas une image insérée par un script. Cela fonde la question 6.
- Les preuves de P4 sont lues dans le code :
  - `generation.js`, lignes 40 à 43 ;
  - `validation.js` ;
  - `ContraintesEmploiDuTemps.java` (`ONE_HARD`, ligne 201 `trajetEntreCampus`) ;
  - `PreferencesEmploiDuTemps.java` (`ofSoft`, `UN_SEUL_CAMPUS`) ;
  - `Lecon.java`, lignes 20 à 23 et 115 à 120 ;
  - `rapport.js`, lignes 20 à 27 et 96 à 100.
- Aucun test lancé : seuls le plan et cette fiche sont commités.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 12 | Les douze questions du § 3 du plan. Les plus importantes : le nom anglais (« Scheduling »), le chiffre de P1 (aucun), les captures des onglets chargées à l'ouverture (EP-19), les deux captures nouvelles hors du périmètre (`vitrine/scripts/captures/`) | coordinateur, 6 déc. (#396) : selon les propositions, sauf la 5 (aucun chiffre, nulle part) ; la 6 demande le poids des deux captures et le contrôle de la CSP ; la 7 étend le périmètre à `vitrine/scripts/captures/` pour les deux écrans ; la 9 supprime les images du guide | réglées |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-30 → plan validé par le coordinateur le 6 déc. (réponses reportées au § 3 du plan), code pas commencé.
- La branche dépend de #368, #370 et #374 (VIT-29), pas encore fusionnées. Elle passera sur `main` après la fusion de #374.
- `vitrine/dist/` a été construit en local pour la mesure. Il n'est pas versionné.

## Reste à faire, dans l'ordre

1. Fait : réponses du coordinateur reportées dans le plan (§ 3, ligne « Validé »), plan commité seul. Le coordinateur place COU-05 N3 mobile avant ou après VIT-30, au choix : COU-05 passe d'abord, dans une autre session.
2. Étape 2 du plan : nom et adresse (segment `planification`, renvois, textes du nom, tests des liens).
3. Étape 3 : l'ordre (gabarit, guide fusionné, « Report » retiré, P1, P4, P8).
4. Étape 4 : les onglets P6, et les captures si la question 7 est acceptée.
5. Étape 5 : mesures, captures de la page entière (1 440 et 390 px), fiche de session, ligne VIT-30 du fichier du module, PR.

## Commandes

Whissy pousse ses propres branches. La branche est déjà poussée. Pour cette fiche :

```powershell
git -C "..\travaux-planner\vit-30-page-planification" push origin feat/vit-30-page-planification
```

La PR s'ouvre après le code (étape 5), vers `feat/vit-29c-captures-pages` tant que #374 n'est pas fusionnée, puis vers `main`.

## Prompt de reprise

```text
Tu reprends VIT-30 (page du module Planification) du chantier VIT, sur la branche
feat/vit-30-page-planification, dans le dossier ..\travaux-planner\vit-30-page-planification.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la fiche de mission docs/plan/missions/vit-30.md (branche doc/etude-planificateurs),
la conception docs/conception/vitrine/vit-30-page-planification.md
et cette fiche (docs/sessions/2026-12-06-feat-vit-30-page-planification.md).
Fait : plan court validé par le coordinateur le 6 déc. (#396), réponses reportées au § 3.
Reste : les étapes 2 à 5 du § 9 du plan (nom et adresse, ordre, onglets et captures, livraison).
Questions en attente : aucune.
Règles : suivre le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md et decisions.md non modifiés ;
Whissy pousse ses propres branches, jamais main.
```
