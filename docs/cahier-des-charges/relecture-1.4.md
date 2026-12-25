<!-- Rôle : liste des erreurs du PDF publié de la version 1.4 du cahier des charges, à soumettre au chef avant toute correction. -->

# Relecture du PDF de la version 1.4

Relecture du PDF publié avec la marque `doc-cdc-V1.4` (72 pages, `main` à `9af441bb`), le 25 déc. 2026, à la demande du chef transmise par la coordination Cursor. Chaque page a été lue en image (rendu à 1,35 fois). Le texte extrait a été lu en entier. Des contrôles automatiques ont été passés : débordements de marge, renvois cassés, restes de Markdown, caractères manquants. Les chiffres ont été comparés à `main` au point d'arrêt de la 1.4 (`32700bd0`).

Les pages sont celles imprimées en bas de page. La page du PDF vaut ce numéro plus 1, car la couverture n'a pas de numéro. Gravité : **bloquante** (le lecteur ne peut pas lire ou est induit en erreur), **majeure** (erreur visible ou fait faux), **mineure** (forme, précision).

Aucune correction n'est faite ici. La version publiée et sa marque restent en place.

## Rendu

| N° | Page | Erreur | Correction proposée | Gravité |
|---|---|---|---|---|
| R1 | 55 | Figure 11.1 : les huit cases affichent « Unsupported markdown: list » au lieu des étapes. Mermaid lit « 1. Fondations » comme une liste Markdown. | Écrire les libellés sans « N. » en tête (« Étape 1 : Fondations ») ou échapper le point. Regénérer et relire la figure. | bloquante |
| R2 | 58-59 | Tableau 12.1 (risques) : colonnes Probabilité et Impact trop étroites. Les en-têtes se collent (« ProbabilitéImpactParade »), « moyenne » chevauche la parade, la colonne « Partie » sort de la marge. | Fixer les largeurs (tableau à largeurs relatives) ou noter « moy. », « f. » avec une légende. | majeure |
| R3 | 7 | Suivi des révisions : « Version » et « Date » se chevauchent, « coordinateur » déborde sur « Changements », « QUA-18 » est coupé en « QUA- / 18 ». | Élargir les trois premières colonnes, abréger l'auteur (« QUA-18, Claude »). | majeure |
| R4 | 35 | Tableau 8.1 : « Bibliothèqueapplication » (colonne Bloc trop étroite, le mot touche la colonne suivante). | Élargir la colonne Bloc. | majeure |
| R5 | toutes | Les légendes disent « Table 1.1 », « Table 9.3 » : en français, « Tableau ». | Ajouter `\renewcommand{\tablename}{Tableau}` dans `gabarit/cdc.latex`. | majeure |
| R6 | 23-27, 34, 37 | Le texte des captures (figures 6.1 à 6.8) et des figures 8.1 et 8.5 est illisible une fois imprimé (corps de 3 à 4 points). | Figure 8.1 en pleine page ou en paysage ; captures recadrées sur la zone utile ; figure 8.5 agrandie. | majeure |
| R7 | 65-71 | Annexes : « Chapitre A, Annexes », puis « A.1 Annexe A » à « A.5 Annexe E ». L'en-tête des pages des annexes D et E dit « ANNEXE A. ANNEXES ». Déjà le cas en 1.3. | Faire de chaque annexe un chapitre d'annexe (A à E), ou des sections non numérotées. | majeure |
| R8 | 15 | Tableau 3.2 : « EP- / 10 » à « EP- / 19 » coupés sur deux lignes. Tableau 3.1 : « 6. Pack « École privée » » laisse « » » seul sur une ligne. | Élargir la colonne N° ; trait d'union et espace insécables. | mineure |
| R9 | 20-23, 32, 42-43, 50, 58, 61, 66-68 | Césures dans des cellules étroites : « à me- surer », « aujour- d'hui », « Parties tou- chées », « planifica- tion », noms de fichiers coupés (« MOT-moteur. / md », « sauvegarder. / sh »). | Élargir les colonnes concernées ; interdire la coupure dans le code (`\texttt` sans césure). | mineure |
| R10 | 21 | Tableau 6.3 : « ADM-administration.md » dépasse la marge droite. | Même correction que R9. | mineure |
| R11 | 36 | Figure 8.3 : « sauvegarde chiffrée GPG, rclone » chevauche le bord du cadre et le cylindre « Stockage distant » ; la flèche ne se voit pas. | Placer le stockage distant sous le cadre, l'étiquette sur la flèche. | mineure |
| R12 | 28, 59 | Structure : « 6.8 Conclusion » vient avant « 6.9 État des fonctions par module » ; le chapitre 12 n'a qu'une section, « 12.1 Conclusion ». | Insérer l'état des fonctions avant la conclusion de la partie 6 ; donner au chapitre 12 une section « Les risques » avant la conclusion. | mineure |
| R13 | 28-29, 68-71 | Le tableau de l'état des fonctions et celui des routes n'ont ni légende ni numéro, et manquent dans la liste des tableaux, alors que la ligne 1.4 annonce « légende de chaque tableau ». | Ajouter la légende dans `etat-modules.mjs` et `routes-api.mjs`. | mineure |
| R14 | 11, 53, 54, 64 | Pages presque vides : deux lignes (p. 11), fin de conclusion (p. 53), un paragraphe puis du blanc avant la figure 11.1 (p. 54), trois lignes de glossaire (p. 64). | Placement des figures `[htbp]`, figure 11.1 plus petite, une fois R1 corrigé. | mineure |
| R15 | 26 | Légende de la figure 6.5 : le guillemet « reste seul en fin de ligne avant « Impossible ». | Espace insécable après « . | mineure |
| R16 | 7 | Ligne 1.4 : `-Suivi` coupé en « - / Suivi ». | Écrire le paramètre en code, sans coupure. | mineure |

