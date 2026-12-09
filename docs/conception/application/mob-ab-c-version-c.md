# MOB-ab-c · Version C de l'application mobile pour le test A/B/C — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D du pilote (MOB-06 et MOB-03) · test A/B/C demandé par le chef le 9 déc. |
| Branche | `feat/mob-ab-c` (nom donné par le chef) ; identifiant de fonction à donner par le coordinateur (proposition : MOB-12) |
| Rédigé par | Claude (session Claude Code), le 2026-12-09 |
| **Validé** | validé par le chef le 9 déc. 2026 (questions 7 à 16 encore ouvertes : à poser avant l'étape qui en dépend) |

## 1. Objet et critère de « terminé »

**Objet.** Le chef compare trois versions de l'application mobile pour le pilote du supérieur : **A** (Whissy, style, étude #383 puis UIX-10h), **B** (Alexis, rôle enseignant, MOB-02 et MOB-08) et **C** (cette session). La version C part de `main`, garde le style et la charte actuels, et soigne le **parcours de l'étudiant du pilote** : une semaine lisible sans réseau, une ouverture rapide, un parcours court. Elle réunit MOB-06 et MOB-03.

**Terminé** quand, sur le téléphone de référence (question 6), avec les mêmes données fictives que les deux autres versions :

1. **Ouverture à froid** : trois mesures avant et trois après, notées dans la fiche ; cible EP-3 : moins de 2 s.
2. **Poids** : taille de l'APK de la version C et octets transférés au premier chargement du Tableau, notés (EP-19, M12).
3. **Hors ligne** : en mode avion, **la semaine en cours et la suivante sont lisibles sans avoir été ouvertes avant**, avec l'heure de la dernière mise à jour (critère de MOB-06).
4. **Parcours chronométré** : trois tâches du protocole (§ 8), cinq essais chacune, temps et nombre de touches notés.
5. **Avis** : cinq personnes (question 10) ont essayé la version, leurs réponses sont notées sans nom.
6. Le tableau de comparaison de A, B et C est rempli pour la version C ; le chef choisit.

**Non compris** : le rôle enseignant, l'appel et l'appel hors ligne (B), le style nouveau (A), l'import des données d'Odoo (ADM-03, côté serveur), les absences et les notes.

## 2. Ce qui existe

Lu sur `origin/main` `cdbc7b3c` (9 déc.).

- **Rôle** : l'application refuse tout compte qui n'est pas étudiant (`mobile/src/auth/regles.js:12`). Un enseignant du pilote n'y entre pas tant que MOB-02 n'est pas fusionnée.
- **Emploi du temps** : `chargerSeances(du, au)` (`mobile/src/api/donnees.js:30`) appelle `GET /api/emplois-du-temps/moi`, qui borne la période à 62 jours (`backend/services/planning/monEmploiDuTemps.js:22`). Le Tableau charge 14 jours (`mobile/src/config.js:29`).
- **Hors ligne, déjà là** : `mobile/src/cache.js` garde le Tableau (`index.jsx:33`) et chaque semaine ou mois **déjà consulté** (`semaine.jsx:44`), avec « mis à jour à HH:MM » (`semaine.jsx:162`, `i18n.js:40` et `:59`). Le cache est effacé à la déconnexion.
- **Ce qui manque à MOB-06** : une semaine jamais ouverte avec réseau est vide en mode avion (`semaine.jsx:48`, branche « erreur »). Rien ne précharge.
- **Ouverture** : aucune mesure de l'ouverture à froid n'existe dans le dépôt (MOB-03 : « choisir le téléphone de référence et mesurer »). La feuille d'essai de MOB-01 (`feat/mob-01-essai-telephone`, 8 déc., non fusionnée) prévoit la colonne « ouverture à froid » ; son journal est vide.
- **Les deux autres versions** : `feat/mob-02-appel` et `feat/mob-08-ecrans` (Destroya2, 8 déc., sans PR) touchent `semaine.jsx`, `index.jsx`, `donnees.js`, `i18n.js` et `AuthContext.jsx`. Le plan de MOB-02 (#450) n'est pas visé. Conséquence : mes modifications des mêmes fichiers entreront en conflit si les deux versions sont fusionnées ; elles ne le sont pas ensemble (test A/B/C), mais MOB-06 devra se rebaser (§ 10).
- **Données du pilote** : l'import de Planner couvre étudiants, enseignants et salles ; filières, groupes, cours et séances n'ont **aucun import** (ADM-03, à faire). Le format d'échange demandé à l'école est le JSON de `etude/mob-odoo-hestim` (non fusionnée), limité à l'emploi du temps d'un étudiant.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où se fait l'import Odoo → Planner ? | ADM-03, côté serveur | ADM-03 côté serveur (9 déc.) | tranchée |
| 2 | Format de l'export de l'école | JSON du contrat de `etude/mob-odoo-hestim` | « J'ai eu à demander les fichiers au format json » : courriel et format d'échange dans `..\travaux-planner\mob-odoo-hestim` (9 déc.) | tranchée |
| 3 | Données réelles ? | fictives jusqu'à la condition légale | fictives jusqu'à la condition légale (9 déc.) | tranchée |
| 4 | Périmètre de la version C | parcours étudiant du pilote ; style actuel, avec retouches possibles plus tard | « ta recommandation » (9 déc.) | tranchée |
| 5 | Où vit-elle ? | branche `feat/mob-ab-c`, dossier `mobile/` | oui (9 déc.) | tranchée |
| 6 | Sur quoi compare-t-on ? | ouverture à froid et poids, lisibilité hors ligne, parcours chronométré, avis | les quatre (9 déc.) | tranchée |
| 7 | **Téléphone de référence** : quel modèle ? | Android d'entrée de gamme, 2 à 3 Go de mémoire, Android 10 ou plus ; le chef le nomme. À défaut, l'émulateur Android 15 de MOB-11 pour les mesures relatives, et un vrai téléphone pour le chiffre final | **Réponse du chef (9 déc.)** : deux appareils, mêmes tâches sur les deux : iPhone 12 Pro (Expo Go) et émulateur Android (captures, essais avec Claude, poids). Les temps d'ouverture à froid se comparent d'une version à l'autre sur un même appareil, jamais entre appareils : ni un iPhone récent ni un émulateur ne valent un Android d'entrée de gamme (EP-3) ; le chiffre final EP-3 attend un vrai Android, plus tard | étape 1 |
| 8 | **Identifiant** de la fonction | MOB-12, donné par le coordinateur (je ne modifie pas `suivi.md`) | | étape 1 |
| 9 | **Si C n'est pas retenue**, ses correctifs de lecture hors ligne et de mesure sont-ils repris ? | oui : MOB-06 et MOB-03 sont des fonctions du plan ; je les extrais en PR séparées sur `main`, quelle que soit la version choisie | oui, en PR séparées (9 déc.) | fin |
| 10 | **Avis de testeurs** : combien, qui ? | cinq étudiants **majeurs**, volontaires, comptes fictifs, cinq questions, aucun nom noté ; la condition légale sur les données de mineurs reste tenue | cinq majeurs, sans nom (9 déc.) | étape 4 |
| 11 | **Protocole commun** à A, B et C | un seul fichier `docs/recette/comparaison-abc.md` (§ 8), écrit par moi, que Whissy et Alexis suivent ; le coordinateur le valide | | étape 1 |
| 12 | **Fenêtre de préchargement** | semaine en cours et deux suivantes, plus la précédente : une seule requête de 28 jours, bornée par les 62 jours du serveur | 28 jours en une requête (9 déc.) | étape 2 |
| 13 | **Quand précharger** | à l'ouverture avec réseau, au retour au premier plan après 15 minutes ; jamais en tâche de fond (batterie, téléphone d'entrée de gamme) | à l'ouverture avec réseau et après 15 min au premier plan, jamais en tâche de fond (9 déc.) | étape 2 |
| 14 | **Chiffrer le cache** de l'emploi du temps ? | non : il reste en clair comme aujourd'hui (emploi du temps du compte, effacé à la déconnexion) ; le coffre chiffré est celui de MOB-08. **Sécurité : à confirmer par le chef** | oui, en clair comme aujourd'hui (9 déc.) | étape 2 |
| 15 | **Mesure du poids** | deux chiffres : taille de l'APK du profil `preview` ; octets transférés au premier chargement du Tableau (trace du serveur de test) | | étape 1 |
| 16 | **Organisation des skills** (demande du chef) | un index d'une page, `docs/plan/skills-mobile.md`, qui dit quel skill pour quelle étape (§ 9) ; aucun skill n'est modifié | | étape 1 |

## 4. Solution

Le principe : **aucun écran nouveau**. La version C ajoute un préchargement des semaines à venir, derrière les écrans existants, et mesure ce qui existe avant de l'optimiser.

```mermaid
sequenceDiagram
    participant U as Étudiant
    participant App as Application (C)
    participant Cache as cache.js
    participant API as /emplois-du-temps/moi
    U->>App: ouvre l'application (réseau)
    App->>API: Tableau, 14 jours (existant)
    App->>API: préchargement, 28 jours en une requête
    API-->>App: séances, événements, examens
    App->>Cache: une clé par semaine (existante : semaine.AAAA-MM-JJ)
    U->>App: plus tard, sans réseau, ouvre la semaine suivante
    App->>Cache: lit semaine.AAAA-MM-JJ
    Cache-->>App: copie et heure de mise à jour
    App-->>U: semaine lisible, « Gardé sur ce téléphone, mis à jour à HH:MM »
```

1. **Préchargement** : un module `semaine/prechargement.js` demande 28 jours (question 12) et découpe la réponse en semaines avec les clés déjà lues par `semaine.jsx`. L'écran de la semaine ne change pas : il lit le cache quand le réseau manque. Un échec du préchargement est silencieux, sans message (le Tableau garde la main).
2. **Heure de mise à jour** : la phrase « mis à jour à » existe pour le Tableau et la Semaine ; la version C l'affiche aussi sur la fiche d'une séance lue hors ligne.
3. **Mesure d'abord** : étape 1, sans code : on mesure `main` (ouverture, poids). Si `main` tient déjà moins de 2 s sur le téléphone de référence, MOB-03 se limite à la mesure notée ; sinon, étape 3 : on corrige la cause mesurée (jamais à l'aveugle).
4. **Style** : celui de la charte et d'UIX-10h. Une retouche de style passe par un brief `conception-mobile` ajouté à ce plan en avenant, pas directement dans le code.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/application/mob-ab-c-version-c.md` | créé | ce plan | — |
| `docs/recette/comparaison-abc.md` | créé (étape 1) | protocole commun, tableau A/B/C, journal des mesures de C | < 200 lignes |
| `docs/plan/skills-mobile.md` | créé (étape 1) | index des skills par étape (§ 9) | < 80 lignes |
| `mobile/src/semaine/prechargement.js` | créé (étape 2) | demande 28 jours, découpe en semaines, écrit dans le cache | < 80 lignes |
| `mobile/__tests__/prechargement.test.js` | créé (étape 2) | tests du préchargement et de la lecture hors ligne | < 150 lignes |
| `mobile/src/app/(onglets)/_layout.jsx` | modifié (étape 2) | appelle le préchargement à l'ouverture et au retour au premier plan | quelques lignes |
| `mobile/src/semaine/FicheSeance.jsx` | modifié (étape 2) | heure de mise à jour d'une séance lue hors ligne | quelques lignes |
| `mobile/src/i18n.js` | modifié (étape 2) | une phrase, en français et en anglais | 2 lignes |
| `mobile/src/…` | modifié (étape 3, seulement si la mesure l'exige) | correction de la cause mesurée de l'ouverture lente | fixé par la mesure |

`semaine.jsx` n'est **pas** touché (223 lignes, près du repère de 300 : le préchargement vit à part). Aucune dépendance nouvelle.

## 6. Données et migration

Aucune migration, aucune table, aucune route nouvelle. Données de test : jeu fictif de `backend/seed.js` avec l'emploi du temps **publié** (l'étudiant ne voit que la version publiée, `monEmploiDuTemps.js:15-17`), identique pour A, B et C. Rien de réel dans le dépôt ; les fichiers d'export de l'école restent hors du dépôt.

