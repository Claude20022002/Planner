# Session du 2026-12-22 · EXP (correctif) · `fix/exp-vite-nginx`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | EXP · correctif urgent hors chantier, après la revue des dépendances |
| Dossier de travail | `..\travaux-planner\exp-vite-nginx` |
| Dernier commit | celui de cette fiche ; avant elle `b41bc061` |

## Objectif de la session

Écrire le plan court du correctif Vite 7.3.8 et `nginx:1.30.9-alpine` du site, sans code, et le soumettre au visa du chef.

## Plan

[fix-exp-vite-nginx.md](../conception/exploitation/fix-exp-vite-nginx.md) · **en attente de visa**. Aucun code avant ce visa.

## Fait

- Branche `fix/exp-vite-nginx` créée depuis `origin/main` (`61fde397`), dossier `..\travaux-planner\exp-vite-nginx`.
- `b41bc061` — plan court, commité seul. Réponses du chef consignées (étiquette nginx, vitrine hors PR, verrou seulement, `DEPLOIEMENT.md` et BIB-07a, test dans « Build Frontend », construction Docker locale).

## Vérifié

- `origin/main` : `vite` 7.3.7 dans le verrou ; `frontend/Dockerfile` : `nginx:1.27-alpine` ; `frontend/package.json` : `^7.1.7`.
- `vite` 7.3.8 publié le 9 nov. 2026 (plus de 14 jours au 22 déc.).
- Aucun test de code : plan seulement. `suivi.md` non modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 11 | voir le plan, § 3 | toutes répondues le 22 déc. | répondues |
| 12 | Visa du plan | | en attente du chef |

## État laissé

- Correctif Vite et nginx → **plan écrit, à viser**. Pas encore « en cours » de code.
- Branche locale, non poussée.

## Reste à faire, dans l’ordre

1. Visa du chef sur le plan.
2. Code, test de régression, `npm audit`, build, `docker build` puis `nginx -v` et `nginx -t`.
3. Fiche, puis commandes de push et de PR pour le chef.
4. Plans des trois fonctions EXP (OSV Maven, SHA des actions, Node 24) : sessions suivantes, chacune sur sa branche.

## Commandes pour le chef de projet

Après le visa, et seulement si le plan doit déjà partir en PR (sinon attendre le code) :

```powershell
git -C "..\travaux-planner\exp-vite-nginx" push -u origin fix/exp-vite-nginx
gh pr create --base main --head fix/exp-vite-nginx --title "EXP : Vite 7.3.8 et nginx 1.30.9 du site" --fill
```

Aujourd’hui, le plan seul peut rester local jusqu’au visa.

## Prompt de reprise

```text
Tu reprends le correctif EXP Vite 7.3.8 et nginx 1.30.9 du site,
branche fix/exp-vite-nginx, dossier ..\travaux-planner\exp-vite-nginx.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/fix-exp-vite-nginx.md et cette fiche
(docs/sessions/2026-12-22-fix-exp-vite-nginx.md).
Fait : plan court commité (b41bc061), toutes les questions du plan répondues.
Reste : visa du chef ; aucun code avant ce visa ; puis verrou vite 7.3.8,
Dockerfile nginx:1.30.9-alpine, DEPLOIEMENT.md, BIB-07a, test de régression
dans Build Frontend, docker build, nginx -v et nginx -t.
Vitrine hors PR. Node 22 inchangé. suivi.md non modifié. Jamais de git push.
```
