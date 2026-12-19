> Fiche de mission, tenue par le coordinateur. Agent : agent de Cursor, après le correctif de l'icône (ou Codex, s'il est libre avant). Dossier : `..\travaux-planner\mob-17-plan`. Inscrite le 18 déc. 2026 (9 h 39). **Plan court au visa du chef** (choix de produit et d'image).

# MOB-17 · Choix de l'école et connexion : des écrans illustrés (plan court et maquettes)

Le chef (18 déc., après l'essai MOB-01) : « améliorer la page de choix de l'école et de login », dans un style **proche d'une référence trouvée sur Pinterest**, ou **avec des motifs comme l'arrière-plan des conversations par défaut de WhatsApp**.

**La référence (décrite par le coordinateur, l'image n'est pas dans le dépôt)** : l'écran d'accueil d'une application de portefeuille. Il a un fond très clair, une **nuée d'objets et de petits personnages illustrés, ronds et joyeux** (formes aux yeux simples, cœurs, étoiles, pièces, cadenas, fusée) dispersés sur la moitié haute, et un personnage central plus grand. En dessous : un titre court en deux lignes, en gras, une phrase d'explication grise, un bouton plein bleu et un bouton secondaire à contour, puis une mention légale en petit. **L'autre piste** : un papier peint de petits pictogrammes au trait, en ton sur ton, répétés sur tout le fond (comme le fond de discussion par défaut de WhatsApp), avec le formulaire posé dessus.

Il faut en reprendre l'**esprit**, sans en copier aucun élément : ni ses personnages, ni ses icônes, ni son nom.

## Où

Branche `doc/mob-17-accueil-illustre`, partie de `origin/main`. Le code des écrans est sur `origin/feat/mob-ab-c` (lis-le avec `git show`) :
- `mobile/src/app/connexion.jsx`, `mobile/src/auth/Formulaire.jsx` (dont `EcranAcces`) ;
- l'écran « Adresse de l'école » (cherche `Adresse de l'école` dans `mobile/src`), `mobile/src/ecole.js`, `mobile/src/installation.js` ;
- `mobile/src/intro/` (logo animé, `LogoPlanner.jsx`, `horloge.js`) ;
- la charte : `shared/charte/` (couleurs, teintes `app-<id>`, logos officiels).

Plan dans `docs/conception/mobile/`, d'après `docs/plan/modeles/conception.md`.

## Ce que le plan établit

1. **Deux pistes maquettées**, côte à côte, pour les deux écrans (choix de l'école, connexion), en clair et en sombre :
   - **A, « nuée illustrée »** : des objets de l'école (livre, horloge, cahier, crayon, toque, calendrier, cloche, étoile), dessinés dans le style du logo Planner et de la série B des logos d'applications (VIT-09d, #277), aux couleurs de la charte, et dispersés au-dessus du formulaire ;
   - **B, « papier peint »** : les mêmes pictogrammes au trait fin, répétés en motif à faible contraste sur tout le fond.
   Maquettes en PNG (390 × 844), produites depuis le code ou un prototype, dans `docs/conception/mobile/mob-17/`.
2. **Les illustrations** : dessinées par nous en SVG (`react-native-svg`, déjà présent), sous licence du dépôt. **Aucune image tirée de Pinterest ni d'une autre application.** Dis le nombre de pictogrammes et leur poids total : l'APK ne doit pas grossir de plus de 200 Kio.
3. **Ce qui ne bouge pas** : le logo de l'école sur la connexion (VSC-14), « Votre compte est créé par l'école », « Changer d'école », le mot de passe jamais visible par défaut, et les règles de MOB-07 et MOB-11.
4. **Accessibilité** : contraste AA du texte sur le fond, motif désactivé quand « réduire les animations » est actif (si le motif bouge), lecteur d'écran (motif décoratif masqué), grandes polices.
5. **Le découpage en lots** et la liste des fichiers par lot, sans écrire dans les fichiers d'une branche ouverte. **Les questions au chef**, numérotées, chacune avec sa proposition, dont « A ou B ».

## Rendre

Fichiers permis : le plan, ses maquettes, ta fiche `docs/sessions/2026-12-18-doc-mob-17-accueil-illustre.md`. Commits sans push et sans co-auteur. Rapport dans `sortie/`, avec les chemins des maquettes. Aucun code dans `mobile/`.

Modèle : le plus fort, effort élevé (choix d'image).
