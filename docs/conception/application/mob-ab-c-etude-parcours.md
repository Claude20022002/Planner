# MOB-ab-c · Avenant 2 · Parcours complet de l'étudiant, composants et mouvement — étude

| | |
|---|---|
| Plan parent | [mob-ab-c-version-c.md](mob-ab-c-version-c.md) (validé le 9 déc. ; avenant 1 validé) |
| Origine | demande du chef le 9 déc. : bibliothèque de composants fluide, icônes animées, pas d'animation sur les actions répétées, et une liste de fonctions de l'étudiant à placer « selon une étude du pourquoi » |
| Rédigé par | Claude (session Claude Code), le 2026-12-09 |
| **Validé** | validé par le chef le 9 déc. 2026 (questions 22 à 33 tranchées ; 25, 27, 28, 31 hors de C par la réponse 24) |

## 1. Ce que demande le chef

Scolarité et pédagogie : planning du jour, de la semaine, du mois ; détail de chaque cours ; notes par semestre ; absences ; projets ; devoirs (dépôt d'un rapport ou d'un devoir, TP, TD, supports) avec le nom, le prénom et l'adresse électronique de l'enseignant ; demande de document ; une discussion de classe (« chat pour la chasse » : lu comme **classe**, à confirmer, question 29) ; ressources : offres de stage de l'école, retours d'expérience, recommandations de projets, de vidéos ou de formations assistées par l'IA ; le scan pour la présence et pour rejoindre un jeu ou un quiz ; et ce qui existe déjà.

## 2. Ce qui existe, fonction par fonction (lu sur la branche, SDK 58)

