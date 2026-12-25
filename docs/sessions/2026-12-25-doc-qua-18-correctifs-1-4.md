<!-- Rôle : fiche de session de QUA-18, version 1.4.1 du cahier des charges (correction des 31 erreurs du PDF de la 1.4). -->

# Session du 25 décembre 2026 : QUA-18, cahier des charges 1.4.1

- **Fonction** : QUA-18, version 1.4.1 du cahier des charges.
- **Branche** : `doc/qua-18-correctifs-1-4`, partie de `main` à `9af441bb`. Non poussée.
- **Dossier de travail** : `..\travaux-planner\qua-18-correctifs-1-4`.
- **Consignes** : décision du chef du 25 déc. (vers 11 h 10), transmise par la coordination Cursor. Corriger les 31 erreurs de `docs/cahier-des-charges/relecture-1.4.md` dans une 1.4.1. Les faits sont lus à `main` `9af441bb`. Le nom du service voisin n'est retiré que dans `docs/cahier-des-charges/`. Le PDF se génère sous le verrou de tests, après le feu vert du coordinateur (donné à 11 h 23).
- **État de la fonction** : corrections écrites et commitées. La génération finale du PDF, sa relecture et le pointage des 31 points restent à faire.

## Fait

| Commit | Contenu |
|---|---|
| `cc7d3910` | Relecture du PDF publié de la 1.4 : 31 erreurs (1 bloquante, 12 majeures, 18 mineures). |
| `3aeba310` | Plan court des corrections. |
| `a7c8ae0e` | Plan : le point 2 est limité au cahier. Relecture : F6 sans nom de service. |
| `c8e71f8f` | Chaîne de génération : flottants, légendes « Tableau », annexes en chapitres d'annexe, figure 8.1 en pleine page, largeurs de colonnes lues dans le Markdown, coupures du code, état décrit sur la couverture, état des modules avant la conclusion de la partie 6. |
| `5735aa13` | `routes-api.mjs` lit le préfixe dans `backend/app.js` et contrôle que chaque fichier monté a un préfixe (F5). Légendes des deux tableaux produits (R13). |
| `98abe927` | Huit captures recadrées sur la partie utile de l'écran. |
| `50f72c70` | Texte : faits lus à `9af441bb` (migrations, application mobile de l'enseignant, § 9.6, moteur, E6b, source de l'annexe D), service voisin, structure des parties 6 et 12, largeurs des tableaux, ligne 1.4.1 du suivi des révisions. |
| `acb48b5b` | Largeurs de colonnes de l'annexe E. |
| `df972c77` | Mise en page, après la relecture du premier PDF : titres « Annexe A », titres alignés à gauche, en-têtes des chapitres non numérotés et des annexes à titre long, hauteur d'une figure Mermaid réglable, largeurs du tableau 6.8. |
| `e5539ab5` | Texte, après la relecture du premier PDF : section 6.6.2 et heures de la figure 6.3, messages de la figure 8.5, hauteur de la figure 10.1, préfixe lu dans `app.js` (texte de l'annexe E). |

## Vérifié

- `verifier.mjs` : 18 fichiers contrôlés, limites mémoire 4 224 Mio, aucun écart. `scripts/verifier-neutre.mjs` passe.
- `routes-api.mjs` : 74 fichiers, 632 routes montées ; `offreStageRoutes.js` est sous `/api/offres-stage`.
- `etat-modules.mjs --suivi` sur le suivi de la coordination du 24 déc. à 22 h 53 (commit `3fa3b952`) : 234 fonctions, 31 modules ; le tableau ne change que par sa légende et ses largeurs.
- Deux générations du PDF sous le verrou (11 h 28 et 11 h 36). Le verrou a été rendu aussitôt après chacune.
- Relecture de la seconde génération (76 pages) :
  - rendue en images et lue page par page ;
  - aucun texte hors marge ;
  - aucun lien interne cassé (177) ;
  - aucun reste de Markdown ;
  - les deux légendes produites figurent dans la liste des tableaux.
- Corrigés depuis cette relecture, mais **non vérifiés dans un PDF** (dernier lot `df972c77`, `e5539ab5`) :
  - « Chapitre A » au lieu de « Annexe A » ;
  - titre de l'annexe B coupé ;
  - en-tête de page de la p. 8 et de l'annexe D ;
  - § 6.6.2 vide ;
  - colonne « Module » du tableau 6.8 ;
  - texte de la figure 8.5 ;
  - figure 10.1 placée après sa conclusion.

## Écarts avec le plan

- R14 (pages presque vides) : traité en partie. Les réglages des flottants ont changé, mais des pages presque vides restent (p. 12, 51, 57, 64 dans la seconde génération). Elles dépendent de la place des tableaux et des figures.
- F14 : la capture de la figure 6.3 n'est pas refaite. Le § 6.6.2 dit que l'heure « 00:00 » reste à vérifier.
- F15 : les captures du téléphone ne sont pas prises ; elles sont renvoyées à la 1.5.
- Hors des 31 points : le gabarit accepte maintenant `%% hauteur: 50%` dans un bloc Mermaid, une ligne de commentaire que Mermaid ignore. Le filtre Lua s'en sert pour fixer la hauteur de la figure.

## Questions

Aucune en attente.

## Reste à faire

1. Prendre le verrou de tests à son tour : `..\travaux-planner\verrou-tests.txt`, MOB-16 le tient et MOB-20 attend.
2. Générer : `generer.ps1 -Suivi <copie du suivi de 3fa3b952>`. Rendre le verrou.
3. Relire le nouveau PDF contre la liste, en particulier les sept points non vérifiés ci-dessus.
4. Cocher les 31 points dans `relecture-1.4.md`, chacun avec son commit et sa page, et commiter.
5. Envoyer au coordinateur le SHA et les points cochés. Le coordinateur relit et pousse la PR ; le chef publie la 1.4.1 après la fusion.

Pas de prompt de reprise : le chef l'a demandé ainsi pour cette session.
