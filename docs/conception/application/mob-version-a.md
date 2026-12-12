# MOB · Version A de l'application mobile, « Maintenant » (test A/B/C) — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · lot 4 du plan [mob-finir-application.md](mob-finir-application.md) (branche `doc/mob-finir-application`, validé par le chef le 9 déc.) |
| Branche | `feat/mob-version-a`, partie de `origin/main` `cdbc7b3c` le 9 déc. ; identifiant **MOB-12a** (coordination, 9 déc.) |
| Rédigé par | Claude (session Claude Code de Whissy), le 2026-12-09 |
| **Validé** | **validé le 9 déc. 2026** par la coordination, à la demande du chef, sur la PR #471 (compte Claude20022002, 22 h 42 UTC) ; question 1 tranchée par le chef. Règle du chef du 9 déc. : Whissy gère sa branche et ses plans ; les plans suivants de A n'attendent plus de visa ; seul ce qui entre sur `main` est relu |

Plan court, comme le veut le lot 4 : **écrans, navigation et style seulement**. Le socle commun (règles, `api/donnees.js`, cache, préchargement, traductions communes, appel) n'est pas touché ici. Ce qui manque au socle se demande dans une PR à part, pour les trois versions (plan du chef, § 4.3).

## 1. Objet et critère de « terminé »

**Objet.** La version A de Whissy : une application qui répond d'abord à la question « qu'est-ce que je dois faire maintenant ? ». À l'ouverture, une grande **carte du moment**, puis le **fil de la journée**. Trois onglets : **Maintenant**, **Mes cours**, **Moi**. Elle fait ce que fait la version C (le « quoi »), avec sa propre navigation, ses propres écrans et son propre style (le « comment »). Rien n'est copié des écrans de C.

**Terminé** quand, sur les deux appareils du protocole (iPhone 12 Pro en Expo Go et émulateur Android, question 7 du plan C), avec les mêmes données fictives que B et C :

1. **Étudiant** : il lit le moment, sa journée et sa semaine, même sans réseau ; il scanne la présence et rejoint un quiz ; il lit ses nouveautés (annonces et alertes) ; il ouvre ses cours, leurs supports et ses devoirs ; il voit ses absences et, quand le lot 1b existe, dépose un justificatif ; il voit ses notes et ses documents (questions 9 et 10) ; il règle langue, thème, alertes, mot de passe.
2. **Enseignant** (après le lot 2) : il lit sa journée et sa semaine ; la carte du moment porte « Faire l'appel » ; il fait l'appel en ligne, puis sans réseau (après le lot 3).
3. **Protocole commun** ([comparaison-abc.md](../../recette/comparaison-abc.md), sur `feat/mob-ab-c`) : T1 à T5, cinq essais chacune, médiane ; ouverture à froid, trois mesures ; poids de l'APK et du premier chargement. Chiffres notés dans la PR et dans le tableau A/B/C.
4. **Règles d'interface** : la grille du § 9 de [regles-interface.md](../../plan/regles-interface.md) est remplie dans la PR, sans règle [B] non tenue ; lisible à 320 dp, texte à 200 %, clair et sombre, mouvement réduit.

## 2. Ce qui existe

Lu sur `origin/main` `cdbc7b3c` (rien de neuf sur `main` depuis), sur `origin/feat/mob-ab-c` et sur le plan du chef.

