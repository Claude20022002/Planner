# Session du 2026-12-05 · MOT-16a · `etude/mot-16-benchmark-public`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), Claude n° 2 (second abonnement), mission du coordinateur du 5 déc., 13 h 59 |
| Chantier | MOT, **hors chantier** : plan seulement (chef, 5 déc.) |
| Dossier de travail | `..\travaux-planner\mot-16-benchmark-public` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; plan : `640f68c9`, sources complétées : `1cb31fc2` |

## Objectif de la session

Écrire le plan de conception du benchmark public du solveur (MOT-16a et MOT-16b), sans code, d'après le plan d'ensemble validé [mot-15-solveur-vendu.md](../conception/moteur-planification/mot-15-solveur-vendu.md) (§ 5 et § 7).

## Plan

[mot-16-benchmark-public.md](../conception/moteur-planification/mot-16-benchmark-public.md), **en attente du visa du chef**.

## Fait

- `git merge --ff-only origin/doc/etude-planificateurs` en arrivant (jusqu'à `2c3dcf77`).
- Lecture : AGENTS.md, CLAUDE.md, `docs/plan/README.md`, brief `boites\claude-2\2026-12-05-1359-mission-mot-16a-benchmark.md`, MOT-15, modèle de conception ; sur `origin/etude/mot-14-banc-solveur` : contrat **v1.4**, protocole et son extension (note sur 10), profil du serveur, hypothèses, `bench/public/cbctt.py`, générateur du supérieur privé.
- Sources lues le 5 déc. : site d'ITC 2019 (rendu par script : texte extrait de son `bundle.js`), dépôt `cpsolver-itc2019` ; pages XHSTT de l'université de Twente ; arXiv 2201.07525 pour ITC 2007 ; pages benchmarks d'Hexaly.
- `640f68c9` le plan, commité seul : jeux et conditions d'utilisation, convertisseurs et rapport de couverture, protocole, publication, lien avec la note sur 10, 18 questions, étapes 0 à 6 (M au plus).
- `c37a6795` cette fiche ; branche **poussée par le chef** jusqu'à ce commit.
- `1cb31fc2` sources complétées (15 h) : HSEval 2.15 et KHE 2.15 (GPL-3.0) joignables en http, 16 types XHSTT ; OptHub, 72 instances UD2, meilleures solutions plus basses que `cbctt.py` pour `comp05` (283) et `comp12` (289), aucun validateur enregistré ; `validator.cc` d'Udine retrouvé ; clause de copyright de Twente ; question 17 reformulée.
- **Hors mission, à la demande du chef (15 h)** : répartition. Tour des boîtes : Codex, l'agent de Cursor et Alexis avaient des consignes du coordinateur de la dernière heure, donc rien de nouveau pour Codex et Cursor. Déposés, hors dépôt :
  - `boites\whissy\entree\2026-12-05-1503-mob-11-commencer.md` : livrer la connexion, puis MOB-11 (`feat/mob-11-ecrans`) ;
  - `boites\alexis\entree\2026-12-05-1510-suite-du-travail.md` : découper `Dossiers.jsx` (#269, 816 lignes), puis STA-03 depuis `feat/sta-01-offres-stage`, QUA-02, BIB-11 après BIB-06 ;
  - rapports au coordinateur dans `boites\claude-2\sortie\` (15 h 00, 15 h 12, 15 h 14).
- **Règle du chef (5 déc., 15 h 10)**, à reporter dans `decisions.md` par le coordinateur : Whissy et Alexis valident leur propre travail sur leur branche ; le chef et le coordinateur contrôlent `main` (relecture de la PR, fusion). Les numéros de migration restent réservés auprès du coordinateur.

## Vérifié

- Aucun code, aucune mesure, aucun test lancé (plan seulement).
- Injoignables depuis ce poste le 5 déc. : sites d'ITC 2007 (QUB, deux hôtes ; Udine : 404 et certificat), hôte de KHE et HSEval. Le tableau des meilleures solutions d'ITC 2019 n'est pas lisible sans exécuter le site. Ces points sont écrits dans le plan (§ 4.1) et repris à l'étape 1.
- Aucune licence ni droit de redistribuer trouvé pour les trois jeux publics : écrit tel quel, proposition « lier sans copier » (question 4).

## Questions

Les 18 questions sont dans le plan, § 3, chacune avec sa proposition et qui décide. Les plus lourdes : 2 (ITC 2019 presque pas traduisible sans étendre le modèle), 3 (compte sur le site d'ITC 2019), 4 (redistribution), 6 (limites et ≈ 100 h de calcul), 7 (machine), 10 (instances du supérieur privé publiées), 11 (licence du kit du benchmark, le dépôt étant « tous droits réservés »).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 18 | voir le plan, § 3 | — | ouvertes |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-16a → **plan écrit, en attente du visa** ; MOT-16b → à faire, attend la note sur 10 de MOT-14.
- Chantier : aucun ouvert pour MOT-15, MOT-16, VIT-28.

## Reste à faire, dans l'ordre

1. Le chef pousse `1cb31fc2` et ce commit de fiche.
2. Visa du chef sur le plan et réponses aux questions (coordinateur pour 1, 5, 8, 13 à 17).
3. Étape 1 : manifeste, téléchargement tracé, meilleures solutions d'ITC 2019 lues dans un navigateur, KHE et `validator.cc` compilés et essayés à la main.
4. Étapes 2 à 4 (ITC 2007, XHSTT, ITC 2019) après l'intégration du noyau (E2) ; étapes 5 et 6 après la note sur 10.
5. Côté coordinateur, pas chez moi : inscrire la règle du 15 h 10 dans `decisions.md` ; fiche de mission de MOB-11 ; relire les commits d'Alexis du 5 déc. (#229, #230, #265).

## Prompt de reprise

```text
Tu es Claude n° 2 sur Planner (second abonnement, dans l'éditeur Cursor). Mission : MOT-16a, benchmark
public du solveur. Tu n'es pas le coordinateur (session plan-b-projet-pacte-38) : tu ne répartis du travail
que si le chef te le demande, et tu préviens alors le coordinateur dans ..\boites\claude-2\sortie\.

Dossier : ..\travaux-planner\mot-16-benchmark-public, branche etude/mot-16-benchmark-public.
1. Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, puis docs/sessions/2026-12-05-etude-mot-16-benchmark-public.md
   et le plan docs/conception/moteur-planification/mot-16-benchmark-public.md (640f68c9, sources 1cb31fc2).
2. Lis ta boîte ..\boites\claude-2\ (messages du coordinateur postérieurs au 5 déc. 15 h 14) et les dernières
   lignes de docs/plan/decisions.md sur origin/doc/etude-planificateurs ou sur main (git fetch d'abord).
3. Si la ligne « Validé » du plan est vide : ne code rien, réponds seulement aux remarques et aux questions
   (rends les réponses visibles dans le § 3 du plan, commit à part).
   Si le plan est visé : commence l'étape 1 sur une branche de code partie de la branche du banc la plus récente
   (question 15) ; aucune instance publique, brute ou convertie, n'entre dans le dépôt ; les meilleures connues se
   relisent à la source (OptHub pour ITC 2007 : comp05 283, comp12 289, plus basses que cbctt.py).
4. Règle du chef du 5 déc., 15 h 10 : Whissy et Alexis valident leur propre travail sur leur branche ; le chef
   et le coordinateur contrôlent main. Leurs consignes du 5 déc. sont dans ..\boites\whissy\entree\ et
   ..\boites\alexis\entree\.
Aucune mesure sur le serveur ; commits locaux seulement, jamais de push ; suivi.md non modifié ;
fiche de session en fin de session (skill fin-de-session).
```
