# Session du 2026-12-01 · UIX-11 · Réalisation de l'accueil admin

| | |
|---|---|
| Agent | Codex |
| Branche | `feat/uix-11-accueil-admin` |
| Dossier | `..\travaux-planner\uix-11-accueil-admin` |
| Visa du chef | `51bf3614` |
| Réalisation | `0bd75c5d` |
| Ajustements des captures | `495ee451` |

## Fait

Le [plan visé](../conception/interface/uix-11-accueil-admin.md) relie Applications et Tableau de bord dans la barre des deux écrans. Le lanceur admin conserve l'arrivée existante après connexion, les destinations explicites, les icônes et le catalogue par rôle. La grille est resserrée. Le tableau de bord présente « À traiter », les séances à venir et les indicateurs avec leur détail.

Le mois s'applique aux heures réalisées et à l'usage, avec les mêmes paramètres dans les volets. Le campus filtre les séances avant le total et la pagination dans la route de lecture réservée à l'administration. Le sélecteur affiche tous les campus par défaut. Aucune migration nécessaire.

## Vérifié

- Build Vite réussi. 234 tests unitaires frontend et trois tests d'intégration API sur MySQL réussis. Contrôle de neutralité réussi.
- Seize parcours Chromium ciblés réussis sur le build local. Ils couvrent la navigation, les droits, les contrôles axe-core, le mois, la réponse tardive et le campus. Un scénario local distinct a produit seize captures des deux écrans en français et en anglais, en clair et sombre, à 390 et 1440 px. Dossier hors dépôt `..\boites\ressources\uix-11-accueil-admin\` depuis le worktree.
- Lint ciblé sans erreur. L'avertissement de longueur du contrôleur existant est réduit après extraction de la route de liste. Le lint frontend des fichiers retouchés est vert. Le build signale toujours les gros fragments déjà connus. Le sélecteur natif du mois peut reprendre la langue système.
- L'intégration MySQL a passé à la relance avec un délai local plus long. Le premier passage Chromium en Vite dev a rencontré des délais et des restrictions de polices liés aux dépendances partagées. La recette finale utilise le build servi en aperçu et une base jetable dédiée.

## État

Suite de UIX-11 prête pour la relecture et la publication par le chef. La CI distante reste à exécuter sur la PR.

## Commandes du chef

```powershell
git -C "..\travaux-planner\uix-11-accueil-admin" push -u origin feat/uix-11-accueil-admin
gh pr create --base main --head feat/uix-11-accueil-admin --title "UIX-11 : accueil et tableau de bord admin" --fill
```

## Prompt de reprise

```text
Reprends UIX-11, accueil admin, sur feat/uix-11-accueil-admin dans
..\travaux-planner\uix-11-accueil-admin. Lis AGENTS.md, la boîte Codex, le suivi,
docs/conception/interface/uix-11-accueil-admin.md et cette fiche.
Les écrans sont reliés, le mois pilote heures et usage, le campus filtre les
séances avant pagination. La recette locale est décrite dans la fiche.
Consulte les captures hors dépôt et vérifie la CI après publication par le chef.
Commettre localement la fiche de toute suite. Le chef pousse et fusionne.
```
