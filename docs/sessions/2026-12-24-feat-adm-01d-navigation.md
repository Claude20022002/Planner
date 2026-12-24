# Session du 2026-12-24 · ADM-01 lot d, navigation par application · `feat/adm-01d-navigation`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 5 « Portails par rôle » de la nuit du 24 déc. (la session tenait aussi le correctif `fix/recherche-comptes`, PR #645) |
| Chantier | B, l'école se configure seule (ADM-01) |
| Mission | `docs/plan/missions/equipe-nuit-2026-12-24.md` (branche `doc/coordination-2026-12-14-soir`), § 7, équipe 5 ; demande du chef, 24 déc., 0 h 06 |
| Dossier de travail | `..\travaux-planner\adm-01d-navigation`, parti de `fa50a4e4`, `origin/main` fusionnée en avance rapide (`9a646b43`) |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Le lot d d'ADM-01 : le site lit les droits nommés au lieu de l'ancienne valeur `role`. Il range ses rubriques dans les douze applications par rôle et garde chaque page par un droit. D'abord le plan de travail, au visa du chef parce qu'il touche les droits. En attendant le visa, l'inventaire des écrans par rôle, avec l'équipe 7. Aucun code.

## Plan

[adm-01d-navigation.md](../conception/administration/adm-01d-navigation.md) : **écrit, commité seul, en attente du visa du chef**. Il s'appuie sur le plan d'ADM-01 (§ 4.5, visé le 6 déc.) et sur UIX-14 (visé le 20 déc.).

## Fait

- `d6292f93` : le plan de travail du lot d, seul. Il contient la table page → droit (§ 4.3), les douze applications (§ 4.2), trois étapes (d1 la garde, d2 le catalogue et le menu, d3 les parcours et la mesure du poids) et les questions Q1 à Q10.
- `0f95a86d` : deux chiffres recomptés dans le plan. Le menu de l'administration a 29 entrées (30 avec les surveillances). Un compte administrateur système seul voit tout ce menu.
- `7f5cc45b` : [inventaire des écrans par rôle](../conception/administration/adm-01d/inventaire-ecrans.md). Il dit ce que chaque rôle seul voit aujourd'hui. Il donne la matrice page × rôle après le lot d, calculée depuis `matrice.js` par un script de mon dossier temporaire, hors du dépôt. Il donne aussi la tâche la plus fréquente de chaque rôle et ce qui lui manque.
- `66e73ec1` : plan, **Q11** (porte d'une rubrique « Corrections d'appel » dans Vie scolaire, si le chef accepte Q-U1 d'UIX-14) et **Q12** (la direction lit groupes et cours par `enseignants.fiche`) ; UIX-14 noté sur `main` (#577).
- `fca48133` : inventaire, § 5 : croisement avec la colonne de l'équipe 7 (`15111a01`, `doc/uix-14-inventaire-roles`). Les points 1 et 2 sont déjà tranchés par UIX-14 (Q8, Q16) ; le point 3 devient Q11 ; aucun des écarts E1 à E6 des maquettes ne touche la porte.

## Constat principal

Aujourd'hui, seuls l'enseignant, l'étudiant et le compte `admin` repris peuvent travailler dans le site. Les neuf autres rôles attribuables, donnés seuls, ont la valeur de compatibilité `personnel` : ils reçoivent **le menu de l'étudiant**, et chaque page de leur métier les renvoie à la grille. Le serveur, lui, leur ouvre leurs routes depuis les lots a à c. Le lot d corrige ce décalage.

## Vérifié

- `node scripts/verifier-neutre.mjs` et le contrôle des données sensibles avant chaque commit : ils passent.
- Les chiffres du plan ont été recomptés dans le code : 47 gardes par rôle dans `App.jsx` et 5 dans `routes/`, 6 gardes par droit, 104 droits dans la matrice, 29 entrées dans le menu de l'administration.
- Aucun test lancé : rien que des documents. Le verrou des tests n'a pas été pris. Aucune base jetable : `planner_jetable_adm01d` (port 3316) n'a pas été créée, car il n'y a pas de code avant le visa.

## Écarts avec le plan

Aucun : pas de code.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| Q1 à Q12 | voir le plan, § 3 | chacune avec sa proposition | **au chef** (visa du plan) |
| I-1 | Observateur et supports de cours : aucune page | une rubrique dans Observation, avec UIX-14b | au chef, par le coordinateur |
| I-2 | La direction ne lit ni les groupes ni les cours | repris en Q12 du plan | au chef, avec le visa |
| I-3 | Fonctions de l'école (T2) : aucun écran | un lot d'ADM à part | au chef, par le coordinateur |
| C1 à C3 | ordre avec #269 ; `routes/arrivee.js` ; `components/comptes/` | le lot d d'abord ; ces deux fichiers ne sont pas touchés | au coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **ADM-01 lot d : plan de travail écrit (`d6292f93`), au visa du chef ; inventaire des écrans fait (`7f5cc45b`) ; aucun code.**
- Branche locale, **non poussée**. Rien n'est à fusionner tant que le plan n'est pas visé. La pousser seule rendrait le plan lisible par le chef sur GitHub.
- Le coordinateur n'avait pas de session ouverte entre 1 h 09 et 1 h 20 : les rapports R0 et R1 sont dans `boites\coordinateur\entree\`, fichiers `…-0116-equipe5-r0-r1.md` et `…-0120-equipe5-r1-inventaire.md`.
- Équipe 7 : les deux colonnes sont croisées (inventaire, § 5).
- `fix/recherche-comptes` (PR #645) : CI relancée sur `faa7b229`, encore en cours à la rédaction de cette fiche. Son résultat va dans la fiche de ce correctif, pas ici.

## Reste à faire, dans l'ordre

1. Le coordinateur relit le plan. Le chef le vise ou le corrige (Q1 à Q12).
2. Après le visa : créer `planner_jetable_adm01d` (port 3316) ; coder d1, puis d2, puis d3, chacun dans son commit, les tests un à la fois sous le verrou du poste ; mesurer le poids avant et après.
3. Avant la remise : `node scripts/verifier-neutre.mjs`, puis chercher l'adresse du serveur à la main.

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
Fait : plan (d6292f93, 0f95a86d, 66e73ec1 : Q1 à Q12), inventaire croisé avec l'équipe 7 (7f5cc45b, fca48133). Aucun code.
Reste : vérifier que le plan est visé par le chef (ligne « Validé ») et lire ses réponses à Q1-Q12 ;
puis coder d1 (garde par droit), d2 (catalogue et navigation), d3 (parcours navigationRoles.spec.cjs, poids).
Base jetable : planner_jetable_adm01d, port 3316. Tests lourds un à la fois, sous le verrou du poste.
Règles : pas de code avant le visa ; questions avant toute supposition ; aucune donnée réelle ;
git add fichier par fichier ; aucune ligne de co-auteur ; suivi.md non modifié ; jamais de git push.
```
