---
name: audit-vitrine
description: Auditer et améliorer le site vitrine de Planner (`vitrine/`, Astro) pour qu'il paraisse soigné plutôt que « gabarit », et qu'il soit trouvé par les moteurs de recherche et cité par les assistants d'IA (SEO et GEO). À utiliser pour une revue de page du site, quand on demande pourquoi le site « fait amateur », comment le rendre plus pro, comment mieux le référencer ou apparaître dans les réponses des IA, avant une mise en ligne (VIT-06), ou avant de reprendre une section d'après un site modèle. Les règles d'interface, EP-19 et les décisions du chef priment.
---

# Audit du site vitrine

Deux audits en un : la finition (« premium ») et le référencement (SEO pour Google, GEO pour les assistants d'IA). **Priment** : `docs/plan/regles-interface.md` (RI), le poids EP-19 (204 800 octets par page, le candidat le plus lourd du `srcset` compté, `npm run test:poids`), la CSP du site (`vitrine/nginx/nginx.conf`), EP-13 (aucun envoi vers un tiers sans décision du chef), EP-16 (un JSON par langue), le garde des superlatifs (`vitrine/tests/contenu.test.js`).

## 1. Finition : les trois écarts entre un site soigné et un gabarit

Noter chaque axe de 0 à 3, avec des corrections concrètes (fichier, ligne, diff) :

1. **Mouvement et retours** : boutons qui réagissent au survol **et** au focus (RI-38) ; sections qui apparaissent au défilement, une fois, discrètement ; durées et courbe de la charte (`shared/charte/jetons.json`, famille `mouvement`) ; tout s'arrête sous `prefers-reduced-motion` (RI-22).
2. **Typographie et espace** : une ou deux familles ; une échelle de tailles ; texte courant de 60 à 75 caractères par ligne ; sections généreuses ; un seul message principal par écran. **Pas d'espacement des lettres** sur un texte qui peut être arabe (RI-43).
3. **Système** : couleurs, rayons, ombres et espaces viennent des jetons (`vitrine/tests/jetons.test.js`) ; chaque élément interactif a ses états (repos, survol, appui, focus visible, désactivé).

## 2. Ce qu'un visiteur attend (relevé, pas une liste à tout faire)

Pour chaque point : ✅ présent, ❌ absent, ou sans objet. Proposer seulement ce qui sert un site vitrine.

- **Navigation** : en-tête qui reste utile au défilement sans cacher le focus (RI-16), menu mobile au pouce, lien « aller au contenu », retour en haut sur les pages longues.
- **Contenu** : FAQ dépliable (déjà balisée en `FAQPage` dans `src/components/socle/Faq.astro`), date de mise à jour des pages légales, réponses directes en tête de section.
- **Formulaires** : libellés visibles, erreurs utiles près du champ, saisie gardée, message de fin (RI-29 à RI-32).
- **Écartés sans décision du chef** : bandeau de témoins, suivi UTM, outil de mesure d'audience, bouton de discussion d'un tiers (EP-13, CSP), mode sombre.

## 3. Référencement classique (SEO)

Lire le code des pages (`src/pages/[lang]/…`) et, une fois le site construit, le HTML de `dist/` :

- `<title>` de 50 à 60 caractères et description de 140 à 160, uniques par page et par langue ; un seul `<h1>` ; titres dans l'ordre.
- `hreflang` entre les langues publiées (`src/i18n/langues.js`), adresse canonique, renvois des anciennes adresses (`astro.config.mjs`, `RENVOIS`).
- `robots.txt` et plan du site (`sitemap.xml`) : **absents aujourd'hui** ; les ajouter est à décider avec la mise en ligne (VIT-06).
- Images : `alt` utile, dimensions écrites (aucun saut de mise en page), WebP ou AVIF, `loading="lazy"` hors du premier écran ; polices en `font-display: swap`. Tout ajout se compte dans EP-19.
- Données structurées JSON-LD utiles et vraies : `Organization`, `FAQPage`, `BreadcrumbList` ; jamais une note ou un avis inventé.
- Aperçus de partage (Open Graph) par page et par langue.

Sans accès à Google Search Console, raisonner à partir des intentions de recherche (« emploi du temps université », « logiciel planning école »…), en disant que ce n'est pas mesuré. Avec un export (Performances, requêtes et pages) : viser les requêtes en positions 8 à 20 qui ont des impressions, et les pages vues mais peu cliquées (titre et description à réécrire).

## 4. Être cité par les assistants d'IA (GEO)

- Une réponse directe en une ou deux phrases en tête de chaque section, puis le détail.
- Des titres qui reprennent les vraies questions des écoles ; la FAQ balisée.
- Des faits vérifiables, avec leur source : le seul chiffre de performance publiable est la durée de calcul mesurée (`docs/conception/moteur-planification/mesures.md`) ; aucun chiffre non mesuré (règle de VIT-30).
- Contenu rendu dans le HTML (Astro le fait), page « À propos » claire, même nom et même offre partout.
- `llms.txt` à la racine, et l'accès des robots d'IA dans `robots.txt` : **décision du chef**, avec la mise en ligne.

## 5. Reprendre une section d'après un site modèle

Le chef choisit parfois un site comme modèle (usenos.org pour la page Planification, 6 déc.). La règle : **on reprend la clarté et l'ordre, jamais le contenu** ; ni phrase, ni image, ni mise en page reconnaissable ; rien ne vient d'une copie du site modèle. Méthode :

1. Décrire le modèle en mots : l'ordre des blocs, ce que dit chacun, la place de l'appel à l'action, le mouvement (avec les noms exacts des effets).
2. Écrire, pour chaque bloc, ce que Planner y met : ses textes, ses captures sur données fictives (script de VIT-29b), sa charte.
3. Vérifier le poids (EP-19), axe-core à 390 et 1 440 px, le mouvement réduit, les trois langues si elles sont publiées.

## Sortie attendue

Un tableau de score (trois axes de finition, puis SEO et GEO), les dix corrections classées par effet sur effort, les points qui reviennent au chef (témoins, mesure, `robots.txt`, `llms.txt`), puis les corrections faites dans le code quand la mission le permet, avec la grille de relecture (`regles-interface.md`, § 9) dans la PR.
