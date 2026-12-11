# Renouveau de l'interface mobile · conception d'une proposition indépendante

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · identifiant à attribuer par le coordinateur (proposition : **MOB-13**) |
| Branche | `etude/mob-renouveau-ui`, créée depuis `origin/feat/mob-ab-c` (`cc450674`) |
| Nature | **proposition de design indépendante** : une quatrième piste à comparer aux versions A et C du test A/B/C. Elle vit **à côté** de l'existant : aucun fichier existant n'est modifié, aucun écran n'est écrasé |
| Rédigé par | Qoder (agent), le 2026-12-09 |
| **Validé** | **validé par le chef le 9 décembre 2026** (« j'approuve », en conversation). Les dix questions du § 16 sont tranchées : les propositions sont retenues |

## 1. Objet et critère de « terminé »

**Objet.** Proposer une direction d'interface complète pour l'application mobile Android, en repartant d'une feuille blanche, afin qu'une personne qui ouvre l'application sur un téléphone d'entrée de gamme ressente : « c'est moderne, c'est clair, c'est pro, et ça ressemble à une application scolaire sérieuse ».

**Ce que le chef a décidé le 9 décembre** (réponses de cette session) :

| Décision | Réponse |
|---|---|
| Position | proposition **indépendante**, qui ne reprend aucun choix visuel des versions A et C |
| Base technique | `feat/mob-ab-c` (SDK 58, Lucide, Reanimated, expo-router) |
| Charte | **seules les couleurs sont conservées** ; typographie, espacements, rayons, ombres, mouvement, icônes, mise en page et composants sont redéfinis |
| Premier lot | connexion, tableau de bord, semaine, scan, alertes |

**Terminé** quand :

1. les cinq écrans existent sous `/renouveau`, à côté des écrans existants, **sans qu'aucun fichier existant ne soit modifié** ;
2. une galerie `/renouveau/apercu` montre chaque écran et ses états avec des **données fictives**, sans serveur ni session ;
3. chaque écran a ses quatre états (chargement, échec avec nouvelle tentative, vide avec action utile, aucun résultat) et son état hors ligne ;
4. les règles d'interface bloquantes sont tenues et vérifiées par des tests (RI-03, 05, 15, 18, 19, 20, 24, 27, 28, 31, 32, 34, 38, 41) ;
5. les contrastes sont vérifiés (charte et paires nouvelles), et `eslint`, Jest, `expo export --platform android`, `node scripts/verifier-neutre.mjs` sont verts ; le poids du paquet est mesuré avant et après ;
6. un **résumé écran par écran** est écrit : structure, composants, interactions, états, choix de design.

**Non compris.** Toute logique métier, tout appel d'API, toute architecture de données, toute configuration serveur, le site web et le backend. Les autres écrans de l'application. `docs/plan/suivi.md` et `docs/plan/decisions.md`.

## 2. Ce qui existe (lu sur `origin/feat/mob-ab-c`, `cc450674`)

### 2.1 Deux directions visuelles existent déjà

| Piste | Branche | État | Ce qu'elle propose |
|---|---|---|---|
| **A** | `etude/mob-style-application` (PR #383, brouillon) | prototype du 5 déc. | thème complété, composants `mobile/src/ui/`, boutons en pilule, icônes Lucide, quatre écrans refaits |
| **C** | `feat/mob-ab-c` (PR #457, brouillon) | validée par le chef le 9 déc. | SDK 58, NativeWind, connexion « carte sobre », ouverture animée, Semaine refaite |

Cette proposition est la **piste D** : elle ne reprend ni les pilules de A et C, ni leur verre dépoli, ni leur mise en page.

### 2.2 Ce que je réutilise sans le modifier (technique, pas visuel)

`api/donnees.js`, `api/client.js`, `cache.js`, `auth/AuthContext.jsx`, `auth/regles.js`, `installation.js`, `ecole.js`, `config.js`, `i18n.js` (instance seulement), `shared/*` (charte, `session.js`, `dates.js`, `tokens.js`, `classQuiz.js` pour `ressembleAPartie`, `fonctions.js` pour `QUIZ_DANS_L_APPLICATION`), `seance/ouvrir.js` (ouvrir le détail existant), `evenement/ouvrir.js` (`routeEvenement`), `etudes/calendrierAnnee.js` (`normaliserEvenement`), `etudes/examens.js` (`normaliserExamen`), `hooks/useRafraichissement.js`, et, pour le scan (étape 6) : `jeux/session.js` (`codeSessionScanne`, `ecranDeSession`), `quiz/scan.js` (`origineDe`, `pinScanne`, `partieDuPin`), `quiz/studio.js` (`codeQuizScanne`, `cheminQuiz`), `quiz/direct.js` (`ecranDuQuiz`), `quiz/ouvrir.js` (`ouvrirPartie`), `quiz/classQuiz.js` (`sourceClassQuiz`), `espaces/ouvrir.js` (`ouvrirSurLeWeb`), `telephone/etat.js` (`proposerChangement`).

### 2.3 Ce que je ne reprends pas (visuel)

`mobile/src/ui/*`, `mobile/src/theme.js`, `mobile/src/navigation/*`, `mobile/src/board/*`, `mobile/src/semaine/*`, `mobile/src/verre/*`, `mobile/src/intro/*`, les feuilles de style de tous les écrans existants.

### 2.4 Audit de l'existant (ce qui motive la refonte)

| Écran | Constat | Règle |
|---|---|---|
| Connexion | l'adresse de l'école est sur un **écran séparé** (`installation.jsx`) ; « Planner » en capitales avec `letterSpacing` ; sans logo téléversé, aucune identité d'école n'apparaît | RI-26, RI-43, EP-18 |
| Tableau | 20 tailles de police, 101 espacements hors grille, titres de section avec `letterSpacing`, pastille de cloche en `right:`, aucun squelette de chargement | RI-35, RI-41, RI-43 |
| Alertes | titres de section en capitales et `letterSpacing` ; aucune distinction visuelle entre annonce non lue et alerte | RI-20, RI-26, RI-43 |
| Scan | viseur et consigne en `#FFFFFF` écrit en dur, `left`/`right` en style ; la confirmation de présence est une icône de 72 px seule | RI-20, RI-41 |
| Semaine | la grille et la liste ont deux gabarits de séance différents | RI-10 |

## 3. Direction de design

### 3.1 Ambiance

**Net, calme, scolaire.** Trois adjectifs, comme le demande le skill `conception-mobile`.

### 3.2 Le principe : la fiche

L'application est une **pile de fiches de cours**. Une séance a un seul gabarit, partout : l'heure à gauche en chiffres tabulaires, la matière en gras, la salle en étiquette, l'état en pastille. Le temps est l'axe de lecture : une colonne d'heures, un trait « maintenant », des dates relatives (« dans 20 min », « demain »).

### 3.3 Cinq principes

1. **Le temps d'abord.** Chaque écran répond à « quand ? » avant « quoi ? ».
2. **Une fiche, un gabarit.** Le même composant de séance sert au Tableau, à la Semaine et à la fiche détaillée.
3. **Plat et net.** Aucune ombre, aucun flou, aucune transparence. Les séparations sont des filets et des surfaces. Lisible en plein soleil, et sans coût de rendu sur un téléphone d'entrée de gamme.
4. **La couleur ne parle que d'état.** La palette sert aux états de séance et à l'action principale ; le reste est encre et gris. Une information ne repose jamais sur la couleur seule.
5. **Le mouvement dit le changement.** Trois effets seulement, jamais un de plus.

### 3.4 Ce qu'on ne veut pas

- pas de boutons en pilule, pas de verre dépoli, pas d'ombres portées, pas de dégradés ;
- pas de capitales, pas d'espacement des lettres ;
- pas de carte flottante : tout est posé sur la surface ;
- pas d'icône seule sans nom accessible ;
- pas d'animation gratuite, pas de rebond, pas de Lottie.

### 3.5 Références (on reprend une idée, jamais un écran)

| Référence | Ce qu'on reprend |
|---|---|
| Material Design 3 (Android) | la structure : cibles de 48 dp, barre d'onglets de 3 à 5 entrées, états de surface. **Pas** le style Material, écarté par l'étude A |
| Untis Mobile | la séance qui change se voit sans ouvrir sa fiche : pastille d'état et liseré |
| Agendas des téléphones | le trait « maintenant » dans la liste du jour |
| MyStudyLife | la prochaine séance en grand, avec le temps restant |

Aucune capture, aucun texte, aucune mise en page reconnaissable (règle du chef du 6 déc.).

## 4. Système

### 4.1 Couleurs — conservées de la charte

Source unique : `shared/charte/jetons.json`, lu par `shared/charte/index.js`. Aucune valeur en dur dans un composant.

| Rôle | Jeton de la charte |
|---|---|
| fond | `gris-fond` (clair) · `ecran` (sombre) |
| cellule | `blanc` · `surface-sombre` |
| filet | `gris-trait` · filet calculé du sombre |
| bord de champ | `trait-fort` |
| lettre | `encre` · `texte-sombre` |
| lettre atténuée | `gris-texte` · `texte-sombre-second` |
| accent (action) | `bleu-nuit` · `bleu-clair` |
| sur-accent | blanc · `ecran` |
| focus | `bleu` · `focus-sombre` |
| états de séance | `statut-planifie`, `statut-confirme`, `statut-reporte`, `statut-annule`, `statut-realise` |
| en cours | `lampe-en-cours` (sombre) · `statut-confirme` (clair) |

`jeu` (`#FFC83D`) reste réservé aux jeux et au Studio quiz, hors de ce lot.

### 4.2 Typographie — redéfinie

Inter, déjà installée : aucune dépendance nouvelle.

| Rôle | Taille | Graisse | Usage |
|---|---|---|---|
| `titre-ecran` | 30 | 700 | date du jour, titre de l'écran |
| `titre` | 22 | 700 | matière de la séance en vedette |
| `intertitre` | 17 | 600 | titres de section |
| `corps` | 16 | 400 | texte courant |
| `secondaire` | 14 | 400 | détail d'une séance |
| `legende` | 12 | 500 | étiquettes, heures |

Chiffres tabulaires pour toutes les heures (`fontVariant: ['tabular-nums']`). Interligne 1,4 pour le corps, 1,15 pour les titres.

### 4.3 Espacements — redéfinis

Échelle de 4 : `4, 8, 12, 16, 24, 32, 48`. Marge latérale d'écran : 16.

### 4.4 Rayons — redéfinis

| Rôle | Rayon |
|---|---|
| étiquette | 6 |
| champ, bouton | 10 |
| fiche | 16 |

Le bouton principal est **rectangulaire à rayon 10**, pleine largeur, hauteur minimale 48 : c'est le choix qui distingue cette piste des pilules de A et C.

### 4.5 Ombres — supprimées

Aucune ombre. L'élévation se fait par la surface : fond, cellule, filet.

### 4.6 Mouvement — trois effets

Durées et courbe de la charte (120, 200, 320 ms ; `[0.22, 1, 0.36, 1]`), pour rester dans RI-22 sans demander d'exception.

| Effet nommé | Où | Durée |
|---|---|---|
| **Appui** : échelle 0,97 et opacité | tout ce qui se touche | 120 ms |
| **Arrivée** : décalage de 12 px et fondu, cascade de 40 ms, une seule fois, total ≤ 320 ms | listes et fiches | 200 ms |
| **Période** : glissement horizontal | semaine précédente / suivante | 200 ms |

Mouvement réduit (`useReducedMotion`) : état final sans transition.

## 5. Composants (`mobile/src/renouveau/`)

| Fichier | Rôle | États |
|---|---|---|
| `jetons.js` | couleurs de la charte + échelles typographiques, d'espacement et de rayons | — |
| `Theme.jsx` | fournisseur et hook ; **lit** la préférence de mode existante, ne l'écrit pas ; `ThemeImpose` impose un thème à un écran posé sur l'image de la caméra | clair, sombre |
| `Texte.jsx` | les six styles de l'échelle | — |
| `Fiche.jsx` | fiche de séance | repos, appui, en cours, reportée, annulée |
| `Etiquette.jsx` | étiquette (salle, type de cours) | — |
| `Pastille.jsx` | état de séance : pastille **et** texte | 5 statuts |
| `Bouton.jsx` | action | repos, appui, focus, désactivé, envoi |
| `Champ.jsx` | champ de saisie | repos, focus, rempli, erreur |
| `EnTete.jsx` | en-tête d'écran : retour, titre, action | — |
| `Appui.jsx` | zone touchable commune (boutons, fiches, onglets) : retour d'appui, vibration facultative | repos, appui |
| `BarreOnglets.jsx` | barre d'onglets de cette proposition | — |
| `TraitMaintenant.jsx` | trait « maintenant » | — |
| `Squelette.jsx` | squelette de la forme finale | — |
| `EtatVide.jsx` | vide, échec, aucun résultat | 3 variantes |
| `mouvement.js` | les trois effets nommés | — |
| `attente.js` | seuil d'une seconde avant le squelette (RI-35) : une fonction pure et un hook | — |
| `icones.js` | table d'icônes Lucide | — |
| `textes.js` | namespace `renouveau` : assemble les trois langues et les enregistre dans i18next | — |
| `textesFr.js`, `textesEn.js`, `textesAr.js` | les textes, un fichier par langue (règle des 300 lignes) | — |
| `apercu.js` | données fictives de la galerie | — |
| `Ecran.jsx` | coque d'écran : surface, zones sûres, marge latérale, défilement | — |
| `Seance.jsx` | gabarit unique de séance (RI-10), commun au tableau, à la semaine et à la galerie | — |
| `Vedette.jsx` | fiche large de la séance en vedette : la version longue du même gabarit | en cours, prochaine |
| `Changements.jsx` | les trois changements récents, en dernier dans la journée | — |
| `Journee.jsx` | contenu de la journée, sans lecture de données : l'écran lui donne celles du serveur, la galerie celles de l'essai | chargement, échec, vide, hors ligne |
| `useTableau.js` | données du tableau de bord : séances et alertes du serveur, copie hors ligne, découpage de la journée | — |
| `ChoixEcole.jsx` | premier temps de la connexion : adresse, vérification, confirmation | adresse vide, invalide, http, pas Planner, injoignable, enregistrement |
| `agenda.js` | calcul pur de la semaine : lundi, six jours, clé de la copie hors ligne, répartition par jour | — |
| `useSemaine.js` | données de la semaine : séances, événements et examens du serveur, copie hors ligne, relecture silencieuse | — |
| `Semaine.jsx` | contenu présentatif de la semaine, partagé par l'écran et la galerie | chargement, échec, vide, hors ligne |
| `BandeJours.jsx` | bande des six jours : un repère, aucun appui | — |
| `Evenement.jsx` | ligne d'événement, même gabarit de fiche que la séance | repos, appui |
| `Examen.jsx` | ligne d'examen, non touchable | — |
| `Viseur.jsx` | cadre de lecture à quatre coins, sans position absolue : deux rangées et des bordures logiques | — |
| `DemandePermission.jsx` | permission de la caméra : ce qu'elle sert, et l'action pour l'accorder | à demander, refusée |
| `ResultatScan.jsx` | fiche de résultat du scan : icône et texte, détail, action | présence, déjà présent, refus, hors ligne, téléphone |
| `useScan.js` | aiguillage du code lu (appel, quiz du Studio, partie ClassQuiz, session de jeu) et résultat ; aucune caméra | — |
| `Scan.jsx` | contenu présentatif de l'écran de scan, partagé par l'écran et la galerie | attente, permission, lecture, résultat |
| `ApercuScan.jsx` | section « Scan » de la galerie : le viseur et les états, en données fictives | — |

## 6. Les cinq écrans

### 6.1 Connexion

- **Contexte** : premier lancement, une main, réseau possible ou non. **Tâche** : se connecter.
- **Structure** : un seul écran, trois temps visibles — l'école (adresse), le compte (identifiant, mot de passe), le code de double authentification s'il est demandé.
- **Champs** : adresse de l'école (avec vérification et confirmation du nom de l'école, comme aujourd'hui), identifiant, mot de passe avec œil.
- **Action principale** : « Se connecter », une seule par écran (RI-01).
- **États** : adresse vide, adresse invalide, école injoignable, ce n'est pas Planner, identifiants refusés, code expiré, envoi en cours, hors ligne.
- **Ce qu'on ne veut pas** : deux écrans pour une seule tâche ; « Planner » au même rang que l'école ; des capitales ; un logo d'école absent.

### 6.2 Tableau de bord

- **Contexte** : l'étudiant ouvre l'application dans le couloir. **Tâche** : savoir ce qu'il a maintenant et ensuite.
- **Structure** : la date en titre d'écran ; la prochaine séance en fiche large (heure, matière, salle, état, temps restant) ; un trait « maintenant » ; le reste de la journée en fiches ; les changements récents en dernier.
- **Cloche** : en-tête, avec le nombre d'alertes en texte, pas seulement une pastille (RI-20).
- **États** : chargement (squelette de la forme finale), aucune séance aujourd'hui, échec avec « Réessayer », hors ligne avec l'heure de mise à jour.

### 6.3 Semaine

- **Structure** : bande de **six jours** (lundi → samedi), où aujourd'hui est marqué par le mot « Aujourd'hui » et par un trait, jamais par la couleur seule ; c'est un **repère, pas un bouton** ; navigation semaine précédente / suivante par deux boutons (jamais le glisser seul, RI-19 et RI-40), plus « Revenir à aujourd'hui » quand la semaine affichée n'est pas la semaine courante ; liste par jour — événements, examens, puis séances — avec le même gabarit de fiche que le Tableau ; trait « maintenant » dans le jour courant.
- **Ce qui s'ouvre** (décisions du chef du 10 décembre) : une séance ouvre le détail existant (`/seance/[id]`), un événement ouvre l'écran existant (`/evenement/<id>`), un examen n'ouvre rien. Aucun de ces écrans n'est modifié.
- **États** : semaine sans séance, semaine jamais ouverte hors ligne, échec, chargement.

### 6.4 Scan

- **Ce qu'il lit** (décision du chef du 10 décembre) : **tout l'aiguillage de l'existant** — l'appel (présence), le quiz du Studio, la partie ClassQuiz et la session de jeu — en réutilisant ses fonctions sans les réécrire. C'est la seule porte de l'étudiant vers ces activités ; un seul envoi par code lu.
- **Structure** : un bandeau de titre sur fond sombre, avec la croix « Fermer » toujours visible ; sous lui, la caméra plein cadre, le viseur carré à quatre coins (un repère, pas un bouton) et la consigne en une phrase, posée sur un voile qui garantit le contraste même quand l'image est blanche.
- **Thème** : l'écran est posé sur l'image de la caméra, donc sur le fond sombre de la charte (`ecran`), et il **impose le thème sombre** quel que soit le mode choisi. Mesuré : le thème clair y échoue (bouton principal `bleu` sur `ecran` = 2,94:1 ; état annulé = 2,57:1), le thème sombre y passe partout (action 10,23:1, texte 15,40:1, bord 4,98:1, lampes d'état de 5,47 à 8,32:1).
- **Confirmation** : après lecture, une fiche de résultat — présence enregistrée (matière, heure, salle), déjà présent, refus (avec la raison et « Scanner un autre code »), hors connexion (message distinct : icône **et** mot), ou « J'ai changé de téléphone » quand le serveur répond 409. L'état ne repose jamais sur la couleur seule : icône **et** texte.
- **États** : permission en attente (le viseur et le mot « Chargement »), permission à demander (ce que sert la caméra, et « Autoriser l'appareil photo »), permission refusée (la même explication, et « Ouvrir les réglages »), lecture, résultat, échec réseau.
- **Textes** (décision du chef) : les treize clés `renouveau:scan.*` déjà écrites à l'étape 2, dans les trois langues, pour l'appel, la permission et le cadre ; `app.jeux.quizFerme`, `app.sessionJeu.erreur` et `app.appel.changeTelephone` pour les cas rares. `scan.consigne` annonce désormais l'appel, le quiz ou le jeu.
- **Galerie** (décision du chef) : le viseur seul sur fond sombre et les états — permission en attente, permission refusée, présence enregistrée, refus, hors connexion, téléphone — en données fictives. La caméra réelle n'y est pas rendue : c'est un repli assumé, à refaire sur un téléphone.

### 6.5 Alertes

- **Structure** : les annonces de l'école en tête, puis les alertes de planning ; les non lues sont marquées par une pastille **et** un mot.
- **Cloche** : le nombre d'alertes est lisible sans la couleur.
- **États** : aucune alerte, chargement, échec, alerte non ouvrable.

## 7. Navigation et comparaison

| Route | Rôle |
|---|---|
| `/renouveau` | hub de comparaison : les cinq écrans, avec pour chacun un lien vers l'ancien et vers le nouveau |
| `/renouveau/connexion`, `/renouveau/tableau`, `/renouveau/semaine`, `/renouveau/scan`, `/renouveau/alertes` | la proposition |
| `/renouveau/apercu` | galerie des cinq écrans et de leurs états, données fictives, sans session ni serveur |

Aucune route existante n'est touchée. La galerie est ce qui rend la comparaison possible hors serveur, et ce qui permet les captures.

**Session.** Les routes de cette proposition sont hors du groupe des onglets : elles sont donc joignables sans session, ce qui est nécessaire à la galerie. Un écran de données ouvert sans session appelle les mêmes fonctions de chargement qu'aujourd'hui et affiche son état d'échec ; aucune règle d'authentification n'est modifiée.

## 8. Fichiers créés — aucun fichier existant modifié

| Fichier | Rôle |
|---|---|
| `docs/conception/application/mob-renouveau-ui.md` | ce plan |
| `docs/conception/application/mob-renouveau-ui-ecrans.md` | résumé écran par écran (livrable) |
| `docs/sessions/2026-12-09-etude-mob-renouveau-ui.md` | fiche de session |
| `mobile/src/renouveau/*` | le système et ses composants (§ 5) |
| `mobile/src/app/renouveau/_layout.jsx`, `index.jsx`, `connexion.jsx`, `tableau.jsx`, `semaine.jsx`, `scan.jsx`, `alertes.jsx`, `apercu.jsx` | les routes |
| `mobile/__tests__/renouveau-*.test.js` | les tests |

## 9. Ce que disent les études et les règles

| Source | Appliqué ou écarté | Comment |
|---|---|---|
| RI-01 à RI-59 | appliqué | grille de relecture cochée écran par écran dans le résumé |
| Charte `shared/charte` | appliqué **pour les couleurs seulement** | les autres familles sont redéfinies ici (§ 4) ; les paires nouvelles sont vérifiées |
| EP-11 (accessible et trilingue) | appliqué | contrastes vérifiés, français, anglais et arabe |
| EP-16 (aucun texte en dur) | appliqué | namespace `renouveau` dans i18next |
| EP-18 (tous les contextes) | appliqué | § 10 |
| EP-19 (poids) | appliqué | poids du paquet mesuré avant et après |
| EP-3 (ouverture en moins de 2 s) | mesuré, pas garanti | aucun écran nouveau ne s'ajoute au démarrage ; la galerie est hors du parcours |
| Étude A (PR #383) | écarté | pilules, verre dépoli, composants de `mobile/src/ui/` : non repris |
| Version C (PR #457) | écarté | style UIX-10h, NativeWind, ouverture animée : non repris |

## 10. EP-18 : tous les contextes

| Contexte | Ce que fait la proposition |
|---|---|
| **A. Élève sans téléphone** | Sans objet : la proposition ne change que l'apparence de l'application |
| **B. Connexion lente ou coupée** | Chaque écran a son état hors ligne, avec l'heure de la dernière mise à jour ; rien n'est chargé depuis Internet (aucune image, aucune police, aucune icône distante) |
| **C. Ce qu'a l'école** | Sans objet dans ce lot |

Aucun fuseau, aucun pays, aucun nom d'école écrit en dur.

## 11. Accessibilité, langues, sécurité

- **Contraste** : paires de la charte vérifiées par `node shared/charte/generer.mjs --verifier` ; paires nouvelles vérifiées par `shared/charte/contraste.mjs`.
- **Cibles** : 48 dp pour toute action, 44 dp au minimum ailleurs (RI-18).
- **Noms accessibles** : chaque bouton-icône a un nom ; les icônes décoratives sont masquées (RI-05).
- **Couleur** : aucune information portée par la couleur seule (RI-20) — vérifié par un test de source.
- **Droite à gauche** : propriétés logiques uniquement (`marginStart`, `paddingEnd`, `textAlign: 'start'`), aucun `letterSpacing` (RI-41, RI-43) — vérifié par un test de source. **Limite à dire** : la mise en page est prête pour l'arabe, mais son activation dépend du choix de langue de l'application, que je ne modifie pas ; je ne revendique donc pas de capture en arabe.
- **Langues** : namespace `renouveau` en français, anglais et arabe, sans toucher `i18n.js`.
- **Sécurité** : aucune donnée nouvelle, aucune route d'API nouvelle, aucun envoi sortant. Les données fictives de la galerie restent dans le code et ne contiennent aucun nom réel.
- **Condition légale** : aucune donnée réelle de mineur.

## 12. Tests et vérification

**Tests Jest** (`mobile/__tests__/renouveau-*.test.js`) :

- jetons : aucune couleur en dur hors de `jetons.js` ; toutes les couleurs viennent de la charte ;
- source de tous les fichiers de `mobile/src/renouveau/` et des routes : ni `letterSpacing`, ni `textTransform`, ni `uppercase`, ni `marginLeft`/`paddingRight`/`left`/`right`, ni `MaterialCommunityIcons`, ni couleur hexadécimale ;
- rendu : chaque écran affiche ses quatre états ; la galerie s'affiche sans réseau ;
- composants : bouton (envoi, désactivé), champ (erreur), pastille (cinq statuts), fiche (cinq états) ;
- accessibilité : rôle et nom accessible de chaque bouton-icône ; cibles ≥ 44 dp.

**Vérification** :

| Commande | Attendu |
|---|---|
| `npx eslint src` (dans `mobile/`) | 0 erreur |
| `npx jest` | vert, sans casser les tests existants |
| `node shared/charte/generer.mjs --verifier` | vert |
| `node scripts/verifier-neutre.mjs` | vert |
| `npx expo export --platform android` | le paquet se construit ; poids noté avant et après |

**Captures** : pas d'`adb` ni d'émulateur sur ce poste. Repli assumé : export web de la galerie et captures dans un navigateur, qui montrent la mise en page et les états, **pas** le rendu Android réel (polices, barres système, zones sûres). À refaire sur un téléphone avec Expo Go 58.0.6.

## 13. Étapes de livraison

1. **Plan** (ce document), commité seul. → visa du chef.
2. **Socle** : jetons, thème, composants, textes, tests du socle.
3. **Galerie et connexion**.
4. **Tableau de bord**.
5. **Semaine**.
6. **Scan**.
7. **Alertes et barre d'onglets**.
8. **Vérification complète**, résumé écran par écran, fiche de session, commandes à lancer par le chef.

## 14. Risques et retour arrière

- **Base non fusionnée** : la branche part de `feat/mob-ab-c`, une PR en brouillon. Si C bouge, un rebase est nécessaire. Le retour arrière est la suppression de la branche.
- **Deux systèmes de style coexistent** : celui de C (NativeWind) et celui-ci (StyleSheet et jetons). C'est assumé et isolé dans `mobile/src/renouveau/` ; aucun fichier existant n'est modifié.
- **Téléphone** : Expo Go doit être en 58.0.6 pour cette base. Un même téléphone ne sert pas les branches 57 et 58 sans réinstaller le client.
- **Poids** : les composants s'ajoutent au paquet sans en retirer. Le poids est mesuré et écrit dans la PR.

## 15. Hors périmètre

Logique métier, appels d'API, architecture de données, configuration serveur, site web, backend, ouverture animée, préférence de mode écrite par l'utilisateur, activation de la droite à gauche, autres écrans de l'application, `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## 15 bis. Auto-critique du plan

- **« Ne rien reprendre » contre base C** : j'hérite des fournisseurs de C à la racine (`ThemeProvider`, `FournisseurUi`). Je ne les modifie pas et mes écrans n'en lisent pas les valeurs : le système de cette proposition est autonome. C'est la seule façon de tenir les deux demandes à la fois.
- **Poids** : les composants s'ajoutent au paquet sans rien retirer. Si le poids mesuré dépasse ce que la direction accepte, l'étape 8 dira quoi retirer — ce n'est pas décidé d'avance.
- **Comparaison** : sans galerie, la comparaison ancien/nouveau exigerait un serveur et une session. La galerie est donc un livrable, pas un confort.

## 16. Questions au chef

Toutes tranchées le 9 décembre 2026, en conversation, avec le visa du plan.

| N° | Question | Proposition | Coût si refusé | Bloque | Réponse du chef |
|---|---|---|---|---|---|
| 1 | Lecture de la consigne : « une nouvelle route, et garder uniquement les couleurs ». Est-ce bien **de nouvelles routes sous `/renouveau`** et **la palette de la charte conservée**, tout le reste redéfini ? | oui | — | tout le plan | **oui** |
| 2 | Nom de branche | `etude/mob-renouveau-ui` (convention du dépôt). `design/renouveau-ui-mobile` se renomme en une commande locale | — | non | **`etude/mob-renouveau-ui`** |
| 3 | Durées de mouvement | garder 120, 200 et 320 ms de la charte, pour rester dans RI-22 | d'autres durées exigent une exception à RI-22, à accorder | non | **garder celles de la charte** |
| 4 | Police | Inter, déjà installée | une autre police est une dépendance majeure et alourdit le paquet (EP-19) | non | **Inter** |
| 5 | Icônes | Lucide, déjà installée | un jeu d'icônes propre en SVG est un travail et un poids supplémentaires | non | **Lucide** |
| 6 | Textes | namespace `renouveau` séparé (français, anglais, arabe), sans toucher `i18n.js` | ajouter des clés dans `i18n.js` modifie un fichier existant | non | **namespace séparé** |
| 7 | Galerie de données fictives | oui | sans elle, pas de comparaison ni de captures hors serveur | étapes 3 à 7 | **oui** |
| 8 | Boutons rectangulaires à rayon 10, plutôt que les pilules de A et C | oui | — | la direction | **oui** |
| 9 | Identifiant de fonction | demander **MOB-13** au coordinateur | — | non | **à demander au coordinateur** |
| 10 | Qui valide ce plan ? | le chef | — | tout le code | **le chef, visa donné le 9 déc.** |

## 17. Ce que le visa change

- La direction « la fiche » (§ 3) est retenue : boutons rectangulaires, aucune ombre, aucun flou, rayons courts.
- Le code peut commencer. L'ordre des étapes du § 13 est suivi, écran par écran.
- Aucune des dix questions ne reste ouverte : les écarts éventuels seront signalés au fil des étapes, pas supposé.

## 18. Écarts constatés à l'étape 2 (socle)

Écrits après le visa, signalés et non supposés (§ 17).

| Écart | Ce que j'ai fait | Ce qui reste à décider |
|---|---|---|
| **L'application ne propose pas l'arabe.** `mobile/src/i18n.js` ne connaît que le français et l'anglais (`restaurerLangue` refuse toute autre langue), alors que ce plan annonce trois langues | le namespace `renouveau` fournit quand même les trois langues ; l'arabe reste inerte tant qu'aucun sélecteur ne l'offre | ajouter l'arabe à l'application est un choix de produit, hors de ce lot : à trancher par le chef |
| **Cinq fichiers de plus que la liste du § 5** : `Appui.jsx`, `attente.js`, et `textes.js` découpé en `textesFr.js`, `textesEn.js`, `textesAr.js` | `Appui` est la zone touchable commune aux boutons, aux fiches et aux onglets ; `attente.js` isole la règle du seuil d'une seconde (RI-35) ; le découpage des textes respecte la règle des 300 lignes | rien : tous sont dans `mobile/src/renouveau/` |
| **Pluriel « many » du français** : cette catégorie existe (les nombres à partir du million) et i18next la cherche | les clés `nbSeances_many` et `nonLues_many` sont ajoutées en français, sinon i18next renverrait la clé brute | rien |
| **Icônes Lucide et jest** : ce sont des modules ESM que jest ne transforme pas (`node_modules` est ignoré) ; aucun test existant ne les chargeait | le test du socle remplace chaque icône par un composant vide, et vérifie que chaque chemin existe dans le paquet installé | pour tester un jour le rendu des icônes, il faudrait une exception dans `jest.config.js`, fichier partagé : à demander |

**Vérifications de l'étape 2** : `npm test` vert (72 suites, 509 tests, dont les 24 du socle) ; `npx expo lint` sans erreur (3 avertissements déjà présents dans `src/i18n.js`, aucun dans `src/renouveau/`) ; `node scripts/verifier-neutre.mjs` vert.

## 19. Écarts constatés à l'étape 3 (galerie et connexion)

Écrits après le visa, signalés et non supposés (§ 17).

| Écart | Ce que j'ai fait | Ce qui reste à décider |
|---|---|---|
| **Trois fichiers de plus que la liste du § 5** : `Ecran.jsx`, `Seance.jsx`, `ChoixEcole.jsx` | `Ecran` est la coque commune (surface, zones sûres, marge latérale, défilement) ; `Seance` est le gabarit unique de séance, le même au tableau, à la semaine et à la galerie (RI-10) ; `ChoixEcole` isole le premier temps de la connexion, pour tenir la règle des 200 lignes d'un écran | rien : tous sont dans `mobile/src/renouveau/` |
| **Le hub annonce quatre écrans « à venir »** : tableau, semaine, scan, alertes | leurs routes n'existent pas encore (étapes 4 à 7) ; aucune entrée ne pointe vers une route absente, et l'étiquette « À venir » le dit | rien : chaque étape remplace son entrée par un lien |
| **`EnTete` a gagné un bouton de retour et perdu sa marge** | la marge latérale est celle de l'écran (`Ecran`), pour que l'en-tête et le contenu s'alignent ; le retour est un bouton de 48 dp avec un nom accessible, qui suit le sens de lecture | rien |
| **Deux chevrons prêts à rendre** (`ChevronAvant`, `ChevronArriere` dans `icones.js`) | la règle du compilateur React interdit de créer un composant pendant un rendu ; le sens de lecture est donc relu à chaque rendu, pas au chargement du module | rien |
| **Textes de l'adresse de l'école** | les messages d'erreur, la ligne du domaine et la phrase de confirmation viennent de `app.installation.*`, déjà écrits et validés, au lieu d'être recopiés ; `app.connexion.oublie` est lu de la même façon | rien : ces clés n'existent qu'en français et en anglais, comme l'arabe de l'application (§ 18) |
| **Deux textes morts retirés** : `connexion.ecoleErreur` et `connexion.ecoleTrouvee` | ils ne servaient plus : les erreurs viennent de `app.installation.erreurs.*` et le nom de l'école s'affiche seul | rien |
| **Données fictives en français** | les matières, les salles et les types de cours de `apercu.js` sont des données, pas des textes d'interface : elles ne passent pas par i18next, comme les données du serveur | si la galerie doit un jour être montrée en arabe, ces données devront être traduites |
| **Comparaison ancien/nouveau** | le hub n'a qu'un bouton « Ouvrir l'application existante » ; les liens écran par écran viendront quand les cinq écrans existeront | rien |

**Vérifications de l'étape 3** : `npm test` vert (73 suites, 513 tests, dont les 24 du socle et les 4 des routes) ; `npx expo lint` sans erreur (3 avertissements déjà présents dans `src/i18n.js`) ; `node scripts/verifier-neutre.mjs` vert.

## 20. Écarts constatés à l'étape 4 (tableau de bord)

Écrits après le visa, signalés et non supposés (§ 17).

| Écart | Ce que j'ai fait | Ce qui reste à décider |
|---|---|---|
| **Quatre fichiers de plus que la liste du § 5** : `useTableau.js`, `Journee.jsx`, `Vedette.jsx`, `Changements.jsx` | `useTableau` est le hook de données de l'écran (choix du chef : un hook propre plutôt que `useAccueil`, qui demande aussi les supports de cours) ; `Journee` est le contenu présentatif de la journée, partagé par l'écran et la galerie ; `Vedette` est la fiche large de la prochaine séance, version longue du gabarit unique (RI-10) ; `Changements` isole les trois alertes récentes | rien : tous sont dans `mobile/src/renouveau/` |
| **Le trait « maintenant » a deux poses** | `TraitMaintenant` accepte une `position` facultative : sans elle, il est posé dans le flux, entre la vedette et le reste du jour ; avec elle, il reste absolu, pour la semaine (étape 5) — **cette pose absolue a été retirée à l'étape 5, voir § 21** | rien |
| **La cloche ouvre les alertes existantes** (`/alertes`) et une séance ouvre le détail existant (`/seance/[id]`) | choix du chef : aucune route existante n'est modifiée ; l'étape 7 remplacera `/alertes` par `/renouveau/alertes` | rien |
| **Le nombre d'alertes de la cloche est un texte, et il est dans le nom accessible** | `Pastille` affiche le nombre (99+ au-delà) et le nom accessible dit « Alertes, 2 non lues » ; le test des routes résout désormais aussi les clés au pluriel avec un nombre | rien |
| **La galerie ne montre le tableau de bord que dans son état chargé** | les quatre états de la journée sont rendus par `renouveau-tableau.test.js` ; la galerie montre l'état chargé, et ses sections « Chargement » et « État vide » montrent déjà le squelette et le vide du socle | si la galerie doit montrer les quatre états de chaque écran, ajouter trois sections à l'étape 8 |
| **Un texte mort retiré** : `tableau.terminee` | il ne servait plus : la vedette dit « En cours » ou « Prochaine séance » | rien |
| **Les séances fictives portent des dates** | `apercu.js` donne maintenant `start` et `end` en `Date`, comme les séances du serveur, pour que la galerie montre le temps restant ; un test vérifie que la journée d'essai est celle que produit `decouperJournee` | rien |
| **`tableau.voirSemaine` est utilisé depuis l'étape 5** | l'état vide n'avait pas d'action tant que `/renouveau/semaine` n'existait pas ; depuis l'étape 5, il ouvre la semaine (décision du chef du 10 décembre, voir § 21) | rien |
| **Pas de « prochain jour de cours »** | choix du chef : le tableau de bord s'arrête à la journée du jour ; les séances du lendemain n'y apparaissent pas | rien |

**Vérifications de l'étape 4** : `npm test` vert (74 suites, 523 tests, dont les 9 du tableau de bord et les 5 des routes) ; `npx expo lint` sans erreur (3 avertissements déjà présents dans `src/i18n.js`) ; `node scripts/verifier-neutre.mjs` vert.

## 21. Écarts constatés à l'étape 5 (semaine)

Écrits après le visa, signalés et non supposés (§ 17).

| Écart | Ce que j'ai fait | Ce qui reste à décider |
|---|---|---|
| **Six fichiers de plus que la liste du § 5** : `agenda.js`, `useSemaine.js`, `Semaine.jsx`, `BandeJours.jsx`, `Evenement.jsx`, `Examen.jsx` | `agenda` est le calcul pur de la semaine (il s'appelle `agenda` et non `semaine` pour ne jamais être confondu avec le dossier `semaine/` de l'existant, dont l'import est banni) ; `useSemaine` est le hook de données de l'écran ; `Semaine` est le contenu présentatif partagé par l'écran et la galerie ; `BandeJours`, `Evenement` et `Examen` sont les trois pièces propres à cet écran | rien : tous sont dans `mobile/src/renouveau/` |
| **Le § 6.3 annonçait « sept jours » et une « feuille du bas » pour le détail** | remplacés par les décisions du chef du 10 décembre : **six jours** (lundi → samedi) et **détail existant** ; la bande est un repère sans appui. Le § 6.3 est réécrit en conséquence | rien |
| **Trois modules réutilisés sans être annoncés au § 2.2** : `etudes/calendrierAnnee.js`, `etudes/examens.js`, `evenement/ouvrir.js` | ils normalisent les événements et les examens bruts du serveur et donnent la route de l'écran Événement ; ils sont ajoutés au § 2.2 | rien |
| **La copie hors ligne est partagée avec la semaine existante** : même clé `semaine.AAAA-MM-JJ` | la proposition écrit la copie **brute**, au format du serveur, pour que la semaine existante et celle-ci la lisent toutes deux ; l'inverse aurait cassé l'existant | si les deux propositions doivent un jour être isolées, changer la clé : à décider |
| **Le trait « maintenant » est posé dans le flux, plus en absolu** | la semaine est une liste, pas une grille : le trait se place devant la première séance qui commence après maintenant, et à la fin du jour si toutes ont commencé. La pose absolue annoncée au § 20 est retirée | rien |
| **Aucun filtre de type d'événement** | comme la semaine existante : tous les événements sont montrés. Un type que cette proposition ne nomme pas (réunion, formation) est montré comme « autre » | si le chef veut des filtres, c'est une étape de plus |
| **Les effets « Arrivée » et « Période » du § 4.6 ne sont pas écrits** | l'appui (`Appui`) est le seul effet en service ; l'arrivée des fiches et le glissement entre semaines restent à faire | à écrire à l'étape 8, ou à retirer du plan |
| **Libellés courts sur les deux boutons de navigation** | « Précédente » et « Suivante » déborderaient à 320 px : le libellé visible est court, le nom accessible est complet | rien |
| **Cinq icônes ajoutées** : `calendar-heart`, `flag`, `moon`, `tree-palm`, `briefcase` | une par type d'événement (vacances, jour férié, ramadan, stage, autre) ; chacune existe dans le paquet Lucide installé, le test du socle le vérifie | rien |
| **Un appui sur un examen ne fait rien** | choix du chef : l'application existante n'a pas d'écran d'examen ; la ligne porte un nom accessible complet | rien |
| **La galerie ne montre la semaine que dans son état chargé** | comme le tableau de bord (§ 20) : les quatre états sont rendus par `renouveau-semaine.test.js` | si la galerie doit montrer les quatre états de chaque écran, ajouter trois sections à l'étape 8 |
| **L'état vide du tableau de bord mène à la semaine** | décision du chef du 10 décembre (question 16) : `tableau.voirSemaine` n'est plus un texte mort. `Journee` reçoit l'action en propriété (`surVoirSemaine`), l'écran la donne et ouvre `/renouveau/semaine` ; la galerie ne la montre pas, elle n'a pas d'écran à ouvrir | rien |
| **Le `Pressable` exporté par `react-native` ne se retrouve pas par son type dans les tests** | c'est un composant enveloppé (`React.memo`) que `react-test-renderer` n'expose pas comme type de nœud : `findAllByType(Pressable)` renvoie zéro. Le test de la semaine compte donc le composant `Appui` du renouveau, seul à créer une zone touchable, et tout nœud portant `onPress` pour la bande | si un autre test doit compter des zones touchables, il faut le faire de la même façon |

**Vérifications de l'étape 5** : `npm test` vert (75 suites, 539 tests, dont les 16 de la semaine) ; `npx expo lint` sans erreur (3 avertissements déjà présents dans `src/i18n.js`) ; `node scripts/verifier-neutre.mjs` vert.

## 22. Écarts constatés à l'étape 6 (scan)

Écrits après le visa, signalés et non supposés (§ 17).

| Écart | Ce que j'ai fait | Ce qui reste à décider |
|---|---|---|
| **Six fichiers de plus que la liste du § 5** : `Viseur.jsx`, `DemandePermission.jsx`, `ResultatScan.jsx`, `useScan.js`, `Scan.jsx`, `ApercuScan.jsx` | `Viseur` est le cadre de lecture ; `DemandePermission` et `ResultatScan` sont les deux fiches d'état ; `useScan` est l'aiguillage du code lu ; `Scan` est le contenu présentatif partagé par l'écran et la galerie ; `ApercuScan` est la section « Scan » de la galerie, isolée pour tenir la règle des 200 lignes d'un écran | rien : tous sont dans `mobile/src/renouveau/` |
| **Le § 6.4 ne parlait que de l'appel** | réécrit selon les décisions du chef du 10 décembre : tout l'aiguillage de l'existant (appel, quiz du Studio, partie ClassQuiz, session de jeu), message hors ligne distinct, galerie « viseur et états » | rien |
| **Dix modules réutilisés sans être annoncés au § 2.2** : `jeux/session.js`, `quiz/scan.js`, `quiz/studio.js`, `quiz/direct.js`, `quiz/ouvrir.js`, `quiz/classQuiz.js`, `espaces/ouvrir.js`, `telephone/etat.js`, `shared/classQuiz.js`, `shared/fonctions.js` | ils reconnaissent le code lu et ouvrent ce qu'il faut ; aucun n'est modifié, aucun n'est réécrit. Ils sont ajoutés au § 2.2 | rien |
| **L'écran impose le thème sombre** (`ThemeImpose`, ajouté à `Theme.jsx`) | ce n'est pas un choix de goût : sur le fond sombre de la charte, le thème clair échoue au contraste (mesuré : 2,94:1 pour le bouton principal, 2,57:1 pour l'état annulé), le thème sombre passe partout (10,23:1, 15,40:1, 4,98:1, lampes de 5,47 à 8,32:1). Un test vérifie ces paires | rien |
| **La galerie ne rend pas la caméra** | repli assumé, faute d'émulateur : le viseur et les états en données fictives ; la caméra réelle n'apparaît que sur un téléphone | à refaire sur un téléphone avec Expo Go 58.0.6 |
| **La caméra est posée en absolu** avec `StyleSheet.absoluteFill` | c'est la seule façon de poser le viseur et la consigne sur l'image. Aucune propriété physique n'est écrite dans le code : la constante de React Native les fournit. `absoluteFillObject`, qu'annonçait le plan, n'existe plus en React Native 0.88 et un test existant l'interdit dans tout `src` : la caméra aurait été posée sans taille | rien |
| **Les treize clés `scan.*` existaient déjà**, écrites à l'étape 2 | aucune clé nouvelle, hormis `apercu.sections.scan`. `scan.consigne`, `scan.permission` et le résumé de l'entrée du hub sont reformulés pour annoncer l'appel, le quiz ou le jeu : la permission ne sert plus qu'à l'appel, elle dirait faux | rien |
| **Trois textes de cas rares n'existent qu'en français et en anglais** : `app.jeux.quizFerme`, `app.sessionJeu.erreur`, `app.appel.changeTelephone` | décision du chef : les clés du renouveau pour l'appel, la permission et le cadre, ces trois clés de l'existant pour les cas rares ; l'arabe de l'application est inerte de toute façon (§ 18) | rien |
| **La galerie montre aussi la permission à demander** | en plus des six états demandés par le chef : c'est l'état du premier lancement, le plus fréquent | rien |
| **Le « Fermer » est une croix à droite du titre, pas un chevron de retour** | le scan se ferme, il ne remonte pas dans un historique ; la croix a un nom accessible et 48 dp de cible | rien |
| **`useScan` ne lit pas `expo-camera`** | la caméra et la permission restent dans la route ; le hook ne fait que l'aiguillage et le résultat, ce qui le rend testable sans caméra | rien |
| **Un verrou de plus que l'existant** : le résultat affiché est aussi gardé en référence | l'existant ne bloque une nouvelle lecture qu'avec l'état du rendu, qui peut être en retard d'un rendu ; ici le verrou est en référence, et le résultat remis à zéro par « Scanner un autre code » | rien |
| **Le message d'un échec réseau est distinct** | décision du chef : icône « sans réseau » et texte `scan.horsLigne`, jamais le message d'un refus ; un test vérifie qu'un code `RESEAU` ne produit pas le texte du refus | rien |
| **Les deux couleurs de la barre du navigateur intégré viennent du renouveau** | `ouvrirSurLeWeb` et `ouvrirPartie` attendent `couleurs.cadre` et `couleurs.surCadre`, que le thème de l'existant définit et que la charte n'a pas ; le scan les tire de ses propres jetons (fond sombre et blanc, 17,46:1), pour que la barre reste sombre comme l'écran qu'elle recouvre | rien |
| **Le résultat n'est pas posé sur une fiche** | le § 5 le nommait « fiche de résultat » : il est posé à même le fond sombre de l'écran, comme le viseur. Les couleurs d'état sont vérifiées sur ce fond (8,32:1 et 5,72:1), elles ne le sont pas sur la surface de fiche | si le chef veut une carte, mesurer d'abord les lampes sur `surface-sombre` |

**Vérifications de l'étape 6** : `npm test` vert (76 suites, 562 tests, dont les 23 du scan) ; `npx expo lint` sans erreur (3 avertissements déjà présents dans `src/i18n.js`) ; `node scripts/verifier-neutre.mjs` vert.
