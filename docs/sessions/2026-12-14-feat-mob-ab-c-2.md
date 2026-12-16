# Session du 2026-12-14 (suite) · MOB-12 / MOB-13 (bloc D), lots 13m, 13n, 13o · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | session Claude |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | voir `git log -1` (fiche) ; code : `d227bc71` |

## Objectif de la session

Reprendre après l'avenant 6 (clos côté code, [fiche](2026-12-14-feat-mob-ab-c.md)). Le créneau d'émulateur de l'avenant 6 a été reporté par le coordinateur après les tests de Codex. Trois lots demandés par le chef (via le coordinateur), un plan court chacun, visé avant tout code :
- 13m, Applications › Projets ;
- 13n, Planning à deux vues ;
- 13o, Alertes en un seul fil.

## Fait

| Commit | Contenu |
|---|---|
| `ec5b5f6e` | fusion d'`origin/main` (VSC-15, #520) dans la branche, sans conflit |
| `75517d7d` | plan de 13m, visé |
| `c202befd` | 13m, étape 1 : `projets/lire.js`, `api.js`, `fichiers.js` ; source `projet` de l'aperçu |
| `5a8a726c` | 13m, étape 2 : `PiecesJointes` reçoit `copie` et `route` |
| `1e30af5b` | 13m, étape 3 : tuile Projets en Études, liste, fiche, textes |
| `ffbab0ff` | module MOB : 13m |
| `ec2849f4` | plan de 13n, visé |
| `22292023` | 13n : Semaine et Mois ; Semaine en liste dès 1,3 ou avec TalkBack (`semaine/repli.js`) |
| `07fd5f2f`, `b17d5be6` | plan de 13o, visé, avec ses réponses |
| `2af1d38c` | 13o, étape 1 : `alertes/fil.js`, `apparence.js`, `dates.js`, `fondNonLue`, `marquerAlerteLue` |
| `d227bc71` | 13o, étape 2 : `LigneFil.jsx`, `icones.js`, écran Alertes en un seul fil |
| `3f7b5de7` | module MOB : 13n et 13o |

Détails à retenir :
- **13m** : la tuile se cache sur un `404` sans code ; la liste et les fiches sont gardées dans `planner.cache.projets` et `planner.cache.projet-<id>` ; les pièces passent par le moteur de reprise et le dossier isolé de 13i. Le mobile n'a pas d'arabe (fr et en seulement) : l'arabe viendra avec le lot 11.
- **13n** : seuil de repli à 1,3 (la grille plafonne ses textes à 1,2), proposé par la session et retenu par le coordinateur, plus fidèle que les 200 % de la consigne.
- **13o** : le serveur n'a **pas de type métier** de notification (`info`, `warning`, `error`, `success` seulement). Le logo du module vient du lien, le titre ne sert qu'en repli et pour la pastille (table testée dans `alertes-apparence.test.js`).

## Vérifié

- Suite mobile complète (`jest -w 2`), verte avant chaque commit de code :

  | Étape | Suites | Tests |
  |---|---|---|
  | après la fusion | 127 | 962 |
  | 13m, étapes 1 et 2 | 130 | 978 |
  | 13n | 132 | 998 |
  | 13o, étape 1 | 134 | 1050 |
  | 13o, étape 2 | 135 | 1060 |

- ESLint `src aides-test` : 0 erreur, 3 avertissements connus de `i18n.js`.
- `node scripts/verifier-neutre.mjs` : propre.
- Deux régressions attrapées par la suite complète et corrigées : un point médian dans « Projet annuel » (`textes-humains.test.js`), et `erreur.message ??` dans un écran (`refus.test.js`).
- **À l'émulateur** (`hestim_pixel`, créneau du 14 déc., accord du chef) : voir « Constat à l'émulateur » ci-dessous. Aucune suite complète lancée pendant le créneau, aucun code changé.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 6 | lot 13m | § 5 du plan | tranchées par le coordinateur |
| 1 à 5 | lot 13n | § 5 du plan | tranchées par le coordinateur |
| 1 à 7 | lot 13o | § 5 du plan | tranchées par le coordinateur |
| 11 | créneau d'émulateur | fait le 14 déc. avec l'accord du chef | close |
| — | champ « type » des notifications côté serveur | à proposer au chef (lot serveur) | à remonter |

