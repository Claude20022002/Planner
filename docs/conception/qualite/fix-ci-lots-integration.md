# Correctif : la CI s'arrête au premier lot d'intégration en échec · plan court

| | |
|---|---|
| Module | QUA · correctif de la CI, sans chantier |
| Branche | `chore/qua-ci-lots-integration`, depuis `origin/main` (`cd2acd4fb`) |
| Rédigé par | Claude Code (Opus 5.6), le 27 décembre 2026 |
| **Validé** | **par la coordination le 27 décembre 2026** (demande de la coordination de VS Code, 0 h 11) ; un seul fichier de CI change |

## 1. La cause

L'étape « Tests d'intégration » de `.github/workflows/ci-cd.yml` lance trois lots l'un après l'autre. GitHub exécute ce script avec `bash -e` : au premier lot en échec, les suivants ne tournent pas. Un échec du lot 3 n'apparaît donc qu'après la correction du lot 1 ou 2, et chaque découverte coûte un passage complet de CI. C'est arrivé sur les PR #709 et #711.

## 2. Ce qui change

Les trois lots tournent toujours. L'étape retient les lots en échec, les nomme à la fin, et sort en erreur s'il y en a au moins un. Chaque lot prépare déjà sa propre base (`preparerBaseTest.js`) : un lot en échec ne fausse pas le suivant.

Ce qui ne change pas : le nom du contrôle exigé (« Test Backend »), le nombre de lots, la durée quand tout est vert, et l'étape du banc SQL, qui ne tourne pas après un échec.

## 3. Vérification

1. Le script est extrait du fichier de CI et lancé avec `bash -e` et une fausse commande `npm` : tout vert, lot 1 rouge, lot 3 rouge, trois lots rouges. Attendu : trois lancements à chaque fois, code 0 dans le premier cas, code 1 dans les autres.
2. La CI de la PR est verte, avec les trois lots dans le journal.
