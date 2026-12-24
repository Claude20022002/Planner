# MOB-17 · Choix de l'école et connexion illustrés — plan court

<!-- Plan au visa du chef : choix d'image. Aucun code de `mobile/` avant la ligne « Validé ». -->

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · fonction demandée le 18 déc. 2026, pas encore inscrite dans `suivi.md` |
| Branche | `doc/mob-17-accueil-illustre` (ce plan). Le code, après le visa, partira de `origin/feat/mob-ab-c`, pas de cette branche |
| Rédigé par | agent de Cursor, le 2026-12-18 |
| **Validé** | **Visé** par le chef le 18 déc. (15 h 03, outil de questions) : piste A, la nuée, sur les deux écrans ; les cinq autres propositions telles quelles (huit objets, pas d'animation, nuée masquée dès l'échelle 1,3 ou sous 360 px, logo de `connexion.jsx`, écrans de mot de passe sans motif). |

## 1. Objet et critère de « terminé »

Le chef (18 déc., après l'essai MOB-01) veut des écrans de choix de l'école et de connexion plus illustrés. Deux esprits, repris sans copie : une nuée d'objets joyeux au-dessus du formulaire, ou un papier peint de pictogrammes au trait, en ton sur ton.

Terminé, pour **cette** étape, quand :

- ce plan est écrit, avec les deux pistes, le découpage, le poids et les questions ;
- huit maquettes PNG, 390 × 844, sont dans `docs/conception/mobile/mob-17/` : piste A et piste B, écran « Adresse de l'école » et écran « Connexion », en clair et en sombre ;
- les huit pictogrammes sont des SVG originaux, et leur poids est écrit ici.

Le code des écrans n'est pas dans cette étape. Il attend le visa, puis une branche `feat/` prise sur `origin/feat/mob-ab-c` (les écrans n'y sont pas sur `main`).

## 2. Ce qui existe

Lu sur `origin/feat/mob-ab-c` (`c56df10c`), pas sur cette branche.

Les deux écrans passent par `EcranAcces` (`mobile/src/auth/Formulaire.jsx`, vers la ligne 29) : fond `bg-fond`, titre, carte `bg-cellule` (rayon 20 px, padding 16), pied. Le bouton est une pilule (`accent` / `surAccent`, hauteur 56). Les champs ont un rayon de 8 px, un bord `trait-fort`, une hauteur de 52, et le fond de l'écran pour se détacher de la carte. Aucune capitale forcée, aucun espacement de lettres.

**Adresse de l'école** (`mobile/src/app/installation.jsx`, MOB-07). Titre « Adresse de l'école », aide « Saisissez l'adresse que votre école vous a donnée. », champ, exemple `planner.exemple.org`, bouton « Continuer » (désactivé si le champ est vide). L'adresse est vérifiée, puis confirmée (« Est-ce bien votre école ? ») avant toute connexion. HTTPS seul hors développement. On ne la change pas pendant une session. Le lien `iplanner://installation?adresse=…` ne fait que préremplir.

**Connexion** (`mobile/src/app/connexion.jsx`). Sans adresse, redirection vers l'installation. En-tête : logo de l'école dans un cadre blanc 240 × 88 si le serveur en a un, sinon le nom de l'école ; Planner seul seulement s'il n'y a ni logo ni nom d'école. Carte : « Connexion », identifiant, mot de passe, « Se connecter », « Mot de passe oublié ? ». Sous la carte : « Votre compte est créé par l'école. », le domaine, « Changer d'école ». En bas, le logo Planner et « avec Planner », jamais au même rang que l'école. L'étape du code (double authentification) réutilise le même écran.

