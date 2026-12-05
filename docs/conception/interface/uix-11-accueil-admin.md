# UIX-11 · Accueil et tableau de bord de l'administration

Direction validée par le chef le 1er décembre 2026. Les choix de réalisation ci-dessous sont visés. Base `origin/main` à `59a688d7`. Suite de [UIX-11](uix-11-tableau-de-bord.md) sur l'accueil connecté et le tableau de bord des administrateurs.

**Visa du chef, 1er décembre 2026.** Les trois propositions sont retenues. Le mois agit sur les heures réalisées et l'usage. Le filtre campus des séances s'applique avant pagination et remplace le sélecteur de bâtiment sur le tableau. Les deux liens explicites apparaissent sur Applications et Tableau de bord. Le chef autorise la réalisation.

## Parcours validé

Après connexion, l'administration arrive sur « Applications ». La grille reprend les modules accessibles, leurs icônes Planner et la recherche existante. La barre du haut donne un accès direct et visible à « Applications » et « Tableau de bord ». Le tableau donne la priorité à « À traiter » et présente les prochaines séances à côté sur grand écran. Les indicateurs ouvrent leur détail et, lorsqu'il existe, un accès à l'écran métier. Le traitement visuel s'appuie sur la charte Planner.

Planner possède déjà les routes `/applications` et `/dashboard/admin`. `Connexion.jsx` envoie déjà les rôles connectés au lanceur par défaut, hors destinations explicites. Le lanceur filtre `navigationFor(user)`. Dans `DashboardLayout.jsx`, le retour aux applications est actuellement une icône et le bouton du tableau de bord disparaît sur petit écran. UIX-11 fournit six blocs indépendants et le volet de détail. [Navigation Odoo](https://www.odoo.com/documentation/19.0/applications/essentials/keyboard_shortcuts.html) · [Tableaux de bord Odoo](https://www.odoo.com/documentation/19.0/applications/productivity/dashboards.html)

## Disposition proposée

| Surface | Proposition |
|---|---|
| Barre admin | Deux liens explicites et état de page active sur les deux écrans, via la barre existante. Sur téléphone, placer les liens sur une ligne dédiée sous le titre si nécessaire. L'icône d'accès aux applications reste utile depuis les écrans métier. |
| Applications | Réutiliser la grille, les icônes, les droits et le catalogue d'UIX-09. Aligner la recherche sur la barre de contenu et resserrer les tuiles. Une tuile ouvre la destination métier canonique. |
| Tableau de bord | Sous la barre, filtres, puis « À traiter » et le panneau des séances côte à côte si le panneau dispose de sa largeur minimale. Viennent ensuite les indicateurs en lignes compactes. À 390 px, « À traiter » et les indicateurs précèdent le panneau. Conserver « Planifier une séance », les états de bloc et le volet. |

## Portée des filtres proposée

Les routes actuelles utilisent plusieurs fenêtres métier. Le taux d'occupation garde une semaine entière, son dénominateur serveur valant 40 heures par salle. Les conflits ouverts, les demandes en attente et les séances à venir gardent leur horizon opérationnel. Chaque bloc indique sa période réelle et, si le filtre est applicable, son campus.

| Filtre | Effet proposé pour le premier lot |
|---|---|
| Période de suivi | Proposer une sélection de mois. Elle agit sur les heures réalisées et l'usage, dont les routes ont déjà un paramètre `mois`. La période scolaire des enseignements en retard, la semaine de l'occupation et la fenêtre des examens gardent leurs propres libellés. Les volets réutilisent exactement les paramètres de leurs indicateurs. |
| Campus des prochaines séances | Utiliser la liste de campus de l'établissement et appliquer le choix avant la pagination du panneau. L'API des affectations filtre aujourd'hui par date et statut seulement. Proposer un paramètre facultatif sur la lecture existante, en utilisant les salles du campus sélectionné avec le même contrôle d'accès. « Tous les campus » inclut les séances sans salle. Le filtre local de bâtiment du panneau est proposé en retrait pour éviter deux sélecteurs portant sur des périmètres différents. |
| Valeurs initiales | Mois en cours dans le fuseau de l'école, tous les campus, choix réinitialisables. Conserver des paramètres distincts pour les blocs qui ne suivent pas le mois. |

## Choix soumis au visa et validés

1. **Période.** Valides-tu le mois pour les heures réalisées et l'usage ? Proposition : choisir ce périmètre et afficher la période propre des autres blocs. Un filtre transversal exigerait d'abord des définitions et routes compatibles.
2. **Campus.** Valides-tu le filtre des séances appliqué avant pagination et le retrait du sélecteur bâtiment dans ce tableau ? Proposition : oui, avec un libellé de portée visible et un paramètre facultatif sur la route de lecture.
3. **Navigation.** Étendre les deux liens explicites à toutes les pages de gestion ? Proposition : les montrer ensemble sur Applications et Tableau de bord. Depuis les pages métier, utiliser les accès existants de la barre et du rail.

## Vérification après visa

- Connexion normale, destinations explicites et navigation dans les deux sens, avec rôle admin et au moins un autre rôle. Contrôler les tuiles autorisées, la recherche et l'ordre du focus.
- Avec un mois distinct du mois courant, vérifier les deux chiffres filtrés et leurs volets. Couvrir le retour au défaut, l'erreur d'un seul bloc et le remplacement d'une requête lente par un nouveau choix.
- Tester un campus dont les séances seraient hors de la première page globale. Contrôler la cohérence de la pagination, les séances sans salle, la sélection invalide et le comportement historique en l'absence du paramètre.
- Rejouer les parcours Applications et Tableau de bord, contrôler axe-core et prendre les captures FR/EN en clair et sombre à 390 px et sur grand écran. Vérifier la lisibilité des liens et l'absence de défilement horizontal de la page.

Cette étape porte sur les deux écrans, leur navigation, les filtres et leurs tests. Le visa autorise la réalisation décrite ci-dessus.
