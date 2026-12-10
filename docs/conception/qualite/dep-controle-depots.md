# S6 · Contrôle des dépôts de fichiers

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), lot serveur de la version C, avec QUA et les modules propriétaires |
| Branche | `fix/dep-controle-depots` |
| Rédigé par | Codex, le 2026-12-10 |
| **Validé** | par Claude20022002 le 2026-12-10 |

## Objet

Chaque entrée serveur qui reçoit un fichier applique une liste fermée de formats, une limite d'octets et un contrôle du contenu avant son stockage, sa transmission ou son analyse. Les droits de dépôt et de lecture de chaque module s'appliquent. L'avenant 4 de la version C (§ 12, `docs/conception/application/mob-ab-c-avenant-4.md` sur `origin/feat/mob-ab-c`) confie l'aperçu mobile à M8 et le contrôle serveur à S6.

Périmètre confirmé le 10 décembre. Les deux routes de cours relayées vers StudyLib relèvent de BIB-07. S6 livre le contrôle et les neuf autres routes.

## Inventaire sur `1db71491`

Les chemins ci-dessous commencent à `/api`. Les plafonds sont ceux du service, en Kio ou Mio. Plusieurs lecteurs de corps brut accordent 1 Kio de marge avant le contrôle métier.

| Route | Droit actuel | Types et plafond | Contrôle et écart |
|---|---|---|---|
| `POST /bibliotheque/documents` | Compte connecté, Bibliothèque active, règles de publication du dépôt | PDF, DOC, DOCX, PPT, PPTX · 20 Mio | `bibliothequeRoutes.js:70–85`, `bibliotheque/fichiers.js:21–44`. `verifierDocument` reconnaît les signatures PDF et les conteneurs ZIP/OLE. Les familles Office restent à distinguer. |
| `POST /classes/:idCours/:idGroupe/fichiers` | Connexion puis droit de gérer la classe | Multipart · 20 Mio sur la requête entière, d'après `Content-Length` | `espaceCoursRoutes.js:46`, `cours/supports.js:22–48`, `cours/studylib.js:55–71`. Planner relaie le corps à StudyLib. La liste des fichiers admis et leur contenu restent à contrôler dans Planner. |
| `POST /sections-cours/:id/fichiers` | Connexion puis droit de gérer la classe de la section | Même multipart et même plafond | `espaceCoursRoutes.js:80`, même service et même écart. Couvrir la route séparément. |
| `PUT /devoirs/:id/enonce` | Compte connecté, devoirs fichier actifs, enseignant autorisé à gérer le devoir | PDF, DOC, DOCX, PPT, PPTX, PNG, JPEG, WebP · 20 Mio | `devoirFichierRoutes.js:31–55`, `devoirs/rendusFichier.js:193`, `devoirs/fichiers.js:12–34`. `verifierFichierDevoir` partage les signatures de la Bibliothèque et leurs limites Office. |
| `PUT /devoirs/:id/copie` | Compte connecté, devoirs fichier actifs, étudiant visé déposant sa propre copie, copie encore modifiable | Mêmes types · 20 Mio | `devoirFichierRoutes.js:60–62`, `devoirs/rendusFichier.js:210`. Même contrôle et même écart Office. |
| `PUT /annonces/:id/piece-jointe` | Auteur ou administrateur, selon la garde d'écriture du service | PDF, PNG, JPEG, WebP · 5 Mio | `annonceRoutes.js:79–86`, `annonces/annonces.js:394–399`. `verifierFichier` compare le contenu au type déclaré. Conserver la liste fermée, renforcer la reconnaissance du format et couvrir le contrat HTTP. |
| `PUT /avis-stage/:id/photo` | Auteur d'un avis non retiré ou administrateur | PNG, JPEG, WebP · 2 Mio | `avisStageRoutes.js:39–46`, `stages/photos.js:19–31`, `stages/avis.js:105`. `verifierFichier` compare le contenu au type déclaré. Couvrir le contrat HTTP sans élargir les formats. |
| `PUT /etablissement/logo` | Compte connecté, `requireAdmin` | PNG, JPEG, WebP · 512 Kio. Le transport générique `application/octet-stream` est déjà pris en charge | `etablissementRoutes.js:42–49`, `etablissement/identite.js:136–144`. Le service déduit et stocke le type réel. Faire converger ce contrôle avec celui des autres images, en conservant le transport générique si confirmé. |
| `POST /quiz-ia/generations` | Enseignant connecté, gardes et limites IA dans le service | PDF, DOCX, PPTX · 20 Mio | `quizIaRoutes.js:23–57`, `ia/extraction.js:197–204`. Contrôle au stade de l'extraction. Distinguer une vraie demande sans support d'un upload invalide avant tout traitement IA. |
| `POST /studio-quiz/ia/generations` | Enseignant connecté, gardes IA et droits du questionnaire | PDF, DOCX, PPTX · 20 Mio | `studioQuizRoutes.js:34–46,95–117`, même extraction. Couvrir séparément le support et la demande valide sans fichier. |
| `POST /studio-quiz/medias` | Enseignant connecté, limite de dépôt et bibliothèque de médias du compte | PNG, JPEG, WebP, GIF · 5 Mio. MP3, Ogg, WAV, AAC/M4A en conteneur MP4, WebM audio · 10 Mio. MP4, WebM vidéo · 20 Mio. Les deux types WAV et les deux types M4A existants sont repris | `studioQuizRoutes.js:85–91`, `studio/medias.js:23–49,87–93`. Signatures partagées pour certaines familles audio et vidéo. Confirmer la distinction attendue et appliquer le plafond correspondant au type reconnu. |

