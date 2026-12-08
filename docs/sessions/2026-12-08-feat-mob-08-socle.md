# Session du 2026-12-08 · MOB-08 · `feat/mob-08-socle`

| | |
|---|---|
| Fait par | Claude Code (Qoder), agent |
| Chantier | MOB (bloc D du pilote, ouvert le 8 déc.) |
| Dossier de travail | `.travaux/mob-08-socle` |
| Branche | `feat/mob-08-socle`, empilée sur `feat/mob-02-appel` (`844ad731`) |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

L'ordre du chef (D1) est MOB-02, puis **MOB-08 natif**, puis MOB-01. MOB-02 est écrit et poussé
(PR A `feat/mob-02-code`, PR B `feat/mob-02-appel`, non ouvertes faute de visa de #450). La
conception de MOB-08 est visée (`docs/conception/application/mob-08-appel-hors-ligne.md`, réglages du
29 nov.) et le serveur comme le pilote web sont déjà dans `main` (#308, migration 0089). Il ne
restait **que le natif** : aucun fichier mobile hors ligne n'existait.

Cette session livre le **socle** du natif, sans écran, pour rester dans la taille M : le coffre
chiffré, l'horloge de saisie, le cycle du lot et les appels d'API. Les écrans feront la PR suivante.

## Plan

Conception MOB-08 § 3 (réponses 1 à 8), § 4 (« Préparer, saisir et conserver », « Contrôler et
synchroniser »), § 6 (données), § 7 (sécurité) et § 8 (tests clients). Décision D5 : `expo-sqlite`
avec SQLCipher, `useSQLCipher` dans le greffon, un prebuild, et le contrôle de `PRAGMA cipher_version`
avant de faire confiance au chiffrement.

## Fait — le socle

- **`mobile/src/appel/horsLigne/identifiants.js`** (créé) : aléa de la plateforme (`crypto.getRandomValues`,
  repli `Math.random`) et `uuidV4`. C'est le format exact qu'exige le serveur pour l'appareil et pour
  l'identifiant d'un lot (`repereHorsLigne.js`, `UUID`).
- **`mobile/src/appel/horsLigne/appareil.js`** (créé) : l'appareil de confiance et la clé du coffre,
  tous deux dans le trousseau (`expo-secure-store`, `WHEN_UNLOCKED_THIS_DEVICE_ONLY` : hors sauvegarde,
  lisible seulement téléphone déverrouillé). L'appareil hors ligne est un UUID v4 **distinct** de
  l'identifiant de scan, qui est un hexadécimal de 48 caractères et que le serveur refuserait.
- **`mobile/src/appel/horsLigne/coffre.js`** (créé) : la base `iplanner-appels.db` en SQLCipher.
  - Le chiffrement n'est pas supposé : `PRAGMA cipher_version` est lu **avant** `PRAGMA key`, et sans
    SQLCipher compilé le coffre refuse de s'ouvrir (aucun nom n'est écrit en clair).
  - Clé brute de 32 octets (`PRAGMA key = "x'…'"`) : pas de dérivation coûteuse sur un téléphone
    d'entrée de gamme (MOB-01).
  - Une préparation par séance et par compte : instantané (en-tête, attendus, statuts officiels),
    `choisis`, état, lot scellé, reçu. Purge à l'échéance, et purge entière du compte à la
    déconnexion volontaire.
- **`mobile/src/appel/horsLigne/horloge.js`** (créé) : l'instant serveur ancré et l'horloge monotone.
  `mesurerSaisie` rend `{ declare, ecoule }`, refuse une saisie hors de la journée de l'école (table
  d'horloge de `shared/dates.js`, M-10), avant l'ancre, ou à plus de dix minutes de l'instant ancré.
  L'estimation suit la **monotone**, sinon une heure d'appareil fausse passerait sans contrôle.
- **`mobile/src/appel/horsLigne/regles.js`** (créé) : choix complet (une case non cochée reste
  distincte d'une absence), compteur, lot trié par identifiant, et issue d'un envoi : droit retiré et
  préparation échue **purgent les noms**, un conflit les garde pour la comparaison en ligne, une
  session expirée laisse le lot en attente.
- **`mobile/src/appel/horsLigne/file.js`** (créé) : préparer, rafraîchir le verrou, cocher, sceller,
  envoyer, relancer. Le lot scellé garde son identifiant et son contenu jusqu'à la réponse ; un reçu
  reçu efface les noms du téléphone.
- **`mobile/src/api/donnees.js`** (+23 l.) : `appelHorsLigneDisponible`, `preparerAppelHorsLigne`,
  `deverrouillerAppelHorsLigne`, `envoyerAppelHorsLigne`, sur les routes existantes
  (`/presences/seances/:id/hors-ligne/…`, `backend/routes/appelHorsLigneRoutes.js`). Aucun serveur touché.
- **`mobile/app.json`** : greffon `["expo-sqlite", { "useSQLCipher": true }]`.
- **`mobile/package.json`** et sa serrure : `expo-sqlite` `~57.0.7`.

### Les tests

**`mobile/__tests__/appelHorsLigne.test.js`** (créé, 23 cas) : horloge (valide, échéance de
préparation, fin de session du serveur, verrou incomplet, heure revenue en arrière, mesure d'une
coche, heure murale suspecte couverte par la monotone, écart de plus de dix minutes, heure antérieure
à l'ancre, autre jour) ; brouillon et lot (statut inconnu, manquants distincts d'une absence, compteur
avec retards, tri du lot, choix postérieur à la fin) ; issue d'un envoi (droit retiré, repère échu ou
délai dépassé, les cinq conflits, session expirée, panne réseau) ; bandeau (refus, échéance, envoi) ;
UUID v4 au format du serveur.

## Vérifié

- Application : **`npm test` 205 sur 205**, 32 suites vertes (`appelHorsLigne` compris).
  - Premier passage complet : 2 échecs dans `simulations.test.js` (délai d'un worker sous charge) ;
    le fichier **repasse seul** (15/15), puis la suite entière **repasse verte** : instabilité de
    poste déjà constatée sur les lots précédents.
- ESLint : **0** sur `mobile/src/appel/horsLigne` et `mobile/src/api/donnees.js`.
- `node scripts/verifier-neutre.mjs` : conforme. `node scripts/verifier-ton.mjs` : rien à signaler.
- Aucun fichier de `frontend/` ni du serveur n'est touché : le lot est purement mobile.

## Ce qui n'est pas fait

- **Les écrans** (PR B) : liste des préparations et de ce qui attend, écran d'appel hors ligne sur le
  modèle de `appel/[id].jsx`, entrées « Préparer hors ligne » et « Appels hors ligne » depuis la fiche
  de séance et le tableau, traductions, retour réseau (`expo-network`) et reprise au démarrage.
- **Recette sur appareil** : couper le réseau avant la première coche, redémarrer l'application,
  répondre perdu puis rejoué, conflit, retrait de droit. Demande un build natif (prebuild) et un
  déploiement : hors de cette session, et c'est la case D8 de la conception.
- **Mesures** (§ 7 bis N1) : à relever en recette sur un téléphone d'entrée de gamme.
- **PR non ouverte** : la branche est empilée sur `feat/mob-02-appel`, elle-même non fusionnée. Ouvrir
  la PR de MOB-08 avant MOB-02 n'aurait pas de sens, et #450 n'est toujours pas visée.

## Écarts au plan, assumés

1. **La clé AES du serveur n'est pas utilisée sur le téléphone.** Le web s'en sert pour chiffrer son
   brouillon en AES-GCM dans IndexedDB ; le natif a un coffre SQLCipher dont la clé vit dans le
   trousseau. `deverrouiller` est donc appelé pour **renouveler le verrou d'horloge** (et faire relire
   les droits par le serveur), pas pour récupérer une clé. La conception prévoit exactement ce
   partage (§ 4, « Mobile : un stockage local transactionnel et chiffré »).
2. **Un appareil de confiance distinct de l'identifiant de scan** : le serveur n'accepte qu'un UUID v4
   pour l'appareil du hors-ligne (`UUID` de `repereHorsLigne.js`), alors que l'identifiant
   d'installation existant est un hexadécimal de 48 caractères. Deux valeurs, deux usages.
3. **Pas d'Expo Go** : `useSQLCipher` demande un prebuild. C'est la conséquence directe de D5.

## Questions restées ouvertes

1. Le contrôle de `PRAGMA cipher_version` avant `PRAGMA key` est-il suffisant sur le SQLCipher
   effectivement compilé par le prebuild Android ? À confirmer en recette (§ 8, niveau clients).
2. Faut-il purger aussi les **reçus** locaux à 12 mois, comme les reçus du serveur, ou l'effacement
   des noms dès le reçu suffit-il ? La conception garde la trace côté serveur ; le téléphone n'a
   qu'un état.
3. Le lot restant (écrans) tient-il dans la taille M, ou faut-il séparer « liste » et « écran
   d'appel » ? À trancher au moment de l'écrire.
