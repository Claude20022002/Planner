# Audit des actions gratuites — espace enseignant

Relevé lu dans le code de `doc/espace-enseignant-audit`, base `main` `25a3794a`. Aucun serveur, aucun navigateur. Les clics sont **déduits** du menu (`frontend/src/components/layouts/navigation.jsx`) et des boutons des pages, pas observés à l'écran.

**Accueil.** Enseignant : `/dashboard/enseignant`. Étudiant : `/dashboard/etudiant`. Mobile étudiant : onglet Tableau. L'application **refuse tout rôle autre qu'étudiant** (`mobile/src/auth/AuthContext.jsx`, l. 63-66) : chaque action enseignant est **site seul**.

**Rôles.** `Users.role` vaut `admin`, `enseignant` ou `etudiant` (`backend/models/Users.js`, l. 33). Pas de parent.

**Interrupteurs lus** (défaut dans le code ; la valeur réelle du serveur n'a pas été lue) :

| Interrupteur | Défaut dans le code | Effet |
|---|---|---|
| `shared/fonctions.js` `DEVOIRS_ACTIFS` | `false` | masque les devoirs |
| `DEVOIRS_ACTIFS` (env., `devoirsActifs.js`) | ouvert seulement si `"true"` | routes devoirs en 503 |
| `ANNONCES_ENSEIGNANTS_ACTIVES` (les deux) | `false` / pas `"true"` | pas d'annonce d'enseignant à sa classe |
| `classquiz_actif` (`fonctionnalites.js`) | par école | ClassQuiz ; une install neuve est éteinte (module QUI) |
| `sondages_actifs` | `false` (migration 0059) | sondages en 403 |
| `APPEL_HORS_LIGNE_CLES` | absent ⇒ indisponible | appel hors ligne |
| `IA_CLE` | absente ⇒ IA éteinte | quiz depuis un fichier |
| `QUIZ_DANS_L_APPLICATION` | `false` | le quiz s'ouvre dans le navigateur du téléphone |

`shared/fonctions.js` ne vend rien : il masque. `services/planning/droits.js` distingue l'admin et le responsable de filière, pas un module payant.

## Détail

### Enseignant

**Voir son emploi du temps — existe, site.** Le tableau montre aujourd'hui et le jour suivant, 0 clic (`EnseignantDashboard.jsx`, l. 130-134). La semaine : menu, 1 clic, `/emploi-du-temps/enseignant`, `GET /api/emplois-du-temps/enseignant/:id`. Mobile enseignant : absent (rôle refusé). Pas bridé. Reste dans Planner. Manque : lecture hors ligne côté enseignant (MOB-02, MOB-06). Module EDT.

**Donner ses disponibilités — existe, site.** Menu « Mon service » puis onglet Disponibilités : 2 clics, `/disponibilites`, `GET/POST /api/disponibilites` (`Disponibilites.jsx`, `disponibiliteRoutes.js`). Pas bridé. Planner. Le moteur qui les lit est Planification, pas cette action. Module EDT.

**Demander un report — existe, site.** 1 clic depuis la séance du tableau (`EnseignantDashboard.jsx`, l. 156-163) vers `/demandes-report?seance=`. Sinon Mon service, onglet Reports : 2 clics. `POST /api/demandes-report`. Pas bridé. L'admin traite (`/gestion/demandes-report`). Module EDT.

**Appel QR — existe, site ; scan étudiant mobile.** Séance du jour : 1 clic, `/appel/:id` (`Appel.jsx`, l. 34-39). `POST /api/presences/seances/:id/ouvrir`, `GET …/code` (QR 30 s). Pas d'interrupteur. Le QR reste dans Planner. Module EDT (écran) ; le plan parcours le met dans l'action gratuite, le suivi d'établissement dans Suivi.

**Appel après coup — existe, site.** Saisie manuelle puis clôture du lendemain au 7e jour (`apresCoup.js`, l. 12-20, `DELAI_APRES_COUP_JOURS = 7`). Chemin : Mes classes (1), carte (2), onglet Appel (3), séance (4). `POST /api/presences/seances/:id/apres-coup`. Pas bridé. Planner. Module EDT.

**Appel hors ligne — partiel, site.** Routes `POST /api/presences/seances/:id/hors-ligne/preparer|deverrouiller|envoyer` (`appelHorsLigneRoutes.js`). Bouton dans l'onglet Appel (`OngletAppel.jsx`, l. 65) : 4 clics. **Bridé** par `APPEL_HORS_LIGNE_CLES` (`repereHorsLigne.js`, l. 46) : sans la variable, `disponible` est faux. Pas sur le mobile (MOB-08 : pilote web ; le natif enseignant n'existe pas). Planner. Module MOB / EDT.

