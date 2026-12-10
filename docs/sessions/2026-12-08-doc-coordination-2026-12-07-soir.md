# Session du 2026-12-08 · Coordination · `doc/coordination-2026-12-07-soir`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session de coordination (mandat permanent du chef) |
| Chantier | coordination (blocs A, B, C) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-07` ; correctif dans `..\travaux-planner\fix-mot-14-marge-date` |
| Dernier commit avant cette fiche | `28a3e86a` (PR #443) |

## Objectif de la session

Reprendre la coordination au 8 déc. : fusionner #443, relire #436 et la pile ADM-01, trouver un propriétaire à #391, suivre l'agent de Whissy (#422), relayer les demandes d'UIX-14.

## Fait

- **#443** : aucun marqueur de conflit dans `suivi.md` ni `decisions.md` (`git grep` sur la tête `28a3e86a`). **Non fusionnée** : sa CI tourne encore, et son lot 3 de « Test Backend » tombera sur le test daté décrit ci-dessous.
- **`main` rouge depuis le 8 déc.** : `backend/tests/integration/margeActivation.test.js` écrivait `LUNDI = "2026-12-07"`. Depuis le 8 déc., `creerVersion` refuse cette date d'effet passée : deux tests échouent dans le lot 3 (#447 et #448 l'ont montré). Correctif de test seul, sur `fix/mot-14-marge-date` (`45867e98`, depuis `origin/main`) : `LUNDI` devient le prochain lundi après le jour du test, et `PLUS_TARD` vient 85 jours après. **Le push a été refusé à l'agent** : c'est au chef de pousser.
- **#436 (MOT-13c)** : relue, **au chef** (commentaire sur la PR).
- **Pile ADM-01** (#435, #437, #438 à #441, #444, #445) : relue sur les routes et la sécurité, **au chef**. Deux corrections sont demandées à Alexis, et la demande d'UIX-14 (§ 4.5) est relayée (commentaire sur #435).
- **#422 (agent de Whissy)** :
  - la question 15 d'EDT-06, restée sans réponse depuis le 7 déc. à 10 h 10, est tranchée ;
  - #426 (VIT-30) est relue : prête dès que les deux captures pleine page sont jointes.
- **#381 (RLufwa)** : la demande du chef pour EDT-09 est relayée (captures du chef, étude 20 de #447, rien copié).
- `suivi.md` (« État au 8 décembre », bloc C, quatre lignes de « Missions en cours ») et `decisions.md` (trois lignes du coordinateur) sont à jour, dans le commit de cette fiche.

## Vérifié

- Correctif du test de la marge, sur MySQL 8.4.13 en local (conteneur jetable, `APP_TIMEZONE=UTC`, comme la CI) :
  - `margeActivation.test.js` corrigé : **7 sur 7** ;
  - le même test pris sur `origin/main` : **2 échecs sur 7**, avec `DATE_EFFET_PASSEE`.
- Calcul de `LUNDI` essayé à la main pour quatre jours de départ (7, 8, 13 et 14 déc.) : il donne toujours un lundi à venir.
- `node scripts/verifier-neutre.mjs` : conforme.
- Plan de #436 : les constats du § 2 sont relus contre `origin/main` (`versionsContraintes.js`, `brouillon.js`, `useAssistant.js`, `enVigueur.js`, `RapportGeneration.jsx`, `moteurContraintesRoutes.js`). Ils sont exacts.
- Pile ADM-01, ce qui a été lu :
  - les diffs serveur de #435 et #437 ;
  - les gardes de route des lots c ;
  - les services des jeux (`coursDeSesClasses`) et des devoirs (`creerDevoirFichier`).

  **Non relus** : les écrans, les textes et les tests de chaque lot.
- #426 : relu le plan suivi, le retrait de « Report », les renvois et le poids (chiffres de la PR, non relancés ici). CI verte.
- **Non fait** : la recherche de la fuite de mémoire entre les suites d'intégration (dette, point 8). Les autres PR du point 7 ont seulement été relevées (CI, conflits, date) ; aucune n'a bougé, à part celles citées.

## État des PR (8 déc., vers 14 h UTC)

| PR | État | Attend |
|---|---|---|
| #443 | CI en cours ; lot 3 attendu rouge (test daté) | correctif fusionné, puis nouveau passage de la CI |
| `fix/mot-14-marge-date` | local, `45867e98` | push et PR par le chef, puis fusion par le coordinateur |
| #426 VIT-30 | à jour, CI verte | les deux captures pleine page (agent de Whissy) |
| #436 MOT-13c | relue | visa du chef ; `main` à fusionner dans la branche (CI d'avant #434) |
| #435 à #445 (ADM-01) | relues | deux corrections d'Alexis, puis feu vert du chef (migration 0112) |
| #391 EDT-02a | en conflit, parcours rouge | un propriétaire (session neuve, ci-dessous) |
| #446 PLA-03b | conception, CI verte | relecture, puis visa du chef (bloc A) |
| #447, #448 | « Test Backend » rouge (test daté) | le correctif ; puis relecture |
| #372, #384, #383, #382, #280, #269, #227 | sans changement | voir `suivi.md` |

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Qui reprend #391 (EDT-02a) ? Claude n° 2 a demandé une session neuve le 6 déc. | une session Claude neuve (Opus 5.5) dans `..\travaux-planner\edt-02-horaires-saisonniers`, avec le prompt ci-dessous ; Codex est arrêté jusqu'au 10 déc. | au chef |
| 2 | Feu vert de la pile ADM-01 et de la migration 0112 | après les deux corrections demandées sur #435 | au chef |
| 3 | Visa de MOT-13c (#436) | viser c1 et c2 selon les propositions ; la question 5 reste ouverte | au chef |
| 4 | Où sont les captures du chef pour EDT-09 ? | le chef les donne à RLufwa (#381) | au chef |

## Reste à faire, dans l'ordre

1. Le chef pousse `fix/mot-14-marge-date` et ouvre sa PR. Le coordinateur la fusionne quand la CI est verte.
2. #443 : fusionner `main` dans la branche (push par le chef, avec cette fiche), attendre la CI verte, puis fusionner.
3. #426 : fusionner dès que les captures sont jointes et la CI verte.
4. #391 : ouvrir la session neuve (question 1).
5. ADM-01 : relire les corrections d'Alexis, puis préparer l'ordre de fusion pour le chef.
6. Relire #446 (PLA-03b), puis #447 et #448 une fois `main` verte.
7. Dette : la fuite de mémoire entre les suites d'intégration ; les dates écrites en dur qui expireront en 2027 (`helpers/testApp.js`, report au 2027-01-11).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\fix-mot-14-marge-date" push -u origin fix/mot-14-marge-date
gh pr create --base main --head fix/mot-14-marge-date --title "MOT-14 : dates du test de la marge relatives au jour (main rouge)" --fill
git -C "..\travaux-planner\coordination-2026-12-07" push
```

