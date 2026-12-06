# Mission · VIT-29b · Vraies captures dans l'ordinateur, accueil du supérieur, retrait des personnages

| | |
|---|---|
| État | ouverte |
| Agent | agent de Cursor (sans éditeur, par `envoyer.ps1`) |
| Modèle recommandé | son modèle le plus fort : script qui lance l'application, trois langues, accueil du site, poids des pages (EP-19) |
| Attribuée le | 2026-12-05, par le coordinateur ; accord du chef : oui, le 2026-12-05 (« donne la conception du site à Codex et Cursor ») |
| Module et chantier | [VIT](../modules/VIT-site-vitrine.md) · demande du chef du 5 déc., avec VIT-28 |
| Fonction | VIT-29b : un script qui capture Planner sur les données fictives, puis l'accueil refait pour le supérieur avec ces captures dans un cadre d'ordinateur et la phrase qui se colore ; personnages 3D retirés · taille M |
| Branche | `feat/vit-29b-captures`, depuis `doc/etude-planificateurs` (`1b7929fd` puis le commit des fiches) |
| Dossier de travail | `..\travaux-planner\vit-29b-captures` |
| Plan de conception | [vit-29-style-captures.md](../../conception/vitrine/vit-29-style-captures.md), § 3 bis à 8 · validé par le chef le 5 déc. |

## Critère de « terminé »

Étape 1 (ne dépend de personne) :
- `vitrine/scripts/captures/` : un script Playwright qui lance le frontend sur l'API de démonstration fictive de VIT-25, ouvre chaque écran voulu, et écrit des WebP en deux tailles dans `vitrine/public/captures/<écran>/`, en français, en anglais et en arabe ;
- il échoue s'il ne trouve pas un écran attendu ; il ne montre aucune donnée réelle (relecture de chaque capture) ;
- écrans du **supérieur d'abord** : semaine d'un groupe avec CM, TD et TP, séance non placée et sa raison, demande de report validée, appel d'une séance.

Étape 2 (après l'étape 1 de VIT-29a, annoncée par le coordinateur) :
- l'accueil parle d'abord au supérieur, en phrases claires et entières ; la phrase qui se colore : « Planner calcule l'emploi du temps de votre établissement. Pour chaque séance qu'il ne peut pas placer, il dit pourquoi. » (texte final relu par le chef avec la PR) ;
- les captures remplacent `IllustrationSemaine`, `IllustrationAppel` et `IllustrationQuiz`, dans `CadreOrdinateur` ; sections de contenu en `SectionDeuxColonnes` ;
- les personnages 3D sortent du site (composant, images, placements dans l'accueil, Comparer et Emploi du temps) : ils sont archivés sur G:, rien n'est perdu ;
- la FAQ de la page Emploi du temps passe sur `Faq` ; les illustrations de VIT-29a sont placées où le coordinateur l'indique ;
- construction verte, EP-19 vert sur chaque page touchée (chiffres avant et après dans le rapport), arabe de droite à gauche vérifié.

## Périmètre d'écriture

L'agent peut modifier :
- `vitrine/scripts/captures/` (neuf), `vitrine/public/captures/`, `vitrine/public/personnages/` ;
- `vitrine/src/components/accueil/`, `vitrine/src/components/comparer/`, `vitrine/src/components/personnages/` ;
- `vitrine/src/pages/[lang]/applications/emploi-du-temps.astro` et les textes de l'accueil dans les JSON de langue ;
- les tests du site qui portent sur ces fichiers ; sa fiche de session.

L'agent ne touche pas :
- `vitrine/src/components/socle/`, `fonctions/`, `illustrations/`, `pages/[lang]/faq.astro` : mission VIT-29a (il les utilise, il ne les modifie pas) ;
- `frontend/` et `backend/` : il lance l'application, il ne la modifie pas ;
- `docs/plan/suivi.md`, `docs/plan/decisions.md` ;
- tout le reste : s'il doit en sortir, il s'arrête et le demande dans `sortie\`.

## Ce qui est déjà décidé

- Plan VIT-29 validé par le chef le 5 déc. (§ 3 bis) : script sur données fictives ; supérieur d'abord ; phrases claires, jamais de titres de deux mots ; personnages 3D ratés, archivés et retirés.
- **Tout texte passe par le skill unslop** (`~/.agents/skills/unslop`, à appeler explicitement).
- Règles du dépôt : fichiers courts, commentaire de rôle en tête, noms en français, rien de réel ; aucune image ni aucun texte du site de nOS (références hors dépôt : `G:\usenos\`, lecture seule).

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Quelles phrases d'accueil, à part celle qui se colore ? | l'agent les propose dans son rapport de l'étape 2, avec leur source dans le code ; le chef choisit avec la PR | chef, par le coordinateur |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : VIT-29b (captures dans l'ordinateur, accueil du supérieur), module VIT.
Lis AGENTS.md, docs/plan/README.md, puis ta fiche docs/plan/missions/vit-29b.md
et le plan docs/conception/vitrine/vit-29-style-captures.md (§ 3 bis à 8).
Branche feat/vit-29b-captures, dossier ..\travaux-planner\vit-29b-captures.
Tu n'écris que dans le périmètre de la fiche. Tout texte passe par le skill unslop.
Fais l'étape 1 (script de captures) maintenant ; l'étape 2 attend le message du coordinateur
qui annonce l'étape 1 de VIT-29a (composants du socle).
Fiche de session à jour, suivi.md non modifié, tout est commité, jamais de git push.
Rapport dans ta sortie à la fin de chaque étape : commits, tests et chiffres, poids des pages, questions numérotées avec proposition.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 | mission écrite et envoyée (étape 1) | — |
