# Mission VIT-09e et VIT-32 : les logos et les avatars de Fahd

| | |
|---|---|
| Qui | Fahd (compte GitHub `Fhdslyme`) |
| Fonctions | **VIT-09e** (logos des applications), puis **VIT-32** (avatars sur le site vitrine) |
| Branches | `feat/vit-09e-logos-fahd`, puis `feat/vit-32-avatars-vitrine` |
| Taille | S chacune ; ni migration, ni droits, ni donnée personnelle |
| Plan | court, au visa du coordinateur, **avant** tout fichier posé |
| Relecture | le coordinateur relit chaque PR ; le chef fusionne (ou le coordinateur, à CI verte) |
| Décision | chef, 11 déc. (voir `docs/plan/decisions.md`) |

## VIT-09e : les logos de Fahd remplacent ceux de VIT-09d

Ce que le chef a choisi (11 déc.) :

- Les **20 logos de la planche 1** (noms actuels des applications) remplacent les 20 logos de `shared/icones/modules/`, **sous les mêmes noms de fichiers** (`planning.svg`, `presences.svg`, `activites.svg`…). Aucun fichier n'est renommé.
- Les **4 logos nouveaux de la planche 2** entrent aussi : `ia.svg`, `ressources.svg`, `suivi.svg`, `jeux.svg`. Ils attendent les modules qui les porteront ; les noms de l'offre (« Planification », « Espace enseignant ») sont une question de produit à part, hors de cette mission.
- **Fahd dessine lui-même les versions `-petit`** des 24 logos (`<id>-petit.svg`) : dessin simplifié, lisible à 24 et 32 px.
- Les logos suivants se dessinent **dans le même style**, que Fahd décrit dans un court guide.
- **Ajout du 13 déc. (chef)** : deux logos de plus, `idees.svg` (« Idées ») et `projets.svg` (« Projets », pour VSC-15), avec leurs `-petit`. Ils servent aussi aux tuiles de la feuille Applications de l'app mobile (rendues par `react-native-svg`) : un dessin lisible à 48 px sur fond clair comme sombre.

Fichiers que la mission peut écrire :

- `shared/icones/modules/*.svg` (les 20 remplacés, les 4 nouveaux, et les 24 `-petit`) ;
- `shared/icones/index.js` (ajouter `ia`, `ressources`, `suivi`, `jeux` aux logos) et `shared/icones/icones.test.js` (s'il compte les logos) ;
- `shared/icones/README.md` (le guide de style, § « Logos des applications ») ;
- `docs/conception/vitrine/vit-09e-logos-fahd.md` (le plan court) ;
- `docs/sessions/2026-12-…-feat-vit-09e-logos-fahd.md` (la fiche de session).

Règles des fichiers (le test `icones.test.js` les vérifie) :

- les deux dessins en `viewBox="0 0 96 96"` : le détaillé pèse 3 Ko au plus, le `-petit` 1,5 Ko au plus ;
- aucun script, aucun lien externe, aucune image ni aucun texte (`<image>`, `<text>`), aucun identifiant interne ni renvoi `url(#…)` ;
- les couleurs de la charte : `app-<id>` et `app-<id>-fonce`, blanc, bleu clair ;
- le commentaire en tête de chaque fichier dit ce que le logo montre, **sans nom de produit d'un autre éditeur** (retirer « dans l'esprit d'Odoo » des fichiers reçus : le dépôt est public, et le site dit « nos textes, notre charte, rien de copié »).

Le guide de style (dans `shared/icones/README.md`) décrit en quelques lignes : tuile blanche de 88 dans 96, rayon 19,5, ombre portée ; signe en aplat de `app-<id>`, ombres en `app-<id>-fonce` ; un accent bleu clair en transparence ; épaisseur des traits ; ce qui change dans un `-petit`.

Terminé quand :

1. Les 48 fichiers sont dans `shared/icones/modules/`, et `node --test shared/icones/icones.test.js` passe (chiffres dans la fiche).
2. La planche d'aperçu (`node shared/icones/generer-apercu.mjs`) montre les 24 logos à 16, 24, 32 et 96 px ; une capture est jointe à la PR.
3. Le site, la vitrine et le téléphone affichent les nouveaux logos sans autre changement (vérifié à l'œil, dit dans la PR).
4. La CI est verte.

## VIT-32 : les avatars de Fahd sur le site vitrine

Les cinq personnages de #477 (`vitrine/outils/personnages/avatars/`) servent **surtout au site vitrine** (chef, 11 déc.). Avant tout code, un plan court dit :

- quelles pages les montrent, et à quelle place ;
- ce qu'ils remplacent ou complètent des personnages de VIT-26 (déjà sur l'accueil, Emploi du temps et Comparer) ;
- le format servi (rendus PNG convertis en WebP, ou `.glb`), le poids par page, et ce que voit un visiteur qui a demandé le mouvement réduit.

Le plan va au coordinateur, puis au chef si un personnage de VIT-26 disparaît.

## Comment travailler

- Une branche par fonction, depuis `main` à jour ; `git add <fichier>` un par un ; aucun `--force`.
- Rien de réel dans le dépôt (il est public) : aucun nom d'école, aucune photo d'une vraie personne.
- La PR dit ce qui a été vérifié, avec les chiffres.