**Envoyer un support — existe, site.** Mes classes (1), carte (2) : onglet Supports par défaut (`EspaceClasse.jsx`, l. 21-26). `POST /api/classes/:idCours/:idGroupe/fichiers` (ou `/sections-cours/:id/fichiers`). Le serveur **transmet le fichier à StudyLib** sans le lire (`studylib.js`, l. 6-9, plafond annoncé 20 Mo, `TAILLE_MAX_DEPOT`). L'utilisateur reste sur la page Planner ; le menu « Bibliothèque » ouvre `/biblio/documents`, **autre application, même origine** (`shared/espaces.js`, l. 19-25). Formats : voir plus bas. Module COU (dépôt) ; fichiers : BIB.

**Créer un devoir et le corriger — partiel, éteint.** Le code note un quiz ClassQuiz, pas un fichier (`devoirRoutes.js`, l. 16-17). `DEVOIRS_ACTIFS` est `false` des deux côtés : menu et routes fermés. L'écran n'affiche le bouton que si ClassQuiz est aussi allumé (`MesClasses.jsx`, l. 58-59). 0 écran utile aujourd'hui. Corriger un **quiz** Studio, lui, existe : `/studio-quiz/passations/:id` (`Resultats.jsx`). Manque : rendu de fichier, COU-02. Module COU.

**Créer un quiz — existe, site.** Menu « Mes quiz », 1 clic, `/studio-quiz`. Créer : 2e clic (`MesQuiz.jsx`). Diffuser (direct ou code) : encore un clic, routes `/api/studio-quiz`. Reste dans Planner. ClassQuiz n'est plus la destination (`espaces.js`, l. 7) ; l'import ClassQuiz n'apparaît que si `classquiz_actif` (`MesQuiz.jsx`, l. 163). L'ancienne route `POST /api/quiz-ia/…/creer` écrit encore dans ClassQuiz (`quizIaRoutes.js`, l. 21) ; l'écran « Mes quiz » appelle `/api/studio-quiz/ia/generations` (`studioApi.js`, l. 53). Mobile enseignant : absent. Module QUI.

**Quiz depuis ses ressources — partiel, site.** Dialogue IA de « Mes quiz » : PDF, DOCX, PPTX seulement (`GenererIaDialog.jsx`, l. 114 ; `extraction.js`, l. 13 et 23-26), 20 Mo. Pas Excel, pas MP4. **Bridé** sans `IA_CLE` (`services/ia/client.js`, l. 7). Le fichier part au fournisseur d'IA, pas vers un autre site pour l'enseignant. Un média MP4 peut s'ajouter à une question (20 Mo, `medias.js`, l. 35-48) : ce n'est pas un quiz tiré de la vidéo. Module QUI + IAG.

**Lancer un jeu en classe — existe, site.** Menu Jeux, 1 clic, `/jeux` ; bouton Lancer, 2e clic (`Jeux.jsx`, l. 256-259). `POST /api/sessions-jeu` puis QR. Planner, pas ClassQuiz (`jeuxRoutes.js`, l. 18-19, phrase ancienne sur le quiz direct : le direct actuel est le Studio). Mobile enseignant : absent. Module JEU.

**Sondage — partiel, éteint par défaut.** Code : 4e onglet de la classe, 3 clics, `POST /api/classes/…/sondages` (`sondageRoutes.js`). Anonyme, choix, dépouillement papier. **Bridé** : `sondages_actifs` défaut `false`. Planner. Ce n'est pas un avis « cours / module / personne ». Module COU (COU-01 fait, interrupteur d'école).

