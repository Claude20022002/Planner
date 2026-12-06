# Session du 2026-12-05 · QUA-14 · `fix/qua-14-parcours-minuit`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | QUA · correctif hors chantier |
| Dossier de travail | `..\travaux-planner\qua-14-parcours-minuit` |
| Dernier commit | `c0fcb504` (le correctif ; la fiche suit) |

## Objectif de la session

Poser le visa du coordinateur, puis coder les étapes 2 à 4 du plan : le correctif, la preuve, la ligne du module, cette fiche.

## Plan

[docs/conception/qualite/qua-14-parcours-minuit.md](../conception/qualite/qua-14-parcours-minuit.md). Visé par le coordinateur le 2026-12-05, choix (a), questions 1 à 6 toutes oui (6 : pas de date figée).

## Fait

- `a0bc12e4` — QUA-14 : plan visé par le coordinateur le 2026-12-05, avant le code.
- `c0fcb504` — QUA-14 : l'appel des parcours choisit la séance au jour de l'école, pour tenir après minuit.

`appelApresCoup` vise la séance dont la date est la veille de l'école au moment du test. `serveur.mjs` date deux séances hors ligne dans le fuseau de l'école. `outils.cjs` charge `shared/dates.js` par `import()`, sans recopier le calcul. `preuveMinuit.mjs` et `attenteMinuit.mjs` sont hors CI. `docs/plan/suivi.md` et `docs/plan/decisions.md` non modifiés. Pas de push.

### Créneau du lendemain, vérifié

`validerAffectation` refuse une date dont le jour de la semaine n'est pas celui du créneau (`affectationRules.js`, code `jour_creneau`, bloquant par défaut). L'écriture de `serveur.mjs` est directe, comme l'`update` d'origine : cette règle ne s'applique donc pas toute seule. Les deux séances hors ligne, le jour et le lendemain, prennent chacune `creneauTouteLaJournee` du bon jour, comme `donnees.mjs` ligne 78. Le créneau du lundi 9 h laissé par `createPlanningFixture` ne servirait pas une date quelconque.

### Preuve

`preuveMinuit.mjs` ne lance pas le solveur (`PARCOURS_SOLVEUR_URL`) : ces deux parcours ne l'appellent pas, et le construire mangerait la fenêtre de minuit. Le fuseau retenu a un décalage positif ou nul. Le 409 d'`origin/main` compare une date UTC au jour de l'école : avec un fuseau en retard sur UTC, la date UTC a déjà avancé avant le minuit local, et la préparation répondrait encore 200.

## Vérifié

- `node --check` sur `preuveMinuit.mjs`, `attenteMinuit.mjs`, `serveur.mjs`, `donnees.mjs` : sans erreur.
- `node scripts/verifier-neutre.mjs` : « Aucun nom d'école écrit en dur ».
- `npm run lint` dans `frontend` : 0 erreur, 14 avertissements déjà présents (fichiers trop longs, dépendances de hooks). Aucun ne vient de ce correctif : eslint ne lit pas les `.cjs` ni les `.mjs` de `tests/parcours`.

La preuve et la suite des parcours n'ont pas tourné. `docker` est refusé à cet agent. Le port 3307 répond `ECONNREFUSED`. La commande est dans « Reste à faire ».

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | `appelApresCoup` vise hier selon le serveur | oui | répondu |
| 2 | Appel hors ligne : deux séances, fuseau de l'école | oui | répondu |
| 3 | Les autres parcours ne changent pas | oui | répondu |
| 4 | `entreRoles` garde `seance.id` | oui | répondu |
| 5 | La preuve ne lance que les deux specs | oui | répondu |
| 6 | Pas de date figée dans le serveur | oui : pas de date figée | répondu |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-14 → code écrit ; preuve rouge puis verte, et la suite des parcours, non lancées
- Chantier QUA : correctif hors chantier ; les autres fonctions du fichier de module ne changent pas

## Reste à faire, dans l'ordre

1. Le coordinateur lance la commande ci-dessous (MySQL de test, preuve rouge, preuve verte, suite). Le script peut attendre des heures : il se cale à 3 minutes du prochain minuit d'un fuseau en avance ou à l'heure UTC.
2. Si le rouge et le vert sont ceux attendus, et la suite verte : le chef pousse et ouvre la PR.

```powershell
cd "C:\Users\clusa\Desktop\Github Project\travaux-planner\qua-14-parcours-minuit"
docker start hestim_mysql_test
# si le conteneur n'existe pas :
# docker run -d --name hestim_mysql_test -e MYSQL_ROOT_PASSWORD=test_root -e MYSQL_DATABASE=hestim_test -p 3307:3306 mysql:8.4.13

node -e "const {execFileSync}=require('child_process'); const fs=require('fs'); for (const f of ['frontend/tests/parcours/appelApresCoup.spec.cjs','frontend/tests/parcours/serveur.mjs']) { fs.copyFileSync(f, f+'.fix'); fs.writeFileSync(f, execFileSync('git', ['show', 'origin/main:'+f])); }"
node frontend/tests/parcours/preuveMinuit.mjs
# Rouge attendu : appelApresCoup, 2 lignes au lieu d'1 ; appelHorsLigne, 409 au lieu de 200.

node -e "const fs=require('fs'); for (const f of ['frontend/tests/parcours/appelApresCoup.spec.cjs','frontend/tests/parcours/serveur.mjs']) { fs.copyFileSync(f+'.fix', f); fs.unlinkSync(f+'.fix'); }"
node frontend/tests/parcours/preuveMinuit.mjs
# Vert attendu : les deux parcours passent.

cd frontend
npm run test:parcours
```

Si la preuve rouge est interrompue, remettre les `.fix` avant tout commit : ce sont les fichiers du correctif.

## Commandes pour le chef de projet

Après la preuve verte et la suite verte :

```powershell
git -C "..\travaux-planner\qua-14-parcours-minuit" push -u origin fix/qua-14-parcours-minuit
gh pr create --base main --head fix/qua-14-parcours-minuit --title "QUA-14 : parcours de l'appel indépendants de minuit" --fill
```

## Prompt de reprise

```text
Tu reprends QUA-14 (parcours de l'appel indépendants de minuit), correctif hors chantier,
sur la branche fix/qua-14-parcours-minuit, dans le dossier ..\travaux-planner\qua-14-parcours-minuit.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/qualite/qua-14-parcours-minuit.md
et cette fiche (docs/sessions/2026-12-05-fix-qua-14-parcours-minuit-2.md).
Fait : plan visé (a0bc12e4), correctif (c0fcb504). Lint du frontend : 0 erreur.
verifier-neutre vert. La preuve et la suite n'ont pas tourné : docker refusé, MySQL 3307 fermé.
Reste : lancer la commande de la fiche (rouge sur origin/main pour appelApresCoup et serveur.mjs,
vert sur le correctif, puis npm run test:parcours). Ensuite le chef pousse.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
