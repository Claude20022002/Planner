# Session du 2026-12-08 · MOB-02 · `feat/mob-02-appel`

| | |
|---|---|
| Fait par | Claude Code (Qoder), agent |
| Chantier | MOB (bloc D du pilote, ouvert le 8 déc.) |
| Dossier de travail | `.travaux/mob-02-appel` |
| Branche | `feat/mob-02-appel`, empilée sur `feat/mob-02-code` (`ce82213c`) |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Le chef a fixé l'ordre du bloc D (D1) : MOB-02, puis MOB-08 natif, MOB-01. La PR A de MOB-02 est
écrite et poussée sur `feat/mob-02-code` (fiche du même jour). Le plan, PR **#450**
(`doc/mob-02-enseignant`), **n'est toujours pas relu** : la consigne est de préparer la **PR B en
avance**, sans ouvrir de PR avant le visa.

## Plan

[`docs/conception/application/mob-02-enseignant.md`](../conception/application/mob-02-enseignant.md),
§ 4.1 point 4 (l'appel est un écran à part), § 4.2 (la grille des quatorze questions), § 5 (tableau
de la PR B) et § 8 points 9 (tests de l'application).

## Fait — PR B (l'appel)

### Les règles et l'écran

- **`mobile/src/appel/statuts.js`** (créé) : règles pures. `STATUTS_APPEL`, `statutSuivant` (cycle
  présent → retard → absent → présent), `statutDe`, `compter` (les retards comptent comme présents et
  sont rappelés à part), `peutFaireLAppel(seance, maintenant)` et `raisonDuRefus`.
  - `peutFaireLAppel` **n'écrit aucune règle de droits** : il lit `peutAppeler`, calculé par le
    serveur (`peutFaireAppel`), refuse une séance annulée et vérifie la seule chose que la liste ne
    dit pas : **le jour de la séance** (`toLocalISODate`, heure murale de l'école).
  - `raisonDuRefus` ramène un refus à une clé de traduction : réseau, droit (403), introuvable (404),
    moment (409), échec. Jamais un code du serveur à l'écran (RI-31, RI-32).
- **`mobile/src/appel/LigneEtudiant.jsx`** (créé) : une ligne = une cible de 56 px ; le nom et l'état
  **écrit** (présent, retard, absent), la couleur ne faisant que renforcer (RI-05, RI-20) ; au
  toucher, trois choix en boutons radio (RI-40 : aucun glisser). Nom accessible « Nom, Prénom, état »,
  aide « Toucher pour changer son état ».
- **`mobile/src/app/appel/[id].jsx`** (créé, 209 l.) : les quatre états du § 4.2 (chargement, échec
  avec « Réessayer », séance sans étudiant inscrit, liste servie), l'entête de la séance (cours, jour,
  heures, salle, groupe), le compteur et l'état de l'appel (« ouvert à » / « fermé à » / « pas encore
  ouvert »), une marque **optimiste** confirmée par le serveur et **remise dans son état d'avant**
  avec sa raison si elle est refusée (RI-36). **Une seule action principale** en pied d'écran :
  « Ouvrir l'appel » ou « Fermer l'appel » (RI-01) ; la fermeture demande confirmation avec des
  boutons-verbes (« Fermer l'appel », « Continuer »), et le serveur permet de rouvrir.
  - Aucun appel à `ecrireCache` : les noms d'étudiants ne quittent pas la mémoire de l'écran (§ 6.2).
  - En ligne seulement : un réseau coupé donne la phrase de `refus.reseau` et rien n'est enregistré.

### Le reste du chemin

- **`mobile/src/api/donnees.js`** : `chargerAppel`, `ouvrirAppel`, `marquerEtudiant`, `fermerAppel`
  sur `/presences/seances/:id…` (routes existantes, aucun serveur touché).
- **`mobile/src/semaine/FicheSeance.jsx`** : bouton « Faire l'appel » quand `peutFaireLAppel` est vrai
  (séance du jour et droit donné par le serveur) ; la ligne d'enseignant disparaît pour un enseignant.
- **`mobile/src/app/(onglets)/index.jsx`** : pas de bloc « supports » pour un enseignant (question 13
  du plan) : `chargerSupports` n'est pas appelé.
- **`mobile/src/alertes/liens.js`** : `/appel/:id` ouvre l'écran d'appel ; le rappel de l'appel du
  serveur (`services/presences/rappelAppel.js`, `lienAppel`) était déjà émis sous cette forme et
  tombait jusqu'ici sur la liste des alertes (question 8 du plan).
- **`mobile/src/i18n.js`** : nouveau groupe `app.enseignant.appel.*` (français et anglais) : titre,
  faire/ouvrir/fermer, continuer, confirmation de fermeture, compteur, retards (`_one`/`_other`),
  ouvert/fermé à, pas encore ouvert, aucun étudiant, les trois statuts, l'aide de ligne, « marquer
  {{statut}} » et les cinq raisons de refus.

### Les tests

- **`mobile/__tests__/appel.test.js`** (créé, 10 cas) : cycle des statuts ; statut inconnu ; `statutDe` ;
  compteur (retards compris) et liste vide ; `peutFaireLAppel` vrai sur sa séance du jour, faux un
  autre jour, faux quand `peut_appeler` est faux (séance d'autrui), faux si annulée ou sans date ;
  les cinq raisons de refus ; `/appel/12` ouvrable, `/appel/abc` et `/appel/12/13` ramenés aux alertes.

## Vérifié

- Application : **`npm test` 182 sur 182**, 31 suites vertes (`appel`, `liens`, `regles` comprises).
- ESLint : **0** sur les sept fichiers `src` touchés.
  - À savoir : `eslint __tests__/*.test.js` signale `describe`/`expect` non définis dans **tous** les
    fichiers de test du paquet mobile (configuration Expo sans environnement Jest). Déjà constaté sur
    la PR A ; ce n'est pas introduit ici, la configuration n'a pas été touchée.
- `node scripts/verifier-neutre.mjs` : conforme. `node scripts/verifier-ton.mjs` : rien à signaler.
- Aucun fichier de `frontend/` ni du serveur n'est touché : la PR B est purement mobile.

## Ce qui n'est pas fait

- **PR non ouverte** : #450 n'est pas relue (`OPEN`, aucune revue, aucun commentaire). La consigne est
  de ne pas ouvrir la PR de code avant son visa ; le code est prêt sur la branche.
- **Recette D8** (un permanent et un vacataire, appel ouvert et fermé, comparaison avec le site) :
  demande un appareil et un déploiement, hors de cette session.
- **Mesure RI-37** (poids de la liste d'une classe de 60 et durée d'ouverture) : à relever en recette.
  La liste ne transporte que les champs affichés ; le compteur ne dépend d'aucune requête
  supplémentaire.

## Écarts au plan, assumés

1. **`app.appel.*` → `app.enseignant.appel.*`** : le groupe `app.appel` sert déjà au **scanner** de
   l'étudiant (titre « Scanner », consigne du QR). Écrire l'appel de l'enseignant sous le même nom
   aurait cassé le scan ou l'appel. Le regroupement sous `app.enseignant` est aussi celui que le
   tableau du § 5 prévoit (`app.enseignant.*`).
2. **La marque reste possible après la fermeture** : le serveur l'accepte déjà (correction
   journalisée, `services/presences/statuts.js`), et le web la permet. L'écran ne l'empêche donc pas ;
   seule la fermeture est définitive, comme le demande la question 7 de la grille.

## Questions restées ouvertes

1. Faut-il, comme le web, laisser marquer **avant** l'ouverture de l'appel ? L'écran le permet
   aujourd'hui (le serveur l'accepte) ; le plan décrit la suite ouvrir puis cocher.
2. La liste d'appel charge les `signalements` que renvoie le serveur et ne les affiche pas encore :
   les montrer demanderait une ligne de plus par étudiant signalé (hors du tableau de la PR B).

## Audit contre le skill `conception-mobile` (8 déc., étape B)

Le skill a été fusionné (#451) après l'écriture de l'étape B. Relecture de l'écran d'appel contre ses
§ 3 (mouvement) et § 4 (chargement) :

- **Déjà juste** : trois des quatre états de RI-27 (chargement, échec avec « Réessayer », aucun
  étudiant) — le quatrième, « aucun résultat de filtre », est sans objet ici, l'appel n'ayant pas de
  filtre ; affichage immédiat d'une marque puis confirmation, refus qui la défait avec sa raison
  (RI-34, RI-36) ; état toujours écrit à côté de l'icône (RI-05) ; cibles de 48 px ; aucune couleur en
  dur ; rôles et libellés d'accessibilité complets.
- **Manquait** : le chargement s'annonçait par un texte immédiat, sans squelette (RI-35) ;
  l'ouverture et la fermeture ne disaient leur attente que par une opacité, sans indicateur dans le
  bouton ; aucune cible ne rendait de retour d'appui (§ 3).

Corrections livrées :

1. `board/Squelette.jsx` gagne une `forme` `eleve` (puce, nom, état, chevron) à côté de la forme
   `seance` : rien ne saute à l'arrivée des lignes.
2. `hooks/useAttente.js` et `board/attente.js` (étape A) réutilisés : rien avant 1 s, puis un squelette
   de six lignes d'appel.
3. `board/Appui.jsx` : retour d'appui commun, 97 % en 120 ms sur `transform`, `useReducedMotion()`
   respecté. La ligne d'appel et les trois choix l'utilisent.
4. Le bouton d'ouverture et de fermeture porte son indicateur **dans** une place de 22 px fixe : le
   libellé ne bouge pas, `accessibilityState` annonce `busy`.

Vérifications : ESLint 0 sur les quatre fichiers, Jest 186/186 (32 suites), `verifier-neutre` et
`verifier-ton` sans remarque.

Dette assumée : `board/DepartureRow.jsx` (étape A, déjà poussée) garde son retour d'appui écrit sur
place ; il passera à `Appui` quand une branche pourra retoucher l'étape A sans réécrire un commit
poussé.