## Lot 13p : le bandeau des changements en rappel d'événement (après le créneau)

Demande du chef, relayée par le coordinateur. Plan `mob-ab-c-lot-13p-bandeau-changements.md` (92d63c0f), validé par le coordinateur (838ac4b6), code `567e7765`.
- `bandeau.js` rend aussi `date` (le jour que dit le titre), `cours` et `message` ; `ui/TuileDate.jsx` (neuf) ; `BandeauChangements.jsx` refait.
- Tests : `bandeau-changements.test.js` (13 cas : champs, tuile, trois niveaux de texte, 200 %, anglais), `accueil`, `echelle`, `couleurs-etat`, `spotlight-en-cours`, `textes-humains` verts ; ESLint sans erreur ; neutralité propre. Pas de suite complète (consigne du coordinateur).
- **Non vérifié** : rien à l'émulateur. La capture du bandeau en clair et en sombre se fera au prochain créneau, avec 13q et 13r (coordinateur, 14 déc.). Le droite-à-gauche réel attend l'arabe (lot 11) : la tuile et la pastille sont à `end`, le chevron est retourné si `I18nManager.isRTL`.
- Suite décidée par le chef : lots 13q (fil d'Alertes gardé en mémoire, effacé à la déconnexion) et 13r (PDF d'un projet sur la règle réseau du 13i), un plan court chacun à soumettre au coordinateur.

## Lot 13q : le fil d'Alertes gardé sur le téléphone