## 7. Sécurité, isolation et exigences produit

- **Sécurité** : le cache de l'emploi du temps reste en clair dans le stockage de l'application, comme aujourd'hui, et s'efface à la déconnexion (`README.md` du mobile, § Sécurité) ; le préchargement s'arrête si la session est fermée. Le serveur décide de ce qu'un étudiant voit : aucun contrôle nouveau côté client. Question 14 au chef.
- **Droits** : étudiant seulement ; le refus des autres rôles (`regles.js:12`) ne change pas.
- **EP-3** (ouverture en moins de 2 s, semaine lisible hors ligne), **EP-18** (§ 7 ter), **EP-19** (poids mesuré, écrit dans la PR), **EP-11** (français et anglais ; l'arabe n'est pas dans ce lot), **EP-16** (le texte nouveau passe par `i18n.js`).
- **Condition légale** : aucune donnée réelle de mineur ; testeurs majeurs (question 10).

## 7 bis. Ce que disent les études

Public d'abord : le supérieur, étape 3 (étudiants du pilote). Rien n'est écrit pour un pays ou une école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M11 | Application mobile lente ou qui plante (EduPage, Fedena) | Appliquée | ouverture à froid mesurée avant et après, cible 2 s |
| M12, EP-19 | Poids malgré la promesse « 2G » (Go4School) | Appliquée | deux chiffres de poids notés (question 15) |
| R9, N2 | L'appel sans réseau | **Écartée ici** | c'est MOB-08, déjà codé sur une autre branche ; MOB-06 « n'est que la lecture de l'emploi du temps » |
| EP-5 | Saisie unique | Appliquée | l'étudiant ne ressaisit rien ; les données viennent de l'import (ADM-03) |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | Sans objet : l'application est un confort de lecture ; l'emploi du temps reste affiché et imprimé par l'école (site) | — |
| **B. Connexion lente ou coupée** | Quatre semaines lisibles sans réseau, avec l'heure de mise à jour ; un préchargement de 28 jours en **une** requête (poids mesuré, question 15) ; aucun envoi, donc rien à renvoyer au retour du réseau | test Jest du cache ; essai en mode avion sur le téléphone de référence |
| **C. Ce qu'a l'école** | Sans objet : aucun écran projeté ni papier dans ce lot | — |

