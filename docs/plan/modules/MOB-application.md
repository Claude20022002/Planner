# MOB · Application mobile

**Objet** : l'application Planner sur téléphone (Expo, `mobile/`). Elle sert aujourd'hui aux étudiants ; ensuite, elle servira aussi aux enseignants et aux parents.

**Hors module** : les routes du serveur, qui appartiennent au module de chaque fonction.

## Ce qui existe

- **Technique** : Expo SDK 58 (`^58.1.2`, décision du chef du 9 déc. 2026) avec Expo Router 58 et React Native 0.88.
- **Écrans** :
  - onglets `index` (Aujourd’hui), `semaine` (Planning), `scan`, `etudes`, `ressources` ; `compte`, `bibliotheque` et les activités (`jeux`) sont des pages de la pile, la dernière joignable par une notification de quiz (un onglet caché n’est plus joignable en expo-router 58) ;
  - écrans `connexion` (avec le code de double authentification), `changer-mot-de-passe`, `mot-de-passe-oublie`, `reinitialiser-mot-de-passe` (MOB-11), `alertes`, `annonce`, `cours`, `devoir`, `document`, `idee`, `module`, `partie`, `quiz`, `quiz-direct`, `jeu-direct`, `resultats`, `scanner`, `telephone`, `terminal`, `stage/partager`, `stage/moi`, `stage/anciens`.
  - la fiche `document` lit aussi un document de la Bibliothèque de Planner quand l'adresse porte `bibliotheque=<uid>` : le poids vient de la vue, le lien de `…/telechargement`, puis la reprise déjà en place (N3).
  - l'écran Absences montre le taux de présence, les absences par cours et par semaine, chacun avec son chiffre en texte. La route ne donne pas le statut justifié.
  - le temps jusqu'au campus suivant est masqué (`TRAJET_ACTIF` faux dans `etudes/trajet.js`) : la ligne ne s'affiche pas et n'appelle pas le réseau.
