# Session du 2026-12-24 · ADM-01 lot d, navigation par application · `feat/adm-01d-navigation`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 5 « Portails par rôle » de la nuit du 24 déc. (la session tenait aussi le correctif `fix/recherche-comptes`, PR #645) |
| Chantier | B, l'école se configure seule (ADM-01) |
| Mission | `docs/plan/missions/equipe-nuit-2026-12-24.md` (branche `doc/coordination-2026-12-14-soir`), § 7, équipe 5 ; demande du chef, 24 déc., 0 h 06 |
| Dossier de travail | `..\travaux-planner\adm-01d-navigation`, parti de `fa50a4e4`, `origin/main` fusionnée en avance rapide (`9a646b43`) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Le lot d d'ADM-01 : le site lit les droits nommés au lieu de l'ancienne valeur `role`. Il range ses rubriques dans les douze applications par rôle et garde chaque page par un droit. D'abord le plan de travail, au visa du chef parce qu'il touche les droits. En attendant le visa, l'inventaire des écrans par rôle, avec l'équipe 7. Après le visa (24 déc., 10 h 03), le code, étape par étape.

## Plan

[adm-01d-navigation.md](../conception/administration/adm-01d-navigation.md) : **visé par le chef le 24 déc. à 10 h 03** (Q1 à Q12 selon les propositions ; Q-U1 acceptée aussi) ; C1 à C3 tranchés comme proposé par le coordinateur de Cursor. Il s'appuie sur le plan d'ADM-01 (§ 4.5, visé le 6 déc.) et sur UIX-14 (visé le 20 déc.).

## Fait

