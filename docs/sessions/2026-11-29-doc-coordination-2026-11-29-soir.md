# Session du 2026-11-29 (soir) · coordination · `doc/coordination-2026-11-29-soir`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), coordinateur désigné par le chef ; session `plan-b-projet-pacte-4d`, ouverte vers 16 h 25, close vers 16 h 55 |
| Branche | `doc/coordination-2026-11-29-soir`, partie de `427f682e` (pointe de `doc/coordination-2026-11-29-suite`, PR #305, qui contient #302) : #302 et #305 n'étaient pas fusionnées à l'ouverture, et partir de `origin/main` aurait mis `suivi.md` en conflit |
| Dossier de travail | `..\travaux-planner\coordination-2026-11-29-soir` |

## Fait

**Commits de la branche** : `81920369` (`suivi.md`, `decisions.md`), puis le commit de cette fiche.

**Tour d'état** (16 h 29) : aucune autre session Claude ouverte ; #285 toujours rouge (contrôle mobile), tête `0fcbe377` inchangée ; Codex lancé sur MOB-08 depuis 16 h 22 ; agent de Cursor sans lancement, deux messages non lus dans sa boîte.

**Relectures** (tout le diff contre `origin/main`, rejouées dans des copies du coordinateur au bac à brouillon, `node_modules` reliés) :
- **Copie saisie** (`feat/ep18-copie-saisie`, `64b51cce`, 0090) : **à corriger**. Trois points : refus du mode direct (plan § 10) avec un test ; `PUT /copies/:id/saisie` sans test ni appel ; ligne du module QUI. Le reste tient (voir « Vérifié »).
- **VIT-25, lot Emploi du temps** (`feat/vit-25-videos-site`, `b8290b7f`) : **prête pour la PR**. Textes arabes vides : repli sur le français, l'arabe n'est pas publié (plan § 4.6). Remarque sans suite : l'en-tête des captures affiche « PLANNER | PLANNER ».
- **Sondage papier** (`feat/ep18-sondage-papier`, `39ba1513`, 0091) : **à corriger**. Le seuil d'anonymat S-7 calculé sur le total en ligne + papier laisse l'enseignant retrouver un vote en ligne (son propre test le montre). Question portée au chef.

**Décision du chef** (outil de questions, vers 16 h 45) : **le seuil S-7 se compte sur les voix en ligne** ; le papier par choix s'affiche toujours, les voix en ligne et le total par choix à partir de 3 réponses en ligne.

**Messages déposés** (boîte de l'agent de Cursor, sans lancement) : `2026-11-29-1636-ep18-copie-saisie-a-corriger.md`, `2026-11-29-1644-ep18-sondage-papier-anonymat.md`. Ordre écrit dans chacun : #285 d'abord, puis la copie saisie, puis le sondage, puis Robot Route.

## Vérifié

- **0090** sur MySQL 8.4.13 jetable (port 3325) : montée jusqu'à 0088, deux copies d'avant insérées, puis 0090 : `origine = eleve`, points et pourcentages intacts ; descente puis remontée propres.
- **Copie saisie** : `ep18CopieSaisie`, `sessionsJeu`, `studioQuiz` : 21 réussis sur 21. Deux mutants (contrôle de la classe retiré ; contrôle du doublon retiré) : chacun fait échouer un test. `verifier-neutre.mjs` : OK. Fusion avec `main` sans conflit (`git merge-tree`).
- **VIT-25** : site construit (43 pages) ; 175 unitaires réussis, 1 sauté ; 28 rendus ; 85 parcours (`axe.parcours.cjs` et `boucles.parcours.cjs`) ; EP-19 : 179 977 octets, sous le seuil. Tests qui mordent : un texte visé changé fait échouer `presentation-emploi.test.js` ; un libellé de `monthly` changé dans `frontend/src/i18n/fr.js` fait échouer l'empreinte. Neutralité : OK. Fusion avec `main` sans conflit.
- **Sondage papier** : diff lu, tests **non lancés** (la branche revient en correction).
- Copies de relecture et conteneur `planner_mysql_ep18_relecture` supprimés à la clôture. Les conteneurs `hestim_mysql_test_adm02c` (3317) et `planner_mysql_premier_admin` (3321) tournent toujours : ils ne viennent pas de cette session.

## Écarts et incidents

- **Codex à court de quota** vers 16 h 30 (« usage limit », retour annoncé à 18 h 22), en plein MOB-08 : aucun rapport ; **travail non commité** dans `..\travaux-planner\mob-08-appel-hors-ligne` (huit fichiers modifiés, `0089-appel-hors-ligne.js` et `horsLigne.js` nouveaux). Pas touché : Codex reprend dans ce dossier.
- **L'agent de Cursor a commité le sondage papier sans lire sa boîte** : la correction urgente de #285 (déposée à 16 h 20) attend toujours.
- Le plan de Robot Route (`fb817e8d`) porte encore « en attente du chef » : le visa est dans `decisions.md` (29 nov., 15 h 55) ; l'agent le reportera avant de coder.

## État des agents à la clôture

| Agent | Travail | État |
|---|---|---|
| Codex (sans éditeur et éditeur) | MOB-08 code (0089), puis correction de BIB-06, puis VIT-26 | **sans quota jusqu'à 18 h 22** ; MOB-08 non commité dans son dossier |
| Agent de Cursor (éditeur) | #285 mobile, copie saisie, sondage papier, Robot Route | quatre consignes en boîte, à lire sur « lis ta boîte » |
| Alexis | #229, #265, #230, #269 | messages à transmettre par le chef |
| QJE-18 | session Claude neuve à ouvrir par le chef | prompt dans [la fiche de mission](../plan/missions/qje-18-atelier-jeux.md) |

## Reste à faire, dans l'ordre

1. **Chef** : pousser `feat/vit-25-videos-site` et ouvrir la PR (commandes ci-dessous) ; la fusionner quand la CI est verte.
2. **Chef** : dire « lis ta boîte » à l'agent de Cursor. Ensuite, relire la correction de #285 (tout le diff contre `main`, CI), puis la copie saisie et le sondage papier corrigés (rejouer 0090 et 0091 sur une base neuve à soi, et montrer que les nouveaux tests mordent). Les deux PR passent au chef (migrations).
3. **Après 18 h 22** : relancer Codex sur MOB-08 (`envoyer.ps1 -Agent codex -Dossier mob-08-appel-hors-ligne`, en lui disant que son travail non commité est dans le dossier) ; importer son bundle, jouer MySQL et les preuves ; puis la correction de BIB-06 et sa recette MySQL ; recette MinIO par le chef.
4. VIT-26 (planche au chef), Robot Route (relecture), QJE-18 (session à ouvrir), QUA-13 ensuite.
5. Fusionner #302, #305, puis la PR de cette branche (dans cet ordre : elle en part).

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\vit-25-videos-site" push -u origin feat/vit-25-videos-site
gh pr create --base main --head feat/vit-25-videos-site --title "VIT-25 : lot Emploi du temps (boucles, guide, FAQ)" --fill
git -C "..\travaux-planner\coordination-2026-11-29-soir" push -u origin doc/coordination-2026-11-29-soir
gh pr create --base main --head doc/coordination-2026-11-29-soir --title "Coordination du 29 nov. (soir)" --fill
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (désigné par le chef). Lis AGENTS.md, le skill coordination,
docs/plan/README.md, docs/plan/suivi.md (section « État au 29 novembre 2026, 16 h 50 » en tête)
et docs/plan/decisions.md sur main (après la fusion des PR de doc/coordination-2026-11-29-suite
et doc/coordination-2026-11-29-soir, sinon sur cette dernière branche), puis la fiche
docs/sessions/2026-11-29-doc-coordination-2026-11-29-soir.md.
Crée ta branche de coordination (doc/coordination-2026-11-30 ou -29-nuit) depuis origin/main si les PR
de coordination sont fusionnées, sinon depuis la pointe de doc/coordination-2026-11-29-soir ; dans ..\travaux-planner\.
Canal direct : ..\travaux-planner\boites\envoyer.ps1 (lire boites\README.md) : -Agent codex|cursor|alexis,
-Dossier, -Etat, -SansLancer, -Fichier (le script ajoute l'en-tête). Codex livre des bundles : vérifie-les,
importe en avance rapide ; il n'a pas Docker : joue MySQL toi-même (base jetable neuve à toi, jamais le port 3321).
L'agent de Cursor n'a de quota que dans l'éditeur : dépose avec -SansLancer, le chef lui dit « lis ta boîte ».
RÈGLE DU CHEF : les missions de Codex et de l'agent de Cursor se déposent dans leur boîte, jamais confiées
à un sous-agent Claude à leur place.
Tour d'état d'abord : PR ouvertes (#285, PR de VIT-25 si ouverte, #302, #305, #280), CI ; boîtes (sortie\ et
entree\) ; envoyer.ps1 -Etat ; ListAgents ; dates d'écriture des dossiers avant d'y toucher.
Où on en est : VIT-25 lot Emploi du temps prêt (b8290b7f), push et PR par le chef. Copie saisie (64b51cce, 0090)
et sondage papier (39ba1513, 0091) à corriger chez l'agent de Cursor (consignes en boîte ; décision du chef :
seuil d'anonymat S-7 sur les voix en ligne). #285 toujours rouge, correction en boîte. Codex sans quota jusqu'à
18 h 22 : MOB-08 non commité dans ..\travaux-planner\mob-08-appel-hors-ligne, ne pas y toucher ; le relancer
après 18 h 22, puis BIB-06 (correction modere_le), puis VIT-26.
Dans l'ordre : #285 (relire tout le diff, CI) ; copie saisie et sondage corrigés (migrations sur base neuve
et remplie, tests qui mordent, PR au chef) ; MOB-08 (bundle, MySQL, preuves) ; BIB-06 (recette MySQL, MinIO par
le chef) ; VIT-26, Robot Route, QJE-18 (session Claude à ouvrir par le chef), QUA-13.
Rappels : recharger le PATH pour gh ; jamais d'emplacement <n> dans une commande donnée au chef ; une PR
brouillon passe en « prête » avant la fusion ; prouver qu'un test mord dans un dossier à soi ; un plan de choix
de produit ou une migration se vise par le chef ; deux agents Claude à la fois au plus ; jamais de git push ;
fiche de session en fin de session.
```
