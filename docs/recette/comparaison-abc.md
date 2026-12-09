# Comparaison A / B / C — application mobile (pilote supérieur)

Protocole commun pour les trois versions du test demandé le 9 décembre 2026. Même téléphone de référence, mêmes données fictives, même ordre des tâches. Plan : [mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md).

| | |
|---|---|
| Versions | **A** Whissy (style) · **B** Alexis (enseignant, appel hors ligne) · **C** feat/mob-ab-c (parcours étudiant, MOB-06 puis MOB-03 si besoin) |
| Données | jeu fictif de backend/seed.js, emploi du temps **publié** ; rien de réel dans le dépôt |
| Appareils | iPhone 12 Pro (Expo Go) **et** émulateur Android, mêmes tâches sur les deux (réponse du chef, 9 déc.). Un tableau de mesures par appareil ; ouverture à froid comparée d'une version à l'autre sur le même appareil, pas entre appareils ; chiffre EP-3 final sur un vrai Android, plus tard *(question 7 du plan)* |
| Identifiant C | *(question 8 — proposition MOB-12, coordinateur)* |

## 0. État de départ de `main` (constaté par le chef, avant tout code)

Le chef lance l'application actuelle sur son téléphone : serveur de test avec `backend/seed.js` et emploi du temps **publié**, Expo Go SDK 57, compte étudiant fictif. Ce qu'il constate est noté ici **avant** de toucher au code de l'application ; aucune retouche n'est faite tant que cette section est vide.

| Constat | Ce que voit le chef |
|---|---|
| Tableau (prochaine séance, aujourd'hui) | |
| Semaine en cours | |
| Semaine suivante, avec réseau | |
| Mode avion, après avoir ouvert le Tableau seulement | |
| Mode avion, semaine jamais ouverte | |
| Ouverture à froid (ressenti, ou chronomètre) | |
| Autre | |

## 1. Conditions communes

1. Redémarrer le téléphone ou forcer l’arrêt de l’application avant chaque mesure d’ouverture à froid.
2. Compte étudiant fictif, même identifiant pour A, B et C.
3. Réseau Wi-Fi stable pour T1 et T2 ; mode avion pour T3 (après un chargement préalable avec réseau pour C : préchargement ; pour A et B : selon ce que la version a déjà en cache).
4. Chronomètre externe (montre ou autre téléphone). Compter chaque touche jusqu’à l’écran d’arrivée.
5. Cinq essais par tâche ; noter la **médiane** (temps et touches).

## 2. Tâches chronométrées

| Tâche | Départ | Arrivée | Mesure |
|---|---|---|---|
| **T1** | application fermée | la prochaine séance du jour est lue | secondes, touches |
| **T2** | application ouverte, réseau | la séance de mercredi de la semaine suivante est lue | secondes, touches |
| **T3** | mode avion, application fermée | la séance de demain est lue, avec l’heure de mise à jour | secondes, touches, réussi ou non |

### Journal des parcours (médianes)

| Version | T1 s | T1 touches | T2 s | T2 touches | T3 s | T3 touches | T3 réussi | Heure maj. visible |
|---|---|---|---|---|---|---|---|---|
| A | | | | | | | | |
| B | | | | | | | | |
| C | | | | | | | | |

*(Cinq essais bruts : les noter en annexe ou dans la fiche de session de chaque version.)*

## 3. Ouverture à froid et poids

Cible EP-3 : ouverture à froid **moins de 2 s**. Poids (EP-19, M12) : taille de l’APK (profil preview) **et** octets du premier chargement du Tableau (trace serveur de test).

### Journal — ouverture à froid (trois mesures)

| Version | Contexte | Mesure 1 (s) | Mesure 2 (s) | Mesure 3 (s) | Médiane (s) |
|---|---|---|---|---|---|
| main (réf.) | avant tout correctif C | | | | |
| A | | | | | |
| B | | | | | |
| C | après MOB-06 / MOB-03 si fait | | | | |

### Journal — poids

| Version | APK (Mo) | Octets 1er chargement Tableau | Notes |
|---|---|---|---|
| main (réf.) | | | |
| A | | | |
| B | | | |
| C | | | |

## 4. Tableau de comparaison A / B / C

À remplir après les mesures et les avis. Le chef tranche.

| Critère | A | B | C | Commentaire |
|---|---|---|---|---|
| Ouverture à froid (médiane, s) | | | | cible < 2 s |
| Poids APK (Mo) | | | | |
| Octets 1er Tableau | | | | |
| Hors ligne : semaine jamais ouverte lisible | | | | T3 + critère MOB-06 |
| T1 médiane (s / touches) | | | | |
| T2 médiane (s / touches) | | | | |
| T3 médiane (s / touches) | | | | |
| Avis testeurs (synthèse) | | | | sans nom |
| Choix du chef | | | | |

## 5. Gabarit d’avis de testeurs (sans nom)

Cinq personnes **majeures**, volontaires, comptes fictifs (question 10 du plan). Aucun nom, aucun courriel, aucune donnée réelle dans le dépôt.

| | |
|---|---|
| Version essayée | A · B · C *(cocher)* |
| Date | |
| Code testeur | T1 · T2 · T3 · T4 · T5 *(pas un nom)* |

Questions (une note de 1 à 5, puis une phrase libre optionnelle) :

1. Avez-vous trouvé rapidement la prochaine séance du jour ?
2. La semaine suivante était-elle facile à ouvrir ?
3. Sans réseau, l’emploi du temps restait-il lisible ?
4. L’application a-t-elle paru rapide à l’ouverture ?
5. Recommanderiez-vous cette version à un camarade du pilote ?

| Code | Q1 | Q2 | Q3 | Q4 | Q5 | Phrase libre (sans nom) |
|---|---|---|---|---|---|---|
| T1 | | | | | | |
| T2 | | | | | | |
| T3 | | | | | | |
| T4 | | | | | | |
| T5 | | | | | | |

## 6. Hors protocole

Rôle enseignant, appel, style nouveau, import Odoo, absences, notes : hors comparaison C (voir plans A et B). Neutralité : node scripts/verifier-neutre.mjs doit rester conforme ; aucun export d’école dans le dépôt.
