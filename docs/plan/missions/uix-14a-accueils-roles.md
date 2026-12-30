# Mission · UIX-14a · la page d'accueil de chaque rôle, en maquettes à corriger

| | |
|---|---|
| État | **close, remplacée** par les maquettes du plan UIX-14 visé le 20 déc. ; branche `doc/uix-14a-accueils-roles` gardée en local, non poussée |
| Agent | agent de Cursor (par sa boîte), après la règle d'adresse IP |
| Modèle recommandé | le plus fort de Cursor : douze écrans à tirer des tâches de chaque rôle |
| Attribuée le | 2026-12-20, par le coordinateur ; demande du chef du 20 déc. (17 h 05) : « fais d'abord les pages d'accueil de chaque rôle pour que l'on puisse les corriger » |
| Module | [UIX](../modules/UIX-interface.md) · UIX-14, premier lot (la suite d'UIX-14 reste à la session Claude de sa [fiche](uix-14-plan.md)) |
| Fonction | une maquette HTML statique de la page d'accueil (le tableau de bord court) de chacun des douze rôles, à faire corriger par le chef avant tout code · taille M |
| Branche | `doc/uix-14a-accueils-roles`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\uix-14a-accueils` |
| Plan | ci-dessous (plan court) · validé par le coordinateur le 20 déc. (maquettes seules, aucun code du produit ; le chef les corrige) |

## Plan court

1. **Sources** : `docs/plan/prd-par-role.md` (les douze rôles, leurs tâches, § 3 à § 15), `docs/conception/administration/adm-01-roles-habilitations.md` § 4.5 (application de chaque rôle), la décision du chef du 18 déc. (arrivée sur la grille des applications ; un tableau de bord **court** par application ; la planification sort du tableau de la direction), `docs/plan/regles-interface.md` et la charte (`shared/charte/`).
2. **Méthode par rôle** : se mettre à la place du rôle ; lister ses tâches du jour et de la semaine (d'après le PRD) ; garder les **trois à cinq** qui justifient l'accueil (ce qui attend une action, ce qui arrive aujourd'hui, un raccourci vers l'action la plus fréquente) ; tout le reste va dans l'application, pas sur l'accueil. En tête de chaque maquette, un encadré gris « Pourquoi ces blocs » (tâche → bloc), qui disparaît une fois validé.
3. **Livrable** : `docs/maquettes/accueil-roles/index.html` (liste des douze rôles, un lien chacun) et `docs/maquettes/accueil-roles/<sigle>.html` (SYS, DIR, SCO, PED, ENS, SAL, CPT, ETU, PLN, INT, OBS, VIE), avec un CSS commun construit sur les jetons de la charte (`shared/charte/jetons.json`). Données **fictives** (noms inventés, école « Campus Nova »), sans appel réseau, lisibles en 1 440 px et en 390 px, contraste AA, état vide montré pour au moins un bloc par page.
4. **Ce qui n'est pas fait** : aucune page du site, aucune route, aucun droit. Les questions de produit vont dans `docs/maquettes/accueil-roles/QUESTIONS.md`, numérotées, chacune avec sa proposition, pour le chef.
5. **Contrôles** : `node scripts/verifier-neutre.mjs` et `node scripts/verifier-sensible.mjs` verts ; captures 1 440 px et 390 px de chaque page dans la boîte (pas dans le dépôt).

## Périmètre d'écriture

`docs/maquettes/accueil-roles/` (nouveau), sa fiche de session. Rien d'autre.

## Prompt (boîte)

Le message déposé dans `boites\cursor\entree\` (sujet `uix-14a-accueils`).

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | fiche écrite ; envoi après la règle d'adresse IP | — |
| 2026-12-20, 17 h 27 | rapport de l'agent de Cursor : 13 pages, 10 questions, contrôles verts (`a6415e70`) | — |
| 2026-12-20, 18 h 05 | le coordinateur clôt la mission : doublon des maquettes d'UIX-14 (visé par le chef le même jour) ; propositions 3, 4 et 5 contraires au plan visé (Q7 : seulement ce qui existe ; Q12 : la direction garde deux blocs). Erreur de coordination : mission écrite sans voir que la session UIX-14 faisait ses maquettes | **close** |
