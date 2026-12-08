---
name: conception-mobile
description: Concevoir ou améliorer un écran de l'application mobile de Planner (Expo, React Native) pour qu'il soit clair, fluide et digne d'une application native, dans les règles du projet. À utiliser pour un plan ou une PR qui touche `mobile/`, quand on demande de rendre l'application « plus fluide », « plus belle », « plus pro », d'ajouter une animation, une transition, un retour tactile ou un état de chargement, de revoir un parcours (premier accès, appel, devoir, formulaire), ou quand un rendu déçoit et qu'il faut écrire un brief de design précis. Complète `docs/plan/regles-interface.md`, qui prime en cas de désaccord.
---

# Conception de l'application mobile

Ce skill rassemble quatre méthodes (mouvement et sensation native, audit « premium », psychologie de l'interface, brief de design) et les ramène aux règles de Planner. **Les règles d'interface (RI-01 à RI-59, `docs/plan/regles-interface.md`) et la charte (`shared/charte/jetons.json`) priment** : là où une méthode générale les contredit, c'est la règle de Planner qui s'applique, et ce skill le dit.

Avant d'écrire du code dans `mobile/`, lire `mobile/AGENTS.md` (Expo change à chaque version : lire la doc de la version installée, pas sa mémoire).

## 1. Partir du besoin, pas de l'effet

1. **Qui, où, avec quoi** : rôle (étudiant, enseignant, intervenant…), lieu (salle, couloir, transport), réseau (EP-18 : connexion lente ou coupée), une main ou deux.
2. **Une tâche par écran** et une seule action principale (RI-01). La nommer en un verbe et son objet (RI-25).
3. **Le parcours entier** : de l'ouverture à la fin de la tâche, avec le message qui dit ce qui a changé (RI-13).
4. Seulement ensuite : le style et le mouvement.

## 2. Le brief de design (quand un rendu déçoit)

« Rends-le plus beau » donne pire. Écrire un brief précis, dans le plan ou la PR :

- **Contexte et objectif** : l'écran, le rôle, la tâche.
- **Ambiance** : trois adjectifs (exemple : « calme, net, scolaire »).
- **Références** : 3 à 5 écrans d'applications connues, et pour chacun **ce qu'on reprend** (la grille, la hiérarchie, une transition), jamais « j'aime bien ». Sources utiles pour le mobile : Mobbin (écrans d'applications), les guides Material 3 et Human Interface Guidelines d'Apple ; pour le mouvement : Motionographer, React Bits (web, à transposer). **On reprend une idée, jamais un écran** : ni capture, ni texte, ni mise en page reconnaissable (règle du chef pour la vitrine, 6 déc., appliquée ici aussi).
- **L'effet nommé** pour chaque élément, avec son vrai nom : « feuille du bas qui se ferme au glissé », « cascade de 40 ms », « retour d'appui en réduction à 97 % », « squelette de la liste », « morphing de l'icône menu en croix ». Si l'effet est décrit en mots vagues, proposer deux ou trois noms.
- **Charte** : couleurs, police, rayons et ombres de `shared/charte/jetons.json`, jamais une valeur en dur ; le style de l'application mobile retenu par le chef (UIX-10h, étude #383 : icônes Lucide, boutons en pilule, champs à 8 px, barre d'onglets à fond plein, composants maison, sans Lottie).
- **Mouvement** : durées et courbe de la charte (§ 3).
- **Contraintes** : 320 px de large, texte agrandi à 200 %, droite à gauche, mouvement réduit, hors ligne.
- **Ce qu'on ne veut pas.**

Itérer sur un point à la fois, en citant la référence.

## 3. Mouvement et sensation native

