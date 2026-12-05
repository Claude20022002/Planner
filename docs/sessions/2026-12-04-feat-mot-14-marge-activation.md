# Session du 2026-12-04 · MOT-14 · `feat/mot-14-marge-activation`

| | |
|---|---|
| Fait par | Agent de Cursor (Grok 4.7) |
| Chantier | MOT, programme MOT-14, étape 5 (plan seulement) |
| Dossier de travail | `..\travaux-planner\mot-14-marge-activation` |
| Base | `4c39985d` |
| Dernier commit | `f3ace735` |

## Objectif de la session

Écrire le plan d'activation, des valeurs et des écrans. Aucun code. Mission `marge-etape-5-plan`.

## Plan

[mot-14-marge-activation.md](../conception/moteur-planification/mot-14-marge-activation.md), en attente du chef. Le plan parent visé reste [mot-14-marge-deploiement.md](../conception/moteur-planification/mot-14-marge-deploiement.md).

## Fait

- `f3ace735` : le plan (149 lignes). Douze questions, chacune avec une proposition. Aucun fichier de code.

## Vérifié

Aucun test lancé : la mission interdit le code. Le plan fait 149 lignes, sous le plafond de 300.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Où vit l'activation ? | `SAL.CAPACITE.MARGE_ACTIVE`, booléen daté, établissement | ouverte |
| 2 | Phrase de confirmation ? | Phrase proposée au § 3 du plan | ouverte |
| 3 | Trace qui et quand ? | La version appliquée, pas le journal de sécurité | ouverte |
| 4 | Quand redemander la case ? | Seulement au passage à actif | ouverte |
| 5 | Défauts sur les huit types ? | Cours et TD 10 % et 5 ; amphi 10 % et places vides ; quatre labos et réunion à 0 ; pas de type Atelier | ouverte |
| 6 | Bornes ? | Pourcentage 0 à 100 ; places ≥ 0 ; plafond ≥ 1 ou vide | ouverte |
| 7 | Forcer au-delà du plafond ? | Non. Le forçage reste entre la marge et le plafond, et sans plafond | ouverte |
| 8 | Réservations et examens ? | Hors de cette étape | ouverte |
| 9 | Migration ? | Aucune | ouverte |
| 10 | Colonne absente à l'import ? | On ne touche pas la valeur en base | ouverte |
| 11 | Aides des deux champs ? | Phrases proposées au § 3 | ouverte |
| 12 | Avertissement à la saisie ? | La phrase du serveur, pas seulement le compte | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` : MOT-14 → étape 5, plan rédigé sur `feat/mot-14-marge-activation` (`f3ace735`), en attente du visa. Aucun code.
- `docs/plan/suivi.md` n'est pas modifié.

## Reste à faire, dans l'ordre

1. Le coordinateur relit le plan.
2. Le chef répond aux douze questions et vise.
3. Après le visa seulement : catalogue, lecteur, forçage, écrans, tests. Les parcours Playwright restent au coordinateur.

## Commandes pour le chef de projet

Après la relecture, depuis le dossier de travail :

```powershell
git push -u origin feat/mot-14-marge-activation
gh pr create --base main --head feat/mot-14-marge-activation --title "MOT-14 : plan d'activation de la marge" --fill
```

## Prompt de reprise

```text
Tu reprends MOT-14, étape 5 (plan d'activation, aucun code tant que le chef n'a pas visé),
branche feat/mot-14-marge-activation, dossier ..\travaux-planner\mot-14-marge-activation,
base 4c39985d.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/moteur-planification/mot-14-marge-deploiement.md,
docs/conception/moteur-planification/mot-14-marge-activation.md
et cette fiche (docs/sessions/2026-12-04-feat-mot-14-marge-activation.md).
Fait : f3ace735, le plan, douze questions ouvertes.
Reste : visa du chef, puis le code dans l'ordre du § 9 du plan.
Questions en attente : 1 à 12 de cette fiche.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
