# Session du 2026-12-28 · QUA-19 · `doc/qua-19-audit-28-dec`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), session « Audit de sécurité » |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-19-audit-28-dec` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Continuer l'audit QUA-19 sur ce qui est entré dans `main` depuis le 24 décembre au soir et sur les PR ouvertes. Lecture seulement : aucune correction, aucun code.

## Plan

Les sept parties de la consigne du chef : entrées du serveur, dépôts de fichiers, portée, règles de temps, téléphone, données personnelles, migrations, contenu du dépôt public.

## Fait

- Toutes les parties sont lues, `main` jusqu'à `d1948ba94`, avec #579, #707, #709, #711 et #734 à leur tête du jour.
- Les relevés et le bilan sont **hors du dépôt**, dans la boîte de sécurité du dossier de travail. Cette fiche ne contient aucun résultat : le dépôt est public.
- Un contrôle commun des entrées du serveur est proposé. Il demande un plan de conception validé par le chef.

## Vérifié

- Quelques essais ciblés en local, sous le verrou de tests, rendu ensuite. Aucun essai contre la production ni contre les essais en cours.
- Aucun programme laissé en marche.

## Questions

Elles sont dans le bilan, avec une proposition pour chacune. La coordination les présente au chef en une fois.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-19 → audit du 28 décembre fini, corrections à attribuer
- Chantier QUA : inchangé

## Reste à faire, dans l'ordre

1. Relire les correctifs en cours à leur SHA final, avant tout envoi.
2. Relire #579 après sa remise à jour sur `main`.
3. Lire le plan de MOB-26 avant sa validation.

## Commandes pour le chef de projet

Rien à pousser d'urgence : la fiche peut partir avec le prochain lot de documentation.

```powershell
git -C "..\travaux-planner\qua-19-audit-28-dec" push -u origin doc/qua-19-audit-28-dec
```

## Prompt de reprise

```text
Tu es la session « Audit de sécurité » de Planner. Tu lis et tu écris des relevés :
tu ne corriges rien, tu ne pousses rien, tu ne fusionnes rien.
Lis d'abord AGENTS.md, puis en entier ..\travaux-planner\hors-depot\reprises-2026-12-28\6-audit-securite.md
et regles-communes.md du même dossier, puis le bilan de l'audit du 28 décembre dans la boîte de sécurité
(..\travaux-planner\boites\securite\) et la fiche docs/sessions/2026-12-28-doc-qua-19-audit-28-dec.md.
Fait : les sept parties de l'audit et le bilan.
Reste : relire chaque correctif au SHA que la coordination envoie, avant tout envoi ; relire #579 après sa
remise à jour ; lire le plan de MOB-26.
Prochain numéro de constat : à lire dans le bilan.
Règles : un constat ne s'écrit que dans la boîte de sécurité, jamais dans une PR, un commit, une fiche ou un
message ; lecture du code seulement ; un test se demande à la coordination, sous le verrou ; jamais de git push.
```
