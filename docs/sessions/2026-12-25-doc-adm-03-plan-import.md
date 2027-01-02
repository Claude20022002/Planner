# Session du 25 décembre 2026 · ADM-03 · `doc/adm-03-plan-import`

| | |
|---|---|
| Fait par | Codex |
| Chantier | ADM · bloc B « L’école se configure seule » |
| Dossier de travail | `..\travaux-planner\adm-03-plan-import` |
| Dernier commit du plan | `32c326cc` |

## Objectif de la session

Écrire le plan de l’import ponctuel d’un établissement du supérieur, avec préparation, aperçu et application atomique, puis le soumettre au chef.

## Plan

[ADM-03 · Import de l’établissement](../conception/administration/adm-03-import.md), en attente du visa du chef. Le plan distingue la première livraison pour le supérieur, l’extension scolaire VSC-07 et la synchronisation continue ADM-03b du pilote.

## Fait

- `32c326cc` · plan seul. Relevé des formats, contrôles, écritures et droits existants, 31 questions avec propositions, migration conditionnelle, 7 lots de livraison (conception comprise) et recette.
- Le périmètre de la session couvre la conception et cette fiche. Le module sera actualisé lorsque la fonction existera.

## Vérifié

- `node scripts/verifier-neutre.mjs` · réussi, 7 exceptions existantes justifiées.
- `node scripts/verifier-sensible.mjs --indexe` · réussi sur le plan, 1 fichier indexé et 8 exceptions existantes justifiées.
- Plan · 53 liens locaux contrôlés sur leurs cibles et leurs numéros de ligne, 31 questions consécutives, 191 lignes. `git diff --cached --check` réussi sur le premier commit.
- 0 test applicatif exécuté. Le code et les tests existants ont servi au relevé documentaire. La recette de 300 étudiants et les mesures de volume restent à faire avec le code.

## Questions

| N° du plan | Décision | État |
|---|---|---|
| 1 à 14, 19, 20, 22, 26, 27, 30 | Formats, feuilles, clés, plafonds, réimport, classes, retours et contrôles | Propositions au chef |
| 15 à 18, 21, 23 à 25, 28, 29, 31 | Comptes, droits, bascule, rapport, conservation, audit, reprise et intégration | Propositions au chef |

## État laissé

- ADM-03 → conception commitée localement, visa du chef en attente. Le coordinateur relit et reporte l’état dans `suivi.md`.
- Dans le bloc B, la suite d’ADM-01 et le raccord à ADM-04 se suivent dans le tableau du coordinateur.
- Départ de `32700bd0a` comme demandé. Au relevé, `origin/main` portait deux commits IAG-02 supplémentaires, sans modification des imports examinés. Les PR ouvertes n’ont pas été consultées, conformément à la consigne sur `gh`.

## Reste à faire, dans l’ordre

1. Le coordinateur relit la branche, en particulier les adaptations proposées à D-08 et la frontière avec ADM-03b.
2. Le chef tranche les questions du plan et valide sa version révisée. La réservation d’un numéro passe par le coordinateur si une migration est retenue.
3. Pour le code, ouvrir la branche et les missions de lots autorisées. Commencer par le contrat du classeur et les jeux fictifs.

## Commandes pour le chef de projet

Depuis le dépôt principal, pour ouvrir la PR documentaire.

```powershell
$dossierAdm03 = '..\travaux-planner\adm-03-plan-import'
git -C $dossierAdm03 push -u origin doc/adm-03-plan-import
gh pr create --base main --head doc/adm-03-plan-import --title "ADM-03 : plan de conception de l'import" --fill
```

## Prompt de reprise

```text
Tu reprends ADM-03 (import ponctuel de l’établissement), bloc B d’ADM, sur
doc/adm-03-plan-import dans ..\travaux-planner\adm-03-plan-import.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/administration/adm-03-import.md et cette fiche de session.
Le plan (32c326cc) contient 31 questions et attend le visa du chef.
Consigne du 7 décembre : le supérieur avance sans VSC-07. Le suivi continu d’Odoo
relève d’ADM-03b. Reprends les réponses du chef et mets le plan à jour avant le code.
Demande un numéro au coordinateur si une migration est retenue. Données fictives,
fiche de session commitée, suivi.md tenu par le coordinateur. Aucun push ni gh par l’agent.
```