Aucun fuseau ni pays écrit en dur : les heures sont celles de l'école, telles que le serveur les rend.

## 8. Tests et protocole de comparaison

**Tests (Jest, `mobile/`)**

- le préchargement écrit une clé par semaine, avec les clés lues par `semaine.jsx` ;
- **régression** : une semaine jamais ouverte est lisible hors ligne après un préchargement (le cas qui échoue sur `main`, `semaine.jsx:48`) ;
- un préchargement qui échoue ne casse ni le Tableau ni la Semaine ;
- la déconnexion efface les semaines préchargées ;
- le préchargement ne part pas si la session est fermée.

**Protocole commun** (`docs/recette/comparaison-abc.md`, même téléphone, mêmes données, même ordre pour A, B et C)

| Tâche | Départ | Arrivée | Mesure |
|---|---|---|---|
| T1 | application fermée | la prochaine séance du jour est lue | secondes, touches |
| T2 | application ouverte, réseau | la séance de mercredi de la semaine suivante est lue | secondes, touches |
| T3 | mode avion, application fermée | la séance de demain est lue, avec l'heure de mise à jour | secondes, touches, réussi ou non |

Cinq essais par tâche, médiane notée. Ouverture à froid : trois mesures après redémarrage du téléphone ou arrêt forcé. Avis : cinq questions, réponses sans nom.

