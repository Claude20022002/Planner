# Session du 2026-12-27 · COU-16, lot 2 · `feat/cou-16-2-telephone`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), coordination de Cursor |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-16-2-telephone` |
| Base | `feat/cou-16-1-serveur` ; à relier à `main` après sa fusion |

## Objectif de la session

Écrire les écrans du téléphone : « Mes cours », un cours en deux onglets, « À faire », et le choix du thème par le prof.

## Plan

[COU-16](../conception/espace-de-cours/cou-16-flux-du-cours.md), validé par le chef le 27 déc. Le chef essaie ce lot sur son iPhone **avant** la fusion, qui demande son accord.

## Fait

- `shared/cours/flux.js` : état d'un devoir, groupes d'« À faire », ordre des publications et des thèmes, couleur d'un cours. Le site s'en servira au lot 3.
- « Mes cours » : première ligne « À faire », puis une ligne par cours avec sa pastille.
- Un cours : bandeau, onglets « Flux » et « Travaux et devoirs ». Les anciens liens ouvrent le bon onglet.
- « À faire » : en retard, à rendre, rendus, tous cours réunis ; la dernière copie hors ligne.
- Le prof choisit un thème, sans obligation, en donnant un devoir. Sans section dans la classe, le choix n'apparaît pas.
- Les devoirs ont une seule copie sur le téléphone, sans la consigne. L'école ferme la fonction : la copie s'efface.
- Une lecture qui échoue (annonces, devoirs, projets, séances, enseignants) garde sa dernière copie ; l'écran le dit et propose de réessayer. Avant, elle passait pour vide.

## Remarque du chef après son essai (28 déc.)

- « Votre prof » s'ouvre toujours. Avant, la ligne d'un prof sans fiche ne réagissait pas ; la fiche dit maintenant qu'elle n'est pas encore remplie.
- Si les profs n'ont pas pu être lus, la fiche propose de réessayer au lieu de dire qu'elle n'existe plus.
- Trois tests échouent sans la correction, passent avec.

## Écarts et choix à connaître

- **Couleur d'un cours** : d'après son code, et non son identifiant, pour garder celle de l'emploi du temps. Plan corrigé (§ 4.1).
- **Aperçus en image des supports** : en Wi-Fi, la liste des supports montrait une grande image par fichier. La maquette validée a des lignes simples : les images n'y sont plus. L'aperçu s'ouvre toujours au toucher.
- La page `cours/supports/` et les blocs de MOB-24 sont retirés : ils n'avaient plus d'usage.

## Vérifié

- Suite entière du téléphone : 1 797 tests, 220 fichiers. Trois échecs au premier passage (texte orange, espace hors de l'échelle, ancien test des supports), corrigés puis relancés : verts.
- Tests nouveaux : règles communes (8), écrans du cours et d'« À faire » (22), choix du thème (2), lectures et copies.
- ESLint sur `src` entier : 0 erreur, les 3 avertissements habituels.
- Neutralité et ton : rien à signaler.
- `rendu_le`, ajouté au lot 1 : 20 tests d'intégration verts sur une vraie base.

## Non vérifié

- Aucun écran vu sur un vrai téléphone, ni avec VoiceOver ou TalkBack, ni en sombre, ni à 200 %.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : COU-16 → lot 2 codé, en essai chez le chef ; lot 3 (site) à faire.

## Prompt de reprise

```text
Tu reprends COU-16, lot 2 (téléphone), sur feat/cou-16-2-telephone.
Lis AGENTS.md, docs/conception/espace-de-cours/cou-16-flux-du-cours.md et cette fiche.
Le code et les tests sont faits. Reste : les remarques du chef après son essai sur l'iPhone, relier à main une fois le lot 1 fusionné, ouvrir la PR, puis demander l'accord de fusion.
Ensuite : lot 3, le site, avec les règles de shared/cours/flux.js.
```
