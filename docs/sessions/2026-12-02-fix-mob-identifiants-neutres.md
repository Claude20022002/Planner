# Session du 2 décembre 2026 · Identifiants neutres mobile · `fix/mob-identifiants-neutres`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB (hors chantier, correctif) |
| Dossier de travail | `..\travaux-planner\mob-identifiants-neutres` |
| Dernier commit | *(après commit de cette session)* |

## Objectif de la session

En attendant les visas COU-12 / COU-02 : relire le plan Codex des identifiants neutres mobile, le croiser avec `origin/main` (`c545a11e`), l'enrichir (MOB-11, clés locales, Q7–Q8) et le présenter au chef pour visa. Aucun code.

## Plan

[fix-mob-identifiants-neutres.md](../conception/application/fix-mob-identifiants-neutres.md)

## Fait

- Merge de `origin/main` dans la branche (graphify-out ignoré).
- Relevé confirmé : slug, scheme, paquets, eas URL pilote, README, npm, tests `cache.test.js` inchangés depuis le 30 nov.
- Plan enrichi : critère de terminé, hors-périmètre ClassQuiz / IntroLogo, Q7 clés `hestim.*`, Q8 ClassQuiz, lien MOB-11.
- Rapport déposé dans `..\boites\cursor\sortie\`.

## Vérifié

- Lecture de `mobile/app.json`, `eas.json`, `package.json`, `config.js`, `verifier-neutre.mjs`, `git grep hestim` sous `mobile/`.
- Aucun test applicatif (conception seule).

## Questions

Les huit questions du plan, au chef (blocantes : 1–5 et 7).

## État laissé

- Identifiants neutres mobile → **plan relu, au visa du chef** (aucun code).
- Décisions rouvertes (MOB-11 / COU-12 / COU-02) : inchangées ; boîte `entree/` toujours vide.

## Reste à faire, dans l'ordre

1. Visa du chef (réponses 1–8).
2. Commit « Validé » + code dans le périmètre.
3. Contrôles de la § 6 ; chef pour EAS / magasins.
4. Push et PR (chef uniquement).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-identifiants-neutres" push -u origin fix/mob-identifiants-neutres
gh pr create --base main --head fix/mob-identifiants-neutres --title "Identifiants neutres pour l'application mobile (plan)" --fill
```

## Prompt de reprise

```text
Reprends fix/mob-identifiants-neutres dans ..\travaux-planner\mob-identifiants-neutres.
Lis AGENTS.md, docs/plan/suivi.md, la boîte cursor, le plan
docs/conception/application/fix-mob-identifiants-neutres.md
et docs/sessions/2026-12-02-fix-mob-identifiants-neutres.md.
Si le chef a répondu : reporte les réponses, ligne Validé, puis code.
Sinon : attends le visa. Jamais de push. Fiche de session à jour.
```
