# Session du 2026-12-04 · audit espace enseignant · `doc/espace-enseignant-audit`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | hors chantier (relevé demandé par le coordinateur, 4 déc.) |
| Dossier de travail | `..\travaux-planner\doc-espace-enseignant` |
| Dernier commit | base `25a3794a` ; le commit de cette session est celui qui contient cette fiche |

## Objectif de la session

Relever dans le code chaque action gratuite du § 4 de `parcours-et-applications.md` (enseignant, étudiant, parent) : état, endroit, clics, interrupteur, autre site, formats, manque. Aucun code produit.

## Plan

Mission `boites/cursor/entree/2026-12-04-1131-audit-espace-enseignant.md`. Pas de plan de conception : le livrable est le relevé.

## Fait

- `docs/conception/espace-enseignant/audit-actions.md` : relevé, tableau, trois manques, sept questions.
- Cette fiche.

## Vérifié

Aucun test, aucun serveur, aucun navigateur (consigne). Les clics sont déduits des menus et des boutons, pas comptés à l'écran. Les interrupteurs d'environnement n'ont pas été lus sur le serveur.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Laisser les devoirs ClassQuiz éteints jusqu'à COU-02 ? | proposition : oui | au chef |
| 2 | Rallumer les annonces d'enseignant à sa classe ? | proposition : oui, sans fil de discussion | au chef |
| 3 | Notes de classe gratuites, jurys dans VSC-08 ? | proposition : oui | au chef |
| 4 | Appel hors ligne « fait » seulement si la clé d'environnement est posée ? | proposition : oui ; dire si elle l'est en production | au chef |
| 5 | Quiz depuis un fichier : PDF, DOCX, PPTX seulement ? | proposition : oui pour cette étape | au chef |
| 6 | Dépôt de classe = même site ; menu Bibliothèque = module vendu ? | proposition : oui | au chef |
| 7 | Parent hors de cet espace (VSC-02, MOB-05) ? | proposition : oui | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : audit espace enseignant → relevé écrit, en attente des réponses du chef
- Pas une fonction de chantier : `suivi.md` non modifié

## Reste à faire, dans l'ordre

1. Le chef répond aux sept questions (et aux questions 1 à 6 du parcours, si ce n'est pas déjà fait).
2. Le coordinateur range le relevé avec la parité Classroom / Moodle (tâche C) et le plan VEN-01 (tâche D).
3. Aucun code tant qu'un plan d'action n'est pas visé.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\doc-espace-enseignant" push -u origin doc/espace-enseignant-audit
gh pr create --base main --head doc/espace-enseignant-audit --title "Audit : actions gratuites de l'espace enseignant" --fill
```

## Prompt de reprise

```text
Tu reprends l'audit de l'espace enseignant (aucun code produit), sur la branche doc/espace-enseignant-audit,
dans le dossier ..\travaux-planner\doc-espace-enseignant.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-enseignant/audit-actions.md et cette fiche.
Fait : relevé des actions enseignant, étudiant et parent (existe, partiel, absent), interrupteurs, formats, trois manques.
Reste : rien dans le code ; les réponses du chef aux questions 1 à 7.
Questions en attente : devoirs éteints, annonces, notes, clé d'appel hors ligne, formats du quiz IA, StudyLib, parent.
Règles : pas de code hors d'un plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