**Mot de passe** (`ChampMotDePasse`, `Formulaire.jsx`) : masqué au départ (`secureTextEntry`, l'œil part de « afficher »). MOB-11 : mot de passe provisoire, oubli et code se font dans l'application. Ces trois écrans-là (oubli, réinitialisation, changement) utilisent aussi `EcranAcces`, sans en-tête d'école.

La charte (`shared/charte/jetons.json`, version 8) : fond clair `gris-fond` `#F2F5F9`, carte blanche ; fond sombre `ecran` `#0F1A2B`, carte `surface-sombre` `#172338`. Action claire : `bleu-nuit` `#17395C`, texte blanc. Action sombre : `bleu-clair` `#A6CAEE`, texte `ecran`. Texte secondaire : `gris-texte` `#5A6472` en clair, `texte-sombre-second` `#A9B6C8` en sombre. `react-native-svg` 15.16.0 est déjà dans `mobile/package.json`.

Le style à suivre est celui du logo (`shared/charte/logos-officiels/planner-variante-1-horloge.svg`) et de la série B (`shared/icones/modules/*-petit.svg`, VIT-09d) : aplats, deux tons, traits à bouts ronds, pas de dégradé. Les objets de MOB-17 ne reprennent pas ces logos : pas de tuile, pas de cadran dans le calendrier (c'est le logo Planning), pas de cahier portrait à anneaux latéraux et marque-page (c'est le logo Cours), pas de livre et de toque fondus (c'est le logo Planner).

La mention « VSC-14 » de la mission désigne, dans le dépôt, l'infirmerie. Le logo d'école de la connexion vient de l'avenant d'accès de `feat/mob-ab-c` (cadre blanc, et lot 13s pour le sombre). L'infirmerie n'est pas touchée. Question 5.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quelle piste, et est-elle la même sur les deux écrans ? | **A, la nuée, sur les deux.** La piste B reste dessinée ici si la nuée paraît trop chargée | | le code |
| 2 | Les huit objets des maquettes conviennent-ils ? | oui, tels quels (livre ouvert, horloge, cahier à spirale, crayon, toque, calendrier à pastilles, cloche, étoile), couleurs du logo seulement | | le code |
| 3 | Faut-il animer la nuée ou le papier peint ? | non : tout est fixe. « Réduire les animations » n'a rien à couper. Un fondu, s'il était voulu, durerait 200 ms et serait sauté | | non |
| 4 | Jusqu'où la nuée reste-t-elle visible ? | masquée dès que l'échelle du texte atteint 1,3 (comme le repli du Planning) ou que la largeur passe sous 360 px, pour garder « Se connecter » à l'écran. Le papier peint, lui, reste : il ne prend pas de place et le contraste tient | | non |
| 5 | La mission cite VSC-14 pour le logo d'école. Confirme-t-on que l'infirmerie est hors périmètre, et que l'invariant est le logo déjà affiché par `connexion.jsx` ? | oui | | non |
| 6 | Les autres écrans d'accès (mot de passe oublié, réinitialisation, changement) restent-ils sans motif ? L'étape du code, elle, partage l'écran de connexion. | oui pour les trois écrans de mot de passe. L'étape du code et la confirmation d'adresse gardent le motif de leur écran, pour ne pas sauter | | non |

## 4. Solution

### Brief

Écrans du premier accès, sur le téléphone de l'étudiant, souvent une seule main, parfois un réseau lent. La tâche ne change pas : donner l'adresse de l'école, puis se connecter.

Ambiance : claire, scolaire, joyeuse.

On reprend une idée, pas un écran.

| Référence | Ce qu'on reprend | Ce qu'on ne reprend pas |
|---|---|---|
| L'accueil décrit par le coordinateur (portefeuille, nuée en haut, titre, bouton plein) | la nuée au-dessus du formulaire, l'air, une seule action pleine | personnages, cœurs, étoiles filantes, pièces, cadenas, fusée, mise en page et textes |
| Fond de discussion au trait, en ton sur ton | le motif répété, faible, derrière le formulaire | ses pictogrammes |
| Logo Planner et série B (VIT-09d) | aplats, bleu nuit, bleu, bleu clair, blanc, traits ronds | tuiles, dégradés, jaune `jeu` |

Ce qu'on ne veut pas : une image venue d'ailleurs, un Lottie, un dégradé, une couleur hors charte, un espacement de lettres, un motif qui bouge, un objet qui recouvre le logo de l'école, le titre ou un champ.

### Piste A, « nuée »

Huit pictogrammes posés en absolu dans une bande au-dessus de la carte. Ils ne reçoivent pas les touchers. La carte, les textes et les champs restent ceux d'aujourd'hui.

La bande est plus haute sur l'adresse (le formulaire est court : le bouton « Continuer » reste largement à l'écran) que sur la connexion (deux champs, trois liens, « avec Planner » : la bande est basse pour que « Se connecter » reste visible sans défilement, à 390 px et à l'échelle 1).

| Écran | Hauteur de la bande | Début du contenu |
|---|---|---|
| Adresse | 280 px | 300 px |
| Connexion | 146 px | 135 px |

Positions des maquettes, en pixels dans un cadre de 390 (x, y, côté, rotation). À une autre largeur, on les multiplie par largeur / 390. En droite à gauche, toute la bande est miroir.

Adresse : cahier 18,46,58,+10° ; étoile 92,38,42,−8° ; crayon 138,52,86,−32° ; horloge 248,42,78,+5° ; livre 28,128,74,−7° ; cloche 124,150,68,+8° ; toque 206,138,78,−6° ; calendrier 292,156,70,+9°.

Connexion : étoile 14,40,34,−10° ; livre 54,46,48,+7° ; crayon 112,36,62,−34° ; horloge 186,40,52,+4° ; toque 250,44,50,−8° ; cloche 318,58,46,+12° ; calendrier 22,92,44,+8° ; cahier 312,108,44,−8°.

### Piste B, « papier peint »

Les mêmes tracés, sans remplissage, en trait de 2 px dans le viewBox 64, répétés tous les 210 px sur tout le fond. Opacité du calque : **0,09 en clair** (trait `#17395C`), **0,12 en sombre** (trait `#A6CAEE`). Au-delà, le texte secondaire passerait sous 4,5:1 là où un trait croise une lettre. Le contenu ne descend pas : la place d'aujourd'hui est gardée.

### Les huit pictogrammes

Une seule palette, la même en clair et en sombre : le dessin est une vignette fermée (blanc et bleu clair à l'extérieur, bleu nuit en contour et en détail), donc il se lit sur `#F2F5F9` et sur `#0F1A2B`. Pas de seconde copie pour le sombre.

| Fichier | Objet | En quoi il n'est pas un logo déjà là |
|---|---|---|
| `livre.svg` | livre ouvert, deux pages, signet | pas de toque (le logo Planner fond les deux) |
| `horloge.svg` | réveil rond, deux aiguilles à bouts ronds | pas dans un calendrier |
| `cahier.svg` | cahier ouvert, trois anneaux au centre, trois lignes | pas le cahier portrait du logo Cours |
| `crayon.svg` | crayon incliné, gomme, mine | objet nouveau |
| `toque.svg` | plateau, calotte, gland à trois brins | le plateau n'est pas le losange du logo, et il n'y a pas de livre |
| `calendrier.svg` | page, deux anneaux, six pastilles | pas de cadran (logo Planning) |
| `cloche.svg` | cloche, battant | objet nouveau |
| `etoile.svg` | étoile à cinq branches, coins adoucis par le contour | objet nouveau, pas une récompense du module Quiz |

Aucun `<text>`, aucune image incorporée, aucune couleur hors `#17395C`, `#2A679F`, `#A6CAEE`, `#FFFFFF`.

**Poids.** Huit SVG : **4 959 octets**. Les tracés seuls, compressés : **814 octets**. `react-native-svg` est déjà dans l'application : rien à ajouter comme dépendance. Le module qui les portera reste du même ordre, très en dessous de **200 Kio** (204 800 octets). La borne retenue pour l'APK est la taille brute, 4 959 octets, avant même la compression du paquet.

### Ce qui ne bouge pas

- le cadre blanc du logo d'école (240 × 88, rayon de carte, fond blanc aussi en sombre) ;
- le nom de l'école quand il n'y a pas de logo (c'est l'état des huit maquettes : « École exemple », fictif) ;
- « Votre compte est créé par l'école. », le domaine, « Changer d'école », « avec Planner » ;
- le mot de passe masqué par défaut, et l'œil dans le champ ;
- les règles de MOB-07 (vérification, confirmation, HTTPS, pas de changement en session) et de MOB-11 (provisoire, oubli, code dans l'application) ;
- les textes : aucune chaîne nouvelle, donc rien à traduire.

Les maquettes montrent l'état sans logo téléversé, qui est celui d'une installation dont l'administration n'a pas encore de logo. Le cadre, quand le logo existe, occupe la place du nom ; la bande de la nuée ne le recouvre pas (elle s'arrête au-dessus).

### Accessibilité

| Exigence | Piste A | Piste B |
|---|---|---|
| Contraste du texte (RI-15) | le texte est sur le fond de la charte ou sur la carte, sans motif dessous. Paires déjà tenues : encre sur fond clair 15,4:1, secondaire clair 5,49:1, texte sombre 15,4:1, secondaire sombre 8,49:1, blanc sur bleu nuit 11,8:1, `ecran` sur bleu clair 10,2:1 | le pire pixel du motif : secondaire clair 4,69:1, encre 13,1:1, secondaire sombre 6,59:1, texte sombre 12,0:1 |
| Lecteur d'écran | bande décorative, masquée (`accessible={false}`, masquée pour TalkBack et VoiceOver) | idem |
| Mouvement réduit (RI-22) | rien n'est animé | rien n'est animé |
| Grandes polices | bande retirée dès l'échelle 1,3 ; le contenu reprend la place d'aujourd'hui | le motif reste, il ne pousse rien |
| 320 px | bande retirée sous 360 px de large | le motif reste |

```mermaid
flowchart TB
    subgraph ecran [EcranAcces]
        fond[Fond de la charte]
        motif[Nuée ou papier peint<br/>décoratif, sans toucher]
        carte[Carte : champs, bouton, liens]
        pied[Pied : aide, domaine, Changer d'école]
    end
    fond --> motif --> carte --> pied
```

## 5. Fichiers créés ou modifiés

Cette branche, maintenant :

| Fichier | Créé / modifié | Rôle | Taille |
|---|---|---|---|
| `docs/conception/mobile/mob-17-accueil-illustre.md` | créé | ce plan | — |
| `docs/conception/mobile/mob-17/a-adresse-clair.png` | créé | piste A, adresse, clair | 390 × 844 |
| `docs/conception/mobile/mob-17/a-adresse-sombre.png` | créé | piste A, adresse, sombre | 390 × 844 |
| `docs/conception/mobile/mob-17/a-connexion-clair.png` | créé | piste A, connexion, clair | 390 × 844 |
| `docs/conception/mobile/mob-17/a-connexion-sombre.png` | créé | piste A, connexion, sombre | 390 × 844 |
| `docs/conception/mobile/mob-17/b-adresse-clair.png` | créé | piste B, adresse, clair | 390 × 844 |
| `docs/conception/mobile/mob-17/b-adresse-sombre.png` | créé | piste B, adresse, sombre | 390 × 844 |
| `docs/conception/mobile/mob-17/b-connexion-clair.png` | créé | piste B, connexion, clair | 390 × 844 |
| `docs/conception/mobile/mob-17/b-connexion-sombre.png` | créé | piste B, connexion, sombre | 390 × 844 |
| `docs/conception/mobile/mob-17/pictogrammes/*.svg` | créés | les huit dessins | 4 959 octets en tout |

Après le visa, sur une branche `feat/mob-17-accueil-illustre` prise de `origin/feat/mob-ab-c`, et seulement la piste retenue :

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/acces/pictogrammes.js` | créé | les huit dessins en `react-native-svg`, un jeu de tracés, le trait servi par `fill` vide | moins de 200 lignes |
| `mobile/src/acces/Nuee.jsx` ou `PapierPeint.jsx` | créé | la piste retenue, calque décoratif | moins de 150 lignes |
| `mobile/src/auth/Formulaire.jsx` | modifié | un paramètre `decor` facultatif sur `EcranAcces` ; absent, l'écran est celui d'aujourd'hui | reste sous 200 lignes |
| `mobile/src/app/connexion.jsx` | modifié | passe la nuée ou le papier peint, y compris à l'étape du code | — |
| `mobile/src/app/installation.jsx` | modifié | idem, formulaire et confirmation | — |
| `mobile/__tests__/acces-illustrations.test.js` | créé | régression : textes, mot de passe masqué, décor masqué, poids, couleurs | — |

`mot-de-passe-oublie.jsx`, `reinitialiser-mot-de-passe.jsx` et `changer-mot-de-passe.jsx` ne reçoivent pas le paramètre. Rien dans `shared/charte/` : les quatre couleurs existent.

## 6. Données et migration

Aucune donnée, aucune migration, aucune table.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation. L'adresse et le mot de passe suivent le même chemin qu'aujourd'hui. Le mot de passe n'est pas visible au chargement de l'écran. Aucun envoi nouveau (EP-13). Les dessins sont locaux : rien ne part les chercher.

EP-3 : pas d'attente réseau ajoutée. Le supplément de paquet est de l'ordre de 5 Ko. La mesure d'ouverture (moins de 2 s) reste celle de MOB-03 ; la PR de code notera le poids du module.

EP-19 : la borne de 200 Ko du site ne s'applique pas à ces écrans. La mission fixe une borne plus proche : l'APK ne grossit pas de plus de 200 Kio à cause des dessins. Mesure : 4 959 octets.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Reprendre en créant | 14, § 1 | appliquée | dessins originaux ; aucune image tirée d'une autre application |
| M18, le supérieur oublié | 14 | écartée comme contrainte d'écran | ces deux écrans ne nomment ni un niveau ni un type de séance ; ils restent justes pour le supérieur et pour la suite |
| N1, EP-19 | 14 | appliquée dans l'esprit | borne de poids écrite et mesurée, ici sur les dessins plutôt que sur une page du site |
| N3, poids avant téléchargement | 14 | sans objet | rien n'est téléchargé |

Public servi d'abord : l'étudiant qui ouvre l'application, quelle que soit l'école. Rien dans le dessin ne suppose un pays, une devise ou un niveau.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | il ne voit pas ces écrans. Son compte se crée et s'utilise au secrétariat ou sur un poste de l'école, comme aujourd'hui. L'illustration ne retire aucune de ces voies | sans objet sur l'appareil qu'il n'a pas |
| **B. Connexion lente ou coupée** | les dessins sont dans le paquet, 4 959 octets. L'écran s'affiche sans les attendre du réseau. La connexion, elle, a toujours besoin du réseau : inchangée | poids écrit au § 4 ; pas d'adresse nouvelle dans le code, à la PR |
| **C. Ordinateur et projecteur, ou salle sans rien** | ces écrans ne se projettent pas. L'enseignant ne s'en sert pas pour la classe | sans objet |

Aucun pays, aucun fuseau, aucun format de téléphone écrit en dur. L'exemple des maquettes est `planner.exemple.org`, déjà le texte de l'application.

## 8. Tests

Pas de test lancé sur cette branche : il n'y a pas de code. La PR de code devra :

- un test de source : « Votre compte est créé par l'école. », « Changer d'école », le cadre 240 × 88, `secureTextEntry` tant que l'œil n'a pas été pressé ;
- les trois écrans de mot de passe sans `decor` ;
- le calque décoratif absent de l'arbre d'accessibilité ;
- aucune animation dans le calque (`useReducedMotion` n'a rien à court-circuiter tant que la question 3 reste « non ») ;
- les seules couleurs des pictogrammes sont les quatre de la charte citées au § 4 ;
- `pictogrammes.js` sous 200 Kio ;
- la grille du § 9 de `docs/plan/regles-interface.md`, cochée dans la PR, plus un passage à 320 px, à l'échelle 1,3 et 2, en clair et en sombre.

Mesures de cette étape, déjà faites sur les PNG (en-tête du fichier : 390 × 844) et sur les SVG :

| Mesure | Chiffre |
|---|---|
| Maquettes | 8 fichiers, chacun 390 × 844 |
| SVG | 8 fichiers, 4 959 octets |
| Tracés compressés | 814 octets |
| Secondaire clair sur le pire pixel du motif | 4,69:1 |
| Secondaire sombre sur le pire pixel du motif | 6,59:1 |

Les maquettes sont dessinées avec Segoe UI, police du poste. L'application, elle, utilise Inter. Les tailles de texte sont celles de l'échelle du téléphone (28, 18, 17 et 14 px).

## 9. Étapes de livraison

1. Ce plan et les maquettes, sur `doc/mob-17-accueil-illustre`. Visa du chef sur les questions 1 et 2.
2. Branche `feat/mob-17-accueil-illustre` depuis `origin/feat/mob-ab-c`, après relecture de ces fichiers si la branche a bougé. Une seule piste, celle retenue.
3. Pictogrammes, calque, paramètre `decor`, tests. Pas de `suivi.md` sur cette branche-là non plus.
4. Relecture du coordinateur, puis le chef pousse.

## 10. Risques et retour arrière

- La nuée pousse « Se connecter » sous le pli sur un petit écran ou en très grand texte. Parade : questions 4, bande retirée. Revenir au padding d'aujourd'hui suffit.
- Le papier peint fait baisser le contraste. Parade : opacité plafonnée, chiffres au § 8. La baisser encore n'enlève pas le motif, elle le rend plus discret.
- Un pictogramme est pris pour un logo de module. Parade : pas de tuile, objets différents de Planning, Cours et du logo Planner (§ 2 et § 4). Si le chef en refuse un, on le redessine avant le code.
- `Formulaire.jsx` est partagé avec les écrans de mot de passe. Le paramètre est facultatif : sans lui, le rendu est celui d'aujourd'hui. Le test le vérifie.
- Retour arrière : retirer le paramètre `decor`. Aucune donnée à migrer.

## 11. Hors périmètre

- Tout code dans `mobile/` sur cette branche.
- L'animation d'ouverture (`mobile/src/intro/`), le logo Planner, les logos de modules.
- Les écrans après la connexion, et les trois écrans de mot de passe (question 6).
- L'infirmerie (VSC-14 du module Vie scolaire).
- Un logo d'école dessiné par nous : il vient du serveur.
- Une image, un tracé ou un personnage repris d'une autre application.
- Le choix de l'école parmi plusieurs sur une même installation (PLA-10, MOB-04), qui reste reporté.