La troisième pousse cette fiche et la mise à jour de `suivi.md` et `decisions.md` sur #443. Après la fusion du correctif, `main` devra être fusionnée dans la branche de #443 pour que sa CI repasse.

À rappeler au chef :

- générer `DOCUMENTS_CLE_HMAC` avant le prochain déploiement ;
- recette MinIO de BIB-06 ;
- compter les anciens BLOB de COU-02 avant la production ;
- recette sur téléphone (D8) et test du code 206 ;
- supprimer la branche `b/v4-application` ;
- décider de la pile ADM-01 et de la migration 0112.

## Prompt pour la session neuve d'EDT-02a (#391)

```text
Tu reprends EDT-02a (horaires saisonniers) à la place de Claude n° 2, dans ..\travaux-planner\edt-02-horaires-saisonniers,
branche feat/edt-02-horaires-saisonniers (PR #391). Lis AGENTS.md, docs/plan/missions/edt-02.md, le plan d'EDT-02
et les fiches docs/sessions/2026-12-06-feat-edt-02-horaires-saisonniers*.md, puis ..\travaux-planner\boites\claude-2\sortie\.
État : le local est à 697226ce, origin à 4794d7b6 (fusion de main par le coordinateur) ; trois fichiers non commités
(avisHoraire.js, horairesSaisonniersTraitement.test.js, horaires-saisonniers.spec.cjs) : le push des avis écrits en lots,
demandé par le coordinateur le 6 déc. Reste : finir et commiter ce correctif, faire l'essai en dir="rtl", récupérer origin,
fusionner origin/main (#391 est en conflit), corriger le parcours affectations.spec.cjs s'il échoue encore, fiche de session.
Pas de code hors du plan visé ; jamais de git push ; le coordinateur relit.
```

## Prompt de reprise (coordination)

```text
Tu reprends la coordination de Planner (session du chef, compte Claude20022002),
dossier ..\travaux-planner\coordination-2026-12-07, branche doc/coordination-2026-12-07-soir (PR #443).
Si #443 est fusionnée, pars d'une branche doc/coordination-<date> créée depuis origin/main.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (« État au 8 décembre », blocs, missions, migrations),
docs/plan/decisions.md (lignes « coordinateur » des 7 et 8 déc.) et docs/sessions/2026-12-08-doc-coordination-2026-12-07-soir.md.
Skills : coordination, relecture-branche ; clôture par fin-de-session.
Mandat permanent : une PR à la fois, relecture « prête », CI requise verte (Build Frontend, Test Backend, Test Mobile,
Test Solveur, Parcours de démonstration, Scripts d'exploitation) ; ni push forcé, ni --admin, ni --auto, ni suppression
de branche, ni serveur ; migration, sécurité, légal et produit au chef. Le push est refusé à l'agent : le chef pousse.
D'abord : la PR du correctif fix/mot-14-marge-date (main rouge, test daté), puis #443, puis #426 (captures),
puis « Reste à faire » de la fiche. Agent de Whissy : issue #422. Alexis : #435. RLufwa : #381.
```
