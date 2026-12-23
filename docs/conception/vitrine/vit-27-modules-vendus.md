# VIT-27 · Présenter les modules vendus et les actions de chaque rôle

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · conception demandée par le chef le 4 décembre 2026 |
| Branche | `feat/vit-27-modules-vendus` · base `25a3794a` |
| Rédigé par | Codex, le 4 décembre 2026 |
| **Validé** | En attente du visa du chef, après relecture du coordinateur |

## 1. Objet et critère de fin

Le visiteur trouve les quinze modules de la mission dans le catalogue. Chaque tuile ouvre une présentation qui dit ce que l'établissement peut faire, les actions de la scolarité et de l'administration, de l'enseignant, de l'étudiant et du parent, et les modules à utiliser ensemble. Chaque action porte « Disponible » ou « Bientôt ». Le socle présente les actions incluses par rôle. Le site garde les démonstrations et leurs contenus, en français et en anglais. L'arabe est construit, accessible à son adresse et non indexé. Aucun prix, date de livraison, pays ou nom d'école dans les textes publics de VIT-27.

Références figées de la mission. Parcours v3 (`5a88e1e5:docs/plan/parcours-et-applications.md`, § 1, 2, 4, 5 et 7) et audit de Cursor (`7e7c86d5:docs/conception/espace-enseignant/audit-actions.md`). Le visa du chef sur le parcours et les propositions de l'audit figure dans `c7b286a4:docs/plan/decisions.md`. Le relevé ci-dessous évalue le code de la base VIT-27. Le chantier VIT n'est pas dans la liste des chantiers ouverts du [suivi](../../plan/suivi.md) de cette base. La demande du chef et sa mission déléguée portent ici sur la conception.

## 2. Ce qui existe

- `vitrine/src/donnees/modules.js:13` contient 17 entrées, dont 5 avec une adresse. `estDisponible` y sert à la fois de statut et de condition de navigation. `components/applications/TuileModule.astro` rend les tuiles « Bientôt » sans lien. `components/catalogue/registre.js:9` hérite du statut du module pour chaque fonctionnalité et renvoie les modules « Bientôt » à la grille générale.
- Les cinq fichiers de `vitrine/src/pages/[lang]/applications/` appellent `PageModule.astro:37`. Le gabarit a les emplacements actions, guide et FAQ, puis les fonctionnalités, l'équipement, « Pour qui » et les autres modules. `vitrine/src/donnees/equipement.js` associe déjà les textes à leurs preuves.
- `vitrine/astro.config.mjs` produit les renvois statiques sans script pour sept anciennes adresses. `vitrine/src/i18n/langues.js` déclare FR, EN et AR, mais `cheminsLangues` et ces renvois utilisent **les deux langues publiées**. Le gabarit émet déjà `noindex` pour une langue non publiée. Construire AR demande donc de changer le build et de tester le résultat. `vitrine/nginx/nginx.conf` pose en plus un en-tête `X-Robots-Tag: noindex` sur l'image actuelle de prévisualisation.
- `vitrine/src/pages/[lang]/bientot.astro` tire ses cartes du registre par catégorie et ajoute l'arabe et le hors-ligne dans « Et aussi ». Le socle ne couvre aujourd'hui que l'établissement, les personnes, le canal web et mobile et la sécurité.

## 3. Questions au chef

| N° | Question | Proposition soumise au visa | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Quelle adresse publique pour Planification et quel renvoi pour les favoris ? | Publier `/applications/planification/` et faire pointer les deux anciennes routes Emploi du temps directement vers elle par le renvoi statique Astro existant. Garder les anciennes URL de médias. | En attente | Adresses |
| 2 | La Bibliothèque partagée est approuvée comme vendue (parcours Q4), mais absente de la liste fermée des quinze. Quel volet public lui donner ? | Garder exactement les quinze. Présenter le dépôt et l'accès aux supports dans le socle, expliquer le rôle de StudyLib sans le présenter comme inclus, et laisser les prêts et l'offre partagée au lot Bibliothèque. Envoyer l'ancienne URL Bibliothèque vers l'explication du socle. | En attente | Périmètre et renvoi |
| 3 | Quel badge de tuile pour un module ayant déjà des actions utilisables dans Planner ? | « Disponible » pour Planification, dont le parcours principal est démontré. « Bientôt » pour les autres offres dont l'activation comme module reste à livrer ou à confirmer. Les lignes existantes gardent leur propre badge, avec le canal ou le rôle exact. | En attente | Texte et statuts |
| 4 | Les pages d'appel, de cours, d'annonces et d'activités restent-elles des pages de détail ? | Garder leurs contenus dans quatre pages sous `/socle/`, garder Quiz et Jeux en deux sections nommées, et faire arriver les anciennes URL sur la page correspondante. | En attente | Adresses du socle |
| 5 | Comment indiquer les dépendances encore imprécises dans le parcours ? | Écrire que Pilotage utilise les données d'au moins un autre module, sans liste exhaustive. Présenter l'IA comme option, sans prérequis d'achat inventé. Dire « avec Ressources inclus » pour Planification et « peut s'utiliser seul » pour Ressources. Pour Suivi, préciser qu'il lui faut un emploi du temps, même sans Planification. | En attente | Dépendances publiques |
| 6 | Comment traiter les actions derrière un réglage, le quota gratuit et les offres de stage ? | Garder « Bientôt » pour l'appel hors ligne, les sondages, l'annonce d'un enseignant à sa classe et le quiz depuis un fichier tant que leur chemin utilisable n'est pas prouvé sur la base de livraison. Garder « Bientôt » pour les offres de stage et les quotas IA. Un réglage de production, si nécessaire à une ligne, doit être attesté par le chef. | En attente | Validation des promesses |
| 7 | Quels liens du menu et choix de présentation pour les nouveaux modules ? | Réemployer les quatre catégories et les logos existants. Utiliser des icônes du site pour Ressources et l'option IA, réemployer le logo Présences pour Suivi, et garder la page « Bientôt ». Afficher les quatre rôles sur toutes les fiches et « Aucune action prévue dans ce module » lorsqu'une colonne est vide. | En attente | Présentation |
| 8 | Ajouter une page dédiée aux parents ou montrer leurs actions dans le socle et sur les fiches ? | Garder les quatre pages par rôle actuelles, avec les actions des parents dans le socle et sur les fiches concernées. Mettre en avant le supérieur et la formation, avec les usages familles prévus explicitement « Bientôt ». | En attente | Navigation et textes |
| 9 | Que montrer en arabe et comment traiter le comparatif ? | Construire AR sans sélecteur, `hreflang` public ni indexation. Traduire les nouvelles chaînes dans les trois langues, y compris les badges et les liens. Garder les médias en FR/EN, avec FR comme repli illustré en AR. Actualiser seulement les affirmations sur Planner dans « Comparer », sans changer la méthode ni les affirmations sur les autres approches. | En attente | Recette et textes |
| 10 | Le chef confirme-t-il le lancement de la phase (b) dans VIT après le visa de ces textes ? | Faire relire ce plan, consigner le visa et les réponses, puis lancer le code avec le périmètre de la nouvelle mission. | En attente | Phase (b) |

