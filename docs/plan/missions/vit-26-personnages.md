# Mission · VIT-26 · des personnages légèrement animés, un par rôle, et une comparaison plus vivante

| | |
|---|---|
| État | ouverte : plan et planche d'essai à écrire, au chef |
| Agent | **Codex, session de l'éditeur**, après le lot en cours de VIT-25 : il tient déjà les animations du site (VIT-25) et a fait les illustrations des jeux (« Atelier isométrique ») et celles de VIT-09c ; un seul style suppose une seule main |
| Modèle recommandé | son modèle le plus fort, effort élevé : dessin, animation et poids des pages (EP-19) à tenir ensemble |
| Attribuée le | 2026-11-29, par le coordinateur ; accord du chef : oui, le 2026-11-29 (« des personnages dans le même style, légèrement animés ; un personnage au niveau de la comparaison, rendue plus dynamique ») |
| Module et chantier | [VIT](../modules/VIT-site-vitrine.md) · hors chantier, sur la demande du chef, comme VIT-20 à VIT-25 |
| Fonction | VIT-26 : une famille de personnages originaux, un par rôle de Planner, dans le style des illustrations du site, légèrement animés, posés à côté des illustrations et dans la comparaison · taille M |
| Branche | `feat/vit-26-personnages`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\vit-26-personnages` |
| Plan de conception | à écrire : `docs/conception/vitrine/vit-26-personnages.md` · au chef (choix de produit et de charte) |

## Ce que le chef a demandé (29 nov.)

- Des **personnages**, dans l'esprit de ceux de certains créateurs de formulaires en ligne, qui **accompagnent chaque illustration** du site.
- **Tous dans le même style**, celui des illustrations du site.
- **Légèrement animés.**
- **Un personnage dans la comparaison**, rendue **plus dynamique** : le comparatif « Pourquoi Planner » de l'accueil (`components/accueil/ComparatifInteractif.astro`) et la page « Comparer » (`pages/[lang]/comparer.astro`).

## Critère de « terminé »

- Une famille de personnages **originaux** (jamais la copie d'un personnage existant), un par rôle : enseignant, élève, administration, parent, vacataire (liste à confirmer au plan), dans un seul style, accordé à la charte v3 (teintes `app-<id>`, bleu nuit `#1A2A6C`).
- Un personnage **par section** qui porte une illustration, pas davantage ; sur téléphone, il passe sous l'illustration ou se masque (dit au plan).
- **Animation légère** : quelques secondes au plus, déclenchée quand le personnage entre à l'écran, sans boucle infinie ; **rien ne bouge** si le mouvement réduit est demandé ; aucune dépendance nouvelle (Motion est déjà au site, ou CSS seul).
- **La comparaison** : le personnage réagit à l'onglet ou au critère montré ; le comparatif reste utilisable sans JavaScript (le tableau de repli de VIT-14 ne change pas) ; textes de `comparer.json` inchangés, ou nouvelles phrases visées par le chef.
- **Poids** : chaque page reste sous **200 Ko transférés** (EP-19, contrôlé par la CI de VIT-19) ; cible : quelques kilo-octets par personnage (SVG de préférence).
- **Accessibilité** : personnages décoratifs (`alt=""` ou `aria-hidden`), contrastes inchangés, axe sans violation.
- **Neutralité** : aucune personne réelle, aucun nom d'école, aucun signe propre à un pays ; `node scripts/verifier-neutre.mjs` passe.
- Tests du site verts (unitaires, rendus, parcours), dont un test qui prouve que le mouvement réduit coupe l'animation.

## Périmètre d'écriture

L'agent peut modifier :

- `vitrine/src/components/` : un nouveau dossier `personnages/`, et la pose dans `socle/OuverturePage.astro`, `accueil/ComparatifInteractif.astro` (et son CSS), `comparer/` ;
- `vitrine/public/personnages/` (ou `shared/personnages/` si le plan montre qu'ils servent aussi à l'application ; à dire au plan) ;
- `vitrine/tests/` : ses tests ;
- `docs/conception/vitrine/vit-26-personnages.md`, le fichier du module VIT et sa fiche de session (pas `docs/plan/suivi.md` : le coordinateur le tient).

L'agent ne touche pas :

- les boucles et médias de VIT-25 (`vitrine/public/videos/`, `components/presentation/`) : même agent, autre branche ; s'il faut les croiser, le dire au plan ;
- les pages Quiz et Jeux, qui attendent QJE-17 (17c) ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande.

## Ce qui est déjà décidé