- **Pile** : Expo SDK 57, expo-router, Reanimated 4.5, `react-native-svg`, Inter, `@expo/vector-icons` (`mobile/package.json`). Ni NativeWind ni Lucide sur `main`. La version C est passée en **SDK 58**, avec NativeWind, Lucide et `expo-document-picker` (plan C, § 14) : les mesures de A et de C ne se comparent pas tant que les deux ne sont pas sur la même SDK (question 1).
- **Style décidé pour le mobile** (UIX-10h, issu de l'étude #383 de Whissy, chef et coordinateur, 5 déc., `decisions.md` l. 996-997) : icônes Lucide, boutons et choix en pilule, champs à 8 px, barre d'onglets à fond plein, **composants maison sans Tailwind**, sans Lottie.
- **Thème** : `mobile/src/theme.js` (159 lignes) tire de la charte un thème clair et un thème sombre ; `mobile/src/ecole.js` garde la couleur principale de l'école (D-21), `null` si l'école n'en a pas.
- **Navigation de `main`** : `(onglets)/_layout.jsx` avec Aujourd'hui, Semaine, Scan, Bibliothèque, Jeux, Compte. Celle de C : Aujourd'hui, Planning, Scanner, Études, Ressources (pilule flottante en verre). A n'a ni l'une ni l'autre.
- **Données lisibles par l'étudiant** (`mobile/src/api/donnees.js`) : séances (`/emplois-du-temps/moi`, 62 jours au plus), alertes, annonces, cours (`/etudiant/cours`), supports, sondages, devoirs (fermés par `DEVOIRS_ACTIFS = false`, `shared/fonctions.js:9`), historique des quiz, bibliothèque, offres de stage.
- **Ce qui manque au socle pour A** (lu dans le code) :
  - **notes** : aucune route de notes pour l'étudiant ; seul `GET /api/devoirs/:id/resultats` existe, pour l'enseignant (`devoirRoutes.js:25`) ; VSC-04 est gelé en conception (`suivi.md` l. 271) ;
  - **documents délivrés** (attestations, relevés) : les routes de `documentRoutes.js` sont réservées à la planification ; la demande de document par l'étudiant demande une migration (plan des écrans de C, § 4) ;
  - **absences** : le calcul (`etudes/absences.js`, croisement des séances et de `/presences/miennes`) n'existe que sur C ;
  - **justificatif** : lot 1b, à venir ;
  - **enseignant** : la route `/emplois-du-temps/enseignant/moi`, le rôle et l'écran d'appel de référence arrivent par le lot 2 (Alexis) ; l'appel sans réseau par le lot 3.
- **Traductions** : `mobile/src/i18n.js` (902 lignes) porte le français et l'anglais ; pas d'arabe dans l'application (RI-28 le demande).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | **SDK** : A part de `main` en SDK 57 ; C est en SDK 58, gardée par le chef le 9 déc. | A ne change pas de SDK seule. Le passage en 58 entre au socle par une PR à part (le commit de C, § 14), pour A, B et C ; A se rebase dessus avant toute mesure | le chef : `main` passe en SDK 58 par #472 ; A se rebase sur `main` après sa fusion, avant toute mesure (9 déc.) | code |
| 2 | **Dépendances de style** | A suit UIX-10h : composants maison et `StyleSheet` sur les jetons de la charte, **sans NativeWind** ; icônes `lucide-react-native` (choix du chef du 5 déc. pour le mobile), ajoutée par `npx expo install`, poids de l'APK noté avant et après ; aucune autre dépendance | accepté, sur la branche A seulement (choix du chef du 5 déc., UIX-10h) ; poids de l'APK avant et après dans la PR (9 déc.) | code |
| 3 | **La couleur d'accent unique** | la couleur principale de l'école (D-21, `ecole.js`) ; à défaut, `bleu` de la charte en clair et `bleu-clair` en sombre. Elle sert à l'action principale, au jour choisi et aux grands chiffres ; jamais à un état (RI-03). Contraste vérifié sur les deux fonds ; si la couleur de l'école ne tient pas 4,5:1, le repli de la charte la remplace | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | style |
| 4 | **Carte du moment, étudiant : ordre et seuils** | dans cet ordre : (a) cours en cours : « en cours, jusqu'à 10 h 30 », salle ; (b) prochain cours du jour : « dans 12 min » en grand chiffre si moins de **60 min**, sinon l'heure ; (c) devoir à rendre dans les **48 h** (si les devoirs sont ouverts) ; (d) nouveautés non lues (annonces, changements de planning) ; (e) rien aujourd'hui : le prochain jour de cours. Les deux seuils au chef | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 5 | **Carte du moment, enseignant** | « Faire l'appel » de **15 min avant** le début à la fin de la séance, si le serveur rend `peut_appeler` ; l'appel reste du jour même (`appel.js:109-110`). Sinon, la séance suivante, comme pour l'étudiant. Le seuil au chef | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code (après le lot 2) |
| 6 | **La semaine avec trois onglets** | dans Maintenant, une **bande des sept jours** au-dessus du fil : toucher un jour montre son fil ; deux boutons « semaine précédente » et « semaine suivante » ; le glissé latéral en plus, jamais seul (RI-40). Hors du jour même, la carte du moment laisse la place au fil. **Pas de vue mois** : examens, événements et vacances s'insèrent dans le fil de leur jour. Forme nouvelle (une liste par jour plutôt qu'une grille, RI-04) : lisible à 320 dp et à 200 %, où une grille de sept colonnes ne l'est pas | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 7 | **Le scan sans onglet à lui** (présence, quiz, jeu) | pendant un cours en cours, l'action principale de la carte est « Scanner la présence » ; le reste du temps, un bouton texte « Scanner » dans l'en-tête de Maintenant (pas d'icône seule, RI-05). Un quiz ou un jeu se rejoint par le même bouton | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 8 | **Nouveautés** (annonces et alertes) | un bouton « Nouveautés » avec leur nombre dans l'en-tête de Maintenant, qui ouvre une page de la pile ; la nouveauté la plus récente peut aussi occuper la carte du moment (question 4, d) | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 9 | **Notes** : aucune route pour l'étudiant | dans Moi, « Notes » montre ce que l'étudiant peut déjà lire : résultats de quiz, et de devoirs quand ils sont ouverts. Les notes d'examen attendent une route du socle (VSC-04), demandée à part ; jusque-là, l'écran le dit en une phrase, sans liste vide trompeuse (RI-27) | d'accord : A montre ce qui existe et le dit ; la route viendra avec VSC-04, hors de A (9 déc.) | code |
| 10 | **Documents** : aucune route des documents délivrés pour l'étudiant | dans Moi, « Documents » montre les documents gardés sur le téléphone (supports et fichiers lus hors ligne) et ouvre la bibliothèque ; les attestations et leur demande viennent avec la fonction DOC qui crée la route (migration, au chef), pas dans A | d'accord : A montre ce qui existe et le dit ; les routes viendront avec DOC, hors de A (9 déc.) | code |
| 11 | **Calcul des absences**, présent sur C seulement | c'est une règle pure : elle entre au socle (lot 1) par une PR à part, et sert à A, B et C ; A ne la recopie pas. Le bouton « Déposer un justificatif » n'apparaît que quand la route du lot 1b existe | au socle par une PR à part, avec le lot 1, tenue par la session de la version C ; A ne la recopie pas ; le justificatif attend VSC-03a (lot 1b) (9 déc.) | code |
| 12 | **Mes cours, côté enseignant** (les « classes » du bloc E n'ont pas encore de routes) | ses cours de la semaine, groupés par cours et par groupe, lus de `/emplois-du-temps/enseignant/moi` ; chaque séance ouvre son appel. Supports et annonces à la classe quand leurs routes existent | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code (après le lot 2) |
| 13 | **Ce que l'application fait déjà, hors du brief** (offres et retours de stage, bibliothèque, idées de projet, jeux) | une rubrique « À l'école » en bas de Moi, qui mène à ces pages, reprises dans le style de A une à une ; quiz et jeux restent ouverts par le scan. Le tour 1 mesure T1 à T5 seulement | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 14 | **Écran d'appel** : celui de référence du lot 2, ou le sien ? | le sien, sur la logique du socle (`appel/statuts.js`, `peut_appeler`) : une ligne par étudiant, un toucher par statut, le compte en grand chiffre (« 18 présents sur 24 »), « Annuler » après chaque geste (RI-07) ; sans réseau, seulement sur le coffre du lot 3 | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code (après les lots 2 et 3) |
| 15 | **Accès et ouverture** | A reprend le parcours d'accès « carte sobre » que Whissy a conçu (connexion, adresse de l'école, mot de passe), redessiné dans le style A (question 2 du plan du chef). **Aucune animation d'ouverture** : l'écran natif, puis Maintenant tout de suite (EP-3) | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) | code |
| 16 | **Traductions** | les textes propres à A dans un espace de noms à part (`mobile/src/a/textes.js`), en français et en anglais comme le reste de l'application ; l'arabe suit quand le socle l'ajoute. Mise en page en propriétés logiques dès maintenant (RI-41) | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) ; une ligne de branchement dans `i18n.js`, si nécessaire, reste sur la branche A | code |
| 17 | **Écrans de `main` que A n'utilise plus** (onglets Semaine, Bibliothèque, Jeux, Compte ; `board/*`, `verre/*`) | retirés **sur la branche A seulement** ; les pages encore utiles (document, quiz, jeux, stage) restent dans la pile | proposition retenue, choix de la version A (règle du chef du 9 déc., rapportée par la coordination sur #471) ; en SDK 58, `jeux.jsx` est déjà une page de la pile (#472) | code |
| 18 | **Mes cours : quels cours** (`/etudiant/cours` ne rend que les classes qui ont un support ou des questions ouvertes) | l'union des cours des séances gardées sur le téléphone (autant de jours que le préchargement) et de ces classes, par code de cours ; un cours ouvre sa classe (celle du groupe de sa prochaine séance), sinon la page de son module | Whissy, 10 déc. : l'union (`src/a/cours.js`) | code |
| 19 | **Mes cours : « supports nouveaux »** (aucune date de dépôt ni marque de lecture côté serveur) | le nombre de supports publiés (« 4 supports ») ; « nouveaux » demandé au socle dans une PR à part, pour A, B et C | Whissy, 10 déc. : le nombre de supports | code |
| 20 | **Boutons de semaine** : avec leurs flèches, ils ne tiennent plus sur une ligne à 411 dp | en petit texte ; plus étroit ou à 200 %, « Semaine suivante » passe à la ligne, en fin de ligne | Whissy, 10 déc. : petit texte | style |

