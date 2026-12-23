# Session du 2026-12-22 · EXP (étude) · `etude/exp-revue-dependances`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EXP · étude hors chantier, demandée par le chef |
| Dossier de travail | `..\travaux-planner\exp-revue-dependances` |
| Dernier commit | celui de cette fiche ; avant elle `456d4a58` |

## Objectif de la session

Reprendre la revue des dépendances : constater l’état de la relecture du coordinateur, consigner les précisions du chef pour le correctif Vite et nginx, sans écrire le plan tant que le verdict n’est pas là.

## Plan

Étude, sans code : [etude-exp-revue-dependances.md](../conception/exploitation/etude-exp-revue-dependances.md), § 7.

## Fait

- Boîte Cursor : aucun message en attente. Rapports déjà déposés : Cursor `sortie/2026-12-22-1100-exp-revue-dependances-reponses.md` ; Codex `sortie/2026-12-22-1046-exp-revue-dependances-relecture.md` et `sortie/2026-12-22-1103-exp-revue-dependances-reprise.md`. Aucun verdict dans les boîtes Codex ni Cursor.
- PR [#595](https://github.com/Claude20022002/Planner/pull/595) ouverte, tête `456d4a58`, aucune relecture GitHub.
- Réponses du chef (outil de questions, 22 déc., 11 h 12) pour le **prochain** correctif, après le verdict :
  1. attendre le verdict du coordinateur, puis seulement le plan Vite et nginx ;
  2. nginx du site : `nginx:1.30.9-alpine` ;
  3. vitrine (`nginx:alpine`) hors de cette PR ;
  4. branche `fix/exp-vite-nginx`, dossier `..\travaux-planner\exp-vite-nginx`, depuis `origin/main`.
- Aucun plan écrit, aucune dépendance changée, `main` non fusionnée, `suivi.md` non modifié.

## Vérifié

- `origin/main` (`61fde397`) : `vite` 7.3.7 dans `frontend/package-lock.json` ; `frontend/Dockerfile` : `nginx:1.27-alpine` ; `vitrine/Dockerfile` : `nginx:alpine`.
- npm : `vite@7.3.8` est la dernière 7.3.x. Avis [GHSA-p4f5-76q4-ffq7](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) : versions 7.0.0 à 7.3.7, correctif 7.3.8.
- Docker Hub (22 déc.) : `nginx:1.30.9-alpine` est l’étiquette stable alpine courante.
- CI de #595 au relevé de 11 h 12 : Build Frontend, Test Mobile, Test Solveur, Scripts d’exploitation et Démarrage du README verts ; Test Backend et Parcours encore en cours.
- Aucun test de code : étude seule.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 9 | Suite de cette session | attendre le verdict du coordinateur, puis le plan Vite et nginx (chef, 22 déc.) | répondue |
| 10 | Étiquette nginx du site | `nginx:1.30.9-alpine` (chef, 22 déc.) | répondue |
| 11 | Vitrine dans le même correctif | non, le site seulement (chef, 22 déc.) | répondue |
| 12 | Branche du correctif | `fix/exp-vite-nginx`, dossier `..\travaux-planner\exp-vite-nginx`, depuis `origin/main` (chef, 22 déc.) | répondue |

## État laissé

- Revue des dépendances → **faite**, réponses du chef consignées, **relecture du coordinateur toujours attendue**.
- PR #595 ouverte ; cette fiche est un commit local, à pousser par le chef.
- Correctif Vite et nginx : précisions du chef consignées ici ; plan à écrire après le verdict, sur `fix/exp-vite-nginx`.

## Reste à faire, dans l’ordre

1. Relecture du coordinateur.
2. Plan court Vite 7.3.8 et `nginx:1.30.9-alpine` du site, au chef, sur `fix/exp-vite-nginx`.
3. Silo, puis retrait du Meilisearch de StudyLib, puis QJE-06.
4. Plans des trois fonctions décidées : OSV Maven, SHA des actions, Node 24.
5. Le reste « à planifier », groupé par paquet.

## Commandes pour le chef de projet

Depuis le dépôt principal :

```powershell
git -C "..\travaux-planner\exp-revue-dependances" push -u origin etude/exp-revue-dependances
```

La PR #595 existe déjà.

## Prompt de reprise

```text
Tu reprends la revue des dépendances (EXP), branche etude/exp-revue-dependances,
dossier ..\travaux-planner\exp-revue-dependances.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/etude-exp-revue-dependances.md et cette fiche
(docs/sessions/2026-12-22-etude-exp-revue-dependances-5.md).
Fait : revue, classement, réponses du chef ; précisions pour le correctif
(attendre le verdict ; nginx:1.30.9-alpine ; vitrine hors PR ;
fix/exp-vite-nginx depuis origin/main).
Reste : relecture du coordinateur ; puis plan Vite 7.3.8 et nginx 1.30.9
(plan au chef, aucun code avant visa) ; plans des trois fonctions EXP décidées.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
