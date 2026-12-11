# UIX-15 · Accueil des applications du site — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) · bloc B du pilote, ouvert le 7 décembre 2026 |
| Branche | `feat/uix-15-accueil-applications` |
| Rédigé par | Codex, le 2026-12-11 |
| **Validé** | Chef de projet, 2026-12-11 · propositions 1 à 8 approuvées |

## 1. Objet et critère de « terminé »

Après connexion, `/applications` présente une grille de tuiles carrées claires à coins arrondis et ombre légère. Chaque application accessible au compte a son logo Planner coloré et son nom en texte courant sous le carré. Un fond dégradé discret et une barre supérieure compacte encadrent la recherche et la grille. L'ordre, les destinations, la recherche par rubrique et les droits d'UIX-01a et d'UIX-09 font partie du contrat à vérifier.

Le résultat est utilisable au clavier et au toucher, en clair et en sombre, et tient à 320 px ainsi qu'à 200 % de zoom. La recette couvre la droite à gauche, le mouvement réduit, les cibles de 44 × 44 px et les audits axe-core. Les captures avant et après utilisent le même jeu fictif.

## 2. Ce qui existe

| Code sur `origin/main` | Comportement |
|---|---|
| [Accueil.jsx](../../../frontend/src/pages/Accueil.jsx#L66), [Connexion.jsx](../../../frontend/src/pages/Connexion.jsx#L52) et [routes/applications.jsx](../../../frontend/src/routes/applications.jsx#L10) | `Accueil` est la page d'entrée publique. Son bouton et la connexion orientent vers `/applications` selon la session et la destination demandée. La route Applications est protégée et chargée à la demande. |
| [Applications.jsx](../../../frontend/src/pages/Applications.jsx#L13) et [catalogue.js](../../../frontend/src/components/applications/catalogue.js#L14) | `navigationFor(user)` fournit les rubriques autorisées. Le catalogue les répartit dans sept groupes possibles. La recherche locale filtre titres, résumés et rubriques traduits, sans distinction de casse ni d'accents. Elle annonce le nombre de résultats et permet d'effacer la saisie. |
| [GrilleApplications.jsx](../../../frontend/src/components/applications/GrilleApplications.jsx#L9), [TuileApplication.jsx](../../../frontend/src/components/applications/TuileApplication.jsx#L36) et [MenuApplication.jsx](../../../frontend/src/components/applications/MenuApplication.jsx#L12) | Les tuiles ont des dégradés colorés, un pictogramme blanc animé et un format plus compact pour l'administration. Hors recherche, elles mènent à la première rubrique du groupe. En recherche, elles mènent à la première rubrique correspondante et affichent les raccourcis. La Bibliothèque s'ouvre par navigation complète. Le menu contextuel utilise ses pictogrammes statiques. |
| [DashboardLayout.jsx](../../../frontend/src/components/layouts/DashboardLayout.jsx#L67) et [EnteteApplications.jsx](../../../frontend/src/components/applications/EnteteApplications.jsx#L6) | Le lanceur utilise la barre commune sans rail latéral. Elle offre compte, notifications, aide, choix d'espace et, pour l'administration, recherche globale et liens réciproques avec le Tableau de bord. La marque de l'école et la salutation sont dans le contenu. |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Une tuile par groupe du catalogue actuel ou par module représenté dans les 20 logos ? | Garder une tuile par groupe visible, dans l'ordre actuel. La répartition par application métier relève d'UIX-14 et d'ADM-01. | Proposition approuvée | Grille |
| 2 | Quel logo pour chaque groupe, et quand intégrer les nouveaux dessins ? | Associer Emploi du temps à `planning.svg`, Enseignements à `pedagogie.svg`, Personnes à `personnes.svg`, Établissement à `etablissement.svg`, Annonces à `annonces.svg`, Quiz et jeux à `activites.svg` et Bibliothèque à `bibliotheque.svg`. Utiliser les fichiers détaillés déjà présents, puis contrôler le rendu après leur remplacement sous les mêmes noms par VIT-09e. Montrer chaque SVG entier et contrôler l'empilement des ombres avec les nouveaux dessins. | Proposition approuvée | Logos |
| 3 | Que deviennent les animations d'UIX-09 ? | Afficher les logos dès le premier rendu, immobiles. Indiquer le survol et le focus par le soulignement et le contour, sans cascade ni agrandissement. Garder les pictogrammes statiques du menu après ouverture d'une application. | Proposition approuvée | Tuiles |
| 4 | Que montre la barre supérieure du lanceur ? | Placer l'identité de l'école et le titre au début, puis les notifications et le compte avec leurs libellés visibles. Garder les accès existants à l'aide, aux espaces, au Tableau de bord et à la recherche globale d'administration. Donner un libellé visible à l'aide et aux espaces dans ce contexte. Enlever le lien qui pointe vers l'accueil déjà affiché hors navigation d'administration. Laisser les commandes passer sur une seconde ligne si nécessaire. | Proposition approuvée | Barre |
| 5 | Quel fond en thème sombre ? | En clair, un dégradé diagonal de `gris-fond` à `blanc`, et des carrés `blanc`. En sombre, un fond `ecran` et des carrés `surface-sombre`, avec texte et focus du thème sombre. Conserver les couleurs propres aux SVG. | Proposition approuvée | Thèmes |
| 6 | Comment la grille évolue-t-elle sur téléphone, dans le site ? | Six colonnes à partir du palier bureau large `lg` du thème, trois entre 700 px et ce palier, une sous 700 px (RI-39). Centrer des carrés dimensionnés par les espaces et rayons de la charte. Maintenir le libellé sous le carré, avec retour à la ligne et sans défilement horizontal. | Proposition approuvée | Mise en page |
| 7 | Quelle place pour la salutation et le compteur ? | Garder la salutation existante dans le contenu, avec une taille plus discrète. Grouper la recherche et son compteur. Montrer une invite pour effacer le filtre quand il ne donne aucun résultat, et un message distinct avec l'accès à l'aide quand le catalogue est vide. | Proposition approuvée | En-tête et états |
| 8 | Comment atteindre au clavier les tuiles et les raccourcis filtrés ? | Donner un seul arrêt de tabulation aux tuiles, parcourir les voisines par flèches selon la disposition et le sens de lecture, ouvrir avec Entrée. En recherche, offrir les raccourcis de la tuile active par Tab, dans un ordre prévisible, puis sortir de la région. | Proposition approuvée | Clavier |

## 4. Solution proposée

`Applications` assemble la recherche, les états et la grille à partir de la navigation autorisée. Les logos des sept groupes sont résolus par des imports statiques de fichiers SVG de `shared/icones/modules/`. Une image décorative avec `alt=""` accompagne chaque nom de lien. Les couleurs, la police, le rayon et l'ombre viennent de la charte, avec des propriétés logiques pour la disposition. Le fond et la variante compacte de la barre s'appliquent à la seule route `/applications`.

La grille sémantique conserve les liens et les listes. Le lien actif est le seul lien de tuile dans l'ordre de tabulation. Les flèches horizontales suivent le sens visuel, les verticales la colonne rendue. Un déplacement qui sort de la grille conserve le focus. Lors d'un filtrage, l'arrêt de tabulation reste sur le résultat actif s'il existe, sinon revient au premier résultat, tandis que le champ conserve le focus pendant la saisie. Les raccourcis des autres groupes restent cliquables et deviennent tabulables en activant leur tuile. Le conteneur garde le focus visible sous l'en-tête et l'effacement du filtre rend le focus au champ.

La route fournit déjà le squelette de chargement et l'application dispose d'un écran d'erreur commun. La grille distingue un catalogue vide d'une recherche sans correspondance. Les textes ajoutés passent par les traductions FR, EN et AR. La recette force `dir="rtl"` via le mécanisme existant de test de la langue et vérifie l'affichage avec les libellés existants.

```mermaid
flowchart LR
    N["Rubriques autorisées par navigationFor"] --> C["Catalogue existant"]
    C --> F["Recherche locale"]
    F --> G["Tuiles et raccourcis"]
    L["Logos de Planner"] --> G
    G --> R["Destinations existantes"]
```

## 5. Fichiers

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `frontend/src/pages/Applications.jsx`, `components/applications/EnteteApplications.jsx` dans `frontend/src/` | Modifiés | Recherche, états, salutation compacte | Moins de 100 lignes chacun |
| `frontend/src/components/applications/{GrilleApplications,TuileApplication}.jsx`, `logosApplications.js` dans le même dossier | Modifiés et créé | Grille, focus, liens, correspondance des SVG | Moins de 200 lignes chacun |
| `frontend/src/components/applications/teintes.js` et `icones/` dans le même dossier | Retirés si les références confirment qu'ils servent uniquement à l'ancienne grille | Retrait des dégradés par application et des dessins animés devenus inutilisés | — |
| `frontend/src/components/layouts/DashboardLayout.jsx`, `frontend/src/components/applications/CompteApplications.jsx`, `frontend/src/components/aide/Aide.jsx`, `frontend/src/components/espaces/SelecteurEspaces.jsx` | Modifiés | Variante d'accueil de la barre et des commandes existantes | Moins de 300 lignes chacun |
| `frontend/src/i18n/applications.{fr,en,ar}.js`, `frontend/src/i18n/index.js` | Modifiés et créé | Traduire l'état vide et enregistrer les clés arabes du lanceur | Moins de 300 lignes chacun |
| `frontend/tests/parcours/applications.spec.cjs`, tests unitaires sous `frontend/src/components/applications/` si la navigation des tuiles est séparée du rendu | Modifiés ou créés | Recette des rôles, du clavier et des états | Moins de 300 lignes chacun |
| Ligne UIX-15 dans `docs/plan/modules/UIX-interface.md`, fiche dans `docs/sessions/` et captures Planner fictives dans `docs/sessions/captures/uix-15/` | Modifiée ou créés | État, preuves avant/après et grille de relecture transposable à la PR | Une paire de captures par format retenu |

## 6. Données et migration

Le lanceur lit le contexte de session, la navigation et l'identité de l'école déjà disponibles. Le lot ajoute uniquement des ressources graphiques lues au build et des états d'interface locaux. Aucune migration.

## 7. Sécurité, isolation et exigences produit

Les tuiles et raccourcis dérivent exclusivement des rubriques renvoyées pour le compte. Les routes protégées et les contrôles serveur continuent d'appliquer les autorisations. Aucun canal d'isolation I-1 à I-16 ni envoi externe supplémentaire. Vérifier EP-2 (applications disponibles), EP-11 (contraste, clavier et RTL), EP-16 (traductions), EP-17 (temps et clics jusqu'à l'ouverture d'une application), EP-18 et EP-19 (conditions d'accès et poids).

## 7 bis. Ce que disent les études

| Ligne | Étude | Application à UIX-15 |
|---|---|---|
| M9 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | Réutiliser les traductions et traduire les ajouts en trois langues. |
| M14 | Même synthèse | Mesurer le contraste AA et auditer la barre et le contenu avec axe-core. |
| M12, N1 | Même synthèse | Mesurer le premier chargement et l'arrivée sur le lanceur dans les mêmes conditions avant et après. Indiquer les octets transférés, le coût des SVG et le résultat au regard d'EP-19. |
| Étude 18 | [Règles d'interface](../../plan/regles-interface.md) | Vérifier au clavier et au toucher les commandes visibles, les états, le mouvement réduit et l'ordre des liens en RTL. Remplir le § 9 pour la PR. |

Le pilote sert d'abord les comptes du supérieur. Le lanceur reprend les libellés et les rubriques de la session, ce qui permet de garder la même structure pour les autres profils.

## 7 ter. EP-18 · Tous les contextes

| Contexte | Comportement | Preuve ou test |
|---|---|---|
| A. Un élève sans appareil | L'accès web fonctionne depuis un poste partagé. Le lanceur ne demande aucun téléphone. | Connexion et ouverture de l'emploi du temps au clavier. |
| B. Connexion lente ou coupée | Une fois le lanceur chargé, le filtre agit sur la liste en mémoire. En cas de coupure avant le chargement, reprendre la navigation une fois la connexion rétablie. | Mesurer à froid en Slow 3G (400 kbit/s, 400 ms). Couper le réseau après affichage et vérifier que le filtre fonctionne encore. |
| C. Équipement de la salle | Les noms et l'état du focus se lisent sur un écran projeté. Le lanceur se limite à ouvrir les applications, donc aucun document à imprimer ni saisie à reporter. | Relire une capture à 1440 px et à 200 % de zoom. |

L'écran tire son identité de la configuration de l'école et ne suppose aucun pays.

## 8. Tests

- Depuis `frontend/`, lancer `npm run test:unit`, `npm run lint` et `npm run build`. Vérifier aussi la charte avec `node shared/charte/generer.mjs --verifier` depuis la racine.
- Étendre le parcours Applications avec les comptes fictifs d'administration, d'enseignement et d'étudiant. Couvrir la connexion, les entrées visibles et absentes, les liens internes et Bibliothèque, l'accès au Tableau de bord et le retour. Vérifier une recherche par rubrique, une recherche infructueuse, l'effacement et l'état catalogue vide.
- À 1440, 390 et 320 px, vérifier les colonnes, les noms longs, les cibles de 44 px et l'absence de débordement. Contrôler Tab, les flèches sur une rangée incomplète et en RTL, Entrée, raccourcis filtrés, Échap dans les menus, focus visible à 200 % et mouvement réduit. Vérifier le chargement et l'échec via les frontières existantes de la route.
- Exécuter axe-core en clair et sombre sur l'écran complet, barre comprise. Relever le temps jusqu'à la première tuile utilisable, le poids transféré du chargement initial et de la route, puis le temps et les clics jusqu'à l'ouverture d'une même application avant/après. Reporter les chiffres et les 14 réponses de la grille RI dans la fiche de session et dans la description que le chef publiera.

## 9. Étapes de livraison

1. Commiter la conception seule et demander le visa du chef sur les questions du § 3.
2. Après visa, capturer et mesurer le point de départ fictif. Commiter les tuiles, leur grille et le clavier.
3. Commiter le fond, la barre et les états de recherche. Compléter les parcours puis commiter leurs vérifications.
4. Documenter les résultats, les captures et la grille RI. Commiter le bilan et déposer le rapport au coordinateur.

## 10. Risques et retour arrière

Vérifier la lisibilité des logos VIT-09e sur les deux fonds et l'absence de double ombre. Rejouer les parcours du Tableau de bord, du compte et des notifications après le changement de barre. Une réversion des commits d'interface restaure le lanceur précédent, sans opération sur les données.

## 11. Hors périmètre

Page d'entrée publique `Accueil.jsx`, catalogue et regroupements, navigation par rôle, routes et droits, configuration de l'école, fichiers partagés de logos et de charte, application mobile. Le visuel de travail du chef reste hors du dépôt.

## Avenant du 11 décembre. Barre et recherche

Le chef demande de retirer les doublons de la barre et de revoir le champ de recherche, puis confirme la poursuite. Sur `/applications`, le titre « Applications » identifie la page et le lien mène au Tableau de bord. Sur le Tableau de bord de l’administration, le lien ramène à Applications. Le bouton « Recherche globale » identifie la recherche dans les données de l’école.

Le filtre des applications et rubriques garde son nom accessible. Il affiche une invite courte dans un champ centré de 52 px avec le fond, le contour et les couleurs de la charte. Échap vide la saisie. Le compteur et le bouton d’effacement de l’état vide gardent leur comportement.

Afficher chaque destination une seule fois dans la barre. Vérifier l’aller-retour, l’ouverture de la recherche globale, le filtre, Échap et Tab dans les parcours. Vérifier le rendu à 1 440, 390 et 320 px, en clair, sombre et arabe.
