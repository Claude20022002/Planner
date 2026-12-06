# Mission · VIT-29a · Composants du site à la manière de nOS, et illustrations dessinées pour nous

| | |
|---|---|
| État | ouverte |
| Agent | Codex (sans éditeur, par `envoyer.ps1`) |
| Modèle recommandé | son modèle le plus fort, effort élevé : composants partagés par tout le site, accessibilité, arabe de droite à gauche, poids des pages (EP-19) |
| Attribuée le | 2026-12-05, par le coordinateur ; accord du chef : oui, le 2026-12-05 (« donne la conception du site à Codex et Cursor ») |
| Module et chantier | [VIT](../modules/VIT-site-vitrine.md) · demande du chef du 5 déc., avec VIT-28 |
| Fonction | VIT-29a : quatre composants du socle (cadre d'ordinateur, phrase qui se colore, deux colonnes, FAQ dépliante unique), puis des illustrations SVG dessinées pour nous · taille M |
| Branche | `feat/vit-29a-composants`, depuis `doc/etude-planificateurs` (`1b7929fd` puis le commit des fiches) |
| Dossier de travail | `..\travaux-planner\vit-29a-composants` |
| Plan de conception | [vit-29-style-captures.md](../../conception/vitrine/vit-29-style-captures.md), § 3 bis à 8 · validé par le chef le 5 déc. |

## Critère de « terminé »

Étape 1 :
- `CadreOrdinateur.astro`, `PhraseDefilement.astro`, `SectionDeuxColonnes.astro` et `Faq.astro` existent dans `vitrine/src/components/socle/`, sans texte en dur, documentés en tête ;
- `Faq.astro` remplace `FaqRole.astro` et la FAQ de `pages/[lang]/faq.astro` : `<details>` natif, lisible sans JavaScript, au clavier, avec le JSON-LD tiré des mêmes textes ;
- la phrase est lisible en entier sans animation (`prefers-reduced-motion`, navigateur sans `animation-timeline`, JavaScript coupé) ;
- les deux colonnes passent en une sous 900 px et s'inversent en arabe ;
- construction du site verte, contrôle EP-19 vert sur les pages touchées ; **commit de l'étape 1 annoncé dans le rapport** : l'agent de Cursor (VIT-29b) en dépend.

Étape 2 :
- trois à cinq illustrations SVG originales dans `vitrine/src/components/illustrations/`, style proche de Microsoft Teams (aplats, formes arrondies, personnages simples, sans visage détaillé), palette de la charte v3 ; **aucune image de Microsoft copiée ni décalquée** ; chacune sous 15 Ko ;
- une planche PNG de ces illustrations dans `..\boites\ressources\vit-29a\` pour le choix du chef ; leur placement dans les pages est fait par VIT-29b.

## Périmètre d'écriture

L'agent peut modifier :
- `vitrine/src/components/socle/` : les quatre fichiers neufs seulement ;
- `vitrine/src/components/fonctions/FaqRole.astro`, `vitrine/src/components/fonctions/PageRole.astro`, `vitrine/src/pages/[lang]/faq.astro` ;
- `vitrine/src/components/illustrations/` (neuf) et un fichier de textes à part pour leurs textes de remplacement ;
- les tests du site qui portent sur ces fichiers ; sa fiche de session.

L'agent ne touche pas :
- `vitrine/src/components/accueil/`, `comparer/`, `personnages/`, `pages/[lang]/applications/emploi-du-temps.astro`, `vitrine/public/captures/`, `vitrine/public/personnages/`, `vitrine/scripts/` : mission VIT-29b ;
- `docs/plan/suivi.md`, `docs/plan/decisions.md` ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande dans `sortie\`.

## Ce qui est déjà décidé

- Plan VIT-29 validé par le chef le 5 déc., avec ses réponses (§ 3 bis) : captures plutôt qu'illustrations dessinées ; personnages 3D retirés (VIT-29b) ; illustrations dessinées pour nous sur quelques pages ; supérieur d'abord ; phrases claires et entières.
- **Tout texte passe par le skill unslop** (`~/.agents/skills/unslop`, à appeler explicitement) : pas de tournures génériques, pas de tirets en guise de ponctuation, une idée par phrase.
- Règles du dépôt : fichiers courts, commentaire de rôle en tête, noms en français, rien de réel, aucune image ni aucun texte du site de nOS (références hors dépôt : `G:\usenos\`, lecture seule).

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Sur quelles pages placer les illustrations ? | « Pourquoi Planner », Contact, À propos ; trois au plus | coordinateur, avec la planche |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : VIT-29a (composants du site et illustrations), module VIT.
Lis AGENTS.md, docs/plan/README.md, puis ta fiche docs/plan/missions/vit-29a.md
et le plan docs/conception/vitrine/vit-29-style-captures.md (§ 3 bis à 8).
Branche feat/vit-29a-composants, dossier ..\travaux-planner\vit-29a-composants.
Tu n'écris que dans le périmètre de la fiche. Tout texte passe par le skill unslop.
Étape 1 d'abord (quatre composants et la FAQ unique), commitée et annoncée dans ton rapport,
puis étape 2 (illustrations SVG originales, planche dans ..\boites\ressources\vit-29a\).
Si tu ne peux pas écrire dans le git partagé, livre un bundle dans ta sortie, comme pour CX-25.
Fiche de session à jour, suivi.md non modifié, jamais de git push.
Rapport dans ta sortie à la fin de chaque étape : commits, tests et chiffres, poids des pages, questions numérotées avec proposition.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 | mission écrite et envoyée | — |
| 2026-12-05 14 h 30 | relecture de `44e9ec34` (bundle de Codex relevé ; dossier propre) : périmètre tenu, quatre composants courts et commentés, `FaqRole.astro` laissé en relais ; construction (43 pages), 176 unitaires, 97 rendus, EP-19 et neutralité relancés par le coordinateur, conformes au rapport ; navigateur (11 vérifications) cru sur parole | **prête pour la PR** |
