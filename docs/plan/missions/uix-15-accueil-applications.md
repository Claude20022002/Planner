# Mission · UIX-15 · L'accueil des applications du site, tuiles et logos des modules

| | |
|---|---|
| État | ouverte : plan court à écrire, au chef |
| Agent | Codex (VS Code) : il doit pouvoir commiter et lancer les parcours du site ; sans éditeur, son bac à sable n'écrit pas dans `.git` (constat du 11 déc.) |
| Modèle recommandé | le plus fort de Codex, effort élevé : l'écran est le premier que voit chaque compte, et le plan engage des choix de produit |
| Attribuée le | 2026-12-11, par le coordinateur ; accord du chef : oui, le 2026-12-11 (« donne une tâche pour Codex », avec la capture de l'accueil souhaité) |
| Module et chantier | [UIX](../modules/UIX-interface.md) · bloc B (interface par rôle façon Odoo, orientation du chef du 9 déc.) ; en parallèle du mobile, sans toucher ses fichiers |
| Fonction | UIX-15 : l'accueil des applications du site (après connexion) devient une grille de tuiles carrées claires, chacune avec le logo coloré de son application et son nom dessous, sur un fond clair ; le catalogue et les droits ne changent pas · taille M |
| Branche | `feat/uix-15-accueil-applications`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\uix-15-accueil-applications` |
| Plan de conception | à écrire : `docs/conception/interface/uix-15-accueil-applications.md` · validé par **le chef** (choix de produit et d'apparence) |

## Critère de « terminé »

- Après la connexion, l'accueil du site montre une tuile par application que le compte peut ouvrir, et rien d'autre : le catalogue (`catalogue.js`) et les droits sont ceux d'aujourd'hui (UIX-01a, UIX-09).
- Chaque tuile : un carré clair aux coins arrondis, une ombre légère, le **logo coloré du module** (`shared/icones/modules/`, ceux de VIT-09d, que les logos de Fahd remplaceront sous les mêmes noms, VIT-09e), le nom de l'application dessous. Le fond de la page est clair, avec un dégradé doux pris dans la charte.
- Recherche au clavier gardée ; navigation au clavier dans la grille ; cible de 44 px au moins ; propriétés logiques (droite à gauche) ; mouvement réduit respecté ; couleurs et espaces pris dans la charte (`shared/charte/`).
- Règles d'interface (`docs/plan/regles-interface.md`, grille du § 9 remplie dans la PR), parcours du site et axe-core verts.
- Aucun nom, logo, couleur ni texte d'Odoo dans le dépôt ; la capture de référence reste hors du dépôt.

## Périmètre d'écriture

Pendant le plan :

- `docs/conception/interface/uix-15-accueil-applications.md`
- la ligne UIX-15 dans `docs/plan/modules/UIX-interface.md`
- sa fiche de session dans `docs/sessions/`

Pendant le code (après le visa du chef) : `frontend/src/components/applications/**` (sauf `catalogue.js`), `frontend/src/pages/Accueil.jsx`, `frontend/src/pages/Applications.jsx`, leurs textes et leurs tests, et ce que le plan nomme en plus.

L'agent ne touche pas :

- `docs/plan/suivi.md`, `docs/plan/decisions.md` (le coordinateur les tient) ;
- `frontend/src/components/applications/catalogue.js` et `frontend/src/components/layouts/navigation.jsx` (touchés par #269, VSC-02, et par le lot d d'ADM-01) : s'il le faut, le dire dans le plan ;
- `shared/icones/**` (VIT-09e, Fahd) et `shared/charte/**` (MOB-15b) ;
- `mobile/**` (bloc D en cours).

## Ce qui est déjà décidé

- Orientation du chef du 9 déc. : une interface simple, épurée et ergonomique par rôle, comme chez Odoo (consignes d'UIX-14).
- UIX-01a (15 nov.) : accueil des applications après connexion, recherche FR/EN, navigation par rôle ; UIX-09 : grille, recherche, catalogue et droits inchangés.
- 18 nov. : aucun produit nommé sur le site public ; les captures d'Odoo ne sont jamais publiées.
- VIT-09e (11 déc.) : les logos de Fahd remplacent ceux de VIT-09d.

## Questions en attente

À poser par l'agent dans son plan, chacune avec sa proposition. Au moins : une tuile par groupe du catalogue (7 aujourd'hui) ou par module (20 logos) ; quel logo pour chaque groupe ; ce que devient l'animation des icônes Lucide (UIX-09) ; la barre du haut (nom de l'école, alertes, compte) ; le fond en thème sombre ; le comportement sur téléphone (site en petit écran).

## Prompt à donner à l'agent

```text
Tu es Codex, sur Planner. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (sur origin/main), puis ta fiche :
docs/plan/missions/uix-15-accueil-applications.md (sur la branche doc/coordination-2026-12-11-soir tant qu'elle n'est pas fusionnée).
Fonction : UIX-15, l'accueil des applications du site. Branche feat/uix-15-accueil-applications depuis origin/main,
dossier ..\travaux-planner\uix-15-accueil-applications.
Référence du chef, HORS du dépôt, à ne jamais copier dans le dépôt : ..\travaux-planner\references-design\accueil-applications-modele-2026-12-11.jpg
(une grille de six colonnes de tuiles carrées blanches aux coins arrondis, une ombre légère, un logo plat et coloré au centre,
le nom dessous en texte courant, un fond clair au dégradé diagonal très doux, une barre du haut fine avec les alertes et le compte).
On s'en inspire pour la composition ; on garde nos logos (shared/icones/modules/), notre charte et nos textes.
Lis d'abord le code : frontend/src/pages/Accueil.jsx, Applications.jsx, frontend/src/components/applications/**,
docs/conception/interface/uix-01a-navigation.md et uix-09-grille-applications.md, docs/plan/regles-interface.md, shared/charte/README.md.
1. Écris le plan court (modèle docs/plan/modeles/conception.md) dans docs/conception/interface/uix-15-accueil-applications.md :
   ce qui existe, la solution, les fichiers, les tests, et les questions numérotées, chacune avec sa proposition (voir la fiche).
   Commit seul. Arrête-toi : le chef valide le plan. Aucun code avant son visa.
2. Après le visa : code selon le plan, un commit par étape ; tests unitaires du site (npm run test:unit), lint, build ;
   grille des règles d'interface remplie ; captures avant et après (données fictives) dans ta fiche.
Pas de push ; pas de suivi.md ; aucune mention de Claude ou d'IA dans les commits ; aucun nom, logo ou couleur d'Odoo dans le dépôt.
Rapport dans ..\travaux-planner\boites\codex\sortie\ à la fin du plan, puis à la fin du code.
Si Alexis n'a rien poussé le 12 déc. à midi, la reprise de ses branches passera avant : tu recevras un message ; commite alors l'étape en cours.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-11 | mission écrite (19 h 26), à la demande du chef | ouverte |
