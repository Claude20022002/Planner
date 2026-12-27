# Correctifs de l'essai sur iPhone du 27 décembre

**Demande du chef**, le 27 décembre, pendant l'essai du portail de l'enseignant.
**Validé** par le coordinateur le 27 décembre : correctif S, sans migration, sans enjeu de sécurité, sans choix de produit nouveau.

| N° | Constat | Cause | Correction |
|---|---|---|---|
| 1 | Le texte tapé dans l'adresse de l'école n'est pas centré | la classe `text-base` pose un interligne de 27 px environ ; sur iPhone, l'interligne d'un champ pousse le texte vers le bas | `ui/saisie.js` donne la taille de la charte sans interligne, pour tous les champs d'une ligne |
| 2 | Le squelette ne ressemble pas à un chargement | blocs gris immobiles | un reflet traverse les blocs en boucle ; la carte prend la forme d'une carte de séance (heures à droite) ; les cartes suivantes s'estompent |
| 3 | « Prévenir le groupe d'un retard », « Écrire au groupe », les devoirs, supports et questions d'une séance ne s'affichent jamais | la réponse de l'emploi du temps ne donne ni `id_cours` ni `id_groupe` | les deux identifiants sont ajoutés à `seanceApi` |

**Mouvement** : le reflet dure 1 400 ms, hors des durées de la charte (RI-22). C'est une exception, comme l'ouverture animée : le chef a demandé un squelette qui se lise comme un chargement. Avec le mouvement réduit, le squelette reste immobile.

**Tests** : interligne absent des champs d'une ligne ; reflet présent, absent avec le mouvement réduit ; identifiants présents dans la réponse de l'étudiant et de l'enseignant.

**Hors de ce correctif** : la place de « Déclarer une absence » dans la feuille d'une séance, qui attend l'avis du chef.
