# Session du 2026-12-25 · UIX-03 · `test/uix-03-vague-1-edt`

| | |
|---|---|
| Fait par | Équipe 7, Interface (Claude, session de Cursor) |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-03-vague-1-edt` |
| Dernier commit avant la fiche | `bdaaabb1` |

## Objectif de la session

Vague 1 du plan UIX-03, pages 1 à 3 : ajouter l'audit axe-core (`verifierAxe`, WCAG 2.1 A et AA, sur `main`) aux emplois du temps de l'étudiante, de l'enseignante et de l'administration.

## Plan

[docs/conception/interface/uix-03-axe-parcours.md](../conception/interface/uix-03-axe-parcours.md), § 4 (vague 1) et § 12 (une violation dans `pages/emploi-du-temps/` ou le studio donne un `test.fixme` avec la règle et un signalement au coordinateur, sans correctif).

## Fait

- `bdaaabb1` : les trois parcours, en un commit, **pas encore lancés**.
  - Page 1, `edtPdf.spec.cjs` : l'audit passe sur l'emploi du temps de l'étudiante, après l'affichage de la séance et la fin des squelettes, avant le PDF.
  - Page 2, `entreRoles.spec.cjs` : l'audit passe sur l'emploi du temps de l'enseignante, après l'affichage de la nouvelle salle.
  - Page 3, `edtAdmin.spec.cjs` (nouveau, 17 lignes) : `/gestion/emplois-du-temps` en administration, vue « Par groupe », groupe choisi par la page, squelettes finis, puis l'audit.

## Vérifié

- `node --check` sur les trois fichiers : passe.
- ESLint sur les trois fichiers : code de sortie 0.
- **Non lancé** : aucun des trois parcours. La base jetable 3314 n'a pas été créée. Le coordinateur avait demandé d'attendre la fin de la construction Gradle de MOB-01. Au moment de clore, le verrou de tests était pris par une autre session (`iag-02-i4a-report`).

## Écarts avec le plan

- Les trois pages sont dans un seul commit, et pas un commit par page : les parcours n'ont pas pu être lancés avant la fin de la session. Si un parcours échoue au lancement, son correctif ira dans un commit à part, qui nommera la page.

## Questions

Aucune en attente. La Q6 a eu sa réponse : le § 12 s'applique tel quel.

## État laissé

- UIX-03, vague 1, pages 1 à 3 : **en cours** sur `test/uix-03-vague-1-edt`, non poussée.
- Les dossiers `frontend/node_modules` et `backend/node_modules` du dossier de travail sont des **jonctions** vers `..\uix-03-vague-2\…`. Retirez-les avec `cmd /c rmdir` avant tout `git worktree remove`, ou avant de retirer le dossier `uix-03-vague-2`.
- Base 3314 : absente. Verrou de tests : je ne le tiens pas.

## Reste à faire, dans l'ordre

1. Attendre que le verrou soit libre et que le poste ait de la mémoire. Vérifier qu'il reste plus de 3 Go sur le disque.
2. Créer la base jetable : `docker run -d --name planner_jetable_uix03 -p 127.0.0.1:3314:3306 -e MYSQL_ROOT_PASSWORD=test_root -e MYSQL_DATABASE=hestim_test mysql:8.4.13`. Elle répond au bout d'environ 60 s.
3. Prendre le verrou : seulement si le fichier est absent, en ajoutant une ligne avec `>>`.
4. Lancer les parcours un à un, depuis `frontend`. Variables : `DB_HOST=127.0.0.1`, `DB_PORT=3314`, `DB_USER=root`, `DB_PASSWORD=test_root`, `PARCOURS_DB=hestim_uix03_parcours_test` et les ports `PARCOURS_PORT_*` libres (5071, 5171, 5177 à 5179). Commande : `npx playwright test --config=playwright.parcours.config.cjs --project=chromium --trace=off --reporter=list tests/parcours/<fichier>`. Fichiers, dans l'ordre : `edtPdf.spec.cjs`, `entreRoles.spec.cjs`, `edtAdmin.spec.cjs`.
5. Si une violation axe-core apparaît : appliquer le § 12 (`test.fixme` avec la règle, puis un signalement au coordinateur). Ne pas corriger.
6. Supprimer la base, rendre le verrou, compléter cette fiche (« Vérifié ») et envoyer les SHA au coordinateur.

## Commandes pour le chef de projet

Après les parcours verts et la relecture du coordinateur :

```powershell
git -C "..\travaux-planner\uix-03-vague-1-edt" push -u origin test/uix-03-vague-1-edt
gh pr create --base main --head test/uix-03-vague-1-edt --title "UIX-03 : audit axe-core, vague 1 (emplois du temps)" --fill
```

## Prompt de reprise

> Tu es l'équipe 7 (Interface) sur Planner, fonction UIX-03, branche `test/uix-03-vague-1-edt`, dans le dossier `..\travaux-planner\uix-03-vague-1-edt`. Lis d'abord `AGENTS.md`, le plan `docs/conception/interface/uix-03-axe-parcours.md` (§ 4 et § 12) et cette fiche, `docs/sessions/2026-12-25-test-uix-03-vague-1-edt.md`.
>
> Le commit `bdaaabb1` ajoute l'audit axe-core aux trois parcours des emplois du temps : `edtPdf`, `entreRoles` et le nouveau `edtAdmin`. Ils n'ont **pas encore été lancés**. Suis la section « Reste à faire » : la base jetable 3314 (avec le feu vert du coordinateur, jamais sous 3 Go libres), le verrou de tests (ajouter sa ligne seulement si le fichier est absent ; le rendre en le supprimant), un parcours à la fois avec `--trace=off --reporter=list`. Si le webServer dépasse 90 s, relance quand le poste est calme, sans changer le délai.
>
> Une violation dans `pages/emploi-du-temps/` ou dans le studio donne un `test.fixme` avec la règle et un signalement au coordinateur, sans correctif. Pas de code hors du plan validé. Commits en local seulement : pas de push, pas de PR, pas de co-auteur. Lance `node scripts/verifier-neutre.mjs` avant de dire « prêt ». Envoie ton état et tes SHA à la session « Coordination Cursor » (ListAgents, puis SendMessage).