**Socle, d'après la réponse du 9 déc.** : le préchargement arrive par #470 (MOB-06), A le lit sans le réécrire ; la SDK 58 par #472 ; le calcul des absences par une PR du lot 1.

## 4. Solution

### 4.1 Navigation

```mermaid
flowchart TB
    subgraph O["Trois onglets, barre à fond plein"]
        M["Maintenant"]
        C["Mes cours"]
        Moi["Moi"]
    end
    M --> CM["Carte du moment : une action principale"]
    M --> BJ["Bande des sept jours, puis fil du jour"]
    M --> SC["Scanner : présence, quiz, jeu"]
    M --> NV["Nouveautés : annonces et alertes"]
    CM -->|enseignant| AP["Appel d'une séance"]
    BJ --> SE["Séance : salle, enseignant, supports"]
    C --> CO["Un cours : séances, supports, devoirs, questions"]
    Moi --> AB["Absences, justificatif"]
    Moi --> NO["Notes"]
    Moi --> DO["Documents"]
    Moi --> RE["Réglages : langue, thème, alertes, téléphone, mot de passe"]
    Moi --> EC["À l'école : stages, bibliothèque, idées"]
```

Deux niveaux au plus (RI-12) : l'onglet, puis une page de la pile. Le retour d'Android et le geste de retour d'iOS ramènent toujours à l'onglet d'où l'on vient (RI-08).