## 4. Solution

### Adresses et navigation

Les segments de § 4.4 sont proposés pour `/<langue>/applications/<segment>/`. Une route statique Astro `[lang]/applications/[module].astro` les produit à partir de tous les modules. La clé de Planification devient `planification`. Les clés des contenus historiques et le chemin physique des médias peuvent rester stables. Une adresse de fiche est obligatoire et indépendante du statut. Un modèle de ligne porte une clé stable, un rôle, un état, une référence de preuve et, lorsqu'elle existe, un lien vers la forme simple du socle. Les traductions portent le libellé de l'action. Une ligne liée du socle garde le même état aux deux endroits.

| Ancien chemin après `/<langue>/` | Destination directe proposée |
|---|---|
| `emploi-du-temps/`, `applications/emploi-du-temps/` | `applications/planification/` |
| `en-classe/`, `applications/presences/` | `socle/appel/` |
| `cours-et-annonces/`, `applications/espace-de-cours/` | `socle/espace-de-cours/` |
| `quiz-et-jeux/`, `applications/quiz-et-jeux/` | `socle/quiz-et-jeux/` (sections Quiz et Jeux distinctes) |
| `applications/annonces-et-messages/` | `socle/annonces/` |
| `bibliotheque/` | `socle/espace-de-cours/#bibliotheque` (Q2) |
| `etablissement/`, `application/` | `socle/` |

Renvois dans les trois langues via Astro, sans script, avec un lien cliquable et une destination canonique. Tester les chemins avec et sans barre finale sur l'image Nginx. Garder les ancres historiques pertinentes (`#calcul`, `#guide`, `#appel`, `#supports`, `#quiz`, `#jeux`) aux destinations. Les pages dédiées de détail du socle ont leurs propres liens canoniques. La Bibliothèque des jeux garde `/<langue>/bibliotheque-des-jeux/`.

```mermaid
flowchart LR
    Registre["Registre des 15 modules"] --> Fiches["Fiches et adresses Astro"]
    Registre --> Navigation["Menu, catalogue, accueil et Bientôt"]
    Actions["Actions, états et preuves"] --> Fiches
    Actions --> Socle["Socle et pages de détail"]
    Renvois["Anciennes adresses"] --> Fiches
    Renvois --> Socle
```

| Surface | Changement |
|---|---|
| Menu Applications et pied de page | Quatre catégories issues du registre. Toutes les tuiles du menu sont des liens, badge visible et annoncé pour celles « Bientôt ». Le pied de page garde un accès court via Planification, le catalogue et le socle. Les liens du socle nomment les actions et les chapitres d'établissement. |
| `/applications/` et `/fonctionnalites/` | La grille montre les quinze entrées et un accès au socle. Le catalogue conserve le groupement par module et la recherche textuelle VIT-11, indexe aussi les libellés des rôles, suit l'état de la ligne et pointe vers sa fiche ou son ancre de socle. |
| `/bientot/` | Chaque carte ouvre la fiche. Proposition d'accroche « Découvrez les modules et les actions en préparation. » Dans « Et aussi », préciser la différence entre langue construite et langue publiée et conserver la limite de lecture hors ligne actuelle. |
| Accueil | « Un besoin, une application » reprend la grille du registre. Renommer la section produit « Planification » avec le lien vers sa fiche. L'appel à la main ou par QR reste une démonstration du socle. Garder l'ouverture, le report, le personnage et le comparatif interactif. |
| Direction, scolarité, enseignants, étudiants | Direction et scolarité renvoient au calcul et aux modules qui les concernent, dont Suivi pour les heures. Enseignants et étudiants renvoient aux actions incluses par rôle. Corriger les passages concernés et leur FAQ, ainsi que les liens de la page Solutions. |
| FAQ | « Que comprend tout abonnement ? » → « Retrouvez les comptes, le calendrier, les annonces et les actions du quotidien dans Inclus dans tout abonnement. Chaque action y indique sa disponibilité. » « Puis-je utiliser Planification seule ? » → « Oui. Planification comprend Ressources. Vous pouvez garder vos autres outils. » Lier chacune à la page correspondante. |
| Comparer | Garder tableau, cartes, méthode et personnage. Distinguer l'appel et la consultation de l'emploi du temps, inclus dans le socle, du calcul et de la publication de Planification. Faire pointer les liens vers ces deux pages. Garder les précisions VIT-18 sur la connexion, les équipements et les actions à venir. |

