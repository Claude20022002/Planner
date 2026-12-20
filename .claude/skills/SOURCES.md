# D'où viennent ces skills

Récupérés le 13 octobre 2026 pour le travail sur la vidéo et le marketing de HESTIM Planner. Ce sont des consignes écrites par des tiers : les relire avant de s'y fier, et après toute mise à jour.

| Dossier | Source | Version copiée | Licence |
|---|---|---|---|
| `video`, `copywriting`, `product-marketing`, `social`, `marketing-psychology`, `ad-creative` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | commit `1efedbc` | MIT (Corey Haines, 2025) |
| `remotion-best-practices` | [remotion-dev/skills](https://github.com/remotion-dev/skills), skills officiels de Remotion | commit `7ba4dcf` | non indiquée dans le dépôt |

Ce qui n'a pas été copié : les dossiers `evals/` (jeux d'essai des skills), `remotion-maps/` (cartes animées, sans usage ici : le lien du skill Remotion vers ce dossier ne mène donc nulle part) et les fichiers `agents/openai.yaml`.

Les skills de marketing lisent `.claude/product-marketing.md` avant de poser des questions : c'est la fiche de positionnement du produit.

Mise à jour : `npx skills add coreyhaines31/marketingskills` et `npx skills add remotion-dev/skills`, puis relire ce qui a changé.

## Skills de coordination, écrits pour Planner

`coordination`, `relecture-branche` et `fin-de-session` sont écrits ici, le 15 novembre 2026, à partir d'`AGENTS.md` et de `docs/plan/organisation.md`. Aucun texte ni script n'a été copié. Trois skills publics ont été lus avant, pour leurs idées :

