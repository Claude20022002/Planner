# MOB-AB-C : filtres façon messagerie, boutons à coins continus, Résultats, Absences, Cours et Bibliothèque

Plan court, visé par le coordinateur le 16 déc. 2026 (11 h 25), à la demande du chef : fonction de taille M, application seule. Pas de migration ni de route serveur, aucune donnée nouvelle, aucun droit modifié.

## Demande du chef (16 déc.)

1. Des filtres plus modernes, comme ceux des boîtes mail, pour les Résultats et les Absences.
2. Une meilleure interface pour les Résultats, les Absences et les Cours, et des textes sans tics d'écriture.
3. Une Bibliothèque qui ressemble à Livres d'Apple.
4. Des boutons arrondis comme ceux d'Apple.

La tuile Finance attend une réponse du chef : le serveur n'a aucune route de frais, car FIN-01 n'est qu'un plan. Elle n'est pas dans ce plan.

## Base et branches

- Base : `fix/mob-ab-c-carte-offre` (`cf69c619`), parce qu'elle touche déjà ces écrans (`Appui`, `exterieur`). Ce plan en est le premier commit.
- Lot 1, agent de Cursor : `feat/mob-ab-c-filtres-boutons`, dossier `..\travaux-planner\refonte-filtres`.
- Lot 2, Codex : `feat/mob-ab-c-bibliotheque-cours`, dossier `..\travaux-planner\refonte-bibliotheque`.
- Ordre de fusion vers `feat/mob-ab-c` : correctif de la carte, puis lot 1, puis lot 2. Chaque fichier n'appartient qu'à un lot.

## 1. Boutons (lot 1)

- La forme des boutons d'Apple : pour les boutons d'action (largeur pleine, pied d'écran, « Déposer », « Réessayer », « Se connecter »), un rectangle aux coins de 12 px (`rounded-petit`, jeton existant), coins continus. Pour les petites commandes (puces, filtres, pastilles, signet), une capsule (`rounded-pilule`).
- `Appui` pose `borderCurve: 'continuous'` sur sa vue intérieure (iOS ; sans effet sur Android). Aucun jeton nouveau : `shared/charte/jetons.json` ne bouge pas.
- Le lot 1 convertit les boutons d'action de tous les écrans, sauf ceux du lot 2 (`app/bibliotheque.jsx`, `app/cours/**`, `src/bibliotheque/**`, `src/cours/**`), que le lot 2 convertit lui-même selon la même règle.
- Test : une règle de lecture des `.jsx`, à côté de `appuiPlacement.test.js` : un `Appui` à largeur pleine (`w-full` ou `self-stretch` sur `exterieur`, ou `PiedAction`) ne porte pas `rounded-pilule`.

## 2. Filtres façon messagerie (lot 1)

- `FiltreAnneeSemestre` garde son contrat (`tx`, `onChoix`, `onIndisponible`) et change d'aspect. Une rangée défilante de puces compactes remplace les deux groupes de puces à la ligne, comme les filtres de Gmail ou de Mail : « 2025-2026 ▾ », « Semestre 1 ▾ », et « Tout » quand rien n'est choisi.
- Une puce ouvre une feuille du bas avec la liste des choix (coche sur le choix courant). Une puce dont la valeur n'est pas la valeur par défaut est remplie de la couleur d'accent.
- La rangée reste sous le grand titre et défile avec la liste. Le lecteur d'écran garde `radiogroup` dans la feuille, et la puce annonce sa valeur.
- Les tests existants de `periodesFiltre` ne changent pas.

## 3. Résultats et Absences (lot 1)

- Résultats : la carte du semestre montre en tête la moyenne et les crédits (gros chiffre, puis « 30 crédits sur 30 »), et la décision dans une pastille de statut. Les modules sont en liste groupée (style réglages d'iOS), note alignée à droite, avec un chevron vers le détail. Le détail (`resultat.jsx`) suit la même grille.
- Absences : une synthèse en tête (heures justifiées et non justifiées), puis une liste groupée par mois. Le statut du justificatif est une pastille, et le dépôt reste un bouton d'action. Avec `fermee`, l'écran garde son texte, sans rien d'autre.
- Corriger en passant : « Résultats. » (point en trop) et « Publié le mar. 15 déc.. » (double point).

## 4. Cours (lot 2)

- La liste des cours devient une liste groupée : pastille de couleur du module, titre sur deux lignes au plus, enseignant et nombre de supports en ligne secondaire. Elle suit le grand titre.
- Le détail d'un cours (`[classe].jsx`) range les supports par type (documents, liens, vidéos), chacun avec son icône et son poids, et une rangée vide n'apparaît pas.

## 5. Bibliothèque façon Livres (lot 2)

- Grand titre « Bibliothèque », puis la recherche sous le titre, comme Livres.
- « Reprendre » : une rangée défilante des documents déjà ouverts ou en cache (`listeEnCache`), de grandes couvertures.
- Puis la grille des documents en deux colonnes (trois sur tablette) : la couverture d'abord, avec une ombre douce, puis le titre sur deux lignes et le type en dessous. Sans image, la couverture est dessinée : un aplat aux couleurs de l'école, l'initiale du titre et l'icône du type.
- Les filtres actuels (`PucesFiltres`, `PanneauFiltres`) prennent l'aspect des puces du lot 1, sans en partager le code (pas de dépendance entre lots). « Mes dépôts » devient un sélecteur segmenté sous le titre.
- Les liens de l'école (`BlocLiens`) restent en tête, en rangée de vignettes.

## Textes

On écrit court, au présent, sans formule d'introduction, sans point d'exclamation ni « n'hésitez pas ». Un libellé dit ce qu'il fait. Pas de point à la fin d'un titre. On reprend les textes des écrans touchés selon ces règles, en français, en anglais et en arabe quand la clé existe dans les trois langues ; on ne crée aucune clé arabe nouvelle sans la traduire.

## Terminé quand

- `npm test` dans `mobile` est vert ; le lint n'a aucune erreur nouvelle ; les fichiers restent sous 300 lignes (une logique lourde va dans `src/<module>/`).
- Aucune donnée réelle n'est ajoutée ; les essais utilisent des données fictives.
- Le coordinateur contrôle à l'émulateur, en clair et en sombre : filtres, Résultats, Absences, Cours, Bibliothèque, boutons.