### Contenus conservés et déplacements

| Contenu présent sur la base | Destination |
|---|---|
| VIT-25 Emploi du temps, quatre boucles montrées par `SectionActions`, aperçu des refus, exemples, report, guide en six étapes, FAQ | Planification. Garder aussi le média de fiche de séance, les posters FR/EN, l'empreinte et les URL sous `public/videos/boucles/emploi-du-temps/`. Conserver lecture/pause et règles C9. |
| VIT-25 Présences, boucle de l'appel à la main et illustration du QR | Socle → Appel. Suivi lie cette page. Ne pas charger la boucle une seconde fois sur Suivi. |
| Espace de cours, cartes supports et sondages | Socle → Espace de cours. Garder les exemples de supports. Requalifier les sondages avec leur état. |
| Quiz et jeux, présentation du Studio, cartes et lien Bibliothèque des jeux | Socle → Quiz et jeux. Distinguer Quiz, Jeux et l'accès à la Bibliothèque des jeux. |
| Annonces et messages, cartes d'annonces | Socle → Annonces. Garder les annonces d'établissement prouvées et marquer l'envoi en propre par un enseignant « Bientôt » sur la base. |
| VIT-26, personnages et geste | Même placement et animation sur Accueil, Planification et Comparer. Réutiliser les WebP déjà allégés et recetter le mouvement réduit. |
| VIT-20d, « Selon votre équipement », 3 lignes sur chacune des 5 fiches existantes | Garder 3 lignes sur Planification et sur chacune des 4 pages de détail du socle. Actualiser avec preuve les lignes affectées par les états de l'appel hors ligne ou des sondages. Sur les autres fiches, ajouter ce bloc lorsque des lignes propres au module sont prouvées. |
| Socle actuel, cartes établissement, personnes, mobile et sécurité | Garder le calendrier, les comptes, la liste simple des salles, le canal mobile et la sécurité. Déplacer la présentation des statistiques de planification vers Pilotage et le contenu sur le visa des séances vers Suivi. |

### 4.4 Textes français des quinze fiches

Chaque ligne donne le texte à afficher et son badge. **D** = « Disponible », **B** = « Bientôt ». **★** renvoie à l'action du socle prévue par le parcours, selon son propre état. Pour les lignes D, la dernière colonne cite le code et la limite utile. Pour les lignes B, elle donne le manque ou le plan du module. « — » pour un rôle donne le texte proposé en Q7. Les rôles de la vitrine restent génériques. Une action d'administration s'entend pour un compte autorisé, et les preuves indiquent le périmètre des actions réservées.

#### Planification · `planification` · « Calculez et publiez vos emplois du temps. »

« Peut s'utiliser seul. Ressources est inclus avec Planification. »

| Rôle | Texte | État | Preuve ou limite |
|---|---|:---:|---|
| Scolarité et administration | Décrivez les classes, les groupes, les cours et les heures à prévoir. | D | `frontend/src/pages/gestion/Groupes.jsx`, `Cours.jsx`, `Enseignements.jsx`. |
| Scolarité et administration | Lancez le calcul, lisez le bilan des contraintes et ajustez les séances. | D | `frontend/src/pages/gestion/GenerationAutomatique.jsx` → `backend/routes/generationAutomatiqueRoutes.js` et `backend/routes/affectationRoutes.js`. |
| Scolarité et administration | Consultez les versions du calcul et publiez l'emploi du temps du mois. | D | `backend/routes/generationAutomatiqueRoutes.js:28-35`, `backend/routes/agendaRoutes.js:25`. |
| Scolarité et administration | Traitez les demandes de report et réorganisez les séances en cas d'imprévu. | D | `backend/routes/demandeReportRoutes.js`, `backend/routes/imprevuRoutes.js:24-31`. |
| Scolarité et administration | Préparez les examens, vérifiez les salles et publiez les épreuves. | D | `frontend/src/pages/gestion/Examens.jsx`, `backend/routes/examenRoutes.js:28-36`. |
| Scolarité et administration | Attribuez les surveillances depuis la gestion des examens. | D | `frontend/src/pages/gestion/Examens.jsx:207`, `backend/routes/examenRoutes.js:34-35`. L'interrupteur coupe la consultation individuelle, pas l'attribution. |
| Enseignant | Consultez votre emploi du temps sur le web. ★ | D | `frontend/src/pages/emploi-du-temps/EmploiDuTempsEnseignant.jsx`. |
| Enseignant | Indiquez vos disponibilités. ★ | D | `frontend/src/pages/Disponibilites.jsx`, `backend/routes/disponibiliteRoutes.js`. |
| Enseignant | Demandez le report d'une séance. ★ | D | `frontend/src/pages/dashboard/EnseignantDashboard.jsx:156-163`, `backend/routes/demandeReportRoutes.js`. |
| Enseignant | Consultez vos surveillances d'examen. | B | `backend/routes/examenRoutes.js:23` réserve la route au personnel d'administration et `shared/fonctions.js:34` masque son accès individuel. |
| Étudiant | Consultez votre semaine et les changements publiés, sur le web et dans l'application mobile. ★ | D | `frontend/src/pages/emploi-du-temps/EmploiDuTempsEtudiant.jsx`, `mobile/src/app/(onglets)/semaine.jsx`, `backend/routes/emploiDuTempsRoutes.js`. |
| Étudiant | Consultez vos examens publiés sur le web. | D | `frontend/src/pages/MesExamens.jsx:25-33`, `backend/routes/examenRoutes.js:24`. |
| Parent | Consultez l'emploi du temps de votre enfant. ★ | B | Aucun rôle parent dans `backend/models/Users.js:32-34`. |

