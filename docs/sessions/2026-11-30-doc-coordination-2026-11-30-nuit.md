# Session du 2026-11-30 · coordination (nuit) · `doc/coordination-2026-11-30-nuit`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef ; session `plan-b-projet-pacte-4a`, suite de la session du soir (fiche `2026-11-30-doc-coordination-2026-11-30-soir.md`) |
| Chantier | coordination |
| Dossier de travail | `..\travaux-planner\coordination-2026-11-30-nuit` |
| Branche | partie de `origin/main` `59a688d7` (#318 fusionnée) |

## Objectif de la session

Après les fusions du soir : clore la conception de l'étape 3 et lancer la suite choisie par le chef (QUA-13, QJE-18).

## Fait

- Visa d'INS-03 reporté par l'agent de Cursor (`04209ba8`, `14c1517d`) : relu, conforme ; fin de sa mission de conception (six plans visés).
- Choix du chef (outil de questions) : QUA-13 confié à Codex (plan seul) ; QJE-18 : session Claude à ouvrir (visa de l'étude, PR, puis fiche de J1).
- Dossier `..\travaux-planner\qua-13-recette-automatique` créé (`test/qua-13-recette-automatique` depuis `59a688d7`) ; consigne `2026-11-30-1942-qua-13-plan.md` ; Codex lancé sans éditeur à 19 h 42.
- `decisions.md`, `suivi.md` (état de 19 h 45, lignes QJE-18, QUA-13, étude des parcours, conception de l'étape 3), fiches de mission `qua-13-recette-automatique.md` et `qje-18-atelier-jeux.md`.

## Vérifié

- `git merge-tree` : `feat/ins-03-accreditation` et `etude/parcours-par-role` se fusionnent sans conflit avec `main` ; `etude/qje-18-atelier-jeux` aussi.
- `etude/parcours-par-role` n'existe pas sur `origin` (jamais poussée).

## État laissé

- QUA-13 → plan en cours chez Codex.
- QJE-18 → session Claude à ouvrir par le chef (prompt ci-dessous).
- #319 DOC-02, INS-03, étude des parcours par rôle → à pousser et fusionner.
- BIB-06 → recette MinIO par le chef.

## Reste à faire, dans l'ordre

1. **Chef** : commandes ci-dessous ; ouvrir la session QJE-18 avec son prompt ; recette MinIO de BIB-06.
2. **Coordinateur** : relire le plan de QUA-13 (bundle de Codex) et le porter au chef ; relire le visa de l'étude de QJE-18 puis la fiche de J1 ; déposer la consigne d'image de J1 chez Codex quand la session l'écrit.

## Commandes pour le chef de projet

```powershell
gh pr checks 319 --watch && gh pr merge 319 --merge
git -C "..\travaux-planner\ins-03-accreditation" push -u origin feat/ins-03-accreditation
gh pr create --base main --head feat/ins-03-accreditation --title "INS-03 : plan de l'état d'accréditation des filières" --fill
git -C "..\travaux-planner\parcours-par-role" push -u origin etude/parcours-par-role
gh pr create --base main --head etude/parcours-par-role --title "Étude : ce qui manque dans les parcours, rôle par rôle" --fill
git -C "..\travaux-planner\coordination-2026-11-30-nuit" push -u origin doc/coordination-2026-11-30-nuit
gh pr create --base main --head doc/coordination-2026-11-30-nuit --title "Coordination du 30 nov. (nuit)" --fill
```

## Prompt de la session QJE-18 (à coller par le chef dans une session Claude neuve, Fable 5.2 sinon Opus 5.5)

```text
Tu travailles sur Planner. Ta mission : QJE-18 (l'atelier des jeux), module JEU, hors chantier sur la
demande du chef. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, ta fiche de mission
docs/plan/missions/qje-18-atelier-jeux.md, le contrat docs/conception/jeux/jeux-pedagogiques.md, puis ton
étude sur la branche etude/qje-18-atelier-jeux (dossier ..\travaux-planner\qje-18-atelier-jeux, à 491fb554) :
docs/conception/jeux/qje-18-atelier-jeux.md et la fiche docs/sessions/ de l'étude.
Étape A : fusionne origin/main dans etude/qje-18-atelier-jeux (sans conflit attendu). Reporte dans l'étude le
visa du chef du 28 nov. (docs/plan/decisions.md, ligne « Visas du chef (outil de questions, 28 nov. au
soir) ») : « Validé : par Claude20022002 le 2026-11-28, outil de questions, tout ; questions 6 à 8 tranchées
par le coordinateur » ; réponses du chef dans la colonne du § 3 ; inscris au module JEU
(docs/plan/modules/JEU-jeux-pedagogiques.md) la fonction « rejeu au tableau des simulations », pour plus
tard. Commit, fiche de session ; dis au coordinateur que c'est prêt (le chef pousse et ouvre la PR).
Étape B : sur une branche feat/qje-18-courrier-du-port depuis origin/main (dossier
..\travaux-planner\qje-18-courrier-du-port), écris la fiche du premier jeu seul, J1 « Le Courrier du port »
(docs/conception/jeux/qje-18-courrier-du-port.md, modèle docs/plan/modeles/conception.md) : mécanique,
moteur nouveau ou réutilisé, défis, niveaux, textes FR/EN, mode collectif, EP-18, EP-19, tests, et la
consigne d'image (Codex la génère sur dépôt du coordinateur). Questions numérotées avec une proposition.
Le chef vise la fiche avant tout code. J2 et J3 viendront ensuite, un à la fois.
Supports de cours : seulement les fichiers listés dans ..\travaux-planner\boites\supports-de-cours.md ; n'en
recopie rien dans le dépôt. Règle d'inspiration : des mécaniques éprouvées, jamais la copie d'un jeu existant
(nom, personnages, graphismes, niveaux, textes). Périmètre d'écriture : celui de ta fiche de mission ;
docs/plan/suivi.md jamais. Pas de code avant le visa ; questions avant toute supposition ; tout est commité ;
fiche de session à jour ; jamais de git push. Le coordinateur (session plan-b-projet-pacte-4a) relit chaque
étape : écris-lui par message direct quand une étape est finie.
```

## Prompt de reprise (coordinateur)

```text
Tu es le coordinateur de Planner (désigné par le chef). Lis AGENTS.md, le skill coordination,
docs/plan/README.md, docs/plan/suivi.md (section « État au 30 novembre 2026, 19 h 45 » en tête) et
docs/plan/decisions.md (lignes du 30 nov.) sur main après la fusion de la PR de
doc/coordination-2026-11-30-nuit, sinon sur cette branche, puis la fiche
docs/sessions/2026-11-30-doc-coordination-2026-11-30-nuit.md.
Canal direct : ..\travaux-planner\boites\envoyer.ps1 (boites\README.md). Codex livre des bundles : vérifie,
importe en avance rapide ; il n'a pas Docker. Dans chaque consigne à Codex : « ne range que CE message ».
Missions de Codex et de l'agent de Cursor : dans leur boîte, jamais à un sous-agent Claude.
Tour d'état d'abord : PR (#319, INS-03, étude des parcours, coordination de la nuit) ; boîtes ;
envoyer.ps1 -Etat ; ListAgents (session QJE-18 ouverte ?).
Où on en est : Codex écrit le plan de QUA-13 (test/qua-13-recette-automatique, consigne de 19 h 42) :
relis-le, puis porte-le au chef (outil de questions, séries de quatre, recommandation à chaque fois).
QJE-18 : la session ouverte par le chef reporte le visa de l'étude (PR), puis écrit la fiche de J1 :
relis chaque étape ; dépose la consigne d'image de J1 chez Codex quand elle est écrite. BIB-06 attend la
recette MinIO du chef (port 3326).
Rappels : recharger le PATH pour gh ; heure réelle du poste dans les noms des messages ; jamais
d'emplacement <n> dans une commande donnée au chef ; simuler la suite de fusions ; regarder une capture
avant de la décrire ; deux agents Claude à la fois au plus ; jamais de git push ; fiche de session en fin.
```