## 9. Organisation des skills (question 16)

Index proposé dans `docs/plan/skills-mobile.md` ; aucun skill n'est modifié. Les skills existent dans `.claude/skills/` ; leur usage ici, d'après leurs descriptions, à relire en début de session :

| Étape | Skill | Pour |
|---|---|---|
| Plan et brief d'un écran | `conception-mobile` | brief de design, mouvement, attente, états (RI-22, RI-27, RI-35) |
| Préchargement, cache, coupure | `expo-data-fetching` (référence « offline and cancellation ») | lecture hors ligne et annulation de requête |
| Ouverture et poids | `react-native-best-practices` | démarrage, rendu, taille |
| Style et audit visuel | `expo-design-system` | audit, éviter les rendus génériques |
| Routes et onglets | `expo-router` | structure des écrans |
| Construire sur Android, version d'Expo | `expo-dev-client`, `expo-upgrade` | build d'essai, version du SDK |
| Fin de session | `fin-de-session`, `relecture-branche` | fiche, relecture contre ce plan |

## 10. Étapes de livraison

1. **Plan** (ce document), commité seul, puis validation par le chef.
2. **Étape 1, sans code de l'application** : protocole `comparaison-abc.md`, index des skills, **mesure de `main`** sur le téléphone de référence (ouverture, poids).
3. **Étape 2** : préchargement et ses tests (MOB-06). PR séparée possible (question 9).
4. **Étape 3** : correction de l'ouverture seulement si la mesure l'exige (MOB-03).
5. **Étape 4** : parcours chronométré, avis, tableau A/B/C rempli ; fiche de session et commandes du chef.

## 11. Risques et retour arrière

