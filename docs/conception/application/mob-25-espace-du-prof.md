# MOB-25 · L'espace du prof : quiz, formulaires, classe et jeux — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec QUI pour les quiz et les formulaires, JEU pour le catalogue |
| Branche | `etude/mob-25-espace-du-prof` (ce plan) ; une branche par lot ensuite |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-26, après l'essai du chef sur son iPhone |
| Maquette | [maquette.html](mob-25/maquette.html), [image](mob-25/maquette.png) : dix écrans |
| Migration | aucune dans ce plan ; le lot E attend la 0085, réservée à QJE-14c |
| Public | **les profs seulement** (chef, 26 déc.) ; les écrans de l'étudiant relèvent de [MOB-24](mob-24-page-du-cours.md) |
| **Validé** | par le chef (Claude20022002), le 2026-12-26 : « Tu as mon accord », les huit propositions du § 3, avec la précision « pour les profs uniquement » |

## 1. Objet et critère de « terminé »

Demande du chef du 26 décembre, quatre captures à l'appui : « Quiz » et « Mes quiz » font double emploi ; Quiz et Formulaires ont le même logo ; la liste des étudiants passe sur les boutons de la classe, et rien ne dit que ces boutons défilent ; les jeux ne s'affichent que sur ordinateur, comme dans un magasin de jeux ; le formulaire ressemble à celui de Google ; le quiz aussi, avec la même structure ; l'IA part d'un fichier, d'un lien ou d'un support déjà déposé.

C'est terminé quand :

- le prof a une seule application « Quiz », et Formulaires a son propre logo ;
- la page d'une classe se lit sans rien faire défiler de côté, et aucune liste ne recouvre un bouton, à 320 dp et avec un texte à 200 % ;
- un prof écrit un quiz de trois questions, le donne à deux classes et lit les copies sans quitter « Quiz » ;
- l'IA crée des questions depuis un support, un fichier, un lien ou un sujet ;
- aucun écran du prof sur le téléphone ne liste de jeu, et le site lui montre le catalogue avec les images ;
- un formulaire de plusieurs questions, anonyme ou non, part vers une classe et ses réponses se lisent sur le téléphone ;
- les tests du § 8 passent, et le chef a vu les écrans sur son iPhone.

## 2. Ce qui existe

