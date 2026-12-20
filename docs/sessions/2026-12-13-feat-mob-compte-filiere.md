# Session du 13 décembre 2026 · Filière du compte · `feat/mob-compte-filiere`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, bloc D |
| Dossier de travail | `..\travaux-planner\mob-compte-filiere` |
| Dernier commit | `b2ee7bd0` (plan validé) |

## Objectif et plan

Donner à l’application le code et le nom de la filière du compte étudiant via son profil. Le coordinateur a validé le [plan court](../conception/application/mob-compte-filiere.md) et ses trois propositions le 13 décembre.

## Fait

- `GET /api/auth/me` ajoute `user.filiere` pour le compte étudiant. Les appartenances sont lues dans la base de l’école à partir de l’identifiant de la session. Le [service](../../backend/services/annees/filiereDuProfil.js) privilégie les inscriptions de l’année courante, applique le repli validé et déduplique les filières.
- Six cas d’intégration dans [auth.test.js](../../backend/tests/integration/auth.test.js), dont les replis d’année, une autre identité passée dans la requête et le contrat de connexion. Le [contrat API](../api/README.md#profil-du-compte-connecté) décrit le champ.
- Les modifications attendent la relecture et le commit du coordinateur.

## Vérifié

- Côté serveur, 90 suites et 1 210 tests unitaires réussis. Le lint remonte 0 erreur et 16 avertissements de longueur. Les trois fichiers JavaScript passent `node --check` et `git diff --check` est propre.
- Le coordinateur rejoue l’intégration sur MySQL 8.4. Depuis `backend`, lancer `npm run test:integration -- auth.test.js` avec la configuration de la base de test.
- Le [banc de requêtes](../../backend/tests/banc/mesurer-requetes.mjs) vérifie en CI un plafond de 4 pour le profil étudiant. La nouvelle lecture ajoute une requête pour les appartenances, puis une ou deux pour l’année quand l’étudiant a des groupes. Mesurer sur la base du banc avant la PR.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Quel plafond retenir pour le profil étudiant dans le banc ? | Mesurer sur MySQL 8.4, documenter le coût et ajuster le plafond étudiant à la mesure si nécessaire. | Coordinateur |

## État laissé

- Filière du compte → code et documentation prêts à relire sur `feat/mob-compte-filiere`, intégration et banc à rejouer.

## Reste à faire, dans l’ordre

1. Rejouer l’intégration et le banc. Décider du plafond étudiant.
2. Relire et commiter la livraison. Le chef publie la branche et ouvre la PR.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-compte-filiere" push -u origin feat/mob-compte-filiere
gh pr create --base main --head feat/mob-compte-filiere --title "MOB : filière du compte étudiant" --fill
```

## Prompt de reprise

```text
Tu reprends la filière du compte étudiant, bloc D (MOB), sur feat/mob-compte-filiere
dans ..\travaux-planner\mob-compte-filiere. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/application/mob-compte-filiere.md et cette fiche.
Le plan validé est à b2ee7bd0. La livraison locale ajoute user.filiere à GET /api/auth/me
pour le compte étudiant et couvre les six cas du plan avec des données fictives.
Rejoue auth.test.js sur MySQL 8.4 et mesure le banc de requêtes. Statue sur le plafond
étudiant, puis relis et commite. Le coordinateur tient suivi.md et le chef ouvre la PR.
```