- **Conflits avec B** : B modifie les mêmes fichiers. La version C n'est pas fusionnée avec elle ; si le chef retient B, MOB-06 est rebasé sur la tête de B (un module à part, peu de lignes partagées).
- **Pas de téléphone physique** : sans lui, les chiffres de l'étape 1 et du critère 1 restent relatifs (émulateur) et sont notés comme tels ; MOB-01 reste la recette qui les confirme.
- **Gabarit de l'école** : l'export JSON de l'école ne dit pas encore comment les étudiants se rattachent à leurs groupes ; sans cela, l'import (ADM-03) ne crée pas de comptes. Hors de ce plan, signalé au coordinateur.
- **Retour arrière** : supprimer la branche ; aucune donnée ni migration.

## 12. Hors périmètre

Rôle enseignant, appel et appel hors ligne, style nouveau de l'interface, arabe, notifications nouvelles, import des données d'Odoo, absences, notes, publication dans un magasin.

## 13. Avenant 1 · Écran de connexion et ouverture animée (brief `conception-mobile`)

| | |
|---|---|
| Origine | demande du chef le 9 déc., à l'écran de connexion de `main` : refaire l'écran, voir le logo de l'école, animer le lancement, respecter la charte de Planner |
| **Validé** | validé par le chef le 9 déc. 2026 (questions 17 à 21 tranchées) |
| Effet sur le plan | lève, pour ces deux écrans seulement, la ligne « style nouveau » du § 12 |

**Constat sur `main`** (lu dans le code)

- La connexion (`mobile/src/app/connexion.jsx`) affiche déjà le logo de l'école, servi par le serveur (`ecole.js:83`), dans un cadre blanc de 200 × 44, puis « Planner » en capitales. Si l'administration n'a téléversé aucun logo, **rien ne s'affiche** : c'est le cas du serveur de test (le seed n'en pose pas).
- L'animation de lancement (`mobile/src/intro/IntroLogo.jsx`, 2,15 s) dessine les douze triangles du logo d'**une** école, écrite en dur (`ECOLE_DU_LOGO`). Elle ne joue pour aucune autre école, ni pour Planner.
- `connexion.jsx:147` passe l'espacement des lettres par `espace()`, qui vaut 0 avec la charte actuelle (`theme.js:149`) : pas d'écart à RI-43, mais le nouveau code n'en met aucun.
- L'écran de démarrage natif est `#0B0B0D`, hors charte (`ecran` = `#0F1A2B`).

**Brief**

- **Contexte et objectif** : étudiant du pilote, premier lancement ou lancement à froid, une main, réseau possible ou non. Tâche : se connecter. Une action principale : « Se connecter » (RI-01).
- **Ambiance** : calme, net, scolaire.
- **Références** : le chef n'en donne pas (question 21) ; on s'en tient à la charte et à deux contraintes de plateforme : Android 12 et plus limite l'icône animée du démarrage à environ 1 s ; les consignes d'Apple demandent un écran de lancement discret. L'animation vit donc **dans l'application**, par-dessus l'écran d'ouverture, pas dans l'écran natif.
- **Charte** : couleurs, polices, rayons de `shared/charte/jetons.json` ; style UIX-10h (boutons en pilule, champs à 8 px). Logo Planner : tracés du SVG officiel `shared/charte/logos-officiels/planner-variante-1-horloge.svg`, redessinés avec `react-native-svg` (déjà installé). Aucune valeur de couleur en dur, aucun `letterSpacing`.
- **Connexion** : le logo de l'école en tête, grand, sur son cadre blanc ; le nom de l'école dessous s'il n'y a pas de logo ; « Planner » petit avec son logo en pied (« avec Planner »), jamais au même rang que l'école. Champs et bouton : états repos, appui, focus, erreur, envoi. Lisible à 320 px, texte à 200 %, droite à gauche.
- **Ouverture animée** (effets nommés), une fois par lancement à froid, jamais au retour au premier plan :
  1. **Feuilletage** : les pages bleu clair du logo se tournent l'une après l'autre (rotation autour du dos du livre, cascade de 80 ms) jusqu'à la page de l'horloge ;
  2. **Aiguilles** : deux tours, puis retour à la position du logo (même geste que sur le site) ;
  3. **Fondu enchaîné** vers le logo de l'école, « Planner » petit dessous ; puis fondu de sortie vers l'application.
  Total visé : 1,8 s au plus ; un appui passe l'animation ; mouvement réduit : état final sans mouvement (RI-22) ; l'application se charge **sous** l'animation, qui ne retarde jamais l'écran utilisable (EP-3).
