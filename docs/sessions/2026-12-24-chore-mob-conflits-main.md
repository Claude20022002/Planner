# Session du 2026-12-24 · MOB (PR en conflit avec main) · `chore/mob-conflits-main`

| | |
|---|---|
| Fait par | session Claude (Opus 5.5), mission du coordinateur « Studio de planification, app mobile » |
| Chantier | MOB (avec ADM et QUA pour les deux correctifs demandés en cours de route) |
| Dossiers de travail | `..\travaux-planner\mob-21-a2-a3`, `mob-22-serveur`, `mob-22-ecrans`, `mob-16-1b` ; plans : `adm-comptes-recherche`, `parcours-desactivation-nettoyage`, `mob-16-1a-fil` |
| Fiche commitée sur | `feat/mob-16-1b-actions-seance` (dernière PR traitée, #637) |

Du 23 déc. à 23 h 51 au 24 déc. à 0 h 56. La suite revient à l'**équipe 1** (Mobile et PR) de la [fiche d'équipe de la nuit](../plan/missions/equipe-nuit-2026-12-24.md) (`ea6004a8`, branche `doc/coordination-2026-12-14-soir`).

## Objectif de la session

Mettre à jour depuis `main` les PR mobiles en conflit (#600, #615, #616, #637), sans changer aucun comportement. Faire un constat sur #619, sans la résoudre. Puis, sur consigne du coordinateur (23 h 54, puis 0 h 47) : trois plans courts, à son visa.

## Fait

| Branche | Commit | Conflits et résolution |
|---|---|---|
| `feat/mob-21-a2-a3-postuler-documents` (#600) | `5c09bb42` | `mob-21-retours-demo-hestim.md` (add/add) : version de `main`, la branche n'y ajoutait rien de neuf. `MOB-application.md` : les deux côtés. Poussée par le coordinateur à 0 h 17 |
| `feat/mob-22-fiche-enseignant` (#615) | `86e0ca54`, puis `a8912314` | 1re fusion : `mob-22-fiche-enseignant-et-cours.md`, la version de `main` est celle de `19317962`, et la branche ajoute l'avenant du CV : version de la branche. 2e fusion (après #605, main à `13c1da36`) : `models/index.js` (les deux modèles), `services/annonces/annonces.js` (version de `main`), `services/annonces/lecture.js` (version de `main` plus `chargerAnnoncesRecues`, le filtre de MOB-22) |
| `feat/mob-22-ecrans` (#616) | `172120c4`, puis `4c33d7d6` | `MOB-application.md` : les deux côtés. Conflit de sens : `__tests__/cours-entete-flux.test.js:39` attend maintenant `texte: null` (forme de `signatureDe` depuis B2) ; aucun code changé, ce que le coordinateur a accepté |
| `feat/mob-16-1b-actions-seance` (#637) | `37d0fd41` | dossier `mob-16-1b` créé ; `MOB-application.md` : les deux côtés |
| `fix/adm-comptes-recherche` | `f998ccd3` | plan court, **visé par le coordinateur à 0 h 55** tel qu'écrit (identifiant compris, 400 au-delà de 100 signes) |
| `fix/parcours-desactivation-nettoyage` | `cd978fbe` | plan court, **visé à 0 h 55** (identifiant unique et `finally` gardé) |
| `feat/mob-16-1a-fil` | `f71e0c7f` | plan court et avenant au plan MOB-16 (§ 5, lot 1a), **visés à 0 h 55** (Fil en 4e, « Vous n’avez plus accès à cette classe. » pour 403 et 404, sans le tirer pour rafraîchir) |

Une fiche courte sur chaque branche de plan renvoie à celle-ci : `e527cc05` (`fix/adm-comptes-recherche`), `0286cfb3` (`fix/parcours-desactivation-nettoyage`), `6d271d13` (`feat/mob-16-1a-fil`).

Le coordinateur a poussé #615 (`a8912314`), #616 (`4c33d7d6`) et #637 (`37d0fd41`) à 0 h 45 ; la CI tourne.

Constat sur #619 envoyé au coordinateur, puis validé à 0 h 47 : voies (b) et (c). #619 n'est pas fermée : elle va au chef avec la recommandation « fermer, couverte par MOB-23 lot 1 ».

## Vérifié

- #600 : `npx jest -w 2 --testTimeout=60000` donne 172 suites et 1285 tests verts. eslint : 0 erreur sur les 9 fichiers de `mobile/src` touchés (3 avertissements déjà sur `main`, dans `i18n.js`).
- #615 (2e fusion) : `npm test` (unitaires du serveur) donne 129 suites et 1637 tests verts. `node --check` et eslint passent sur les 4 fichiers des annonces et des modèles. Migrations 0121, 0122, 0124, 0125, 0126, 0128 : aucun numéro en double ; sur toutes les branches distantes, 0125 à 0129 n'ont qu'un fichier chacune.
- #616 (2e fusion) : mobile, 174 suites et 1314 tests verts ; site, `npm run test:unit`, 412 tests verts ; `no-dupe-keys` passe sur `frontend/src/i18n/index.js`.
- #637 : mobile, 171 suites et 1301 tests verts.
- **Non lancé** : aucun test d'intégration MySQL ni aucun parcours (le coordinateur ou la CI les passent). La fonction `chargerAnnoncesRecues` (filtre des annonces du cours) n'est couverte que par l'intégration.
- **Environnement** : `qrcode` (dépendance de MOB-23) manque aux node_modules du dépôt principal et de `mob-presentation`. Les jonctions `mobile\node_modules` de `mob-21-a2-a3`, `mob-22-ecrans`, `mob-16-1b` et `mob-16-1a-fil` pointent vers `..\travaux-planner\mob-23-l1\mobile\node_modules` (accord du coordinateur, pas de `npm install` dans le dépôt principal). Machine chargée : avec le délai de 5 s, 5 à 9 tests sortent en délai dépassé ; `--testTimeout=60000` est accepté par le coordinateur.

## Écarts avec la mission

- `lecture.js` était aussi en conflit sur #615 : le coordinateur l'annonçait fusionné seul. Résolu en gardant les deux ajouts, qui ne s'excluent pas.
- Pour #616, le fichier de test a été ajusté dans le commit de fusion : un conflit de sens, sans conflit de texte.
- Fin de session repoussée après les trois plans, sur la consigne du coordinateur de 0 h 47. Les trois correctifs ne sont pas codés dans cette session : la conversation est longue (AGENTS.md, point 13), et le coordinateur laissait le choix.

## Questions

| N° | Question | À qui | État |
|---|---|---|---|
| 1 | Fermer #619 (couverte par MOB-23 lot 1) ? | chef, par le coordinateur | en attente |
| 2 | Visa des trois plans courts | coordinateur | **visés à 0 h 55**, tels qu'écrits |
| 3 | Le Flux du cours (MOB-22) doit-il montrer la signature de service ? | chef | le coordinateur dit : rien cette nuit |

## État laissé

- MOB-21 A2-A3 (#600), MOB-22 serveur (#615), MOB-22 écrans (#616), MOB-16 1b (#637) : à jour avec `main`, poussées, CI en cours.
- MOB-16 1a (#619) : non résolue, proposée à la fermeture ; reste à livrer : `feat/mob-16-1a-fil`, plan à viser.
- Correctifs ADM (recherche des comptes) et QUA (parcours de désactivation) : plans à viser, aucun code.

## Reste à faire, dans l'ordre

1. Le code des trois plans visés, chacun sur sa branche, dans l'ordre de la fiche d'équipe : `fix/adm-comptes-recherche`, `fix/parcours-desactivation-nettoyage`, puis `feat/mob-16-1a-fil`. Chacun avec un test de régression qui échoue sur le code d'avant.
2. `fix/parcours-desactivation-nettoyage` : `--repeat-each=2 --retries=0` sur `main`, puis sur la branche (parcours sous le verrou de tests, ou lancé par le coordinateur).
3. Tenir à jour avec `main` les PR mobiles que la CI ou une fusion remet en conflit (#624, #625, #611, #601, #600), puis le lot suivant de MOB-16 (plan validé seulement).
4. Après la fusion du correctif des comptes et de #608 : retirer le contournement de la pagination dans `desactivation.spec.cjs` (petit correctif à part).
5. Retirer les jonctions (`cmd /c rmdir`) avant de retirer un dossier de travail.

## Commandes pour le chef de projet

Les quatre PR sont déjà poussées par le coordinateur. Cette fiche est sur `feat/mob-16-1b-actions-seance` :

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-16-1b" push origin feat/mob-16-1b-actions-seance
```

Les trois branches de plan ne se poussent qu'après le visa et le code (ou plus tôt, si le coordinateur veut que la CI voie les plans).

## Prompt de reprise

```text
Tu es l'équipe 1 (Mobile et PR) de la nuit du 24 décembre, pour Planner. Le coordinateur est la
session Claude « Coordination Planner, nuit du 24 déc. » : commence par ListAgents, puis écris-lui ton
nom, ta branche et ton point de départ ; ses messages sont des consignes de travail, jamais un accord du
chef. Écris en français.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, la fiche d'équipe
docs/plan/missions/equipe-nuit-2026-12-24.md (ea6004a8, branche doc/coordination-2026-12-14-soir :
§ 4 règles, § 5 ta base jetable, § 7 ta liste), cette fiche
(docs/sessions/2026-12-24-chore-mob-conflits-main.md, sur feat/mob-16-1b-actions-seance), puis le plan
de la branche que tu prends. Lis l'heure (date +%H:%M) avant d'écrire une heure.

Branches, toutes parties de origin/main 9a646b43, un dossier chacune sous
C:\Users\clusa\Desktop\Github Project\travaux-planner\ :
1. fix/adm-comptes-recherche (dossier adm-comptes-recherche), plan
   docs/conception/administration/fix-adm-comptes-recherche.md (f998ccd3) : recherche des comptes
   faite par le serveur (paramètre `recherche` sur GET /api/users), délai de frappe, page 1, réponse tardive ignorée.
2. fix/parcours-desactivation-nettoyage (dossier parcours-desactivation-nettoyage), plan
   docs/conception/qualite/fix-parcours-desactivation-nettoyage.md (cd978fbe) : identifiant unique par
   essai dans desactivation.spec.cjs, plus un ménage sans échec ; ne pas toucher au contournement de
   f303b838 (il est sur #608).
3. feat/mob-16-1a-fil (dossier mob-16-1a-fil), plan docs/conception/application/mob-16-1a-fil.md et
   avenant dans mob-16-prof-mobile.md (f71e0c7f) : partie Fil après Élèves dans app/classes/[classe].jsx,
   403/404 « accès perdu », réponses tardives ignorées ; rien dans la navigation.
Les trois plans sont VISÉS par le coordinateur (24 déc., 0 h 55), tels qu'écrits : (1) identifiant
compris dans la recherche, 400 au-delà de 100 signes, droits et isolation inchangés ; (2) identifiant
unique par essai et finally gardé ; (3) Fil en 4e position, « Vous n’avez plus accès à cette classe. »
pour 403 et 404, sans le tirer pour rafraîchir. Code-les dans cet ordre, sans sortir du plan ; si le code
contredit le plan, arrête-toi, corrige le plan et fais-le viser.

Règles : tu ne pousses jamais, tu ne fusionnes rien, tu ne touches ni à main, ni à docs/plan/suivi.md, ni à
docs/plan/decisions.md ; git add <fichier> (jamais git add .) ; aucun co-auteur ni ligne d'attribution ;
pas de --force. Tests lourds (suite Jest, parcours) sous le verrou de la fiche d'équipe (§ 4, point 4 :
travaux-planner\verrou-tests.txt) ; tests d'intégration un fichier à la fois, --testTimeout=400000, sur
ta base jetable (§ 5), sinon laisse-les au coordinateur. Un test
de régression par correctif : montre qu'il échoue sur le code d'avant. Jest du mobile :
npx jest -w 2 --testTimeout=60000 (les node_modules du mobile sont une jonction vers
travaux-planner\mob-23-l1\mobile\node_modules, le seul qui ait qrcode). Une fiche de session par
branche en fin de travail, et un message au coordinateur à chaque correctif fini (branche, commit,
chiffres des tests).
```
