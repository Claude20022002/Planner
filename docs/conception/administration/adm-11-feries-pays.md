# ADM-11 · Jours fériés selon le pays de l'école

Statut **plan validé le 2 décembre 2026**. Le chef a demandé de poursuivre après le rappel des questions 2 à 6. Les générateurs, la sélection du pays et leurs tests avancent pendant la réservation de la migration, selon la consigne du chef du 2 décembre. Le choix d'ADM-11 a été validé le 1er décembre 2026. Base de conception `origin/main` à `59a688d7`. ADM-02 est clos après les fusions #281, #294 et #303. La décision du 21 novembre et le [module ADM](../../plan/modules/ADM-administration.md) définissent le comportement attendu.

## État actuel

Le Calendrier affiche « Ajouter les fériés du Maroc » dans `BarreAnnee.jsx`. `useEvenements.js` appelle la route réservée à l'administration `POST /calendrier/annees/:id/feries`. Le contrôleur lit les bornes de l'année et utilise directement `evenementsCalendrierMaroc`. L'opération crée les événements et renvoie le nombre créé et le nombre à confirmer. La déduplication actuelle cherche une combinaison titre, type et date de début. Le générateur est aussi utilisé par le jeu de démonstration. `ConfigurationEtablissement` ne porte actuellement aucun champ de pays.

## Proposition

- Enregistrer un choix d'école facultatif dans `ConfigurationEtablissement` sous forme de code pays à deux lettres validé côté serveur. Raccorder le choix à l'interface d'administration et l'exposer au Calendrier par une lecture administrative. La première option est « Aucun pays ». Demander le numéro de migration au coordinateur après arbitrage du chef.
- Afficher l'action d'ajout groupé uniquement pour une année sélectionnée et un pays pris en charge, avec le nom localisé du pays. Sans sélection, proposer un accès au réglage dans un état approprié du Calendrier. Revoir les textes génériques et l'état sans année en français et en anglais, qui citent aussi le Maroc.
- Conserver la route existante et sélectionner le générateur à partir du réglage de l'école côté serveur. L'appel direct sans pays configuré répond avec une erreur métier claire. Chaque calendrier pris en charge repose sur une source officielle identifiée et une plage de dates couverte. Préparer localement des données sourcées et versionnées. Distinguer les dates officielles des estimations et marquer les estimations « à confirmer ».
- Utiliser les bornes de l'année existante et conserver les événements déjà saisis ou générés. Relancer pour le même pays et la même année doit être idempotent. Sérialiser les générations concurrentes pour la même année dans la transaction avant la recherche et la création. Présenter le bilan créé et à confirmer.
- Faire le premier lot avec le générateur marocain et le calendrier national français, selon le choix du chef du 2 décembre 2026. Traiter explicitement le Ramadan et les données historiques lors du visa.

## Référence du calendrier français

L'[article L3133-1 du Code du travail](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000033020901) fixe les onze fêtes légales nationales, dont Noël et le lundi de Pâques. Vérifier les dates fixes et mobiles par rapprochement avec le [calendrier officiel 2026](https://www.service-public.gouv.fr/particuliers/actualites/A18558?lang=fr). Le plan prévoit les jours nationaux. Les jours propres à l'Alsace-Moselle ou à l'outre-mer nécessitent un réglage territorial distinct.

Le générateur français couvre les années civiles 2026 à 2028. Le [calendrier de Service Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F2405) donne 2026 et 2027. La [décision publiée au Journal officiel de l’Union européenne](https://eur-lex.europa.eu/eli/C/2026/3802/oj/fra) et le [calendrier scolaire de Mayotte](https://www.ac-mayotte.fr/sites/ac_mayotte/files/2025-12/calendrier-scolaire-2027-2028-mayotte-24462.pdf) permettent de vérifier les dates mobiles nationales de 2028. Pour ajouter une année, vérifier les trois dates mobiles dans une publication officielle, les ajouter au tableau et compléter le test des onze dates.

Pour le Maroc, vérifier les fêtes fixes sur le [portail national](https://maroc.ma/fr/le-maroc/fetes-nationales-et-religieuses). Les estimations lunaires et de Ramadan déjà présentes couvrent 2026 à 2028. La sélection du pays refuse une plage au-delà de cette couverture et conserve le statut à confirmer des estimations. Prolonger la couverture lorsque les tables de fêtes et de Ramadan sont toutes deux mises à jour.

## Choix retenus

1. **Tranché le 2 décembre 2026**. Maroc et France. Inclure les fêtes religieuses qui figurent dans la liste officielle des jours fériés nationaux.
2. **Retenu selon la proposition.** Où placer le réglage et comment le nommer ? Proposition : « Pays des jours fériés » dans l'onglet de configuration de l'établissement qui porte son identité, avec « Aucun pays » et un lien depuis le Calendrier. Ce champ est local au calendrier à ce stade. PLA-13 pourra décider de réutiliser ce réglage dans son propre plan.
3. **Retenu selon la proposition.** Que faire à la migration ? Proposition : laisser le choix vide pour chaque école existante et nouvelle, conserver les événements et faire sélectionner explicitement le pays par l'administration. Les données de démonstration peuvent déclarer leur choix dans le seed.
4. **Retenu selon la proposition.** Que faire quand le pays change et que les années ont été remplies ? Proposition : garder les événements existants. Générer le calendrier du nouveau pays lors d'une action explicite et laisser l'administration gérer les événements précédents par les opérations déjà disponibles.
5. **Retenu selon la proposition.** Le Ramadan doit-il rester proposé avec les fériés pour le Maroc ? Proposition : préserver la possibilité actuelle pour le Maroc et identifier le Ramadan comme une période distincte, avec ses dates estimées à confirmer. Garder ce comportement lié au générateur marocain.
6. **Retenu selon la proposition.** Jusqu'à quelle année fournir les calendriers, et qui tient les sources à jour ? Proposition : vérifier une période de couverture explicite par pays avant livraison, montrer une erreur claire si une partie de l'année sort de la couverture, et consigner dans la documentation le lien officiel, la date de vérification et la procédure de mise à jour.

## Vérification après visa

- Tests unitaires des générateurs pour deux pays, bornes d'année à cheval sur deux années civiles, dates fixes et mobiles, plages non couvertes et état à confirmer.
- Tests d'intégration du calendrier pour choix nul, pays invalide, absence de droits, sélection par l'école, changement de pays, conservation des événements, répétition et deux générations simultanées. Vérifier que la migration conserve les lignes existantes et fonctionne sur une base neuve.
- Parcours d'administration de la configuration au Calendrier, français et anglais, avec et sans pays, puis vérification du bilan et des événements à confirmer. Rejouer les tests actuels du référentiel et le contrôle de neutralité.

Le raccordement du réglage au modèle et la migration attendent la réservation du numéro par le coordinateur.

## Écarts constatés au code (5 décembre 2026)

La migration **0098** a été réservée et le raccordement est écrit. Le parcours `frontend/tests/parcours/calendrier.spec.cjs` est adapté : il vise l'année `2026-2027` des données de génération (1er septembre 2026 au 31 juillet 2027, marquée active). L'option du sélecteur du Calendrier porte ce libellé seul ; la pastille « Année active » est à côté, elle ne figure pas dans l'option. Le parcours choisit le Maroc par l'API, vérifie le bilan, puis retire les événements qu'il a créés et remet « aucun pays ». Le parcours ADM-11 couvre l'identité et le Calendrier, en français et en anglais, sans pays puis avec un pays. Le champ « Pays des jours fériés » affiche « Aucun pays » (ou « No country ») lorsque le choix est vide.