- **Fonctions** : notifications par Expo (`services/push.js` côté serveur) ; marque de l'école (`marque.js`, `ecole.js`).
- **Accès (MOB-11)** : un mot de passe provisoire se change dans l'application ; un mot de passe oublié se réinitialise en collant dans l'application le lien reçu par e-mail ; le code de double authentification se saisit dans l'application (le défi retient s'il a été ouvert par l'application ou par le site).
- **Rôles** : l'application **refuse tout rôle autre qu'étudiant** (`AuthContext.jsx`). La branche `b/v4-application` (enseignants) n'est pas fusionnée.
- **Adresse de l'API** (MOB-07, [plan](../../conception/application/mob-07-adresse-api.md)) : choisie dans l'application, « adresse de l'école » au premier lancement ou par le lien `iplanner://installation?adresse=…`, qui ne fait que préremplir le champ. L'adresse est vérifiée sur `GET /api/etablissement`, puis confirmée avant toute connexion ; HTTPS seul hors développement ; on ne la change que déconnecté. Les jetons sont liés à l'installation qui les a émis, et l'identifiant d'appareil change avec elle. `EXPO_PUBLIC_API_URL` (`mobile/eas.json`) reste l'adresse proposée, prise sans écran. Reste ouvert : le choix de l'école dans une installation qui en sert plusieurs (I-12 → PLA-10).
- **Nom affiché** (M-12, branche `fix/mob-nom-application`, [plan validé le 22 nov.](../../conception/application/fix-mob-nom-application.md)) : l'application s'appelle Planner. Le cache local est préfixé `planner.cache.` : les copies sous l'ancien préfixe ne sont plus lues, une fois. Le bâtiment affiché vient du campus de la salle, pas du code de la salle.
- **Identifiants de distribution** (`fix/mob-identifiants-neutres`, [plan visé le 2 déc.](../../conception/application/fix-mob-identifiants-neutres.md)) : slug et schéma `iplanner`, paquets `fr.iplanner.app` (domaine `iplanner.fr`) ; clés locales `iplanner.*` ; nom npm `iplanner-mobile`. Le nom affiché reste Planner (renommage produit Iplanner = plan à part). ClassQuiz (`hestim_*`) inchangé jusqu'à QJE-06.
- **Mise en page de la version C** (MOB-12, lots 1 à 10 de l'[audit MOB-15](../../conception/application/mob-15-audit-ecrans.md)) : listes groupées dans un seul bloc (`ui/Groupe.jsx`), la carte reste à la séance vedette ; une action principale par écran (`ui/PiedAction.jsx`) ; écran `annonces` (toutes les annonces) ; réponses d'un devoir gardées sur le téléphone jusqu'au rendu ; envoi d'un fichier suivi en pourcentage, avec « Arrêter ».
- **Échelle de la version C** (MOB-12, lot 12, [plan](../../conception/application/mob-ab-c-lot-12-echelle.md)) : 1 rem = 16 px (`inlineRem` dans `metro.config.js`) ; tailles de texte et pas tirés de la charte par `mobile/echelle.js` (`text-xs` 12 à `text-5xl` 40 px ; pas de 4, 8, 12, 16, 24, 40 et 64 px) ; `__tests__/echelle.test.js` refuse une classe hors échelle ; barre : libellé de l'onglet actif seul quand les cinq ne tiennent pas (320 dp, texte agrandi) ; salle de la vedette réduite pour tenir, jamais sous 28 px.
- **Affiche et pièces jointes d'un événement** (MOB-12, lot 13g, [plan](../../conception/application/mob-ab-c-lot-13g-evenement-fichiers.md), contrat [evenements.md](../../api/evenements.md)) : `evenement/fichiers.js` lit `GET /api/evenements/:id/fichiers` (404 = aucun fichier) et porte le seul point d'entrée de téléchargement (`telechargerFichierEvenement`, fichier entier ; reprise et données mobiles au lot 13i) ; l'affiche est en tête et s'affiche depuis sa copie (`cache/apercu/evenement-<id>-<rang>-<taille>`), les pièces (nom, type, poids) ouvrent l'aperçu, source `evenement`. **Piège** : sur Android, `<Image source={{ uri, headers }}>` part sans `Authorization` (401) ; passer par `fetch` et un fichier local.
- **Avenant 6** (MOB-13, lots 13h à 13l, [plan](../../conception/application/mob-ab-c-avenant-6.md)) : tuiles de la feuille Applications aux logos de `shared/icones/modules` (`navigation/logosModules.js`, `LocalSvg`) ; signature de l'annonce en bloc final (`annonces/signature.js`) ; pièces jointes à l'appui sur données mobiles (`apercu/reseau.js`, seul `NONE` vaut hors ligne ; réglage « Toujours télécharger » au Compte, `ui/reglagePieces.js`), reprise par plage au point d'entrée `telechargerFichierEvenement` (moteur `documents/fichiers.js`, `If-Range`, un renouvellement sur 401) ; copies de l'aperçu dans `cache/apercu/<empreinte de l'école>/<compte>` (`apercu/dossier.js`, titulaire gardé dans `planner.cache.titulaire`), `cache/apercu` et `cache/bibliotheque` effacés à la déconnexion ; les deux affiches (événement, annonce) passent par `ui/AfficheGardee.jsx` et ne se lisent que depuis la copie locale.
- **Lot 13m** (MOB-13, [plan](../../conception/application/mob-ab-c-lot-13m-projets.md)) : Applications › Projets, en Études après Cours (icône Lucide `folder-kanban` ; tuile cachée sur un 404 sans code, `sonderProjets`) ; liste des projets de filière publiés (`GET /api/projets-filiere`, 20 par page) et fiche (encadrant, description en texte simple, jalons triés par date, pièces) dans `app/projets/index.jsx` et `app/projet/[id].jsx` ; lecture dans `projets/lire.js`, appels dans `projets/api.js` (liste et fiches gardées dans `planner.cache.projets` et `planner.cache.projet-<id>`, fiche effacée sur 404) ; pièces par le moteur de reprise dans le dossier isolé de l'aperçu (`projets/fichiers.js`, source `projet` de `app/apercu.jsx`) ; `PiecesJointes` reçoit la copie et la route de l'écran. Textes en fr et en (pas d'arabe dans le mobile).
- **NativeWind, deux pièges** : `text-end` est ignorée et `border-s` est mal rendue. Écrire `items-end` sur le parent, et `style={{ borderStartWidth: 1 }}` ; `proprietes-logiques.test.js` le vérifie.
- **Pas encore fait** : l'essai sur un vrai téléphone (ME-11).
- **Appel à la main hors ligne** (MOB-08, [conception](../../conception/application/mob-08-appel-hors-ligne.md)). Le pilote web prépare une séance sur un appareil de confiance. Le navigateur chiffre la liste et les choix dans IndexedDB, avec une clé en mémoire liée au compte. Au retour du réseau, il envoie le lot enregistré, présente le reçu ou les écarts et purge la liste après acceptation. Les routes et la migration 0089 sont communes au futur parcours natif.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| MOB-01 | Essai sur un vrai téléphone (Android d'entrée de gamme), noté dans la recette | ME-11 | 3 | S | — | à faire |
| MOB-02 | Rôle enseignant : emploi du temps, appel, classes ; `b/v4-application` abandonnée le 7 déc. (ses commits sont V-1 à V-4, rien du rôle enseignant) : MOB-02 part de `main` | M-1 à M-3 | 3 | L | — | à faire |
| MOB-03 | Thème neutre et thème de l'école ; **choisir le téléphone de référence** et mesurer l'ouverture (moins de 2 s, EP-3) | SN-1 (application) | 2 | M | UIX-01 | à faire |
| MOB-04 | Trouver son école : par adresse ou par code | ME-8 réduit | 5 | M | PLA-10, MOB-07 | reporté |
| MOB-05 | Espace parents : enfants, emploi du temps, absences, notes, frais ; notifications par plages et résumés, envoyées par COM (EP-7) | F-15 | 6 | L | ADM-05, VSC-03, VSC-04, FIN-01, COM-01 | à faire |
| MOB-06 | Emploi du temps lisible hors ligne (EP-3) | F-15 | 3 | M | — | à faire |
| MOB-07 | Adresse de l'API qui n'est plus figée à la construction (une application pour toutes les installations) | I-12 | 3 | M | — | codée sur `feat/mob-07-adresse-api` ([plan](../../conception/application/mob-07-adresse-api.md)) ; relecture du chef attendue |
| MOB-08 | Appel à la main sans réseau, sur le web puis sur le téléphone de l'enseignant, envoyé au retour du réseau avec l'heure de saisie. Le QR reste en ligne (N2, synthèse des concurrents) | — (décision du chef du 21 nov.) | 3 | M (provisoire) | M-1 pour le pilote web ; MOB-02 pour le natif | serveur et pilote web sur `feat/mob-08-appel-hors-ligne`, à relire |
| MOB-09 | pdf.js servi par l'application, et non plus chargé depuis cdnjs à l'ouverture d'un PDF sur Android (`mobile/src/documents/Lecteur.jsx:15`) : plus aucun envoi vers un tiers à la lecture d'un document (EP-13, décision du 16 nov. ; numérotée MOB-08 le 16 nov., renumérotée le 21 nov.) | — | libre | S | — | codée sur `feat/mob-09-pdfjs-local` ([plan](../../conception/application/mob-09-pdfjs-local.md)) ; essai en mode avion et relecture attendus |
| MOB-10 | Rôle de la scolarité et de la direction sur le téléphone : valider un report, voir les absences du jour, prévenir une classe | — | 6 | M | MOB-02, COM-01 | à faire |
| MOB-11 | Premier accès (mot de passe provisoire) et mot de passe oublié depuis le téléphone seul | — (décision rouverte 28 nov.) | 3 | M | — | codé, PR à ouvrir (`feat/mob-11-ecrans`) |
| MOB-15b | Charte du téléphone : pas de 4 et 12 px (`espace-0-5`, `espace-1-5`, hors du site), texte courant à 17 px, couleurs de la scène des jeux et leurs paires de contraste dans `shared/charte/jetons.json` (version 7) ; les lots 2 et 12 de Cursor les appliquent ([plan](../../conception/application/mob-15b-charte-telephone.md)) | — (réponses 2 et 9 du chef à l'audit MOB-15, 11 déc.) | 3 | S | MOB-15 | codée sur `feat/mob-15b-charte-telephone`, PR à ouvrir |

## Critères de « terminé »

- **MOB-01** : connexion, emploi du temps, scan d'appel, notification reçue ; captures dans la recette.
- **MOB-03** : la mesure de départ et la mesure après sont notées pour le téléphone de référence.
- **MOB-06** : en mode avion, la semaine en cours reste lisible, avec la date de la dernière mise à jour.
- **MOB-07** : la même construction se connecte à deux installations différentes.
- **MOB-08** : en mode avion, l'enseignant fait l'appel de sa séance ; au retour du réseau, les présences arrivent au serveur avec l'heure de la saisie, sans doublon ni perte, et un conflit avec un appel fait entre-temps sur le site est montré, pas écrasé.
- **MOB-09** : un PDF s'ouvre sur Android en mode avion ; aucune adresse externe dans `Lecteur.jsx` ; la liste des envois sortants est à jour.
- **MOB-11** : un étudiant change un mot de passe provisoire et termine un oubli (avec e-mail) **dans l'application**, sans passer par le site ; un compte sans e-mail obtient un provisoire via l'administration puis le change dans l'app.
- **Toute publication dans un magasin** (App Store, Google Play) : les fiches « confidentialité » décrivent ce que l'application collecte vraiment, et sont relues avant l'envoi (décision du 15 nov.).

## Exigences produit

EP-3, EP-7, EP-11, EP-13.

## Références

- [mobile/README.md](../../../mobile/README.md)
- Archives : [espace enseignant, M-1 à M-3](../../archives/plans/espace-enseignant.md), [conception de V0, ME-11](../../archives/plans/planner-multi-etablissements/conception-v0-groupe-b.md)
