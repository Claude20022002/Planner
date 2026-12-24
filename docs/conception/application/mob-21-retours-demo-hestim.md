# MOB-21 · Retours de la démo HESTIM du 22 décembre — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · suite du [bilan du 22 déc.](../mobile/bilan-mob-2026-12.md) (PR #598) |
| Branche | `etude/mob-presentation` (plan) ; une branche par lot ensuite (§ 9) |
| Rédigé par | le coordinateur (session Claude), le 22 déc. 2026, après l'essai du chef sur son iPhone (Expo Go, base de démo locale, identité HESTIM) |
| **Validé** | réponses du chef le 22 déc. (outil de questions, vers 21 h), § 3 ; **tranche A visée par le coordinateur** le 22 déc. à 21 h 16 (S et M sans migration ni enjeu de sécurité, choix de produit tranchés par le chef) ; **tranche B validée par le chef** le 22 déc. à 21 h 20, avec ses trois migrations (0125, 0126, 0127) ; **B3 sans migration**, décision du chef le 22 déc. à 23 h 21 : 0127 est libéré |

## 1. Objet et critère de « terminé »

Le chef a essayé l'application de l'étudiant le 22 déc. au soir et a fait huit retours. Ce plan les traite en deux tranches :

- **Tranche A** (sans migration) : prête avant la présentation de l'application.
- **Tranche B** (migrations) : vient ensuite.

Une tranche est terminée quand trois conditions sont remplies :

- chaque lot passe ses tests ;
- il est relu par le coordinateur et fusionné ;
- le chef l'a revu sur son téléphone avec les comptes fictifs de la base de démo (étudiant et enseignant).

## 2. Ce qui existe

Relevé sur `origin/main` `71a07faf`.