| Skill lu | Source | Licence | Idée reprise | Pourquoi il n'est pas installé |
|---|---|---|---|---|
| `multi-agent-orchestration` | [davidchicano/presuntamente](https://github.com/davidchicano/presuntamente/blob/main/.agents/skills/multi-agent-orchestration/SKILL.md) | AGPL-3.0 (code), CC BY-SA 4.0 (contenu) | chaque session déclare les fichiers qu'elle écrira | version 0 ; demande d'ajouter un hook aux réglages ; licence |
| `codex-handoff` | [PaulRBerg/agent-skills](https://claudeskills.info/skills/paulrberg/agent-skills/codex-handoff/), lu sur un annuaire | MIT, d'après l'annuaire | comparer les fichiers modifiés au périmètre | lance Codex sans bac à sable ni approbation ; commite sans demander |
| `multi-agent-coordination` | [culpritchaos/interlock](https://skills.sh/culpritchaos/interlock/multi-agent-coordination), lu en partie | MIT | un tableau des agents actifs | écrit pour une autre équipe |

## Skills d'interface, adaptés à Planner (8 déc. 2026)

`conception-mobile` et `audit-vitrine` sont écrits ici le 8 décembre 2026, à la demande du chef, à partir de cinq skills d'une archive qu'il a fournie (« Skills UX-UI (TikTok) », auteur et licence non indiqués). Ils ont été relus et réécrits pour Planner ; les règles d'interface (`docs/plan/regles-interface.md`), la charte et les décisions du chef priment sur eux.

| Skill d'origine | Repris dans | Ce qui est écarté, et pourquoi |
|---|---|---|
| `ui-motion-mobile` | `conception-mobile`, § 3 et 4 | recettes CSS (sans objet dans React Native) ; durées libres (RI-22 : celles de la charte) ; indicateur dès 300 ms (RI-35 : 1 s) ; renvoi vers l'installation d'un dépôt tiers |
| `ux-psychology` | `conception-mobile`, § 5 | rareté et urgence commerciales (application scolaire) ; tests A/B (aucune mesure sans décision du chef) |
| `design-inspiration-brief` | `conception-mobile`, § 2 ; `audit-vitrine`, § 5 | liens non vérifiés de la vidéo d'origine ; on reprend une idée, jamais un écran (règle du chef du 6 déc.) |
| `premium-site-audit` | `audit-vitrine`, § 1 et 2 ; `conception-mobile`, § 6 | `letter-spacing` négatif des titres (RI-43) ; témoins, UTM, mode sombre, bouton de discussion d'un tiers (EP-13, CSP, sans décision du chef) |
| `seo-geo-audit` | `audit-vitrine`, § 3 et 4 | appels à des outils payants ou à un connecteur Search Console ; `llms.txt` et accès des robots d'IA laissés au chef |

L'archive d'origine n'est pas copiée dans le dépôt.

## Skills techniques de l'application mobile (8 déc. 2026)

Copiés à la demande du chef, après relecture, pour compléter `conception-mobile` du côté du code. Chacun porte en tête une **note de Planner** (règles d'interface, charte, décisions du chef, aucune dépendance nouvelle sans lui) ; le reste du texte est celui de l'éditeur.

| Dossier | Source | Version copiée | Licence |
|---|---|---|---|
| `expo-animation`, `expo-router`, `expo-data-fetching`, `expo-design-system`, `expo-dev-client`, `expo-upgrade` | [expo/skills](https://github.com/expo/skills), skills officiels d'Expo (`expo-animation` écrit par Emil Kowalski) | commit `aa82c0c` | MIT (650 Industries ; Emil Kowalski pour `expo-animation`) |
| `react-native-best-practices` | [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills) | commit `59e9d17` | MIT (Callstack Incubator) |

**Non copiés, et pourquoi** :

- `expo-overview` : il envoie d'abord vers `@expo/ui` et vers les services EAS ;
- `expo-ui` et `expo-native-ui` : `@expo/ui` serait une dépendance nouvelle ; les SF Symbols et les couleurs système contredisent la charte et UIX-10h (icônes Lucide, composants maison) ;
- `expo-project-structure` : il ne sert qu'à un projet neuf ;
- les skills `eas-*` : EAS est un service en ligne à compte, et D8 a retenu la recette locale ;
- les autres skills d'Expo : sans usage ici ;
- chez Callstack, `react-native-testing` : l'application teste avec `react-test-renderer`, pas avec React Native Testing Library ; `react-navigation` : l'application utilise Expo Router ;
- les fichiers `agents/openai.yaml` et les images de `react-native-best-practices/references/images/` (6 Mo) ne sont pas copiés ; les liens vers ces images ne mènent nulle part.

Mise à jour : relire ce qui a changé dans les deux dépôts, recopier, puis remettre la note de Planner en tête de chaque `SKILL.md`.

## Skill d'écriture des textes de l'application (9 déc. 2026)

| Dossier | Source | Version copiée | Licence |
|---|---|---|---|
| `humanizer` | [blader/humanizer](https://github.com/blader/humanizer), `SKILL.md` seul (consignes sans script ; `scripts/`, `agents/` et les greffons non copiés) | commit `a32f244`, version 4.0.0 | MIT (Siqi Chen, 2025) |

Écrit pour l'anglais, relu avant copie : une note de Planner en tête adapte son usage au français de l'application. Mise à jour : relire ce qui a changé dans le dépôt, recopier, puis remettre la note.

## Skills juridiques, écrits pour Planner (11 déc. 2026)

`protection-donnees` et `juridique` sont écrits ici le 11 décembre 2026 (QUA-17d, décision du chef du même jour, [plan](../../docs/conception/qualite/qua-17d-skills-juridiques.md)). Aucun skill public n'a été lu ni copié. Ils **renvoient** aux documents de QUA-17 au lieu de les recopier, et ne sont pas un avis juridique.

| Dossier | Sources | Textes de loi lus à leur source pour l'écrire |
|---|---|---|
| `protection-donnees` | `docs/plan/conformite.md`, `docs/conformite/` (registre, grille ASVS, fiche d'installation), `docs/envois-sortants.md`, `securite-droits` (forme et renvois), décisions du chef du 17 nov., du 5 déc. et du 11 déc. | loi 09-08 (art. 1, 3 et 21), copie de la CNDP lue le 11 déc. ; RGPD, par `conformite.md` |
| `juridique` | plan de VIT-12, `LICENSE`, module VEN, module MKT, décisions du chef sur les images (QJE-15 et QJE-18), Icons8 (VIT-26), le comparatif (VIT-14), Q-18, Q-19, Q-23 et le questionnaire du 3 déc. | loi 09-08 (art. 10), copie de la CNDP ; directive 2002/58/CE (art. 13), EUR-Lex, lus le 11 déc. Les textes français (mentions légales, prospection) sont marqués « à vérifier » |