- **Deux tuiles pour les quiz.** `/direct` lance un quiz ou un jeu ; `/quiz-enseignant` crée, génère et donne. Les deux listent les mêmes quiz. L'écran `/direct` demande la classe tout en bas de la page, après tous les jeux.
- **Relance.** Le serveur rend les 200 dernières passations (`GET /studio-quiz/sessions`), avec leur classe et leur mode. Le téléphone ne montre que celles qui sont ouvertes, et « Mes quiz » du site n'en montre que le nombre. Rien ne permet de relancer un quiz depuis son historique.
- **Logos.** `mobile/src/navigation/logosModules.js` donne `activites.svg` à la fois à `direct` et à `formulaires`.
- **Page d'une classe.** `mobile/src/cours/Parties.jsx` est une barre qui défile de côté. Elle n'a ni `flexGrow: 0` ni `flexShrink: 0` : la hauteur se comprime et la liste des étudiants, sans marge haute, passe dessus. C'est un défaut.
- **Fil d'une classe.** Il montre les supports ouverts des 30 derniers jours, déjà présents dans Supports.
- **Éditeur de question.** La bonne réponse se marque en touchant un carré numéroté, sans aucune explication.
- **IA.** Le téléphone propose déjà un sujet, un support d'une classe et un fichier (PDF, Word, PowerPoint, 20 Mo). Il manque le lien, côté téléphone et côté serveur.
- **Formulaires.** Le téléphone n'a que le sondage à une question (EC-9). Le Studio du site écrit déjà un questionnaire de plusieurs questions (QJE-14a et 14b). **Les étudiants ne peuvent pas encore y répondre** : le serveur refuse avec `REPONSE_NON_OUVERTE` jusqu'à QJE-14c.
- **Jeux.** Onze jeux et onze images existent (`shared/jeux/`). Le site les liste sans image. Depuis le 21 octobre, l'étudiant n'a plus de catalogue sur le site : il rejoint une partie par son code.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Une seule application « Quiz » ? | Oui : écrire, créer avec l'IA, donner en direct ou à faire seul, lire les copies. | oui, comme proposé (26 déc.) | A |
| 2 | La page d'une classe de la maquette convient-elle ? | Oui : une ligne par partie, chacune ouvre son écran. Le Fil disparaît, car il répète Supports. On écrit « Étudiants ». | oui, comme proposé (26 déc.) | A |
| 3 | Un étudiant sans ordinateur peut-il encore rejoindre le jeu lancé en classe ? | Oui, en scannant le QR affiché au tableau. Le téléphone du prof ne liste plus aucun jeu, et il ne lance un jeu que depuis un ordinateur. | oui (26 déc.) ; l'écran de l'étudiant ne change pas | A |
| 4 | Qui voit le catalogue sur ordinateur ? | Proposé : le prof et l'étudiant. | **le prof seulement**, d'après la précision du chef (26 déc.) ; la décision du 21 octobre reste pour l'étudiant | C |
| 5 | Quels types de question sur le téléphone ? | Choix unique, cases à cocher, vrai ou faux, réponse courte. Les autres types restent sur le site ; le téléphone les affiche sans les modifier. | oui, comme proposé (26 déc.) | B |
| 6 | Quels liens pour l'IA ? | Une page web ou un PDF public, en `https`. Ni YouTube, ni Drive, ni page qui demande un compte. Le serveur va lire une adresse donnée par un utilisateur : votre accord vaut pour les protections du § 7. | oui, comme proposé (26 déc.) | D |
| 7 | Lancer QJE-14c, qui ouvre les réponses des étudiants ? | Oui, avec la migration 0085 déjà réservée. Son plan court vous sera soumis avant le code. D'ici là, le sondage à une question reste. | oui, comme proposé (26 déc.) | E |
| 8 | Le logo de Formulaires ? | Celui de la maquette en attendant ; le dessin de Fahd le remplacera. | oui, comme proposé (26 déc.) | A |

Précision du chef, 26 déc. : « les quiz sont vraiment inspirés de Wooclap, c'est notre propre Wooclap ». Le prof écrit de petits quiz pour sa classe et les relance depuis son historique. « Mes quiz » n'est pas un doublon et reste sur le site, sous un autre nom : **« Quiz », partout** (chef, même jour), au téléphone comme sur le site. Dans l'écran du téléphone, la liste s'intitule « Tous les quiz » pour ne pas répéter le titre. L'historique et la relance entrent donc dans les lots A (téléphone) et F (site).

### Avenant du 26 déc. : « + Créer » dans la classe, plus d'application Formulaires

Le chef veut que chaque action vise directement une classe. Il a proposé un menu à trois points, puis validé un bouton visible (« Je valide tes propositions ») : un menu caché poserait le même problème que les boutons qui défilaient. Cet avenant l'emporte sur la réponse 8, sur les § 1 et 4.1 pour la tuile et le logo, et sur « Ajouter pour cette classe » du § 4.5.

- **La tuile Formulaires disparaît**, avec son logo. « Enseigner » garde Mes classes et Quiz.
- **« + Créer »**, en haut de la page d'une classe, ouvre une feuille : un support, une annonce, un quiz, un sondage ; un devoir quand les devoirs sont ouverts ; un formulaire au lot E. Une ligne éteinte par l'école ne s'affiche pas. La classe est déjà choisie. Là où l'envoi à plusieurs classes existe, le prof peut en ajouter avant d'envoyer.
- **Sondage, au lot A** : la feuille ouvre l'écran actuel du sondage à une question (`/formulaires/[classe]`), et la classe a une ligne « Sondages » vers ceux déjà créés. Au lot E, cette ligne devient « Formulaires ». Avec QJE-19, le sondage se crée dans Quiz.
- **Les trois points** ne servent qu'à agir sur un élément existant : modifier, fermer, archiver.
- **Quiz reste une application** : le prof y garde ses quiz et les relance dans plusieurs classes. Depuis une classe, « Un quiz » propose d'en écrire un ou d'en prendre un déjà prêt, et « Donner aux étudiants » a cette classe cochée.
- `/formulaires` renvoie vers « Mes classes » ; `/formulaires/[classe]` reste.

