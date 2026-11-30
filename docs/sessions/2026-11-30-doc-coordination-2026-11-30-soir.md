# Session du 2026-11-30 · coordination (soir) · `doc/coordination-2026-11-30-soir`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef ; session `plan-b-projet-pacte-4a`, de 16 h 15 à 16 h 55 environ |
| Chantier | coordination |
| Dossier de travail | `..\travaux-planner\coordination-2026-11-30-soir` |
| Branche | partie de `d890245b` (pointe de `doc/coordination-2026-11-30`, #312 pas encore fusionnée) |

## Objectif de la session

Reprendre la coordination après 16 h 15 : tour d'état, relectures de l'agent de Cursor, questions de FIN-01 au chef, préparer les fusions.

## Fait

- `2053f19c` : `decisions.md` et `suivi.md` (visas DOC-01 et INS-01 relus, DOC-02 à corriger, FIN-01 visé, #306 et #317 au-dessus d'EP-19).
- Commit suivant : verdict de VIT-26 avec VIT-25, état de 16 h 55 en tête de `suivi.md`, cette fiche.
- Hors de cette branche :
  - `feat/vit-25-videos-site` : `main` fusionnée (`4d9c7786`, seule la ligne VIT-25 du module VIT en conflit, les deux lignes gardées) ;
  - `feat/vit-26-personnages-site` : VIT-25 fusionnée (`8e1a0f77`, même ligne), puis bundle de Codex importé en avance rapide (`471a49da`).
- Boîtes :
  - agent de Cursor : `2026-11-30-1618-doc-02-relecture.md`, `2026-11-30-1645-fin-01-vise.md` ;
  - Codex : `2026-11-30-1630-vit-26-poids-avec-vit-25.md`, `2026-11-30-1636-vit-26-empreinte-oui.md`.
  - Rapports rangés dans `sortie\traites\`.

## Vérifié

- **Visas de DOC-01 et d'INS-01** (`adb2cd00`, `37dd780a`) : diff contre les têtes des PR, seuls le plan, le module et la fiche changent.
- **Plan de DOC-02** (`175707e9`) : lu contre `main`. `ConfigurationEtablissement`, `JournalSecurite` et `stockage.js` existent ; la compensation de BIB-06 n'a pas de file, contrairement à ce que dit le plan.
- **VIT-25 et VIT-26 ensemble** (`8e1a0f77`) : construction (43 pages), 176 unitaires et neutralité verts ; **rendus 83 sur 85**. Emploi du temps pèse 227 943 o en FR et 226 135 o en EN avec la planche du geste, pour un plafond de 204 800.
- **Après l'allègement de Codex** (`471a49da`), rejoué par le coordinateur : 43 pages, 176 unitaires (1 sauté), neutralité, rendus 85 sur 85, parcours des personnages 14 sur 14, EP-19 (au plus 188 634 o en statique ; Emploi du temps à 198 023 o avec la planche).
  - Comparaisons regardées : geste à 1 440 px et affiches FR à 1 440 px, sans écart visible à la taille d'affichage.
  - Dans les preuves de Codex : MP4 identiques à l'octet, et l'ancien manifeste fait échouer le contrôle d'intégrité.
- **Suite de fusions simulée** (`git merge-tree`, dans l'ordre des commandes ci-dessous) : aucun conflit.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| FIN-01 Q1 à Q18 (bloquantes) | seize questions, quatre séries de quatre | toutes selon la proposition (chef, vers 16 h 40) ; code après VEN-02 | tranché, à reporter par l'agent de Cursor |
| Codex, 16 h 35 | régénérer `empreinte.json` de VIT-25 ? | oui, par son script, MP4 identiques, contrôle qui mord (coordinateur) | tranché |

## État laissé

- VIT-25 lot Emploi du temps → PR ouverte (#306), à pousser (`4d9c7786`).
- VIT-26 → PR ouverte (#317), prête, à pousser (`471a49da`), fusion après #306.
- FIN-01 → plan visé (code après VEN-02), report du visa en boîte.
- DOC-02 → plan écrit, à corriger. INS-03 → à faire après.
- BIB-06 → recette MinIO par le chef.

## Reste à faire, dans l'ordre

1. **Chef** :
   - pousser et fusionner (commandes ci-dessous) ;
   - dire « lis ta boîte » à l'agent de Cursor ;
   - recette MinIO de BIB-06, puis supprimer `planner_mysql_coord30` (port 3326) ;
   - faire relire FIN-01 par un expert-comptable avant le chantier FIN.
2. **Coordinateur suivant** :
   - relire le report du visa de FIN-01 (puis #316 à fusionner) ;
   - relire les corrections de DOC-02, puis porter sa Q18 et son visa au chef (migration 0096) ;
   - relire INS-03.
3. Ensuite : QJE-18 (session Claude à ouvrir par le chef), QUA-13.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-01-certificats" push
git -C "..\travaux-planner\ins-01-candidatures" push
git -C "..\travaux-planner\vit-25-videos-site" push
git -C "..\travaux-planner\vit-26-personnages-site" push
gh pr merge 308 --merge && gh pr merge 309 --merge && gh pr merge 310 --merge && gh pr merge 311 --merge
gh pr merge 313 --merge
gh pr checks 314 --watch && gh pr merge 314 --merge
gh pr checks 315 --watch && gh pr merge 315 --merge
gh pr merge 312 --merge
gh pr checks 306 --watch && gh pr merge 306 --merge
gh pr checks 317 --watch && gh pr merge 317 --merge
git -C "..\travaux-planner\coordination-2026-11-30-soir" push -u origin doc/coordination-2026-11-30-soir
gh pr create --base main --head doc/coordination-2026-11-30-soir --title "Coordination du 30 nov. (soir)" --fill
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (désigné par le chef). Lis AGENTS.md, le skill coordination,
docs/plan/README.md, docs/plan/suivi.md (section « État au 30 novembre 2026, 16 h 55 » en tête)
et docs/plan/decisions.md (lignes du 30 nov.) sur main après la fusion de la PR de
doc/coordination-2026-11-30-soir, sinon sur cette branche, puis la fiche
docs/sessions/2026-11-30-doc-coordination-2026-11-30-soir.md.
Crée ta branche de coordination depuis origin/main si elle est fusionnée, sinon depuis sa pointe ;
dans ..\travaux-planner\.
Canal direct : ..\travaux-planner\boites\envoyer.ps1 (lire boites\README.md) : -Agent codex|cursor|alexis,
-Dossier, -Etat, -SansLancer. Codex livre des bundles : vérifie-les, importe en avance rapide ; il n'a
pas Docker : joue MySQL toi-même (base jetable neuve à toi, jamais le port 3321). Dans chaque consigne
à Codex : « ne range que CE message ». L'agent de Cursor n'a de quota que dans l'éditeur : dépose avec
-SansLancer, le chef lui dit « lis ta boîte ».
RÈGLE DU CHEF : les missions de Codex et de l'agent de Cursor se déposent dans leur boîte, jamais confiées
à un sous-agent Claude.
Tour d'état d'abord : PR ouvertes et CI (lesquelles de #306, #308 à #317 le chef a fusionnées) ; boîtes
(sortie\ et entree\) ; envoyer.ps1 -Etat ; ListAgents ; dates d'écriture des dossiers avant d'y toucher.
Où on en est : #306 puis #317 (VIT-25 puis VIT-26, ensemble sous EP-19 après l'allègement des images)
prêtes ; FIN-01 visé par le chef (toutes les propositions, code après VEN-02) : relis le report du visa
par l'agent de Cursor, puis #316 à fusionner ; DOC-02 à corriger (cinq points, message de 16 h 18) :
relis les corrections, porte sa question sur la limite du sceau et son visa au chef (migration 0096
proposée) ; puis relis INS-03. BIB-06 attend la recette MinIO du chef (base sur le port 3326).
Ensuite : QJE-18 (session Claude à ouvrir par le chef), QUA-13.
Rappels : recharger le PATH pour gh ; jamais d'emplacement <n> dans une commande donnée au chef ; une PR
brouillon passe en « prête » avant la fusion ; prouver qu'un test mord dans un dossier à soi ; regarder
une capture avant de la décrire au chef ; simuler la suite de fusions (git merge-tree) : deux PR vertes
chacune peuvent casser ensemble ; un plan de choix de produit ou une migration se vise par le chef ;
deux agents Claude à la fois au plus ; jamais de git push ; fiche de session en fin de session.
```
