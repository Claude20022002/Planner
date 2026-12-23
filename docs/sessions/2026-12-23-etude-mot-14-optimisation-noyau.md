# Session du 2026-12-23 · MOT-14 · `etude/mot-14-optimisation-noyau`

| | |
|---|---|
| Fait par | session Claude Code (Claude Opus 5.5) |
| Chantier | MOT (MOT-14, hors chantier) |
| Dossier de travail | `..\travaux-planner\mot-14-optimisation` |
| Dernier commit | `c291b6ca` (étude), puis cette fiche |

## Objectif de la session

Répondre au chef : que peut-on encore optimiser dans le noyau du solveur, en production depuis le 21 déc., et que rapporterait chaque optimisation ? Livrable : une étude sur le modèle de conception, sans code.

## Plan

[mot-14-optimisation-noyau.md](../conception/moteur-planification/mot-14-optimisation-noyau.md) : **au visa du chef**.

## Fait

- `c291b6ca` : l'étude. Elle classe 15 pistes par gain sur coût, détaille les trois premières en plan de code (P2 index des séances par position, P1 portefeuille de graines en parallèle, P3 LNS par fenêtres F2 et F4), écrit leurs protocoles dans le cadre d'E6 et pose 16 questions au chef.
- Lecture : le code du noyau et de `moteur/`, le module MOT, les décisions MOT-14 du 3 au 22 déc., le banc (`etude/mot-14-cas-reel`, `f2f4f741` : `bench/tasks/STATUS.md`, `E6-PROTOCOLE.md`), `docs/REFERENCE_SOLVERS_STUDY.md`, et `PLAN-LNS.md`, R3, R5, R6 et R10b (`etude/mot-14-recherche`).
- **Analyse sans calcul** des 780 passages résolus du noyau d'E6b et d'E6c (`travaux-planner\resultats-bench\`, cas synthétiques et ITC-2007) : meilleur à 37 à 57 s en médiane, 45 à 88 % des calculs jusqu'à 60 s ; $C(30)/C(60)$ médiane 1,00, 3ᵉ quartile 1,03 à 1,08 ; un arrêt à 10 s sans progrès coûterait +21 à +42 % au 90ᵉ centile. Le script d'analyse est resté dans le dossier temporaire de la session : sa méthode est décrite au § 2.3 de l'étude.

## Vérifié

- `node scripts/verifier-sensible.mjs` : aucun secret ni donnée réelle (fichier du commit et arbre entier).
- **Aucune mesure locale** : au moment de la vérification, le processeur du poste était à 100 %, avec Codex et un processus Java actifs. Rien n'a été lancé sur le serveur.
- Aucune donnée d'école lue ni copiée (`donnees-terrain` non ouvert).

## Questions

Les 16 questions sont au § 3 de l'étude, chacune avec sa proposition. Les plus urgentes : 1 (ordre M0, P2, P1, P3), 2 (lancer M0 sur le serveur), 3 (mesurer aux limites de production, 1,5 CPU et 640 Mio), 4 (second fil pour P1), 7 (sceller les graines 501 à 503).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 16 | voir l'étude, § 3 | — | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOT-14, étude d'optimisation du noyau → **plan au visa du chef**.
- Chantier MOT : sans changement ; aucune fonction ouverte par cette session.

## Reste à faire, dans l'ordre

1. Visa du chef sur l'étude et réponses aux questions du § 3.
2. M0 sur le serveur (le coordinateur ou le chef le lance) : profil JFR sans calendrier, dispersion sur 5 graines, effet du sondage, coût du vérificateur à 15, 30 et 60 s.
3. P2 sur `refactor/mot-14-index-positions`, puis P1, puis P3, chacune avec sa fiche courte et sa mesure.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-optimisation" push -u origin etude/mot-14-optimisation-noyau
gh pr create --base main --head etude/mot-14-optimisation-noyau --title "MOT-14 : étude d'optimisation du noyau (au visa)" --fill --draft
```

## Prompt de reprise

```text
Tu reprends MOT-14, étude d'optimisation du noyau du solveur (module MOT), sur la branche
etude/mot-14-optimisation-noyau, dans le dossier ..\travaux-planner\mot-14-optimisation.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
l'étude docs/conception/moteur-planification/mot-14-optimisation-noyau.md
et cette fiche (docs/sessions/2026-12-23-etude-mot-14-optimisation-noyau.md).
Le banc n'est pas sur main : il est sur etude/mot-14-cas-reel (f2f4f741), et PLAN-LNS.md
sur etude/mot-14-recherche.
Fait : étude commitée (c291b6ca). 15 pistes classées, trois plans de code (P2 index par position,
P1 portefeuille de graines, P3 LNS F2 et F4), protocoles dans le cadre d'E6, 16 questions au chef.
Les trajectoires d'E6b et d'E6c montrent que le noyau n'a pas convergé à 60 s, mais que le débit
brut rapporte peu de qualité. Aucune mesure locale (poste chargé), rien lancé sur le serveur.
Reste : visa du chef et réponses aux questions du § 3 ; puis M0 sur le serveur (lancé par le
coordinateur ou le chef) ; puis P2, P1 et P3, une branche chacune, sans code avant le visa.
Questions en attente : 1 à 16 du § 3 de l'étude.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; aucune mesure
pendant que d'autres agents tournent sur le poste ; rien sur le serveur ; aucune donnée d'école
dans le dépôt ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
