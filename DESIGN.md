# Où est le style de Planner

Ce fichier ne décrit pas un style. Il indique où le lire. Les couleurs, la police, les espaces, les rayons, les ombres et le mouvement vivent dans la charte. Les règles d'interface vivent à part. Rien ne se recopie ici.

## La charte

Les jetons sont dans [`shared/charte/`](shared/charte/README.md). On les change dans `shared/charte/jetons.json`, puis on régénère. La vérification échoue si une sortie n'est plus à jour ou si une paire passe sous son seuil :

```text
node shared/charte/generer.mjs --verifier
```

Le panneau des départs n'a pas de page de style propre : ses jetons sont dans la même charte.

## Les règles d'interface

Les règles RI-01 à RI-59 et la grille de relecture du § 9 sont dans [`docs/plan/regles-interface.md`](docs/plan/regles-interface.md).

Les règles bloquantes se citent par leur numéro : RI-03, RI-05, RI-07, RI-14, RI-15, RI-16, RI-17, RI-18, RI-19, RI-20, RI-24, RI-27, RI-28, RI-31, RI-32, RI-34, RI-38, RI-41, RI-50, RI-51, RI-52, RI-53, RI-54.

## Le thème de chaque surface

| Surface | Où le thème est construit |
|---|---|
| Site, Studio quiz compris | `frontend/src/design-system/themeCharte.js`, à partir de `shared/charte/` |
| Mobile | `mobile/src/theme.js`, à partir de `shared/charte/` |
| Vitrine | `vitrine/src/styles/jetons.css`, généré depuis la charte |
| Jeux | le thème du site sur le web, le thème mobile sur le téléphone ; l'accent est le jeton `jeu` de la charte |