### Avenant du 27 déc. : une seule place pour chaque action, plus de bouton « Créer »

Décision du chef, le 27 décembre, après l'essai sur son iPhone : « Si toutes les options sont déjà présentes, le bouton Créer devient comme une redondance d'appel à l'action et il ne faut pas de redondance sur les écrans chez le prof. […] simplifier l'utilisation, et placer les éléments aux endroits où ils doivent être placés. » Cet avenant remplace « + Créer » de l'avenant du 26 décembre.

- **Page d'une classe** : plus de bouton ni de feuille « Créer ». Une ligne par partie, et l'action d'ajout est dans la partie. Le nombre d'étudiants n'est écrit que sur sa ligne.
- **Ligne « Quiz »** : elle manquait, le quiz n'était accessible que par « Créer ». Elle dit combien de quiz la classe a reçus et combien sont en cours.
- **Quiz ouvert depuis une classe** : ce que cette classe fait en ce moment, ce qu'elle a déjà reçu (« Relancer »), puis les autres quiz prêts. Un quiz n'est jamais listé deux fois.
- **Supports** : un seul bouton à la fois. « Ajouter un support » laisse sa place au choix du fichier ou du lien ; une classe sans section propose seulement de les créer. « Annuler » referme.
- **Devoir** : l'énoncé suit la consigne, dont il est la suite ; la date et l'heure viennent après. 23:59 est la première heure proposée, puis la journée à partir de 8 h ; les heures de nuit sont à la fin. « Annuler » referme.
- **Règle pour tout écran du prof** : une action a une seule place, celle de l'objet qu'elle concerne. « Écrire au groupe », dans une séance, reste : c'est un autre écran, et il ouvre la même saisie.

### Avenant du 27 déc. : l'éditeur comme Google Forms, tous les types, suivi animé

Demande du chef, le 27 décembre, capture de Google Forms à l'appui : « Sur les quiz on ne peut pas rajouter d'autre question d'autre forme. Je veux vraiment un Google Form. […] et avec système de suivi des réponses animé et interactif comme Wooclap. » Cet avenant remplace la réponse 5 (quatre types) et complète le § 4.2. Visé par la coordination de Cursor, par délégation : fonction M, sans migration, sans donnée nouvelle, dans la direction que le chef a donnée.

**L'éditeur (lot B).** Un quiz a trois onglets, comme dans Google Forms.

- **Questions.** En tête, une carte avec le titre et la description, qui s'écrivent sur place. Puis une carte par question, une seule ouverte à la fois. « Ajouter une question » ouvre la liste des types, chacun avec son icône et une phrase. Le type se change ensuite dans la carte. Une carte se duplique, monte, descend et se supprime.
- **Types écrits sur le téléphone** : choix unique, cases à cocher, vrai ou faux, réponse courte, nombre, remise en ordre, association, texte à trous, réponse rédigée. La liste dit lesquels ne se posent pas en direct. Une zone sur une image se modifie sur le site.
- **Texte à trous** : le prof met entre crochets ce que l'étudiant doit trouver, par exemple « La capitale du Maroc est [Rabat]. » Une barre sépare deux réponses acceptées : [Rabat/Ribat]. Un texte dont un trou a une liste déroulante se modifie sur le site.
- **Réponses.** Les classes qui ont reçu le quiz, avec le nombre de copies, puis la réussite question par question en barres pour la plus récente. L'écran se relit tout seul tant que le quiz est ouvert.
- **Paramètres.** Temps total, ordre des questions et des réponses, nombre d'essais, moment de la correction. Ce sont les réglages que le serveur a déjà.
- **Enregistrement.** Une carte s'enregistre quand on la quitte. Si elle est incomplète ou si l'envoi échoue, elle reste ouverte avec la raison.

