# Session du 2026-12-18 · MOB-17 · `doc/mob-17-accueil-illustre`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB · plan d'image, hors tableau de `suivi.md` pour l'instant |
| Dossier de travail | `..\travaux-planner\mob-17-plan` |
| Dernier commit | `e3497f8d` (le plan) ; la fiche est le commit qui suit |

## Objectif de la session

Écrire le plan court de MOB-17 et les maquettes des deux pistes, pour le visa du chef. Pas de code dans `mobile/`.

## Plan

[docs/conception/mobile/mob-17-accueil-illustre.md](../conception/mobile/mob-17-accueil-illustre.md) — à valider. Choix d'image : nuée ou papier peint.

## Fait

- `e3497f8d` : plan court, huit PNG 390 × 844, huit SVG. Message : « plan court des écrans d'accès illustrés, à valider ».

## Vérifié

- En-tête PNG : les huit fichiers sont en 390 × 844 (lu au moment de la capture).
- Poids des SVG : 4 959 octets ; tracés compressés : 814 octets. Borne de la mission : 200 Kio.
- Contraste du texte secondaire sur le pire pixel du papier peint : 4,69:1 en clair (opacité 0,09), 6,59:1 en sombre (opacité 0,12). Les paires de la charte sans motif restent celles du guide (5,49:1 et 8,49:1 pour le texte secondaire).
- `node scripts/verifier-neutre.mjs` : « Aucun nom d'école écrit en dur », code 0.
- Le crochet de commit : « Aucun secret ni donnée réelle (17 fichiers) ».
- Aucun test de l'application : il n'y a pas de code. Jest, ESLint et l'émulateur n'ont pas été lancés.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Piste A ou B, et la même sur les deux écrans ? | A sur les deux, proposée | attend le chef |
| 2 | Les huit objets conviennent-ils ? | oui, tels que les maquettes | attend le chef |
| 3 | Animer ? | non | attend le chef |
| 4 | Masquer la nuée dès l'échelle 1,3 ou sous 360 px ? | oui | attend le chef |
| 5 | VSC-14 de la mission = logo de la connexion, pas l'infirmerie ? | oui | attend le chef |
| 6 | Les écrans de mot de passe restent-ils sans motif ? | oui ; le code et la confirmation d'adresse gardent le motif de leur écran | attend le chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-17 → plan écrit, à valider par le chef, branche `doc/mob-17-accueil-illustre`
- Le fichier du module n'est pas modifié : la fonction n'y a pas encore de ligne, et la mission n'ouvrait pas ce fichier.
- `docs/plan/suivi.md` n'est pas modifié.

## Reste à faire, dans l'ordre

1. Le chef répond aux questions 1 et 2 (les autres ont une proposition, il peut les trancher d'un bloc).
2. Après le visa : branche `feat/mob-17-accueil-illustre` depuis `origin/feat/mob-ab-c` (`c56df10c` au moment de cette fiche), une seule piste, fichiers du § 5 du plan.
3. Relecture du coordinateur, puis le chef pousse la branche de code. Celle-ci, de documentation, peut être poussée dès maintenant.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-17-plan" push -u origin doc/mob-17-accueil-illustre
gh pr create --base main --head doc/mob-17-accueil-illustre --title "MOB-17 : plan des écrans d'accès illustrés" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-17 (écrans d'accès illustrés) du module MOB, sur la branche
doc/mob-17-accueil-illustre, dans le dossier ..\travaux-planner\mob-17-plan.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/mobile/mob-17-accueil-illustre.md
et cette fiche (docs/sessions/2026-12-18-doc-mob-17-accueil-illustre.md).
Fait : plan court et huit maquettes (commit e3497f8d), aucun code dans mobile/.
Les écrans réels sont sur origin/feat/mob-ab-c (lus à c56df10c), pas sur cette branche.
Reste : le visa du chef, puis le code sur une branche feat/ prise de feat/mob-ab-c,
une seule piste, fichiers listés au § 5 du plan.
Questions en attente : les six du plan, surtout la 1 (A ou B) et la 2 (les objets).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
