# Session du 8 décembre 2026 · MOB-01, feuille d'essai sur un vrai téléphone

Branche `feat/mob-01-essai-telephone`, partie de `origin/main` (`7a2fece2`). Aucune ligne de code
touchée : ce lot livre un document de recette et prépare la pile locale de l'essai.

## Objectif

MOB-01 se termine par un essai de l'application sur un Android d'entrée de gamme, avec quatre
parcours et des captures : connexion, emploi du temps, scan d'appel, notification reçue. Le lot
consiste à écrire la feuille qui rend cet essai reproductible, puis à le dérouler.

## Plan

1. Écrire `docs/recette/mob-01-essai-telephone.md` : journal des essais, quatre parcours, préparation,
   mesures, limites d'Expo Go, suite à donner aux défauts.
2. Monter la pile locale pour l'essai : base de développement, séances de la semaine, serveur, Expo.
3. Dérouler les parcours sur le téléphone de l'école, remplir le journal, ranger les captures.

## Fait

- **Feuille d'essai** : `docs/recette/mob-01-essai-telephone.md`, 144 lignes.
  - Un journal des essais en tête (date, appareil, version, parcours réussis, ouverture à froid,
    défauts, captures), sur le modèle de `essais-restauration.md`.
  - Quatre parcours **P1** connexion, **P2** emploi du temps, **P3** scan d'appel, **P4** notification,
    chacun avec son critère de réussite et ce qu'il faut noter.
  - **P0**, la mesure de départ de MOB-03 : trois ouvertures à froid chronométrées, médiane retenue,
    seuil de EP-3 (moins de 2 s).
  - La préparation reprend les pièges connus : adresse du PC en entier dans `EXPO_PUBLIC_API_URL`,
    pare-feu qui bloque le port 5000, `node seed.js` et séances présentes avant l'essai.
  - Les deux limites d'Expo Go sont écrites une fois pour toutes (push dans le tiroir, coffre
    SQLCipher de MOB-08), avec la façon de les noter : « non essayé sous Expo Go », pas « échec ».
- **Pile locale** :
  - conteneur MySQL de développement redémarré sur le port 3307, migrations à jour, `node seed.js`
    passé (11 filières, 28 groupes de TD, 76 enseignants, 684 étudiants, 149 modules) ;
  - séances de la semaine : le solveur n'est pas disponible en local (Java 17 installé, le solveur
    demande 21), donc 1 394 séances ont été posées sur les dix prochains jours par un outil local
    non versionné, sans collision de groupe, d'enseignant ni de salle ; l'étudiant de démonstration
    en a 25 sur la période, dont 2 le jour même, l'enseignant 6 dont 1.

## Tests et vérifications

| Vérification | Résultat |
|---|---|
| `node scripts/verifier-neutre.mjs` | conforme |
| `node scripts/verifier-ton.mjs` | rien à signaler |
| `node seed.js` | terminé, comptes de démonstration recréés |
| Séances de l'étudiant `hamza.benali0` (8 au 17 décembre) | 25, dont 2 le 8 |
| `/health` du serveur | à confirmer une fois les migrations de démarrage terminées |

Le lot ne touche ni `mobile/` ni `backend/` : ni Jest ni ESLint ne sont concernés.

## Non fait

- L'essai lui-même : il se déroule sur le téléphone du chef de projet, avec le guide remis en séance.
- Les captures `docs/recette/captures-mob-01/` : elles naissent de l'essai.
- La mise à jour de la ligne MOB-01 du suivi : elle revient au chef de projet.

## Écarts assumés

1. **Le mode avion et le coffre hors ligne ne sont pas dans cette feuille.** Le coffre (MOB-08) ne
   s'ouvre pas sous Expo Go ; son essai se fera sur une version de développement, avec la fiche
   `docs/conception/application/mob-08-appel-hors-ligne.md` comme référence.
2. **P3 se déroule avec le site qui projette le QR**, la branche `feat/mob-02-appel` n'étant pas
   fusionnée. Quand MOB-02 arrive dans `main`, la variante « l'enseignant fait l'appel dans
   l'application » s'ajoute à la feuille sans la remplacer.
3. **Les séances de l'essai ne viennent pas du solveur.** Elles sont plausibles (créneaux réels,
   salles réelles, groupes réels) mais ne respectent pas la maquette horaire de chaque module ;
   c'est suffisant pour les quatre parcours, pas pour une démonstration de la génération.

## Questions ouvertes

1. Quel téléphone devient le téléphone de référence de MOB-03 ? La feuille demande marque, modèle et
   mémoire, mais le choix revient au chef de projet.
2. Faut-il autoriser le port 5000 dans le pare-feu du PC de démonstration, ou passer Expo en
   `--tunnel` ? La seconde solution évite une élévation de droits mais dépend d'un service tiers.
3. Les alertes de l'essai (P4) sont envoyées à la main depuis le site. Une fois MOB-05 livrée, la
   feuille pourra s'appuyer sur les notifications par plages, qui sont le vrai chemin de l'école.