**Valeurs de la charte** (`shared/charte/jetons.json`, famille `mouvement`) : `duree-rapide` 120 ms (appui), `duree` 200 ms (transition normale), `duree-lente` 320 ms (ouverture d'un panneau), une seule courbe `courbe-tableau` [0.22, 1, 0.36, 1] pour Reanimated. **Aucune autre durée** (RI-22). Plus un geste est fréquent, plus l'animation est courte, voire absente.

Règles :

- **Mouvement réduit** : chaque animation lit `useReducedMotion()` de Reanimated (déjà utilisé dans `mobile/src/board/FlapTiles.jsx`, `intro/IntroLogo.jsx`) et passe à l'état final sans transition (RI-22).
- **N'animer que la position, l'échelle et l'opacité** (`transform`, `opacity`), sur le fil de l'interface de Reanimated (`useAnimatedStyle`, `withTiming`) : jamais la largeur, la hauteur ou une mise en page.
- **Retour d'appui** : `Pressable` avec un léger `scale` (0,97) et l'opacité, à 120 ms, sans délai. Rien ne dépend d'un survol (RI-38).
- **Rien n'apparaît de rien** : partir de `scale` 0,95 et opacité 0, jamais de `scale` 0. Un menu s'ouvre depuis le bouton qui l'appelle.
- **Gestes** : une feuille du bas se ferme au glissé, avec la vitesse (un geste vif ferme même court) ; mais **le glisser n'est jamais le seul geste** : un bouton « Fermer » existe toujours (RI-19, RI-40).
- **Révélation à l'arrivée d'une liste** : décalage de 8 à 16 px et fondu, une seule fois, en cascade de 30 à 60 ms, et seulement si la durée totale reste dans les 320 ms.
- **Interruptible** : une animation en cours peut être reprise par le geste suivant sans saut.

## 4. Chargement et attente

Les seuils de Planner priment sur les habitudes générales (RI-35, RI-27) :

| Attente | Ce qu'on montre |
|---|---|
| moins de 1 s | rien |
| 1 à 10 s | un indicateur ; pour une liste ou un écran entier, un **squelette** de la forme finale (mêmes dimensions : rien ne saute à l'arrivée) |
| plus de 10 s | une progression et « Arrêter » |
| envoi d'un bouton | l'indicateur **dans** le bouton, à largeur fixe |

- **Quatre états distincts** : chargement, échec avec « Réessayer », liste vide avec l'action utile, aucun résultat pour un filtre (RI-27).
- **Affichage immédiat** d'une action courante, enregistrée ensuite ; un refus du serveur la défait visiblement, avec sa raison (RI-36, RI-34).
- **Hors ligne** (EP-18, décisions D4 à D7 du bloc D) : ce qui attend l'envoi se voit ; rien ne se perd ; changer d'adresse ou de compte est refusé tant qu'un lot attend (D7).

## 5. Psychologie de l'interface, sans manipulation

Utile pour un premier accès, un formulaire, une liste de tâches (devoirs, appel, configuration du téléphone).

- **Progression déjà commencée** : une liste d'étapes du premier accès dont la première case est cochée (« Compte ouvert ✓ — 1 sur 4 ») est plus souvent finie qu'une liste vide. Ne jamais afficher 0 %.
- **Découper** (loi de Hick) : un thème par étape, trois à cinq champs au plus, la progression visible ; les champs faciles d'abord, les sensibles à la fin ; supprimer tout champ non indispensable, déduire ce qui peut l'être (RI-10 : ne jamais faire retaper une donnée connue).
- **Peu de choix** : trois options plutôt que sept, une option recommandée mise en avant.
- **Leviers honnêtes seulement** : réciprocité (donner d'abord une vraie valeur), preuve sociale vérifiable, engagements progressifs faciles. **Interdits** : fausse urgence, compte à rebours inventé, faux avis, chiffre gonflé, désinscription difficile, message qui culpabilise. Pour une application scolaire qui sert des mineurs dans d'autres écoles, aucune pression : on aide à finir une tâche, on ne pousse pas à consommer.

Pour la persuasion côté marketing (vitrine, présentation), voir le skill `marketing-psychology`.

## 6. Audit d'un écran existant (« fait template » ou « fait pro » ?)

Noter chaque axe de 0 à 3, avec les corrections concrètes (fichier et ligne) :

1. **Mouvement et retours** : appui, transitions, apparition (§ 3).
2. **Typographie et espace** : une ou deux tailles de titre, texte courant lisible, espacements sur l'échelle de la charte, une seule idée forte par écran, de l'air plutôt que tout remplir. **Pas d'espacement des lettres** sur un texte qui peut être arabe (RI-43), même pour serrer un titre.
3. **Système** : tout vient des jetons de la charte ; chaque composant a ses états (repos, appui, focus, désactivé, chargement, erreur).

Puis la **grille de relecture d'un écran** (`regles-interface.md`, § 9, 14 questions), à coller dans la PR, et un essai sur téléphone (D8 : Android et `adb` sur le poste de recette, données fictives).

## 7. Les skills techniques, pour écrire le code

Ce skill dit **quoi** faire ; ces skills officiels disent **comment** l'écrire avec la version installée. Chacun porte en tête une note de Planner qui dit ce qui prime.

| Besoin | Skill | Éditeur |
|---|---|---|
| animation, geste, feuille du bas, retour d'appui | `expo-animation` | Expo (écrit par Emil Kowalski) |
| écrans, piles, onglets, fenêtres, en-têtes | `expo-router` | Expo |
| appels à l'API, cache, hors ligne, états de chargement | `expo-data-fetching` | Expo |
| jetons, thème, audit des valeurs en dur, défauts d'écran générés | `expo-design-system` | Expo |
| build de développement local (SQLCipher, modules natifs) | `expo-dev-client` | Expo |
| montée de version d'Expo | `expo-upgrade` | Expo |
| performance : démarrage, listes, mémoire, poids, saccades | `react-native-best-practices` | Callstack |

## 8. Ce qui est écarté des méthodes d'origine

- Le mode sombre, la barre de progression de lecture, les suivis UTM et autres mesures envoyées à un tiers : hors des décisions de Planner (EP-13 : aucun envoi sortant sans décision du chef).
- Le resserrement des titres par `letter-spacing` : contraire à RI-43.
- L'indicateur dès 300 ms : Planner attend 1 s (RI-35).
- Les recettes CSS et web (`100dvh`, View Transitions, `@media (hover)`) : sans objet dans React Native ; elles servent pour le site web et la vitrine.

## Sortie attendue

Dans le plan ou la PR : le brief (§ 2) si le design change, la liste des corrections priorisées (gains rapides, puis chantiers), la grille du § 9 de `regles-interface.md` cochée, les mesures (EP-3 : application en moins de 2 s ; RI-37) et les captures à 320 px et en droite à gauche.