### 4.2 Les écrans

- **Maintenant**. En tête : le jour (« Mercredi 9 »), en fin de ligne les boutons texte « Scanner » et « Nouveautés 3 ». Puis la **carte du moment** (questions 4 et 5) : un grand chiffre ou un grand titre, une ligne de contexte (salle, enseignant), une seule action. Puis la **bande des sept jours** et le **fil** : chaque séance sur une carte, l'heure en grand en début de ligne, matière, salle ; une séance passée s'efface (opacité réduite, avec le mot « terminé » pour ne pas dépendre de la couleur, RI-20) ; un changement porte un mot (« déplacé », « annulé ») et une icône. Sans réseau : « gardé sur ce téléphone, mis à jour à 8 h 02 » sous l'en-tête, lu du cache du socle.
- **Mes cours**. Étudiant : la liste de ses cours (`chargerMesCours`), chacun avec sa prochaine séance et le nombre de supports nouveaux. Un cours ouvre sa page : prochaines séances, supports, devoirs, questions de classe, sondages. Enseignant : question 12.
- **Moi**. En tête, le nom et la classe. Puis quatre cartes à grand chiffre : **absences** (le nombre, et le taux), **notes**, **documents**, **nouveautés**. Puis les **réglages** et « À l'école » (question 13). La déconnexion est la dernière ligne, confirmée parce qu'elle efface les copies du téléphone (RI-07).
- **Appel** (enseignant) : question 14. Une ligne par étudiant, cible de 44 × 44 au moins ; « Tout le monde présent », puis on touche les absents ; message de fin net (« appel envoyé : 22 présents, 2 absents », RI-13).
- **États** : chaque écran a ses quatre états distincts (RI-27) : squelette au chargement, échec avec « Réessayer », vide avec l'action utile (« aucun cours aujourd'hui : voir demain »), aucun résultat.

### 4.3 Style

Brief (skill `conception-mobile`, § 2) :

