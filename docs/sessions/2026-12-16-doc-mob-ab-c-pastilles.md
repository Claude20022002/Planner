# Session du 2026-12-16 · MOB · `doc/mob-ab-c-pastilles`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB · version C, hors chantier |
| Dossier de travail | `..\travaux-planner\mob-ab-c-pastilles` |
| Dernier commit | `1d9c12b1` |

## Objectif de la session

Écrire le plan seul des nombres de notifications non lues dans l'application (version C) : icône, tuiles, marquage à l'ouverture d'un module. Pas de code.

## Plan

[docs/conception/application/mob-ab-c-pastilles-notifications.md](../conception/application/mob-ab-c-pastilles-notifications.md) — en attente du visa du chef.

## Fait

- `1d9c12b1` — plan des pastilles : icône (champ `badge` d'Expo), tuiles de la feuille Applications, route qui marque les identifiants du compte. Aucune ligne de co-auteur.

## Vérifié

Pas de code, donc pas de test de comportement. `node scripts/verifier-neutre.mjs` : succès (aucun nom d'école en dur, 7 exceptions déjà justifiées). Rien pour la CI.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Où poser le nombre de Planning, des annonces et des activités, qui n'ont pas de tuile ? | Proposition : onglet Planning ; annonces dans la cloche seule ; activités sans pastille, marquées à l'ouverture de la partie ou des résultats. | attend le chef |
| 2 | La cloche reste-t-elle à « 99+ » ? | Proposition : oui. Les pastilles nouvelles sont à « 9+ ». Le lecteur d'écran dit le nombre entier. | attend le chef |
| 3 | Hors réseau, ouvrir un module marque-t-il les alertes ? | Proposition : non, comme le fil aujourd'hui. | attend le chef |
| 4 | Faut-il un envoi silencieux si la lecture a eu lieu sur le site ? | Proposition : non. L'ouverture de l'application recale. | attend le chef |
| 5 | Plafond d'identifiants de `PATCH /notifications/lire` ? | Proposition : 100, au-delà 400. | attend le chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : plan des pastilles de notifications non lues → rédigé, en attente du visa du chef (`1d9c12b1`). Pas de numéro de fonction posé.
- `suivi.md` et `docs/plan/modules/MOB-application.md` ne sont pas modifiés.
- Chantier MOB : la version C continue. Ce plan n'ouvre pas de chantier.

## Reste à faire, dans l'ordre

1. Le chef vise le plan et répond aux cinq questions. La question 1 bloque l'application ; le serveur (champ `badge`, route) n'en dépend pas.
2. Branche serveur depuis `main` : `badge`, `PATCH /notifications/lire`, tests, `docs/envois-sortants.md`.
3. Branche application depuis `feat/mob-ab-c`, autre dossier : pastilles, recalage de l'icône, marquage à l'ouverture du module, tests.
4. Recette sur téléphone : icône iOS application fermée, tuile qui baisse, lanceur Android décrit tel quel.

## Écarts

- La cloche d'aujourd'hui compte les non lues dans l'historique plafonné à 200. Le plan la cale, avec les tuiles et l'icône, sur `GET /non-lues`, qui les renvoie toutes.
- Les tuiles n'existent que dans la feuille Applications. Aujourd'hui n'a que la cloche. Le plan pose les nombres sur cette feuille, pas sur une grille nouvelle.
- L'application n'a pas l'arabe. Les phrases lues restent en français et en anglais ; la pastille est ancrée au côté fin.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c-pastilles" push -u origin doc/mob-ab-c-pastilles
gh pr create --base main --head doc/mob-ab-c-pastilles --title "MOB : plan des pastilles de notifications non lues" --fill
```

## Prompt de reprise

```text
Tu reprends le plan des pastilles de notifications non lues (version C) du chantier MOB,
sur la branche doc/mob-ab-c-pastilles, dans le dossier ..\travaux-planner\mob-ab-c-pastilles.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-ab-c-pastilles-notifications.md
et cette fiche (docs/sessions/2026-12-16-doc-mob-ab-c-pastilles.md).
Fait : plan seul commité (1d9c12b1), pas de code. Le serveur se lit sur main,
l'application sur feat/mob-ab-c (dossier ..\travaux-planner\mob-ab-c-resultats\mobile), sans y écrire.
Reste : visa du chef, puis branche serveur depuis main et branche application depuis feat/mob-ab-c.
Questions en attente : les cinq du plan, la 1 bloque l'application.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
