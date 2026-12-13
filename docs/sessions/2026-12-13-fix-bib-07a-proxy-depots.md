# Session du 2026-12-13 · BIB-07a · `fix/bib-07a-proxy-depots`

| | |
|---|---|
| Chantier | Bloc A · héberger une école seule |
| Dossier de travail | `..\travaux-planner\bib-07a-proxy-depots` |
| Commit de départ | `e230dc70` |

Le [plan court](../conception/bibliotheque/bib-07a-proxy-depots.md) propose un emplacement dédié aux
deux POST, le passage du corps au fil de l’eau et des délais de transfert à 720 s sur les deux Nginx.
Il décrit les trois questions au chef, la vérification avec Caddy et le retour arrière.

Les deux routes Express, les deux blocs Nginx, le trajet Caddy et les délais Node ont été vérifiés par
lecture. Le moteur Docker est inaccessible au compte de travail. Aucun test de configuration ou de
trajet n’a été exécuté. Le plan et cette fiche sont remis au coordinateur pour relecture et commits
locaux. Le chef vise le plan avant la mise en œuvre.

## Prompt de reprise

```text
Reprends BIB-07a sur fix/bib-07a-proxy-depots dans le dossier bib-07a-proxy-depots.
Lis AGENTS.md, la fiche de mission, le plan et les trois réponses du chef.
Après visa, règle les deux Nginx, mets à jour DEPLOIEMENT.md et docs/api/espace-cours.md,
puis vérifie le routage, le flux et le 408 sur le trajet de recette.
Remets les résultats au coordinateur. Le chef publie, déploie et décide de l’activation.
```