- **Demande du chef pendant le code (9 déc.)** : l'animation doit être « naturelle, dynamique, ludique, agréable et mémorisable ». Réponse : des **ressorts** (Reanimated `withSpring`) au lieu de courbes fixes : la page se **soulève** de 10 px au milieu de son tour et **rebondit** à plat (dépassement d'environ 18°) ; les aiguilles **dépassent** l'heure du logo (environ 35°) puis **s'y posent**, comme une vraie montre ; le logo fait un **« pop »** (107 %, retour en ressort) quand elles arrivent ; le logo de l'école **entre en ressort** depuis 92 %, « avec Planner » **monte** de 8 px. Total inchangé : 1,84 s. Réglages et minutage au même endroit (`mobile/src/intro/sequence.js`), vérifiés par un test qui calcule les ressorts. À juger sur le téléphone du chef, puis à régler.
- **Hors ligne** : le logo de l'école vient de la copie gardée (version dans l'adresse). Sans copie ni réseau : étape 3 sautée, Planner seul.
- **Ce qu'on ne veut pas** : triangles ou nom d'école écrits dans le code ; animation qui bloque ; Lottie ; second écran de chargement.

**Fichiers prévus** : `mobile/src/intro/IntroPlanner.jsx` et `mobile/src/intro/horloge.js` (créés, remplacent `IntroLogo.jsx`), `mobile/src/app/connexion.jsx`, `mobile/src/auth/Formulaire.jsx`, `mobile/src/app/_layout.jsx`, `mobile/src/i18n.js` (français et anglais), `mobile/app.json` (fond du démarrage), tests Jest. Chaque fichier sous 300 lignes. `connexion.jsx` et `Formulaire.jsx` sont aussi ceux de la version A.

**Tests** : l'animation ne joue qu'une fois par lancement ; mouvement réduit : elle se termine sans animer ; sans logo : Planner seul ; la fin d'animation est appelée même si le logo ne charge pas ; aucune chaîne de nom d'école dans `mobile/src` (`verifier-neutre.mjs`). Mesure : ouverture à froid **avec** et **sans** l'animation, notées toutes deux dans [comparaison-abc.md](../../recette/comparaison-abc.md).

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 17 | **Périmètre** : le style est la version A (Whissy). C prend-elle la connexion et l'ouverture animée ? | oui, tenues à part dans cet avenant, mesurées avec et sans animation, pour que la comparaison A/C reste lisible ; à signaler au coordinateur (conflit avec A sur `connexion.jsx`) | oui, à part (9 déc.) | tout l'avenant |
| 18 | **Durée** : l'animation sort des durées de la charte (RI-22) et dépasse l'ouverture visée de 2 s. Exception ? | oui : 1,8 s au plus, passable d'un appui, jouée par-dessus le chargement, une fois par lancement à froid. **Décision du chef** (exception à RI-22) | oui, 1,8 s au plus (9 déc.), exception à RI-22 accordée pour cette animation | code |
| 19 | **Logo de l'école** | toujours celui du serveur (téléversé dans l'administration, fichier hors dépôt), mis en cache ; `IntroLogo.jsx` et son nom en dur disparaissent. Pour l'essai, le chef téléverse le logo de l'école pilote sur le serveur de test | toujours du serveur (9 déc.) | code |
| 20 | **Lecture de l'animation** : pages qui se tournent, page de l'horloge, aiguilles, fondu vers le logo de l'école (« avec Planner » dessous) : est-ce bien cela ? | oui, sinon le chef redit l'ordre | oui, c'est ça (9 déc.) | code |
| 21 | **Références et démarrage natif** | le chef donne 3 à 5 applications dont il aime l'ouverture, avec ce qu'on en reprend ; fond du démarrage natif aligné sur `ecran` (`#0F1A2B`), visible après une nouvelle version de l'application, pas dans Expo Go | pas de références (le chef, 9 déc.) : le brief se tient à la charte et aux contraintes de plateforme ; fond du démarrage natif aligné sur `ecran` (`#0F1A2B`), accordé | brief, `app.json` |

## 14. Décision de pile : SDK Expo 58 (chef, 9 déc.)