**Avis des étudiants (cours, module, lui-même) — absent.** Aucune route ni écran de ce nom. Les « avis » du mobile sont des avis de **stage** (`mobile/src/app/stage/partager.jsx`). Manque : campagne sur son cours, et campagnes d'établissement (question 3 du parcours, Pilotage). Module PIL pour la campagne ; l'avis de sa classe n'a pas encore de fonction nommée.

**Demander un document — absent.** Aucune route de demande. DOC-01 est un plan visé, pas du code (`docs/plan/modules/DOC-documents-verifiables.md`). Module DOC.

**Signaler un problème de salle ou de matériel — absent pour l'enseignant.** Reloger une salle et l'écran Imprévus sont **admin** (`imprevuRoutes.js`, l. 19 et 29 : « les enseignants ne réservent pas de salle »). Pas de ticket matériel. L'enseignant peut déclarer **sa** absence (autre action, `Disponibilites.jsx` appelle `imprevuAPI`). Manque : notification simple, puis ticket Ressources (question 6 du parcours). Module RES, et COM pour l'envoi.

**Écrire à sa classe — partiel, éteint.** Annonces : `POST /api/annonces`, pièce PDF ou image, 5 Mo (`annonces.js`, `TAILLE_MAX_PIECE`). Menu masqué (`navigation.jsx`, l. 113) et envoi refusé sauf si les deux interrupteurs sont vrais. Exception lue : un **responsable de filière** écrit à sa filière même interrupteur fermé. Pas de fil de discussion (COU-04, à faire). Planner. Module COU / COM.

**Saisir les notes de sa classe — absent.** Aucune table de notes de classe. `NoteDocument` note un document de bibliothèque. Les notes de quiz Studio sont des copies, pas un carnet. VSC-08 et VSC-04 sont à faire. Module VSC.

### Étudiant

**Emploi du temps — existe, site et mobile.** Tableau : 0 clic (site et onglet Tableau). Semaine : 1 clic, `/emploi-du-temps/etudiant` ou onglet Semaine. `GET /api/emplois-du-temps/moi` (mobile). Cache de lecture si le réseau manque (`(onglets)/index.jsx`, l. 35-42). Pas bridé. Module EDT, MOB-06 pour le hors ligne complet.

**Scanner l'appel — existe, mobile seulement.** Onglet Scanner, 1 clic, `scanner.jsx` → `POST /api/presences/scanner`. Le serveur n'accepte que l'application (`presenceRoutes.js`, l. 57-60 : `X-Client: mobile`, Bearer, pas le cookie). Site : absent. Téléphone lié au compte. Planner. Module EDT / MOB.

**Recevoir les supports — existe, site et mobile.** Site : Mes cours (1), cours (2), `/mes-cours/:idCours/:idGroupe` (onglet supports seul, `EspaceClasse.jsx`, l. 26). Mobile : onglet Bibliothèque (1), cours (2), `cours/[classe].jsx`. Le fichier est servi depuis StudyLib ; l'écran est Planner. Même liste de formats que le dépôt. Module COU.

**Rendre un devoir — partiel, éteint.** `POST /api/devoirs/:id/rendu` répond 503. Page `/jeux/devoirs/:id` renvoie vers `/jeux` si `DEVOIRS_ACTIFS` est faux (`DevoirJouer.jsx`, l. 143). Mobile : `devoir/[id].jsx` redirige vers `/`. Pas de dépôt de fichier. Module COU-02.

**Quiz ou jeu — existe, site et mobile.** Site : menu Quiz, 1 clic, `/quiz` (code ou `/quiz/code/:code`). Un code de jeu repart vers `/jeux/…` (`studio/Quiz.jsx`, l. 90). Mobile : Scanner, 1 clic ; le joueur natif est coupé, la partie s'ouvre dans le **navigateur** (`QUIZ_DANS_L_APPLICATION`, `mobile/src/quiz/ouvrir.js`). Ce navigateur reste l'adresse Planner, pas ClassQuiz. Module QUI / JEU.

