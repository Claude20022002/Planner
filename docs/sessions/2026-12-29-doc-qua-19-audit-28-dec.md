# Session du 2026-12-29 · QUA-19 · `doc/qua-19-audit-28-dec`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « Audit de sécurité » |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-19-audit-28-dec` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Relire les correctifs préparés le 28 décembre, à leur SHA final, avant leur envoi. Lecture seulement : aucune correction, aucun code.

## Plan

La consigne du chef : pour chaque lot, vérifier que le correctif répond à la demande, qu'il n'ouvre rien d'autre, qu'il ne gêne pas un usage normal, que les entrées sont contrôlées et que les textes sont neutres.

## Fait

- Lots 1, 2, 3, 4, 5, 6, 15, 16 et identifiant relus, reprises comprises. Chacun a son verdict et son SHA dans la boîte de sécurité, **hors du dépôt**.
- Cette fiche ne contient aucun résultat : le dépôt est public.

## Vérifié

- Une mesure locale, en trois passages courts, avec l'accord de la coordination et sous le verrou de tests, rendu ensuite.
- Aucun test du dépôt joué par cette session : la coordination les joue.
- Aucun programme laissé en marche.

## Questions

Aucune pour le chef.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-19 → relecture des correctifs du 28 décembre finie, envoi et fusion à suivre
- Chantier QUA : inchangé

## Reste à faire, dans l'ordre

1. Relire tout SHA nouveau d'un lot déjà relu : l'écart seulement.
2. Relire les lots 7 et 10 quand la coordination les envoie.
3. Relire #579 après sa remise à jour sur `main`.
4. Lire le plan de MOB-26 corrigé.

## Commandes pour le chef de projet

Rien à pousser d'urgence : la fiche peut partir avec le prochain lot de documentation.

```powershell
git -C "..\travaux-planner\qua-19-audit-28-dec" push -u origin doc/qua-19-audit-28-dec
```

## Prompt de reprise

```text
Tu es la session « Audit de sécurité » de Planner. Tu lis et tu rends des verdicts :
tu ne corriges rien, tu ne pousses rien, tu ne fusionnes rien, tu ne lances pas Docker.
Lis d'abord AGENTS.md, puis en entier ..\travaux-planner\hors-depot\reprises-2026-12-28\13-audit-relecture.md
et regles-communes.md du même dossier, puis les verdicts du 28 et du 29 décembre dans la boîte de sécurité
(..\travaux-planner\boites\securite\) et la fiche docs/sessions/2026-12-29-doc-qua-19-audit-28-dec.md.
Fait : lots 1, 2, 3, 4, 5, 6, 15, 16 et identifiant relus.
Reste : les SHA nouveaux de ces lots (l'écart seulement), les lots 7 et 10, #579 après sa remise à jour,
le plan de MOB-26 corrigé. La coordination envoie chaque SHA.
Prochain numéro de constat : à lire dans le bilan.
Règles : un constat ne s'écrit que dans la boîte de sécurité, jamais dans une PR, un commit, une fiche ou un
message ; lecture du code seulement ; une mesure se demande à la coordination, sous le verrou ; jamais de git push.
```