**Le suivi en direct.** L'écran de pilotage montre le temps qui reste, le nombre de réponses reçues sur le nombre d'étudiants présents, et à la correction des barres qui se remplissent, le nuage des réponses courtes et le nombre de réponses justes. Le classement s'affiche en lignes. « Voir les réponses arriver » montre les barres avant la correction, sur le téléphone du prof seulement : l'écran projeté ne change pas, pour que personne ne suive les autres. Le serveur ajoute pour cela `suivi` à la vue du prof quand elle est demandée avec `?suivi=1` : un nombre par réponse, sans nom ni bonne réponse.

**Hors de ce lot.** Sondage, nuage de mots, échelle et question ouverte en direct sont le lot 1 de [QJE-19](../jeux/qje-19-quiz-complet.md), qui dépend de l'anonymat de la migration 0085. L'image d'une question viendra dans un lot à part. « Obligatoire » n'existe pas dans un quiz noté : une absence de réponse vaut zéro. Les sections restent aux formulaires (lot E).

| Fichier | Rôle |
|---|---|
| `mobile/src/app/quiz-enseignant/[id].jsx` | les trois onglets |
| `mobile/src/enseignant/quiz/editeur/` | cartes, champs par type, liste des types, onglets, brouillons |
| `mobile/src/direct/suivi/` | compteur, barres, nuage, classement |
| `backend/services/studio/direct.js`, `backend/routes/quizDirectRoutes.js` | `suivi` |

Tests ajoutés : chaque type se lit, s'écrit et repart identique vers le serveur ; une carte incomplète ne se ferme pas ; une carte vide jamais touchée disparaît sans message ; un échec garde la saisie ; dupliquer et déplacer ; réglages envoyés seuls ; `suivi` absent sans la demande, refusé à un autre prof, sans nom ni bonne réponse ; mouvement réduit.

### Correctif du 27 déc. : le clavier dans l'éditeur

Retour du chef après son essai sur iPhone : « Lorsque je crée un quiz par moment le clavier me gêne chez le prof et j'ai du mal à ajouter des questions. » Visé par la coordination de Cursor : correctif S, sans migration ni choix de produit.

Cause : la barre du bas (« Question », « Donner aux étudiants ») est hors de la zone qui défile. Sur iPhone, le clavier la recouvre, et rien ne le ferme. Une carte neuve défile aussi jusqu'à son dernier bouton, ce qui sort son énoncé de l'écran. Enfin, si la carte en cours est incomplète, « Question » ne fait rien de visible : la raison s'écrit dans la carte, souvent hors de l'écran.

- La barre monte au-dessus du clavier. Tant qu'il est ouvert, elle montre « Question » et « Fermer le clavier » ; « Donner aux étudiants » revient ensuite.
- Le clavier se ferme aussi quand on fait défiler la page.
- Le champ en cours reste visible entre le haut de l'écran et la barre.
- « Question » ferme le clavier et enregistre la carte, puis ouvre la liste des types. Une carte incomplète garde la liste fermée, et la barre dit pourquoi.
- Les écrans d'une classe (support, annonce, devoir) suivent aussi le clavier : `mobile/src/classes/EcranClasse.jsx`.

| Fichier | Rôle |
|---|---|
| `mobile/src/formulaire/useClavier.js` | clavier ouvert ou non, champ en cours gardé visible |
| `mobile/src/enseignant/quiz/editeur/PiedQuestions.jsx` | la barre du bas |

Tests : barre avec et sans clavier ; carte incomplète, liste fermée et raison dans la barre ; calcul du défilement, champ caché en haut, en bas, déjà visible ou plus grand que l'écran.

## 4. Solution

### 4.1 Applications et Quiz

« Enseigner » garde trois tuiles : Mes classes, Quiz, Formulaires.

```mermaid
flowchart LR
    Q[Quiz] --> N[Nouveau quiz]
    N --> M[Écrire les questions]
    N --> I[Quiz avec l'IA] --> R[Relire] --> M
    Q --> M
    M --> D[Donner aux étudiants]
    D --> L[En direct] --> P[Pilotage]
    D --> S[À faire seul] --> C[Copies et résultats]
```