| N° | Retour du chef | Ce qui existe | Écart |
|---|---|---|---|
| R1 | Logo de l'école absent | Le badge lit `GET /api/etablissement/logo` (`mobile/src/ecole.js:104`) | **Corrigé le 22 déc., hors code.** L'image de la base de démo était abîmée (sauvegarde du 10 déc. réencodée en texte). Le vrai PNG a été rechargé. Rien à coder. |
| R2 | Projets : impossible de déposer son rapport ou ses livrables | Le téléphone lit les projets et leurs pièces (`mobile/src/projets/`, lot 13m). Le serveur sait recevoir un rendu (`backend/routes/livrablesProjetsFiliereRoutes.js`, `PUT` de `MON_RENDU`, VSC-15b, #567). | Aucun écran d'envoi sur le téléphone. |
| R3 | Demande de document : une liste déroulante des documents | Le catalogue s'affiche en boutons à cocher (`mobile/src/app/documents/demander.jsx:73`), « Autre document » compris | Remplacer les boutons par une liste déroulante. |
| R4 | Le suivi d'une demande doit se repérer facilement | La liste montre l'état en un mot (`mobile/src/app/documents/index.jsx:26`). La frise des étapes n'apparaît qu'en ouvrant la demande (`mobile/src/app/demandes/[id].jsx:24`). | L'étape en cours ne se voit ni en un coup d'œil sur la liste, ni depuis l'accueil. |
| R5 | Des coefficients à la place des crédits ; certains modules ont plusieurs matières | La base connaît coefficients et crédits par unité et par module (migrations 0119 et 0122). Le téléphone n'affiche que les crédits (`mobile/src/etudes/notesPubliees.jsx:95`, `phrasesResultat.js:49`). | Il manque un réglage par école et l'affichage des coefficients, avec les matières de chaque module. |
| R6 | Offres de stage : un bouton qui invite à postuler, pas « Garder » ; pas de montant | La carte a un signet « Garder » (`mobile/src/stage/CarteOffre.jsx:36`) et montre la gratification, qui sert aussi de filtre (`mobile/src/stage/offres.js:6`). L'offre a déjà `lien_candidature` et `contact_email` (`backend/models/OffreStage.js:29`). | Mettre « Postuler » et retirer le montant. |
| R7 | La déclaration de stage sert au suivi par l'école et l'encadrant, pas au récit d'expérience | « Mon stage » (`mobile/src/app/stage/moi/`) porte entreprise, poste, missions, tuteur, convention et présence : c'est déjà le suivi. Le récit d'expérience est un autre écran (« Partager mon stage », `mobile/src/app/stage/partager.jsx`). | La base n'a **pas d'encadrant de l'école**, seulement le tuteur de l'entreprise. |
| R8a | En Wi-Fi, voir les supports des annonces et des cours sans les télécharger | En Wi-Fi, seule l'affiche d'une annonce se télécharge d'office (`mobile/src/apercu/reseau.js:13`). Pièces jointes et supports de cours demandent un appui, puis s'ouvrent dans `/apercu` (pdf.js local, MOB-09). | Il manque l'aperçu dans la page, en Wi-Fi. |
| R8b | Les annonces de l'école signées comme dans les e-mails | La signature montre le nom et le rôle (`mobile/src/annonces/signature.js`, avenant 6, lot 13j). Le fichier note déjà que fonction et service manquent au schéma. | Il manque une signature par service. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef (22 déc.) | Bloque |
|---|---|---|---|---|
| 1 | Que fait « Postuler » ? | Ouvrir `lien_candidature`. Sans lien, préparer un e-mail à `contact_email`. Sans aucun des deux, le bouton est absent et la carte dit comment postuler. | **Lien ou e-mail** | A2 |
| 2 | Que montre le téléphone à la place des crédits ? | Un réglage par école : crédits ou coefficients. Pour HESTIM, le coefficient de chaque module, et ses matières avec leur moyenne et leur coefficient. | **Réglage par école** | B1 |
| 3 | Que contient la signature d'une annonce ? | L'administration écrit une signature par service (nom du service, école, téléphone, e-mail). L'auteur la choisit en publiant. | **Signature par service** (migration) | B2 |
| 4 | Comment s'affichent les supports en Wi-Fi ? | La première page du PDF, ou l'image, dans l'annonce ou le cours. Un appui l'ouvre en plein écran. Rien ne change sur données mobiles. | **Aperçu dans la page** | A4 |
| 5 | Faut-il un encadrant de l'école pour le stage ? | L'administration nomme un enseignant encadrant par stage. L'étudiant le voit dans « Mon stage », et l'encadrant suit le stage sur le site. | **Oui, avec migration** | B3 |
| 6 | Que faut-il avant la présentation ? | La tranche A (sans migration), puis la tranche B. | **Sans migration d'abord** | ordre |
| 7 | Qui code ? | Écrans du téléphone : l'agent de Cursor. Serveur et migrations : Codex. Relecture : le coordinateur. | **Répartis** | § 9 |
| 8 | Montant d'une offre | Aucun montant sur le téléphone, ni sur la carte ni dans la fiche. Le filtre par gratification disparaît aussi. | « on n'affiche pas de montant » (retour du chef) | A2 |
| 9 | Forme de la liste des documents | Une liste déroulante (feuille de choix native) avec « Autre document » en dernier. Le libellé libre n'apparaît que pour « Autre ». | « liste déroulante » (retour du chef) | A3 |

## 4. Solution

### Tranche A, sans migration (avant la présentation)

- **A1 · Livrables de projet** (R2). La fiche d'un projet affiche « Déposer mon rendu » quand le serveur l'autorise.
  - L'envoi utilise la route existante (`PUT` de `MON_RENDU`), avec le même moteur de fichiers que les justificatifs : choix du fichier ou photo, taille affichée, refus du serveur montré tel quel.
  - L'étudiant voit ensuite son rendu déposé et sa date.
  - Pour un projet en équipe, c'est la règle du serveur qui décide qui peut déposer.
  - Écriture en ligne seulement.
- **A2 · Postuler** (R6, questions 1 et 8). Le signet « Garder » quitte la carte : « Mes offres gardées » est retiré du téléphone, et ses données locales sont effacées à la mise à jour.
  - La carte et la fiche ont un bouton principal « Postuler ». Il ouvre `lien_candidature` dans le navigateur, sinon un e-mail prérempli à `contact_email` (objet : poste et entreprise).
  - Aucun montant n'est affiché, et le filtre par gratification disparaît.
- **A3 · Liste déroulante des documents** (R3). Un champ « Document demandé » ouvre une feuille de choix avec le catalogue de l'école, puis « Autre document ». Le reste du formulaire ne change pas.
- **A4 · Aperçu en Wi-Fi** (R8a, question 4). Quand `modeTelechargement` vaut `auto` :
  - la première pièce d'une annonce et chaque support d'un cours montrent une vignette dans la page (image réduite ; pour un PDF, la première page rendue par le pdf.js local de MOB-09) ;
  - un appui ouvre `/apercu`, comme aujourd'hui ;
  - le poids reste affiché, et sur données mobiles le comportement actuel est gardé (appui, poids annoncé).
- **A5 · Étape de la demande visible** (R4).
  - Sur la liste, chaque demande montre son étape en pastilles (« Reçue → En préparation → Prête → Remise ») avec l'étape en cours nommée.
  - Une demande prête à retirer passe en tête de liste.
  - L'accueil montre une carte « Demande en cours » tant qu'une demande n'est pas close.
  - Les états viennent du serveur ; rien n'est déduit sur le téléphone.

### Tranche B, avec migrations (après la présentation)

- **B1 · Crédits ou coefficients** (R5, question 2).
  - Un réglage de l'école choisit ce qu'affichent les résultats : `credits` (défaut) ou `coefficients`. Il est stocké dans `ConfigurationEtablissement`, modifiable par l'administration sur le site, et renvoyé par `GET /api/etablissement`.
  - En mode `coefficients`, le téléphone et le site montrent le coefficient de chaque module (unité), puis ses matières avec leur moyenne et leur coefficient.
  - Les règles de VSC-08 et de son avenant (0122, chef, 16 déc.) tiennent dans les deux modes : les notes d'épreuve publiées restent lisibles comme aujourd'hui (détail et vue « Par date »), jamais le rang. B1 ne change que ce qui s'affiche : coefficients à la place des crédits, lus dans la maquette liée à la publication, sans aucun recalcul (correction du coordinateur, 22 déc., après la question de Codex).
- **B2 · Signatures par service** (R8b, question 3).
  - Une table des signatures de l'école : service, texte de la signature, téléphone et e-mail facultatifs, active ou non.
  - L'administration les gère sur le site. L'auteur choisit l'une de celles de son service en publiant une annonce de l'école.
  - L'annonce garde une copie de la signature au moment de la publication : la modifier ensuite ne change pas les annonces passées.
  - Le téléphone l'affiche sous le texte, à la place du rôle. Sans signature choisie, on garde l'affichage actuel (nom et rôle).
- **B3 · Encadrant de l'école** (R7, question 5).
  - **L'encadrant existe déjà** (constat du coordinateur, 22 déc.) : c'est le référent enseignant de la convention, `ConventionStage.referent_id_user` (STA-02, lot 2). L'administration le pose par `POST /api/conventions-stage/:id/referent`, et il lit déjà sur le site les stages qu'il encadre (vue `referent`, jalons, remises). **Aucune migration** (chef, 22 déc. à 23 h 21).
  - Ce qui manque : l'étudiant ne reçoit pas son référent. La réponse de sa convention gagne `referent: { nom, email } | null`, l'e-mail étant celui du compte de l'école.
  - L'étudiant le voit dans « Mon stage » (nom, e-mail de l'école, bouton pour écrire).
  - Les droits de lecture de l'encadrant restent ceux du suivi de stage existant (STA) : rien ne change.

