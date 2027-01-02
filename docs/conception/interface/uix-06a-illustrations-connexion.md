# UIX-06a · Illustrations sur la connexion

Plan validé par le chef le 25 décembre 2026. Lot ciblé de la page de connexion sur la branche `feat/uix-06a-illustrations-connexion`, à partir de `origin/main` (9af441bbd).

## Périmètre

Sur la page de connexion et à partir du seuil deux colonnes existant, remplacer le panneau « Planning en direct » et son séparateur par une illustration centrée à gauche. Conserver le formulaire dans la colonne de droite. Sous ce seuil, afficher le formulaire sur une seule colonne et éviter le chargement des illustrations.

Utiliser les deux visuels choisis par le chef dans l'ordre de la demande. Le premier montre l'étudiant sur un livre. Le second montre le professeur et l'étudiante devant l'emploi du temps. Exporter les deux visuels en WebP avec transparence. Une conversion de vérification à 1 024 pixels donne environ 106 et 142 Kio.

Intervenir dans le rendu de la connexion et dans le conteneur partagé `EcranPublic` pour permettre à la connexion de remplacer son panneau. Conserver le panneau existant pour la récupération du mot de passe. Maintenir le comportement du formulaire, de la langue et du thème.

## Choix validés le 25 décembre 2026

Le chef autorise ce lot ciblé. Au premier chargement, afficher l'étudiant sur le livre. À chaque nouveau chargement du document, afficher l'autre visuel en s'appuyant sur le stockage local du navigateur. Si le stockage est indisponible, afficher le premier visuel. L'image reste fixe jusqu'au prochain chargement.
Les illustrations sont décoratives et ont un attribut alt vide. Leur emplacement garde les mêmes dimensions durant le changement.

## Vérification

Contrôler l'ordre des images, la variante d'alternance validée et le maintien de la mise en page durant le changement en thème clair et sombre. Contrôler le clavier, le mouvement réduit et l'absence de requêtes WebP sur mobile. Vérifier le formulaire et la récupération du mot de passe avec les tests existants. Compiler le frontend.
