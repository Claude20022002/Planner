# Session du 2026-12-08 (nuit) · Coordination · `doc/coordination-2026-12-08-nuit`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session de coordination (mandat permanent du chef) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-07` |
| Point de départ | `origin/main` à `7a2fece2` (fusion de #453) |
| Fiche précédente | `docs/sessions/2026-12-08-doc-coordination-2026-12-08.md` |

## Fait

- **Fusions**, chacune avec la CI requise verte et aucun marqueur sur `main` :

  | PR | Contenu | Commit de fusion |
  |---|---|---|
  | #451 | skills d'interface (`conception-mobile`, `audit-vitrine`, six d'Expo, un de Callstack) | `4db57cb4` |
  | #454 | VIT-31 | `36e6676d` |
  | #453 | coordination | `7a2fece2` |

- **VIT-31 close.** Étape 2 relue prête : unitaires 180, axe-core 77 sans violation, accueil FR à 194 685 octets, captures 1 440 et 390 px. Les phrases ont été validées par le chef.
- **#426 (VIT-30) en conflit** depuis VIT-31, dans `vitrine/tests/accueil.test.js`. Résolution donnée à l'agent de Whissy sur #422 (commentaire `7525677250`) : garder les deux côtés, puis vérifier le second lien et le poids de la page Planification.
- **Nettoyage demandé par le chef** (détail dans `decisions.md`, 8 déc.) :
  - branches distantes : 340 supprimées, 68 restent ;
  - branches locales : 133, puis 46 avec leurs dossiers ;
  - dossiers de travail : 46 retirés, dont 14 restent vides, tenus ouverts par un programme ;
  - sauvegarde : `..\travaux-planner\sauvegarde-branches-2026-12-08.txt` (noms et sha), `refs/sauvegarde/*` et `sauvegarde-branches-2026-12-08.bundle` pour les 9 branches non fusionnées.
- `47534beb` : `suivi.md` (fusions, #426) et la fiche de mission VIT-31, passée à « close » avec un bilan.

## Vérifié

- Avant chaque fusion : tête de la PR égale au commit relu, `CLEAN`, chaque contrôle requis à `SUCCESS`.
- Avant la suppression des branches : aucune n'est la tête d'une PR ouverte. Avant le retrait des dossiers : aucun fichier modifié, branche contenue dans `main`.
- `node scripts/verifier-neutre.mjs` : conforme.
- **Non fait** :
  - relecture de #450, #446, #447, #448 et des corrections d'ADM-01 ;
  - fuite de mémoire des suites d'intégration.

## Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Pile ADM-01 et migration 0112 | décider après la relecture des corrections d'Alexis |
| 2 | Visa des conceptions fusionnées : MOT-13c (questions 1, 5, 7), EDT-09, IAG-02 | MOT-13c c1 et c2 selon les propositions |
| 3 | #391 (EDT-02a) sans propriétaire | une session Claude neuve, avec le prompt de la fiche du 8 déc. (`2026-12-08-doc-coordination-2026-12-07-soir.md`) |
| 4 | Dossiers `planner-b` et `qua-08-security` : propres, leurs branches sont supprimées et sauvegardées | les retirer |

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\coordination-2026-12-07" push -u origin doc/coordination-2026-12-08-nuit
gh pr create --base main --head doc/coordination-2026-12-08-nuit --title "Coordination du 8 déc. (nuit) : #451, VIT-31 et #453 fusionnées" --fill
```

Rappels : `DOCUMENTS_CLE_HMAC` avant le prochain déploiement ; recette MinIO de BIB-06 ; compter les anciens BLOB de COU-02 ; recette sur téléphone (D8) et test du code 206 ; décision sur ADM-01 et 0112.

## Prompt de reprise (coordination)

```text
Tu reprends la coordination de Planner (session du chef, compte Claude20022002), dossier ..\travaux-planner\coordination-2026-12-07.
Branche : doc/coordination-2026-12-08-nuit si sa PR n'est pas fusionnée ; sinon crée doc/coordination-2026-12-09 depuis origin/main
(git switch -c …, puis git branch --unset-upstream, pour qu'un push simple ne vise pas main).
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (« État au 8 décembre », blocs, missions en cours),
docs/plan/decisions.md (lignes du 8 déc.) et docs/sessions/2026-12-08-doc-coordination-2026-12-08-nuit.md.
Skills : coordination, relecture-branche ; clôture par fin-de-session.
Mandat permanent : une PR à la fois, relecture « prête », CI requise verte (Build Frontend, Test Backend, Test Mobile, Test Solveur,
Parcours de démonstration, Scripts d'exploitation), tête de la PR égale au commit relu ; ni push forcé, ni --admin, ni --auto,
ni suppression de branche (le nettoyage du 8 déc. était une demande ponctuelle du chef), ni serveur ; migration, sécurité, légal
et produit au chef. Le push est refusé à l'agent : le chef pousse.
Fusionnés le 8 déc. : #449, #443, #436, #381, #382 (conceptions comme documents, sans visa), #451 (skills), #454 (VIT-31), #453.
Dans l'ordre :
1. la PR de cette branche, quand la CI est verte ;
2. #426 (VIT-30) : agent de Whissy, issue #422, EDT-06 d'abord ; fusion de main (conflit dans vitrine/tests/accueil.test.js,
   résolution donnée), captures pleine page, puis fusion ;
3. pile ADM-01 (#435, #437 à #441, #444, #445) : relire les corrections d'Alexis, ordre de fusion pour le chef (migration 0112) ;
4. relire #450 (MOB-02, bloc D, citer le skill conception-mobile), #446 (PLA-03b), #447, #448 ;
5. citer conception-mobile dans les fiches de mission du bloc D et d'UIX-10h, audit-vitrine dans celles du site ;
6. dette : fuite de mémoire entre les suites d'intégration ; dates écrites en dur qui expirent en 2027 (backend/tests/helpers/testApp.js).
Pièges : fichiers en CRLF (éditer avec Python, newline=""), « \t » dans un chemin Windows devient une tabulation, jq absent (gh --jq),
envoyer.ps1 -Fichier ne dépose que le fichier, l'accent de « -Type réponse » passe mal depuis bash (utiliser PowerShell).
```