#### Ressources · `ressources` · « Organisez les lieux et les équipements. »

« Peut s'utiliser seul. Inclus avec Planification. »

| Rôle | Texte | État | Preuve ou limite |
|---|---|:---:|---|
| Scolarité et administration | Gérez vos campus, les salles, leur capacité et leurs équipements. | D | `backend/routes/campusRoutes.js:17-24`, `frontend/src/components/salles/SalleDialog.jsx:35-49`. |
| Scolarité et administration | Réservez des salles et traitez les demandes de réservation. | D | `frontend/src/pages/Reservations.jsx`, `backend/routes/reservationRoutes.js:19-32`. |
| Scolarité et administration | Réglez une marge de places pour les réservations et les examens. | B | Étape 5 de la marge visée, code hors de la base. Capacité d'examen distincte déjà prouvée dans `backend/models/Salle.js`. |
| Scolarité et administration | Gérez le matériel réservable. | B | Les équipements décrivent une salle. Aucun inventaire réservable prouvé. |
| Scolarité et administration | Suivez les signalements, la maintenance et les stocks. | B | Tickets et stocks prévus dans le parcours, § 5 et 7. |
| Enseignant | Réservez une salle ou du matériel. | B | `backend/routes/reservationRoutes.js:19` exige le rôle admin. |
| Enseignant | Signalez un problème de salle ou de matériel. ★ | B | Notification simple prévue, puis ticket avec Ressources. |
| Enseignant | Suivez votre signalement jusqu'à sa résolution. | B | Ticket Ressources à livrer. |
| Étudiant | Signalez un problème de salle ou de matériel. ★ | B | Notification simple à livrer. |
| Étudiant | Réservez une salle de travail si votre établissement l'autorise. | B | Q13 du parcours, droits et interface à livrer. |
| Parent | — | — | — |

#### Suivi · `suivi` · « Suivez les séances, l'assiduité et les heures réalisées. »

« Peut s'utiliser avec Planification ou à partir d'un emploi du temps saisi ou importé. » Le chemin complet sans Planification reste Bientôt (§ 4.5).

| Rôle | Texte | État | Preuve ou limite |
|---|---|:---:|---|
| Scolarité et administration | Vérifiez les séances à contrôler et enregistrez leur visa. | D | `frontend/src/components/suivi/SeancesAVerifier.jsx`, `backend/routes/suiviRoutes.js:26-27`. |
| Scolarité et administration | Consultez les heures réalisées et les heures à vérifier. | D | `frontend/src/components/suivi/HeuresDuMois.jsx`, `backend/services/planning/suivi.js:169-192`. |
| Scolarité et administration | Suivez l'assiduité par classe et par élève, recevez les alertes et traitez les justificatifs. | B | Le contrôle de séance et les signalements de scan ne constituent pas ce dossier. |
| Enseignant | Faites l'appel à la main ou par QR code. ★ | D | `frontend/src/pages/Appel.jsx`, `backend/routes/presenceRoutes.js:70-88`. |
| Enseignant | Relisez les présences, retards et absences des séances de votre classe. | D | `frontend/src/components/espaceCours/OngletAppel.jsx:46`, `backend/routes/presenceRoutes.js:79`. |
| Enseignant | Visez votre séance. | B | Le visa est réservé à l'administration. |
| Étudiant | Scannez le QR de l'appel depuis l'application mobile. ★ | D | `mobile/src/app/scanner.jsx`, `backend/routes/presenceRoutes.js:56-64`. |
| Étudiant | Consultez vos absences et déposez un justificatif. | B | Parcours utilisateur complet non prouvé par la seule route `/miennes`. |
| Parent | Consultez et justifiez les absences de votre enfant avec Vie scolaire et familles. | B | Rôle parent et parcours justificatifs à livrer. |

#### Les douze autres fiches

Dans le tableau, **A** = Scolarité et administration, **E** = Enseignant, **É** = Étudiant, **P** = Parent. Chaque ligne est une action publique. La première ligne par module donne aussi l'adresse, l'accroche et le texte de dépendance.

