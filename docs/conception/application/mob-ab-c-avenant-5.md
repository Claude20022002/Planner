# MOB-ab-c · Avenant 5 : barre « Applications », hiérarchie des écrans, fond et alertes (essai du chef, 13 déc.) — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12), application seule ; aucun changement du serveur |
| Branche | `feat/mob-ab-c` (#457) |
| Rédigé par | le coordinateur, le 2026-12-13, d'après l'essai du chef sur son téléphone |
| **Validé** | par Claude20022002 le 2026-12-13 (outil de questions, réponses du § 4) |

## 1. Objet

Le 13 déc., le chef a essayé la version C sur son téléphone : « il y a encore plein de travail ». Ses demandes :

1. Réunir Études et Ressources dans un écran « Applications », comme Outlook ; mettre le compte en bas (captures d'Outlook : barre Courrier · Calendrier · Applications ; Applications ouvre une feuille avec une grille d'icônes).
2. « Que les éléments principaux de chaque écran aient bien le focus, pour que l'on remarque du premier coup d'œil les éléments centraux » : sur Aujourd'hui, le bloc du cours du jour doit attirer en premier.
3. Reprendre sur le mobile le fond d'écran conçu pour l'accueil du site.
4. Les alertes sont « tellement peu visibles ni remarquables ».

Ce qui est déjà tranché par le chef le 13 déc. (outil de questions) :

- barre : **Aujourd'hui · Planning · Scanner · Applications · Compte**, le scan reste au milieu ;
- Applications : une **feuille posée sur l'écran courant**, comme Outlook ; la fermer ramène où l'on était ;
- « Personnaliser » (choisir et ranger ses applications) : **plus tard**, noté au plan.

**Terminé** quand les quatre demandes sont livrées, vues sur l'émulateur (clair, sombre, texte à 200 %, TalkBack) puis sur le téléphone du chef, tests et lint verts.

## 2. Ce qui existe (lu le 13 déc., tête `dd7cf94b`)

| Sujet | Où |
|---|---|
| Barre à cinq onglets : Aujourd'hui · Planning · Scanner · Études · Ressources | `mobile/src/app/(onglets)/_layout.jsx`, `navigation/BarreOnglets.jsx` (pilule de verre) |
| Le scanner : l'onglet ne change pas d'écran, il pose `/scanner` par-dessus | même fichier, `tabPress` avec `preventDefault` |
| Études : Cours, Absences (si ouvertes), Examens, Calendrier | `(onglets)/etudes.jsx`, `navigation/rubriques.js` (`rubriquesEtudesVisibles`) |
| Ressources : Stage, Idées, Bibliothèque | `(onglets)/ressources.jsx`, `RUBRIQUES_RESSOURCES` |
| Compte : bouton en haut à droite de chaque onglet, qui pousse `/compte` | `ui/BoutonCompte.jsx` |
| Retour vers `/etudes` ou `/ressources` quand la pile est vide | `etudes/absences.jsx`, `etudes/calendrier.jsx`, `etudes/examens.jsx`, `stage/offres/index.jsx` |
| Aujourd'hui : séance en cours ou suivante, changements, à venir | `(onglets)/index.jsx`, `board/Spotlight`, `accueil/BlocChangements`, `accueil/BlocAVenir` |
| Fond de l'accueil du site : horloge de la marque (9 % d'opacité) en bas à gauche, illustration des feuilles en bas à droite (72 %, 32 % en sombre) | `frontend/src/components/applications/DecorApplications.jsx`, `fond-applications.webp` |
| Feuilles fermées au glissé, retour d'Android | `verre/fermeture.js` (lot 7) |

## 3. Ce qui change

### 3.1 La barre (demande 1)

