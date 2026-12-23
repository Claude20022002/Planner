# MOB-23 · Les applications de l'enseignant sur le téléphone

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec [COU](../../plan/modules/COU-espace-de-cours.md) et [STA](../../plan/modules/STA-stages-alternance.md) pour les lots qui touchent le serveur |
| Branches | une par lot : `feat/mob-23-l1-classe-direct`, puis `feat/mob-23-l2-service`, etc. (§ 9) |
| Rédigé par | le coordinateur (session Claude), le 23 déc. 2026, après l'essai du chef sur son iPhone avec le compte enseignant de la démo |
| Migration | aucune pour le lot 1 ; l'avenant de MOB-22 (CV) entre dans 0128 ; le lot 7 (documents) dira la sienne |
| **Validé** | par le chef, le 23 déc. 2026 à 0 h 14 (outil de questions), avec Q11 à Q13 et l'avenant du CV dans 0128 |

## 1. Objet et critère de « terminé »

Sur le téléphone, l'enseignant n'a que trois onglets : Aujourd'hui, Semaine et Compte. MOB-02 lui avait retiré le scan et les applications, faute d'écrans pour lui. Le chef veut qu'il fasse depuis son téléphone l'essentiel de ce qu'il fait sur le site : gérer ses classes, lancer un quiz, suivre ses stagiaires, demander un report, se présenter à ses étudiants.

Le lot 1 est terminé quand, sur le compte enseignant de la démo :

- la barre montre **Aujourd'hui · Semaine · Applications · Compte** ;
- la feuille Applications de l'enseignant ouvre ses classes ;
- dans une classe, il dépose un support (fichier ou lien) dans la section Cours, TP ou TD, et le publie ;
- il écrit une annonce à la classe ;
- il lance un quiz ou un jeu en direct, et le code et le QR s'affichent en grand ;
- les tests du § 8 passent, et l'essai sur l'iPhone du chef réussit.

## 2. Ce qui existe

Le serveur sert déjà presque tout. Ce qui manque, ce sont les écrans du téléphone.

| Tâche de l'enseignant | Route du serveur | Écran du site | Téléphone |
|---|---|---|---|
| Voir ses classes | celle de la page `Mes classes` (`enseignantAPI`) | `/mes-classes` | rien |
| Déposer un support, le ranger, le publier | `POST /api/classes/:idCours/:idGroupe/fichiers` et `/liens`, sections, `POST /supports-cours/:id/publier`, `GET /supports-cours/:id/lecteurs` | espace de cours | rien |
| Écrire à la classe | `POST /api/annonces` (portée groupe, COU-12 : 20 avec courriel par jour) | `/annonces` | lecture seule (COU-12) |
| Lancer un quiz en direct | `POST /api/quiz-direct`, puis `suivante`, `fermer`, `classement`, `terminer` | Studio quiz | rien |
| Lancer un jeu | `POST /api/sessions-jeu` (QR et code) | `/jeux` | rien |
| Créer un quiz, avec l'IA ou à la main | `/api/studio-quiz` (banque, questions, `ia/generations` depuis un support) ; `/api/quiz-ia` | Studio quiz | rien |
| Formulaire à la classe, avec ses statistiques | sondages EC-9 : `POST /api/classes/:idCours/:idGroupe/sondages`, réponse, clôture, dépouillement | espace de cours | rien |
| Devoir à rendre, date limite, rendus, note et commentaire | `/api/devoirs` (quiz) et devoirs fichier (COU-02) ; **éteints** : `DEVOIRS_ACTIFS` et `DEVOIRS_FICHIER_ACTIFS` valent `false` | `/mes-classes` | rien |
| Projets de filière et leurs livrables | `/api/projets-filiere`, livrables (VSC-15) | projets | lecture côté étudiant (MOB-21 A1) |
| Son service, ses disponibilités, ses reports | `/api/services`, `/api/disponibilites`, `/api/demandes-report` | `/mes-services` | rien |
| Suivre ses stagiaires | conventions dont il est le référent (STA-05), suivi et remises | `/conventions-stage` | rien |
| Sa fiche pour ses étudiants | MOB-22, en cours chez Codex (0128) | Paramètres (MOB-22) | Compte (MOB-22) |
| Demander un document | `/api/demandes-documents` : **réservé aux étudiants** (`services/documents/demandes.js:26`) | — | étudiant seulement |
| Son CV | rien | rien | rien |
| Sa propre clé d'IA | rien : la clé est celle de l'installation | rien | rien |