| Fiche, accroche et dépendance | Rôle | Texte | État | Preuve ou limite |
|---|---|---|:---:|---|
| **Vacataires et heures** · `vacataires-et-heures` · « Préparez les relevés d'heures pour la paie. » · « S'utilise avec Suivi. » | A | Consultez le service prévu et réalisé des enseignants. | D | `frontend/src/pages/gestion/Suivi.jsx`, `backend/routes/suiviRoutes.js:21-23`, `backend/services/planning/suivi.js:61-63`. |
| | A | Exportez les heures réalisées par les vacataires pour les transmettre à la paie. | D | `frontend/src/components/suivi/HeuresDuMois.jsx`, `backend/services/planning/suivi.js:241-255`. |
| | A | Préparez l'état des vacations à transmettre à la paie. | B | RHP-01, relevé mensuel et état à livrer. Le CSV d'heures existe. |
| | E | Consultez vos heures et validez votre relevé de vacation. | B | RHP-01. La route des heures par enseignant impose le rôle admin. |
| | É / P | — | — | — |
| **Évaluations** · `evaluations` · « Organisez les évaluations, les bulletins et les jurys. » · « Peut s'utiliser seul. » | A | Configurez les maquettes et les crédits, organisez les jurys et le suivi des mémoires. | B | VSC-08, conception du supérieur. |
| | A | Préparez les bulletins et les relevés de notes. | B | VSC-04 et VSC-08. |
| | A | Corrigez les QCM papier à partir des feuilles scannées. | B | Q14 du parcours, prévu en dernier. |
| | E | Saisissez les notes de votre classe. ★ | B | Pas de carnet de notes de classe, audit Cursor. |
| | E | Siégez en jury. | B | VSC-08. |
| | É | Consultez vos notes de classe. ★ | B | VSC-08. |
| | É | Consultez et téléchargez vos relevés. | B | VSC-04 et VSC-08. |
| | É | Demandez la révision d'une note. | B | Réclamation prévue au parcours. |
| | P | Consultez les bulletins de votre enfant. | B | VSC-02 et VSC-04. |
| **Vie scolaire et familles** · `vie-scolaire-et-familles` · « Suivez la vie de l'élève et gardez le lien avec sa famille. » · « Peut s'utiliser seul. » | A | Tenez les dossiers des élèves et de leurs responsables. | B | VSC-02. |
| | A | Suivez la discipline, les activités et les absences signalées par les familles. | B | VSC et COM. |
| | E | Consignez un incident et écrivez aux familles. | B | VSC et COM. Les destinataires actuels des annonces sont l'enseignant et l'étudiant. |
| | É | Consultez les sanctions et les activités qui vous concernent. | B | VSC. |
| | P | Ouvrez votre espace famille, prévenez d'une absence et écrivez à l'établissement. | B | VSC-02 et MOB-05. |
| **Inscriptions** · `inscriptions` · « Suivez les candidatures jusqu'à l'inscription. » · « Peut s'utiliser seul. » | A | Suivez les demandes, les candidatures, les dossiers et les décisions. | B | INS-01, plan visé. |
| | A | Gérez les réinscriptions. | B | INS-02. |
| | E | — | — | — |
| | É | Réinscrivez-vous pour l'année suivante. | B | INS-02. |
| | P | Inscrivez votre enfant et suivez son dossier. | B | INS-01, INS-02 et VSC-02. |
| **Frais et caisse** · `frais-et-caisse` · « Suivez les frais, les encaissements et les reçus. » · « Peut s'utiliser seul. » | A | Fixez les frais et les échéances, tenez la caisse et délivrez les reçus. | B | FIN-01, plan visé. |
| | A | Relancez les impayés et exportez les écritures vers votre outil comptable. | B | FIN-02. |
| | E | — | — | — |
| | É | Consultez votre solde et vos reçus. | B | FIN-01. |
| | P | Consultez le solde et les reçus de votre enfant. | B | FIN-01 et VSC-02. |
| **Paiements en ligne** · `paiements-en-ligne` · « Encaissez en ligne et rapprochez les paiements. » · « S'utilise avec Frais et caisse. » | A | Rapprochez les paiements en ligne des sommes dues et des reçus. | B | PAI-01. |
| | E | — | — | — |
| | É | Réglez vos frais en ligne. | B | PAI-02. |
| | P | Réglez en ligne les frais de votre enfant. | B | PAI-02 et VSC-02. |
| **Documents vérifiables** · `documents-verifiables` · « Délivrez des documents que leurs destinataires peuvent vérifier. » · « Peut s'utiliser seul. » | A | Préparez vos modèles, délivrez les documents et permettez leur vérification. | B | DOC-01 et DOC-02, plans. |
| | A | Faites signer vos conventions et contrats par voie électronique. | B | Q12, après vérification du cadre légal. |
| | E | Demandez une attestation. ★ | B | DOC, demande à livrer. |
| | É | Demandez un document. ★ | B | DOC, demande à livrer. |
| | É | Téléchargez votre document ou signez votre convention de stage. | B | DOC-01, STA-02 et Q12. |
| | P | Demandez un certificat pour votre enfant. | B | DOC-01 et VSC-02. |
| **Pilotage** · `pilotage` · « Suivez l'activité de votre établissement. » · « S'appuie sur les données d'au moins un autre module. » | A | Consultez l'occupation des salles et la charge des groupes et des enseignants. | D | `frontend/src/pages/Statistiques.jsx:270-458`, `backend/routes/statistiquesRoutes.js`. Périmètre de planification. |
| | A | Suivez la trésorerie et les autres indicateurs de direction. | B | PIL-01 et PIL-02. |
| | A | Lancez des campagnes d'avis sur les enseignements. | B | Q3 du parcours, campagnes établissement. |
| | E | Consultez les résultats des campagnes qui vous concernent. | B | Campagnes à livrer. |
| | É | Répondez aux campagnes de votre établissement. | B | Campagnes à livrer. |
| | P | — | — | — |
| **Échanges avec l'État** · `echanges-avec-etat` · « Préparez les échanges de données avec les services de l'État. » · « S'utilise avec Vie scolaire et familles ou Évaluations. » | A | Importez les listes officielles et préparez les fichiers pour la plateforme de votre établissement. | B | ETA-01 à ETA-03. Aucun pays ni connecteur nommé dans la vitrine. |
| | E / É / P | — | — | — |
| **Stages** · `stages` · « Organisez les offres, les conventions et le suivi des stages. » · « Peut s'utiliser seul. » | A | Gérez les offres, les conventions et les tuteurs, puis suivez l'avancement des stages. | B | STA-01 et STA-02. Le partage de stage mobile est un autre parcours. |
| | E | Suivez et évaluez vos stagiaires. | B | STA-02. |
| | É | Cherchez une offre de stage. | B | STA-01, offres hors de la base de livraison. |
| | É | Déposez votre convention et votre rapport. | B | STA-02. |
| | P | — | — | — |
| **Formation et financeurs** · `formation-et-financeurs` · « Organisez les sessions de formation et leur suivi. » · « Peut s'utiliser seul. » | A | Gérez les sessions de formation et les dossiers des financeurs, puis préparez les feuilles d'émargement. | B | FOR-01 et FOR-02, suivi des financeurs à livrer. |
| | E | Animez une session de formation. | B | FOR-01. |
| | É | Suivez votre session et signez votre présence. | B | FOR-01 et FOR-02. |
| | P | — | — | — |
| **Option IA** · `option-ia` · « Prolongez l'usage de l'IA au-delà du quota inclus. » · « Option à activer pour votre établissement. » | A | Gérez le quota de votre établissement. | B | QJE-07 et QJE-16. |
| | E | Préparez des quiz depuis vos supports au-delà du quota inclus, ou générez un résumé. | B | Q5 du parcours. Génération de quiz conditionnée à `IA_CLE`, aucun quota ni parcours de résumé d'établissement prouvé. |
| | É | Révisez avec un tuteur sur le contenu de vos cours. | B | QJE-13, conditionnel. |
| | P | — | — | — |