- « Nouveau quiz » propose « Écrire les questions » ou « Avec l'IA ».
- « En cours » montre les quiz ouverts, avec la classe et le nombre de copies. Cette partie disparaît quand aucun quiz n'est ouvert.
- « Déjà donnés » est l'historique : le quiz, la classe, la date, le nombre de copies et la réussite moyenne, du plus récent au plus ancien. Une ligne ouvre les résultats.
- « Relancer » ouvre « Donner aux étudiants » avec la même classe et le même mode, que le prof peut changer. Il crée une nouvelle passation avec un nouveau code et les questions actuelles du quiz. Les anciens résultats restent. Un quiz archivé garde sa ligne sans « Relancer ». Un quiz donné en direct montre sa date et « En direct », sans nombre ni réussite, et sa ligne n'ouvre rien : le serveur ne compte pas encore ces parties (QJE-19, lot 1).
- « Donner aux étudiants » demande la classe, puis « En direct » ou « À faire seul ». Le direct ne prend qu'une classe. À faire seul, chaque classe a sa propre ouverture, comme le serveur le fait déjà.
- L'adresse `/direct` ouvre « Quiz ». Les adresses `/direct/quiz/[id]` et `/direct/jeu/[id]` restent, pour les parties en cours.

### 4.2 Écrire un quiz

- Une page : le titre, puis une carte par question. Une seule carte est ouverte ; les autres se lisent en deux lignes.
- Le type est un menu, à la place des boutons.
- « Touchez le rond de la bonne réponse. » reste écrit au-dessus des réponses. La bonne réponse a une coche et un texte en gras : la couleur n'est pas seule à le dire.
- « Expliquer la réponse » ouvre le champ à la demande.
- En bas : « Question » en ajoute une, « Donner aux étudiants » termine.
- Chaque carte s'enregistre quand on la quitte. Si l'envoi échoue, la carte reste ouverte avec ce qui est écrit et la raison.

### 4.3 Quiz avec l'IA

Quatre sources, chacune sur une ligne : un support de vos classes, un fichier du téléphone, un lien, un sujet. Le nombre et la difficulté sont dessous. Les questions arrivent « à relire », comme aujourd'hui, et un quiz non relu ne part pas.

Pour un support déjà déposé, le prof choisit la classe, puis le document. Un support qui est lui-même un lien passe par la même lecture que « Un lien ».

### 4.4 Formulaires

Même page que le quiz, sans bonne réponse, avec « Obligatoire » par question et « Réponses anonymes » pour tout le formulaire. Types : choix unique, cases à cocher, liste déroulante, échelle, nombre ; réponse écrite en nominatif seulement (QJE-14, réponse 6). Les sections et les sauts s'écrivent sur le site ; le téléphone les affiche.

Les réponses se lisent par question, en barres avec leur nombre. Rien ne s'affiche sous 3 réponses anonymes. L'interrupteur de l'école, `questionnaires_actifs`, reste éteint par défaut.

### 4.5 Une classe

- Quatre lignes : Étudiants, Supports, Annonces, Questions ; « Devoirs » s'ajoute quand il est ouvert. Chacune dit son nombre et ce qui attend le prof, par exemple « 2 sans réponse ».
- « Un support » et « Une annonce » ouvrent directement la saisie.
- « Étudiants » a une recherche et un tri par nom de famille. Il ne montre ni courriel ni téléphone, comme aujourd'hui.
- Une notification avec `partie=…` ouvre l'écran de cette partie ; `partie=fil` ouvre Supports.

### 4.6 Les jeux, sur ordinateur

- L'écran est celui du prof. L'étudiant qui ouvre `/jeux` va toujours vers « Quiz », comme depuis le 21 octobre.
- Un jeu à la une avec sa grande image, « Reprendre » pour les jeux commencés, puis un rayon par domaine. Recherche et filtre par domaine en haut.
- Le jeu à la une change chaque semaine, dans l'ordre du catalogue. Aucune note, aucun nombre de joueurs : nous n'avons pas ces chiffres.
- Au survol ou au clavier, l'image grandit un peu et la fiche du jeu devient cliquable en entier. Rien ne bouge si l'ordinateur demande moins d'animations. La une ne défile pas toute seule.
- La fiche d'un jeu montre l'image, ce qu'on y apprend, ses défis, sa source, « Jouer » et « Lancer avec une classe ».
- Un jeu ajouté au catalogue avec son image apparaît seul dans son rayon.
- Sur un appareil tactile sans souris (`pointer: coarse`, sans `any-pointer: fine`) et sous 900 px de large, l'écran dit : « Les jeux s'ouvrent sur un ordinateur. » Sur un ordinateur, le catalogue se range sur moins de colonnes : un prof qui agrandit la page à 200 % garde ses jeux (WCAG 1.4.4 et 1.4.10). Une partie rejointe par QR ou par code s'ouvre quand même.