L'inventaire croise le montage Express, les lecteurs brut et multipart, `req.file(s)`, les corps JSON susceptibles de porter des octets et les écritures de stockage. Le commentaire sur le base64 dans `backend/app.js:144` accompagne une limite JSON générale. Aucun dépôt base64 direct n'a été trouvé dans les routes ou contrôleurs de ce point de départ. Le webhook ClassQuiz lit du JSON signé. Le dépôt d'une convention de stage change son état. Les liens et l'épinglage d'un document dans un cours référencent une ressource existante. Vérification de l'avance de `origin/main` à `08377af33` pendant la session : DOC-03 reçoit des champs JSON et génère ses documents côté serveur.

Le Studio peut aussi importer des médias depuis ClassQuiz. `studio/mediasClassQuiz.js:29–50` passe par `enregistrerMedia` après récupération. Appliquer le plafond pendant la lecture de cette réponse et réutiliser le contrôle commun avant l'enregistrement. Les médias générés et les PDF produits par le serveur relèvent de leurs propres entrées. Les dépôts d'affiches et de pièces d'événement (S1), de justificatifs d'absence (S2) et, lorsqu'il sera défini, de livrables (S5) devront reprendre ce contrat avant livraison. Le plan VSC-03a propose deux routes distinctes, `POST /api/justificatifs` pour l'étudiant et `POST /api/justificatifs/guichet` pour la scolarité. Prévoir les deux régressions séparément. Le CV de M8 reste local au téléphone.

## Questions à trancher

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Quel périmètre pour les dépôts de cours, alors que StudyLib est arrêtée sur C ? | Conserver les deux entrées, les raccorder au dépôt natif avec BIB-07 et coordonner la bascule du contrat multipart avec ses clients et son propriétaire. Exiger le contrôle avant toute écriture. Si BIB-07 est différée, décider du traitement de ces deux routes avant le code S6. | oui, la proposition (chef, 10 déc.) |
| 2 | Quels formats Office livrer ? | Conserver DOC, DOCX, PPT et PPTX là où ils sont permis. Vérifier la famille à l'intérieur du conteneur, avec lecture bornée. Si la preuve pour DOC/PPT reste insuffisante avec les outils existants, soumettre leur retrait au chef, après vérification des usages. | oui, la proposition (chef, 10 déc.) |
| 3 | Quels statuts pour un fichier refusé ? | Répondre 400 pour les deux fichiers renommés demandés, une incohérence de format, un format connu mais exclu de la liste de la route ou un corps vide/mal formé. Garder 413 au-delà du plafond et réserver 415 aux types de requête inconnus. Recenser et adapter les clients qui attendent spécifiquement 415. | oui, la proposition (chef, 10 déc.) |
| 4 | Que faire des clients qui déclarent un type générique ou donnent un type audio/vidéo voisin ? | Conserver le transport générique du logo et vérifier sa compatibilité sur le client web. Pour les autres routes, faire correspondre le type déclaré au format vérifié. Conserver les alias audio documentés et vérifier que le conteneur comporte les pistes compatibles avec le type et sa limite. | oui, la proposition (chef, 10 déc.) |
| 5 | Où livrer les contrôles S1, S2 et S5 ? | S6 livre le contrôle réutilisable. Chaque lot propriétaire fixe ses types, ses seuils, les droits et la garde de ses pièces avec le chef, puis livre les mêmes régressions sur chacune de ses routes. | oui, la proposition (chef, 10 déc.) |