**Répondre à un sondage — partiel, éteint par défaut.** Si l'école a allumé les sondages : au-dessus des supports (`EspaceClasse.jsx`, l. 70), donc Mes cours (1) + cours (2). Mobile : en tête de `cours/[classe].jsx`. `POST /api/sondages/:id/reponse`. Sinon 403. Module COU.

**Donner son avis — absent.** Même trou que côté enseignant. Le partage de stage n'est pas un avis de cours. Module PIL / COU.

**Demander un document — absent.** Module DOC.

### Parent

**Emploi du temps et annonces de son enfant — absent.** Pas de rôle, pas d'écran, pas de route. Les annonces visent `etudiant` ou `enseignant` (`annonces.js`, l. 126), jamais un parent. MOB-05 et VSC-02 sont à faire (étape 6). Module VSC / MOB / COM.

## Formats (lus)

| Usage | Types | Taille |
|---|---|---|
| Support de classe, sélecteur | `.pdf .doc .docx .ppt .pptx .xls .xlsx .odt .odp .ods .txt .csv .zip .png .jpg .jpeg .webp` (`ZoneDepot.jsx`, l. 8-10). **Pas de MP4.** | 20 Mo côté page ; le serveur refuse un `Content-Length` au-dessus de 21 Mo |
| Quiz généré depuis un fichier | PDF, DOCX, PPTX | 20 Mo (`extraction.js`) |
| Média d'une question de quiz | image ; audio ; MP4 ou WebM | 5 Mo, 10 Mo, 20 Mo (`medias.js`, l. 48) |
| Pièce d'annonce | PDF, PNG, JPEG, WebP | 5 Mo |

Le commentaire de `ZoneDepot.jsx` attribue cette liste à StudyLib (`StoreClassDocumentRequest`). **Le code StudyLib n'est pas dans ce dépôt** : la liste réellement appliquée par StudyLib n'a pas été relue. Excel est accepté comme **support**, pas comme **source de quiz**.

## Tableau de synthèse

État : **E** existe, **P** partiel, **A** absent. Mobile enseignant : toujours non (rôle refusé).

| Action | Qui | État | Où | Clics | Bridé | Autre site | Manque |
|---|---|---|---|---|---|---|---|
| Emploi du temps | ens. | E | site | 0 / 1 | non | non | MOB-02 |
| Disponibilités | ens. | E | site | 2 | non | non | — |
| Report | ens. | E | site | 1 | non | non | — |
| Appel QR | ens. | E | site | 1 | non | non | — |
| Appel après coup | ens. | E | site | 4 | non | non | — |
| Appel hors ligne | ens. | P | site | 4 | clé env. | non | MOB-08 natif |
| Support | ens. | E | site | 2 | non | StudyLib (fichier) ; menu Bibliothèque | MP4, COU |
| Devoir + correction | ens. | P | code seul | — | devoirs + ClassQuiz | ClassQuiz si rallumé | COU-02 |
| Quiz | ens. | E | site | 2 | non | import ClassQuiz si allumé | — |
| Quiz depuis ressources | ens. | P | site | 2 | `IA_CLE` | fournisseur IA | Excel, MP4 ; IAG |
| Jeu en classe | ens. | E | site | 2 | non | non | — |
| Sondage | ens. | P | site | 3 | `sondages_actifs` | non | pas un avis ciblé |
| Avis cours / module / soi | ens. | A | — | — | — | — | PIL / à nommer |
| Demander un document | ens. | A | — | — | — | — | DOC-01 |
| Problème salle ou matériel | ens. | A | — | — | — | — | RES, COM |
| Écrire à sa classe | ens. | P | site | 1 si ouvert | annonces | non | COU-04 (fil) |
| Notes de la classe | ens. | A | — | — | — | — | VSC-08 |
| Emploi du temps | étu. | E | site + mobile | 0 / 1 | non | non | MOB-06 |
| Scanner l'appel | étu. | E | mobile | 1 | non | non | pas sur le site |
| Recevoir les supports | étu. | E | site + mobile | 2 | non | fichier StudyLib | — |
| Rendre un devoir | étu. | P | code seul | — | devoirs | ClassQuiz si rallumé | COU-02 |
| Quiz ou jeu | étu. | E | site + mobile | 1 | joueur natif coupé | navigateur Planner | — |
| Répondre au sondage | étu. | P | site + mobile | 2 | `sondages_actifs` | non | — |
| Donner son avis | étu. | A | — | — | — | — | PIL / COU |
| Demander un document | étu. | A | — | — | — | — | DOC-01 |
| EDT et annonces de l'enfant | parent | A | — | — | — | — | VSC-02, MOB-05 |