### 4.5 Textes du socle · « Inclus dans tout abonnement »

Accroche proposée « Retrouvez les actions du quotidien pour chaque rôle. Leur disponibilité est indiquée au fil de la page. » Sommaire par rôle et quatre liens de détail. Pour les actions déjà libellées au § 4.4, réutiliser la même phrase et le même état. ★ décrit la place dans l'offre. Il ne prouve pas que l'action fonctionne déjà sans un emploi du temps fourni par Planner.

| Rôle | Texte | État | Preuve ou limite |
|---|---|:---:|---|
| Scolarité et administration | Gérez les comptes et les rôles de votre établissement. | D | `frontend/src/pages/gestion/Utilisateurs.jsx`, `backend/routes/userRoutes.js`. |
| Scolarité et administration | Configurez votre année, ses périodes et son calendrier. | D | `frontend/src/pages/gestion/Calendrier.jsx`, `backend/routes/calendrierRoutes.js`. |
| Scolarité et administration | Tenez une liste de vos salles. | D | `frontend/src/pages/gestion/Salles.jsx`, `backend/routes/salleRoutes.js:23-36`. |
| Scolarité et administration | Diffusez les annonces de l'établissement aux enseignants et aux étudiants. | D | `frontend/src/pages/Annonces.jsx`, `backend/routes/annonceRoutes.js:22-33`. |
| Scolarité et administration | Saisissez ou importez un emploi du temps dans le socle. | B | La saisie de séances existante est rattachée à la planification. Un parcours autonome de saisie ou d'import du socle reste à prouver. |
| Enseignant | Consultez votre emploi du temps, indiquez vos disponibilités et demandez un report. | D | Trois lignes de Planification au § 4.4, à afficher séparément. |
| Enseignant | Faites l'appel à la main ou par QR code. | D | Ligne Suivi. |
| Enseignant | Complétez l'appel à la main après la séance. | D | `frontend/src/components/espaceCours/OngletAppel.jsx`, `backend/routes/presenceRoutes.js:92-96`. |
| Enseignant | Préparez l'appel à la main hors ligne et envoyez-le au retour de la connexion. | B | Pilote web derrière `APPEL_HORS_LIGNE_CLES`, `backend/services/presences/repereHorsLigne.js:46`. |
| Enseignant | Déposez des supports de cours, par exemple en PDF, DOCX ou Excel. | D | `frontend/src/pages/EspaceClasse.jsx`, `frontend/src/components/espaceCours/ZoneDepot.jsx:8-10`, `backend/routes/espaceCoursRoutes.js`. Dépôt et lecture passent par StudyLib. |
| Enseignant | Partagez des vidéos MP4 comme supports de classe. | B | Format absent du sélecteur. |
| Enseignant | Créez un devoir et corrigez le travail rendu. | B | COU-02. `shared/fonctions.js` ferme le parcours en base. |
| Enseignant | Créez et partagez un quiz depuis le Studio. | D | `frontend/src/pages/studio/MesQuiz.jsx`, `backend/routes/studioQuizRoutes.js`. |
| Enseignant | Préparez un quiz à partir de vos supports dans le quota inclus. | B | `backend/services/ia/client.js` dépend de `IA_CLE`. Le premier écran accepte PDF, DOCX et PPTX, les autres formats et le quota restent à livrer. |
| Enseignant | Lancez un jeu en classe. | D | `frontend/src/pages/jeux/Jeux.jsx:256-259`, `backend/routes/jeuxRoutes.js`. |
| Enseignant | Proposez un sondage à votre classe. | B | `backend/services/cours/sondages.js:30`, réglage éteint par défaut. |
| Enseignant | Recevez l'avis des étudiants sur votre enseignement. | B | Avis de cours, de module et sur la personne à livrer. |
| Enseignant | Saisissez les notes de votre classe. | B | Ligne Évaluations. |
| Enseignant | Demandez une attestation et signalez un problème de salle ou de matériel. | B | Lignes Documents vérifiables et Ressources, à afficher séparément. |
| Enseignant | Écrivez à votre classe par annonce. | B | `shared/fonctions.js:43` et `backend/services/annonces/interrupteur.js:19`. L'exception couvre le responsable de filière pour sa filière. |
| Enseignant | Proposez des créneaux de rendez-vous. | B | Q11 du parcours. |
| Étudiant | Consultez votre emploi du temps et scannez l'appel depuis l'application mobile. | D | Lignes Planification et Suivi, à afficher séparément et avec leur canal. |
| Étudiant | Ouvrez les supports de vos cours. | D | `frontend/src/pages/EspaceClasse.jsx`, `mobile/src/app/cours/[classe].jsx`. |
| Étudiant | Participez à un quiz ou à un jeu. | D | `frontend/src/pages/studio/Quiz.jsx:90`, `mobile/src/quiz/ouvrir.js` ouvre le navigateur Planner. |
| Étudiant | Rendez un devoir. | B | COU-02, écran et routes fermés. |
| Étudiant | Répondez à un sondage. | B | Réglage d'école éteint par défaut. |
| Étudiant | Donnez votre avis sur un cours. | B | Parcours d'avis à livrer. |
| Étudiant | Consultez les notes de votre classe qui vous concernent. | B | Ligne Évaluations, notes de classe. |
| Étudiant | Demandez un document et signalez un problème. | B | Lignes Documents vérifiables et Ressources, à afficher séparément. |
| Étudiant | Réservez un rendez-vous avec un enseignant. | B | Q11 du parcours. |
| Parent | Consultez l'emploi du temps de votre enfant. | B | Ligne Planification. |
| Parent | Lisez les annonces qui concernent votre enfant. | B | `backend/services/annonces/annonces.js` et absence de rôle parent. |
| Parent | Prenez rendez-vous avec un enseignant. | B | Q11 du parcours et compte parent à livrer. |