- Cinq entrées : **Aujourd'hui · Planning · Scanner · Applications · Compte**.
- **Compte** est l'écran du compte, devenu un onglet ; son icône est la photo de l'étudiant, sinon ses initiales. `BoutonCompte` disparaît des en-têtes.
- **Applications** se comporte comme le scanner : toucher l'onglet ne change pas d'onglet, il ouvre la feuille.
- Les onglets `etudes` et `ressources` disparaissent. Les quatre retours « pile vide » vont vers `/` (Aujourd'hui), feuille ouverte (question 3).

### 3.2 La feuille Applications (demande 1)

- Titre « Applications », bouton Fermer (✕) à gauche, comme Outlook ; pas de « Personnaliser ».
- Deux groupes titrés, **Études** puis **Ressources**, en grille de tuiles : une icône dans un carré arrondi, le nom dessous (les icônes Lucide d'aujourd'hui). Les rubriques et leur visibilité restent celles de `rubriques.js`.
- Toucher une tuile ferme la feuille et pousse l'écran ; le retour revient à l'onglet d'où l'on vient.
- Fermeture au glissé et par le retour d'Android (`verre/fermeture.js`) ; moins de mouvement si le téléphone le demande.
- Accessibilité : la feuille prend le focus de TalkBack et l'annonce ; chaque tuile est un bouton nommé, avec l'aide d'aujourd'hui (`app.rubriques.<clé>.aide`) ; cible tactile d'au moins 48 dp.

### 3.3 Le centre de chaque écran (demande 2)

Une règle pour tous les écrans : **un seul élément principal**, vu en premier ; le reste en retrait.

| Écran | Élément principal | Comment |
|---|---|---|
| Aujourd'hui | la séance en cours, sinon la suivante | carte en tête, plus grande, fond de la couleur d'accent de l'école, heure et salle en gros ; « aucun cours aujourd'hui » prend la même place |
| Planning | le jour choisi | le jour courant marqué dans la bande, les séances en pleine largeur |
| Compte | l'identité de l'étudiant | photo ou initiales, nom, filière en tête |
| Applications | les tuiles | rien d'autre |

Les autres blocs (à venir, annonces) perdent du poids : titre plus petit, surface plus discrète.

### 3.4 Le fond (demande 3)

Le décor du site, repris tel quel : l'horloge de la marque et l'illustration des feuilles, **sur Aujourd'hui et dans la feuille Applications** (question 4), dessinés derrière le contenu, jamais sous un texte au point de gêner le contraste (vérifié en clair et en sombre), décoratifs pour TalkBack. L'image est convertie en PNG ou WebP pour le mobile et copiée dans `mobile/assets/` (pas de lien vers le dossier du site).

### 3.5 Les alertes (demande 4)

Les changements (séance déplacée, annulée, salle changée) sur Aujourd'hui et la cloche :

- un bandeau en tête d'Aujourd'hui, **au-dessus** de la séance principale, quand un changement touche aujourd'hui ou demain : couleur d'état (avertissement, ou erreur pour une annulation), icône, phrase courte, toucher pour ouvrir ;
- une pastille avec le nombre sur la cloche tant qu'un changement n'est pas lu ;
- annoncé à TalkBack quand il apparaît (région « polie »), jamais par la couleur seule (texte et icône).

### 3.6 Lot 12, déjà au plan

L'échelle de texte et d'espaces (décision du 12 déc. : 1 rem = 14 px donne des cibles de 42 px, à corriger), dans un commit à part, en dernier.

## 4. Questions et réponses du chef (13 déc.)

| N° | Question | Réponse |
|---|---|---|
| 1 | Nom de l'onglet du compte | **« Compte »** (la proposition était « Moi ») |
| 2 | Grille de tuiles (Outlook) ou liste avec aides | **grille de tuiles**, trois par ligne, sous les titres Études et Ressources |
| 3 | Une page d'Études ouverte sans pile (lien de notification) : son retour | **Aujourd'hui, feuille Applications ouverte** |
| 4 | Le fond : sur quels écrans | **Aujourd'hui et la feuille Applications** |
| 5 | Le bandeau d'alerte : quelle période | **aujourd'hui et demain** ; le reste dans la cloche |
| 6 | Qui code | **une session Claude neuve** (13a à 13d, et l'intégration) **et Codex** (13e) ; l'agent de Cursor fait la recette après 13e |

## 5. Lots et ordre

| Lot | Contenu | Vérification |
|---|---|---|
| 13a | barre et onglet Compte (§ 3.1) | tests de la barre et des onglets mis à jour ; émulateur |
| 13b | feuille Applications (§ 3.2) | test de la feuille (tuiles visibles, absences masquées, fermeture) ; TalkBack |
| 13c | centre des écrans (§ 3.3) | captures avant et après, clair et sombre, 200 % |
| 13d | fond (§ 3.4) | contraste mesuré sur les textes au-dessus du décor |
| 13e | alertes (§ 3.5) | test du bandeau (aujourd'hui, demain, rien) ; TalkBack |
| 13f | liens dans les textes (ajout du chef, 13 déc. après-midi) : une adresse dans le texte d'une annonce ou d'un événement devient une pastille de lien (icône, nom du site, flèche ↗) qui ouvre le navigateur intégré ; TalkBack lit « Lien, <site> » | test de la pastille ; TalkBack |
| 13g | supports d'un événement (ajout du chef, 13 déc. après-midi) : l'écran de l'événement montre l'affiche et les pièces jointes, **après S1** côté serveur (migration 0116, plan au chef) | plan court [mob-ab-c-lot-13g-evenement-fichiers.md](mob-ab-c-lot-13g-evenement-fichiers.md), visé par le chef le 13 déc. |
| 12 | échelle (§ 3.6) | tous les écrans revus |

Un commit par lot ; chaque lot se voit sur l'émulateur avant le suivant.

**Qui écrit quoi** (un seul propriétaire par fichier) :

| Agent | Lots | Fichiers |
|---|---|---|
| session Claude | 13a, 13b, 13c, 13d, puis 12 ; place le bandeau et la pastille de 13e | `app/(onglets)/*`, `navigation/*`, `ui/BoutonCompte.jsx` et les en-têtes qui l'appellent, `board/Spotlight*`, les quatre retours du § 2, `mobile/assets/` (fond), les textes `app.onglets.*` et `app.applications.*` |
| Codex | 13e : composant du bandeau, règle « aujourd'hui et demain », compte des non-lus pour la cloche, leurs tests et leurs textes `app.alertes.bandeau.*` | `mobile/src/alertes/BandeauChangements.jsx` et `bandeau.js` (neufs), `mobile/src/alertes/liste.js`, `mobile/__tests__/bandeau-changements.test.js` (neuf) ; **pas** `app/(onglets)/index.jsx` |
| Codex | 13f : pastilles de lien, branche `feat/mob-ab-c-liens` depuis `b0ead9d6` | `mobile/src/ui/TexteAvecLiens.jsx` et `mobile/src/ui/liensTexte.js` (neufs), leur test, `mobile/src/app/annonce/[id].jsx`, `mobile/src/app/evenement/[id].jsx`, les textes `app.liens.*` |
| session Claude | 13g, après la fusion de 13f (il touche `evenement/[id].jsx`) et après S1 | `mobile/src/app/evenement/[id].jsx` et ce que son plan nommera |
| agent de Cursor | recette de C après 13e | aucun fichier de code ; rapport dans sa boîte |

Codex rend son lot dans sa boîte (le coordinateur relit et commite à sa place) ; la session Claude l'intègre sur Aujourd'hui.

**Décisions prises pendant le code** (chef, 13 déc., outil de questions) :

- le libellé « Applications » est gardé dans la barre : colonnes égales dès 412 px (au lieu de 390), et marge de la pilule de 8 px sous 340 px pour que les cinq libellés tiennent à 12 px ;
- sous les tuiles, des noms courts (Cours, Absences, Examens, Calendrier, Stage, Idées, Bibliothèque) ; TalkBack lit le titre complet et l'aide.

**Après l'essai des lots 13c et 13d** (chef, 13 déc. après-midi, sur l'émulateur ; remplace une partie des § 3.3 et 3.4) :

- la carte de la séance redevient **claire**, avec la disposition des textes que le chef a sur son téléphone (l'heure sur une ligne, taille normale), et l'**illustration des feuilles en fond de carte**, sans nuages ; opacité 0,16 en clair, 0,18 en sombre, le plus fort qui garde 4,5:1 au texte gris (mesure sur les pixels de l'image) ;
- le décor de l'écran : **les feuilles avec les nuages** du site, **sans le logo de Planner** ; les nuages sont fixes derrière le contenu d'Aujourd'hui et de la feuille Applications, à 0,11 en clair (le site met 0,22, qui fait tomber le texte gris à 3,7:1) et 0,09 en sombre ; les feuilles restent après le contenu.

**À l'intégration du lot 13e** (13 déc.) :

- le bandeau prend un **fond teinté de la couleur d'état** (`fondStatut`), en plus de la bordure : bordé de blanc, il ressemblait trop à la carte de la séance juste dessous (consigne du coordinateur : « sinon, fond teinté ») ; contraste mesuré, 4,5:1 au moins pour le titre, le détail et l'icône, en clair et en sombre ;
- Aujourd'hui charge toutes les alertes, lues comprises, pour le bandeau ; la cloche et le bloc « Changements récents » ne prennent que les non lues ;
- le bloc « Changements récents » **ne répète pas** ce que le bandeau montre (chef, outil de questions) ;
- la pastille de la cloche porte le nombre de non lues (« 99+ » au-delà), cachée à TalkBack, qui lit déjà le nombre dans le nom du bouton.

**Après 13e et 13f** (13 déc., demandes du chef transmises par le coordinateur) :

- le navigateur intégré s'ouvre dans la tâche de Planner (`createTask: false`) : dans Expo Go, le fermer ramenait à l'accueil d'Expo Go ;
- la pastille de l'onglet actif prend la largeur de sa colonne moins 6 px de chaque côté, entre 32 et 56 px : la colonne du Compte, plus étroite que 56 px à 360 px ou avec le texte agrandi, laissait sortir la pastille et le rond des initiales de la pilule ;
- **Mes documents** devient aussi une tuile du groupe Études (« Documents »), avec une icône Lucide jusqu'aux logos du lot 13h ; l'entrée du Compte reste ; le retour suit celui des autres tuiles.

**Lot 12, réponses du chef** (13 déc., outil de questions) :

- **texte**, au plus près du rendu actuel (aujourd'hui 1 rem = 14 px), en montant : `text-xs` 12 px, `text-sm` 14 (`texte-petit`), `text-base` 17 (`texte`), `text-lg` et `text-xl` 18 (`titre-gestion-petit`), `text-2xl` 22 (`titre-gestion-moyen`), `text-3xl` 28 (`titre-gestion-grand`), `text-5xl` 40 (la salle de la vedette, le maximum de `titre-moyen`) ;
- **espaces**, au plus près du rendu actuel : les pas 0.5 et 1.5 vont à 4 px, 2.5 à 8, 3.5 à 12, 5 à 16, 8 à 24, 12 à 40 ; les autres sont déjà dans l'échelle (4, 8, 12, 16, 24, 40, 64) ;
- **12 px** : un jeton « texte-mini » (0.75rem, téléphone seulement) est ajouté à `shared/charte/jetons.json` par la personne que le coordinateur désigne, avant le lot 12 ;
- le lot 12 se fait dans une **nouvelle session** : plan court (la table complète), visa, puis code.

**Lot 12, à l'essai** (chef, 13 déc., outil de questions ; détail au § 9 de [mob-ab-c-lot-12-echelle.md](mob-ab-c-lot-12-echelle.md)) :

- barre : quand les cinq libellés ne tiennent pas en entier (320 dp, ou texte agrandi), **seul l'onglet actif garde son libellé** ; TalkBack lit toujours le nom complet ;
- salle de la vedette : **réduite pour tenir** quand un mot dépasse la largeur, jamais sous 28 px.

`i18n.js` reçoit des clés de trois lots (13a à 13d, 13e, 13f) : à la fusion, garder toutes les lignes.

## 6. Écarté

- **Garder Études et Ressources comme onglets et ajouter Applications** : six entrées, trop pour la pilule.
- **Applications en écran à part** : plus simple pour TalkBack, mais le chef a choisi la feuille, comme Outlook.
- **« Personnaliser » maintenant** : sept applications seulement ; plus tard.