Aucune de ces actions n'est sur **une seule page** : le tableau, la classe, les quiz, les jeux et la bibliothèque sont des adresses distinctes. C'est lu dans les routes, pas une appréciation.

## Trois manques les plus gênants pour un enseignant

1. **Devoir.** Il ne peut ni donner un travail à rendre (fichier), ni le corriger : l'interrupteur est fermé, et le code restant ne connaît qu'un quiz ClassQuiz. Classroom et Moodle font cela tous les jours. Module COU-02.
2. **Écrire à sa classe.** L'annonce est dans le code et fermée par défaut. Sans elle, pas de message du cours. Module COU (rallumer EC-5) ; le fil de discussion reste COU-04.
3. **Notes de sa classe.** Aucune saisie. Les copies de quiz ne remplacent pas un carnet. Module VSC-08.

Tout de suite après : l'avis sur le cours (absent) et le signalement de salle (absent). Les sondages et l'appel hors ligne existent, mais un interrupteur les ferme tant qu'il n'est pas levé.

## Ce qui est supposé

- Les clics, déduits du code, pas comptés dans un navigateur.
- La valeur **en production** de `APPEL_HORS_LIGNE_CLES`, `IA_CLE`, `DEVOIRS_ACTIFS`, `ANNONCES_ENSEIGNANTS_ACTIVES`, `classquiz_actif` et `sondages_actifs` : seuls les défauts du dépôt sont lus.
- La liste réelle des types StudyLib : le commentaire de `ZoneDepot.jsx`, pas le code StudyLib.
- « Le plus gênant » compare au principe du 4 déc. (Classroom / Moodle), pas à une mesure d'usage.

## Questions au chef

1. **Devoirs.** Le code ClassQuiz reste-t-il éteint jusqu'à COU-02 (rendu de fichier), sans rallumer `DEVOIRS_ACTIFS` ? Proposition : oui.
2. **Annonces.** L'action gratuite « écrire à sa classe » rallume-t-elle les deux interrupteurs (`ANNONCES_ENSEIGNANTS_ACTIVES` et la variable serveur) ? Proposition : oui, annonce seule ; le fil de discussion attend COU-04.
3. **Notes.** Confirmer la question 2 du parcours : saisie des notes de sa classe gratuite, bulletins et jurys dans Évaluations (VSC-08) ? Proposition : oui. Aujourd'hui les deux sont absents.
4. **Appel hors ligne.** Le compter « fait sur le site » seulement lorsque `APPEL_HORS_LIGNE_CLES` est posée sur le serveur ? Proposition : oui ; le chef dit si la clé est posée en production. Le mobile enseignant attend MOB-02.
5. **Supports et quiz.** MP4 et Excel restent-ils hors du quiz généré (PDF, DOCX, PPTX, 20 Mo, si `IA_CLE`) ? Proposition : oui pour cette étape ; le MP4 comme support de classe est une question à part (le sélecteur ne l'accepte pas).
6. **Un seul site.** Le dépôt depuis la classe (fichier chez StudyLib, page Planner) compte-t-il comme « sans changer de page », et le menu Bibliothèque comme le module vendu ? Proposition : oui.
7. **Parent.** Aucun travail parent dans cet espace : VSC-02 et MOB-05, étape 6 ? Proposition : oui.