## Faits et chiffres

| N° | Page | Erreur | Correction proposée | Gravité |
|---|---|---|---|---|
| F1 | 10 | Tableau 1.2 : « 96 fichiers numérotés (dernier fichier : 0124) ; dernier numéro réservé : 0124 ; le suivi.md de main s'arrête à 0119 ». Ce sont les chiffres de la 1.2. À `32700bd0`, `backend/migrations/` compte 100 fichiers numérotés, le dernier est 0129 (0128 vient de #615). | Refaire la ligne d'après `backend/migrations/` à `32700bd0` et le tableau des réservations du suivi de la coordination. | majeure |
| F2 | 18, 21 | Tableau 5.1 : l'étudiant est le « seul rôle ayant l'application mobile ». Tableau 6.4 : « étudiants aujourd'hui, enseignants et parents ensuite ». La partie 6 dit pourtant fusionnés les écrans de l'enseignant (MOB-16 lots 1a, 1b et 2, MOB-23 lots 1 et 7a). | Dire que l'enseignant a l'application depuis le 24 déc. ; garder « parents ensuite ». | majeure |
| F3 | 43 | 9.6 : « Quatre séries existent ; seule E6b a tourné sur le serveur de référence ». E6c (21 déc.) et les mesures de MOT-14 (P1, P2, P3, M0, 24 déc.) y ont aussi tourné, comme les sections suivantes le disent. | « Six séries existent ; E6b, E6c et MOT-14 ont tourné sur le serveur de référence. » | majeure |
| F4 | 66 | Annexe D : la source est datée « état du 24 déc., 11 h 30 » avec « 191 décisions », mais le tableau cite des décisions jusqu'à 23 h 10. | Relire `decisions.md` à l'heure du point d'arrêt, recompter, dater la source à cette heure. | majeure |
| F5 | 71 | Annexe E : `offreStageRoutes.js` a le préfixe « — », alors qu'il est monté sur `/api/offres-stage` (`backend/app.js`). `routes-api.mjs` ne trouve le préfixe ni dans le commentaire ni dans une constante. | Lire le préfixe dans les `app.use()` de `app.js` ; contrôler que chaque fichier monté a un préfixe. | majeure |
| F6 | 56 | Tableau 11.1, bloc A : « production à côté de n8n » nomme un service voisin du serveur de production. Cela contredit la règle de l'introduction (le document ne nomme aucune machine) et ce que dit l'annexe D (« à côté d'un service voisin »). | Écrire « à côté d'un service voisin ». À trancher par le chef. | majeure |
| F7 | 10 | Tableau 1.2 : tests relevés au 19 déc. (serveur, site) et au 14 déc. (mobile), alors que la partie 13 cite des relevés du 24 déc. | Reprendre les relevés du 24 déc., ou renvoyer à la partie 13. | mineure |
| F8 | 10 | Tableau 1.2 : « Fonctions suivies : voir le total de la partie 6 ». | Écrire le total : 234 fonctions (partie 6). | mineure |
| F9 | 46 | Fin de 9.6.4 : « Le passage du noyau en production […] est une décision du chef, prise après le verdict de cette contre-mesure », au présent, alors que 9.6.5 dit la bascule faite le 21 déc. | Mettre au passé, avec renvoi à 9.6.5. | mineure |
| F10 | 37, 65 | 8.4 et annexe B : « Timefold (défaut) ». C'est vrai pour le code (`solver.moteur=${SOLVER_MOTEUR:timefold}`), mais la production calcule avec le noyau depuis le 21 déc. | Ajouter « en production : noyau, depuis le 21 déc. ». | mineure |
| F11 | 58 | R7 : « E6b (20 déc.) ». E6b a tourné le 19 déc. ; son verdict date du 20. | « E6b (19 déc., verdict le 20) ». | mineure |
| F12 | 7 | « Version courante : 1.4 (à publier par le chef ; […] la 1.2 l'est) » : la 1.4 est publiée depuis le 25 déc. ; la phrase est fausse dans le PDF diffusé. | « Version 1.4, publiée le 25 déc. 2026 (marque doc-cdc-V1.4) ». | mineure |
| F13 | couverture | La couverture porte « 25/12/2026 » (date de génération), alors que le cahier décrit l'état du 24 déc. à 23 h 35. | « État au 24 décembre 2026, 23 h 35 » sous le numéro de version. | mineure |
| F14 | 24 | Figure 6.3 : « Prochains départs » affiche 00:00 pour toutes les séances. Le lecteur peut y voir un défaut du produit. | Refaire la capture avec des heures, ou le dire dans la légende. | mineure |
| F15 | 22-27 | Les captures du téléphone manquent toujours ; les captures du studio montrent la branche d'E3b avant fusion (déjà dit dans le texte). | Prendre les captures du téléphone et du studio fusionné pour la 1.5. | mineure |

## Ce qui a été contrôlé sans écart

- Aucun renvoi interne cassé (174 liens), aucun caractère manquant, aucun reste de Markdown dans le texte.
- La table des matières renvoie aux bonnes pages ; les listes des figures (19) et des tableaux (51) aussi.
- Somme des plafonds de mémoire (4 224 Mio) et total des routes (632 = 278 + 205 + 73 + 19 + 57).
- Les noms des captures (« Samir Studio », « Nadia », « Prenom34 Nom34 ») viennent des données fictives de `backend/seed.js` et des parcours.
- Orthographe : aucune faute relevée à la lecture. Aucun correcteur automatique n'a été passé.

## Bilan

31 erreurs : 1 bloquante, 12 majeures, 18 mineures. Les erreurs de rendu viennent de quatre causes : la figure Mermaid (R1), les largeurs de colonnes que pandoc tire du Markdown (R2 à R4, R8 à R10), le gabarit LaTeX (R5, R7) et la taille des images (R6). Les faits périmés (F1 à F4) viennent de parties non reprises par l'avenant de la 1.4. La neutralité de F6 est à trancher par le chef.