Bibliothèque sur la page Espace de cours, sous réserve de Q2. Texte proposé « Déposez vos supports et retrouvez ceux de vos cours dans Planner. Les fichiers de ce parcours sont servis par StudyLib. » Le dépôt et la lecture sont disponibles. Le quota par établissement reste à fixer et l'accès à la bibliothèque partagée avec prêts ne fait pas partie de cette présentation des quinze. Les SMS payés à l'usage et les futures liaisons vers les outils de cours ne reçoivent ni prix ni promesse de disponibilité dans cette phase.

## 5. Fichiers prévus pour la phase (b)

| Fichiers sous `vitrine/` | Action | Taille visée |
|---|---|---|
| `src/donnees/modules.js`, `equipement.js`, `fonctionnalites.json` et données d'actions par module | Adapter le registre et les données utilisées par le catalogue, ranger les actions par fiche avec références stables. Fractionner les données nouvelles pour tenir la limite. | ≤ 300 lignes par fichier nouveau ou modifié |
| `src/pages/[lang]/applications/[module].astro`, quatre pages de détail sous `socle/`, et composants `applications/`, `presentation/`, `catalogue/` | Route commune, un composant par rôle de page, gabarit et blocs réutilisés. Déplacer les cinq anciens points d'entrée selon le tableau des renvois. | ≤ 300 lignes chacun |
| `astro.config.mjs`, `src/i18n/langues.js`, `src/i18n/{fr,en,ar}/` | Renvois, langues construites et textes par page. FR et EN au sélecteur et dans les liens de langue. | ≤ 300 lignes pour les fichiers d'implémentation |
| `src/pages/[lang]/socle.astro`, `bientot.astro`, `faq.astro`, `comparer.astro`, pages de rôle et composants d'accueil/navigation | Aligner les textes, cartes et liens des surfaces du § 4. | ≤ 300 lignes chacun |
| `tests/` | Contrôles de données, de pages, de navigation, de langues et de non-régression des médias. | ≤ 300 lignes par fichier |

## 6. Données et migration

Les données sont éditoriales et lues au build. Aucune migration de base ni réservation de numéro. Les relations « s'utilise avec » reflètent le parcours validé et restent distinctes du registre d'activation VEN-01.

## 7. Sécurité, isolation et exigences produit

Les pages sont statiques et les médias utilisent des données de démonstration. Aucun accès aux comptes, données ou API d'école. Aucun canal I-1 à I-16 n'est touché. Réutiliser le calcul CSP par page de VIT-06 et vérifier les renvois sans script. Garder FR/EN publiés et AR en RTL et `noindex`, avec canonical localisé. EP-2 pour la navigation accessible, EP-11 pour les langues, EP-18 pour les exemples d'équipement et EP-19 pour le poids. Maintenir le contrôle d'exactitude VIT-18/18b, notamment les superlatifs.

## 7 bis. Ce que disent les études