Pendant l'essai, `mobile/` est passé de la SDK 57 à la **SDK 58** (Expo Go du téléphone). Le chef a choisi de la **garder** (9 déc.). Conséquences : elle contredit « aucune dépendance nouvelle » (§ 5) et rend A et B (en 57) non comparables sans eux aussi la passer en 58, à signaler au coordinateur. Commit séparé : `package.json`, `package-lock.json`, `documents/fichiers.js` (`File.write` devient asynchrone), plus deux dépendances de test exigées par `jest-expo` 58 (`@react-native/jest-preset`, `react-test-renderer`). Jest : 30 suites, 167 tests verts. Aucune mesure de `main` n'étant encore notée, toutes les mesures (ouverture, poids, APK) se font en SDK 58 sur ce dossier.

## 15. Avenant 2 · Parcours d'accès « carte sobre », cours d'une classe, ouverture cadrée

| | |
|---|---|
| Origine | relecture de la PR #460 (9 déc.) : écrans restés dans l'ancien style, essais sur l'émulateur (320, 390 et 411 dp) ; choix de Whissy le 9 déc. |
| **Validé** | **à valider par le chef** (style d'écrans partagés avec la version A, et un texte nouveau en français et en anglais) |
| Branche | `feat/mob-ab-c-acces`, issue de `fix/mob-ab-c-bouton-acces` (le bouton invisible, PR à part) ; PR vers `feat/mob-ab-c` |

**Constat (émulateur, 9 déc.)**

- **Ouverture mal cadrée** : les calques du logo (pages, cadran, aiguilles) s'empilent en colonne, trop grands et décalés à gauche, puis environ 1 s d'écran vide. Deux causes lues dans le code : `Animated.View` passe par NativeWind (`cssInterop`, `ui/FournisseurUi.jsx`), qui perd le style fixe mêlé au style animé ; `StyleSheet.absoluteFillObject` n'existe plus en React Native 0.86, et le plan de l'école tombait sous le logo, hors de l'écran.
- **« En cours » en double** sur Aujourd'hui : la pastille d'état et le texte de droite de la carte du moment (`board/Spotlight.jsx`) disent la même chose.
- **Parcours d'accès** (connexion, adresse de l'école, mot de passe oublié, réinitialisation, changement) : ancien style (capitales, espacement de lettres, cadres carrés), alors que le reste de C est en style UIX-10h.
- **Cours d'une classe** (`app/cours/[classe].jsx`, `cours/SondagesOuverts.jsx`) : ancien style.

**Solution** (choix de Whissy, 9 déc.)

1. **Ouverture** : un composant animé propre au fichier (`Animated.createAnimatedComponent(View)`), hors NativeWind ; chaque calque posé par une `View` simple à la taille exacte du logo ; `absoluteFill` au lieu d'`absoluteFillObject`. Séquence, durées et ressorts inchangés (avenant 1).
2. **« En cours »** : la pastille reste seule ; le texte de droite n'apparaît que pour un cours à venir (« dans 20 min »). L'étiquette lue par le lecteur d'écran garde l'état une fois.
3. **Accès en « carte sobre »** : logo de l'école (ou son nom) grand en tête ; champs groupés dans une carte `bg-cellule` ; bouton en pilule (déjà fait sur la branche du correctif) ; œil en icône Lucide ; lien discret ; sous la carte, le **domaine** de l'école et un lien « Changer d'école » qui ouvre l'écran d'adresse. Mêmes écrans, même logique, même ordre des étapes (double authentification comprise). Pas de capitales forcées, aucun `letterSpacing`, aucune couleur en dur.
4. **Cours d'une classe** : restyle seul (cartes, titres, pastilles du style UIX-10h), logique et appels au serveur inchangés.
5. **Barre d'onglets** : inchangée (Whissy, 9 déc. : « c'est bon »).