## Solution proposée

Réutiliser `backend/utils/fichiers.js` pour normaliser le type, vérifier le contenu et produire les métadonnées sûres. Garder les wrappers qui calculent l'empreinte, gèrent la portée ou choisissent le stockage. Déclarer un jeu de formats et un plafond par usage. Appliquer la limite pendant la lecture et au service. Pour Office, réutiliser les outils du dépôt, dont JSZip là où il convient, en bornant le nombre d'entrées, leur taille individuelle et le volume décompressé effectivement lu. Contrôler la structure minimale du document sans extraction sur disque. Vérifier le format MIME sans exécuter le contenu.

~~~mermaid
flowchart LR
  A[Route authentifiée et garde du dépôt] --> B[Lecture bornée]
  B --> C[Contrôle du format et du contenu]
  C -->|Valide| D[Service du module et stockage prévu]
  C -->|Refus| E[Erreur explicite]
~~~

Fichiers à ouvrir au visa, par responsabilité. Contrôle partagé dans `backend/utils/fichiers.js` et, si nécessaire, fichier Office dédié. Intégration aux routeurs et services de l'inventaire. Tests unitaires sous `backend/tests/utils/` et régressions dans les suites d'intégration des modules propriétaires. Le contrat de cours et celui de la Bibliothèque précisent les statuts retenus. Aucun numéro de migration à réserver.

## Vérification et livraison

- Pour les neuf routes S6, tester un contenu de type exécutable inerte déclaré PDF et une image valide déclarée DOCX. Attendre 400 selon Q3. Tester un fichier réel autorisé sur chacune et couvrir les différents formats par tests unitaires. Vérifier que les refus n'écrivent aucun objet ou métadonnée et ne déclenchent aucun traitement IA.
- Ajouter les cas pertinents par route. Corps vide, plafond exact et dépassement, mauvais type, Office incomplet ou d'une autre famille, lecture d'archive bornée, fichier valide déjà pris en charge, type générique du logo, limites par famille de média et demande IA sans fichier. Simuler les réponses ClassQuiz et le stockage,.
- Rejouer les droits sur deux écoles et les cas hors portée dans une école. Protéger les écritures dans leur contexte d'établissement (I‑1), les accès de services voisins (I‑4/I‑5) et les téléchargements privés existants. Tester les lectures des fichiers déjà déposés. Journaliser les codes de refus sans contenu, nom de fichier ni URL signée. Étendre le masquage de `backend/middleware/loggerMiddleware.js:11–15` aux noms de fichier passés en query sur les routes de dépôt et ajouter le test correspondant.
- EP‑4, EP‑12, EP‑14 et EP‑16 guident les refus, le maintien du contrôle serveur et les textes des clients. Pour le pilote du supérieur, R10/N3 restent à couvrir avec l'aperçu et le téléchargement M8. S6 ajoute un contrôle serveur qui s'applique aussi aux dépôts depuis un poste partagé ou administratif (EP‑18). Avec une mauvaise connexion, un envoi incomplet échoue sans publication partielle et peut être retenté. Mesurer le temps et la mémoire des vérifications sur les formats et tailles admis. Le lot n'ajoute aucun asset aux écrans (N1/EP‑19).
- Séquencer après visa. Commencer par les tests et le contrôle commun, intégrer les dépôts natifs, puis traiter les deux routes de cours avec BIB‑07. Relire l'inventaire sur le dernier `main` avant fusion. Retour arrière par version applicative après arbitrage du chef, base et objets existants compatibles.