## 5. Fichiers créés ou modifiés (prévus)

| Lot | Fichiers (relatifs à la racine) | Qui |
|---|---|---|
| A1 | `mobile/src/projets/depot.js` (créé), `mobile/src/app/projet/[id].jsx`, `mobile/src/projets/textes.js`, `mobile/__tests__/projets-depot.test.js` | Cursor |
| A2 | `mobile/src/stage/CarteOffre.jsx`, `mobile/src/stage/offres.js`, `mobile/src/stage/PanneauFiltres.jsx`, `mobile/src/stage/postuler.js` (créé), `mobile/src/stage/offresGardees.js` (retiré), écrans de `mobile/src/app/stage/offres/`, `mobile/src/i18n.js`, tests | Cursor |
| A3 | `mobile/src/app/documents/demander.jsx`, un composant de choix dans `mobile/src/ui/` si aucun n'existe, tests | Cursor |
| A4 | `mobile/src/apercu/Vignette.jsx` (créé), `mobile/src/app/annonce/[id].jsx`, `mobile/src/app/cours/[classe].jsx`, tests | Cursor |
| A5 | `mobile/src/app/documents/index.jsx`, `mobile/src/accueil/` (carte), tests | Cursor |
| B1 | migration (numéro à réserver), `backend/models/ConfigurationEtablissement.js`, `backend/services/etablissement/identite.js`, réponse des résultats, écran de l'identité sur le site, puis `mobile/src/etudes/` | Codex (serveur et site), Cursor (téléphone) |
| B2 | migration, modèle et routes des signatures, rédaction d'annonce sur le site, `mobile/src/annonces/signature.js` | Codex, puis Cursor |
| B3 | `backend/services/stages/conventions.js` (réponse de l'étudiant), l'association du référent si elle manque, tests ; puis `mobile/src/stage/convention.js` et `mobile/src/app/stage/moi/` | Codex, puis Cursor |

Chaque fichier reste sous 300 lignes, et commence par son commentaire de rôle.

## 6. Données et migration

- **Tranche A** : aucune migration, aucun droit nouveau. Les routes existantes suffisent : rendu des livrables, offres, demandes, supports.
- **Tranche B** : deux migrations, **0125** (B1) et **0126** (B2), validées par le chef le 22 déc. B3 n'en a pas : 0127, réservé d'abord, est libéré (chef, 22 déc. à 23 h 21). Valeurs par défaut :
  - B1 : `credits` ;
  - B2 : aucune signature ;
  - B3 : sans référent posé, `referent` vaut `null` et « Mon stage » ne montre rien de plus.

  Aucune école ne change de comportement sans son réglage.

## 7. Sécurité, isolation et exigences produit

- **A1** : le serveur contrôle le projet, l'équipe et le droit de dépôt, et le téléphone montre ses refus.
- **A2** : le lien de candidature s'ouvre dans le navigateur du téléphone, jamais dans une vue intégrée à l'application. Seules les adresses `https://` et `mailto:` sont acceptées ; les autres sont ignorées.
- **A4** : l'aperçu reste dans le dossier isolé de l'aperçu (école, compte) et passe par pdf.js local (EP-13 : aucun envoi caché).
- **B2** : seule l'administration écrit les signatures, et la copie gardée dans l'annonce ne contient que le texte publié.
- **B3** : l'encadrant ne lit que les stages qu'il encadre.
- **Pour tous les lots** :
  - textes en français et en anglais (l'arabe vient plus tard, décision du 22 déc.) ;
  - cibles de 44 × 44, à 320 px et à 200 % ;
  - lecteurs d'écran : chaque bouton nommé, l'étape de la demande dite en toutes lettres ;
  - comptes fictifs seulement.

## 7 ter. EP-18

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| A. Élève sans téléphone | Rendu, demande, candidature et suivi restent possibles sur le site ou au guichet | Rien ne change côté site en tranche A |
| B. Réseau lent ou coupé | A4 ne charge rien d'office hors Wi-Fi. A1 annonce le poids avant l'envoi, et un envoi coupé est signalé et peut être relancé. A5 se lit depuis le cache, avec l'heure de mise à jour. | Tests du mode `appui`, essai en mode avion |
| C. Matériel de l'école | Sans objet | — |

## 8. Tests

- **Un test par lot, qui échoue sans le code** (prouvé dans le rapport de l'agent) :
  - A1 : envoi, refus 403 et 413, réseau coupé ;
  - A2 : lien, puis e-mail, puis aucun des deux ; montant absent ;
  - A3 : choix « Autre » et libellé requis ;
  - A4 : vignette seulement en mode `auto` ;
  - A5 : étape et ordre de la liste.
- Contrôles à chaque lot : Jest du mobile (`--ci --maxWorkers=4 --forceExit`), `npx eslint src`, `verifier-neutre`.
- Revue du chef sur l'iPhone (Expo Go) avec les comptes de démo, puis captures sans donnée réelle.

## 9. Étapes de livraison

| Ordre | Lot | Agent | Branche |
|---|---|---|---|
| 1 | A2, A3 (courts) | Cursor | `feat/mob-21-a2-a3-postuler-documents` |
| 2 | A5 | Cursor | `feat/mob-21-a5-suivi-demandes` |
| 3 | A1 | Cursor | `feat/mob-21-a1-livrables` |
| 4 | A4 | Cursor, ou Claude si Cursor est pris | `feat/mob-21-a4-apercu-wifi` |
| 5 | B1 (0125), puis B2 (0126), puis B3 (sans migration) : serveur, migration et site ; le schéma exact est écrit en tête de la PR | Codex | `feat/mob-21-b1-coefficients`, `feat/mob-21-b2-signatures`, `feat/mob-21-b3-encadrant` |
| 6 | Écrans du téléphone de B1, B2 et B3 | Cursor | une branche par lot, après chaque lot de Codex |

Les lots A touchent des fichiers distincts. Seul `mobile/src/i18n.js` est commun, et c'est le coordinateur qui l'intègre s'il y a conflit.

## 10. Risques et retour arrière

- **A2** retire une fonction (offres gardées). Si le chef veut la garder, le signet revient en action secondaire.
- **A4** ajoute du rendu pdf.js dans des listes, avec un risque de lenteur. Une seule vignette se rend à la fois, une vignette rendue est gardée en cache, et l'ouverture à froid est mesurée avec MOB-03.
- **Retour arrière** : chaque lot est une PR à part, qu'on peut annuler.

## 11. Hors périmètre

- Une candidature déposée dans Planner (CV, lettre, suivi par l'entreprise) : refusée le 22 déc.
- Le rang (VSC-08), et tout changement de l'accès aux notes d'épreuve décidé le 16 déc.
- L'iPhone en construction autonome (décision du 22 déc. : Android d'abord).
- Les notifications (première version sans notifications).