**Fichiers** : `mobile/src/intro/IntroPlanner.jsx`, `mobile/src/board/Spotlight.jsx`, `mobile/src/auth/Formulaire.jsx`, `mobile/src/app/connexion.jsx`, `mobile/src/app/installation.jsx`, `mobile/src/app/mot-de-passe-oublie.jsx`, `mobile/src/app/reinitialiser-mot-de-passe.jsx`, `mobile/src/app/changer-mot-de-passe.jsx`, `mobile/src/app/cours/[classe].jsx`, `mobile/src/cours/SondagesOuverts.jsx`, le fichier de textes (« Changer d'école », français puis anglais), tests Jest. Chaque fichier sous 300 lignes. `connexion.jsx` et `Formulaire.jsx` sont aussi ceux de la version A : à signaler au coordinateur.

**Tests** : un test de régression par défaut corrigé : calques du logo superposés à la taille du logo ; aucun `<Animated.View` dans l'ouverture ; aucun `absoluteFillObject` dans `mobile/src` ; « En cours » une seule fois sur la carte du moment ; le lien « Changer d'école » mène à l'écran d'adresse ; parcours d'accès sans `letterSpacing` ni capitales forcées. Vérification sur l'émulateur à 320, 390 et 411 dp, texte à 200 %. Jest, ESLint et `verifier-neutre.mjs` verts.

**Hors périmètre** : barre d'onglets ; logique d'authentification ; `docs/plan/suivi.md`.

### 15.1 Détail du point 4 : restyle du « Cours d'une classe »

| | |
|---|---|
| **Validé** | **à valider** avec l'avenant 2 (aucun code avant) |
| Taille | S : deux fichiers, aucun texte nouveau, aucune migration, aucun appel au serveur changé |

**Ce qui ne change pas** : chargement de l'espace de cours et des sondages, `repondreSondage`, ouverture d'un support (`ouvrirSupport`), messages d'erreur et de chargement, ordre de l'écran (titre, sondages, sections), étiquettes lues par le lecteur d'écran, rôles (`header`, `radiogroup`, `radio`, `button`). `Ecran`, `Etagere` et `Couverture` ne sont pas touchés : ils servent aussi à Bibliothèque et à l'écran d'un module.

**`mobile/src/app/cours/[classe].jsx`**

- Nom du cours : `font-gras text-lg text-lettre`, sans `textTransform` ni `letterSpacing` ; même marge (`px-4 pt-4 pb-1`).
- Titre de section : les classes du titre de section de l'onglet Bibliothèque (`px-4 pb-2 pt-5 font-demi text-base text-lettre`), comme le dit déjà le commentaire du fichier ; plus de capitales forcées ni d'espacement de lettres.
- Retour : icône Lucide `arrow-left` au lieu de `MaterialCommunityIcons` ; cible de 48 dp inchangée ; couleur prise dans le thème.
- `creerStyles` et `espace` sont retirés s'ils ne servent plus.

**`mobile/src/cours/SondagesOuverts.jsx`**

- Carte : `mx-4 mt-4 gap-2 rounded-carte bg-cellule p-4`. **Le liseré gauche de 4 px est retiré** (il disait « gauche », contraire à RI-41) ; la pastille ci-dessous le remplace.
- En-tête : une pastille `rounded-pilule` (fond accent léger, texte `font-demi text-xs text-accent`) avec l'icône Lucide `vote` et le mot « Sondage », en minuscules, sans `letterSpacing`.
- Question : `font-gras text-base text-lettre`.
- Choix : une ligne `rounded-carte border` par choix, `min-h-[48px]`, bord `border-filet`, ou `border-accent` quand le choix est coché ; icône Lucide `circle` ou `circle-dot` (accent si coché). Style fixe sur `Pressable` (pas de style-fonction).
- « Répondre » : pilule `rounded-pilule bg-accent`, `min-h-[48px]`, texte `font-gras text-sur-accent` ; inactif à opacité 0,45 comme aujourd'hui.
- Aide, merci et erreur : `font-texte text-xs text-lettre-attenuee`, `font-gras text-en-cours`, `font-texte text-sm text-annule`.
- Aucune couleur en dur, aucun `left` ni `right` (propriétés `start` et `end` si besoin), aucun `textTransform`.

**Tests**

1. Test de source sur les deux fichiers : ni `textTransform`, ni `uppercase`, ni `letterSpacing`, ni `borderLeft`, ni `Left`/`Right` en propriété de style, ni `MaterialCommunityIcons`, ni couleur écrite en dur (`#…`, `rgb(`).
2. Test de rendu de `SondagesOuverts` : un sondage ouvert affiche sa question, ses choix (rôle `radio`) et « Répondre » inactif tant que rien n'est coché ; un sondage déjà répondu affiche le merci et aucun choix.

**Vérification** : émulateur, écran d'un cours du compte fictif du seed, à 320 et 411 dp, en clair et en sombre, texte à 200 % ; Jest, ESLint et `verifier-neutre.mjs` verts. Le seed ne crée aucun sondage : pour voir la carte, un sondage est ouvert sur la **base locale seulement**, par le compte enseignant fictif du seed (rien dans le dépôt) ; à défaut, le test de rendu couvre la carte, et la fiche de session le dit.
