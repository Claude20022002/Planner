# QJE-14b · Grille RI § 9 (texte de la future PR)

Écrans : banque « Mes quiz », éditeur sur une page, aperçu local. Recette du 21 déc. 2026, données fictives, 1440 px et 390 px, français, anglais et arabe RTL.

Chaque « non » est expliqué.

1. **Oui.** La banque a une action principale, « Créer un quiz ». L’éditeur du quiz noté a « Diffuser ce quiz ». Le questionnaire n’ouvre pas encore de passation (14c) : l’aperçu est un bouton bordé. L’écran se lit sans aide.
2. **Oui, pour les gestes du plan.** Déplacer au clavier (`Alt` + flèches), menu « Déplacer », focus rendu au bouton « Aperçu » à la fermeture, focus visible sur les commandes. Le parcours clavier de toute la page, champ par champ, n’a pas été rejoué à la main.
3. **Oui.** axe-core (WCAG 2 A/AA et 2.1 A/AA) dans `questionnaireEditeur.spec.cjs` : éditeur à 1440 px, puis recette anglaise et arabe. Aucune violation.
4. **Oui.** Poignée et « Déplacer » ont un nom accessible. Le type de question est écrit, pas seulement coloré. La bonne réponse du quiz noté est une case nommée « Bonne réponse : A »…
5. **Oui sur les commandes de l’éditeur.** Boutons et icônes de déplacement à 44 px de haut. Les cibles n’ont pas été mesurées une à une dans les outils du navigateur.
6. **Oui.** Le même déplacement se fait au clavier, au menu sans glisser, et au glisser natif. Vérifié dans le parcours, avec l’ordre relu après rechargement.
7. **Oui pour l’irréversible.** Supprimer une question ou une section passe par une confirmation. Un saut refusé garde l’ordre. Un déplacement n’offre pas de bouton « Annuler » dans le message : le geste inverse reste possible. Écart mineur, à reprendre si la relecture le demande.
8. **En partie.** Chargement : indicateur. Échec de l’éditeur : message et retour à la banque, sans bouton « Réessayer ». Banque vide : état vide avec « Créer un quiz ». Filtre sans résultat : texte dédié. La banque en échec affiche un toast et une liste vide.
9. **Oui.** Coupure : la saisie reste dans la carte. Saut refusé : la règle et la cible sont écrites. Durée hors bornes : « Durée : de 5 à 120 secondes ».
10. **Oui.** Textes du Studio, sans jargon de code. Parité FR/EN/AR de l’éditeur dans `studioEditeur.test.js`. Pas de capitales dans les libellés ajoutés.
11. **En partie.** Chargement de l’éditeur : indicateur. Génération IA : barre. L’aperçu local est immédiat. Le profil lent d’EP-18 n’a pas été mesuré. Aucune attente de plus de 10 s dans ces écrans.
12. **En partie.** Parcours à 390 px : une colonne, barre du bas sans recouvrir « Ajouter une question », aperçu et fermeture. Zoom 200 % non vérifié. Les actions de déplacement sont visibles sans survol.
13. **Oui pour le code nouveau de l’éditeur.** `insetInlineStart` dans l’aperçu. Recette arabe : `dir="rtl"`, bouton « معاينة », axe-core sans violation. `letterSpacing` reste sur les codes de passation déjà en place, hors texte arabe de l’éditeur.
14. **Non.** Les temps EP-10 / EP-19 et le poids de page n’ont pas été mesurés dans cette étape.

## Lecteur d’écran

NVDA n’a pas été lancé. Les annonces de déplacement sont dans le DOM (`role="status"`). Le plan § 8 demande aussi le lecteur d’écran : ce point reste à faire.

## Vérifié / non vérifié

| Point | État |
|---|---|
| Parcours 1440 et 390, deux chemins, déplacements, coupure, interrupteur, aperçu sans écriture | vérifié |
| Recette EN et AR RTL, axe-core | vérifié |
| Contraste de la charte (`generer.mjs --verifier`) | non relancé ici |
| Lecteur d’écran | non fait |
| Zoom 200 %, mesures de temps et de poids | non fait |