| Fonction | Application | Serveur | Manque |
|---|---|---|---|
| Planning jour, semaine, mois | Tableau (aujourd'hui, prochain jour), Semaine, Mois (`semaine.jsx`) | `GET /api/emplois-du-temps/moi`, 62 jours | vue « jour » propre ; préchargement (MOB-06, lot de Cursor en cours) |
| Détail d'un cours | `FicheSeance.jsx`, `cours/[classe].jsx` (espace de cours) | séance, salle, **nom de l'enseignant seulement** : « ni email ni téléphone » (`monEmploiDuTemps.js:123`, choix écrit) | l'adresse de l'enseignant : décision de confidentialité (question 25) |
| Notes par semestre | rien | rien : VSC-08 (évaluations, crédits, jurys du supérieur) est « à faire » | tout le serveur (VSC-08) |
| Absences | rien | `GET /api/presences/miennes` (ses présences) | l'écran ; « absence » = séance sans présence : règle à écrire (question 30) |
| Devoirs, dépôts, supports | `devoir/[id].jsx`, bibliothèque, `module/[code]` | devoirs, dépôt de fichier (COU-02, drapeau `DEVOIRS_FICHIER_ACTIFS`), supports | le dépôt sur le téléphone suit le drapeau de COU-02 |
| Projets | idées de projets (bibliothèque) | `idees-projets` dont `POST /ia` avec crédits ; PFE (VSC-11) à faire | suivi de projet (VSC-11) |
| Demande de document | rien | certificats et attestations : DOC-01 « livré en branche » ; guichet des demandes : COM-04 à faire | circuit de demande (DOC-01 + COM-04) |
| Discussion de classe | rien | questions de classe (COU-04, visé, migration 0104 : l'étudiant pose, l'enseignant répond, modéré, rien vers une IA) ; messagerie libre : COU-08 **conditionnelle** (modération, Q-17) | écran des questions de classe ; la messagerie libre attend Q-17 |
| Offres de stage | `stage/offres/` | `offres-stage` | — |
| Retours d'expérience | `stage/partager.jsx` | `avis-stage` (STA-03 : anonyme par défaut, visible de toute l'école) | lecture des avis dans l'application à vérifier |
| Recommandations par l'IA (projets, vidéos, formations) | rien | idées de projets par IA (`/ia`) seulement | tout le reste ; EP-13 (aucun envoi vers un tiers sans décision du chef), données de l'étudiant vers une IA, vidéos YouTube (traceurs d'un tiers) : question 31 |
| Scan : présence, jeu, quiz | onglet Scanner (`scan.jsx`), quiz direct, sessions de jeu | `presences/scanner`, quiz direct, sessions de jeu | — |
| Déjà là | alertes, annonces, cours, supports, jeux, compte, langue, thème | — | — |

**Conséquence.** La version C est une **application** : elle montre ce que le serveur fournit. Les notes, la demande de document, la messagerie libre et les recommandations par l'IA demandent d'abord une fonction du serveur, dans un autre module, avec sa propre conception (et, pour les notes et l'IA, une migration ou une décision légale). Je ne les invente pas côté téléphone (question 24).

## 3. Où placer chaque fonction, et pourquoi

**Règles de placement** (RI-01, skill `expo-animation`, `conception-mobile` § 1) :

1. **Fréquence** : ce qui sert plusieurs fois par jour est à un geste ; une fois par semaine, à deux ; une fois par mois, à trois, dans une rubrique.
2. **Lieu** : en salle, on scanne d'une main, pouce en bas au centre ; dans le couloir, on cherche « où et quand », debout, vite.
3. **Cinq onglets au plus** (au-delà, la barre se lit mal à 320 px) ; une tâche par écran.
4. Le compte et les réglages ne sont pas une tâche : ils vont derrière l'avatar, en haut.

**Barre d'onglets proposée** (question 26) :

| Onglet | Contenu | Fréquence | Pourquoi ici |
|---|---|---|---|
| **Aujourd'hui** | prochaine séance (salle, heure, enseignant), séances du jour, changements, devoirs à rendre sous 48 h, annonces nouvelles | plusieurs fois par jour | la première question d'un étudiant est « où et quand maintenant » ; un coup d'œil suffit |
| **Planning** | jour, semaine, mois (sélecteur en haut) ; une séance ouvre le **détail du cours** : salle, horaire, enseignant, supports, devoirs du cours, questions de classe | plusieurs fois par jour à par semaine | un seul endroit pour le temps ; le détail du cours rassemble ce qui dépend du cours (devoirs, supports, discussion) plutôt que de les éparpiller |
| **Scanner** (au centre) | présence, jeu, quiz : un seul geste, le type se lit dans le code | une à plusieurs fois par jour, en salle | action principale en classe, au pouce ; un seul scanner pour trois usages évite de choisir avant de viser |
| **Études** | devoirs et dépôts, absences, notes par semestre (quand VSC-08 existera), projets, mes cours, demandes de documents | une fois par semaine | le suivi de sa scolarité ; ce n'est pas l'urgence du jour |
| **Ressources** | offres de stage, retours d'expérience, idées de projets, bibliothèque, jeux et activités, recommandations (quand elles existeront) | une fois par mois | l'avenir et l'apprentissage hors cours : important, pas pressé |

En haut de chaque onglet : la cloche des alertes et l'avatar (compte, langue, thème, mots de passe, déconnexion). Les **jeux et activités** quittent la barre (aujourd'hui, un onglet à eux) pour Ressources : on y entre surtout par le scan du code de l'enseignant.

## 4. Composants : bibliothèque ou kit maison (question 22)

Décisions déjà prises : style UIX-10h (5 déc.) : icônes **Lucide**, boutons en pilule, champs à 8 px, barre d'onglets à fond plein, **composants maison, sans Tailwind, pas de Lottie** (coordinateur, 5 déc., 21 h). Le skill `expo-design-system` demande un petit jeu de composants tirés des jetons ; le skill `expo-animation` demande d'utiliser **d'abord les composants natifs** d'Expo Router (vraie barre d'onglets native, feuilles du bas natives, menus natifs) plutôt que de les refaire.

| Option | Ce qu'elle donne | Ce qu'elle coûte |
|---|---|---|
| **A. Kit maison sur composants natifs** (proposition) | barre d'onglets native (`NativeTabs`), feuilles natives (`formSheet`), menus natifs ; une dizaine de composants maison tirés de la charte (bouton, champ, carte, ligne de liste, puce, sélecteur jour-semaine-mois, état vide, squelette, bandeau hors ligne) ; retours d'appui en transitions CSS de Reanimated (déjà installé) | aucune refonte ; `expo-haptics`, `react-native-gesture-handler` et `lucide-react-native` à ajouter (décidé pour Lucide) |
| B. React Native Paper (Material 3) | beaucoup de composants prêts, thème | rendu Material sur iPhone ; à habiller pour la charte ; contraire à « composants maison » |
| C. Tamagui | thèmes, compilateur, rapide | lourd à mettre en place ; contraire à « composants maison » |
| D. Bibliothèque Tailwind (gluestack, HeroUI Native, React Native Reusables) | composants modernes copiés dans le projet | revient sur « sans Tailwind » (NativeWind ou équivalent) |

Avant toute dépendance : compatibilité avec la SDK 58 lue dans la documentation de la version, poids mesuré (EP-19), licence notée.

## 4 bis. Paper et Tailwind ensemble : la règle (réponse 22)

1. **Une seule source de valeurs** : `shared/charte/jetons.json`. Le thème de Paper (couleurs, rayons, polices) et la configuration de Tailwind en sont **générés** ; aucune couleur écrite à la main dans l'un ou l'autre.
2. **Qui fait quoi** : Paper pour les composants complexes et accessibles (boîte de dialogue, menu, message en bas d'écran, sélecteur de date, liste avec actions) ; Tailwind (NativeWind) pour la mise en page, les espacements et les composants simples (carte, puce, bouton en pilule). Un composant n'est jamais stylé par les deux.
3. **Les écrans existants** gardent leurs styles actuels ; ils passent au nouveau système écran par écran, pas en une fois.
4. **Avant l'installation** : versions compatibles avec la SDK 58 lues dans la documentation de chaque projet, poids mesuré (EP-19), licences notées ; ce sont des dépendances majeures, accordées par le chef le 9 déc.

## 5. Icônes animées et mouvement

**Icônes** (question 23). `lucide-animated`, retenu pour le site, est fait pour le web (Motion) : il ne tourne pas dans React Native.

- **Proposition** : Lucide partout, et **six icônes animées au plus**, dessinées avec Reanimated aux seuls moments rares : présence validée (coche qui se trace), quiz rejoint, devoir déposé, cloche qui sonne à une alerte nouvelle, scan qui cherche, actualisation réussie.
- Autre voie : Lottie et un jeu d'icônes animées existant (Lordicon, par exemple) : revient sur « pas de Lottie », ajoute du poids et une licence à lire.

**Mouvement : rien sur ce qui se répète** (demande du chef, skill `expo-animation`, RI-22) :

| Fréquence | Exemples | Mouvement |
|---|---|---|
| plus de 100 fois par jour | changer d'onglet, défiler, ouvrir le clavier, passer jour/semaine/mois | **aucun** (les onglets ne glissent jamais) |
| des dizaines de fois | appui sur un bouton ou une ligne, ouvrir une séance | presque rien : réduction à 97 % en 120 ms, retour haptique léger |
| de temps en temps | feuille du bas, message, filtre | animation native de la plateforme |
| rare | présence validée, devoir déposé, ouverture de l'application | ressorts et icônes animées : le « plaisir » est réservé ici |

## 6. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 22 | Bibliothèque de composants | A : kit maison sur composants natifs (§ 4) ; ajout de `expo-haptics`, `react-native-gesture-handler`, `lucide-react-native` | **les deux ensemble : React Native Paper et Tailwind (NativeWind)** (9 déc., contre ma recommandation ; revient sur « composants maison, sans Tailwind » du 5 déc.). Garde : § 4 bis | tout |
| 23 | Icônes animées | Lucide et six icônes animées maison aux moments rares ; pas de Lottie | Lucide et six icônes animées maison (9 déc.) | icônes |
| 24 | Périmètre de la version C | C couvre ce que le serveur fournit (planning, détail du cours, scan, devoirs, absences, stages, retours, idées de projets) ; notes, demande de document, messagerie libre et IA deviennent des fonctions du serveur à part, données au coordinateur | ce que le serveur fournit (9 déc.) ; notes, documents, messagerie libre, IA : fonctions du serveur à part, au coordinateur | tout |
| 25 | Adresse de l'enseignant visible de l'étudiant | non pour l'instant (choix écrit du serveur) ; le contact passe par les questions de classe (COU-04) ; si oui : adresse de l'école seulement, décision de confidentialité et changement du serveur dans EDT | conséquence de la réponse 24 : le serveur n'envoie pas l'adresse, C ne l'affiche pas ; demande du chef transmise au coordinateur (changement du serveur dans EDT, décision de confidentialité) | détail du cours |
| 26 | Barre d'onglets | Aujourd'hui, Planning, Scanner, Études, Ressources ; compte derrière l'avatar (§ 3) | oui, ces cinq onglets (9 déc.) | navigation |
| 27 | Notes par semestre | écran prévu dans Études, montré seulement quand VSC-08 existe | conséquence de la réponse 24 : écran fait quand VSC-08 existe | Études |
| 28 | Demande de document | écran prévu, branché sur DOC-01 (certificats) quand il est fusionné, et sur COM-04 (guichet) ensuite | conséquence de la réponse 24 : écran fait quand DOC-01 est fusionné | Études |
| 29 | « Chat pour la chasse » | c'est la **classe** : les questions de classe de COU-04 dans le détail du cours ; la messagerie libre attend COU-08 (modération) | questions de classe (COU-04) dans le détail du cours si le serveur les fournit ; messagerie libre hors de C (réponse 24) ; lecture « classe » à confirmer | détail du cours |
| 30 | Absence | une séance publiée de ses groupes, passée, sans présence enregistrée ; justificatif plus tard | séance passée sans présence (9 déc.) | Études |
| 31 | Recommandations par l'IA | plus tard, plan IAG à part : traitement sur le serveur de l'école, sans données personnelles vers un tiers, liens vers les vidéos sans lecteur YouTube intégré ; décision du chef (EP-13, CNDP) | conséquence de la réponse 24 : hors de C, plan IAG à part | Ressources |
| 32 | Retour haptique | oui, léger, à l'appui des actions principales et aux moments rares ; désactivable dans Compte | oui, léger, comme proposé (9 déc.) ; **en plus** : squelettes pour les chargements, et effet élastique quand le défilement arrive en bout (rebond natif d'iOS, étirement natif d'Android 12 et plus ; rien de refait à la main) | composants |
| 33 | Fonctions oubliées (§ 7) | les reprendre une à une avec le chef | Mes examens, Calendrier de l'année, Où est la salle ? (9 déc.) ; « Ajouter à mon agenda », recherche et widget : non | — |

## 7. Fonctions oubliées, proposées

| Fonction | Pourquoi | Serveur |
|---|---|---|
| **Mes examens et convocations** | la date, la salle et la place d'un examen sont ce qu'un étudiant vérifie le plus en période d'examens | examens publiés déjà lus par l'emploi du temps ; convocations (EDT-06, #452) |
| **Calendrier de l'année** : vacances, fériés, périodes d'examens | prévoir ses semaines | fériés selon le pays (ADM-11), événements |
| **Ajouter à mon agenda** (iPhone, Google) | un seul agenda pour tout | `mobile/src/agenda.js` existe |
| **Salle : où est-elle ?** (bâtiment, étage) | nouveaux étudiants, grands campus | campus et salles existent |
| **Recherche** dans ses cours, supports et annonces | retrouver sans fouiller | à faire |
| **Widget** « prochaine séance » sur l'écran d'accueil du téléphone | zéro ouverture d'application | build natif nécessaire, pas Expo Go |

## 8. Étapes, si validé

1. Composants du kit et icônes (option retenue), sans changer les écrans : tests et grille d'interface.
2. Barre d'onglets et Aujourd'hui ; Planning (jour, semaine, mois) et détail du cours.
3. Études : devoirs, absences ; Ressources : stages, retours, idées de projets, jeux.
4. Mesures (ouverture, poids) et comparaison A/B/C, comme au plan.

Chaque étape : fichiers de moins de 300 lignes, français et anglais dans `i18n.js`, captures à 320 px, texte à 200 %, mouvement réduit, mode avion. MOB-06 (préchargement) reste le lot de Cursor, relu avant d'être commité.

## 9. Détail du cours : brief (skill `conception-mobile`)

| | |
|---|---|
| **Validé** | validé par le chef le 9 déc. 2026 (questions 34 à 37 tranchées) |

**Contexte et objectif.** Un étudiant touche une séance (Aujourd'hui, Planning). Souvent dans un couloir, d'une main, avec un réseau incertain. Sa tâche : **savoir où, quand et avec qui pour cette séance, puis ce qui dépend de ce cours** (à rendre, supports, questions). Aujourd'hui c'est une feuille du bas (`FicheSeance.jsx`) : date, heure, salle, enseignant, groupe, visio, et un bouton vers les supports du module.

**Ce que le serveur fournit** (vérifié dans le code) :

| Bloc | Source | Remarque |
|---|---|---|
| séance | `GET /api/emplois-du-temps/moi` : cours (`id_cours`), groupe (`id_groupe`), enseignant (nom seulement), salle, créneau, statut, visio | déjà en cache (MOB-06) : lisible hors ligne |
| où est la salle | `BlocSalle` (Cursor) | campus et étage |
| à rendre | `GET /api/devoirs` (quiz, drapeau `DEVOIRS_ACTIFS`) et `GET /api/devoirs/fichiers` (COU-02, drapeau `DEVOIRS_FICHIER_ACTIFS`), filtrés sur `id_cours` | drapeau coupé : le bloc n'apparaît pas |
| supports | `GET /api/classes/:idCours/:idGroupe/supports` (espace de cours) | l'écran complet existe : `cours/[classe].jsx` |
| questions de classe | `GET /api/questions-classe/classes/:idCours/:idGroupe/fils` (COU-04, monté dans `app.js`) ; poser : `POST …/fils` avec `X-Reference-Demande` | un étudiant n'est jamais nommé aux autres (seul l'enseignant l'est) ; modération sur le serveur |
| adresse de l'enseignant | non servie (`monEmploiDuTemps.js`, « ni email ni téléphone ») | réponse 25 : transmis au coordinateur |

**Ambiance** : calme, net, scolaire.

**Références (on reprend une idée, jamais un écran)** :
- Calendrier d'Apple, détail d'un événement : la couleur du calendrier en tête, puis des lignes groupées icône + texte. On reprend la **hiérarchie** : titre, puis groupes de lignes.
- Google Classroom, travaux d'un cours : la date limite en puce à droite de chaque devoir. On reprend **la puce d'échéance** (« dans 2 j », « en retard »).
- Material 3, listes et en-têtes de section : on reprend **les sections courtes avec « Tout voir »** plutôt qu'une liste complète.
- Réglages d'iOS : groupes de lignes sur fond de cellule. On reprend **le regroupement**, avec les rayons de la charte.

**Structure** : un **écran entier**, poussé dans la pile (retour par glissé natif et par le bouton retour, RI-19), route `seance/[id]` :

1. **En-tête** : pastille à la couleur du cours, nom du cours (titre), type et code. Bandeau de statut si la séance est reportée ou annulée ; pour un report, l'ancienne date barrée puis la nouvelle.
2. **Cette séance** : date, heures, enseignant, groupe ; `BlocSalle` ; **« Rejoindre la visio »** en bouton pilule : c'est la seule action principale de l'écran (RI-01), et seulement pour une séance à distance.
3. **À rendre** : les devoirs non rendus de ce cours, du plus proche au plus lointain, avec la puce d'échéance ; toucher ouvre `devoir/[id]`. « Rien à rendre pour ce cours. » si vide.
4. **Supports** : les trois derniers publiés pour la classe ; « Tous les supports » ouvre `cours/[classe]`.
5. **Questions de classe** : les trois dernières (titre, « répondue » ou « sans réponse ») ; « Poser une question » et « Toutes les questions » ouvrent l'écran des questions.

**États** : la séance s'affiche tout de suite (cache) ; chaque bloc 3 à 5 charge **seul**, avec son squelette (mêmes dimensions), son échec avec « Réessayer », son état vide ; hors ligne, une ligne « Hors connexion : à voir avec le réseau » à la place du bloc. Rien ne bloque l'écran entier.

**Mouvement** : ouverture d'une séance = geste fréquent : la poussée native de la pile et rien d'autre ; appui à 97 % en 120 ms ; aucune animation de bloc ni de liste ; mouvement réduit respecté.

**Contraintes** : 320 px, texte à 200 %, droite à gauche, mode avion.

**Ce qu'on ne veut pas** : des onglets internes, un carrousel, un chargement qui bloque tout l'écran, l'adresse de l'enseignant (non servie), des espacements de lettres (RI-43).

**Fichiers** (≤ 300 lignes chacun) : `mobile/src/app/seance/[id].jsx` ; `mobile/src/seance/` : `EnteteSeance.jsx`, `BlocAFaire.jsx`, `BlocSupports.jsx`, `BlocQuestions.jsx`, `donnees.js` (logique pure : devoirs du cours, échéances, séance retrouvée dans le cache par son identifiant) ; appels ajoutés à `mobile/src/api/donnees.js`. La séance passe à l'écran par son identifiant et sa date : retrouvée en mémoire, sinon dans le cache de sa semaine (lien d'une alerte, hors ligne). Tests Jest de la logique et des textes FR et EN.

**Questions** :

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 34 | Forme du détail | écran entier poussé dans la pile, à la place de la feuille du bas (partout : Aujourd'hui, Planning) | écran entier (9 déc.) |
| 35 | Questions de classe dans C | lire **et** poser depuis le téléphone (anonyme pour les camarades, modéré sur le serveur), plus signaler | lire, poser, signaler (9 déc.) |
| 36 | Déposer un devoir « fichier » depuis le téléphone | plus tard, à l'étape Études : il faut une dépendance (`expo-document-picker`) ; ici, le devoir s'affiche et s'ouvre | plus tard, à l'étape Études (9 déc.) |
| 37 | Répartition | moi : l'écran du détail ; Cursor : l'écran des questions de classe (liste, fil, poser, signaler) | moi le détail, Cursor l'écran des questions (9 déc.) |

## 10. Reprise visuelle après l'essai sur téléphone : brief (skill `conception-mobile`)

| | |
|---|---|
| **Validé** | validé par le chef le 9 déc. 2026 (questions 38 à 46 tranchées) |

**Ce que dit le chef (9 déc., après avoir lancé l'application).** La barre de navigation est la même, seuls les titres ont changé. Beaucoup de pages restent à faire. Les éléments ne sont pas bien placés. Les animations sont à revoir. Les textes doivent être humanisés avec le skill `humanizer`, sans points entre les mots. L'affichage du planning (liste, semaine, mois) est à améliorer. On doit pouvoir identifier l'école à laquelle on est connecté. Les quiz et les jeux ne s'ouvrent que par le scan, sur diffusion de l'enseignant, comme la présence.

**Ce que j'ai vérifié dans le code (constat, avant toute proposition).**

- **Deux styles dans une même application.** Seuls la barre du bas, le détail du cours, les écrans Études et les questions de classe sont dans le style de l'avenant 2 (NativeWind, Lucide, `Appui`). Le Planning, Aujourd'hui, Ressources, le Compte, les quiz, les jeux, le scanner, les devoirs, les annonces et les stages sont restés dans l'ancien style : feuilles de style maison, icônes `MaterialCommunityIcons`, capitales espacées, police « panneau ». Le § 8 de ce document parlait du contenu des onglets, pas de leur peau : c'est mon écart, et c'est ce que vous voyez.
- **La barre du bas** a gardé sa forme (pleine largeur, verre, trait de 2 px). Seuls ses libellés et ses icônes ont changé.
- **43 points médians** (` · `) sortent du code, 25 dans `i18n.js`, pour coller des morceaux de phrase (« Sans réponse · Un étudiant · 9 déc. »).
- **L'identité de l'école** est lue sur le serveur (`GET /api/etablissement`, `src/ecole.js`, avec copie sur le téléphone) et ne sert qu'à l'ouverture animée et à la connexion. Aucun écran ne la montre ensuite.
- **Jeux** : la rubrique « Jeux et activités » de Ressources et l'onglet caché `jeux` mènent à une liste, alors que ces activités démarrent par le scan.

**Ambiance.** Calme, net, léger. Un seul langage visuel sur tous les écrans.

**Ce qu'on reprend d'ailleurs (idées seulement).**

- Barre flottante des applications de transport et de banque : on reprend **la pilule détachée des bords, avec une pastille pleine sous l'onglet actif qui seul montre son libellé**.
- Material 3, planificateur d'agenda : on reprend **la bande de jours en tête de la vue Jour et le curseur « maintenant » dans la grille de la semaine**.
- Apple Calendrier, vue du mois : on reprend **les points de couleur sous le jour et la liste du jour sélectionné dessous**.
- Réglages d'iOS : on reprend **le regroupement en lignes sur fond de cellule** pour le Compte.

**Effets nommés, et ce qui reste immobile.**

| Élément | Effet | Mouvement |
|---|---|---|
| Barre du bas | **barre flottante en pilule** (marges de 12 px, rayon en pilule, verre conservé, filet de la charte), **pastille d'onglet actif**, Scanner au centre légèrement plus grand | aucun au changement d'onglet (geste répété, § 5) |
| Passage d'un écran à l'autre | poussée native de la pile pour toute page de détail (déjà le cas du détail du cours) ; fondu court seulement pour ce qui se pose par-dessus (scanner, feuilles) | 200 ms (charte), natif |
| Listes et cartes | **cascade de 40 ms**, décalage de 12 px et fondu, **au premier affichage seulement**, durée totale sous 320 ms | `useReducedMotion` : état final directement |
| Retour d'appui | réduction à 97 % en 120 ms (`Appui`), partout où il manque encore | 120 ms |
| Ouverture au lancement | Planner garde 1,1 s, l'école (logo plus grand, nom dessous) 1,3 s ; sans logo ni nom reçus du serveur, Planner seul | 2,4 s au plus, un appui la passe ; **écart : l'exception à RI-22 passe de 1,8 à 2,4 s** (décision de la session, à confirmer par le chef) ; mouvement réduit : rien |

**Les quatre chantiers, dans cet ordre.**

1. **Socle visuel.** Barre flottante ; en-tête commun `board/Ecran` au nouveau style ; **badge de l'école** (logo et nom court lus sur le serveur, jamais écrits dans le dépôt) ; règle « pas de point médian » appliquée aux composants communs. Le planning en dépend.
2. **Planning (Jour, Semaine, Mois, Liste).** Une seule barre de vues en pilules ; flèches et libellé de période ; bouton « Aujourd'hui ». Carte de séance : pastille de la couleur du cours, heures à gauche, cours et salle sur deux lignes, état seulement s'il sort de l'ordinaire ; la séance en cours est repérée. Semaine : blocs arrondis aux couleurs des cours, curseur « maintenant ». Mois : points de couleur sous le jour, détail du jour dessous. Tout en NativeWind et Lucide.
3. **Aujourd'hui, Ressources, Compte.** Aujourd'hui : prochaine séance en tête, puis ce qui demande une action. Ressources : stages, partager mon stage, bibliothèque ; **la rubrique « Jeux et activités » disparaît**. Compte : lignes groupées (alertes, téléphone, mot de passe, langue, déconnexion) et l'école connectée en haut.
4. **Écrans d'action.** Scanner (présence, rejoindre un quiz ou un jeu sur diffusion), quiz, jeux, résultats, devoirs, annonces, stages, bibliothèque, au même style.

**Les textes.** Le skill `humanizer` (installé le 9 déc., `.claude/skills/humanizer`) s'applique en français d'abord, puis l'anglais est recalé sur le même sens, en mode fichier et chaîne par chaîne. Le point médian entre deux mots disparaît : un détail devient une ligne à part, une pastille ou une virgule. Les phrases qui décrivent le serveur (confidentialité, signalement) gardent leur sens exact. Les textes d'Études et de questions restent dans leurs fichiers `textes.js` et sont joints à `i18n` par une fonction commune : `i18n.js` (déjà plus de 300 lignes) ne grossit plus.

**Contraintes.** 320 px (la pilule : environ 59 px par onglet, 96 px pour l'actif avec son libellé : à mesurer), texte à 200 % (libellé coupé, étiquette d'accessibilité complète), droite à gauche, mouvement réduit, mode avion. Données fictives ; le nom et le logo de l'école ne viennent que du serveur.

**Ce qu'on ne veut pas.** Un point médian entre deux mots ; un mélange d'anciens et de nouveaux écrans ; un mouvement au changement d'onglet ; une animation qui retarde un geste répété ; le nom de l'école écrit dans le dépôt.

**Fichiers.** Barre : `mobile/src/app/(onglets)/_layout.jsx`, `mobile/src/verre/`. Planning : `mobile/src/semaine/*`, `mobile/src/app/(onglets)/semaine.jsx`. Badge : `mobile/src/ecole.js` (lecture) et un composant dans `mobile/src/ui/`. Textes : `mobile/src/i18n.js` et les `textes.js`. Chaque fichier ≤ 300 lignes ; tests de la logique, de la parité FR et EN et des routes.

**Questions** :

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 38 | Forme de la barre | pilule flottante, pastille sous l'onglet actif | barre flottante en pilule (9 déc.) |
| 39 | Pages à reprendre | Ressources, Compte, Aujourd'hui, écrans d'action | les quatre (9 déc.) |
| 40 | Jeux et quiz | accessibles par le scan seulement : la rubrique « Jeux et activités » est retirée de Ressources | par le scan, sur diffusion de l'enseignant (9 déc.) |
| 41 | Animations | écran à écran, listes et cartes, ouverture au lancement ; l'école visible | oui, et l'école identifiable (9 déc.) |
| 42 | Textes | humanizer, français puis anglais, sans point médian | comme recommandé, sans points entre les mots (9 déc.) |
| 43 | Vue du Planning à l'ouverture | Jour sur téléphone (la journée d'abord), et la dernière vue choisie est gardée ensuite | Jour (9 déc.) |
| 44 | Où l'école se voit | badge (logo et nom court) en haut de chaque onglet, nom complet dans le Compte | badge en haut de chaque onglet seulement (9 déc.) ; le nom complet dans le Compte n'est pas retenu |
| 45 | Ouverture au lancement | à dire : ce qui vous gêne dans la séquence actuelle | l'école n'apparaît pas assez : son nom et son logo prennent plus de place et de temps que Planner (9 déc.) ; durée totale toujours bornée, jamais d'attente du serveur au-delà de 2,5 s. Réalisé : 2,4 s au total (voir le tableau des effets) |
| 46 | Répartition | moi : socle, planning, Aujourd'hui ; Cursor, après sa relecture : Ressources, Compte et écrans d'action, sur ses propres fichiers | moi : socle, planning, accueil ; Cursor : le reste (9 déc.) |