- **Contexte** : étudiant ou enseignant, dans un couloir ou en salle, une main, réseau incertain. Une question : « que dois-je faire maintenant ? ».
- **Ambiance** : direct, calme, confiant.
- **Effets nommés** : **carte du moment pleine largeur**, fond de la couleur d'accent atténuée, sans bordure ; **grand chiffre** (« 12 ») en Inter gras, à côté de son unité en petit (« min ») ; **cartes sans bordure**, séparées par l'espace et un fond de surface (`surface` en clair, `surface-sombre` en sombre) ; **pilules** pour les boutons et les choix (UIX-10h) ; **barre d'onglets à fond plein**, trois entrées avec icône et libellé.
- **Typographie** : Inter seule (charte). Une échelle courte, posée dans `mobile/src/a/style.js` : grand chiffre, titre d'écran, titre de carte, texte, petit texte. Toutes en unités qui suivent la taille de texte du téléphone (200 %) ; un grand chiffre qui ne tient plus passe à la ligne au lieu d'être coupé.
- **Une seule couleur d'accent** (question 3) ; le reste en tons neutres de la charte ; les couleurs d'état seulement pour un état (RI-03).
- **Mouvement**, durées de la charte seulement (RI-22) : appui en réduction à 97 % (`duree-rapide`, 120 ms) ; entrée de la carte du moment en fondu avec montée de 8 dp (`duree`, 200 ms) ; changement de jour en fondu croisé du fil (`duree`) ; page de la pile en glissement natif. Courbe `courbe-tableau`. Pas de cascade, pas de ressort, pas d'animation d'ouverture. `useReducedMotion()` : état final sans mouvement.
- **Contraintes** : 320 dp, texte à 200 %, clair et sombre, droite à gauche (propriétés logiques, aucun `letterSpacing`), hors ligne.
- **Ce qu'on ne veut pas** : verre et flou, bordures, plusieurs couleurs vives, icônes seules hors des cas de RI-05, écrans de C repris.

### 4.4 Améliorations vues du côté de l'étudiant (retenues par Whissy le 10 déc.)

Proposées après le rendu de Maintenant sur l'émulateur (clair, sombre, 200 %, 320 dp). Whissy les retient **toutes**. Chacune garde les règles d'interface : 320 dp, 200 %, clair et sombre, droite à gauche, mouvement réduit, textes traduits. Taille : P petit, M moyen.

**Carte du moment**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A1 | Cours en cours : un trait de progression fin et « encore 18 min » | P | — |
| A2 | Après le scan : « Présence enregistrée » avec une coche, au lieu de reproposer le scan | M | **socle** : aucune lecture de `/presences/miennes` dans l'application ; une fonction dans `api/donnees.js` par une PR à part (ou le lot 1) |
| A3 | Fond de la carte plus franc (la teinte tire au gris avec un accent foncé) : teinte plus nette, ou accent plein avec texte clair, contraste vérifié | P | — |
| A4 | Après le dernier cours : « Demain 09:00 · Algèbre 1 » | P | — |

**Fil de la journée**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A5 | Le cours en cours n'est pas répété en grand : une ligne marquée d'un trait d'accent dans le fil | P | — |
| A6 | Repère « maintenant » entre les séances | P | — |
| A7 | Pauses visibles (« pause 15 min », « pause déjeuner 1 h 30 ») | P | — |
| A8 | Durée de la séance (« 1 h 45 ») | P | — |
| A9 | Noms des enseignants en casse normale (RI-26) | P | — |
| A10 | Bâtiment et étage avec la salle, quand ils existent (`building`, `floor` des séances) | P | — |

**Jours et semaines**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A11 | Un point sous les jours qui ont cours ; jours sans cours atténués (contraste gardé) | P | — |
| A12 | Mois et dates de la semaine affichés (« 7 – 13 décembre ») | P | — |
| A13 | Bouton « Aujourd'hui » dès qu'on regarde un autre jour | P | — |
| A14 | Glissé d'un jour à l'autre sur le fil, les boutons restent (RI-40) | M | — |

**En-tête**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A15 | « Mis à jour il y a 2 min » au lieu d'une heure (l'heure de l'école et celle du téléphone peuvent différer) | P | — |
| A16 | Nombre de nouveautés en pastille d'accent, lu en entier par le lecteur d'écran | P | — |
| A17 | Titre avec le mois : « Jeudi 10 décembre » | P | — |