Les images font 512 px. La une les affiche à 400 px : elles seront un peu douces sur un écran à haute densité.

### 4.7 Composants et textes

Aucune nouvelle bibliothèque (réponse 7 de MOB-24). Les textes sont passés au skill unslop : « Nouveau quiz », « Écrire les questions », « Avec l'IA », « En cours », « Tous les quiz », « Déjà donnés », « Relancer », « Donner aux étudiants », « En direct, pendant le cours », « À faire seul », « Touchez le rond de la bonne réponse. », « Ajouter une réponse », « Expliquer la réponse », « Un support de vos classes », « Un fichier du téléphone », « Un lien », « Un sujet », « Créer les questions », « Réponses anonymes », « Vous ne saurez pas qui a répondu quoi. », « Chercher un nom », « Reprendre ».

## 5. Lots et fichiers

| Lot | Contenu | Serveur | Dépend de |
|---|---|---|---|
| **A** | une tuile Quiz, « + Créer » dans la classe, tuile Formulaires retirée, page d'une classe, étudiants, jeux retirés du téléphone du prof, « Donner aux étudiants », « Déjà donnés » et « Relancer » | non | questions 1, 2, 3, 8 |
| **B** | éditeur de quiz sur une page | non | A, question 5 |
| **C** | catalogue des jeux sur le site | non | question 4 |
| **D** | un lien comme source de l'IA, téléphone et site | oui | question 6 |
| **E** | formulaires sur le téléphone | par QJE-14c et 14d | B, question 7, migration 0085 |
| **F** | « Déjà donnés » et « Relancer » dans « Quiz » du site | non | A, pour garder les mêmes règles |

A et C n'écrivent pas les mêmes fichiers et peuvent avancer en même temps. COU-15 et le lot C de MOB-24 touchent aussi la page d'une classe : ils passent après le lot A.

| Fichier | Lot | Rôle |
|---|---|---|
| `mobile/src/navigation/rubriquesEnseignant.js`, `logosModules.js` | A | tuiles |
| `mobile/src/app/quiz-enseignant/index.jsx`, `donner/[id].jsx` (créé), `mobile/src/app/direct/index.jsx` (renvoi) | A | Quiz unique |
| `mobile/src/app/classes/[classe]/index.jsx`, `eleves.jsx`, `supports.jsx`, `annonces.jsx`, `questions.jsx`, `devoirs.jsx` (créés à partir de `[classe].jsx`) | A | un écran par partie |
| `mobile/src/app/quiz-enseignant/[id].jsx`, `mobile/src/enseignant/quiz/EditeurQuestion.jsx`, `CarteQuestion.jsx`, `question.js` | B | éditeur |
| `frontend/src/pages/jeux/Jeux.jsx`, `frontend/src/components/jeux/CatalogueJeux.jsx`, `JeuALaUne.jsx`, `RayonJeux.jsx`, `FicheJeu.jsx` (créés) | C | catalogue |
| `backend/services/ia/lireLien.js` (créé), `backend/services/studio/iaGeneration.js`, `backend/routes/studioQuizRoutes.js`, `mobile/src/enseignant/quiz/ChoixSource.jsx`, le dialogue d'IA du site | D | lecture d'un lien |
| `frontend/src/pages/studio/MesQuiz.jsx`, `frontend/src/components/studio/QuizDonnes.jsx` (créé) | F | historique et relance |
| `mobile/src/app/formulaires/**`, `mobile/src/enseignant/formulaires/**` | E | formulaires |

