# Session du 17 décembre 2026 · QJE-14f · `doc/qje-14-evaluation-enseignements`

| | |
|---|---|
| Fait par | Codex |
| Chantier | QUI, avenant de QJE-14 |
| Dossier de travail | `..\travaux-planner\qje-14-evaluation` |
| Dernier commit | `f835a3d8`, base de la branche |

## Objectif et plan

Rédiger la [conception de QJE-14f](../conception/jeux/qje-14f-evaluation-enseignements.md) pour le visa du chef. La décision du 17 décembre (`52c42167`) remplace le retour par séance et réaffecte 0123. Le lot précédent est clos sur `df15aa77`.

## Fait

- Documenté le réemploi du Studio QJE-14, de COU-01, des inscriptions et rattachements VSC-08. Proposé des règles de ciblage, d’envoi, de lecture et d’export pour les différents rôles.
- Proposé une synthèse après clôture à partir de cinq réponses, la publication de thèmes modérés pour le texte libre, une entrée de registre distincte de T-06 et une conservation propre aux campagnes.
- Décrit 0123, les dépendances 14a et 14c, l’ordre des lots, les écrans web et mobile et les cas de recette.
- Deux documents remis au coordinateur pour son commit. Zéro nouveau commit et zéro modification de code dans cette mission.

## Vérifié

- Plan conforme à la structure du modèle. 40 liens locaux, dont 26 renvois à des lignes du code, vérifiés. Dix questions numérotées, chacune avec une proposition.
- Vérifié dans la branche que 0122 existe et que 0084, 0085, 0086 et 0123 restent à écrire. Aucune suite applicative lancée pour cette livraison documentaire.

## Questions

Les [dix questions au chef](../conception/jeux/qje-14f-evaluation-enseignements.md#3-questions-et-réponses) couvrent les cibles, l’éligibilité, la forme de publication, les droits et l’export, la modération, le registre et les durées, EP-18, le pilote et la diffusion. Toutes sont à décider. Les deux questions de la fiche MOB précédente sont closes par le remplacement du retour par séance.

## État laissé

QJE-14f → conception rédigée, en attente de visa du chef. 0123 réservée à l’avenant. QJE-14a et 14c restent à réaliser. `suivi.md` sera renseigné par le coordinateur.

## Reste à faire, dans l’ordre

1. Coordinateur, relire et commiter les deux documents, puis soumettre le plan et les questions au chef.
2. Chef, viser le plan et arbitrer les propositions. Faire examiner le traitement par l’école et son juriste avant toute activation.
3. Coordinateur, consigner le visa et attribuer les plans courts dans l’ordre du § 9. Le premier lot de code est QJE-14a.

## Commandes réservées au chef de projet

Après le commit du coordinateur, depuis le dossier `qje-14-evaluation`.

```powershell
git push -u origin doc/qje-14-evaluation-enseignements
gh pr create --base main --head doc/qje-14-evaluation-enseignements --title 'QJE-14f : conception des questionnaires d’évaluation des enseignements' --fill
```

## Prompt de reprise

```text
Tu reprends QJE-14f, questionnaires d’évaluation des enseignements, sur doc/qje-14-evaluation-enseignements dans ..\travaux-planner\qje-14-evaluation.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex et les décisions du 17 décembre (52c42167).
Lis docs/conception/jeux/qje-14f-evaluation-enseignements.md et docs/sessions/2026-12-17-doc-qje-14-evaluation-enseignements.md.
Le plan et cette fiche ont été remis au coordinateur pour commit. Le chef doit viser l’avenant et répondre aux questions du § 3 avant le code.
0123 est réservée à 14f. Après visa, faire attribuer les plans courts en commençant par 14a et suivre l’ordre du § 9. Garder 14f éteinte avant avis du juriste et décision d’activation.
Respecte la boîte et le périmètre écrit. Aucun push ni gh par Codex. Le coordinateur tient suivi.md.
```
