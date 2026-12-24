# Session du 2026-12-24 · UIX (équipe 7 de la nuit) · `test/uix-03-axe-parcours`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5 ; la fiche d'équipe prévoyait Sonnet 5.5, choix de l'éditeur), équipe 7 Interface de la nuit du 24 déc. |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-03-axe-parcours` ; aussi `..\travaux-planner\uix-14-inventaire` |
| Dernier commit | voir `git log -1` de la branche (commit de cette fiche) |

## Objectif de la session

La liste de l'équipe 7 ([fiche d'équipe](../plan/missions/equipe-nuit-2026-12-24.md), § 7, sur la branche de coordination) :

1. UIX-03 : le plan des pages sans axe-core, au visa du coordinateur, puis les tests ;
2. `fix/uix-arrivee-grille` et `fix/uix-champs-44-tactile` : où ils en sont, et la fin ;
3. la revue d'accessibilité des écrans de la nuit ;
4. UIX-14 et UIX-14a avec l'équipe 5.

## Plan

[Conception d'UIX-03](../conception/interface/uix-03-axe-parcours.md). Elle attend toujours le visa du coordinateur. Aucun code n'a été écrit.

## Fait

**Branche `test/uix-03-axe-parcours`**

- `6a5945d4` : fusion d'`origin/main` (`9a646b43`), sans réécrire l'historique (pas de `--force` au push).
- `c59f9bdf` : § 12 du plan.
  - Relevé refait : les 12 pages de la vague 1 existent, et les 6 parcours nommés n'ont toujours pas axe.
  - 5 parcours appellent axe en plus depuis le 14 déc.
  - Règle de propriété de la nuit : les pages d'emploi du temps (1 à 3) passent en `test.fixme` avec un constat si axe y relève une violation.

**Branche neuve `doc/uix-14-inventaire-roles`** (partie d'`origin/main` `9a646b43`)

- `15111a01` : `docs/conception/interface/uix-14/inventaire-ecrans-roles.md`.
  - Ce que chaque rôle doit voir (plan UIX-14) contre les maquettes de #632 : 6 écarts, de E1 à E6.
  - Les trois points de l'équipe 5 : P1 et P2 sont tranchés par Q8 et Q16 ; P3 devient la question Q-U1.
  - Les exigences d'accessibilité de chaque Vue d'ensemble.
  - Deux questions au chef.
- `e564e4c5` : la mesure axe-core et rtl des maquettes, ajoutée à l'inventaire.

**Hors du dépôt** (boîte `boites\coordinateur\entree\`)

- R0 ;
- la demande de visa d'UIX-03 ;
- la revue d'accessibilité : E3b de A1 à A5, MOB-16 1b de M1 à M3 ;
- le R1 des lignes 2 et 4.

**Avec l'équipe 5** : partage de l'inventaire des écrans par rôle. L'équipe 5 a repris Q-U1 dans son plan en Q11 (`66e73ec1`), et son croisement en § 5 de son inventaire (`fca48133`, `feat/adm-01d-navigation`).

**Ligne 2** : rien à faire. Les deux correctifs sont fusionnés (#566 et #565), et leurs tests de régression sont sur `main` (`arrivee.test.js` ; le test `MuiInputBase` de `themeCharte.test.js`).

## Vérifié

- Contraste des pastilles de verdict d'E3b, calculé avec `construireTheme` de la charte.
  - En sombre, papier `#172338` :
    - `success.dark` : 3,33:1 ;
    - `warning.dark` : 2,48:1 ;
    - `error.main` : 4,47:1.
    - Les trois échouent en AA.
  - En clair : 7,14, 7,59 et 5,50.
  - Les couleurs proposées pour le sombre passent : `success.main` 6,00, `warning.light` 5,13, `error.light` 5,22.
- Maquettes de #632 : axe-core 4.10 (WCAG 2.1 A et AA) par Playwright, sur 13 pages, à 390 et 1 280 px, en `ltr` et en `rtl`.
  - 52 passages : **aucune violation, aucun débordement**.
  - Verrou de tests pris à 1 h 35 et rendu à 1 h 35.
- `verifier-neutre` et `verifier-sensible` passent à chaque commit.
- **Non lancé** :
  - les parcours d'UIX-03 : aucun code avant le visa ;
  - la mesure à 390 px de `/documents` et d'une fiche de projet (reste de `fix/uix-champs-44-tactile`) : il faut une base.

## Écarts avec le plan

Aucun. Le plan d'UIX-03 a reçu un § 12 daté, pour le visa.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Visa du plan d'UIX-03 (`c59f9bdf`), questions 1 à 3 | retenir les propositions du plan | au coordinateur |
| Q-U1 | Où PED et VIE trouvent-ils les appels à corriger ? | une rubrique « Corrections d'appel » dans Vie scolaire, filtrée par la portée du compte ; l'équipe 5 l'a reprise en Q11 de son plan | au chef |
| Q-U2 | Reprendre les maquettes de #632 sur le plan fusionné (E1 à E6) avant la correction du chef ? | oui : l'équipe 7 les reprend, une maquette par commit | au chef, par le coordinateur |
| 2 | Corriger A1 (contraste sombre, E3b) et M1 (bouton imbriqué, MOB-16 1b) avant la remise | oui : les équipes propriétaires corrigent ; l'équipe 7 écrit les tests si on le lui demande | au coordinateur |

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) :
  - UIX-03 : plan à viser (#633, branche à jour de `main`, `c59f9bdf` puis cette fiche) ;
  - correctifs arrivée sur la grille et champs à 44 px : fusionnés (#566, #565) ;
  - UIX-14 : inventaire écrit, branche `doc/uix-14-inventaire-roles`, locale, non poussée ;
  - UIX-14a (#632) : maquettes à reprendre si Q-U2 est acceptée.
- Chantier UIX : reste le code d'UIX-03 (vague 1), puis UIX-14b après le lot d d'ADM-01.

## Reste à faire, dans l'ordre

1. Une fois le plan d'UIX-03 visé : la vague 1, une page par commit, avec le verrou de tests et un parcours à la fois. Les pages d'emploi du temps suivent la règle du § 12.
2. Si Q-U2 est acceptée : reprendre les maquettes de #632 sur le plan (E1 à E6).
3. Sur demande des équipes propriétaires : les tests de régression d'A1 (axe en sombre dans le parcours d'E3) et de M1.
4. La mesure à 390 px de `/documents` et d'une fiche de projet, dès qu'une base est attribuée.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\uix-03-axe-parcours" push origin test/uix-03-axe-parcours
git -C "..\travaux-planner\uix-14-inventaire" push -u origin doc/uix-14-inventaire-roles
gh pr create --base main --head doc/uix-14-inventaire-roles --title "UIX-14 : inventaire des écrans par rôle (plan contre maquettes)" --fill
```

## Prompt de reprise

```text
Tu reprends le travail de l'équipe 7 (Interface) de Planner, après la nuit du 24 déc. 2026.
Dossiers : ..\travaux-planner\uix-03-axe-parcours (branche test/uix-03-axe-parcours, PR #633)
et ..\travaux-planner\uix-14-inventaire (branche doc/uix-14-inventaire-roles).
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/plan/modules/UIX-interface.md,
docs/conception/interface/uix-03-axe-parcours.md (§ 12 compris), docs/conception/interface/uix-14/inventaire-ecrans-roles.md
et cette fiche (docs/sessions/2026-12-24-test-uix-03-axe-parcours.md).
Fait :
- le plan d'UIX-03 est à jour de main et attend le visa du coordinateur ;
- les correctifs arrivée sur la grille et champs à 44 px sont fusionnés (#566, #565) ;
- l'inventaire UIX-14 (6 écarts entre les maquettes de #632 et le plan) est commité ;
- la revue d'accessibilité d'E3b et de MOB-16 1b est envoyée au coordinateur ;
- les maquettes de #632 passent axe et rtl (52 passages, 0 violation).
Reste :
- la vague 1 d'UIX-03, seulement après le visa ;
- la reprise des maquettes de #632 si le chef accepte Q-U2 ;
- les tests de régression des constats A1 et M1, sur demande.
Questions en attente : visa d'UIX-03 (coordinateur) ; Q-U1 et Q-U2 (chef).
Règles : pas de code hors du plan validé ; questions avant toute supposition ; verrou de tests avant un parcours Playwright ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ni de fusion ; aucun co-auteur.
```
