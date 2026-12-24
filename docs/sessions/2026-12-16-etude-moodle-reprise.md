# Session du 2026-12-16 · Reprise Moodle · `etude/moodle-reprise`

| | |
|---|---|
| Fait par | Codex |
| Mission | `moodle-reprise`, fiche sur `doc/coordination-2026-12-14-soir` |
| Dossier de travail | `..\travaux-planner\moodle-reprise` |
| Dernier commit | `094a38c0`, base de la branche |

## Objectif et livrables

- [Comparaison du carnet de notes](../conception/vie-scolaire/vsc-08-avenant-2-comparaison-moodle.md) avec l’avenant 2 VSC-08 visé dans `c98e9202`. Huit points comparés. Une proposition à soumettre séparément au chef sur l’indication de la tentative retenue pour la moyenne.
- [QJE-02](../conception/jeux/qje-02-import-gift-moodle-xml.md), plan d’import GIFT et Moodle XML fondé sur le Studio et le parcours ClassQuiz existants. Correspondances, refus localisés, médias, confirmation et isolation.
- [COU-14](../conception/espace-de-cours/cou-14-reprise-moodle.md), plan de reprise de contenus pédagogiques, avec préparation privée, reprise sur coupure, stockage natif et banque de questions via QJE-02.

## Vérifié

- Huit lignes de comparaison, deux conceptions avec les 13 sections du modèle, 12 questions au total et 30 références locales dans les trois livrables. Contrôles de syntaxe documentaire, de présence des cibles et d’espaces de fin de ligne. Sources publiques MoodleDocs et CNDP consultées.
- `node scripts/verifier-neutre.mjs` passe sur son périmètre de code et de configuration, avec 7 exceptions existantes. Les documents ont été vérifiés séparément. Exemples fictifs.
- Tests applicatifs exécutés : 0. Les essais sur fichiers Moodle, MySQL et web figurent dans les plans. La représentation des médias XML, la structure précise du `.mbz` par version et la banque intégrée restent à qualifier sur des exports fictifs.

## Écarts

La mission confie les commits au coordinateur. Les quatre nouveaux fichiers Markdown sont prêts à ajouter. Le périmètre d’écriture de la mission réserve le suivi et les fiches de module au coordinateur. Aucun code produit ni test n’a été ajouté lors de cette session d’étude.

## Questions et état laissé

| N° | Question | Réponse proposée | État |
|---|---|---|---|
| VSC-08 Q1 | Indiquer la tentative retenue dans « Mes notes » ? | Amendement documentaire après livraison de l’avenant visé | Décision séparée du chef |
| QJE-02 Q1–Q5 | Types, médias, limites, confirmation et versions | Sous-ensemble compatible et import privé, limites à mesurer | Plan rédigé, visa du chef attendu |
| COU-14 Q1–Q6 | Mandat, versions, stockage, volumes, conformité et placement | Reprise privée sans utilisateurs, stockage natif, dépendance QUI | Fonction nouvelle, arbitrages et visa du chef attendus |

## Reste à faire, dans l’ordre

1. Le coordinateur relit et commite les livrables et la fiche, puis transmet les deux plans et la proposition VSC-08 au chef. Il reporte l’état des fonctions dans son suivi.
2. Le chef tranche les propositions. Le coordinateur peut ensuite ouvrir les missions autorisées. Le prochain lot prévu pour Codex est le serveur de VSC-08, avenant 2, sur une mission et un dossier distincts.

## Commandes réservées au chef de projet

Depuis `..\travaux-planner\moodle-reprise`, après les commits du coordinateur.

```powershell
git push -u origin etude/moodle-reprise
gh pr create --base main --head etude/moodle-reprise --title "Étude Moodle · carnet de notes, import de quiz et reprise de cours" --fill
```

## Prompt de reprise

```text
Tu reprends la mission moodle-reprise sur etude/moodle-reprise dans
..\travaux-planner\moodle-reprise. Lis AGENTS.md, la fiche de mission dans
..\coordination-2026-12-14-soir\docs\plan\missions\moodle-reprise.md,
cette fiche de session et les trois livrables liés plus haut.
Vérifie les commits locaux du coordinateur et les réponses du chef. QJE-02 et
COU-14 sont des plans à viser. La comparaison VSC-08 s’appuie sur c98e9202.
L’indication de la tentative retenue est une proposition distincte. Pour une
réalisation, ouvrir une mission dédiée après visa et qualifier les formats sur
des exports fictifs. Le lot serveur VSC-08 est une mission séparée (migration
0122 déjà visée). Le suivi revient au coordinateur. Aucun push ni gh par Codex.
```