- Personnages dans le même style que les illustrations du site, légèrement animés, un dans la comparaison (chef, 29 nov.).
- Illustrations des jeux : « Atelier isométrique » (chef, 29 nov.) ; illustrations des pages : VIT-09c ; charte v3 ; logos de la série B.
- EP-19 : 200 Ko transférés par page au plus (VIT-19).
- Le site n'écrit aucun pays ni superlatif (VIT-18, VIT-18b).

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Quel style exact : celui des illustrations des jeux (« Atelier isométrique ») ou celui des illustrations des pages (VIT-09c), s'ils diffèrent ? | montrer les deux sur la planche, le chef choisit | chef, sur la planche |
| 2 | Créés pour Planner, ou pris dans une banque libre ? | créés pour Planner (un seul style garanti) ; banque libre seulement si sa licence permet la modification et l'usage commercial | chef |
| 3 | SVG animé ou image animée ? | SVG animé (léger, net à toute taille) ; une image animée seulement si le style ne se rend pas en SVG, et dans le budget d'EP-19 | chef, sur la planche |
| 4 | Les personnages servent-ils aussi dans l'application (écrans vides, aide) ? | plus tard, par une autre fonction ; les ranger dans `shared/` dès maintenant si c'est sans coût | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : VIT-26 (des personnages légèrement animés, un par rôle, et une comparaison
plus vivante), module VIT, hors chantier sur la demande du chef.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/vit-26-personnages.md.
Branche : feat/vit-26-personnages, depuis origin/main, dans le dossier ..\travaux-planner\vit-26-personnages.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : écris docs/conception/vitrine/vit-26-personnages.md (modèle docs/plan/modeles/conception.md), avec tes
questions numérotées et une proposition chacune, et une PLANCHE D'ESSAI : trois personnages (enseignant, élève,
administration) dans les deux styles possibles (question 1), dont un animé, et une maquette du comparatif de l'accueil
avec son personnage. Mesure le poids de chaque personnage. Commite le plan et la planche seuls ; le chef choisit.
Règle d'inspiration : des personnages originaux, jamais la copie d'un personnage ou d'un style de marque existant.
Règles : pas de code avant le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push.
Quand tu as fini, dis-le dans ta boîte (sortie/) : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-11-29 | fiche écrite après la demande du chef ; déposée dans la boîte de Codex, pour sa session de l'éditeur, après le lot en cours de VIT-25 | ouverte |

## Précisions du chef du 30 novembre

Elles remplacent ce qui, plus haut, dit le contraire ([decisions.md](../decisions.md), 30 nov.) :

- **Style visé** : des personnages 3D au rendu doux et arrondi, façon figurines (deux références du chef, gardées hors du dépôt, jamais reprises telles quelles). Le style des illustrations du site et le SVG ne sont plus imposés.
- **Source** : des bibliothèques gratuites seulement, et plus des personnages dessinés pour Planner. Une seule famille cohérente pour tous les rôles ; la licence de chaque personnage relevée dans le plan. Une citation d'auteur sur le site revient au chef.
- **Animation** : optionnelle ; si elle existe, les règles ci-dessus restent.
- Inchangés : un personnage par rôle et un dans la comparaison, EP-19 (200 Ko par page), plan et planche au chef avant le code, comparaison finale avec le travail du collaborateur du chef.

## VIT-26b · essai de personnages modelés dans Blender (chef, 30 nov.)

| | |
|---|---|
| Agent | **Codex, lancement sans éditeur** (la session de l'éditeur garde les images générées) |
| Branche | `etude/vit-26b-blender`, depuis `origin/main` ; dossier `..\travaux-planner\vit-26b-blender` (créé par le coordinateur) |
| Objet | nos propres personnages, modelés par script dans Blender 5.2 (installé : `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`, en mode sans fenêtre `-b -P`), dans le style 3D doux et arrondi des références du chef, sans reprendre leurs personnages ; ils nous appartiennent et pourront s'animer plus tard |
| Livrable | un plan court (`docs/conception/vitrine/vit-26b-blender.md`) et un **essai** : un personnage (l'enseignant) produit par un script Python reproductible, rendu en PNG 512 px de face et de trois quarts, poids en WebP, temps de rendu ; si le temps le permet, une variante (élève) qui réutilise le même script avec d'autres paramètres ; **planche au chef** |
| Périmètre | le plan ; les scripts dans `vitrine/outils/personnages/` (nouveau dossier) ; la fiche de session. Les rendus restent **hors du dépôt**, dans `..\boites\ressources\vit-26\blender\`, jusqu'au visa. Aucun fichier de `vitrine/src` ni de `vitrine/public` |
| Comparaison | avec les images générées (session de l'éditeur) et le travail du collaborateur du chef : le chef choisit à la fin |

## Choix du chef du 30 novembre, 11 h 55

**Les personnages modelés dans Blender (VIT-26b) sont retenus** pour le site et les vidéos publicitaires. Les images générées et Icons8 sont abandonnés. Sources sur le poste du chef : scripts dans le dépôt, fichiers `.blend` et GLB hors du dépôt (`..\travaux-planner\atelier-personnages\`). **Le placement à côté de l'illustration principale est écarté** : nouvelle planche des personnages intégrés aux vraies pages, deux ou trois propositions par page, avant tout code. Lot en cours chez Codex sans éditeur depuis 11 h 51 : famille complète, squelette, poses, sources, planche d'intégration.

## VIT-26c · la famille complète, par une session Claude (chef, 30 nov., 12 h 10)

Pendant l'absence de quota de Codex (jusqu'à 14 h 17), **à la demande du chef**, une session Claude ouverte par le chef fait les **quatre personnages manquants** : administration, parent, vacataire, et un personnage pour le comparatif (une direction d'établissement). Elle reprend le script de VIT-26b, dans le même style.

| | |
|---|---|
| Agent | session Claude (VS Code) ouverte par le chef ; Opus 5.5 ou Fable 5.2 |
| Branche | `etude/vit-26b-famille`, partie de `8f1bb0b9` (`etude/vit-26b-blender`) ; dossier `..\travaux-planner\vit-26b-famille` (créé par le coordinateur) |
| Périmètre | `vitrine/outils/personnages/` (scripts) ; `docs/conception/vitrine/vit-26b-blender.md` (section « Famille ») ; sa fiche de session. Rendus hors du dépôt dans `..\travaux-planner\boites\ressources\vit-26\blender\famille\` |
| Hors périmètre | squelette et poses, fichiers `.blend` et GLB de l'atelier, intégration au site, `vitrine/src` et `vitrine/public`, `suivi.md`, `decisions.md` : la suite est à Codex au retour de son quota |
| Fin | avant 14 h 15 de préférence, tout commité ; Codex part de la tête de cette branche |
