# EDT-09 · Avenant 2 : les quatre temps et le studio, d'après les vidéos du chef

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09, avec [IAG-02](../ia/iag-02-assistant-planification.md), MOT-13c, la [génération vue de l'utilisateur](generation-vue-utilisateur.md) ; touche ADM (classeur) et les disponibilités (Recueillir) ; bloc C |
| Branche | `etude/edt-09-avenant-videos` (depuis `origin/main`, `9af441bb`) |
| Rédigé par | coordinateur de VS Code, le 2026-12-25 |
| Taille | XL au total, découpée en lots de taille M au plus (§ 12) |
| Plans qu'il modifie | [avenant 1](edt-09-avenant-nos.md) (§ 3, § 4.4, § 4.5, § 4.6, § 9), [EDT-09](edt-09-studio-planification.md) (§ 4, § 9), [IAG-02](../ia/iag-02-assistant-planification.md) (panneau), [génération](generation-vue-utilisateur.md) (G1, G2) |
| **Validé** | **visé par le chef le 25 déc. 2026 à 11 h 51**, questions 1 à 7 du § 14 comme proposé ; migrations réservées : 0130 (verrou), 0131 (notes), 0132 (report avec groupe), 0133 (campagne) |

**Règle du dépôt public.** Comme l'avenant 1, ce document décrit le produit étudié **avec nos mots** : organisation, parcours, comportements. Il ne contient ni image, ni vidéo, ni phrase de ce produit. Les vidéos et leur relevé détaillé restent **hors du dépôt** (`travaux-planner\etudes-hors-depot\nos-studio\videos-2026-12-25\`). Les exemples sont fictifs et propres à Planner.

## 0. En bref

Le 25 décembre, le chef a fourni 13 courtes vidéos de l'outil de planification qui inspire le studio, et a demandé : « conçois la même chose ». L'avenant 1 (visé le 21 déc.) avait été écrit **sans les images** et listait neuf points « à confirmer sur les captures » : les vidéos les tranchent presque tous (§ 1). Elles montrent aussi que les trois premiers temps sont des écrans complets, et non de simples renvois.

Ce qui change, en une liste :

1. **Les quatre temps sont conçus en entier** : Recueillir, Construire, Résultats, Studio. Le code suit l'ordre **studio d'abord**, puis Résultats et accueil, puis le classeur, puis le recueil. Chaque temps marche seul (EP-20).
2. **Un en-tête commun** aux quatre temps : Maison et sélecteur du temps à gauche ; Assistant, **Changements (n)**, Notes (n), Exporter, Rechercher et Compte à droite.
3. **« Appliquer » quitte le bandeau.** Il va dans une **barre flottante en bas**, qui n'apparaît que lorsqu'un changement attend. Le volet de droite ne sert plus qu'à l'assistant.
4. **Le studio s'ouvre sur une phrase-indicateur**, et non plus sur une rangée de quatre indicateurs : « 408 séances placées sur 420 (97,1 %) · 12 sans place ».
5. **Les onglets du studio** deviennent Problèmes (n) · Modifier · Tableau · Règles et ajouts. « Modifier » remplace « Séance » : on y part d'une **fiche** (groupe, enseignement, séance, enseignant, salle).
6. **Pendant le glisser, tout le tableau dit où la séance peut aller.** Chaque case porte une teinte, une icône et un mot. Après la dépose, un panneau dit ce que le déplacement a touché.
7. **Les règles s'écrivent en phrases**, même sans IA. Une lecture locale, en code, reconnaît les phrases des six modèles de MOT-13c et dit ce qu'elle a compris pendant la frappe.
8. **Recueillir devient une campagne de disponibilités des enseignants** : formulaire, aperçu, date limite, rappels, réponses modifiables selon un réglage, campagne d'essai. Migration.
9. **Construire devient un classeur, tableur complet** : une feuille par type de données, édition en place, ajout et suppression de lignes, collage pour importer, et « Prêt à générer ? » en dernière feuille.
10. **Le panneau de l'assistant** prend la moitié de l'écran, propose trois questions propres à la page et accepte des pièces jointes. **Pas de micro.**

## 1. Sources et points tranchés

| Source | Ce qu'elle donne |
|---|---|
| 13 vidéos du chef (25 déc.), de 1 à 12 s, une par écran ou par geste | la mise en page, les états, les gestes ; relevé hors du dépôt, avec 6 images par vidéo |
| Avenant 1 et relevé du 20 déc. | le parcours, les comportements lus dans les pages publiques et la transcription |

Les neuf points « à confirmer » de l'avenant 1 (§ 11) :

| N° | Point | Ce que montrent les vidéos | Effet sur Planner |
|---|---|---|---|
| 1 | Orientation du tableau | une ligne par ressource, une colonne par créneau ; en-têtes de ligne et de colonne avec leur compte | confirme N2 |
| 2 | Pendant le glisser | **toutes les cases** prennent une teinte (libre ou impossible) avant la dépose, et un mot s'affiche sous le pointeur | confirme le verdict d'E2, étendu à tout le tableau (§ 8.3) |
| 3 | Annuler, refaire | « annuler ce déplacement » dans le panneau qui suit la dépose, et une flèche d'annulation dans la barre du bas | § 3.2 et § 8.3 |
| 4 | Changements | un bouton d'en-tête avec son compte, et une barre flottante en bas | § 3.2 |
| 5 | Disposition du studio | onglets en pastilles sous le titre ; l'assistant à droite, sur la moitié de la largeur | § 8, § 9 |
| 6 | En-tête global | § 3.1 | § 3.1 |
| 7 | Accueil à la reprise | un bandeau d'état global avec « Reprendre » | § 4 |
| 8 | Téléphone, thème sombre | non montrés | inchangé : vision, § 3.14 |
| 9 | Captures du chef | ces vidéos | ce plan |

## 2. Réponses du chef (25 déc., vers 11 h 20, outil de questions)

| N° | Question | Réponse |
|---|---|---|
| V1 | Que concevoir « pareil » ? | **les quatre temps, studio d'abord** ; ordre de code : studio, Résultats et accueil, classeur, recueil ; chaque temps marche seul |
| V2 | Que recueille-t-on ? | **les disponibilités des enseignants**, vacataires compris : une campagne dans Planner, sans lien anonyme (chacun répond depuis son compte) |
| V3 | Indicateurs du studio | **une phrase**, comme la vidéo ; conflits et charges dans le compte de Problèmes, changements non publiés dans le bouton Changements ; les quatre en grand dans les Résultats |
| V4 | Changements et « Appliquer » | **comme la vidéo** : bouton d'en-tête et barre flottante en bas ; le volet de droite est réservé à l'assistant |
| V5 | Onglets du studio | **par fiche** : onglet « Modifier », avec cinq listes (Groupes, Enseignements, Séances, Enseignants, Salles) ; l'onglet « Séance » disparaît |
| V6 | Règles en phrases | **le champ est toujours là**, avec une lecture locale sans IA pour les six modèles ; « Construire avec un modèle » sans IA ; « Envoyer à l'assistant » avec l'IA ; exemples par catégorie, écrits avec les noms de l'école |
| V7 | Micro de l'assistant | **pas de micro pour l'instant** ; les pièces jointes restent |
| V8 | Le classeur | **tableur complet** : toutes les colonnes en place, ajout et suppression de lignes, import par collage |
| V9 | Modifier une réponse à la campagne | **les trois réglages**, « oui, jusqu'à la date limite » par défaut ; après la date, une demande à approuver |
| V10 | Campagne d'essai | **oui** : aucun envoi, effacée au bout de 7 jours |

## 3. Le cadre commun aux quatre temps

### 3.1 En-tête de la planification

Une barre fine, fixe, en tête de chaque page des quatre temps. Il s'agit d'une région nommée, et non d'un `banner`, puisque le gabarit de Planner en a déjà un.

| Place | Élément | Comportement |
|---|---|---|
| gauche | **Maison** (icône et nom accessible « Accueil de la planification ») | ramène à l'accueil (§ 4) |
| gauche | **sélecteur du temps** : « Studio ⌄ » | menu des quatre temps, avec l'état de chacun ; c'est le fil d'Ariane de l'avenant 1, en plus compact |
| droite | **Assistant** | ouvre ou ferme le panneau (§ 9) ; bouton à bascule (`aria-pressed`), plein quand le panneau est ouvert ; état « non activé » sans IA |
| droite | **Changements (n)** | ouvre la liste des changements (§ 3.2) ; le compte n'apparaît que s'il est supérieur à zéro |
| droite | **Notes (n)** | les notes ouvertes (avenant 1, § 4.7) |
| droite | **Exporter** | PDF et CSV de la vue en cours (EDT-04) |
| droite | **Rechercher** (Ctrl+K) | palette : séances, groupes, enseignants, salles, commandes |
| droite | **Compte** | menu existant |

Sous l'en-tête, chaque page a son **titre** (grand, gras) et **une ligne d'état** en gris, avec un lien d'action quand il y a lieu.

### 3.2 Les changements : bouton et barre flottante (V4)

- **Barre flottante**, centrée en bas de la page, au-dessus du contenu. Elle n'existe que si au moins un changement attend : « **4 changements ⌄** » (le chevron déplie la liste), **Annuler** (le dernier changement), **Tout vider** (avec annulation possible pendant 10 s), et **« Appliquer les changements »**, **seule action pleine** du studio (RI-01).
- **Liste des changements** : elle s'ouvre par le chevron de la barre ou par le bouton d'en-tête, dans un tiroir posé au-dessus de la barre. Une carte par changement, comme le prévoyaient l'avenant 1 (§ 4.5.6) et IAG-02 : avant, après, origine, effet, marque « À vérifier » ; Garder, Ajuster ou Annuler, par carte ou par groupe.
- **Refaire** : Ctrl+Maj+Z, et dans la liste. Il n'a pas sa place dans la barre, qui reste courte.
- **Code** : la barre de suivi d'E3 (`BarreSuivi.jsx`) **devient** cette barre. Le volet du lot (`VoletLot.jsx`) devient le tiroir. Rien n'est jeté : seule leur place change.
- **Clavier** : F6 atteint la barre ; Échap ferme le tiroir et rend le focus au bouton qui l'a ouvert.

### 3.3 Les fenêtres

Les configurations guidées (nouvelle campagne, nouvelle règle, fiche d'une entité) s'ouvrent dans une **grande fenêtre centrée**, sur fond grisé. Son en-tête porte le titre, une ligne « **Maintenant** : <état> » (« Maintenant : 3 enseignants n'ont pas répondu »), une icône « note » et la croix. Le focus y reste enfermé ; Échap ferme ; le focus revient à l'appelant.

## 4. Accueil

- **Bandeau d'état** : « <École> · <période> » en gras ; dessous, « **97,1 %** des séances placées · 12 sans place » (le chiffre en vert si aucun conflit, en ocre sinon, toujours avec son mot) ; à droite, **« Reprendre »** (plein), qui rouvre le dernier temps et la dernière vue (avenant 1, § 3.2), et une croix pour masquer le bandeau jusqu'au lendemain.
- **Quatre colonnes pleine hauteur**, séparées par un filet : grande icône au trait (couleur de la charte), titre, **état chiffré** (« 3 enseignants sans réponse », « Prêt à générer », « 12 séances sans place », « 4 changements non publiés »). L'avenant 1 gardait déjà l'état chiffré, et il passe avant le simple sous-titre de la vidéo. « Recueillir » porte en plus la mention **Facultatif** : une école peut saisir ses disponibilités autrement.
- **Aperçu au survol et au focus** : l'icône laisse place à un **aperçu animé** de l'écran (un formulaire, un extrait du classeur, une mosaïque de séances placées, deux colonnes de cartes). Le dessin est en CSS et en SVG, sans image ni vidéo. Avec `prefers-reduced-motion`, l'aperçu est immobile. L'aperçu est décoratif (`aria-hidden`) : la colonne est un lien dont le nom dit le temps et son état.
- **Sous les colonnes** : les notes ouvertes (avenant 1, § 4.7).

## 5. Recueillir : la campagne de disponibilités (V2, V9, V10)

### 5.1 Ce que voit le planificateur

| Zone | Contenu |
|---|---|
| Titre et action | « Recueillir » ; **« + Nouvelle campagne »** |
| Bascule | **Par enseignant** / **Par créneau** |
| Ligne d'état | « 28 enseignants sur 32 ont déclaré · 412 créneaux » |
| Barre | recherche « Nom de l'enseignant » ; filtre « Tous les statuts ⌄ » (permanents, vacataires) |
| Liste par enseignant | « M. Diallo · vacataire » ; dessous, un résumé (« lundi matin, mardi, jeudi après-midi et 2 autres ») ; à droite, « 9 créneaux » |
| Liste par créneau | une ligne par créneau de la semaine type : nombre d'enseignants disponibles, et ceux qui manquent pour les enseignements qui en ont besoin |

### 5.2 Nouvelle campagne (fenêtre à quatre étapes)

1. **Qui et quand** : un nom (« Disponibilités · semestre 2 ») ; les enseignants, en pastilles (tous, permanents, vacataires, par département) ; la **date limite** ; une ligne d'information quand des données manquent (« 4 vacataires n'ont aucun enseignement cette période : ils recevront quand même la campagne. Retirer ? »).
2. **Créneaux** : la semaine type de l'école, et la période couverte (dates).
3. **Choix** : ce qu'on demande (disponible / indisponible / préféré), un motif facultatif (« Pas de nom d'étudiant »), un plafond d'heures souhaité facultatif ; **« Les enseignants peuvent-ils modifier leur réponse ? »** : *oui, jusqu'à la date limite* (par défaut) · *une seule réponse* · *ils demandent, vous approuvez*.
4. **Aperçu** : « Ce que verra l'enseignant », avec une bascule Ordinateur / Téléphone, puis « Créer la campagne ».

**Campagne d'essai (V10)** : une case « Campagne d'essai », sous l'étape 1. Personne ne la reçoit, elle se ferme seule et **s'efface au bout de 7 jours**, et un bandeau le dit sur chaque page de la campagne. Le planificateur y répond lui-même, comme un enseignant le ferait.

### 5.3 La page d'une campagne

« 12 enseignants sur 32 ont répondu », avec une barre de progression ; un bandeau « Prochaine étape : lancer la campagne » et le bouton **« Lancer »** ; des filtres **Sans réponse (20)** et **À revoir** (réponses hors des créneaux d'un enseignement, ou demandes de modification) ; **« Relancer les 20 »** ; « Modifier la campagne ». Au lancement, une fenêtre « La campagne est lancée » rappelle que chaque enseignant est prévenu dans Planner et par courriel, et dit **quand partent les rappels** (proposition : à J−3 et le matin de J, § 14).

### 5.4 Ce que voit l'enseignant

Une notification, puis un écran « Mes disponibilités · <campagne> » : la semaine type, un toucher par créneau pour passer de disponible à indisponible, puis à préféré, et un motif facultatif. Il voit la date limite, et un bouton « Envoyer » ou « Mettre à jour » selon le réglage. Après la date, ou si le réglage est *une seule réponse*, l'écran est en lecture et propose « Demander une modification ». Sur le web d'abord ; l'application mobile lit le même service (lot de l'équipe mobile, après celui du web).

### 5.5 Données (migration)

| Table | Colonnes |
|---|---|
| `CampagnesDisponibilites` (nouvelle) | `id`, `nom`, `date_debut_periode`, `date_fin_periode`, `date_limite`, `mode_reponse` (`modifiable`, `unique`, `sur_demande`), `essai` (booléen), `cible` (JSON : statuts, départements, ou liste d'identifiants), `etat` (`brouillon`, `lancee`, `close`), `id_auteur`, horodatages |
| `ReponsesCampagne` (nouvelle) | `id`, `id_campagne`, `id_user_enseignant`, `etat` (`sans_reponse`, `envoyee`, `demande_modification`), `envoyee_le`, `demande_motif` ; une ligne par enseignant visé |
| `Disponibilite` (existante) | **une colonne `id_campagne`**, nullable (les déclarations d'aujourd'hui restent valables) |

C'est une migration additive : rien n'est retiré. Une campagne d'essai écrit ses réponses dans les mêmes tables, sous `essai = true`. Une tâche du serveur l'efface au bout de 7 jours, et le générateur ne lit jamais une disponibilité d'essai. **Droits** : créer, lancer et relancer : `planning.ecrire`, au rôle 9 ou au gestionnaire des enseignants ; répondre : l'enseignant, pour lui-même seulement ; lire les réponses : les mêmes rôles de gestion. **Avant code** : l'équipe 6 relit les routes des disponibilités, que ce lot étend (relevé du 25 déc. dans `boites\securite\`).

## 6. Construire : le classeur (V8)

### 6.1 Organisation

- **Titre** « Construire » ; à droite, des actions en texte : « Préparer l'année suivante » (passage d'année, ADM-06, hors du pilote : absent tant que la fonction n'existe pas) et « Exporter le classeur ». **Pas de « Vider le classeur »** : vider détruirait l'école d'un clic.
- **Ligne de réglages**, en liens : « Semestres · 12 créneaux par jour · L1 à M2 » · « Réglages de l'école » · « Calendrier et jours fériés ».
- **À gauche, les feuilles**, chacune avec une coche (prête) ou un point (à compléter) et son compte : **Groupes · Enseignements · Enseignants · Salles · Disponibilités · Créneaux** ; en dernier, **« Prêt à générer ? »**, avec une pastille (le nombre de points bloquants, ou une coche). C'est G1, devenu la dernière feuille.
- **Au-dessus du tableau** : Annuler et Refaire ; **« Chercher dans toutes les feuilles »** ; « Colonnes » (montrer, cacher, ordonner, retenu par personne) ; un filtre de portée (campus, filière, niveau) ; « + Ajouter une ligne » ; « Coller pour importer » ; « … ».
- **Sous-feuilles** quand la donnée en a : Groupes › Promotions · TD · TP ; Enseignements › Volumes · Enseignants affectés.

### 6.2 Le tableau

- Lignes numérotées, case à cocher, colonnes obligatoires marquées d'un astérisque et d'un texte d'aide, colonne « Historique » qui ouvre la trace des modifications de la ligne.
- **Édition en place** dans toutes les colonnes (V8). On écrit dans la cellule ; Entrée valide, Échap renonce, Tab passe à la cellule suivante. La valeur est **vérifiée par le serveur** à la sortie de la cellule ; un refus reste dans la cellule, avec la raison écrite sous elle (« La capacité doit être un nombre de 1 à 500 »).
- **Annuler et Refaire** portent sur les modifications de la session, cellule par cellule, et une ligne supprimée se reprend.
- **Ajouter une ligne** : une ligne vide en tête du tableau, enregistrée dès que les colonnes obligatoires sont remplies.
- **Supprimer** : sélection, puis « Supprimer ». Une fenêtre dit **ce que la suppression touche** (« La salle B12 porte 14 séances, dont 6 publiées »). La suppression est **refusée** quand le service existant la refuse (séances publiées, historique) ; la fenêtre propose alors l'alternative (« Retirer la salle des prochaines générations »). Une suppression acceptée peut être annulée pendant la session.
- **Coller pour importer** : un collage de plusieurs lignes (depuis un tableur) **passe par l'import d'ADM-03**. Planner montre ce qu'il a lu (« 14 salles nouvelles, 3 modifiées, 1 ligne illisible ») **avant que rien n'entre**, puis on confirme. Il n'y a pas de second chemin d'import.
- **Droits** : chaque feuille suit les droits de l'écran existant de la même donnée (groupes et enseignements au rôle 4, salles au gestionnaire des ressources, etc.). Le serveur relit le droit à chaque écriture. Une colonne non modifiable pour le compte connecté est en lecture, avec la raison au focus.

### 6.3 Ce qui n'est pas repris de la vidéo

Les rotations de spécialités et les équipes d'élèves, propres au primaire et au collège. Dédoubler un groupe reste un ajout du studio (avenant 1, § 4.6), et la répartition des étudiants reste dans l'écran des groupes (N14).

### 6.4 Code

Le serveur n'ajoute **pas de nouveau modèle** : le classeur appelle les services de chaque donnée. Il ajoute une route de lecture par feuille, paginée et filtrée, et une route d'écriture par cellule. Celle-ci délègue au service de la donnée et rend la valeur enregistrée ou le refus. Les droits se déclarent dans `routes.declarees`, que relit l'équipe 6. **Aucune migration**, si la colonne « Historique » lit le journal existant. Si le journal ne couvre pas une donnée, c'est une question au chef (§ 14).

## 7. Résultats

- **Titre** « Résultats » ; à droite, « Générer à nouveau » ; ligne d'état : « <École> · Semestre 2 · généré le 10 janv. à 19 h 30 · ✓ Vérifié ». « Vérifié » signifie que l'évaluateur unique ne trouve aucun conflit bloquant.
- **Onglets soulignés** : **Résumé** · **Emplois du temps** (par groupe, enseignant ou salle, en lecture) · **Calendrier** (le mois).
- **Résumé** : une grille de 2 × 2 grands chiffres. Ce sont les quatre indicateurs de N3 : séances placées sur le volume, conflits, enseignants dans leur charge, changements non publiés. Chacun porte une phrase d'explication et un lien (« Ouvrir les 12 séances »).
- **« Ce qui vous attend »** : les causes groupées de G2, une ligne par cause, avec son compte, une phrase (« Les TD de L2 Info ne tiennent que le mardi matin, où les salles de 40 places sont prises ») et **« Voir pourquoi »**.

## 8. Le studio

### 8.1 En tête

Le titre « Studio », puis **la phrase-indicateur (V3)** : « **408** séances placées sur **420** (97,1 %) », et à sa suite un lien « **12 séances sans place** » qui ouvre Problèmes, filtré. Elle est recalculée à chaque pas du geste par l'évaluateur unique, et annoncée en `role="status"` quand elle change. Le composant `RangeeIndicateurs` devient cette phrase. Ses calculs (`indicateurs.js`) restent, et nourrissent aussi les comptes de Problèmes et de Changements.

Viennent ensuite les **onglets en pastilles**, sur le modèle d'onglets ARIA : **Problèmes (n)** · **Modifier** · **Tableau** · **Règles et ajouts**. Le studio s'ouvre sur **Tableau** (N2, inchangé), sauf quand Problèmes compte un conflit bloquant ; il s'ouvre alors sur Problèmes (§ 14).

### 8.2 Problèmes (n)

Comme l'avenant 1 (§ 4.5.3), mis en page comme la vidéo :

- un champ « Chercher dans les problèmes » ;
- **des sections**, chacune avec son compte à droite, par exemple « Séances sans place · 2 problèmes · 12 séances » ; « Salles trop petites · 1 problème · 3 groupes » ; « Enseignants au-dessus de leur charge · 1 · 1 enseignant » ; « Enseignements sans enseignant » ; « Disponibilités manquantes » ;
- une ligne par problème : un titre en gras (« La salle B12 est pleine le mardi »), dessous une phrase grise (« 3 TD ne trouvent pas de place · 2 groupes »), à droite **un lien d'action** (« Ouvrir les groupes ») et « Détails › », qui déplie le détail par sous-groupe et les corrections.

Le calcul reste celui du serveur, sans IA (« À signaler » d'IAG-02, q. 40).

### 8.3 Tableau

L'avenant 1 (§ 4.5.1) tient, avec ces ajouts :

- **Barre** : « Chercher une séance » ; **« Période · Toutes ⌄ »** ; **« Regrouper par »** en pastilles : **Enseignants · Salles · Enseignements · Départements · Groupes** (Salles par défaut) ; à droite, **zoom** (75 %, 100 %, 125 %) et **plein écran** (l'en-tête reste ; Échap sort).
- **En-têtes** : chaque colonne de créneau dit le nombre de séances (« 8 h 30 · 38 ») ; chaque ligne dit le nombre de séances de la ressource (« B12 · 40 places · 6 »).
- **Carte** : le module (sur deux lignes au plus, puis tronqué, avec le nom complet au focus), l'enseignant ou la salle selon le regroupement, et l'effectif sur la capacité (« 28/40 »). Au survol et au focus : **épingler** (le verrou d'E5, avec le nom accessible « Verrouiller ») et **ouvrir** (la fiche, § 8.4).
- **Pendant le glisser** (et pendant le choix au clavier) : **toutes les cases visibles** prennent leur verdict d'un coup. Le vert clair et la coche disent « Libre » ; l'ocre et le point d'exclamation, « Possible, mais… » ; le rouge clair et la croix, « Impossible ». Sous le pointeur, une **pastille** répète le mot (« Libre ✓ »). Ce n'est jamais la couleur seule : l'icône et le mot sont toujours là (RI-20). La carte d'origine reste en place, bordée. Le calcul est celui d'E2, sur toute la vue (seuil de 400 ms, RI-51 ; s'il est dépassé, les cases se remplissent par rangées, à partir de la ligne du pointeur).
- **Après la dépose** : un **panneau en bas à gauche**, au-dessus de la barre des changements. Il porte le titre « TD Réseaux déplacé en B14 », dessous « M. Diallo · mardi 10 h 30 », puis une phrase : « Aucun conflit. Aucun groupe ne perd de séance. » Un repli « Ce que ce déplacement touche » liste les séances réajustées, et trois boutons suivent : **Ouvrir la séance** · **Annuler ce déplacement** · **Demander à l'assistant** (absent sans IA). Le panneau se ferme par la croix ou au geste suivant ; il ne se ferme pas tout seul (WCAG 2.2.1). Sa phrase est aussi annoncée en `role="status"`.

### 8.4 Modifier (V5)

- **Sous-onglets** : **Groupes · Enseignements · Séances · Enseignants · Salles**.
- **Barre** : recherche ; filtres en pastilles **Tous** · **Incomplets (n)** · **Complets** ; une portée (« Toutes les filières ⌄ ») ; le compte (« 64 groupes ») ; « + Ajouter » (les ajouts, § 8.5).
- **Liste groupée** (pour les groupes : par filière et par niveau, « L2 Info · 6 »), en **trois colonnes** sur grand écran et en une colonne sous 700 px. À côté d'un nom incomplet, en ocre et avec un mot : « il manque 3 h ».
- **Fiche** (grande fenêtre, § 3.3). Celle d'un groupe porte le nom et « L2 Info · il manque 3 h sur 96 », puis « Demander à l'assistant » en tête. Elle liste **ses enseignements**, une ligne chacun : « Réseaux · TD · mardi 10 h 30 · M. Diallo · B14 · 12 h sur 12 », avec « Changer › ». La ligne en défaut dit pourquoi : « Bases de données · TP · 3 h sans place : en conflit avec le CM de Systèmes le jeudi ».
- **La ligne en défaut se déplie** : « › Pourquoi aucune place ? », puis **les options**, dont l'une est marquée **Recommandé**, avec sa raison. Par exemple : « Mardi 14 h en C03 · même jour que les autres TP, aucune autre séance ne bouge ». Suivent « Choisir un autre créneau ⌄ » (dont la liste dit aussi ce qui est plein : « Tout est pris. Vous pouvez placer au-delà de la capacité : Possible, mais… »), puis « Choisir l'enseignant ⌄ ». Le classement est celui de l'avenant 1, § 4.5.4 (`comparer.js` d'IAG-02, sans IA).
- Après le choix, l'option entre dans les **changements** (§ 3.2), et la fiche dit « complet », en vert et avec ce mot. Plus bas, deux replis : « Volume · 96 h sur 96 » et « Semaine ».
- Les fiches d'un enseignant (sa charge, ses séances, ses disponibilités), d'une salle, d'un enseignement et d'une séance suivent le même modèle. La fiche d'une séance reprend le contenu de l'ancien onglet « Séance » de l'avenant 1.

### 8.5 Règles et ajouts (V6)

- **Phrase d'aide** : « Une règle s'enregistre aussitôt. Les séances qu'elle déplace attendent « Appliquer les changements ». »
- **Un grand champ** : « Écrivez une règle ou un ajout : « M. Diallo n'enseigne pas le mardi matin », « une séance de TD de plus pour L2 Info »… ».
- **Lecture locale, en code, pendant la frappe** : une ligne « **Planner lit :** M. Diallo indisponible le mardi de 8 h 30 à 12 h 30, du 12 janv. au 30 juin. » La phrase est reconnue par des motifs, sans IA, pour les **six modèles de MOT-13c** et les **trois ajouts** de l'avenant 1. Les noms sont résolus sur le référentiel de l'école ; s'il y a doute, « Planner lit : 2 enseignants s'appellent Diallo : lequel ? ». Quand la phrase n'est pas reconnue : « Planner ne reconnaît pas cette phrase. Construisez-la avec un modèle, ou envoyez-la à l'assistant. »
- **Boutons** : **« Ajouter la règle »** (plein, quand la lecture locale a reconnu la phrase) ; **« Construire avec un modèle »** (l'assistant de contrainte de MOT-13c, prérempli avec ce qui a été lu) ; **« Saisie manuelle »** (le formulaire complet) ; **« Envoyer à l'assistant »** (avec l'IA seulement : MOT-13d) ; **« Exemples ▴ »**.
- **Exemples** : pastilles de catégories **Horaires · Enseignants · Groupes · Salles · Effectifs · Programme**, et « Chercher un exemple ». Chaque exemple est écrit **avec les noms de l'école**, tirés du référentiel au chargement : « Le TD1 et le TD2 de L2 Info n'ont pas cours en même temps que leur CM ». À droite, la portée (« Un semestre », « Un niveau ») et la nature (« Obligatoire »). Un clic recopie l'exemple dans le champ.
- **Avant d'enregistrer** : une carte de confirmation (dans la page sans IA, dans le panneau avec l'IA) dit « Ajouter 1 règle : « … ». Les règles existantes restent. » On choisit **Obligatoire** ou **Préférence**, puis « Revoir », « Annuler » ou **« Confirmer »**.
- **Après « Confirmer »** : une fenêtre « L'emploi du temps suit vos règles ». Elle dit combien de séances sont touchées, et que rien n'est encore appliqué (« à revoir ou à annuler dans Changements »). Elle montre la phrase-indicateur avant et après (« 97,1 % → 97,1 % »), puis la liste **Déplacées (n)** : une ligne par séance, avec le module, le groupe et « mardi 8 h 30 → jeudi 14 h ». Une séance sans place est **nommée** dans cette liste. Deux boutons : **Annuler** ou **Garder**. Le réajustement est celui d'E7 ; le résultat entre dans les changements, en groupe, « à vérifier » (avenant 1, § 4.5.5).
- **La liste des règles** existantes reste sous le champ, lue en phrases, avec « Modifier », « Retirer », « Retirées » et « À venir » (avenant 1, § 4.5.5).

### 8.6 Ce que l'avenant 1 garde pour le studio

Le verdict à trois états, le lot et « Appliquer », le réajustement, le verrou, « À placer », les notes et signets, les trois ajouts, la publication, l'installation d'essai, la question 46 et le clavier (avenant 1, § 4.5.1) restent comme écrits.

## 9. Le panneau de l'assistant (IAG-02)

- **À droite, sur la moitié de la largeur** (au moins 420 px). La page rétrécit à gauche sans être cachée ; sous 1 100 px, le panneau passe par-dessus. En-tête : icône, « Assistant », **Nouvelle conversation**, « … » (ce que l'assistant lit, l'effacer), croix.
- **Vide** : « Posez une question sur l'emploi du temps, ou demandez un changement. » Dessous, **trois suggestions propres à la page**. Studio : « Que corriger d'abord ? », « Un enseignant a-t-il deux séances en même temps ? », « Quels groupes pourraient prendre plus de séances ? ». Construire : « Le classeur est-il prêt à générer ? », « Quelles salles manquent le mardi ? », « Quel changement placerait le plus de séances ? ». Résultats : « Pourquoi ces séances n'ont-elles pas de place ? », « Quelles salles sont les plus pleines ? ». Recueillir : « Qui n'a pas répondu ? ».
- **Champ** : « Demander à l'assistant… », avec un **trombone** (jusqu'à quatre fichiers, IAG-02) et **sans micro** (V7) ; bouton d'envoi, qui devient « Arrêter » pendant la réponse.
- **Ligne de contexte** repliable, au premier message : « <École> · Semestre 2 · emploi du temps du 10 janv., 20 h 20 ». Elle dit sur quelle version l'assistant raisonne.
- **Attente** : « L'assistant réfléchit… », en `role="status"`.
- **Réponse** : un texte court, où **les noms sont des liens** (un module, un enseignant, une salle ouvrent leur fiche, § 8.4).
- **Cartes** (le format de carte d'IAG-02, inchangé sur le fond) :
  - « **Faire ces changements** · Confier le TD de Réseaux du mardi à Mme Benali (2 étapes, confirmées ensemble) » · Revoir · Annuler · Confirmer. Après « Confirmer », la carte liste les étapes cochées et dit « Dans Changements, pas encore appliqué », avec « Retirer » et **« Revoir dans Changements »** ;
  - « **Ajouter des règles** », avec Obligatoire ou Préférence (§ 8.5) ;
  - « **Ajouter une séance** » (et les deux autres ajouts), avec leurs droits (avenant 1, § 4.6) ;
  - **« Et si »** : « Essayé sur une copie. Rien n'a changé. » Suivent les chiffres avant et après, puis deux choix en lignes (« En faire une règle », « Laisser comme c'est »).
- **Pièce jointe** : une puce « ✉ liste-attente.eml · 40 mots » avec sa croix, et la suggestion « Faire un plan à partir de ce fichier ».

## 10. Ce qui change dans les autres plans

| Plan | Changement |
|---|---|
| Avenant 1, § 3.2 | l'accueil passe en quatre colonnes pleine hauteur avec aperçu, et un bandeau d'état avec « Reprendre » ; l'état chiffré par colonne est gardé |
| Avenant 1, § 3.2, temps 1 et 2 | **remplacés** : la page d'état de Recueillir devient la campagne (§ 5) ; Construire devient le classeur (§ 6), et G1 en est la dernière feuille |
| Avenant 1, § 4.4 | la rangée de quatre indicateurs n'est plus dans le studio : phrase-indicateur (§ 8.1) ; les quatre sont dans les Résultats (§ 7) |
| Avenant 1, § 4.5 (organisation) | bandeau → en-tête commun (§ 3.1) ; « Appliquer » → barre flottante (§ 3.2) ; volet → assistant seul ; onglets → Problèmes · Modifier · Tableau · Règles et ajouts |
| Avenant 1, § 4.5.4 | l'onglet « Séance » devient la fiche d'une séance, dans Modifier (§ 8.4) |
| Avenant 1, § 4.5.5 | le champ libre existe sans IA, avec la lecture locale (§ 8.5) ; le reste tient |
| Avenant 1, § 4.5.7 | panneau de l'assistant : § 9 |
| Avenant 1, § 5 | « le classeur façon tableur, pas repris » est **annulé** (V8) |
| EDT-09, § 4 | les zones suivent ce plan ; F6 parcourt : en-tête, onglets, contenu de l'onglet, panneau après dépose, barre des changements, assistant |
| G1 et G2 | G1 devient la dernière feuille du classeur ; G2 est le Résumé et « Ce qui vous attend » (§ 7) |
| Disponibilités | la campagne étend le modèle et les routes (§ 5.5) |

## 11. Données et migrations

| Migration | Contenu | Plan | Numéro |
|---|---|---|---|
| Verrou des séances (E5) | colonnes du verrou | EDT-09 | à réserver (0130 proposé) |
| Notes et signets (N-d) | `NotesPlanification` | avenant 1, § 4.7 | à réserver |
| Report avec groupe (q. 46) | `groupe_reajuste` | avenant 1, § 7 | à réserver |
| **Campagne de disponibilités** | `CampagnesDisponibilites`, `ReponsesCampagne`, `Disponibilite.id_campagne` | **ce plan, § 5.5** | à réserver |

Le classeur se fait sans migration (§ 6.4). Le coordinateur réserve les numéros dans `suivi.md` au visa du chef ; chaque migration a son test de montée et de descente.

## 12. Lots, propriétaires et ordre

**Règle de l'équipe** ([equipe.md](../../plan/equipe.md)) : un lot a **un seul propriétaire par fichier**, une branche, un dossier de travail, et un point de départ commun (`origin/main` au moment du lancement). Les fichiers communs du studio (`ZonesStudio.jsx`, `BandeauStudio.jsx`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `lotStudio.js`) appartiennent au **seul lot de la piste S** en cours ; les autres lots écrivent dans **leur propre dossier** et sont branchés par la piste S. Tout commit qui touche `frontend/src/services/api.js` ou `routes.declarees` passe à l'équipe 6 avant la PR.

### Piste S : le cœur du studio (fichiers communs, un lot à la fois)

| Lot | Contenu | Plan | Dépend de | Taille |
|---|---|---|---|---|
| E4a | clavier, « Déplacer vers… », tactile | E4 (visé) | — | fait en local (Codex) |
| E4b | suite d'E4 (§ 4 du plan) | E4 (visé) | E4a | M |
| **S1** | **cadre** : en-tête commun (§ 3.1), barre flottante et tiroir des changements (§ 3.2), phrase-indicateur (§ 8.1), onglets en pastilles (Tableau seul branché au début) | ce plan | E4b | M |
| E7 | réajustement local | EDT-09 (plan de travail à écrire) | S1 | M |
| E5 | « À placer » et verrou (migration) | EDT-09 (plan de travail à écrire, visa du chef) | E7 | M |
| E6 | historique, annulation d'un lot, écart au publié | EDT-09 (plan de travail à écrire) | E5 | M |
| **S2** | branchement des onglets et des lots parallèles (P1 à P4) dans le studio | ce plan | chacun d'eux | S par lot branché |

### Lots parallèles (dossiers à eux, branchés par S2)

| Lot | Contenu | Dossier de code | Dépend de | Taille |
|---|---|---|---|---|
| **P1. Tableau du jour** | N-a de l'avenant 1, plus § 8.3 : regroupements, zoom, plein écran, verdict de toute la vue, panneau après dépose | `frontend/src/components/studio-planification/tableau/` | E2 (fait) | M |
| **P2. Problèmes** | calcul du serveur et onglet (§ 8.2) | `backend/services/planification/problemes/`, `frontend/src/components/studio-planification/problemes/` | E3 (fait) | M |
| **P3. Modifier** | listes et fiches (§ 8.4), options classées | `frontend/src/components/studio-planification/modifier/`, `backend/services/planification/fiches/` | P2 ; E7 pour « Réajuster » | M (deux PR) |
| **P4. Règles et ajouts** | lecture locale, exemples, carte de confirmation, fenêtre « l'emploi du temps suit vos règles », trois ajouts | `shared/planning/lecture-regles/`, `frontend/src/components/studio-planification/regles/` | MOT-13c c1 et c2 ; E7 | M (deux PR) |
| **P5. Notes et signets** | N-d (migration) | `backend/…/notes/`, `frontend/…/notes/` | S1 | M |
| **P6. Assistant** | panneau du § 9 | fichiers d'IAG-02 | IAG-02 4a et 4b | M ; session d'IAG-02 |

### Les autres temps (après le studio, chacun seul)

| Lot | Contenu | Dépend de | Taille |
|---|---|---|---|
| **T1. Résultats** | § 7 (G2) | S1 (en-tête commun) | M |
| **T2. Accueil** | § 4 (N-e) | T1 | M |
| **T3. Classeur, lecture** | feuilles, comptes, recherche dans toutes les feuilles, colonnes, portée, Historique | S1 | M |
| **T4. Classeur, écriture** | édition en place, annuler et refaire, ajout, suppression avec ce qu'elle touche | T3 ; relecture de l'équipe 6 | M |
| **T5. Classeur, collage et « Prêt à générer ? »** | collage par l'import d'ADM-03 ; G1 en dernière feuille | T4 ; ADM-03 fusionnée | M |
| **T6. Recueillir, serveur** | migration, routes, droits, tâche d'effacement des essais, rappels | relecture des routes des disponibilités par l'équipe 6 | M |
| **T7. Recueillir, planificateur** | § 5.1 à 5.3 | T6 | M |
| **T8. Recueillir, enseignant** | § 5.4, sur le web ; puis le mobile (équipe de Cursor) | T6 | M + M |
| N-f | installation d'essai (avenant 1, § 8) | tout le reste, sauf E8 | M |

**Ordre** : la piste S d'abord (E4b, S1, E7, E5, E6), avec en parallèle P1 et P2, puis P3, P4 et P5 ; P6 avec la session d'IAG-02 ; ensuite T1 et T2, puis T3 à T5, puis T6 à T8 ; enfin N-f, puis l'essai. E8 attend MOT-14.

**Qui** (proposition du coordinateur, à ajuster selon qui est libre) : **Codex** tient la piste S, parce que c'est lui qui a fait E4a. Une **session Claude « tableau »** prend P1, puis T3 et T4. Une **session Claude « problèmes »** prend P2 puis P3. L'**agent de Cursor** prend P4 puis T6 et T7, une fois le mobile fini. La **session d'IAG-02** prend P6. L'**équipe de Cursor** prend la partie mobile de T8. **Chaque lot commence par un plan de travail court** (modèle de conception), visé par le coordinateur s'il est de taille M sans migration ni enjeu de sécurité, par le chef sinon (P5, T4, T6 et E5).

## 13. Risques et retour arrière

| Risque | Parade |
|---|---|
| Le verdict de toute la vue dépasse 400 ms | remplissage par rangées depuis la ligne du pointeur ; mesure au banc d'E1, avant la fusion de P1 |
| Le tableur complet supprime des données liées | la suppression passe par le service de la donnée, avec ses refus ; une fenêtre dit ce qu'elle touche ; annulation possible pendant la session ; tests de refus |
| Deux chemins d'import | le collage passe par ADM-03, et il n'y en a pas d'autre |
| La lecture locale lit mal une phrase | elle affiche toujours ce qu'elle a lu **avant** d'enregistrer ; doute sur un nom → question ; non reconnu → modèle ou assistant |
| Conflits de fichiers entre lots | un seul propriétaire par fichier (§ 12) ; les lots parallèles n'écrivent que dans leur dossier |
| Campagne d'essai lue par le générateur | `essai = true` exclu de toute lecture du générateur ; test |
| Données personnelles (motifs) | « Pas de nom d'étudiant » ; motif visible par l'enseignant et les rôles de gestion seulement ; jamais envoyé à l'IA ; ligne au registre des traitements |
| Retour arrière | chaque lot est une PR seule, et chaque écran nouveau passe derrière une clé de configuration de l'école (`planification_v2`) tant que l'essai n'a pas eu lieu ; les migrations sont additives |

## 14. Questions du visa (toutes retenues comme proposé, chef, 25 déc., 11 h 51)

1. **Ouverture du studio** : sur Tableau, ou sur Problèmes quand un conflit bloquant existe ? *Proposition : oui, sur Problèmes s'il y a un bloquant, sinon sur Tableau.*
2. **Rappels de la campagne** : *proposition : à J−3 et le matin de la date limite, dans Planner et par courriel ; « Relancer » à la main à tout moment.*
3. **Campagne et déclarations d'aujourd'hui** : une campagne lancée remplace-t-elle les disponibilités déjà déclarées pour sa période ? *Proposition : non, elle les montre préremplies ; l'enseignant les confirme ou les change.*
4. **Historique du classeur** : si le journal existant ne couvre pas une donnée, la colonne « Historique » est absente pour cette feuille. *Proposition : oui, et aucune migration dans ce plan.*
5. **Clé `planification_v2`** : les quatre temps nouveaux restent derrière cette clé jusqu'à l'essai, et les écrans actuels restent accessibles. *Proposition : oui.*
6. **Nom du quatrième temps** : « Studio » à l'écran, comme dans la vidéo, plutôt que « Retoucher » (avenant 1). *Proposition : « Studio ».*
7. **Numéros de migration** : verrou 0130, notes 0131, report avec groupe 0132, campagne 0133. *Proposition : oui, réservés au visa.*

## 15. Grille de relecture d'écran (`regles-interface.md`, § 9), pour les écrans changés

| Question | En-tête et barre | Tableau | Modifier | Règles | Classeur | Campagne |
|---|---|---|---|---|---|---|
| 1. Une action principale | « Appliquer les changements » | aucune pleine (geste) | « Choisir » sur la recommandée | « Ajouter la règle » | aucune pleine | « Lancer » |
| 2. Clavier, focus | F6, Échap rend le focus | un arrêt, flèches | listes, fenêtre piégée | onglets ARIA, champ | cellules : flèches, Entrée, Échap | étapes en liste |
| 4. Pas la couleur seule | compte en chiffres | icône et mot sur chaque case | « il manque 3 h » en mot | « Obligatoire » en mot | refus écrit | état en mot |
| 6. Autre voie que le glisser | — | clavier, clic puis clic, fiche | — | — | — | — |
| 7. Annuler plutôt que confirmer | Annuler, Tout vider annulable | Annuler ce déplacement | Changements | Annuler ou Garder | Annuler, Refaire | brouillon jusqu'à « Lancer » |
| 8. Quatre états | barre absente à zéro | avenant 1 | vide, chargement, erreur | non reconnu, doute | vide, chargement, refus | essai, lancée, close |
| 11. Attente | — | verdict < 400 ms | squelette | lecture instantanée | écriture < 1 s | — |
| 12. 700 px, 200 % | barre sur deux lignes | liste d'une ressource | une colonne | une colonne | une colonne figée et défilement | une colonne |
| 13. Droite à gauche | miroir | créneaux de droite à gauche | logique | logique | colonnes en miroir | logique |
