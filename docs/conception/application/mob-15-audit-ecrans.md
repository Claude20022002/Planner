# MOB-15 · Audit de design des écrans de l'application mobile (version C) : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D (l'application mobile), ouvert par le chef le 9 déc. |
| Mission | [mob-15-audit-ecrans](../../plan/missions/mob-15-audit-ecrans.md) (branche de coordination du 11 déc. au matin) |
| Décision | chef, 11 déc. : « Refonte des écrans de l'application mobile, MOB-15 » ([decisions.md](../../plan/decisions.md)) |
| Branche | `etude/mob-15-audit-ecrans`, depuis `origin/main` `5331dd22` |
| Taille | M ; **aucun code** |
| Source lue | `origin/feat/mob-ab-c` `34152830` (11 déc., 11 h 05), en lecture seule |
| **Validé** | coordinateur, 11 déc., 13 h 05 (avec ajouts 1 à 4, § 8) |
| **Audit** | fait le 11 déc. ; réponses du chef aux questions 1 à 4 et 6 à 9 au § 15 |

## 1. Objet et critère de « terminé »

Repasser chaque écran de la version C de l'application mobile en designer et en expert UI/UX, puis chaque texte affiché avec **unslop**. Le livrable est ce fichier : une fiche par écran, le tableau des textes, les leçons communes aux versions A, B et C, les lots pour l'agent de Cursor et les questions au chef. L'agent de Cursor applique ensuite, par lots, après M5, le rapprochement avec #488 et les liens de l'école.

**Terminé quand** (fiche de mission) :

1. chaque écran de la version C (§ 2) a sa fiche ;
2. chaque texte affiché est passé par unslop, et le tableau des changements est complet en français et en anglais ;
3. les lots pour Cursor sont prêts à viser, et les questions au chef sont écrites ;
4. `node scripts/verifier-neutre.mjs` et `node scripts/verifier-ton.mjs` passent ; aucune donnée réelle, aucune image de référence dans le dépôt.

## 2. Les écrans de la version C

Relevés dans `mobile/src/app/` de `feat/mob-ab-c` (52 routes) et dans les composants posés par-dessus (introduction, proposition d'alertes, barre d'onglets). Les fiches suivent cet ordre.

| # | Groupe | Écrans (route ou composant) |
|---|---|---|
| G1 | Coque | barre d'onglets en pilule de verre (`navigation/BarreOnglets.jsx`), transitions entre onglets, pile racine (`_layout.jsx`), introduction animée (`intro/IntroPlanner.jsx`) |
| G2 | Entrée | `installation` (adresse de l'école), `connexion`, `mot-de-passe-oublie`, `reinitialiser-mot-de-passe`, `changer-mot-de-passe`, `telephone` (déclarer un téléphone pour l'appel), proposition des alertes au premier lancement (`alertes/PropositionAlertes.jsx`) |
| G3 | Aujourd'hui | onglet `(onglets)/index`, `seance/[id]`, `annonce/[id]`, `evenement/[id]`, `alertes` |
| G4 | Planning | onglet `(onglets)/semaine` : vue semaine, vue mois, détail d'un jour, barre des vues |
| G5 | Études | onglet `(onglets)/etudes`, `cours/index`, `cours/[classe]`, `devoir/[id]`, `questions/[classe]/index`, `questions/[classe]/[fil]`, `questions/[classe]/poser` |
| G6 | Absences et dépôt | `etudes/absences` (frise, diagrammes), `etudes/deposer` (justificatif, M5), `etudes/examens`, `etudes/calendrier` |
| G7 | Documents | `documents/index` (M4 « Mes documents »), `documents/demander`, `demandes/[id]`, `document/[id]` (renvoi), `apercu` (lecteur commun) |
| G8 | Ressources et Bibliothèque | onglet `(onglets)/ressources`, `bibliotheque` (étagères, filtres), `idees/index`, `idee` |
| G9 | Stage | `stage/index`, `stage/offres/index`, `stage/offres/[id]`, `stage/moi/index`, `stage/moi/[id]`, `stage/moi/saisie`, `stage/anciens/index`, `stage/anciens/saisie`, `stage/partager` |
| G10 | Compte | `compte` (photo, carrière, « sur le web », groupe scolarité) |
| G11 | Quiz et jeux (en dernier, chef, 11 déc.) | onglet `(onglets)/scan` et `scanner`, `quiz`, `quiz-direct/[id]`, `jeux`, `jeu-direct/[id]`, `partie/[id]`, `resultats/[id]`, `terminal`, `simulation` |

Un écran que l'agent de Cursor ajoute ou change sur `feat/mob-ab-c` pendant l'audit (M4 en cours, M5 à venir) est relu sur la tête du moment, et la fiche dit laquelle.

## 3. Méthode

Les règles de Planner priment sur chaque skill : là où un skill les contredit, la fiche suit la règle de Planner et le dit.

**Pour chaque écran**, dans cet ordre :