## 6. Données et migration

Aucune table ni colonne dans les lots A à D. Le lot E lit les tables de QJE-14c (`ReponsesAnonymes`, `ParticipationsAnonymes`, migration 0085), dont le plan sera validé à part.

## 7. Sécurité, isolation et exigences produit

- **Lien lu par le serveur (lot D).** Le serveur n'ouvre qu'une adresse `https` publique, sur le port 443, sans identifiant dans l'adresse. Il refuse toute adresse privée, locale ou réservée, en IPv4 et en IPv6. Il se connecte à l'adresse qu'il vient de contrôler et refait le contrôle à chaque redirection, trois au plus. Il s'arrête à 10 secondes ou 20 Mo, n'accepte que du HTML ou du PDF, n'exécute aucun script et n'envoie ni cookie ni nom d'école. Le message d'échec ne décrit pas ce que le serveur a trouvé. Quota et plafond de l'IA inchangés. La relecture de sécurité est faite avant la fusion, et la fusion revient au chef.
- **Contenu lu.** Le texte d'une page est une donnée pour l'IA, jamais une consigne. Chaque question reste à relire par le prof.
- **Droit d'auteur.** L'écran dit au prof de n'utiliser que des documents qu'il a le droit d'utiliser.
- **Droits.** Une classe, un quiz ou un formulaire d'un autre prof répond 404, comme aujourd'hui.
- **Mineurs.** Les réponses 5 à 8 de QJE-14 s'appliquent : anonymat par construction, effacement après 12 mois, avis d'un juriste avant d'allumer chez une école de mineurs.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | il répond au quiz ou au formulaire depuis le site ; le quiz s'imprime (QUI-M2a) | parcours existants |
| **B. Connexion lente ou coupée** | la carte en cours d'écriture reste à l'écran si l'envoi échoue ; les images du catalogue pèsent 15 Ko au plus chacune | test hors ligne |
| **C. Ordinateur et projecteur, ou rien** | le jeu se lance depuis l'ordinateur et se rejoint par QR | parcours de la partie |

## 8. Tests

- Applications : deux tuiles dans « Enseigner », pas de Formulaires, aucun logo en double entre deux tuiles (test sur toute la liste).
- Régression : la page d'une classe n'a plus de barre qui défile ; à 320 dp et à 200 %, aucune ligne n'en recouvre une autre.
- Page d'une classe : aucun bouton « Créer » ; une fonction éteinte n'a pas de ligne ; ligne « Quiz » ; la classe suit jusqu'à « Donner aux étudiants » ; `/formulaires` renvoie vers « Mes classes ».
- Quiz : créer, dupliquer, supprimer, marquer la bonne réponse au toucher et au lecteur d'écran, envoi refusé puis repris, une et deux classes, direct avec une seule classe, quiz non relu refusé.
- Relance : même classe et même mode proposés, nouveau code, anciens résultats intacts, quiz archivé sans « Relancer », quiz modifié depuis, questions de l'IA non relues refusées.
- Anciennes adresses : `/direct`, `partie=fil`, `partie=annonces&ecrire=1`, partie de jeu en cours.
- Téléphone : aucun écran du prof ne liste un jeu ; le QR d'un jeu ouvre toujours la partie chez l'étudiant.
- Catalogue : l'étudiant est toujours renvoyé vers « Quiz » ; chaque jeu du catalogue a une image et paraît dans son rayon ; recherche sans résultat ; clavier ; mouvement réduit ; une de la semaine stable pour une même date.
- Lien : chaque refus du § 7, dont une redirection vers une adresse interdite et un nom qui change d'adresse entre le contrôle et la lecture ; page trop lourde, page vide, PDF.
- Formulaires : obligatoire, anonyme sous 3 réponses, interrupteur éteint.
- Accessibilité : contraste en clair et en sombre, droite à gauche, TalkBack et VoiceOver, les sept suites de règles d'interface.

## 9. Retour arrière

Chaque lot se retire en revenant sur son commit, sans donnée à reprendre. Le lien de l'IA a un interrupteur dans la configuration du serveur, éteint tant que la relecture de sécurité n'est pas faite.
