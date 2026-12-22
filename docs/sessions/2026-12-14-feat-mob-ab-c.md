# Session du 2026-12-14 · MOB-12 / MOB-13 (bloc D), avenant 6 · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | session Claude |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | voir `git log -1` (fiche) ; code : `a42e0911` |

## Objectif de la session

Écrire et faire viser l'avenant 6, puis coder ses lots :
- 13h, logos des tuiles ;
- 13i, pièces jointes sur données mobiles, reprise par plage, copie isolée et purgée ;
- 13j, signature des annonces ;
- 13k, affiche des annonces ;
- 13l, purge de `cache/bibliotheque`.

## Plan

[mob-ab-c-avenant-6.md](../conception/application/mob-ab-c-avenant-6.md). Le coordinateur l'a visé le 14 déc. à 1 h 45. Les questions 2, 6 et 10 ont été tranchées par le chef, les autres par le coordinateur.

Écarts acceptés par le coordinateur :
- les écarts de 13i, au § 3.2 g ;
- l'ordre changé (13l avant 13k), au § 6 ;
- 13k codé sans émulateur, noté au § 3.4.

## Fait

| Commit | Lot | Contenu |
|---|---|---|
| `6370d812` | plan | l'avenant 6, commité seul |
| `3760a3e6` | 13h | les tuiles portent les logos de `shared/icones/modules` (`LocalSvg`, sans dépendance) ; Idées garde son icône Lucide |
| `b7680b03` | 13j | signature en bloc final : nom, puis rôle traduit, lus en une fois ; la tête ne garde que la cible et la date |
| `93c4845b` | 13i | voir le détail sous le tableau |
| `ba819714` | 13l | `cache/bibliotheque` est effacé à la déconnexion, et à la perte de session |
| `a42e0911` | 13k | voir le détail sous le tableau |

Détail de 13i :
- sur données mobiles, rien ne se télécharge sans appui : l'affiche devient une carte « Télécharger (poids) » (`ui/AfficheGardee.jsx`), et la pièce dit son poids ;
- un réglage du Compte, « Toujours télécharger les pièces jointes », lève cette règle ;
- reprise par plage (`Range` et `If-Range`) au point d'entrée `telechargerFichierEvenement`, avec un renouvellement de jeton sur 401 ;
- les copies sont rangées dans `cache/apercu/<école>/<compte>`, et `cache/apercu` est effacé à la déconnexion.

Détail de 13k :
- l'annonce emploie `AfficheGardee` au lieu d'une `Image` à en-têtes, par `obtenirAfficheAnnonce` (`apercu/charge.js`) ;
- touchée, l'affiche ouvre l'aperçu (source `annonce`) ;
- nouveau texte `app.annonces.afficheAide`, en français et en anglais.

Le fichier du module [MOB-application.md](../plan/modules/MOB-application.md) est mis à jour.

## Vérifié

- Suite mobile complète (`jest -w 2`), lancée après avoir vérifié qu'aucune autre suite ne tournait. Elle était verte avant chaque commit :

  | Lot | Fichiers de test | Tests |
  |---|---|---|
  | 13h | 123 | 928 |
  | 13j | 124 | 934 |
  | 13i | 126 | 955 |
  | 13l | 126 | 956 |
  | 13k | 127 | 962 |

- ESLint `src aides-test` : 0 erreur, les 4 avertissements connus de `i18n.js`.
- `node scripts/verifier-neutre.mjs` : propre.
- **Non vérifié** :
  - rien n'a été fait à l'émulateur : le chef a remis le créneau à plus tard, faute de mémoire sur le poste ;
  - le serveur de démo (port 5000) ne répondait plus ; Metro (port 8081) tourne.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 10 | questions de l'avenant 6 | § 5 du plan | tranchées |
| 12 | Constat du `401` de 13k | coordinateur : « même cause que 13g », sans retour à `ba819714` | tranchée |
| 11 | Créneau d'émulateur (serveur de démo relancé, puis `hestim_pixel`, éditeur à fermer si besoin) | le chef : « plus tard » | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-13, avenant 6 → **code fait** (13h à 13l) ; constat à l'émulateur et captures à faire.
- Branche non poussée : 6 commits de l'avenant, puis cette fiche.

## Reste à faire, dans l'ordre

1. Au créneau d'émulateur, avec l'accord du chef et après avoir prévenu le coordinateur, préparer le poste :
   - relancer le serveur de démo depuis `mob-ab-c\backend` ;
   - lancer l'émulateur `hestim_pixel`.
2. 13k : une annonce fictive avec une image jointe, posée par SQL dans `planner_mobabc` (question 9). Vérifier qu'elle s'affiche depuis la copie et qu'elle s'ouvre dans l'aperçu. Le `401` est noté « même cause que 13g » : pas de retour à `ba819714` (coordinateur, 14 déc.).
3. Vérifier 13i à l'émulateur :
   - en Wi-Fi, puis sur données mobiles ;
   - réglage activé ;
   - coupure puis reprise ;
   - la déconnexion vide `cache/apercu` et `cache/bibliotheque`.
4. Captures de 13h à 13l (clair, sombre, 200 %) dans `..\travaux-planner\captures\mob-13-avenant-6\`, hors du dépôt.
5. Relecture du coordinateur, puis push et PR par le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La PR de `feat/mob-ab-c` est à ouvrir ou à mettre à jour après le créneau d'émulateur et la relecture du coordinateur.

## Prompt de reprise

```text
Tu reprends MOB-12 / MOB-13 (bloc D), avenant 6, du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-ab-c-avenant-6.md et cette fiche (docs/sessions/2026-12-14-feat-mob-ab-c.md).
Fait : lots 13h, 13j, 13i, 13l et 13k codés et commités (6370d812 à a42e0911), suite mobile verte (127 suites, 962 tests).
Reste : le créneau d'émulateur, avec l'accord du chef et après avoir prévenu le coordinateur. Il sert à :
- relancer le serveur de démo depuis mob-ab-c\backend, puis lancer hestim_pixel ;
- vérifier l'affiche d'une annonce fictive (posée par SQL dans planner_mobabc) ;
- vérifier 13i (Wi-Fi, données mobiles, réglage, coupure puis reprise, purge à la déconnexion) ;
- faire les captures de 13h à 13l dans ..\travaux-planner\captures\mob-13-avenant-6\.
Questions en attente : la date du créneau (chef).
Règles : pas de code hors du plan validé ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; jest -w 2, et prévenir le coordinateur avant une suite complète ;
une seule suite lourde à la fois ; aucune mention de Claude ou d'IA dans les commits ;
fiche de session à jour en fin de session ; suivi.md et decisions.md non modifiés ; jamais de git push.
```
