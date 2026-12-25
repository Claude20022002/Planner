# Session du 2026-12-25 · IAG-02 lot P6 (plan de travail) · `doc/iag-02-p6-plan-travail`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session VS Code « Panneau de l'assistant IAG-02 » |
| Chantier | IAG (et EDT-09, avenant 2) |
| Dossier de travail | `travaux-planner\iag-02-p6-plan` |
| Dernier commit | voir `git log` (la fiche est commitée après `98e837b8`) |

## Objectif de la session

Consigne du coordinateur : après 4a et 4b, le lot P6 aligne le panneau de l'assistant sur le § 9 de l'avenant 2 d'EDT-09 (`edt-09-avenant-videos.md`). D'abord un plan de travail court, au visa du coordinateur, dans les seuls fichiers d'IAG-02.

## Fait

- `98e837b8` : [plan de travail de P6](../conception/ia/iag-02-p6-panneau-plan-travail.md) (149 lignes). Il compare le § 9 à ce que 4b livrera, puis découpe P6 en trois PR :
  - **P6a**, le cadre : largeur, en-tête, suggestions, ligne de contexte, `role="status"`, liens, carte « Faire ces changements » ;
  - **P6b**, les cartes « Ajouter des règles » et « Et si » ;
  - **P6c**, les pièces jointes.
- Le plan pose dix questions, chacune avec sa proposition. Deux vont au chef : la q. 7 (l'assistant et les règles, frontière de MOT-13d) et la q. 9 (le `.eml`, une dépendance nouvelle).

## Vérifié

- État lu le 25 déc. vers 11 h 45 : 4a est la PR #687, ouverte ; 4b n'est pas commencée (elle attend la fusion d'EDT-09 E4a) ; l'avenant 2 est sur `etude/edt-09-avenant-videos` et n'est **pas encore visé par le chef**.
- Le contrôle des secrets du commit ne signale rien ; le plan ne contient aucune adresse IP.

## Écarts à la consigne

1. La consigne dit « lot P6, taille M ». Le plan propose **trois PR de taille M**. Les cartes de règles et « Et si » demandent du serveur que le plan parent met aux étapes 7 à 10, et elles dépendent de P4.
2. P6a dépend aussi de **S1** (en-tête commun, tiroir des Changements), et pas seulement de 4a et 4b.
3. La carte « Ajouter une séance » du § 9 n'est pas dans la consigne. Le plan propose de la laisser avec P4 (q. 8).

## Questions

Celles du § 5 du plan, au visa du coordinateur ; les q. 7 et 9 vont au chef.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : IAG-02 → lot P6, plan de travail **visé par le coordinateur le 25 déc. à 12 h 43** (PR #690) ; q. 7 et 9 tranchées par le chef vers 12 h 14 ; avenant 2 visé par le chef à 11 h 51. Aucun code.
- Le commit du visa (`5c900169`) est local : le coordinateur ne fusionne pas #690 avant qu'il soit poussé.
- La piste S (session « Studio EDT ») pose dans S1 l'emplacement du panneau, le bouton « Assistant » et `ouvrirChangements()` ; elle m'envoie le plan court de S1 avant son visa, pour relire ce contrat.

## Reste à faire, dans l'ordre

1. Pousser `5c900169` sur #690 (le chef) ; relire le contrat de l'emplacement dans le plan court de S1.
2. 4b, puis S1, puis P6a ; ensuite P6b (après P4) et P6c.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-p6-plan" push -u origin doc/iag-02-p6-plan-travail
gh pr create --repo Claude20022002/Planner --base main --head doc/iag-02-p6-plan-travail --title "IAG-02, lot P6 : plan de travail du panneau de l'assistant (au visa du coordinateur)" --fill
```

## Prompt de reprise

```text
Tu reprends IAG-02 (assistant de planification), lot P6 de l'avenant 2 d'EDT-09, sur la branche
doc/iag-02-p6-plan-travail, dans le dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-p6-plan.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan de travail
docs/conception/ia/iag-02-p6-panneau-plan-travail.md, le § 9 de
docs/conception/emploi-du-temps/edt-09-avenant-videos.md (branche etude/edt-09-avenant-videos)
et cette fiche (docs/sessions/2026-12-25-doc-iag-02-p6-plan-travail.md).
Le plan est visé (coordinateur, 25 déc., 12 h 43) ; q. 7 et 9 tranchées par le chef. Vérifie que #690 est fusionnée
et l'état de 4b (#687 pour 4a) et de S1. Aucun code avant que 4b et S1 soient fusionnées. P6a se code après 4b et S1,
dans les seuls fichiers d'IAG-02 (§ 3 du plan), sur une branche feat/iag-02-p6a-panneau.
```