**Couleurs, fond, forme**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A18 | En clair, fond de l'écran plus distinct des cartes | P | jetons de la charte seulement |
| A19 | En sombre, vérifier que l'accent de l'école tient avant le repli `bleu-clair` | P | — |
| A20 | Rayons des cartes plus marqués | P | jetons de la charte seulement |
| A21 | Une petite pastille de couleur par cours (couleur de la filière), toujours avec le nom du cours (RI-20) | P | **change la question 3** (une seule couleur d'accent) : décision de Whissy du 10 déc. ; jamais une couleur d'état (RI-03) |

**Mouvement et retours**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A22 | Petite vibration au scan réussi et au changement de jour | P | **dépendance** `expo-haptics` absente : accord du chef à demander par la coordination (la question 2 n'accepte que Lucide) |
| A23 | Entrée du fil en cascade légère (30 à 60 ms, 320 ms au plus, rien en mouvement réduit) | P | **change le § 4.3** (« pas de cascade ») : décision de Whissy du 10 déc. |

**Mes cours et Moi**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A24 | Mes cours : initiales du cours dans un carré d'accent atténué | P | — |
| A25 | Moi : initiales de l'étudiant dans un rond d'accent, avec nom et classe | P | — |
| A26 | Mes cours : recherche au-delà de 8 cours, avec l'état « aucun résultat » (RI-27) | M | — |

**Fonctions en plus**

| N° | Amélioration | Taille | Condition |
|---|---|---|---|
| A27 | Rappel 10 min avant chaque cours, par une notification locale (`expo-notifications`, déjà installé), réglable dans Réglages, éteint par défaut | M | choix de produit de A, décision de Whissy du 10 déc. ; aucun envoi au serveur |
| A28 | « Ajouter à mon calendrier » visible depuis Maintenant (fonction existante `agenda.js`) | P | — |
| A30 | Rappels avant un examen, par des notifications locales, réglables dans Réglages | M | choix de produit de A, décision de Whissy du 12 déc. ; aucun envoi au serveur ; les examens publiés viennent déjà avec les séances (`/emploi-du-temps/moi`) |

**Réponses de Whissy du 12 déc. (A27, A28)** :

- A27, « réglable » : un interrupteur, éteint par défaut, et le choix du délai : 5, 10 ou 15 min, 10 par défaut.
- A27, horizon : les rappels des 7 prochains jours, reprogrammés à chaque ouverture et retour au premier plan de l'application, et à chaque changement du réglage ; une séance annulée ou à reprogrammer n'a pas de rappel. 7 jours restent loin de la limite d'iOS (64 notifications en attente). Les rappels sont annulés à la déconnexion.
- A27, vérification : tests Jest de la règle et de la programmation, rendu de Réglages sur l'émulateur ; le rappel lui-même se voit sur l'iPhone (Expo Go). Dans Expo Go sur Android, l'application ne charge pas `expo-notifications` (`notifications.js`) : l'interrupteur y est inactif, avec une phrase qui le dit.
- A28 : une pilule « Ajouter à mon calendrier », avec son icône, sous la bande des jours de Maintenant.
- Page d'un cours (§ 4.2, question 18) : un cours ouvre **toujours** sa page de A, même sans espace de classe : ses prochaines séances (lues de la copie de Mes cours, donc aussi sans réseau), puis ses supports quand l'espace existe, puis sondages, devoirs et questions de classe ; la page du module (documents de la Bibliothèque) reste joignable par une ligne en bas. Une séance touchée dans Maintenant ouvre cette page jusqu'à ce que `seance/[id]` existe. Le lien de notification `/cours/<cours>-<groupe>` reste valable ; sinon le paramètre est le code du cours.
- A30 (réponses de Whissy du 12 déc.) : une ligne à part dans Réglages, « Rappel avant un examen », avec son propre interrupteur, éteint par défaut comme celui des cours ; l'autorisation des notifications est demandée à l'allumage de l'un ou de l'autre. Pour chaque examen publié de l'étudiant, trois rappels : **trois jours avant à 18 h**, **le jour même à 7 h**, et **1 h avant le début**. Le rappel de 7 h est omis s'il ne tombe pas au moins 1 h avant le début (examen à 8 h) : celui d'1 h avant suffit. Un rappel déjà passé n'est pas programmé. Même mécanisme que A27 : rappels des 7 prochains jours, reprogrammés aux mêmes moments, annulés à la déconnexion, sous le même plafond (60 en tout). Seuls les examens publiés par l'école dans Planner sont concernés : une séance de cours dont le nom contient « examen » reste un cours.
- A21 (réponse de Whissy du 12 déc.) : une couleur **par cours**, pas par filière (tous les cours d'un étudiant sont de la même filière) : tirée du code du cours parmi les six couleurs de ligne de la charte (`lineColor`, stable, jamais orange, rouge ni vert) ; en sombre, éclaircie jusqu'à 3:1 sur la surface des cartes. Montrée par un point avant le nom du cours dans les cartes du fil, par le fond du carré d'initiales de Mes cours (teinte claire de la couleur, lettres au contraste du texte) et par un point en tête de la page du cours. Toujours avec le nom du cours (RI-20), jamais une couleur de statut (RI-03).

**Ordre** : la barre à trois onglets et Moi d'abord, puisque A24 à A26 en dépendent. Puis A1, A3 à A20 et A23 sur Maintenant, un commit par groupe et un rendu par groupe. Puis A24 à A28, et A21. A2 attend le socle, A22 l'accord du chef.

## 5. Fichiers créés ou modifiés

Tous dans `mobile/`, sur la branche A seulement. Chaque fichier sous 300 lignes, avec son commentaire de rôle.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/mob-version-a.md` | créé | ce plan | — |
| `src/app/(onglets)/_layout.jsx` | modifié | trois onglets, barre à fond plein | < 100 |
| `src/app/(onglets)/index.jsx` | réécrit | Maintenant | < 200 |
| `src/app/(onglets)/cours.jsx` | créé | Mes cours | < 150 |
| `src/app/(onglets)/moi.jsx` | créé | Moi | < 150 |
| `src/app/(onglets)/semaine.jsx`, `bibliotheque.jsx`, `scan.jsx`, `compte.jsx` (`jeux.jsx` est déjà dans la pile en SDK 58, #472) | retirés des onglets (question 17) | pages utiles déplacées dans la pile | — |
| `src/app/nouveautes.jsx`, `src/app/moi/absences.jsx`, `notes.jsx`, `documents.jsx`, `reglages.jsx`, `a-l-ecole.jsx` | créés | pages de la pile | < 150 chacune |
| `src/app/cours/[classe].jsx`, `src/app/seance/[id].jsx` | modifié, créé | un cours ; une séance | < 200 |
| `src/app/appel/[id].jsx` | créé (après le lot 2) | appel de l'enseignant | < 200 |
| `src/app/connexion.jsx`, `installation.jsx`, `mot-de-passe-oublie.jsx`, `reinitialiser-mot-de-passe.jsx`, `changer-mot-de-passe.jsx`, `src/auth/Formulaire.jsx` | modifiés | accès dans le style A (question 15) | inchangée |
| `src/a/moment.js` | créé | choix de la carte du moment (pur, testé) | < 120 |
| `src/a/jours.js` | créé | bande des sept jours, semaine précédente et suivante (pur, testé) | < 80 |
| `src/a/CarteMoment.jsx`, `FilJour.jsx`, `BandeJours.jsx`, `CarteSeance.jsx`, `GrandChiffre.jsx`, `Carte.jsx`, `Pilule.jsx`, `Appui.jsx`, `Etats.jsx` | créés | composants de A | < 150 chacun |
| `src/a/style.js` | créé | échelle de texte, espacements, accent (sur `theme.js`) | < 100 |
| `src/a/textes.js` | créé | textes de A, français et anglais (question 16) | < 250 |
| `__tests__/a/moment.test.js`, `jours.test.js`, `etats.test.jsx` | créés | tests du § 8 | < 200 chacun |
| `package.json`, `package-lock.json` | modifiés | `lucide-react-native` seulement (question 2) | — |

**Non touchés** : `api/donnees.js`, `api/client.js`, `cache.js`, `auth/regles.js`, `auth/AuthContext.jsx`, `i18n.js` (sauf le branchement de l'espace de noms de A, une ligne, si le socle ne le permet pas autrement), `appel/*`, `backend/`, `shared/`.

## 6. Données et migration

Aucune migration, aucune table, aucune route. Données de test : le jeu fictif commun aux trois versions (plan C, § 6). Rien de réel dans le dépôt ni dans les captures.

## 7. Sécurité, isolation et exigences produit

- **Rôles** : ceux que le socle accepte (`regles.js`) ; A n'ajoute aucun contrôle côté téléphone, le serveur décide.
- **Noms d'étudiants** (appel) : en mémoire d'écran seulement, ou dans le coffre du lot 3 ; jamais dans le cache ni dans les captures.
- **Déconnexion** : efface les copies du téléphone (comportement du socle) ; l'écran le dit avant.
- **EP-3** : pas d'animation d'ouverture ; la carte du moment se lit depuis la copie gardée avant le réseau. **EP-19** : poids de l'APK et du premier chargement notés. **EP-16** et RI-28 : tout texte passe par la traduction.

## 7 bis. Ce que disent les études

Registre : `docs/etude-marche/14-reprendre-et-depasser.md`. Public d'abord : le supérieur (pilote, une école).

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M11 | application lente ou qui plante | appliquée | pas d'ouverture animée ; Maintenant lit la copie gardée d'abord ; ouverture à froid mesurée |
| M12 | produit lourd | appliquée | une seule dépendance (Lucide), poids noté avant et après |
| R9, N2 | appel sans réseau | appliquée par le socle | A ne fait que l'écran, sur le coffre du lot 3 |
| EP-18 | aucun équipement supposé | appliquée | § 7 ter |
| Étude #383 (UIX-10h) | style du mobile | appliquée | Lucide, pilules, champs à 8 px, barre pleine, sans Tailwind |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un étudiant sans téléphone** | il garde le site ; l'appel se fait à la main par l'enseignant, qui le marque dans A | T4 du protocole |
| **B. Connexion lente ou coupée** | Maintenant, la journée et les semaines préchargées se lisent sans réseau, avec l'heure de mise à jour ; l'appel sans réseau suit le lot 3 ; poids mesuré | T3 et T5, en mode avion |
| **C. Ce qu'a l'école** | rien de projeté ni d'imprimé dans A : le QR de présence se projette depuis le site | sans objet pour les écrans de A |

Aucun pays supposé : heures et dates de l'école, telles que le serveur les rend.

## 8. Tests

- **`moment.js`** : chaque cas de la question 4 dans l'ordre (en cours, dans moins de 60 min, plus tard, devoir à 48 h, nouveautés, rien aujourd'hui) ; les devoirs fermés ne donnent jamais de carte « devoir » ; côté enseignant, « Faire l'appel » seulement dans sa fenêtre et avec `peut_appeler`.
- **`jours.js`** : la bande commence au premier jour de la semaine de l'école ; semaine suivante et précédente ; aujourd'hui marqué.
- **Rendu** : les quatre états de Maintenant, Mes cours et Moi (RI-27) ; aucune chaîne en dur (RI-28).
- **Parcours** : T1 à T5 du protocole commun, sur les deux appareils, captures en clair, en sombre, à 320 dp et à 200 %.
- Avant chaque PR : `npm test` dans `mobile/`, `npx expo lint`, `verifier-neutre`.

## 9. Étapes de livraison

1. **Ce plan**, commité seul, puis le « validé » du chef. Aucun code avant.
2. **Socle** : attendre (ou demander par PR à part) la SDK commune, le calcul des absences et le lot 1 sur `main` ; rebaser A.
3. **Étudiant** : style et composants, Maintenant, Mes cours, Moi, accès ; mesures T1 à T3.
4. **Enseignant**, après le lot 2 : carte « Faire l'appel », Mes cours, appel en ligne ; T4. Après le lot 3 : appel sans réseau ; T5.
5. Tableau A/B/C rempli pour A, grille d'interface dans la PR, fiche de session.

## 10. Risques et retour arrière

| Risque | Réduction |
|---|---|
| Le socle (lots 1 et 2) tarde | l'étudiant se fait d'abord ; l'enseignant attend le lot 2 sans route bricolée |
| A dépend de routes qui n'existent pas (notes, documents) | questions 9 et 10 : A montre ce qui existe et le dit ; la route est demandée à part |
| SDK différente de C | question 1 : même SDK avant toute mesure |
| Conflits avec C sur les écrans d'accès | les versions ne sont jamais fusionnées ensemble (test A/B/C) |

**Retour arrière** : la branche se laisse de côté ; aucune donnée, aucune migration.

## 11. Hors périmètre

Tout le socle (règles, routes, cache, préchargement, logique de l'appel, coffre) ; la vue mois ; l'animation d'ouverture ; les notes d'examen et les demandes de documents (routes à créer ailleurs) ; l'arabe ; les autres rôles.
