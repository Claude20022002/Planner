# Session du 2026-12-22 · EXP (correctif) · `fix/exp-vite-nginx`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EXP · correctif urgent hors chantier, après la revue des dépendances |
| Dossier de travail | `..\travaux-planner\exp-vite-nginx` |
| Dernier commit | celui de cette fiche ; avant elle `808bd47a` |

## Objectif de la session

Reprendre le plan Vite 7.3.8 et `nginx:1.30.9-alpine`, obtenir le visa, puis appliquer le correctif sans toucher à la vitrine ni à Node 22.

## Plan

[fix-exp-vite-nginx.md](../conception/exploitation/fix-exp-vite-nginx.md) · **visé par le chef le 22 déc.** (outil de questions, plan tel quel).

## Fait

- `6345eb1c` — visa du chef inscrit dans le plan, commité seul.
- `808bd47a` — verrou `vite` 7.3.8 (`package.json` inchangé, `^7.1.7`) ; `frontend/Dockerfile` en `nginx:1.30.9-alpine` ; `DEPLOIEMENT.md` et BIB-07a ; test `scripts/tests/nginx-vite-versions.test.mjs` dans « Build Frontend ».
- Fichier du module EXP : une ligne dans « Ce qui existe ».
- `vitrine/Dockerfile` reste `nginx:alpine`. Node 22 inchangé. `suivi.md` non modifié.

## Vérifié

- Test de régression montré en échec sur l’ancien verrou (7.3.7) et l’ancien Dockerfile (1.27) : 2 échecs sur 2. Après le code : 2 succès sur 2.
- `frontend/package-lock.json` : `vite` 7.3.8. `npm ci` installe 7.3.8.
- `npm audit` (avec outils de développement) : plus d’alerte critique Vite ; reste 1 modérée `semver` (hors de ce plan). `npm audit --omit=dev --audit-level=high` : 0.
- Tests unitaires du site : 395 sur 395. `npm run build` : `vite v7.3.8`, succès.
- `dist/` identique entre 7.3.7 et 7.3.8 : 294 fichiers, 5 899 491 octets, 0 écart d’empreinte. EP-19 inchangé.
- `docker build` de l’image du site : succès. `nginx -v` : `nginx/1.30.9`. `nginx -t` : syntaxe ok.
- `verifier-neutre.mjs` et `verifier-sensible.mjs` : conformes.
- CI de la PR #596 : à relancer après le push du chef.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 11 | voir le plan, § 3 | toutes répondues le 22 déc. | répondues |
| 12 | Visa du plan | plan tel quel, 22 déc. | visé |

## État laissé

- Correctif Vite et nginx → **code fait**, PR [#596](https://github.com/Claude20022002/Planner/pull/596) ouverte (plan déjà poussé). À pousser : visa, code, fiche.
- `suivi.md` : le coordinateur le reporte.

## Reste à faire, dans l’ordre

1. Le chef pousse la branche et suit la CI de #596.
2. Relecture du coordinateur. Fusion par le chef.
3. Mise en ligne de l’image : le chef, au prochain déploiement.
4. Plans des trois fonctions EXP (OSV Maven, SHA des actions, Node 24) : sessions suivantes, chacune sur sa branche.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-vite-nginx" push -u origin fix/exp-vite-nginx
```

La PR [#596](https://github.com/Claude20022002/Planner/pull/596) existe déjà.

## Prompt de reprise

```text
Tu reprends le correctif EXP Vite 7.3.8 et nginx 1.30.9 du site,
branche fix/exp-vite-nginx, dossier ..\travaux-planner\exp-vite-nginx.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/fix-exp-vite-nginx.md et cette fiche
(docs/sessions/2026-12-22-fix-exp-vite-nginx-2.md).
Fait : plan visé (6345eb1c) ; code, test, docker build, nginx -v et nginx -t (808bd47a).
Reste : push et CI de la PR #596 par le chef ; relecture ; fusion ; mise en ligne au déploiement.
Vitrine hors PR. Node 22 inchangé. suivi.md non modifié. Jamais de git push.
```
