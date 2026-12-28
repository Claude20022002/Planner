# Correctifs de l'essai sur iPhone du 27 décembre

**Demande du chef**, le 27 décembre, pendant l'essai du portail de l'enseignant.
**Validé** par le coordinateur le 27 décembre : correctif S, sans migration, sans enjeu de sécurité, sans choix de produit nouveau.

| N° | Constat | Cause | Correction |
|---|---|---|---|
| 1 | Le texte tapé dans l'adresse de l'école n'est pas centré | la classe `text-base` pose un interligne de 27 px environ ; sur iPhone, l'interligne d'un champ pousse le texte vers le bas | `ui/saisie.js` donne la taille de la charte sans interligne, pour tous les champs d'une ligne |
| 2 | Le squelette ne ressemble pas à un chargement | blocs gris immobiles | un reflet traverse les blocs en boucle ; la carte prend la forme d'une carte de séance (heures à droite) ; les cartes suivantes s'estompent |
| 3 | « Prévenir le groupe d'un retard », « Écrire au groupe », les devoirs, supports et questions d'une séance ne s'affichent jamais | la réponse de l'emploi du temps ne donne ni `id_cours` ni `id_groupe` | les deux identifiants sont ajoutés à `seanceApi` |
| 4 | Glisser le menu des applications vers le bas ne le ferme pas | seule la poignée écoutait le geste ; le contenu défilant le prenait | toute la feuille se glisse quand son contenu est en haut (`verre/Defilement.jsx`) ; sur iPhone, un contenu qui dépasse garde le geste natif, et son étirement au lâcher ferme la feuille ; avec un champ de saisie, l'en-tête seulement |
| 5 | Mon service : la carte « Ma charge » passe sur les onglets ; un vide coupe le texte de Disponibilités | la rangée d'onglets (`cours/Parties.jsx`) partageait la hauteur libre avec la liste | hauteur fixée par son contenu ; même garde pour les filtres de la Bibliothèque et les défis du terminal |
| 6 | La déconnexion coupe l'application d'un coup | l'écran de connexion remplaçait Compte sans transition, et rien ne montrait l'attente | une confirmation (RI-07), puis un voile « Déconnexion… » de 0,8 s au moins qui s'efface en fondu sur l'écran de connexion (`auth/VoileDeconnexion.jsx`) |
| 7 | Déclarer une disponibilité montre tous les créneaux de la semaine en pastilles | le sélecteur du site avait été déplié | un vrai formulaire : le jour, puis ses heures, les dates, l'état et le vœu, en champs à liste (demande du chef) |
| 8 | « Déclarer une absence » est dans Disponibilités | choix Q4 de MOB-23, lot 2 | dans l'onglet Reports, en tête (demande du chef) |

**Mouvement** : le reflet dure 1 400 ms, hors des durées de la charte (RI-22). C'est une exception, comme l'ouverture animée : le chef a demandé un squelette qui se lise comme un chargement. Avec le mouvement réduit, le squelette reste immobile.

**Tests** : interligne absent des champs d'une ligne ; reflet présent, absent avec le mouvement réduit ; identifiants présents dans la réponse de l'étudiant et de l'enseignant.

## Feuille d'une séance

**Validé par le chef** le 27 décembre, après comparaison des deux actions : « Demander un report » passe en tête de la feuille, et « Déclarer une absence » en sort. Le report vise la séance touchée ; l'absence bloque la journée entière.

- L'absence reste dans Mon service, onglet Reports (#694), avec ses dates et son motif. **Cette PR se fusionne donc après #694**, sinon l'absence n'est plus déclarable sur le téléphone.
- Une seule action pleine : l'appel le jour même, sinon le report.
- Une séance annulée dont la classe est inconnue n'offre rien : la feuille le dit au lieu de rester vide.

## Fermeture et transitions des feuilles

Demande du chef, le 27 décembre, pendant l'essai : « Il faut rendre la fermeture de l'écran application fluide et naturelle quand ça glisse vers le bas, il faut bien gérer les transitions entre écrans. » Visé par la coordination de Cursor : correctif S, sans migration ni choix de produit. Branche `fix/mob-feuille-fluide`, après #715.

| Constat | Cause | Correction |
|---|---|---|
| Sur iPhone, une feuille longue ne suit pas le doigt : elle part seulement au lâcher | le défilement natif garde le geste, on ne lit que son étirement à la fin | le geste de la feuille et le défilement vivent ensemble : une fois le contenu en haut, la feuille suit le doigt |
| Le glissé accroche | la position est calculée par JavaScript, occupé ailleurs | geste et position calculés par le fil d'animation (`react-native-gesture-handler` et Reanimated, déjà installés) |
| Au lâcher, la feuille repart à une autre vitesse que le doigt | descente de durée fixe | la durée dépend du chemin restant et de la vitesse du doigt, entre 200 et 320 ms, avec la courbe de la charte |
| Le fond reste sombre pendant le glissé | il ne change qu'au lâcher | il s'éclaircit à mesure que la feuille descend |
| « Fermer », la croix, le fond et le retour d'Android font disparaître la feuille d'un coup | la fenêtre se retire sans descendre | la feuille descend, puis se ferme |
| Une tuile d'Applications fait disparaître la feuille d'un coup | idem | l'écran s'ouvre pendant que la feuille descend (`douce`) |
| Entre deux onglets, un fond clair peut paraître en thème sombre | le fond des onglets n'était pas celui du thème | fond du thème |

La poussée native entre les pages et le fondu des onglets (`navigation/transitions.js`) ne changent pas. Avec le mouvement réduit, une feuille s'ouvre et se ferme sans glisser. Une feuille avec saisie ne se glisse que par son en-tête, comme avant.

**Tests** : durée de la descente ; suivi du doigt, contenu descendu ou en haut ; lâcher long, court, vif ou remonté ; une seule fermeture ; feuille `douce` gardée le temps de descendre ; mouvement réduit.
