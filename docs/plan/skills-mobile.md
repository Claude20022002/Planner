# Skills pour l’application mobile

Index d’une page (question 16 du plan [mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md)). **Aucun skill n’est modifié** ici : seulement quel skill lire à quelle étape. Les fichiers vivent dans .claude/skills/.

## Retenus

| Skill | Quand | Pour |
|---|---|---|
| conception-mobile | **avant tout écran** ou retouche visuelle | brief de design, mouvement, attente, états (RI-22, RI-27, RI-35) |
| expo-data-fetching | avant préchargement, cache, coupure | lecture hors ligne et annulation ; lire aussi la référence *offline-and-cancellation* |
| react-native-best-practices | ouverture à froid, poids, perf | démarrage, rendu, taille |
| expo-router | routes et onglets | structure des écrans |
| expo-design-system | style et audit visuel | audit ; éviter les rendus génériques |
| expo-dev-client | build d’essai Android | client de développement, profil preview |
| expo-animation | **seulement sur brief** conception-mobile | mouvement validé ; pas d’animation « pour faire joli » |
| fin-de-session | fin de chaque session | fiche, commits, prompt de reprise |
| relecture-branche | avant de rendre une PR | relecture contre le plan validé |

## Écartés (avec raison)

| Sujet / skill typique | Pourquoi écarté pour le mobile Planner |
|---|---|
| TypeScript | le mobile et le dépôt sont en JavaScript ; pas de migration TS dans ce chantier |
| Supabase / Firebase / GraphQL / PostgreSQL côté client | l’API est celle de Planner (/api/…) ; pas de BaaS tiers dans l’app |
| Zustand (ou store global tiers) | état local et contextes déjà en place ; pas de nouvelle lib d’état sans décision |
| Maps / GPS / Biométrie / Caméra | hors parcours étudiant du pilote (MOB-06 / MOB-03 / test A/B/C) |
| EAS Submit / magasins / CI mobile | hors périmètre (pas de publication magasin dans ce lot) |
| Méta-skills génériques (agent, repo, etc.) | redondants avec [AGENTS.md](../../AGENTS.md) et l’organisation du plan |

## Usage sur la version C (feat/mob-ab-c)

| Étape | Skills |
|---|---|
| 1 — protocole et index (ce chantier docs) | fin-de-session en clôture |
| 2 — préchargement MOB-06 | expo-data-fetching (+ offline-and-cancellation) ; conception-mobile si un écran change |
| 3 — MOB-03 si la mesure l’exige | react-native-best-practices ; expo-dev-client pour mesurer |
| 4 — parcours et avis | protocole [comparaison-abc.md](../recette/comparaison-abc.md) ; relecture-branche |