Côté téléphone : `mobile/src/navigation/barre.js` (`ONGLETS_ENSEIGNANT`), `mobile/src/app/(onglets)/_layout.jsx` (pas de `FeuilleApplications` pour l'enseignant), `mobile/src/navigation/rubriques.js` (rubriques de l'étudiant). L'enseignant a déjà l'appel (`app/appel/[id].jsx`), la séance et le pilotage du direct (`app/quiz-direct/`, `app/jeu-direct/`), ouverts depuis Aujourd'hui.

## 3. Questions et réponses

| N° | Question | Réponse |
|---|---|---|
| Q1 | Quelles applications ? | Mes classes, Mon service (avec les demandes de report), Bibliothèque, quiz et jeux, les stages qu'il encadre (un ou plusieurs étudiants), les demandes de documents, et une partie Carrière (chef, 23 déc.). |
| Q2 | Où les ranger ? | Un onglet Applications, comme pour l'étudiant (chef, 23 déc.). |
| Q3 | Lire ou agir ? | Agir : déposer les supports de cours, de TP et de TD ; créer des projets, des devoirs et des quiz ; écrire à une classe ; lancer un quiz ou un jeu avec un code d'accès (chef, 23 déc.). |
| Q4 | Quels documents ? | Attestation de travail, attestation de service, et une demande libre (chef, 23 déc.). |
| Q5 | Le CV ? | Un PDF de 5 Mo au plus, lu par les étudiants de ses groupes seulement, comme sa fiche ; il le retire quand il veut ; effacé à l'anonymisation. Il entre dans la migration 0128 de MOB-22. On ne garde que l'utile : ni le nom du fichier ni son poids (chef, 23 déc., 0 h 14). |
| Q6 | La partie Carrière ? | C'est là qu'il met son CV et les coordonnées que ses étudiants peuvent voir (chef, 23 déc.). La fiche de MOB-22 y est rangée. |
| Q7 | Les quiz ? | Lancer et donner en devoir sur le téléphone. Créer un quiz ou un QCM avec l'IA depuis un support, à la main, ou en corrigeant ce que l'IA propose. L'enseignant pourra utiliser sa propre clé d'IA (chef, 23 déc.). |
| Q8 | Les formulaires ? | Un formulaire à la façon de Google Forms, envoyé à un groupe, avec un titre, et un panneau de statistiques sur les réponses (chef, 23 déc.). Les sondages EC-9 en sont la base. |
| Q9 | Les rendus ? | Pour un devoir, un TP, un TD ou un projet : voir qui a rendu, fixer la date limite, commenter (chef, 23 déc.). |
| Q10 | L'ordre ? | La classe et le direct d'abord, pour la présentation de cette semaine (chef, 23 déc.). |
| Q11 | Cours, TP et TD : un champ nouveau ou les sections ? | Les **sections** de l'espace de cours, qui existent déjà. À la première ouverture d'une classe vide, le téléphone propose les trois sections « Cours », « TP » et « TD ». Aucune migration. **Retenu par le chef le 23 déc.** |
| Q12 | Écrire une annonce depuis le téléphone ? | COU-12 (5 déc.) dit « lecture seule sur mobile ». Le chef lève ce point pour l'enseignant. Les règles de COU-12 restent : ses groupes de cours seulement, 20 annonces avec courriel par jour. **Retenu par le chef le 23 déc.** |
| Q13 | Les devoirs sont éteints. On les allume ? | Oui, au lot 4, avec l'essai complet de COU-02 sur le site et sur le téléphone. Les deux interrupteurs basculent ensemble. **Retenu par le chef le 23 déc.** |
| Q14 | La clé d'IA de l'enseignant ? | Proposition : un plan à part, au lot 8. Une clé stockée est un **secret** : chiffrée sur le serveur, jamais renvoyée au téléphone ni écrite dans un journal, révocable. C'est un choix de sécurité, qui revient au chef. |

## 4. Solution

### 4.1 Navigation (lot 1)

- `ONGLETS_ENSEIGNANT` devient `['index', 'semaine', 'applications', 'compte']`. Le scan reste un écran d'étudiant.
- La feuille Applications reçoit son contenu selon le rôle. Pour l'enseignant, `mobile/src/navigation/rubriquesEnseignant.js` (créé) range :
  - **Enseigner** : Mes classes, Quiz et jeux ;
  - **Mon travail** : Mon service, Stages encadrés, Mes documents ;
  - **Carrière** : Ma fiche et mon CV ;
  - **Ressources** : Bibliothèque.
- Une tuile dont le lot n'est pas livré ne s'affiche pas. On ne montre pas d'écran « bientôt ».

### 4.2 Mes classes (lot 1)

