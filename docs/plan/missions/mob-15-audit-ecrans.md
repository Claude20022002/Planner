# Mission MOB-15 : audit de design des écrans de l'application mobile (version C)

| | |
|---|---|
| Qui | une **session Claude neuve** (audit et propositions) ; **l'agent de Cursor** applique ensuite |
| Fonction | MOB-15, audit UI/UX et textes de la version C de l'application mobile |
| Branche | `etude/mob-15-audit-ecrans`, depuis `origin/main` à jour |
| Dossier | `..\travaux-planner\mob-15-audit-ecrans` |
| Taille | M ; **aucun code** dans cette mission |
| Plan | court, au visa du coordinateur, avant l'audit |
| Décision | chef, 11 déc. (voir `docs/plan/decisions.md`) |

## Ce que le chef demande

Repasser tous les écrans de l'application mobile en designer et expert UI/UX, avec les skills dont le projet dispose, pour voir ce qui peut s'améliorer. Puis repasser tous les textes avec **unslop**. On part de la **version C** (`feat/mob-ab-c`, agent de Cursor, #457), la plus complète. Les leçons valables pour toutes les versions (textes, couleurs, états vides, erreurs, chargement) sont écrites une fois, pour que les versions A et B les reprennent.

## Les outils

Dans cet ordre de priorité :

1. **Les règles de Planner priment** : `docs/plan/regles-interface.md` (RI-01 à RI-59), la charte `shared/charte/jetons.json`, `docs/plan/design-brief.md` (QUA-16), les décisions du chef. Là où un skill les contredit, c'est la règle de Planner qui vaut.
2. **`conception-mobile`** (`.claude/skills/conception-mobile/`) : la méthode du projet pour un écran mobile.
3. **`expo-design-system`** (`.claude/skills/expo-design-system/`, avec `references/audit.md` et `references/native-slop.md`) : l'audit du côté du code natif.
4. **`impeccable`** (`~/.agents/skills/impeccable/`, sous-commandes `audit` et `critique`) : la critique visuelle et UX.
5. **`unslop`** (`~/.agents/skills/unslop/`) : chaque texte affiché, en français et en anglais. Le test `mobile/__tests__/textes-unslop.test.js` de la version C donne déjà deux règles (pas de tiret cadratin ni demi-cadratin, pas de « Impossible de »).
6. **Les références du chef** : `..\travaux-planner\references-design\` (hors du dépôt), une image et une note par écran. **On reprend une idée, jamais un écran** (règle du 6 déc.) : aucune image de ce dossier n'entre dans le dépôt, et le rapport décrit l'idée avec des mots.

## Ce que la session produit (fichiers qu'elle peut écrire)

- `docs/conception/application/mob-15-audit-ecrans.md` : le plan court (liste des écrans, méthode, ordre), puis, après visa, l'audit :
  - pour **chaque écran** de la version C : ce qui va, ce qui gêne (avec la règle ou le skill qui le dit), la proposition (avant / après décrit en mots, ou en schéma texte), la gravité (bloquant, important, finition), et l'effort (S, M) ;
  - les **textes** : chaque chaîne à changer, ancienne et nouvelle, en FR et en EN (tableau) ;
  - les **leçons communes** aux trois versions ;
  - les **lots** proposés à l'agent de Cursor, chacun avec ses fichiers, dans l'ordre ;
  - les **questions au chef**, numérotées, chacune avec sa proposition.
- `docs/conception/application/captures-mob-15/` : captures **fictives** de la version C prises sur l'émulateur ou dans Expo, si le poste le permet (WebP, poids raisonnable, aucune donnée réelle).
- `docs/sessions/2026-12-…-etude-mob-15-audit-ecrans.md` : la fiche de session.

Elle ne modifie **aucun** fichier de `mobile/`, ni `docs/plan/suivi.md`.

## Terminé quand

1. Chaque écran de la version C (onglets, Études, absences et dépôt, documents, Bibliothèque, stage, compte, connexion et installation, alertes) a sa fiche dans l'audit.
2. Chaque texte affiché de la version C est passé par unslop ; le tableau des changements est complet.
3. Les lots pour Cursor sont prêts à viser ; les questions au chef sont écrites.
4. `node scripts/verifier-neutre.mjs` et `node scripts/verifier-ton.mjs` passent ; aucune donnée réelle, aucune image de référence dans le dépôt.

## Ensuite

Le chef choisit dans l'audit. Le coordinateur écrit les consignes des lots ; l'agent de Cursor les applique dans la version C, après M5, le rapprochement avec #488 et les liens de l'école.