1. **Le besoin** (`conception-mobile`, § 1) : rôle, lieu, réseau, la tâche en un verbe et son objet, l'action principale.
2. **Les règles de Planner** : la grille de relecture d'un écran ([regles-interface.md](../../plan/regles-interface.md), § 9, 14 questions), les règles [B] d'abord ; la charte (`shared/charte/jetons.json`, `mobile/src/theme.js`) ; le [design brief](../../plan/design-brief.md) ; les décisions du chef sur la version C (avenants de `mob-ab-c-version-c.md`).
3. **`conception-mobile`**, § 6 : mouvement et retours, typographie et espace, système, notés de 0 à 3, avec fichier et ligne.
4. **`expo-design-system`** : `references/audit.md` (valeurs en dur, échelle d'espacement, rayons, ombres, composants et leurs états) et les 20 défauts de `references/native-slop.md`. Les recherches se lancent une fois pour toute l'application, puis chaque résultat va à la fiche de son écran ; le score par catégorie (écarts pour 100 lignes) est donné une fois, en tête de l'audit. Le système de la version C est mesuré contre lui-même (la charte, et NativeWind là où l'avenant 2 l'a retenu).
5. **`impeccable`**, sous-commandes `audit` (accessibilité, performance, thème, tailles d'écran, défauts) et `critique` (les dix heuristiques de Nielsen, notées, et les personas), avec `PRODUCT.md` et `DESIGN.md` du dépôt comme contexte.
6. **Les références du chef** (`..\travaux-planner\references-design\`, hors du dépôt) : au 11 déc. le dossier ne contient que sa note. L'audit se fait sans ; si des images arrivent avant la fin, chaque fiche concernée est relue et l'idée reprise est décrite en mots, jamais l'écran (chef, 11 déc.).

**Chaque fiche** donne : ce qui va ; ce qui gêne, avec la règle ou le skill qui le dit ; la proposition (avant et après, en mots ou en schéma texte) ; la gravité (bloquant pour une règle [B], important, finition) ; l'effort (S, M).

**Les textes.** Toutes les chaînes affichées sont lues dans leurs sources : `src/i18n.js`, les `textes.js` des dossiers, `textesInstallation.js`, `justificatifs/textes.fr.js` et `textes.en.js`, et les chaînes qui seraient restées en dur dans les écrans (relevées à part, RI-28). Chacune passe par les règles d'**unslop**, par le ton de Planner ([README](../../plan/README.md), § 5 : « vous », phrases courtes, ni « (s) » ni « pts », le même mot partout) et par RI-24 à RI-26 et RI-31. Le tableau ne liste que les chaînes à changer : clé, ancienne et nouvelle, en français et en anglais. L'arabe n'existe pas dans l'application : son absence devient une leçon commune et une question au chef, sans traduction proposée (chef, 11 déc.).

**Les captures.** Une tentative sur l'émulateur Android du poste, avec les données fictives de la version C ; WebP, poids raisonnable, dans `captures-mob-15/`. Si l'émulateur rame ou échoue, l'audit se fait sur le code, avec des schémas texte, et la fiche le dit (chef, 11 déc.).

## 4. Ordre de travail

1. Ce plan, commité seul, au visa du coordinateur.
2. Les recherches mécaniques sur toute l'application (valeurs en dur, défauts repérables, textes) et la tentative de captures.
3. Les fiches, dans l'ordre du § 2 : G1 et G2 d'abord (la coque et l'entrée se voient sur tous les parcours), G11 en dernier.
4. Le tableau des textes, groupe par groupe.
5. Les leçons communes aux trois versions (textes, couleurs, états vides, erreurs, chargement, mouvement, arabe).
6. Les lots pour Cursor, chacun avec ses fichiers, dans l'ordre ; les questions au chef, numérotées, chacune avec sa proposition.
7. Les deux vérifications (`verifier-neutre.mjs`, `verifier-ton.mjs`), le commit, la fiche de session.

## 5. Fichiers écrits

- `docs/conception/application/mob-15-audit-ecrans.md` (ce fichier, puis l'audit) ;
- `docs/conception/application/captures-mob-15/` (captures fictives, si le poste le permet) ;
- `docs/sessions/2026-12-11-etude-mob-15-audit-ecrans.md` (fiche de session).

Aucun fichier de `mobile/`, ni de `feat/mob-ab-c`, ni `docs/plan/suivi.md`.

## 6. Hors périmètre

- Le code des corrections : l'agent de Cursor l'écrit, par lots, après le choix du chef.
- Les versions A et B, sauf par les leçons communes.
- Les écrans d'enseignant (MOB-02, version B) et le site web.

## 7. Réponses du chef (11 déc., outil de questions)

1. Les écrans de quiz et de jeux sont audités, **en dernier** (G11), avec des fiches plus courtes.
2. Les références manquent : audit sans, relecture des fiches si le chef en dépose avant la fin.
3. Textes en français et en anglais ; l'absence de l'arabe est notée, sans traduction proposée.
4. Captures : une tentative sur l'émulateur, sinon des schémas texte.

## 8. Ajouts du coordinateur au visa (11 déc., 13 h 05)

1. **G6, absences et dépôt** : le socle du lot 2 de VSC-03a arrive sur `main` par #488 (`feat/vsc-03a-mobile`). Après sa fusion, l'agent de Cursor garde la version de `main` pour `mobile/src/justificatifs/**` (`api.js`, `depot.js`, `regles.js`, `textes.js`) et y branche ses écrans. Les textes et la logique de G6 sont donc audités sur `origin/feat/vsc-03a-mobile` (`textes.js`), et non sur `justificatifs/textes.fr.js` et `textes.en.js` de C, appelés à disparaître ; la mise en page de `etudes/absences.jsx` et `etudes/deposer.jsx` est auditée sur C. La fiche dit ce qui dépend de ce rapprochement.
2. **NativeWind** : C est audité contre son propre système ; la contradiction avec la note de Planner du skill `expo-design-system` va en question au chef, avec une proposition, et non en constat bloquant.
3. **Le test `textes-unslop.test.js`**, qui ne lit pas tous les fichiers de textes, entre dans un lot pour Cursor : étendre la liste des fichiers lus, y compris `textes.js` de `mobile/src/justificatifs/`.
4. **Chaque proposition dit si elle vaut pour C seulement ou pour les trois versions** (leçon commune). Les lots pour Cursor ne touchent que des fichiers de `feat/mob-ab-c`, jamais `mobile/src/justificatifs/**` (propriété de la session VSC-03a, sur `main`).

---

# Audit (après le visa du 11 déc.)

Source : `origin/feat/mob-ab-c` `34152830` (`mobile/src` identique à `5719c840`, tête de la branche à la fin de l'audit), et `origin/feat/vsc-03a-mobile` pour les textes et la logique de G6 (ajout 1). Chaque constat porte un numéro (`G4-3`) que les lots du § 13 reprennent.

**Comment lire une fiche.** *Gravité* : **B** bloquant (une règle [B] de [regles-interface.md](../../plan/regles-interface.md) n'est pas tenue), **I** important, **F** finition. *Effort* : S (une demi-journée au plus), M (deux jours au plus). *Portée* : **C** pour la version C seule, **ABC** pour une leçon commune aux trois versions (§ 12).

**Synthèse.** 136 constats sur les 52 routes : 39 bloquants, 49 importants, 48 de finition ; 102 pour C seule (dont 5 qui attendent le rapprochement avec #488), 34 qui valent pour les trois versions. Les bloquants tiennent surtout à quatre habitudes : échec, hors ligne, vide et filtre sans résultat confondus (L3) ; couleurs d'état employées pour des catégories ou des erreurs (L2) ; retraits d'un toucher, sans « Annuler » ni confirmation (L4) ; cibles trop petites et états non lus par le lecteur d'écran (L13). Ce qui tient déjà : les écrans d'accès, l'Aperçu commun, la page Compte en listes groupées, le hors ligne qui donne l'heure de la copie presque partout, et des textes courts qui disent quoi faire. Douze lots pour l'agent de Cursor (§ 13) ; neuf questions (§ 14).

## 9. Mesures sur toute l'application

**Captures.** Non prises. Le 11 déc. vers 13 h 15, l'émulateur du poste (`emulator-5554`) tournait déjà pour une autre session, la mémoire libre était de 0,7 Go sur 11,3 et le processeur à 80 %. Piloter cet émulateur aurait gêné l'autre session, et ses écrans pouvaient montrer des données qui ne sont pas fictives. L'audit est fait sur le code ; les propositions sont décrites en mots ou en schémas texte.

**Références du chef.** Le dossier `references-design` ne contenait que sa note pendant l'audit. Aucune idée n'en est reprise.

**Le système de la version C.** Les écrans sont écrits en classes NativeWind (1 171 attributs `className`), sur un `tailwind.config.js` tiré de la charte pour les couleurs, les rayons et les polices (avenant 2, § 4 bis). Le thème (`src/theme.js`) lit la charte ; `ui/jetonsUi.js` passe ses couleurs à NativeWind et à React Native Paper. L'audit mesure C contre ce système (ajout 2 ; question 1 du § 14).

| Catégorie (`expo-design-system`, `audit.md`, § 2) | Écarts | Pour 100 lignes (19 880) | Lecture | Où |
|---|---|---|---|---|
| Couleurs écrites en dur | 2 (`#fff` dans le lecteur PDF, `#000` de l'ombre iOS de la barre) | 0,0 | sain | `documents/Lecteur.jsx:25`, `navigation/BarreOnglets.jsx:26` |
| Tailles de texte hors charte | 346 classes : `text-base` (16 px, la charte dit 17), `text-xl` 20, `text-2xl` 24, `text-3xl` 30, `text-5xl` 48, `text-xs` 12 ; plus `text-[11px]`, `text-[9px]` et 13 `fontSize` | 1,8 | dérive | partout : `tailwind.config.js` ne reprend pas la famille `typographie` de la charte |
| Espaces hors charte | 467 classes sur des pas de 2, 4, 6, 10, 12, 14 et 20 px ; la charte n'a que 8, 16, 24, 40 et 64 | 2,3 | systémique | partout : l'échelle de la charte est celle du site, sans pas de 4 ni de 12 px utiles au téléphone (question 2) |
| Rayons | 6 rayons écrits à la main ; les 233 classes `rounded-*` viennent de la charte | 0,0 | sain | `GrilleSemaine.jsx:113`, `FriseVerticale.jsx`, `Feuille.jsx:67`, `IntroPlanner.jsx:176`, `Formulaire.jsx:120` |
| Ombres | 1 (iOS seulement) | 0,0 | sain | `BarreOnglets.jsx:26` |
| Durées hors charte (RI-22) | 5 : apparition 150 ms, feuille 220 ms et ressort, rebond des onglets 90 et 110 ms ; l'ouverture animée a son exception du chef (9 déc.) | sans objet | à corriger | `ui/cascade.js:5`, `verre/Feuille.jsx:33`, `navigation/barre.js:45` |
| Propriétés gauche et droite (RI-41 [B]) | 18 classes physiques (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `border-l`, `text-right`) | 0,1 | à corriger | 12 fichiers, listés en G1-5 |

**Les 20 défauts de `native-slop.md`.**

| # | Défaut | Dans C | Suite |
|---|---|---|---|
| 1, 2 | Fenêtre de site, feuille fermée par une croix seule | La feuille (`verre/Feuille.jsx`) monte du bas et se ferme au toucher du fond ou par le retour d'Android, mais ni au glissé, ni par un bouton visible | G1-3 |
| 3 | Émojis en guise d'icônes | aucun | rien |
| 4, 15 | Grand bandeau dégradé, carrousel d'accueil | aucun ; l'ouverture animée (2,4 s, passable d'un appui) est une décision du chef | rien |
| 5 | Barre d'onglets en pilule flottante | oui : décision du chef (avenant 2, § 10, réponse 38) | gardée ; G1-1 et G1-2 la règlent |
| 6 | Police téléchargée partout | Inter : c'est la police de la charte | rien |
| 7 | Tout en cartes | oui : chaque séance, alerte, annonce et rubrique est sa propre carte | G3-6 (leçon L7) |
| 8, 9 | Ombres lourdes, bords gris partout | non | rien |
| 10 | `Alert` pour confirmer | 7 appels ; chacun relu dans sa fiche (RI-07) | G5, G6, G9, G11 |
| 11 | En-tête refait à la main | oui (`board/Ecran.jsx`, `headerShown: false`) : décision du chef (avenant 2, § 10) ; le retour au geste reste actif | gardé ; G1-4 |
| 12 | Même marge de 16 px partout | non : l'écart entre sections (20 à 24 px) dépasse l'écart entre lignes (8 px) | rien |
| 13 | Réduction à l'appui sur tout | oui, 97 % sur toute zone touchable (`ui/Appui.jsx`) : c'est la règle de `conception-mobile`, § 3, qui prime | gardée |
| 14 | Entrée en cascade à chaque visite | non : la cascade ne joue qu'une fois par lancement (`ui/cascade.js`) | rien |
| 17 | Contenu sous l'encoche | non : marges de zone sûre partout | rien |
| 18 | Mode sombre oublié | non : thème clair et sombre tirés de la charte | rien |
| 19 | Roue de chargement entre chaque état | non : squelettes ; mais plusieurs écrans confondent échec, hors ligne et vide | leçon L3 |
| 20 | Clavier qui cache le champ | écrans d'accès protégés (`KeyboardAvoidingView`) ; les autres formulaires sont relus dans leur fiche | G5, G8, G9 |

**Contrastes calculés** (WCAG, sur les couleurs de la charte) :

| Paire | Rapport | Verdict |
|---|---|---|
| texte blanc sur la teinte « vacances » des tuiles de date (`ligne-2` `#1592C9`) | 3,51 | **échoue** pour le mois en 12 px (4,5 exigé) |
| texte blanc sur la teinte « jour férié » (`ligne-3` `#0F8A7E`) | 4,24 | **échoue** pour le mois en 12 px |
| « reporté » en sombre (`#F26322`) sur sa teinte à 13 % | 4,23 | **échoue** (pastille, bandeau d'une séance) |
| « annulé » en sombre (`#FF5A5F`) sur sa teinte à 13 % | 4,42 | **échoue** |
| « confirmé » en clair (`#137D3F`) sur sa teinte à 13 % | 4,35 | échoue s'il sert en petit texte (frise) |
| texte atténué sur le fond, en clair et en sombre | 5,49 et 8,49 | passe |
| erreur (`annule`) sur la carte blanche | 6,78 | passe |

## 10. Fiches par écran

### G1. La coque

**G1-a. Barre d'onglets** (`navigation/BarreOnglets.jsx`, `navigation/barre.js`). *Besoin* : passer d'une tâche à l'autre d'un pouce, à tout moment.

Ce qui va : icône et libellé toujours visibles, en colonnes égales ; rôle `tablist`, chaque onglet a le rôle `tab` et son état choisi ; la pastille de l'onglet actif est pleine, donc lisible sans la couleur (RI-20) ; le mouvement s'arrête sous « réduire les animations » ; aucun retour haptique sur les onglets ; voile presque opaque sur Android, donc texte lisible.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G1-1 | Libellés en 11 px, qui rétrécissent jusqu'à 8,8 px, et agrandissement bloqué à 120 % | RI-23 ; `conception-mobile` § 6 (texte lisible) | 12 px au moins (la taille des libellés d'onglet de Material 3), sans rétrécissement ; agrandissement jusqu'à 130 %, puis libellé sur deux lignes plutôt que coupé | I | S | C |
| G1-2 | Rebond de l'icône en 90 ms puis 110 ms, ressort à dépassement visible | RI-22 (durées de la charte) | Garder le rebond voulu par le chef, sur 120 ms (`duree-rapide`) à l'enfoncement comme à la montée | F | S | C |

**G1-b. Feuille glissée du bas** (`verre/Feuille.jsx`), utilisée par la proposition d'alertes, les filtres de la Bibliothèque et du Stage, le choix du personnage.

Ce qui va : fond assombri qui ferme au toucher ; retour d'Android pris en compte ; poignée dessinée ; verre presque opaque sur Android.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G1-3 | La poignée promet un glissé qui ne ferme rien ; aucune sortie visible, sauf si l'écran posé dans la feuille en ajoute une | `conception-mobile` § 3 (« un bouton Fermer existe toujours ») ; `native-slop` 2 ; RI-08 | Fermeture au glissé vers le bas, avec la vitesse ; et un bouton « Fermer » visible en tête de chaque feuille qui n'a pas déjà « Plus tard » ou « Appliquer » | I | S | ABC |
| G1-4 | Montée en ressort libre (amorti 20, raideur 180) et fond en 220 ms | RI-22 | Fond en 200 ms (`duree`), montée en 320 ms (`duree-lente`) sur la courbe de la charte | F | S | C |

**G1-c. En-tête commun** (`board/Ecran.jsx`) et transitions (`navigation/transitions.js`).

Ce qui va : un titre net sur le fond, rôle d'en-tête ; bouton de retour ou de fermeture de 48 px, à gauche sur les pages de détail ; poussée native et retour au geste sur les pages de détail ; fondu court pour les écrans qui se remplacent ; badge de l'école lu par le lecteur d'écran.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G1-5 | Propriétés physiques dans 12 fichiers : `-ml-3` et `-mr-3` de l'en-tête, `text-right` de la séance en vedette, `ml-4` des filets du Compte, `border-l pl-4` du suivi des demandes, `right-3` de la pastille d'alerte, `mr-1` du bouton « Aujourd'hui », `right-1.5`, `border-l`, `left-0 right-0` de la grille, `pl-3` des blocs de séance, `pl-2.5` et `ml-auto` du devoir, `pl-4 pr-1` du personnage, `right-2 pl-3` des questions de quiz, `right-0.5` des jeux | RI-41 [B] | `-ms-3`, `-me-3`, `text-end`, `ms-4`, `border-s ps-4`, `end-3`, `me-1`, `end-1.5`, `border-s`, `start-0 end-0`, `ps-3`, `ps-2.5`, `ms-auto`, `ps-4 pe-1`, `end-2 ps-3`, `end-0.5` ; puis un test qui refuse ces classes dans `src/` | B | S | ABC |
| G1-6 | Le titre tient sur une ligne (`numberOfLines={1}`) en 30 px : un titre long ou un texte agrandi est coupé | RI-23 | Deux lignes au plus pour le titre d'un écran racine, une pour un détail | F | S | C |

**G1-d. Ouverture animée** (`intro/IntroPlanner.jsx`, `intro/sequence.js`). Ce qui va : exception à RI-22 accordée par le chef (9 déc.), 2,4 s au plus, passable d'un appui, rien si le téléphone demande moins de mouvement, l'application se charge dessous, aucun nom d'école écrit. Aucun constat.

### G2. L'entrée

**G2-a. Adresse de l'école** (`app/installation.jsx`). *Besoin* : un étudiant, au premier lancement, souvent en salle, écrit l'adresse que l'école lui a donnée.

Ce qui va : un champ, un bouton plein, désactivé tant que le champ est vide ; « Arrêter » pendant la vérification (RI-35) ; écran de confirmation avec le logo, le nom et le domaine de l'école avant toute connexion ; la saisie est gardée après une erreur (RI-32) ; « Réessayer » remplace « Continuer » quand le serveur ne répond pas.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G2-1 | L'exemple d'adresse n'est que dans le texte grisé du champ | RI-29 | L'exemple passe dans l'aide sous le champ (`Champ`, prop `aide`), le texte grisé peut rester | I | S | ABC |

**G2-b. Connexion** (`app/connexion.jsx`, `auth/Formulaire.jsx`). *Besoin* : se connecter vite, d'une main, avec un mot de passe remis par l'école.

Ce qui va : carte sobre, libellés au-dessus des champs, œil du mot de passe nommé pour le lecteur d'écran, indicateur dans le bouton pendant l'envoi, une action pleine et des liens secondaires, code de double authentification sur un écran à part, « Changer d'école » sous la carte, « avec Planner » au pied et jamais au rang de l'école.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G2-2 | Toucher « Se connecter » avec un champ vide ne fait rien, sans message ; même chose sur « Mot de passe oublié » et les deux écrans de mot de passe | RI-30, RI-31 ; `impeccable` (heuristique 1, visibilité de l'état) | Bouton désactivé tant qu'il manque une saisie, comme l'écran de l'adresse ; ou, si l'on garde le bouton actif, une erreur sous le champ vide | I | S | ABC |
| G2-3 | Le mot de passe est effacé après tout échec, même quand le réseau seul a manqué | RI-32 [B] | Garder le mot de passe après une erreur de réseau ; ne l'effacer qu'après un refus des identifiants (question 3) | B | S | ABC |
| G2-4 | « Suivant » du clavier sur l'identifiant ne passe pas au mot de passe | `conception-mobile` § 1 (une main) | `onSubmitEditing` donne le focus au champ du mot de passe | F | S | ABC |
| G2-5 | Le message d'erreur est annoncé par `accessibilityLiveRegion`, qui n'existe que sur Android | RI-21 | Annoncer aussi par `AccessibilityInfo.announceForAccessibility` sur iOS | F | S | ABC |

**G2-c. Mot de passe oublié, réinitialisation, premier mot de passe** (`app/mot-de-passe-oublie.jsx`, `app/reinitialiser-mot-de-passe.jsx`, `app/changer-mot-de-passe.jsx`). Ce qui va : réponse neutre du serveur (le compte n'est pas révélé) ; règles du mot de passe sous le champ ; confirmation du mot de passe ; la sortie (« Se déconnecter ») reste offerte au premier accès.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G2-6 | Le texte d'un refus du serveur (lien expiré, mot de passe refusé) est affiché tel quel | RI-24 [B] ; RI-31 [B] | Une clé de traduction par raison de refus que le serveur renvoie, et le texte du serveur seulement en dernier recours | I | S | ABC |
| G2-7 | Les deux mots de passe différents ne se voient qu'à l'envoi | RI-30 | Contrôle à la sortie du champ de confirmation, erreur sous ce champ | F | S | ABC |

**G2-d. Nouveau téléphone pour l'appel** (`app/telephone.jsx`).

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G2-8 | Pendant l'envoi, le bouton montre une barre grise de squelette au lieu d'un indicateur | `conception-mobile` § 4 (« l'indicateur dans le bouton ») | `ActivityIndicator` dans le bouton, comme `Bouton` des écrans d'accès | F | S | C |
| G2-9 | L'erreur s'écrit en orange (`reporte`, la couleur d'avertissement) et le succès en vert, sans annonce | RI-03 ; RI-21 | Erreur en `annule`, avec une icône ; les deux messages en région annoncée | I | S | C |
| G2-10 | Le texte d'erreur du serveur est affiché tel quel | RI-24 [B] | Comme G2-6 | I | S | C |
| G2-11 | Le motif n'a pour exemple que le texte grisé | RI-29 | Exemple en aide sous le champ | F | S | C |

**G2-e. Proposition des alertes** (`alertes/PropositionAlertes.jsx`). Ce qui va : une vraie valeur annoncée avant la fenêtre du système ; « Activer » plein et « Plus tard » ; montrée une fois ; aucune pression (`conception-mobile` § 5). Constat : G1-3 seulement (le glissé de la feuille ne ferme pas).

### G3. Aujourd'hui

**G3-a. Onglet Aujourd'hui** (`app/(onglets)/index.jsx`, `board/Spotlight.jsx`, `accueil/BlocChangements.jsx`, `accueil/BlocAVenir.jsx`). *Besoin* : dans le couloir, savoir en un coup d'œil où et quand est le prochain cours, et ce qui a changé.

Ce qui va : la prochaine séance en tête, salle en 48 px comme un numéro de quai ; l'heure de la dernière mise à jour et l'état hors ligne ; squelette de la forme finale ; erreur avec « Réessayer » ; tirer pour rafraîchir ; une phrase quand il n'y a pas de cours ; les changements avant le reste de la journée ; cascade d'apparition jouée une seule fois.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G3-1 | La pastille « alerte non lue » de la cloche est orange (`reporte`) ; la liste des alertes fait de même, alors que les annonces non lues sont en bleu d'action | RI-03 [B] | Pastille d'alerte non lue en couleur d'action (`accent`) partout ; l'orange reste aux séances reportées | B | S | ABC |
| G3-2 | La cloche annonce « Alertes : 3 » quel que soit le nombre de non lues | RI-21 ; `impeccable` (heuristique 1) | « Alertes, 2 non lues », et « Alertes » seul quand tout est lu | F | S | C |
| G3-3 | Tuiles de date : le mois en 12 px blanc sur la teinte des vacances (3,51) et des jours fériés (4,24) | RI-15 [B] | Texte sombre de la charte (`ecran`) sur ces deux teintes, ou tuile pâle (teinte à 15 %) et chiffres dans la couleur pleine ; ajouter ces paires à `generer.mjs --verifier` | B | S | ABC |
| G3-4 | Pastille de statut de la séance en vedette, et des cartes de séance : « reporté » et « annulé » en sombre sur leur teinte à 13 % (4,23 et 4,42) | RI-15 [B] | Teinte de fond à 20 % ou texte en `texte-sombre` sur fond plein du statut ; à vérifier par `generer.mjs --verifier` | B | S | ABC |
| G3-5 | « Tout voir » des annonces : cible de 32 px | RI-18 [B] | 44 px de haut, ou `hitSlop` qui l'y porte | B | S | C |
| G3-6 | Chaque séance, changement, élément « À venir » et annonce est une carte à part, avec 8 px entre elles : la page devient une pile de cartes | `native-slop` 7 ; `impeccable` (critique, hiérarchie) | Garder la carte pour la séance en vedette ; regrouper chaque section (« Aujourd'hui », « À venir », « Annonces ») dans un seul bloc, lignes séparées par un filet, comme le fait déjà le Compte | F | M | ABC |
| G3-7 | Trois façons de proposer « Réessayer » : lien souligné ici, pilule pleine dans Études, pilule à bord dans le détail d'une séance | RI-27 ; `expo-design-system` (composants) | Un seul composant d'échec (phrase, puis bouton « Réessayer » à bord), réutilisé partout (leçon L3) | I | S | ABC |
| G3-8 | Salle inconnue écrite « – » ; dans l'étiquette lue, « Salle ? » | RI-26 ; texte (§ 11) | « Salle à venir » dans les deux cas | F | S | C |

**G3-b. Détail d'une séance** (`app/seance/[id].jsx`, `seance/*`). Ce qui va : la séance s'affiche tout de suite, chaque bloc charge seul avec ses quatre états ; bandeau teinté et texte pour une séance reportée ou annulée, l'ancienne date barrée ; une seule action pleine (rejoindre la visio, avec le domaine écrit) ; l'heure de la copie hors ligne.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G3-9 | Le titre de l'écran est le code du cours (« INF301 »), le nom vient dessous | RI-24 ; `conception-mobile` § 1 | Titre « Séance », le nom du cours en tête du contenu comme aujourd'hui, le code dans la ligne de détail | F | S | C |
| G3-10 | Échec et hors ligne d'un bloc : texte sans action pour le hors ligne | RI-27 [B] | Le hors ligne dit l'heure de la copie s'il y en a une, sinon « Réessayer » comme l'échec | I | S | C |

**G3-c. Alertes** (`app/alertes.jsx`). Ce qui va : les annonces d'abord, puis les alertes ; toucher une alerte ouvre l'écran qu'elle vise ; marquées lues à l'ouverture.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G3-11 | Toute erreur de lecture est montrée comme « hors ligne », sans « Réessayer » | RI-27 [B] | Distinguer hors ligne (heure de la copie) et échec (phrase et « Réessayer »), avec le composant de G3-7 | B | S | ABC |
| G3-12 | Seules les cinq dernières annonces sont listées, sans accès aux autres | `impeccable` (heuristique 3, contrôle) | « Toutes les annonces » sous la cinquième, vers une liste complète | I | S | C |
| G3-13 | L'étiquette lue d'une alerte ne dit pas si elle est non lue | RI-20 [B] | Ajouter « non lue » à l'étiquette, comme pour les annonces | B | S | C |

**G3-d. Annonce et événement** (`app/annonce/[id].jsx`, `app/evenement/[id].jsx`). Ce qui va : texte sélectionnable, affiche montrée en entier, pièce jointe ouverte dans l'aperçu commun avec son poids ; lieu, programme et date limite en blocs ; « S'inscrire » seulement si l'inscription est ouverte.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G3-14 | Tout échec dit « introuvable », même sans réseau, et sans « Réessayer » | RI-27 [B] | Introuvable (404), hors ligne, échec : trois messages, les deux derniers avec « Réessayer » | B | S | ABC |
| G3-15 | Type de l'événement en capitales (`uppercase`) | RI-26 | Casse normale, en `font-demi` | F | S | C |
| G3-16 | Période écrite « mercredi 2 décembre – vendredi 4 décembre » avec un demi-cadratin écrit dans le code | RI-28 ; unslop 13 | Clé traduite « du {{debut}} au {{fin}} » / « from {{debut}} to {{fin}} » | F | S | C |

### G4. Planning

**G4-a. Onglet Planning** (`app/(onglets)/semaine.jsx`, `semaine/*`). *Besoin* : voir sa semaine ou son mois, retrouver un cours, passer à la semaine suivante.

Ce qui va : trois vues (grille, mois, liste) dans un sélecteur à rôle `tablist`, la vue retenue sur l'appareil ; jours en colonnes et heures en lignes, aujourd'hui marqué, trait de l'heure actuelle (RI-4) ; flèches de 48 px nommées ; bouton « Aujourd'hui » seulement hors de la période actuelle ; bandeau hors ligne avec l'heure ; points des cours, anneau des examens (forme et non couleur seule) ; bilan du mois ; aucun mouvement sur un geste répété.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G4-1 | Vue grille : en cas d'échec, une grille vide, sans message ; ni tirer pour rafraîchir ni « Réessayer » | RI-27 [B] | Au-dessus de la grille, le composant d'échec de G3-7 ; grille vide avec la phrase « Aucun cours cette semaine » quand il n'y a rien | B | S | C |
| G4-2 | Vue liste : l'échec n'a qu'une phrase ; seul le geste de tirer, invisible, recharge | RI-27 [B] | Composant d'échec avec « Réessayer » | B | S | C |
| G4-3 | Bouton « Aujourd'hui » de 32 px de haut, en 12 px | RI-18 [B] | 44 px de haut (ou `hitSlop`), texte en 14 px | B | S | C |
| G4-4 | Cases du mois : 41 px de large sur un écran de 320 px | RI-18 [B] | Marges du calendrier à 8 px au lieu de 16 : 44 px à 320 px | I | S | C |
| G4-5 | Jours de vacances et fériés marqués par la seule teinte de fond | RI-20 [B] | Une légende sous le calendrier (teinte et « jour sans cours ») et une petite icône à la place des points ce jour-là | B | S | C |
| G4-6 | « +2 » des points en 9 px ; heures de la grille en 11 px ; noms des jours en capitales | RI-23, RI-26 | 11 px au moins pour « +2 », 12 px pour les heures ; noms des jours en casse normale | F | S | C |
| G4-7 | Heures de la grille écrites « 8h » dans le code, en français comme en anglais | RI-28 [B] | Format par la traduction : « 8 h » en français, « 8 am » ou « 08:00 » en anglais, au choix du chef (question 4) | I | S | C |
| G4-8 | Sélecteur de vues : segments de 40 px de haut | RI-18 | 44 px | F | S | C |

### G5. Études

**G5-a. Onglet Études** (`app/(onglets)/etudes.jsx`, `ui/LigneMenu.jsx`). *Besoin* : trouver une rubrique de sa scolarité en un toucher. Ce qui va : quatre lignes (Mes cours, Absences, Examens, Calendrier), chacune avec une phrase d'aide lue par le lecteur d'écran ; la ligne Absences disparaît quand le serveur ne la sert pas ; ligne entière touchable, 64 px. Aucun constat propre ; G3-6 vaut aussi ici (une carte par ligne).

**G5-b. Mes cours et l'espace d'un cours** (`app/cours/index.jsx`, `app/cours/[classe].jsx`, `cours/*`). *Besoin* : retrouver un support de cours avant ou pendant la séance, parfois sans réseau. Ce qui va : les quatre états de `EtatsEcran` ; « Nouveau » écrit en texte, pas seulement en couleur ; parties (fil, supports, questions) en onglets dont le choix se lit au fond, à la graisse et au soulignement ; la partie choisie reste dans l'adresse ; supports rangés en étagères, avec format et poids avant l'ouverture (EP-18) ; sondage en boutons radio, réponse anonyme annoncée.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G5-1 | Sur Android, la roue du geste « tirer pour rafraîchir » prend la couleur `cadre`, blanche en thème clair : elle est invisible sur son disque blanc (Mes cours, espace d'un cours, questions de la classe) | RI-15 [B] ; RI-35 | `colors={[couleurs.accent]}`, comme Aujourd'hui et le Planning | B | S | C |
| G5-2 | Espace d'un cours : `refreshing` toujours faux, le geste ne montre aucune attente | RI-35 | Lier `refreshing` à l'état de rechargement | F | S | C |
| G5-3 | Support déjà sur le téléphone marqué d'un « ✓ » que l'étiquette lue ne dit pas | RI-20 [B] ; RI-05 | Étiquette « PDF, sur le téléphone, 2,4 Mo » ; à l'écran, « ✓ » remplacé par une icône de téléchargement fait avec son nom | B | S | ABC |
| G5-4 | Fil du cours : détail séparé par un point médian (« le 3 déc. · Groupe A ») ; partout ailleurs, une virgule | RI-25 (un même usage partout) | Une virgule | F | S | C |
| G5-5 | « Support indisponible » ne propose rien | RI-27 [B] ; RI-34 [B] | Dire pourquoi (hors ligne, fichier retiré) et proposer « Réessayer » ou l'ouverture dans la Bibliothèque | I | S | C |
| G5-6 | Sondage : le texte d'erreur du serveur est affiché tel quel | RI-24 [B] | Clé de traduction par raison (G2-6) | I | S | C |

**G5-c. Devoir en ligne et devoir à rendre en fichier** (`app/devoir/[id].jsx`, `devoir/DevoirFichier.jsx`). *Besoin* : répondre à un devoir, puis le rendre une fois, avant la date limite. Ce qui va : chaque type de question a sa commande (radio, cases, champ, plus et moins, ordre par flèches sans glisser, RI-19) ; confirmation avant de rendre, qui est définitif (RI-07 permet de confirmer l'irréversible) ; après correction, juste et faux avec icône et étiquette lue ; énoncé et copie ouverts dans l'aperçu commun avec leur poids.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G5-7 | Les réponses commencées sont perdues si l'on quitte l'écran, sans avertissement | RI-08 | Brouillon gardé sur le téléphone jusqu'au rendu ; à défaut, avertir au retour quand une réponse a été saisie | I | M | ABC |
| G5-8 | Un échec du rendu s'affiche en haut de l'écran, loin du bouton qu'on vient de toucher ; le bouton se grise sans indicateur | RI-31 [B] ; `conception-mobile` § 4 | Message d'échec juste au-dessus du bouton, réponses gardées (elles le sont) ; indicateur dans le bouton pendant l'envoi | I | S | ABC |
| G5-9 | Plus et moins d'une question à curseur nommés « −1 » et « +1 », en dur | RI-28 [B] ; RI-25 | « Diminuer » et « Augmenter », traduits | I | S | C |
| G5-10 | Réponse attendue écrite avec « → », « / » et « – » produits par le code | unslop 33 ; RI-28 | Ordre écrit « 1. A, 2. B » ; intervalle par une clé « de {{min}} à {{max}} » | F | S | C |
| G5-11 | Devoir en fichier : l'envoi d'une copie n'a ni progression ni « Arrêter » ; sur un réseau lent, il passe 10 s | RI-35 ; EP-18 | Progression en pourcentage sous le bouton, et « Arrêter » au-delà de 10 s | I | M | ABC |

**G5-d. Questions de la classe : liste, fil, poser** (`app/questions/[classe]/*`). Ce qui va : les quatre états, et « hors ligne » montre la copie avec son heure ; filtres de la liste, avec un message propre au filtre vide (RI-27) ; « Charger les suivantes » plutôt qu'un défilement sans fin ; la confidentialité dite en tête ; « Poser une question » toujours visible en bas ; formulaire avec libellés, compteurs, erreurs sous le champ, saisie gardée après un échec ; envoi protégé contre le double toucher ; signalement par boutons radio ; retrait confirmé (irréversible), boutons en verbes.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G5-12 | Filtres de la liste : environ 36 px de haut ; rôle `tablist` avec des enfants de rôle `button` | RI-18 [B] ; RI-05 | 44 px de haut ; enfants de rôle `tab` (ou un groupe de `radio`) | B | S | C |
| G5-13 | Boutons de retour de 44 px, à la couleur `surCadre`, écrits à la main dans chaque écran ; ailleurs, `BoutonEntete` en 48 px | `expo-design-system` (un composant, pas des copies) | `BoutonEntete` partout | F | S | C |
| G5-14 | « Signaler » et « Retirer » au même rang que la lecture, sous la réponse | `impeccable` (heuristique 8, design minimaliste) ; RI-12 | Ces deux actions dans un menu « Plus » de l'en-tête | F | S | C |

### G6. Absences et dépôt, examens, calendrier

**Ce qui dépend du rapprochement avec #488** (ajout 1). Après la fusion de #488, l'agent de Cursor garde la version de `main` pour `mobile/src/justificatifs/**` et y branche `etudes/absences.jsx` et `etudes/deposer.jsx`. Les textes de `main` (`origin/feat/vsc-03a-mobile` `743773d1`, `justificatifs/textes.js`) prévoient déjà plusieurs phrases que les écrans de C n'affichent pas : `intro` (« Cochez une ou plusieurs absences… »), `choisies` (« 2 absences choisies »), `depose` (« Déposé le… »), `absencesCouvertes`, `depot.pourAbsences`, `depot.aide`, `depot.choisi`, `depot.enlever`, `depot.reduction`, `depot.envoi`. Les constats G6-1 à G6-5 se règlent en branchant ces phrases. Les textes eux-mêmes appartiennent à la session VSC-03a : leurs corrections (§ 11.2) lui sont transmises, et aucun lot de Cursor ne les touche (ajout 4).

Deux composants de C seulement, `LigneAbsence.jsx` et `Diagrammes.jsx`, sont rangés dans `mobile/src/justificatifs/`, que `main` n'a pas. L'ajout 4 interdit ce dossier aux lots de Cursor : G6-5 et G6-6 attendent donc que le coordinateur dise où ces deux fichiers vont. Proposition : les déplacer dans `mobile/src/etudes/` au moment du rapprochement (question 5).

**G6-a. Mes absences** (`app/etudes/absences.jsx`, `justificatifs/LigneAbsence.jsx`, `justificatifs/Diagrammes.jsx`). *Besoin* : voir ses absences et justifier celles qui peuvent l'être, avant la date limite. Ce qui va : cinq états distincts (chargement, échec avec « Réessayer », hors ligne, vide, fonction éteinte par l'école) ; chaque absence a une icône et un état écrit (RI-20) ; ligne entière à rôle `checkbox` ; plafond annoncé ; mise en page en colonne sous 360 px ou au texte agrandi deux fois ; retrait confirmé avec « Garder » et « Retirer » ; message après l'envoi.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G6-1 | Rien ne dit qu'il faut cocher les absences : « Joindre un justificatif » n'apparaît qu'après un premier choix | `impeccable` (heuristique 6, reconnaître plutôt que retenir) ; RI-09 | Afficher `intro` en tête de liste (texte de `main`) | I | S | C, après #488 |
| G6-2 | « Joindre un justificatif » est posé au milieu de la page, entre les absences et les dépôts : avec dix absences, il faut défiler pour le trouver | `conception-mobile` § 1 (une action principale, sous le pouce) | Barre fixe en bas dès qu'une absence est cochée : « 2 absences choisies » et le bouton plein | I | S | ABC |
| G6-3 | Un dépôt ne dit ni sa date ni les absences qu'il couvre (« En attente » seul) | RI-13 ; `impeccable` (heuristique 1) | « Déposé le 3 déc., 2 absences », puis l'état ; textes `depose` et `absencesCouvertes` de `main` | I | S | C, après #488 |
| G6-4 | « Retirer » : environ 40 px de haut, écrit comme du texte ; la confirmation n'a qu'un titre | RI-18 [B] ; RI-07 [B] (nommer l'objet et la conséquence) | 44 px ; confirmation avec le texte `confirmerRetrait` de `main` (« Le fichier sera effacé… »), boutons « Garder » et « Retirer le justificatif » | B | S | C, après #488 |
| G6-5 | La case cochée contient une icône de cercle validé dans un carré | `expo-design-system` (composant) | Icône de coche simple | F | S | C |
| G6-6 | Détail d'une absence séparé par « · » | G5-4 | Une virgule | F | S | C |

**G6-b. Joindre un justificatif** (`app/etudes/deposer.jsx`). Ce qui va : trois sources (photo, galerie, PDF) en boutons à bord, un seul bouton plein « Envoyer » ; bouton grisé avec sa raison écrite ; hors ligne dit avant l'envoi ; retour à la liste avec un message ; le fichier temporaire est effacé à la sortie.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G6-7 | L'écran ne rappelle pas quelles absences le justificatif couvre | RI-09 ; RI-13 | En tête : `depot.pourAbsences` (« Pour 2 absences ») et la liste courte des dates | I | S | C, après #488 |
| G6-8 | Le fichier choisi ne montre que son poids, sans moyen de l'enlever | RI-08 | `depot.choisi` et `depot.enlever` de `main` | I | S | C, après #488 |
| G6-9 | L'envoi n'a ni indicateur dans le bouton, ni progression, ni « Arrêter » | RI-35 ; `conception-mobile` § 4 | `depot.reduction` puis `depot.envoi` dans le bouton ; progression au-delà de 1 s, « Arrêter » au-delà de 10 s | I | M | ABC |

**G6-c. Examens** (`app/etudes/examens.jsx`). Ce qui va : à venir puis passés ; convocation (salle, place, heure) sans données personnelles ; les quatre états communs.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G6-10 | « Salle : 12 » est assemblé dans le code avec « ␣:␣ » ; en anglais cela donne « Room : 12 » | RI-28 [B] (le format passe par la traduction) | Clés complètes « Salle : {{salle}} » et « Room: {{salle}} » | I | S | C |
| G6-11 | Heures « 9:00 – 11:00 » avec un demi-cadratin produit par le code | RI-28 ; unslop 13 | Clé « de {{debut}} à {{fin}} » | F | S | C |

**G6-d. Calendrier de l'année** (`app/etudes/calendrier.jsx`, `etudes/FriseVerticale.jsx`, `etudes/couleursFrise.js`). Ce qui va : frise verticale, ouverte sur le mois en cours ; repère « aujourd'hui » ; la nature de chaque période est écrite à côté de sa couleur.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G6-12 | Vacances en vert, jours fériés en orange, examens en rouge : les couleurs d'état servent de catégories | RI-03 [B] | Une seule table « type vers couleur », prise dans la palette des lignes, partagée par la frise et les tuiles de date d'Aujourd'hui (`accueil/aVenir.js`, `couleurType`), qui font déjà ainsi ; le même type a alors la même couleur sur les deux écrans | B | S | ABC |
| G6-13 | Une période s'écrit « 3 déc. – 7 déc. » avec un demi-cadratin produit par le code | RI-28 ; unslop 13 | Clé « du {{debut}} au {{fin}} » (la même que G3-16) | F | S | C |

### G7. Documents

**G7-a. Mes documents** (`app/documents/index.jsx`, M4). *Besoin* : savoir où en est une attestation demandée, et l'ouvrir quand elle est prête. Ce qui va : demandes rangées en « en cours », « prêts », « terminées » ; état écrit, coloré seulement en plus (RI-20) ; copie hors ligne avec son heure ; mise en page en colonne au texte agrandi ; une seule action pleine, « Demander un document ».

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G7-1 | Échec sans copie : une phrase, sans « Réessayer » | RI-27 [B] | Composant d'échec de G3-7 | B | S | ABC |
| G7-2 | « Demander un document » est sous toutes les demandes : avec une longue liste, il sort de l'écran | `conception-mobile` § 1 | Bouton fixe en bas, ou en tête quand la liste est vide | F | S | C |

**G7-b. Demander un document** (`app/documents/demander.jsx`). Ce qui va : modèles en boutons radio avec le délai indicatif ; envoi bloqué hors ligne, et dit pourquoi ; arrivée sur le suivi de la demande créée.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G7-3 | L'échec de lecture des modèles affiche « aucun modèle » | RI-27 [B] | Échec distinct, avec « Réessayer » | B | S | C |
| G7-4 | Le modèle choisi se remplit de la couleur d'action, comme le bouton « Envoyer » : deux pleins à l'écran | RI-01 | Modèle choisi : bord d'action et icône de choix, fond inchangé | I | S | C |
| G7-5 | Erreur d'envoi en orange | RI-03 (comme G2-9) | Couleur `annule` et icône | I | S | ABC |
| G7-6 | Exemple de l'usage dans le seul texte grisé | RI-29 | Exemple en aide sous le champ | F | S | ABC |

**G7-c. Suivi d'une demande** (`app/demandes/[id].jsx`). Ce qui va : frise des étapes avec date et état, ce qu'il reste à faire quand la demande est bloquée, document prêt avec son code de vérification et son poids, retrait refusé hors ligne avec sa raison.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G7-7 | Échec sans copie : « introuvable », même sans réseau | RI-27 [B] | Comme G3-14 | B | S | ABC |
| G7-8 | Le retrait se fait d'un toucher, sans confirmation ni « Annuler » | RI-07 [B] | Si le retrait se défait côté serveur : message « Demande retirée » avec « Annuler » ; sinon, confirmation qui nomme la demande | B | S | C |
| G7-9 | Erreur de retrait en orange | RI-03 | Comme G7-5 | I | S | C |

**G7-d. Aperçu commun** (`app/apercu.jsx`, `documents/Lecteur.jsx`). Ce qui va : poids montré avant tout téléchargement (EP-18) ; progression en pourcentage et « Annuler » ; lecture dans l'application pour PDF et images, « Ouvrir avec » pour le reste ; « disponible hors ligne » dit après le téléchargement. C'est l'écran le plus abouti de l'application.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G7-10 | Bouton grisé sans raison quand la Bibliothèque ne donne pas le poids | RI-31 [B] ; RI-34 [B] | Phrase sous le bouton : le poids est inconnu, le document s'ouvre sur le site ou plus tard | I | S | C |
| G7-11 | Le titre est écrit deux fois, dans l'en-tête et en tête du contenu | `impeccable` (heuristique 8) | Titre court dans l'en-tête (« Document »), titre complet dans le contenu | F | S | C |

### G8. Ressources, Bibliothèque, idées

**G8-a. Onglet Ressources** (`app/(onglets)/ressources.jsx`). Trois lignes (Stage, Idées de projet, Bibliothèque), même composant qu'Études. Aucun constat propre.

**G8-b. Bibliothèque** (`app/bibliotheque.jsx`, `bibliotheque/*`). *Besoin* : trouver un document de cours ou un ancien sujet, le lire hors ligne. Ce qui va : recherche à partir de deux lettres, bouton d'effacement nommé ; filtres dans une feuille qui annonce « Voir 12 documents » ; « Filtres actifs » écrit sur le bouton ; archives à part ; pages suivantes à la demande ; copie hors ligne ; poids et type sur chaque carte.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G8-1 | Recherche ou filtre sans résultat : la même phrase que la Bibliothèque vide | RI-27 [B] | « Aucun document pour « {{terme}} » » avec « Effacer la recherche » ou « Effacer les filtres » | B | S | ABC |
| G8-2 | Échec sans copie : « indisponible », sans « Réessayer » | RI-27 [B] | Composant d'échec de G3-7 | B | S | ABC |
| G8-3 | « Retirer » un dépôt agit d'un toucher, sans confirmation ni « Annuler » ; un échec du retrait affiche « Bibliothèque indisponible » | RI-07 [B] ; RI-31 [B] | Confirmation qui nomme le document (le retrait efface le fichier) ; échec dit sur la carte : « Le document n'a pas été retiré. Réessayez. » | B | S | C |
| G8-4 | Les filtres choisis ne se voient pas sur la page, seulement « Filtres actifs » | RI-09 ; RI-02 | Sous le bouton, une puce par filtre choisi, chacune avec sa croix nommée | I | S | C |
| G8-5 | « Documents » et « Mes dépôts » : rôle `button` | RI-05 | Rôles `tablist` et `tab`, comme le Planning | F | S | C |
| G8-6 | Hors ligne : phrase sans l'heure de la copie | RI-09 | « Copie du 3 déc. à 14 h 10 », comme Aujourd'hui | F | S | C |

**G8-c. Idées de projet et proposer une idée** (`app/idees/index.jsx`, `app/idee.jsx`, `bibliotheque/CarteIdee.jsx`). Ce qui va : carte qui se déplie au toucher, état déplié annoncé ; formulaire avec libellés ; hors ligne, rien ne part et c'est dit.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G8-7 | Un échec de lecture affiche « aucune idée » ; un échec des pages suivantes ne dit rien | RI-27 [B] | Échec distinct avec « Réessayer » | B | S | C |
| G8-8 | « Proposer une idée », l'action de l'écran, est un petit lien à droite du titre de section | RI-01 ; `conception-mobile` § 1 | Bouton plein en bas de l'écran | I | S | C |
| G8-9 | « Retirer » une idée agit d'un toucher | RI-07 [B] | Comme G8-3 | B | S | C |
| G8-10 | Formulaire : une seule erreur, en bas, loin du champ en cause, en orange | RI-31 [B] ; RI-03 | Erreur sous le champ concerné, en `annule` ; rappel en tête si plusieurs | B | S | C |
| G8-11 | Après l'envoi, retour à la liste sans message | RI-13 | « Idée envoyée. Elle paraît dans la Bibliothèque. » (ce que dit le commentaire de rôle de `app/idee.jsx`) | I | S | C |
| G8-12 | Indicateur d'envoi : barre de squelette dans le bouton | `conception-mobile` § 4 | Comme G2-8 | F | S | C |

### G9. Stage

**G9-a. Menu Stage** (`app/stage/index.jsx`). Quatre lignes (Offres, Mon stage, Partager mon stage, Anciens), même composant qu'Études. Aucun constat propre.

**G9-b. Offres et détail d'une offre** (`app/stage/offres/index.jsx`, `app/stage/offres/[id].jsx`, `stage/CarteOffre.jsx`, `stage/PanneauFiltres.jsx`). *Besoin* : trouver une offre qui va à sa filière, la garder, postuler. Ce qui va : recherche, filtres dans une feuille qui donne le nombre d'offres, « Garder » et « Gardée » écrits en toutes lettres avec leur état ; l'un des rares écrans qui distingue liste vide et filtre sans résultat ; hors ligne avec l'heure de la copie ; dans le détail, « Postuler » seul bouton plein, contact sélectionnable, retours d'anciens sous l'offre.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G9-1 | « Réessayer » en lien de texte, quatrième présentation de la même action | RI-27 ; `expo-design-system` (composants) | Composant d'échec de G3-7 | F | S | C |
| G9-2 | Roue de « tirer pour rafraîchir » invisible sur Android | RI-15 [B] | Comme G5-1 | I | S | C |
| G9-3 | Le bouton qui vide la recherche s'annonce « Fermer » | RI-25 ; RI-05 [B] | « Effacer la recherche », comme dans la Bibliothèque | I | S | C |
| G9-4 | Détail : tout échec dit « Cette offre n'existe pas », même sans réseau | RI-27 [B] | Comme G3-14 | B | S | ABC |

**G9-c. Mon stage : liste, convention, saisie** (`app/stage/moi/index.jsx`, `app/stage/moi/[id].jsx`, `app/stage/moi/saisie.jsx`). *Besoin* : déclarer son stage, voir où en est la convention, suivre ses présences. Ce qui va : « Déclarer mon stage » en bouton plein en tête ; statut écrit en mots et motif du refus montré ; dépôt et suppression confirmés en disant la conséquence (« passe en lecture seule », « ne se défait pas ») : RI-07 bien appliqué ; hors ligne, rien ne part et c'est dit ; les refus du serveur sont ramenés à une phrase par champ.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G9-5 | Début et fin se tapent à la main au format AAAA-MM-JJ, avec le clavier de texte | RI-10 ; RI-33 ; `conception-mobile` (formulaires) | Sélecteur de date du téléphone ; la date choisie s'affiche « 3 févr. 2027 » | I | M | C |
| G9-6 | Une seule erreur, en bas du formulaire, loin du champ qu'elle nomme, en orange (même chose dans `anciens/saisie.jsx`) | RI-31 [B] ; RI-03 | Erreur sous le champ en cause, en `annule` ; rappel en tête du formulaire | B | S | C |
| G9-7 | Jalons et demi-journées : la date s'affiche telle que le serveur l'envoie | RI-33 | Date courte du téléphone (« 11 déc. »), dans la langue choisie | I | S | C |
| G9-8 | Suivi : une ligne de texte par demi-journée (« date, Matin, Absent, motif »), à la suite | L7 (§ 12) ; `impeccable` (hiérarchie) | Liste groupée par semaine ; l'état en mot et en icône ; taux de présence en tête | I | M | C |
| G9-9 | « Stage » et « convention » pour la même chose : titre « Mon stage », vide « Aucune convention », confirmations « la convention » | RI-25 | Question 6 (§ 14) | F | S | C |
| G9-10 | Erreur d'action (dépôt, suppression) en orange | RI-03 | Comme G7-5 | I | S | C |
| G9-11 | Indicateur d'envoi : barre de squelette dans le bouton | `conception-mobile` § 4 | Comme G2-8 | F | S | C |

**G9-d. Partager mon stage** (`app/stage/partager.jsx`). *Besoin* : laisser un retour utile aux suivants, en sachant qui le lira. Ce qui va : libellés visibles au-dessus des champs ; accord de publication séparé, en toutes lettres ; photo réduite sur le téléphone, avec son poids et une aide qui le dit ; message de réussite.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G9-12 | « Publier » reste grisé sans dire pourquoi : 20 caractères au moins dans le retour, une note, l'accord | RI-31 [B] ; RI-34 [B] | Bouton actif ; au toucher, chaque manque dit sous son champ ; aide « 20 caractères au moins » et compteur sous le retour | B | S | C |
| G9-13 | Note en étoiles : le groupe s'annonce « réglable » sans pouvoir se régler ; aucune étoile ne dit qu'elle est choisie | RI-05 [B] ; `expo-design-system` (accessibilité) | Actions d'augmentation et de diminution sur le groupe, ou rôle `radio` avec l'état coché par étoile | B | S | C |
| G9-14 | L'interrupteur « Stage rémunéré » n'a pas de nom accessible (le texte voisin ne lui est pas lié) | RI-05 [B] | Nom accessible, comme l'interrupteur d'accord juste en dessous | B | S | C |
| G9-15 | Interrupteurs en vert `confirme` (aussi dans `anciens/saisie.jsx` et `compte.jsx`) | RI-03 [B] | Couleur `accent` pour un interrupteur ouvert ; le vert reste aux états | I | S | ABC |
| G9-16 | Après la publication, l'écran se ferme seul au bout de 1,2 s | RI-13 ; `impeccable` (contrôle de l'utilisateur) | Retour immédiat au menu Stage, avec le message « Retour publié. Il paraît dans la Bibliothèque. » | F | S | C |
| G9-17 | Sous la photo, sa taille en pixels (« 1080 × 720 px ») | RI-24 [B] | Retirer ; le poids suffit | I | S | C |

**G9-e. Réseau des anciens et sa fiche** (`app/stage/anciens/index.jsx`, `app/stage/anciens/saisie.jsx`). Ce qui va : retrait de sa fiche confirmé ; « Ma fiche » en tête avec « Modifier » et « Retirer » ; filières en puces avec leur état ; pages suivantes à la demande ; accord séparé et nom complet au choix.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G9-18 | Trois champs dont le libellé n'est que le texte grisé (Recherche, Promotion, Secteur), puis « Chercher » en lien ; la filière s'applique tout de suite, le reste seulement après « Chercher » | RI-29 ; RI-02 ; RI-09 | Recherche avec la touche « Rechercher » du clavier ; promotion, filière et secteur dans une feuille de filtres comme celle des Offres, avec « Voir 12 anciens » | I | M | C |
| G9-19 | Annuaire vide et recherche sans résultat donnent la même phrase | RI-27 [B] | Deux phrases ; la seconde avec « Effacer les filtres » | B | S | C |
| G9-20 | Échec : « Réessayez » dans la phrase, sans bouton | RI-27 [B] | Composant d'échec de G3-7 | B | S | C |
| G9-21 | Pendant le retrait, une barre de squelette paraît en bas de la liste, loin du bouton | `conception-mobile` § 4 | Indicateur dans le bouton « Retirer » | F | S | C |
| G9-22 | Filière et situation : rôle `button` avec `selected` | RI-05 | Rôle `radio` dans un groupe `radiogroup` | F | S | C |
| G9-23 | La fiche déjà publiée s'ouvre sous le titre « Paraître dans l'annuaire » | RI-25 | « Modifier ma fiche » quand elle existe | F | S | C |

### G10. Compte

**G10-a. Page Compte** (`app/compte.jsx`, `compte/PhotoProfil.jsx`, `compte/GroupeCarriere.jsx`, `compte/GroupeSurLeWeb.jsx`, `documents/GroupeScolarite.jsx`). *Besoin* : régler l'application une fois, retrouver ses documents personnels, se déconnecter. Ce qui va : groupes en listes à filet, la forme que demande L7 ; langue et thème en vrais boutons radio dans un groupe nommé ; interrupteurs nommés ; liens web marqués d'une icône de lien externe, pas d'un chevron ; photo gardée sur le téléphone et dite comme telle ; « Se déconnecter » seul, en bas, en rouge ; numéro de version.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G10-1 | « Retirer » le CV, le lien LinkedIn ou la photo agit d'un toucher ; le CV et la photo sont effacés du téléphone | RI-07 [B] | Message « CV retiré » avec « Annuler » le temps du message (le fichier n'est effacé qu'après) ; à défaut, confirmation qui nomme le fichier | B | S | C |
| G10-2 | Les erreurs (CV qui n'est pas un PDF, lien invalide, photo refusée, calendrier) s'écrivent en gris, comme une aide | RI-31 [B] ; RI-20 [B] | Couleur `annule` et icône, sous l'action en cause | B | S | C |
| G10-3 | Alertes : si le téléphone refuse la permission, l'interrupteur revient à « non » sans un mot | RI-34 [B] ; RI-13 | Phrase sous l'interrupteur : « Les alertes sont coupées dans les réglages du téléphone », avec « Ouvrir les réglages » | I | S | C |
| G10-4 | La photo se change en touchant le rond ; rien ne le dit | RI-06 ; `conception-mobile` (ce qui se touche se voit) | Ligne « Changer la photo » sous le nom, à côté de « Retirer » | F | S | C |
| G10-5 | Champ LinkedIn : seul l'exemple grisé tient lieu de libellé | RI-29 | Libellé « Profil LinkedIn » au-dessus ; l'exemple dans l'aide | F | S | C |
| G10-6 | Le seul bouton plein de la page est « Ajouter au calendrier », une action qu'on fait une fois | RI-01 ; `impeccable` (hiérarchie) | « Ajouter au calendrier » en ligne de liste avec son aide, comme « Mot de passe » | F | S | C |
| G10-7 | Titres de groupe (« Langue », « Carrière », « Sur le web ») sans rôle de titre ; le premier groupe n'en a pas | RI-05 ; `expo-design-system` (accessibilité) | Rôle `header` sur chaque titre ; titre « Alertes » au premier groupe | F | S | C |
| G10-8 | Retour en chevron ici, en flèche dans les autres écrans poussés | RI-25 (un même signe pour une même chose) | Même icône de retour partout (celle de `board/Ecran.jsx`) | F | S | C |
| G10-9 | Filets décalés par `ml-4` (ici et dans les groupes) | RI-41 [B] | `ms-4` | I | S | C |
| G10-10 | Langue : français et anglais seulement | RI-28 [B] | L9 et question 7 (§ 14) | B | M | ABC |
| G10-11 | Interrupteurs en vert `confirme` | RI-03 [B] | Comme G9-15 | I | S | ABC |

### G11. Quiz et jeux (fiches courtes, en dernier)

**G11-a. Scanner** (onglet `(onglets)/scan.jsx`, qui renvoie à `app/scanner.jsx`). *Besoin* : signer sa présence ou entrer dans un quiz en visant le QR du tableau, vite, debout dans la salle. Ce qui va : la permission de la caméra est demandée, puis, si elle est refusée pour de bon, « Ouvrir les réglages » ; cadre de visée et consigne ; résultat annoncé, avec icône, phrase et détail de la séance ; « Changer de téléphone » proposé quand le refus vient de l'appareil.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G11-1 | Un refus montre le message du serveur tel quel (`e.message`) ; de même dans le quiz en direct (`quiz/useDirect.js`) et le jeu collectif (`app/jeu-direct/[id].jsx`) | RI-24 [B] ; L10 (§ 12) | Une clé de texte par cause connue ; une phrase générique sinon | I | S | ABC |
| G11-2 | Échec en orange `reporte` | RI-03 | `annule` et l'icône d'alerte | I | S | C |
| G11-3 | Heures de la séance reçue écrites sans passer par le format d'heure de l'application | RI-33 | Même format que le Planning (question 4) | F | S | C |
| G11-4 | Bandeau de consigne placé par `left-4 right-4` | RI-41 [B] | `start-4 end-4` | I | S | C |

**G11-b. Quiz dans l'application et partie citée par une alerte** (`app/quiz.jsx`, `quiz/QuestionPartie.jsx`, `quiz/QuizFerme.jsx`, `app/partie/[id].jsx`). Ce qui va : quitter demande confirmation, à bon droit (on perd sa place dans la partie) ; capture d'écran bloquée pendant la partie ; formes identiques à celles du projecteur ; quiz éteint pour l'école dit à part.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G11-5 | Confirmation de sortie : le bouton rouge dit « Fermer » | RI-25 ; RI-07 [B] | « Quitter la partie », comme le titre de la confirmation | F | S | C |
| G11-6 | Partie citée par une alerte : tout échec dit « partie terminée », même sans réseau | RI-27 [B] | Comme G3-14 | B | S | C |

**G11-c. Quiz en direct** (`app/quiz-direct/[id].jsx`, `quiz/ReponseDirect.jsx`). Ce qui va : « Question {{n}} sur {{total}} », temps restant annoncé et passé en orange dans les cinq dernières secondes (un état, pas un décor), « Valider » de 56 px de haut, réponse envoyée annoncée, bonne réponse montrée ensuite.

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G11-7 | « Réponse envoyée », le prénom (Activités) et le score (Résultats) s'écrivent dans les couleurs de la scène du personnage, posées en style direct, hors charte ; leur contraste n'est vérifié nulle part | RI-15 [B] ; `expo-design-system` (jetons) | Couleurs des scènes dans `jetons.json`, avec leurs paires de contraste dans le test de la charte | I | M | C |

**G11-d. Activités, jeu collectif, Terminal, simulation, résultats** (`app/jeux.jsx`, `app/jeu-direct/[id].jsx`, `app/terminal.jsx`, `app/simulation.jsx`, `app/resultats/[id].jsx`). Ce qui va : activités groupées par module, « Quiz en cours » écrit en mots avec sa pastille ; code de la partie affiché ; résultats avec podium et équipes ; simulation avec « Réessayer ».

| N° | Ce qui gêne | Règle ou skill | Proposition | Gravité | Effort | Portée |
|---|---|---|---|---|---|---|
| G11-8 | Jeu collectif : le champ de réponse n'a que son texte grisé pour libellé | RI-29 | Libellé visible au-dessus | F | S | C |
| G11-9 | Terminal : les pastilles de défi sont des `Pressable` nus, sans le retour au toucher d'`Appui` | `conception-mobile` § 4 | `Appui` | F | S | C |
| G11-10 | Terminal : si la progression ne se charge pas, les défis réussis paraissent à faire, sans un mot | RI-27 [B] | Phrase discrète « Progression non chargée » avec « Réessayer » | I | S | C |
| G11-11 | Activités : retour en chevron | RI-25 | Comme G10-8 | F | S | C |

## 11. Textes

**Méthode.** `unslop` sur chaque texte montré, en français et en anglais : `src/i18n.js` (clés `app.*`), les dix fichiers `*/textes.js`, `textesInstallation.js` et `documents/demandes.js` de C ; `justificatifs/textes.js` de `origin/feat/vsc-03a-mobile` pour G6 (ajout 1).

**Ce qui va.** Les textes de C sont bons : phrases courtes, à la voix active, qui disent presque toujours la cause et quoi faire ; aucun tiret long, aucun point d'exclamation, aucun émoji, aucun « Impossible de ». Les écarts tiennent en quatre familles : l'anglais, plus court que le français, perd souvent la solution ; un mot du code (« serveur ») ; deux mots pour une même chose, ou un mot pour deux ; un refus qui ne dit pas quoi faire (RI-34).

### 11.1 Textes de C à changer (lot 7, § 13)

Seules les chaînes qui changent sont listées. « inchangé » : la chaîne de cette langue reste telle quelle.

| Clé | Français, avant | Français, après | Anglais, avant | Anglais, après | Constat |
|---|---|---|---|---|---|
| `app.compte.agendaErreur` | Impossible pour le moment : réessayez une fois connecté à Internet. | Le calendrier n'a pas été ajouté. Réessayez avec une connexion Internet. | Not possible right now: try again once you are online. | The calendar wasn't added. Try again when you're online. | Tournure que le test de C interdit sous une autre forme (« Impossible de ») ; l'objet manque |
| `app.semaine.horsLigne` | inchangé | inchangé | No connection to the server: copy saved on {{heure}}. | Offline: copy saved at {{heure}}. | « server » : mot du code (RI-24) |
| `cours.horsLigne` (`cours/textes.js`) | Pas de connexion au serveur. Dernière mise à jour à {{heure}}. | Hors connexion : liste mise à jour à {{heure}}. | No connection to the server. Last updated at {{heure}}. | Offline: list updated at {{heure}}. | Même chose ; même tournure que les autres « Hors connexion » |
| `app.seance.horsLigne` | Hors connexion : à voir quand le réseau revient. | Hors connexion : s'affiche quand le réseau revient. | inchangé | inchangé | « à voir » se lit comme « à décider » |
| `app.seance.erreur` | Cette partie n'a pas pu s'afficher. | Ce bloc n'a pas pu s'afficher. Réessayez. | This part could not be loaded. | This section couldn't load. Try again. | « partie » désigne aussi une partie de quiz (RI-25) ; pas de solution |
| `app.espaces.indisponible` | Pas disponible pour le moment. | Cet espace ne répond pas pour le moment. Réessayez dans un instant. | Unavailable for now. | This space isn't responding right now. Try again in a moment. | Ni objet ni solution |
| `app.bibliotheque.vide` | inchangé | inchangé | No document for now. | No documents yet. | Anglais maladroit |
| `app.idees.vide` | inchangé | inchangé | No idea for now. | No project ideas yet. | « No idea » se lit « aucune idée » au sens familier |
| `app.anciens.vide` | Aucune fiche pour cette recherche. | voir G9-19 : deux clés, `vide` « Personne n'est encore dans l'annuaire. » et `aucunResultat` « Aucune fiche pour cette recherche. » | No profile for this search. | `vide` « No one is in the directory yet. » ; `aucunResultat` « No profiles match this search. » | RI-27 [B] |
| `app.stage.erreur` | inchangé | inchangé | Could not send. Check the fields. | Your review wasn't sent. Check what you filled in, then try again. | L'anglais perd l'objet |
| `app.stage.consentement` | J'accepte que ce retour soit publié dans la bibliothèque, visible des étudiants de l'école. | J'accepte que ce retour soit publié dans la Bibliothèque, visible des étudiants de l'école. | … published in the library, … | … published in the Library, … | Nom de la rubrique (décision du 11 oct.) |
| `app.annonces.introuvable` | inchangé | inchangé | Announcement not found. | This announcement no longer exists. | Le français dit déjà mieux |
| `app.jeux.erreur` | inchangé | inchangé | Activities unavailable for now. | Activities aren't responding right now. Try again later. | Solution perdue en anglais |
| `app.resultats.erreur` | inchangé | inchangé | Results unavailable. | Results couldn't load. Try again in a moment. | Idem |
| `app.sessionJeu.erreur` | inchangé | inchangé | Session unavailable for now. | This game isn't responding right now. Try again in a moment. | « Session » ne dit pas « jeu » ; solution perdue |
| `app.devoirs.erreur` | inchangé | inchangé | Assignment unavailable for now. | This assignment won't open right now. Try again later. | Solution perdue |
| `app.appel.ok` | inchangé | inchangé | Attendance recorded | Attendance recorded. | Point final, comme les autres |
| `app.quiz.quitter` (bouton) | voir G11-5 : nouvelle clé `quitterBouton` « Quitter la partie » | | | `quitterBouton` « Leave the game » | RI-25 |
| `invalide` (`documents/demandes.js`) | La demande n'est pas acceptée. | La demande n'a pas été acceptée : une information manque ou n'est pas valide. Vérifiez-la, puis réessayez. | The request is not accepted. | The request wasn't accepted: some information is missing or not valid. Check it, then try again. | RI-34 [B] : ni la règle ni la solution |
| `trop` (`documents/demandes.js`) | Cinq demandes en cours au plus. | Vous avez déjà cinq demandes en cours. Attendez qu'une soit prête pour en faire une autre. | Five open requests at most. | You already have five open requests. Wait until one is ready before making another. | RI-34 [B] : la solution manque |
| `anonymise` (`documents/demandes.js`) | Ce compte ne peut plus faire de demande. | Ce compte ne peut plus faire de demande. Adressez-vous à la scolarité. | This account can no longer make a request. | This account can no longer make requests. Contact the registrar's office. | RI-34 [B] |
| `app.anciens.paraitre` (titre de la saisie) | voir G9-23 : nouvelle clé `modifierFiche` « Modifier ma fiche » | | | `modifierFiche` « Edit my profile » | RI-25 |
| `app.compte.photoChanger` (nouvelle clé, G10-4) | | Changer la photo | | Change photo | RI-06 |

**Vocabulaire à unifier** (RI-25 : un même mot pour une même chose).

- *E-mail et courriel* : « e-mail » dans les écrans d'accès (8 fois), « courriel » dans la convention et les offres (5 fois). Proposition : « e-mail » partout, le mot des écrans que tout étudiant voit en premier.
- *Stage et convention* : question 6.
- *Partie* : réservé aux parties de quiz et de jeu ; ailleurs « bloc » (voir `app.seance.erreur`).

**Masculin générique.** Une douzaine de phrases s'adressent à l'étudiant au masculin : « vous êtes présent » (`app.appel.ok`), « déjà noté présent » (`app.appel.deja`), « Vous êtes prêt » (`app.quiz.attenteEnseignant`, `app.direct.pret`), « Une fois sorti » (`app.quiz.quitterAide`), « Soyez prévenu » (`app.compte.notificationsAide`), « vous êtes prévenu ici » (`app.jeux.vide`), « une fois connecté » (`app.compte.agendaErreur`, réglé plus haut), « Vous êtes connecté » (`textesInstallation.js`), « Vous serez déconnecté » (`auth/textes.js`). C'est un choix de ton : question 8. Si la réponse est oui, des tournures neutres, sans point médian, suffisent : « C'est noté : votre présence est enregistrée. » ; « Votre présence était déjà notée. » ; « Tout est prêt. Le quiz démarre dès que votre enseignant le lance. » ; « Si vous quittez, vous ne pourrez plus revenir dans cette partie. » ; « Recevez une alerte quand un cours est déplacé, annulé ou change de salle. » ; « Votre session est ouverte. Déconnectez-vous d'abord pour changer l'adresse de l'école. » ; « La déconnexion se fera sur tous vos appareils. »

**Le test des textes.** `mobile/__tests__/textes-unslop.test.js` parcourt `src/` et ne lit que les fichiers nommés `i18n.js`, `textesInstallation.js` ou `textes.js`. Il ne voit donc ni `documents/demandes.js`, ni `justificatifs/textes.fr.js` et `textes.en.js` de C ; il ne cherche que les tirets longs et « Impossible de ». Après le rapprochement avec #488, il lira `justificatifs/textes.js` de `main` et échouera sur sa clé `erreur` (« Impossible de charger vos absences. ») tant que la correction du § 11.2 n'est pas faite : le coordinateur règle l'ordre (question 5). Le lot 7 l'étend (ajout 3) : `documents/demandes.js` et tout fichier de textes ; « Impossible » sous toutes ses formes ; « serveur » et « server » ; point final des phrases d'erreur.

### 11.2 Textes de G6 pour la session VSC-03a (hors lots de Cursor)

Ces chaînes sont dans `mobile/src/justificatifs/textes.js` de `origin/feat/vsc-03a-mobile` (`743773d1`). Le coordinateur les transmet à la session VSC-03a (ajout 4).

| Clé | Avant | Après | Constat |
|---|---|---|---|
| `erreur` (FR) | Impossible de charger vos absences. | Vos absences n'ont pas pu être chargées. Réessayez. | Le test de C l'interdit ; pas de solution |
| `erreur` (EN) | Your absences couldn't be loaded. | Your absences couldn't be loaded. Try again. | Même solution qu'en français |
| `delaiDepasse`, `erreurs.delaiDepasse` (FR) | … : voyez la scolarité. | … : adressez-vous à la scolarité. | « voyez » se lit « regardez » |
| `depot.aide` (FR) | … tant que vous n'appuyez pas sur « Envoyer ». | … tant que vous n'appuyez pas sur « Envoyer le justificatif ». | Le bouton s'appelle « Envoyer le justificatif » (RI-25) |
| `depot.aide` (EN) | … until you tap "Send". | … until you tap "Send the note". | Idem |
| `erreurs.pdfActif` (FR) | Ce PDF contient un élément actif. Enregistrez-le de nouveau sans, ou envoyez une photo. | Ce PDF contient du contenu actif (un script, par exemple). Enregistrez-le de nouveau sans, ou envoyez une photo. | « élément actif » : mot du code (RI-24) |
| `erreurs.pdfActif` (EN) | This PDF contains an active element. … | This PDF contains active content (a script, for example). … | Idem |
| `erreurs.refuse` (FR) | Le fichier a été refusé : son contenu ne correspond pas à son type. | Le fichier a été refusé : ce n'est pas vraiment un PDF ou une image. Choisissez un autre fichier. | Jargon ; la solution manque (RI-34) |
| `erreurs.refuse` (EN) | The file was refused: its content doesn't match its type. | The file was refused: it isn't really a PDF or an image. Choose another file. | Idem |

## 12. Leçons communes aux versions A, B et C

Chaque leçon vient d'un défaut vu dans C, qui tient au socle commun ou à une habitude, et qu'A et B risquent donc aussi. A et B ne sont pas audités ici : leurs sessions relisent leurs écrans avec ces leçons.

| N° | Leçon | Règles | Constats de C |
|---|---|---|---|
| L1 | Tailles de texte et espaces viennent de la charte, par la configuration de l'outil de style (`tailwind.config.js` pour C) ; aucune taille ni aucun pas hors de l'échelle | RI-15, RI-23 ; `expo-design-system` | § 9 ; G1-1, G4-6 ; questions 1 et 2 |
| L2 | Les couleurs d'état (`confirme`, `reporte`, `annule`) ne marquent que des états. Les catégories (vacances, examens, types d'événement) prennent la palette des lignes, par une seule table « type vers couleur » partagée. Une erreur est en `annule` avec une icône, jamais en orange. Un interrupteur ouvert, une pastille « non lu » et la roue de rafraîchissement sont en `accent` | RI-03 [B], RI-15 [B], RI-20 [B] | G2-9, G3-1, G3-3, G3-4, G4-5, G5-1, G6-12, G7-4, G7-5, G9-15, G10-2, G11-2, G11-7 |
| L3 | Un seul composant d'échec (phrase, puis bouton « Réessayer » à bord), réutilisé partout. Cinq états toujours distincts : chargement ; échec avec « Réessayer » ; hors ligne avec l'heure de la copie ; vide avec l'action utile ; filtre sans résultat avec « Effacer les filtres ». « Introuvable » seulement quand le serveur l'a dit | RI-27 [B] | G3-7, G3-10, G3-11, G3-14, G4-1, G4-2, G7-1, G7-3, G7-7, G8-1, G8-2, G8-7, G9-1, G9-4, G9-19, G9-20, G11-6, G11-10 |
| L4 | Retirer ou supprimer : « Annuler » dans le message de fin quand l'action se défait (un fichier du téléphone peut n'être effacé qu'après le message) ; sinon une confirmation qui nomme l'objet et la conséquence, avec un bouton qui dit le verbe | RI-07 [B], RI-25 | G6-4, G7-8, G8-3, G8-9, G10-1, G11-5 |
| L5 | Une erreur de formulaire s'écrit sous le champ en cause, en `annule` avec une icône, et dit comment corriger ; un rappel en tête quand il y en a plusieurs ; la saisie est gardée. Un bouton n'est jamais grisé sans que la raison se lise | RI-29 à RI-32 [B], RI-34 [B] | G2-2, G2-3, G2-7, G8-10, G9-6, G9-12, G7-10 |
| L6 | Un envoi montre un indicateur dans son bouton (et non une barre de squelette) ; un envoi de fichier montre sa progression et « Arrêter » | RI-35 ; `conception-mobile` § 4 | G2-8, G5-11, G6-9, G8-12, G9-11, G9-21 |
| L7 | Des listes groupées, lignes séparées par un filet, plutôt qu'une pile de cartes ; la carte reste à l'objet en vedette | `native-slop` 7 ; `impeccable` | G3-6, G9-8 ; le Compte montre la forme |
| L8 | Propriétés logiques seulement (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `border-s`), et un test qui refuse les classes physiques | RI-41 [B] | G1-5, G10-9, G11-4 |
| L9 | Tout texte montré existe en français, en anglais et en arabe ; C n'a pas l'arabe | RI-28 [B] | G10-10 ; question 7 |
| L10 | Un message du serveur ne s'affiche jamais tel quel : une clé de texte par cause connue, une phrase générique sinon | RI-24 [B], RI-28 [B] | G2-6, G2-10, G5-6, G11-1 |
| L11 | Le libellé est visible au-dessus du champ ; l'exemple va dans l'aide, jamais seul dans le texte grisé | RI-29 | G2-1, G2-11, G7-6, G9-18, G10-5, G11-8 |
| L12 | Dates, heures et périodes passent par une clé de traduction (« du {{debut}} au {{fin}} ») et un seul format par langue ; jamais un séparateur posé dans le code | RI-28 [B], RI-33 | G3-16, G4-7, G6-10, G6-11, G6-13, G9-7, G11-3 ; question 4 |
| L13 | Cibles de 44 px au moins, ou une zone de toucher qui les y porte ; rôles exacts (`tab`, `radio`, `header`) et état lu (« non lue », « sur le téléphone ») | RI-05 [B], RI-18 [B], RI-20 [B] | G3-5, G3-13, G4-3, G4-8, G5-3, G5-12, G8-5, G9-13, G9-14, G9-22, G10-7 |

## 13. Lots pour l'agent de Cursor

Dans l'ordre proposé. Chaque lot reste dans les fichiers de `feat/mob-ab-c` et ne touche jamais `mobile/src/justificatifs/**` (ajout 4). Chaque correctif garde son test de régression (AGENTS.md, point 8). Un lot qui attend une réponse du chef le dit ; ses autres constats partent sans attendre.

| Lot | Objet | Constats | Fichiers (de `mobile/src/`, sauf mention) | Test demandé | Effort | Attend |
|---|---|---|---|---|---|---|
| 1 | Un composant d'échec et cinq états distincts (L3) | G3-7, G3-10, G3-11, G3-14, G4-1, G4-2, G5-5, G7-1, G7-3, G7-7, G8-1, G8-2, G8-6, G8-7, G9-1, G9-4, G9-19, G9-20, G11-6, G11-10 | nouveau composant dans `ui/` ; `board/Ecran.jsx` ; `accueil/`, `semaine/`, `seance/` ; écrans de `app/` cités dans ces constats | le composant rend chacun des cinq états ; « introuvable » seulement sur une réponse 404 | M | rien |
| 2 | Couleurs d'état réservées aux états (L2) | G2-9, G3-1, G3-3, G3-4, G4-5, G5-1, G6-12, G7-4, G7-5, G7-9, G9-2, G9-10, G9-15, G10-2, G10-11, G11-2, G11-7 | `accueil/aVenir.js`, `etudes/couleursFrise.js` (une seule table) ; `board/Spotlight.jsx` ; `semaine/` ; `auth/Formulaire.jsx` ; `app/compte.jsx`, `compte/` ; `app/stage/` ; `app/scanner.jsx` ; écrans de `app/` cités | la frise et les tuiles de date donnent la même couleur au même type, prise dans la palette des lignes ; aucune couleur d'état dans cette table | M | question 9 pour G11-7 |
| 3 | Propriétés logiques (L8) | G1-5, G10-9, G11-4 | les 12 fichiers de G1-5, `app/compte.jsx`, `compte/`, `app/scanner.jsx` | test qui parcourt `src/` et refuse `ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l`, `border-r` dans les `className` | S | rien |
| 4 | Cibles, rôles et états lus (L13) | G1-1, G3-2, G3-5, G3-13, G4-3, G4-4, G4-6, G4-8, G5-3, G5-9, G5-12, G8-5, G9-3, G9-13, G9-14, G9-22, G10-7 | `navigation/BarreOnglets.jsx` ; `app/alertes.jsx`, `accueil/` ; `semaine/` ; `cours/` ; `app/bibliotheque.jsx` ; `app/stage/` ; `app/compte.jsx` | rôle, nom et état lus pour chaque élément corrigé (bibliothèque de test des composants déjà en place) | M | rien |
| 5 | Retirer et confirmer (L4) | G7-8, G8-3, G8-9, G10-1, G11-5 | `app/demandes/[id].jsx`, `bibliotheque/`, `app/idees/index.jsx`, `compte/`, `app/quiz.jsx` | rien n'est effacé avant la fin du message, ou avant la confirmation | S | rien |
| 6 | Formulaires : erreur au champ, indicateur dans le bouton, libellés (L5, L6, L11) | G2-1, G2-2, G2-3, G2-4, G2-5, G2-7, G2-8, G2-11, G5-8, G7-6, G7-10, G8-10, G8-12, G9-5, G9-6, G9-11, G9-12, G9-18, G9-21, G10-3, G10-5, G11-8 | `auth/`, `app/installation.jsx`, `app/connexion.jsx`, écrans de mot de passe, `app/telephone.jsx` ; `devoir/`, `app/documents/`, `app/apercu.jsx`, `app/idee.jsx`, `app/stage/`, `compte/`, `app/jeu-direct/[id].jsx` | l'erreur paraît sous le champ en cause et la saisie reste ; le bouton n'est grisé qu'avec sa raison écrite | M | question 3 pour G2-3 |
| 7 | Textes (§ 11.1, L10, L12) et test des textes (ajout 3) | § 11.1 ; G2-6, G2-10, G3-8, G3-15, G3-16, G4-7, G5-4, G5-6, G5-10, G6-10, G6-11, G6-13, G8-11, G9-7, G9-9, G9-16, G9-17, G9-23, G10-4, G11-1, G11-3 | `i18n.js`, `*/textes.js`, `textesInstallation.js`, `documents/demandes.js` ; écrans qui assemblent des dates ou des séparateurs ; `mobile/__tests__/textes-unslop.test.js` | test des textes étendu (§ 11.1, dernier paragraphe) ; test du format des heures et des périodes | M | questions 4, 6 et 8 pour leurs constats |
| 8 | Coque, en-tête et mouvement | G1-2, G1-3, G1-4, G1-6, G3-9, G5-13, G7-11, G10-8, G11-9, G11-11 ; durée de `ui/cascade.js` (§ 9) | `navigation/`, `verre/Feuille.jsx`, `board/Ecran.jsx`, `ui/cascade.js` ; `app/seance/[id].jsx`, `app/apercu.jsx`, `app/compte.jsx`, `app/jeux.jsx`, `app/terminal.jsx` ; écrans de G5-13 | durées prises dans la charte ; la feuille se ferme au glissé et par un bouton nommé | S | rien |
| 9 | Mise en page : listes groupées, une action principale (L7, RI-01) | G3-6, G3-12, G5-2, G5-7, G5-11, G5-14, G7-2, G8-4, G8-8, G9-8, G10-6 | `app/(onglets)/index.jsx`, `accueil/` ; `app/cours/[classe].jsx` ; `devoir/` ; `app/questions/` ; `app/documents/index.jsx` ; `app/bibliotheque.jsx` ; `app/idees/index.jsx` ; `app/stage/moi/[id].jsx` ; `app/compte.jsx` | brouillon d'un devoir gardé après un retour (G5-7) ; progression d'un envoi de fichier (G5-11) | M | rien |
| 10 | Absences et dépôt | G6-1 à G6-9 | `app/etudes/absences.jsx`, `app/etudes/deposer.jsx` ; `LigneAbsence.jsx` et `Diagrammes.jsx` une fois déplacés | ceux de VSC-03a, plus l'affichage des phrases de `main` | M | fusion de #488 ; question 5 pour G6-5 et G6-6 |
| 11 | Arabe | G10-10 | `i18n.js` et tous les fichiers de textes | à fixer avec la réponse | M | question 7 |
| 12 | Échelle de texte et d'espaces (L1) : la famille `typographie` et les espaces de la charte dans `tailwind.config.js`, puis les 346 tailles et 467 pas ramenés à l'échelle | § 9 | `mobile/tailwind.config.js` ; tous les écrans | test qui refuse une classe de taille ou d'espace hors de l'échelle | M | questions 1 et 2 ; en dernier, car il touche tous les fichiers des autres lots |

## 14. Questions au chef

Chacune avec sa proposition. La question 5 relève du coordinateur (rangement de fichiers dans un module) ; les autres touchent la charte, le produit ou le ton, et reviennent au chef.

1. **NativeWind et la note du skill `expo-design-system`** (ajout 2). La note de Planner en tête du skill (8 déc.) dit « pas de NativeWind, Tamagui ni second système » ; C est écrit en NativeWind, choix du chef (avenant 2, § 4 bis), configuré depuis la charte. *Proposition* : garder NativeWind pour C ; corriger la note pour qu'elle dise « NativeWind permis, configuré depuis la charte, sans second système », et compléter `tailwind.config.js` par la famille `typographie` et l'échelle d'espaces de la charte (L1), pour que les classes ne puissent plus sortir de la charte.
2. **Tailles et pas du téléphone dans la charte.** La charte n'a que des espaces de 8, 16, 24, 40 et 64 px, et un texte courant de 17 px ; C emploie 467 fois des pas de 4, 12 ou 20 px et 16 px pour le texte courant (§ 9). *Proposition* : ajouter à la charte deux pas pour le téléphone, 4 et 12 px, et faire de 17 px la taille de `text-base` ; les autres écarts se ramènent à l'échelle par le lot 12 (§ 13), en dernier.
3. **Mot de passe après un échec de connexion** (G2-3). *Proposition* : le garder après une erreur de réseau ou de serveur ; l'effacer seulement après un refus des identifiants.
4. **Format des heures dans la grille du Planning et ailleurs** (G4-7, G11-3, L12). *Proposition* : « 8 h » en français ; en anglais, le format du téléphone (« 8 AM » ou « 08:00 ») ; une seule fonction de format pour toute l'application.
5. **Où vont `LigneAbsence.jsx` et `Diagrammes.jsx`** (pour le coordinateur). Ils sont dans `mobile/src/justificatifs/`, que `main` réserve à VSC-03a. *Proposition* : les déplacer dans `mobile/src/etudes/` au moment du rapprochement avec #488, et corriger la clé `erreur` de `justificatifs/textes.js` (§ 11.2) avant, pour que le test des textes de C reste vert.
6. **« Stage » ou « convention »** (G9-9). *Proposition* : « stage » dans tout ce que l'étudiant déclare et suit (« Mon stage », « Aucun stage déclaré ») ; « convention » seulement pour le document signé (« Convention déposée », « Convention signée »).
7. **L'arabe** (G10-10, L9). RI-28 [B] veut le français, l'anglais et l'arabe ; C n'a que les deux premiers. *Proposition* : ajouter l'arabe à C après les lots 3 (propriétés logiques) et 7 (textes), traduit et relu par une personne qui le parle, et inscrire d'ici là une exception écrite dans `decisions.md` si C doit être montré avant.
8. **Masculin générique** (§ 11.1, dernier paragraphe). Une douzaine de phrases s'adressent à l'étudiant au masculin (« vous êtes présent », « Vous êtes prêt »). *Proposition* : des tournures neutres, sans point médian, comme celles du § 11.1.
9. **Couleurs des scènes de personnage** (G11-7). Le prénom, le score et « Réponse envoyée » s'écrivent dans des couleurs de scène hors charte, dont le contraste n'est vérifié nulle part. *Proposition* : entrer ces couleurs dans `shared/charte/jetons.json`, avec leurs paires de contraste dans le test de la charte.

## 15. Réponses du chef (11 déc., outil de questions)

1. **NativeWind** : C reste en NativeWind, comme exception ; la note du skill `expo-design-system` ne change pas.
2. **Échelle** : oui à la proposition. La charte gagne deux pas pour le téléphone, 4 et 12 px, et `text-base` passe à 17 px. Le changement de `shared/charte/jetons.json` sort des lots de Cursor : le coordinateur dit qui le fait ; le lot 12 vient après.
3. **Mot de passe** : gardé après une erreur de réseau ou de serveur ; effacé seulement après un refus des identifiants (G2-3, lot 6).
4. **Heures** : « 8 h » en français ; en anglais, le réglage du téléphone (« 8 AM » ou « 08:00 ») ; une seule fonction de format (G4-7, G11-3, lot 7).
5. *Pour le coordinateur* (rangement de `LigneAbsence.jsx` et `Diagrammes.jsx`) : en attente.
6. **Stage et convention** : « stage » pour ce que l'étudiant déclare et suit (« Aucun stage déclaré ») ; « convention » seulement pour le document (« Convention déposée », « Convention signée ») (G9-9, lot 7).
7. **Arabe** : ajouté après les lots 3 et 7, traduit et relu par une personne qui parle arabe ; si C est montré avant, une exception écrite dans `decisions.md` (lot 11).
8. **Masculin générique** : tournures neutres, sans point médian, comme au § 11.1 (lot 7).
9. **Couleurs des scènes** : entrées dans `shared/charte/jetons.json`, avec leurs paires de contraste dans le test de la charte ; comme pour la réponse 2, le coordinateur dit qui change la charte, et G11-7 suit (lot 2).

Seules les questions 2 et 9 (charte) et 5 (coordinateur) retiennent encore un constat ; les autres lots peuvent partir dans l'ordre du § 13.