- **Liste.** Une carte par classe (cours et groupe), comme sur le site : le nom du cours, le groupe, la prochaine séance et le nombre de supports.
- **Une classe.** Trois onglets : Supports, Annonces, Élèves.
  - *Supports.* Les sections, avec leurs supports et leur état (brouillon ou publié), et le nombre de lecteurs. Un bouton « Ajouter » ouvre trois choix : « Fichier » (sélecteur de documents du téléphone), « Photo » (appareil photo ou galerie) et « Lien ». L'enseignant choisit la section, puis publie tout de suite ou garde en brouillon. Le dépôt montre sa progression et un bouton « Arrêter » après 10 s (RI-35), comme A1.
  - *Annonces.* Ses annonces à ce groupe, avec le nombre de lectures, et « Écrire à la classe » (titre, texte, pièce jointe facultative, courriel facultatif). Le compteur des 20 courriels par jour s'affiche quand il en reste moins de 5.
  - *Élèves.* La liste du groupe (`GET /classes/:idCours/:idGroupe/eleves`), sans e-mail ni téléphone.

### 4.3 Direct (lot 1)

- **Quiz et jeux.** Ses quiz du Studio et les jeux, avec « Lancer en direct ». L'enseignant choisit le groupe ; le téléphone appelle `POST /api/quiz-direct` ou `POST /api/sessions-jeu`, puis ouvre le pilotage qui existe déjà (`app/quiz-direct/[id].jsx`, `app/jeu-direct/[id].jsx`).
- **Code d'accès.** Le code et le QR s'affichent en grand, lisibles depuis le fond d'une salle. Le téléphone garde l'écran allumé pendant le direct.

### 4.4 Lots suivants (chacun aura sa section détaillée avant son code)

- **Lot 2 · Mon service.** Services proposés (accepter, refuser), disponibilités, **demande de report** depuis une séance d'Aujourd'hui ou de Semaine. Routes existantes.
- **Lot 3 · Stages encadrés.** Les conventions dont il est le référent : étudiant, entreprise, dates, jalons, remises et présence ; commenter une remise. Routes de STA-05.
- **Lot 4 · Devoirs et projets.** Créer un devoir (quiz ou fichier) avec sa date limite ; voir qui a rendu ; noter et commenter. Créer un projet de filière dans sa portée ; voir les livrables. Commenter un support de TP, de TD ou de projet. Dépend de Q13.
- **Lot 5 · Créer des quiz et des formulaires.** Génération par l'IA depuis un support du cours (`/api/studio-quiz/ia/generations`), relecture et correction du brouillon, création à la main d'un QCM. Formulaire à un groupe (sondages EC-9) avec son panneau de statistiques. À examiner : ce que les sondages EC-9 ne couvrent pas d'un formulaire (types de questions).
- **Lot 6 · Carrière.** La fiche de MOB-22 et le CV (§ 6). Les écrans de la fiche sur le téléphone passent du Compte à Carrière.
- **Lot 7 · Mes documents.** Attestation de travail, attestation de service, demande libre. Le serveur doit ouvrir `demandes-documents` au rôle enseignant, avec trois types nouveaux et leurs modèles. Ce lot a son propre plan, avec Codex, et dira s'il faut une migration.
- **Lot 8 · Clé d'IA personnelle.** Plan à part (Q14).

## 5. Fichiers créés ou modifiés (lot 1)

| Fichier | Rôle |
|---|---|
| `mobile/src/navigation/barre.js` | `ONGLETS_ENSEIGNANT` avec Applications |
| `mobile/src/app/(onglets)/_layout.jsx` | la feuille Applications pour les deux rôles |
| `mobile/src/navigation/FeuilleApplications.jsx` | les rubriques selon le rôle |
| `mobile/src/navigation/rubriquesEnseignant.js` (créé) | les groupes et les tuiles de l'enseignant |
| `mobile/src/app/classes/index.jsx` (créé), `mobile/src/app/classes/[classe].jsx` (créé) | Mes classes, une classe |
| `mobile/src/classes/` (créé) : `depot.js`, `PartieSupportsEnseignant.jsx`, `PartieAnnoncesClasse.jsx`, `PartieEleves.jsx`, `textes.js` | dépôt, onglets, textes |
| `mobile/src/app/direct/index.jsx` (créé) | Quiz et jeux, lancer en direct |
| `mobile/src/i18n.js` | textes en français et en anglais |
| `mobile/__tests__/` | tests du § 8 |
| `docs/plan/modules/MOB-application.md` | état du module |

Chaque fichier reste sous 300 lignes, et commence par son commentaire de rôle.

## 6. Données et migration

