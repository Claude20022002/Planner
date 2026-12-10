# Session du 2026-12-08 · Skills d'interface · `chore/skills-conception-mobile`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session de coordination, à la demande du chef |
| Chantier | outillage des agents (hors fonction) |
| Dossier de travail | `..\travaux-planner\skills-conception-mobile` |
| Point de départ | `origin/main` à `df0c69d9` |

## Objectif

Le chef a fourni une archive de cinq skills (« Skills UX-UI (TikTok) ») et demandé de les fusionner aux skills existants, pour la conception et l'amélioration de l'application mobile.

## Fait

- `.claude/skills/conception-mobile/SKILL.md` regroupe quatre skills :
  - `ui-motion-mobile` ;
  - `ux-psychology` ;
  - `design-inspiration-brief` ;
  - la partie « trois axes » de `premium-site-audit`.

  Le tout est ramené à Expo et React Native (Reanimated, `useReducedMotion`, `Pressable`), à la charte (120, 200 et 320 ms, une seule courbe), aux règles d'interface (RI-18, 19, 22, 27, 35, 36, 38, 40, 43), à EP-18 et aux décisions D4 à D8 du bloc D.
- `.claude/skills/audit-vitrine/SKILL.md` regroupe `premium-site-audit` et `seo-geo-audit` pour le site vitrine. Il tient compte d'EP-19, de la CSP, d'EP-13 et d'EP-16, et reprend la règle « on reprend l'ordre, jamais le contenu » d'un site modèle.
- `.claude/skills/SOURCES.md` dit d'où vient chaque skill et ce qui a été écarté, avec la raison.
- **Deuxième demande du chef** (« les meilleurs skills pour l'app mobile ») : sept skills officiels relus et copiés.
  - D'Expo : `expo-animation` (écrit par Emil Kowalski, l'auteur que citait `ui-motion-mobile`), `expo-router`, `expo-data-fetching`, `expo-design-system`, `expo-dev-client` et `expo-upgrade` (`expo/skills`, commit `aa82c0c`, MIT).
  - De Callstack : `react-native-best-practices` (commit `59e9d17`, MIT), sans ses images.
  - Chacun porte en tête une note de Planner : ce qui prime, aucune dépendance nouvelle sans le chef, et les écarts propres au skill (durées de la charte, UIX-10h, builds locaux de D8, client hors ligne de Planner).
  - `conception-mobile`, § 7, renvoie vers eux.
  - Les skills non copiés, et pourquoi, sont dans `SOURCES.md` : `expo-ui`, `expo-native-ui`, `expo-overview`, les `eas-*`, `react-native-testing`.

## Vérifié

- Les cinq fichiers de l'archive ne sont que des consignes en texte : aucun script, aucun lien exécuté. Ils ont été extraits hors du dépôt.
- Les faits cités ont été vérifiés dans le dépôt :
  - `useReducedMotion` dans `mobile/src/board/FlapTiles.jsx` ;
  - les jetons `mouvement` dans `shared/charte/jetons.json` ;
  - `FAQPage` dans `vitrine/src/components/socle/Faq.astro` ;
  - `hreflang` dans `EnTete.astro` et `Gabarit.astro` ;
  - l'absence de `robots.txt` et de plan du site dans `vitrine/public/`.
- `node scripts/verifier-neutre.mjs` : conforme.
- Skills d'Expo et de Callstack : clonés dans un dossier temporaire, hors du dépôt, et lus sans rien exécuter. Pour chacun, j'ai cherché les installations de paquets, EAS, `@expo/ui`, les durées et les règles absolues. Vérifié aussi dans `mobile/package.json` : `expo-router` et `jest-expo` sont présents ; `@expo/ui`, React Query, `expo-haptics` et React Native Testing Library sont absents.
- Non vérifié : aucun agent n'a encore employé ces skills sur un écran réel. Le seul script des dépôts (`expo-ui/scripts/list-components.js`, qui lit `node_modules` en local) n'est pas copié.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Faut-il installer aussi le skill d'origine de l'auteur cité par `ui-motion-mobile` ? | c'est `expo-animation`, copié avec la note de Planner | réglée (chef : « relis-les et ajoute-les ») |

## Reste à faire

1. PR #451 ouverte : le chef pousse le second commit (skills d'Expo et de Callstack) ; le coordinateur fusionne quand la CI est verte.
2. Citer `conception-mobile` dans les fiches de mission du bloc D (MOB-02, MOB-01) et d'UIX-10h, et `audit-vitrine` dans celles du site.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\skills-conception-mobile" push -u origin chore/skills-conception-mobile
gh pr create --base main --head chore/skills-conception-mobile --title "Skills : conception de l'application mobile et audit du site vitrine" --fill
```

## Prompt de reprise

```text
Branche chore/skills-conception-mobile (dossier ..\travaux-planner\skills-conception-mobile) : deux skills écrits
le 8 déc. pour Planner, conception-mobile et audit-vitrine, à partir de l'archive « Skills UX-UI (TikTok) » du chef.
Lis cette fiche et .claude/skills/SOURCES.md. Reste : push et PR par le chef, puis citer les skills dans les fiches
de mission du bloc D, d'UIX-10h et du site. Les règles d'interface et la charte priment sur ces skills.
```