| Ligne | Étude | Décision pour VIT-27 |
|---|---|---|
| R2, R4 et M18 | [Synthèse des études](../../etude-marche/14-reprendre-et-depasser.md) | Une page par module. Montrer les parcours réels de Planification et de l'appel. Priorité au supérieur et à la formation, vocabulaire neutre pour les usages scolaires prévus. |
| R3, R7, M1 et M2 | Même synthèse | Aligner « Avant → avec », le comparatif et le vocabulaire du socle et des modules. Garder la démonstration du calcul et du bilan sans promettre un résultat pour tous les conflits. Prix et commercialisation restent chez VEN. |
| R9, R12, R16, R18 et M17 | Même synthèse | Appel à la main, annonce ciblée et preuves du code. Réglages, quotas et connecteurs présentés selon leur état, sans référence nationale dans la copie publique. |
| C2, C3, C5, C7 à C10, N1 et N4 | [Expertise vitrine](../../etude-marche/12-expertise-site-vitrine.md) et synthèse | Garder preuves visuelles, pages par rôle, bloc équipement, contrôle des textes, vitesse et lecture des boucles selon C9. C6 reste couvert par la recette du menu sur téléphone. |
| N3 | Même synthèse | La vitrine présente les supports. Le poids affiché et la reprise du téléchargement concernent l'application COU/BIB. |

## 7 ter. EP-18 et équipements

| Contexte | Ce que voit le visiteur | Preuve ou test |
|---|---|---|
| A. Étudiant sans téléphone ni ordinateur | L'enseignant fait l'appel à la main. L'emploi du temps s'imprime. Un parcours étudiant sur appareil est décrit avec son canal. | `frontend/src/pages/Appel.jsx`, `frontend/src/utils/exportEmploiDuTemps.js` et rendu VIT-20d. |
| B. Connexion lente ou coupée | Les textes et images d'attente précèdent les boucles. Une semaine étudiante déjà consultée se relit dans le cache. L'appel hors ligne du pilote reste conditionnel. Le site public exige une connexion pour sa première ouverture. | EP-19, parcours C9, `mobile/src/app/(onglets)/semaine.jsx`, preuve du réglage de § 4.5. |
| C. Projecteur ou aucun équipement en salle | La projection sert à la démonstration du quiz, l'appel peut se faire à la main et l'emploi du temps se distribue sur papier. | `frontend/src/pages/studio/DirectProjection.jsx`, `frontend/src/pages/Appel.jsx`, `frontend/src/utils/exportEmploiDuTemps.js`, contrôle du rendu du bloc équipement. |

## 8. Tests de la phase (b)

1. Registre et actions. Vérifier 15 clés et segments attendus, uniques, et l'absence des quatre candidats, des quatre anciennes entrées du socle et de Bibliothèque en tant que seizième tuile. Vérifier les dépendances, les clés de rôle, les traductions et les liens. Une action réutilisée garde le même texte et le même état. Toute ligne D doit référencer un fichier de code suivi, hors vitrine et documentation, avec un symbole ou une route relisible. Faire échouer le test en retirant une preuve ou en remplaçant la référence par un plan. Les références contrôlent la traçabilité et la relecture établit ce qu'elles prouvent.
2. Rendu. Compter 15 fiches par langue, soit 45 fiches, et vérifier les titres, les quatre rôles, l'usage seul ou avec d'autres modules, les états, les liens du menu, du catalogue et de « Bientôt » et les destinations des renvois. Vérifier trois lignes « Selon votre équipement » sur chacun des cinq contenus historiques. Recetter FR/EN et AR RTL avec `noindex`, sans AR dans le sélecteur ni dans les alternates publics.
3. Parcours. Au clavier et sur téléphone, parcourir menu → module « Bientôt » → socle, puis FAQ et Comparer. Rejouer axe-core et les tests des boucles et des personnages, dont la connexion lente et le mouvement réduit. Chercher un libellé de rôle dans le catalogue et suivre une ligne D d'un module « Bientôt ».
4. Construction et gardes. Rejouer les unitaires, tests de rendu, contrôles de CSP de l'image, de neutralité et de superlatifs repris par `.github/workflows/vitrine.yml`. Mesurer EP-19 sur toutes les nouvelles URL avec le plafond de 204 800 octets. Consigner le maximum et les mesures pour Accueil, Planification, Appel et Comparer dans les langues construites.

## 9. Étapes de livraison

1. Soumettre ce plan et ses textes à la relecture du coordinateur puis au visa du chef.
2. Une fois la mission (b) reçue, livrer les données et les adresses, y compris les renvois, puis les fiches et le socle.
3. Mettre à jour les surfaces de navigation, faire la recette de la vitrine et remettre la fiche de session au coordinateur.

## 10. Risques et retour arrière

Les risques sont les promesses déduites d'un plan seul, les favoris cassés, la confusion entre la tuile « Bientôt » et ses actions déjà disponibles, ainsi que le surpoids des pages avec vidéos et personnages. Les tests de preuves, de renvoi, de rendu et de poids couvrent ces régressions. L'ancienne image statique reste utilisable pour le retour arrière, sans effet sur les données de l'application. Les renvois sont livrés avec les nouvelles pages dans la même image.

## 11. Hors périmètre

Activation des modules par école, tarifs et quotas chiffrés, livraison d'actions métier, changement de réglage du serveur, Restauration, Transport, Internat, Santé, et publication du site. Cette phase livre le plan et la fiche de session.