- **Lot 1 : aucune migration.** Cours, TP et TD sont des sections (Q11). Aucun droit nouveau : le serveur contrôle déjà chaque route (`espace_cours.ecrire`, `devoirs.ecrire`, droits des annonces et du direct).
- **CV (avenant de MOB-22, Q5).** Dans 0128, `FicheEnseignant` gagne seulement `cv_cle` VARCHAR(300) (clé de l'objet dans le stockage, nul permis) et `cv_depose_le` DATETIME (nul permis), pour « CV mis à jour le … ». Ni nom de fichier ni poids ne sont gardés : le poids est contrôlé au dépôt, puis oublié. L'étudiant voit « Voir le CV » et la date. Le fichier va dans le stockage des fichiers de l'école (MinIO), comme les devoirs fichier. PDF seulement, 5 Mo au plus. Routes : `PUT` et `DELETE /api/moi/fiche-enseignant/cv` ; lecture par `GET /api/etudiant/cours/:idCours/enseignants/:idEnseignant/cv`, avec le même contrôle de groupe que la fiche (403 sinon). L'anonymisation efface l'objet et la ligne. Codex code 0128 en ce moment : l'avenant lui est envoyé dès que le chef le vise, avant toute fusion.
- **Lot 7** : à établir dans son plan.

## 7. Sécurité et protection des données

- **Droits.** Aucune décision de droit sur le téléphone : il affiche ce que le serveur permet et montre ses refus (403, 404, 429).
- **Dépôts.** Les contrôles de type et de poids restent ceux du serveur. Le téléphone n'envoie que ce que l'enseignant choisit.
- **Élèves.** L'onglet Élèves ne montre ni e-mail ni téléphone.
- **CV.** Le CV est une donnée personnelle de l'enseignant. Il entre dans le traitement T-24 de MOB-22 (finalité, destinataires, durée), avec une ligne au registre. Un CV peut contenir une adresse personnelle ou une photo : l'écran le dit en une phrase au moment du dépôt.
- **Clé d'IA.** Hors du lot 1 (Q14).
- **Mineurs.** Rien de nouveau : l'enseignant écrit à ses groupes comme sur le site.

## 7 bis. Interface (conception-mobile)

- Cibles de 44 × 44, à 320 px et à 200 % ; chaque bouton nommé pour les lecteurs d'écran.
- Le code d'accès du direct en très grand (au moins 48 px), avec un fort contraste.
- La grille des 14 questions de `regles-interface.md` § 9 est remplie dans la fiche de session de chaque lot.

## 8. Tests (lot 1)

| Test | Ce qu'il prouve |
|---|---|
| `mobile/__tests__/barre-enseignant.test.js` | l'enseignant a quatre onglets, dont Applications ; l'étudiant garde les siens |
| `mobile/__tests__/rubriques-enseignant.test.js` | les tuiles de l'enseignant pointent vers des routes qui existent ; une tuile d'un lot non livré est absente |
| `mobile/__tests__/classes-depot.test.js` | dépôt d'un fichier et d'un lien dans une section ; progression et « Arrêter » ; refus du serveur affichés |
| `mobile/__tests__/classes-annonce.test.js` | annonce au groupe ; 429 du plafond affiché |
| `mobile/__tests__/direct-lancer.test.js` | lancer un quiz et un jeu ouvre le pilotage avec le code |

Chaque test échoue sans le code, montré une fois dans la fiche de session.

## 9. Étapes de livraison

1. Visa du chef sur ce plan, avec Q11 à Q14.
2. **Avenant de MOB-22 (CV)** à Codex, dans 0128, avant la fusion de MOB-22.
3. **Lot 1**, agent de Cursor : navigation, Mes classes, direct. Aucun serveur.
4. Lots 2 à 6, dans l'ordre, chacun avec sa section détaillée visée.
5. Lots 7 et 8 : un plan chacun, serveur chez Codex.

## 10. Risques et retour arrière

- **Retour arrière.** Le lot 1 ne touche que le téléphone : remettre `ONGLETS_ENSEIGNANT` à trois onglets suffit.
- **Délai.** Le lot 1 est le seul visé pour la présentation de cette semaine. Les lots suivants n'en dépendent pas.
- **Écrire depuis la salle.** Un dépôt sur des données mobiles peut être lent : la progression et « Arrêter » sont obligatoires, et le dépôt reprend si on revient à l'écran.

## 11. Hors périmètre

- Le scan pour l'enseignant.
- La création d'un quiz complet (sections, médias, voix) sur le téléphone : elle reste au Studio du site.
- Les écrans du responsable de filière (préparation, groupes, enseignements).
