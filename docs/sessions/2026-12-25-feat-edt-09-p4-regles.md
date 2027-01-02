# Session du 2026-12-25 · EDT-09 P4 · `feat/edt-09-p4-regles`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EDT, bloc C |
| Dossier de travail | `..\travaux-planner\edt-09-p4-regles` |
| Dernier commit | `a779ef43` |

## Objectif de la session

Écrire le plan de travail court du lot P4 « Règles et ajouts », le commiter, et le déposer pour le visa du coordinateur de VS Code. Aucun code avant les visas.

## Plan

[docs/conception/emploi-du-temps/edt-09-p4-plan-travail.md](../conception/emploi-du-temps/edt-09-p4-plan-travail.md), à viser. Il exécute l'avenant 1 (§ 4.5.5, § 4.6), l'avenant 2 (§ 8.5, § 12, visé par le chef le 25 déc. à 11 h 51) et les six modèles de MOT-13c.

## Fait

- `446bb0eb` : plan de travail P4 (deux PR, fichiers, questions)
- `daa07330` : fiche de session
- `a779ef43` : sha de la fiche mis à jour

## Vérifié

Aucun test lancé : étape de plan seulement. `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Phrase d'un enseignant hors des six modèles | proposition : disponibilité, pas une contrainte | au chef, par le coordinateur |
| 2 | « Une règle s'enregistre aussitôt » | proposition : version appliquée après vérification | au chef |
| 3 | Dates dans la phrase lue | proposition : date d'effet de la période, pas de date de fin | au chef |
| 4 | Qui enregistre une règle depuis le studio | proposition : `moteur.appliquer` | au chef |
| 5 | c1, c2 et E7 absents | proposition : PR (a) dès le visa ; PR (b) partielle | au coordinateur, ou au chef |
| 6 | Cartes des ajouts et `lots.js` | proposition : P4 prépare, la piste S étend | au coordinateur |
| 7 | Composant de configuration ou dossier `regles/` | proposition : dossier `regles/`, imports seulement | au coordinateur |
| 8 | Dictionnaires du lot | proposition : `i18n/studio-planification/regles.*` | au coordinateur |
| 9 | Langues de la lecture | proposition : fr, en, ar dès (a) | au coordinateur |
| 10 | Bouton assistant | proposition : absent sans IA | au chef |
| 11 | Phrase incomplète | proposition : pas d'échec pendant la frappe | au coordinateur |
| 12 | Une branche, deux PR | proposition : oui | au coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EDT-09 P4 → en cours, plan à viser, branche `feat/edt-09-p4-regles`
- Bloc C : studio en lots ; P4 attend le visa

## Reste à faire, dans l'ordre

1. Visa du plan (coordinateur ; questions de produit au chef).
2. PR (a) : lecture locale et tests, après le visa. Aucun code avant.
3. PR (b) : onglet, selon la réponse à la question 5.
4. T6 puis T7 : plan au chef (migration 0133) ; l'équipe 6 relit d'abord les routes des disponibilités.

## Commandes pour le chef de projet

Le plan n'est pas à pousser tant qu'il n'est pas visé. Ensuite :

```powershell
git -C "..\travaux-planner\edt-09-p4-regles" push -u origin feat/edt-09-p4-regles
gh pr create --base main --head feat/edt-09-p4-regles --title "EDT-09 P4 : plan de travail des règles et ajouts" --fill
```

## Prompt de reprise

```text
Tu reprends EDT-09 lot P4 (règles et ajouts) du bloc C, sur la branche feat/edt-09-p4-regles,
dans le dossier ..\travaux-planner\edt-09-p4-regles.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
l'avenant 1 (docs/conception/emploi-du-temps/edt-09-avenant-nos.md, § 4.5.5 et § 4.6),
l'avenant 2 (branche etude/edt-09-avenant-videos, edt-09-avenant-videos.md, § 8.5 et § 12, visé le 25 déc.),
le plan MOT-13c (six modèles), le plan de travail docs/conception/emploi-du-temps/edt-09-p4-plan-travail.md
et cette fiche (docs/sessions/2026-12-25-feat-edt-09-p4-regles.md).
Fait : plan de travail commité, à viser. Aucun code.
Reste : visa ; puis PR (a) lecture locale dans shared/planning/lecture-regles/ ; puis PR (b) dans
frontend/src/components/studio-planification/regles/. Pas de fichiers communs de la piste S.
Ensuite T6 et T7 : migration 0133, visa du chef ; l'équipe 6 relit d'abord les routes des disponibilités.
Questions en attente : les 12 du § 7 du plan de travail.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ;
commits locaux, pas de co-auteur ; verrou de tests, --maxWorkers=2.
```
