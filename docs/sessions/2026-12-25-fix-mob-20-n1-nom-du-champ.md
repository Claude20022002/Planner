# Session du 2026-12-25 · MOB-20 N1 · `fix/mob-20-n1-nom-du-champ`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session MOB-20 (recette d'accessibilité), dans Cursor |
| Chantier | MOB (bloc D, MOB-13) |
| Dossier de travail | `..\travaux-planner\mob-20-n1-nom-du-champ` |
| Dernier commit | celui de cette fiche ; avant elle `6c972b20` |

## Objectif de la session

Écrire et faire viser le plan court du correctif de **N1**. N1 est un défaut majeur, confirmé sur l'émulateur pendant la recette MOB-20 : TalkBack n'annonce pas le nom d'un champ qui a un texte indicatif. **Aucun code** dans cette session (consigne du chef).

## Plan

[mob-20-n1-nom-du-champ.md](../conception/mobile/mob-20-n1-nom-du-champ.md), **visé par la coordination de Cursor le 25 déc. vers 13 h 10**.

## Fait

- `3c926137` : plan court.
- `6c972b20` : ligne de visa.

## Conditions du visa (coordination, 25 déc., 13 h 10)

1. En plus du nouveau test et de la suite complète du mobile (`--runInBand`, sous le verrou de tests), lancer les **sept suites de règles d'interface de la CI** : `couleurs-etat`, `appuiPlacement`, `quand`, `echelle`, `textes-unslop`, `textes-humains`, `proprietes-logiques`.
2. Ne toucher **aucun autre fichier** que les quatre du § 5 du plan : le plan, `mobile/src/auth/Formulaire.jsx`, `mobile/__tests__/champ-nom-annonce.test.js` et cette fiche.
3. La vérification sur l'émulateur **ne bloque pas la fusion**. Elle se fait à la reprise de la recette MOB-20, ligne N1 de la grille, avec une APK qui contient le correctif.

## Vérifié

- `Formulaire.jsx` est identique entre `73aa3286` (APK de la recette) et `origin/main` `f969fc74`.
- Six écrans emploient `Champ` ou `ChampMotDePasse` ; seul `installation.jsx:125` passe un `placeholder`.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **correctif N1 de MOB-20 → plan visé ; code à faire** sur `fix/mob-20-n1-nom-du-champ`, non poussée.

## Reste à faire

1. Écrire d'abord le test de régression, et le voir échouer.
2. Coder le correctif dans `Formulaire.jsx` (§ 2 du plan).
3. Avec le verrou de tests : le test, la suite complète du mobile et les sept suites de règles d'interface ; puis `node scripts/verifier-neutre.mjs`.
4. Compléter cette fiche (fait, vérifié, commandes), commiter, prévenir la coordination.

## Commandes pour le chef de projet

À lancer quand le code est fait et relu, pas avant :

```powershell
git -C "..\travaux-planner\mob-20-n1-nom-du-champ" push -u origin fix/mob-20-n1-nom-du-champ
gh pr create --base main --head fix/mob-20-n1-nom-du-champ --title "MOB-20 N1 : TalkBack annonce le nom des champs de saisie" --fill
```

## Prompt de reprise

```text
Tu reprends le correctif N1 de MOB-20 (module MOB), branche fix/mob-20-n1-nom-du-champ,
dossier ..\travaux-planner\mob-20-n1-nom-du-champ. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis docs/sessions/2026-12-25-fix-mob-20-n1-nom-du-champ.md et le plan visé
docs/conception/mobile/mob-20-n1-nom-du-champ.md (visa de la coordination, 25 déc., 13 h 10).
Écris d'abord le test de régression mobile/__tests__/champ-nom-annonce.test.js et vois-le échouer,
puis corrige mobile/src/auth/Formulaire.jsx (nativeID sur Libelle, accessibilityLabelledBy sur le TextInput,
accessibilityLabel gardé). Ne touche aucun autre fichier que les quatre du § 5.
Avec le verrou de tests (..\travaux-planner\verrou-tests.txt) : le test, la suite mobile complète (--runInBand),
les sept suites de règles d'interface (couleurs-etat, appuiPlacement, quand, echelle, textes-unslop,
textes-humains, proprietes-logiques), puis node scripts/verifier-neutre.mjs.
Commite, complète la fiche, préviens « Coordination Cursor pour Planner ». Jamais de git push ; suivi.md non modifié.
```