- `d6292f93` : le plan de travail du lot d, seul. Il contient la table page → droit (§ 4.3), les douze applications (§ 4.2), trois étapes (d1 la garde, d2 le catalogue et le menu, d3 les parcours et la mesure du poids) et les questions Q1 à Q10.
- `0f95a86d` : deux chiffres recomptés dans le plan. Le menu de l'administration a 29 entrées (30 avec les surveillances). Un compte administrateur système seul voit tout ce menu.
- `7f5cc45b` : [inventaire des écrans par rôle](../conception/administration/adm-01d/inventaire-ecrans.md). Il dit ce que chaque rôle seul voit aujourd'hui. Il donne la matrice page × rôle après le lot d, calculée depuis `matrice.js` par un script de mon dossier temporaire, hors du dépôt. Il donne aussi la tâche la plus fréquente de chaque rôle et ce qui lui manque.
- `66e73ec1` : plan, **Q11** (porte d'une rubrique « Corrections d'appel » dans Vie scolaire, si le chef accepte Q-U1 d'UIX-14) et **Q12** (la direction lit groupes et cours par `enseignants.fiche`) ; UIX-14 noté sur `main` (#577).
- `9b468f1d` : le visa du chef inscrit dans le plan, seul.
- `1995b56e` : le plan reçoit C1 à C3 et trois précisions de d1 (les jeux d'un seul côté gardés par le rôle, les fichiers de routes, les aides de préparation renvoyées en d2).
- `c1eb0f22` : **d1, la garde par droit**. `droitsPages.js` (table page → droits), `PrivateRoute` qui la lit, `AccesRefuse` (Q4, trois langues), `App.jsx` passé de 569 à 68 lignes avec les routes rangées par application dans `routes/`. Plus aucune garde ne lit `user.role`. Tests : `droits.test.js` et Jest `droitsDuSite.test.js` ; `fiches.test.js` et `lignesDuVolet.test.js` lisent aussi les routes de `routes/`.
- `34305d00` : correctif de d1. La page fermée renvoie par `adresseArrivee` : `PrivateRoute` garde cet appel, comme le dit C2, et `arrivee.test.js` repasse.
- `96979ad3` : le plan reçoit les précisions de d2.
- `4277ef9a` : **d2, le catalogue et la navigation**. Douze applications, la sienne en tête (l'intervenant avec l'enseignant), une adresse une seule fois dans la grille. `layouts/navigation/` : `rubriques.js` (données lues aussi par le test du serveur), `icones.jsx`, `titres.js`, `index.js` ; `navigation.jsx` retiré. Menu de l'application ouverte (Q6). `DashboardLayout` lit droits et rôles. Les aides de préparation lisent les droits et les portées. Noms des douze applications en trois langues, dessins de `shared/icones`.
- `fca48133` : inventaire, § 5 : croisement avec la colonne de l'équipe 7 (`15111a01`, `doc/uix-14-inventaire-roles`). Les points 1 et 2 sont déjà tranchés par UIX-14 (Q8, Q16) ; le point 3 devient Q11 ; aucun des écarts E1 à E6 des maquettes ne touche la porte.

## Constat principal

Aujourd'hui, seuls l'enseignant, l'étudiant et le compte `admin` repris peuvent travailler dans le site. Les neuf autres rôles attribuables, donnés seuls, ont la valeur de compatibilité `personnel` : ils reçoivent **le menu de l'étudiant**, et chaque page de leur métier les renvoie à la grille. Le serveur, lui, leur ouvre leurs routes depuis les lots a à c. Le lot d corrige ce décalage.

## Vérifié

- `node scripts/verifier-neutre.mjs` et le contrôle des données sensibles avant chaque commit : ils passent.
- Les chiffres du plan ont été recomptés dans le code : 47 gardes par rôle dans `App.jsx` et 5 dans `routes/`, 6 gardes par droit, 104 droits dans la matrice, 29 entrées dans le menu de l'administration.
- d1 : tests unitaires du site. **Correction** : j'ai écrit « 419 verts » au premier rapport, à tort. Huit échecs venaient de deux tests qui lisaient `App.jsx` comme texte, corrigés dans `c1eb0f22`. Le neuvième, `arrivee.test.js`, n'a été vu qu'en d2 et est corrigé par `34305d00` ; Jest `droitsDuSite` et `tests/habilitations` (80 tests, verts) ; ESLint sans erreur sur les fichiers touchés ; `vite build` réussi (fichier `index` de 219,38 Ko compressés, à comparer en d3 avec `main`) ; les 100 adresses de routes d'avant et d'après sont les mêmes.
- d2 : les 421 tests unitaires du site passent. Jest `droitsDuSite` passe (14 tests), avec la grille de chaque rôle calculée par la matrice. ESLint ne trouve aucune erreur. Compilation en mémoire par esbuild sans erreur ; pas de `vite build` refait, à la demande du coordinateur (disque à 6,3 Go).
- Le calcul de la grille par rôle a révélé un défaut, corrigé avant le commit : les entrées des évaluations ne trouvaient pas leur page (routes à paramètres) et s'ouvraient à tout compte. `regleDeLaPage` les relie à leur route, et un test vérifie qu'aucune rubrique ne s'ouvre à tous par oubli.
- Aucun parcours lancé, verrou non pris. `planner_jetable_adm01d` pas encore créée (utile en d3).
- Historique : la suppression de `navigation.jsx` était partie par erreur dans le commit du correctif de d1. Ces deux commits locaux ont été refaits (`34305d00`, `96979ad3`, `4277ef9a`), rien n'étant poussé après `d13b68b1`.

## Écarts avec le plan

Trois précisions, reportées dans le plan (`1995b56e`) : les pages de jeux d'un seul côté restent gardées par le rôle ; `routes/enveloppes.jsx` et `routes/gardes.jsx` créés en plus ; `estResponsable`, `peutPreparer` et `filieresGerables` passent aux droits en d2, avec le menu qui s'en sert.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| Q1 à Q12 | voir le plan, § 3 | chacune avec sa proposition | **acceptées** (visa du 24 déc.) |
| I-1 | Observateur et supports de cours : aucune page | une rubrique dans Observation, avec UIX-14b | au chef, par le coordinateur |
| I-2 | La direction ne lit ni les groupes ni les cours | repris en Q12 du plan | acceptée (Q12), codée en d1 |
| I-3 | Fonctions de l'école (T2) : aucun écran | un lot d'ADM à part | au chef, par le coordinateur |
| C1 à C3 | ordre avec #269 ; `routes/arrivee.js` ; `components/comptes/` | le lot d d'abord ; ces deux fichiers ne sont pas touchés | **tranchées ainsi** par le coordinateur de Cursor |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **ADM-01 lot d : plan visé (24 déc.) ; d1 fait (`c1eb0f22`, `34305d00`) ; d2 fait (`4277ef9a`) ; d3 à faire (parcours, poids).**
- Branche poussée par le coordinateur jusqu'à `d13b68b1` ; les commits depuis sont locaux. Le coordinateur de Cursor relit d1 et d2 avant de pousser. Rien à fusionner avant d3.
- Le coordinateur n'avait pas de session ouverte entre 1 h 09 et 1 h 20 : les rapports R0 et R1 sont dans `boites\coordinateur\entree\`, fichiers `…-0116-equipe5-r0-r1.md` et `…-0120-equipe5-r1-inventaire.md`.
- Équipe 7 : les deux colonnes sont croisées (inventaire, § 5).
- `fix/recherche-comptes` (PR #645) : CI relancée sur `faa7b229`, encore en cours à la rédaction de cette fiche. Son résultat va dans la fiche de ce correctif, pas ici.

## Reste à faire, dans l'ordre

1. d3 : créer `planner_jetable_adm01d` (port 3316) ; parcours `navigationRoles.spec.cjs` et parcours existants sous le verrou du poste ; poids avant et après (Q8) ; ligne du module ADM.
2. Avant la remise : `node scripts/verifier-neutre.mjs`, puis chercher l'adresse du serveur à la main.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\adm-01d-navigation" push -u origin feat/adm-01d-navigation
```

Pas de PR avant le code. Si le chef veut lire le plan dans une PR, une PR en brouillon suffit.

## Prompt de reprise

```text
Tu reprends ADM-01 lot d (navigation du site par application, catalogue par rôle, garde par droit),
chantier B, sur la branche feat/adm-01d-navigation, dans le dossier ..\travaux-planner\adm-01d-navigation.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan
docs/conception/administration/adm-01d-navigation.md, son annexe adm-01d/inventaire-ecrans.md,
et la fiche docs/sessions/2026-12-24-feat-adm-01d-navigation.md ; puis le plan d'ADM-01 (§ 4.5),
UIX-14 (docs/conception/interface/uix-14-ecrans-roles.md, § 4.2 à 4.6) et backend/services/habilitations/matrice.js.
Fait : plan visé le 24 déc. (Q1 à Q12 comme proposé, C1 à C3 tranchés), inventaire croisé avec l'équipe 7,
d1, la garde par droit (c1eb0f22, 34305d00), d2, le catalogue et la navigation (4277ef9a).
Reste : d3 (parcours navigationRoles.spec.cjs et parcours existants sous le verrou, poids avant et après).
Base jetable : planner_jetable_adm01d, port 3316. Tests lourds un à la fois, sous le verrou du poste.
Règles : code selon le plan visé ; questions avant toute supposition ; aucune donnée réelle ;
git add fichier par fichier ; aucune ligne de co-auteur ; suivi.md non modifié ; jamais de git push.
```
