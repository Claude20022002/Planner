# Comparaison A / B / C — application mobile (pilote supérieur)

Protocole commun pour les trois versions du test demandé le 9 décembre 2026. Mêmes deux appareils, mêmes données fictives, même ordre des tâches. Plans : [mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md) et [mob-finir-application.md](../conception/application/mob-finir-application.md) (validé par le chef le 9 déc. au soir, PR #469 : périmètre commun, tâches T4 et T5, deux tours).

| | |
|---|---|
| Versions | **A** Whissy (`feat/mob-version-a`) · **B** Alexis · **C** le chef (`feat/mob-ab-c`). Depuis le 9 déc. au soir, les trois versions ont **le même périmètre**, étudiant et enseignant, sur le **socle commun** de `main` ; elles ne diffèrent que par leurs écrans, leur style et leur navigation (plan « Finir l'application mobile », questions 3 et 4) |
| Données | jeu fictif de backend/seed.js, emploi du temps **publié** ; rien de réel dans le dépôt. Pour T4 et T5 : un compte enseignant fictif **permanent**, qui a une séance **le jour de l'essai** avec des étudiants inscrits (l'appel ne s'ouvre que le jour même, `backend/services/presences/appel.js:110`) ; si le jeu n'en a pas, la créer sur le site avant l'essai, puis la publier |
| Tours | **Tour 1, A/B/C** : l'équipe et cinq personnes, données fictives ; le chef garde deux versions. **Tour 2, A/B** : des étudiants et deux enseignants volontaires de l'école pilote, toujours sur données fictives ; les utilisateurs choisissent. Dates fixées par le chef (question 5) |
| Appareils | iPhone 12 Pro (Expo Go) **et** émulateur Android, mêmes tâches sur les deux (réponse du chef, 9 déc.). Un tableau de mesures par appareil ; ouverture à froid comparée d'une version à l'autre sur le même appareil, pas entre appareils ; chiffre EP-3 final sur un vrai Android, plus tard *(question 7 du plan)* |
| Identifiant C | *(question 8 — proposition MOB-12, coordinateur)* |

## 0. État de départ de `main` (constaté par le chef, avant tout code)

Le chef lance l'application actuelle sur son téléphone : serveur de test avec `backend/seed.js` et emploi du temps **publié**, Expo Go SDK 57, compte étudiant fictif. Ce qu'il constate est noté ici **avant** de toucher au code de l'application ; aucune retouche n'est faite tant que cette section est vide.

| Constat | Ce que voit le chef |
|---|---|
| Connexion (premier écran, constaté par le chef le 9 déc.) | Écran de connexion **à refaire, plus moderne** ; le **logo de l'école** n'apparaît pas ; aucune animation de lancement du logo Planner. Cause probable, à vérifier : le serveur de test n'a pas de logo téléversé, et l'animation actuelle ne joue que pour une école nommée « HESTIM ». Suite : avenant 1 du plan (§ 13) |
| Tableau (prochaine séance, aujourd'hui) | |
| Semaine en cours | |
| Semaine suivante, avec réseau | |
| Mode avion, après avoir ouvert le Tableau seulement | |
| Mode avion, semaine jamais ouverte | |
| Ouverture à froid (ressenti, ou chronomètre) | |
| Autre | |

## 1. Conditions communes

1. Redémarrer le téléphone ou forcer l’arrêt de l’application avant chaque mesure d’ouverture à froid.
2. Compte étudiant fictif, même identifiant pour A, B et C ; pour T4 et T5, compte enseignant fictif, même identifiant pour les trois versions. Chaque essai de T4 et de T5 part d'un appel **jamais ouvert** : prévoir une séance du jour par essai, ou recharger le jeu fictif entre deux séries.
3. Réseau Wi-Fi stable pour T1 et T2 ; mode avion pour T3 (après un chargement préalable avec réseau pour C : préchargement ; pour A et B : selon ce que la version a déjà en cache).
4. Chronomètre externe (montre ou autre téléphone). Compter chaque touche jusqu’à l’écran d’arrivée.
5. Cinq essais par tâche ; noter la **médiane** (temps et touches).

## 2. Tâches chronométrées

| Tâche | Départ | Arrivée | Mesure |
|---|---|---|---|
| **T1** | application fermée | la prochaine séance du jour est lue | secondes, touches |
| **T2** | application ouverte, réseau | la séance de mercredi de la semaine suivante est lue | secondes, touches |
| **T3** | mode avion, application fermée | la séance de demain est lue, avec l’heure de mise à jour | secondes, touches, réussi ou non |
| **T4** | compte enseignant, application ouverte sur le Tableau, réseau | l'appel de la séance du jour est ouvert, trois étudiants sont marqués (un présent, un en retard, un absent), puis l'appel est fermé | secondes, touches, réussi ou non |
| **T5** | compte enseignant, appel préparé avec réseau, puis mode avion | les trois mêmes marques sont saisies sans réseau ; au retour du réseau, elles arrivent au serveur avec l'heure de la saisie (vérifié sur le site) | secondes, touches, réussi ou non, heure de saisie juste |

T1 à T3 se mesurent avec le compte étudiant, T4 et T5 avec le compte enseignant. **T5 se mesure au tour 2 seulement** : l'appel sans réseau sur le téléphone (MOB-08 natif) n'entre qu'au tour A/B.

### Journal des parcours (médianes)

Un tableau par appareil. On compare les versions sur le même appareil.

| Appareil | Version | T1 s | T1 touches | T2 s | T2 touches | T3 s | T3 touches | T3 réussi | Heure maj. visible |
|---|---|---|---|---|---|---|---|---|---|
| iPhone 12 Pro | A | | | | | | | | |
| iPhone 12 Pro | B | | | | | | | | |
| iPhone 12 Pro | C | | | | | | | | |
| émulateur Android | A | | | | | | | | |
| émulateur Android | B | | | | | | | | |
| émulateur Android | C | | | | | | | | |

### Journal des parcours de l'enseignant (médianes)

| Appareil | Version | T4 s | T4 touches | T4 réussi | T5 s | T5 touches | T5 réussi | T5 heure de saisie juste |
|---|---|---|---|---|---|---|---|---|
| iPhone 12 Pro | A | | | | | | | |
| iPhone 12 Pro | B | | | | | | | |
| iPhone 12 Pro | C | | | | | | | |
| émulateur Android | A | | | | | | | |
| émulateur Android | B | | | | | | | |
| émulateur Android | C | | | | | | | |

*(Cinq essais bruts : les noter en annexe ou dans la fiche de session de chaque version. Au tour 1, les colonnes T5 restent vides.)*

## 3. Ouverture à froid et poids

Cible EP-3 : ouverture à froid **moins de 2 s**. Les trois mesures d'une version se comparent à celles des autres versions **sur le même appareil**. Le chiffre final EP-3 attend un vrai Android d'entrée de gamme ; ni l'iPhone 12 Pro ni l'émulateur ne le remplacent. Poids (EP-19, M12), proposition de la question 15 encore ouverte : taille de l'APK (profil preview) **et** octets du premier chargement du Tableau (trace du serveur de test). L'APK est le même fichier pour les deux appareils.

### Journal — ouverture à froid (trois mesures)

| Appareil | Version | Contexte | Mesure 1 (s) | Mesure 2 (s) | Mesure 3 (s) | Médiane (s) |
|---|---|---|---|---|---|---|
| iPhone 12 Pro | main | avant tout correctif C | | | | |
| iPhone 12 Pro | A | | | | | |
| iPhone 12 Pro | B | | | | | |
| iPhone 12 Pro | C | après MOB-06, et MOB-03 si la mesure l'exige | | | | |
| émulateur Android | main | avant tout correctif C | | | | |
| émulateur Android | A | | | | | |
| émulateur Android | B | | | | | |
| émulateur Android | C | après MOB-06, et MOB-03 si la mesure l'exige | | | | |

### Journal — poids

| Appareil | Version | APK (Mo) | Octets 1er chargement Tableau | Notes |
|---|---|---|---|---|
| iPhone 12 Pro | main | | | |
| iPhone 12 Pro | A | | | |
| iPhone 12 Pro | B | | | |
| iPhone 12 Pro | C | | | |
| émulateur Android | main | | | |
| émulateur Android | A | | | |
| émulateur Android | B | | | |
| émulateur Android | C | | | |

## 4. Tableau de comparaison A / B / C

À remplir après les mesures et les avis, **une fois par appareil**. Le chef tranche.

| Appareil | Critère | A | B | C | Commentaire |
|---|---|---|---|---|---|
| iPhone 12 Pro | Ouverture à froid (médiane, s) | | | | cible < 2 s, en relatif sur cet appareil |
| iPhone 12 Pro | Poids APK (Mo) | | | | même fichier que l'autre appareil |
| iPhone 12 Pro | Octets 1er Tableau | | | | |
| iPhone 12 Pro | Hors ligne : semaine jamais ouverte lisible | | | | T3 et critère MOB-06 |
| iPhone 12 Pro | T1 médiane (s et touches) | | | | |
| iPhone 12 Pro | T2 médiane (s et touches) | | | | |
| iPhone 12 Pro | T3 médiane (s et touches) | | | | |
| iPhone 12 Pro | T4 médiane (s et touches) | | | | compte enseignant |
| iPhone 12 Pro | T5 médiane (s et touches) | | | | tour 2 seulement |
| iPhone 12 Pro | Avis testeurs (synthèse) | | | | sans nom |
| émulateur Android | Ouverture à froid (médiane, s) | | | | en relatif sur cet appareil |
| émulateur Android | Poids APK (Mo) | | | | même fichier que l'autre appareil |
| émulateur Android | Octets 1er Tableau | | | | |
| émulateur Android | Hors ligne : semaine jamais ouverte lisible | | | | T3 et critère MOB-06 |
| émulateur Android | T1 médiane (s et touches) | | | | |
| émulateur Android | T2 médiane (s et touches) | | | | |
| émulateur Android | T3 médiane (s et touches) | | | | |
| émulateur Android | T4 médiane (s et touches) | | | | compte enseignant |
| émulateur Android | T5 médiane (s et touches) | | | | tour 2 seulement |
| émulateur Android | Avis testeurs (synthèse) | | | | sans nom |

## 5. Gabarit d’avis de testeurs (sans nom)

Cinq personnes **majeures**, volontaires, comptes fictifs (réponse du chef à la question 10, 9 déc.). Aucun nom, aucun courriel, aucune donnée réelle dans le dépôt.

| | |
|---|---|
| Version essayée | A · B · C *(cocher)* |
| Date | |
| Code testeur | P1 · P2 · P3 · P4 · P5 *(pas un nom ; distinct des tâches T1, T2 et T3)* |

Questions (une note de 1 à 5, puis une phrase libre optionnelle) :

1. Avez-vous trouvé rapidement la prochaine séance du jour ?
2. La semaine suivante était-elle facile à ouvrir ?
3. Sans réseau, l’emploi du temps restait-il lisible ?
4. L’application a-t-elle paru rapide à l’ouverture ?
5. Recommanderiez-vous cette version à un camarade du pilote ?

**Testeurs enseignants** (tour 2 : deux enseignants volontaires ; codes E1 et E2, pas de nom). Une note de 1 à 5, puis une phrase libre optionnelle :

1. Avez-vous trouvé rapidement votre séance du jour ?
2. L'appel était-il simple à faire (ouvrir, marquer, fermer) ?
3. Sans réseau, avez-vous su que vos marques seraient envoyées plus tard ?
4. Recommanderiez-vous cette version à un collègue ?

| Code | Q1 | Q2 | Q3 | Q4 | Phrase libre (sans nom) |
|---|---|---|---|---|---|
| E1 | | | | | |
| E2 | | | | | |

| Code | Q1 | Q2 | Q3 | Q4 | Q5 | Phrase libre (sans nom) |
|---|---|---|---|---|---|---|
| P1 | | | | | | |
| P2 | | | | | | |
| P3 | | | | | | |
| P4 | | | | | | |
| P5 | | | | | | |

## 6. Hors protocole

Hors comparaison : la synchronisation avec Odoo (lot 6 du plan « Finir l'application mobile » : elle ne sert qu'au pilote, avec la version retenue), les justificatifs d'absence (lot 1b ; ils entrent dans le protocole quand le socle les aura) et les notes. Neutralité : node scripts/verifier-neutre.mjs doit rester conforme ; aucun export d’école dans le dépôt.