Décision du chef (écart 1 du constat). Plan `mob-ab-c-lot-13q-fil-alertes-garde.md`, validé par le coordinateur avec une retouche (le jour dans la ligne d'une copie qui n'est pas d'aujourd'hui) ; code dans le commit « Lot 13q ».
- `alertes/garde.js` (neuf), `alertes/liste.js` (phrases fr et en), `app/alertes.jsx` (144 puis 163 lignes).
- Tests : `alertes-garde.test.js` (7 cas, dont la phrase du jour, de la veille et d'un jour plus ancien, et la purge par `viderCache`), `alertes-ecran.test.js` (15 cas, 5 neufs) ; `alertes-fil`, `textes-humains`, `echelle`, `refus`, `mise-en-page` verts ; ESLint sans erreur ; neutralité propre. Pas de suite complète.
- **Non vérifié** à l'émulateur : au prochain créneau, avec 13p et 13r (couper le serveur après un premier chargement, relire hors réseau, puis se déconnecter).

- **Point connu** (relecture du coordinateur) : `garderFil` part sans être attendu après la réponse du serveur. Si la déconnexion tombe entre la réponse et l'écriture, la copie pourrait survivre à `viderCache`. Risque faible, et la clé est par compte.

## Lot 13r : le PDF d'un projet suit la règle réseau de l'affiche

Décision du chef (écart 3 du constat). Plan `mob-ab-c-lot-13r-pdf-projet-reseau.md` (commits `0159fcb6`, validé `8a505504`) ; code dans le commit « Lot 13r ».
- `app/apercu.jsx` seul (217 puis 227 lignes) : pour `source === 'projet'`, si `useModeTelechargement()` rend `'auto'` et qu'il n'y a ni copie ni erreur, `telecharger()` part une fois (garde `useRef`) ; la lecture s'ouvre ensuite comme après l'appui. Annulé ou en échec : le bouton reste, rien ne repart. Aucun texte neuf.
- **Pas de plafond de taille** : la règle du 13i n'en a pas (lu dans `apercu/reseau.js`, `AfficheGardee.jsx`, écran d'annonce), donc le PDF de projet n'en a pas non plus. Si le chef veut un plafond, il vaudrait pour toutes les pièces, dans un lot à part. Le plan disait « taille connue » : le départ ne la demande pas (le bouton ne la demande pas non plus).
- Tests : `apercu-projet-reseau.test.js` (7 cas : Wi-Fi une seule fois puis lecture, données mobiles et bouton, réseau d'abord inconnu, annulation, échec, copie déjà là, autre source inchangée) ; `projets-ecrans`, `projets-fichiers`, `textes-humains`, `echelle` verts ; ESLint sans erreur ; neutralité propre. Pas de suite complète.
- **Non vérifié** à l'émulateur : au prochain créneau, avec 13p et 13q (Wi-Fi : le PDF de 4,0 Mo part seul ; données mobiles : bouton).

## Second créneau d'émulateur : 13p, 13q, 13r (14 déc., après les lots)

Feu vert du coordinateur, accord du chef. Même émulateur (`hestim_pixel`), même base de démo. Captures hors dépôt : `..\travaux-planner\captures\mob-13-avenant-6b\` (aucun mot de passe). **Recoupement** : l'agent de Cursor a refait une partie de cette vérification pendant une pause de cette session (fiches `-3` et `-4`, dossier `captures\mob-13pqr\`) et a fait les lots 13s et 13t sur la même branche. Ce créneau ajoute ce qu'il notait « non revu ».

| Lot | Vérifié | Résultat |
|---|---|---|
| 13p | report (15 déc.) et annulation fictive (14 déc.), clair, sombre, et 200 % (annulation en sombre, report en clair) | **bon** : tuile de date de 44 px fixe, texte complet à 200 %, pastilles rouge et orange |
| 13q | fil lu en ligne, serveur arrêté : « Hors connexion. Mis à jour à 8 h 38. » et « Réessayer », sans « Tout marquer comme lu » | **bon** |
| 13q | toucher une alerte non lue sur la copie : le Planning s'ouvre, `lue` reste à 0 en base | **bon** |
| 13q | copie de la veille (horloge de l'émulateur avancée d'un jour) : « Hors connexion. Mis à jour hier à 8 h 38. » | **bon** |
| 13q | serveur relancé, « Réessayer » : la ligne disparaît, « Tout marquer comme lu » revient | **bon** |
| 13q | déconnexion par le bouton : plus aucune clé `planner.cache.*` dans le stockage (avant : `alertes-763`, `projet-1`, `projets`…) | **bon** |
| 13r | Wi-Fi : le PDF de 4,0 Mo part seul, barre et « Annuler », puis la lecture s'ouvre | **bon** |
| 13r | proxy lent, « Annuler » pendant le téléchargement : le bouton « Télécharger (4,0 Mo) » revient et rien ne repart pendant 10 s | **bon** |
| 13r | données mobiles seules (Wi-Fi coupé), réglage éteint : rien ne part, bouton « Télécharger (4,0 Mo) » | **bon** |

Écarts vus, hors des plans validés (rien n'est corrigé) :
- Le fil hors réseau montre des pastilles grises vides à la place des illustrations de type : elles viennent du réseau, la copie ne les garde pas.
- L'écran Compte affiche « [object Object], 4ème année » à la place de la filière.
- À 200 %, la pastille « 1 » de la cloche recouvre le chiffre.
- Une session perdue au démarrage (jetons absents) ne vide pas le cache : les clés `planner.cache.*` du compte restaient. La déconnexion par le bouton et le chemin « session perdue en cours d'usage » les vident. Risque faible (clés par compte).
- Changer la taille de police du système relance Expo Go et l'écran « runtime not ready » apparaît une fois : relancer par `exp://localhost:8081`.

Fin de créneau : ma notification fictive supprimée de la base, émulateur arrêté, proxy lent arrêté. Le serveur de démo sur le port 5000 et Metro ne sont pas à moi : laissés tels quels. Deux autres `emulator.exe` tournent : ils ne viennent pas de cette session.

## Constat à l'émulateur (14 déc., Android 1080 × 2400, Expo Go, serveur de démo sur le port 5000)

Compte de démo : l'étudiant du groupe 4A IIIA. Données fictives posées par SQL dans `planner_mobabc` : une annonce avec affiche PNG (64 Ko), six notifications d'âges différents, un projet publié avec trois jalons et une pièce PDF de 4,0 Mo. Rien de tout cela n'est dans le dépôt.

| Lot | Vérifié | Résultat |
|---|---|---|
| 13k | l'affiche de l'annonce s'affiche depuis la copie locale, s'ouvre dans l'aperçu | **bon**, copie `annonce-<id>-<octets>.png` dans `cache/apercu/<école>/<compte>`, mention « Gardé sur ce téléphone » |
| 13i | Wi-Fi : le PDF du projet n'est pas téléchargé tout seul (écran Document, bouton « Télécharger (4,0 Mo) ») | bon, l'écran Document part toujours à l'appui ; seule l'affiche d'annonce part d'office |
| 13i | données mobiles seules (3G), réglage éteint : l'affiche d'annonce ne part pas, bouton « Télécharger (64 Ko) » | **bon** |
| 13i | données mobiles, « Toujours télécharger les pièces jointes » allumé : l'affiche part toute seule | **bon** |
| 13i | coupure en cours de téléchargement du PDF (proxy lent, 250 Ko/s, arrêté au milieu) : message d'erreur et bouton « Télécharger », `.part` conservé (1 405 755 o) avec sa fiche `.reprise.json` | **bon** |
| 13i | nouvel appui : le journal du serveur montre la reprise à l'octet 1 405 755 (deux plages de 1 Mio, puis 687 981 o), fichier final de 4 190 888 o, PDF lisible | **bon** |
| 13l | déconnexion : `cache/apercu` et `cache/bibliotheque` vidés (un fichier-témoin posé dans la bibliothèque a disparu avec) | **bon** |
| 13m | tuile Projets (après Cours), liste, fiche (encadrant, description, jalons passé en gris et à venir en couleur, pièce jointe) | **bon**, clair et sombre |
| 13n | Semaine en grille à la taille normale ; en liste à 200 % ; TalkBack allumé écran ouvert : liste, éteint : grille | **bon**, dans les deux sens, sans rouvrir l'écran |
| 13o | fil par sections (Nouvelles, Aujourd'hui, Hier, Cette semaine), logos par module, pastille et point des non lues | **bon**, clair, sombre et 200 % |
| 13o | une alerte touchée passe à lue en base (`lue = 1`), ouvre le planning, et la cloche baisse de 3 à 2 | **bon** |
| 13o | hors réseau | l'écran affiche « Hors connexion : les alertes s'afficheront quand le réseau reviendra » et « Réessayer » : **pas de fil en cache**. La ligne qui redevient non lue n'a pas pu être vue (le retour arrière est couvert par les tests, pas à l'écran) |

Captures : `..\travaux-planner\captures\mob-13-avenant-6\` (35 fichiers, hors du dépôt, aucun mot de passe). Clair : fil, annonce, aperçu, projets, applications. Sombre : fil, annonce, aperçu, fiche projet, compte, planning. 200 % : fil, fiche projet, planning.

### Écarts et remarques (aucun correctif fait, rien n'est dans un plan validé)

1. **Hors réseau, l'écran Alertes est vide.** Le fil n'est pas gardé en cache (le plan 13o ne le demandait pas). À décider : garder le dernier fil dans `planner.cache.*`, comme les projets.
2. **Horloge de l'émulateur.** Elle retardait de quatre jours : toutes les dates du fil valaient « à l'instant » (le cas « date à venir » du plan fonctionne). Remise à l'heure du PC avec `adb root` puis `date` ; `adb root` redémarre `adbd` et vide les `adb reverse`, à refaire ensuite.
3. **Écran Document sur Wi-Fi.** Le PDF ne part pas tout seul : c'est le comportement actuel (« Télécharger », puis « Lire »). La règle réseau du 13i ne joue que pour l'affiche d'annonce. À confirmer avec le chef si le PDF d'un projet devait partir d'office sur Wi-Fi.
4. **Message de coupure.** Après une coupure, l'écran dit « Le document n'a pas pu être ouvert. Réessayez. » : exact mais il ne parle pas de téléchargement interrompu ni de reprise.
5. **Logo HESTIM en thème sombre** : bleu foncé sur fond foncé, presque invisible (en-tête des onglets). Hors des lots 13h à 13o, à signaler au chef.
6. **Applications** : Projets et Idées ont une icône Lucide sur fond gris, les autres tuiles ont un logo illustré. Un logo « Projets » est à dessiner.
7. **Planning en liste à 200 %** : les titres sont coupés à deux lignes avec « … » (« Fondamentaux … », « G-Salle Polyvale… »). La fiche de la séance donne le titre entier.
8. **Barre d'onglets à 200 %** : « Applications » et « Compte » se touchent presque ; encore lisible.
9. **Thème sombre du système** : `cmd uimode night yes` a passé la barre d'état en clair sans que l'application suive (réglage « Auto » du Compte). Non reproduit avec le réglage « Sombre » de l'application, qui fonctionne. À revérifier sur un vrai téléphone avant de conclure.
10. **Bouton « Tout marquer comme lu »** absent quand une seule alerte est non lue : à confirmer que c'est voulu (§ 5 du plan 13o).
11. Un dossier vide `cache/ExperienceData/…hestim-planner…/bibliotheque` reste après la déconnexion : c'est l'ancien identifiant de l'application dans Expo Go, il ne contient rien.

## État laissé

- État des fonctions, pour `suivi.md` (le coordinateur le reporte) : MOB-13, avenant 6 et lots 13m, 13n, 13o → **code fait et vérifié à l'émulateur** (13i, 13k, 13l, 13m, 13n, 13o) ; lots 13p, 13q, 13r **codés, tests ciblés verts, vérifiés à l'émulateur** (créneau du soir ci-dessus, et fiche `-3`) ; restent les autres écarts ci-dessus (1 et 3 traités par 13q et 13r).
- Émulateur et serveur de démo arrêtés (Metro non touché, il tourne toujours). Les données fictives restent dans `planner_mobabc` (base locale de démo).
- Branche non poussée : tous les commits de la session, depuis `ec5b5f6e`.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur de 13r, puis push et PR par le chef.
2. Fait : créneau d'émulateur du soir (13p, 13q, 13r vérifiés).
3. Le chef tranche les autres écarts du constat (logo HESTIM en thème sombre, icône de la tuile Projets, etc.) ; chacun devient un petit lot avec son plan court.
4. Proposer au chef le champ « type » des notifications côté serveur (lot serveur).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La PR de `feat/mob-ab-c` est à ouvrir ou à mettre à jour après le créneau d'émulateur et la relecture du coordinateur.

## Prompt de reprise

```text
Tu reprends MOB-12 / MOB-13 (bloc D), lots 13m, 13n, 13o et avenant 6, du chantier MOB, sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
les plans docs/conception/application/mob-ab-c-avenant-6.md, mob-ab-c-lot-13m-projets.md,
mob-ab-c-lot-13n-planning-deux-vues.md, mob-ab-c-lot-13o-notifications.md,
et la fiche docs/sessions/2026-12-14-feat-mob-ab-c-2.md.
Fait : avenant 6 (13h à 13l) et lots 13m, 13n, 13o codés et commités (jusqu'à d227bc71), suite mobile verte (135 suites, 1060 tests).
Fait : le créneau d'émulateur du 14 déc. (constat dans la fiche, § « Constat à l'émulateur », 35 captures hors dépôt) ; émulateur et serveur arrêtés.
Fait : lots 13p (bandeau), 13q (fil gardé), 13r (PDF de projet sur Wi-Fi), tests ciblés verts, non vus à l'émulateur.
Reste : la relecture de 13r par le coordinateur, un créneau d'émulateur pour 13p, 13q et 13r, les décisions du chef sur les autres écarts de la fiche,
et le champ « type » des notifications côté serveur, à proposer au chef.
Si un correctif est décidé : plan court d'abord, visé, puis un test de régression par correctif.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; jest -w 2, et prévenir le coordinateur avant une suite complète ;
une seule suite lourde à la fois ; aucune mention de Claude ou d'IA dans les commits ;
le mot de passe du compte de démo reste dans prive\ ; fiche de session à jour en fin de session ;
suivi.md et decisions.md non modifiés ; jamais de git push.
```
