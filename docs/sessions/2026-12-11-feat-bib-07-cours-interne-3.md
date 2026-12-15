# Session du 2026-12-11 · BIB-07a · `feat/bib-07-cours-interne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | BIB, lot B5 autorisé hors chantier |
| Dossier de travail | `..\travaux-planner\bib-07-cours-interne` |
| Dernier commit | `6476a4d8` |

## Objectif

Consigner le visa du chef et commencer le contrat des deux dépôts multipart et de l’ouverture des supports prévu au § 9 du [plan BIB-07a](../conception/bibliotheque/bib-07-cours-service-interne.md).

## Fait

- Le coordinateur a transmis le visa de Claude20022002 du 11 décembre. Le plan porte le visa et les quatre réponses. Le commit du plan seul est en attente. Le bac à sable a refusé la création de `index.lock` dans les métadonnées Git du dépôt principal et la demande d’autorisation a échoué.
- Relevé les clients en place. Le web dépose en XHR avec un cookie, un jeton CSRF et les champs `title` et `file`. Le mobile livré ouvre par GET et lit `{ url }`. Le contrat doit aussi couvrir les deux routes de dépôt en API avec Bearer et la variante POST d’ouverture avec suivi.
- Le dernier correctif S6 pour les types de fichier refusés est dans `origin/main` (`d6a3aaa6`). Il faudra en tenir compte au moment de coder et de vérifier le statut 400.

## Vérifié

- `git diff --check` et `node scripts/verifier-neutre.mjs` réussis. Le contrôle de neutralité compte 7 exceptions existantes justifiées.
- Suite unitaire backend de l’état de départ : 84 suites et 1 116 tests réussis, en 187 s. La jonction locale `backend/node_modules` pointe sur les dépendances utilisées dans le dossier de travail `edt-02-horaires-saisonniers`.
- Intégration de l’état de départ : 5 suites ciblées, 52 tests bloqués à la préparation par le refus de connexion MySQL sur `127.0.0.1:3307`. L’accès à Docker dans le bac à sable est refusé et la demande d’autorisation a échoué.
- Reprise navigateur sur MinIO à vérifier pendant la recette N3.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Contrat des deux dépôts et de la lecture | Deux routes multipart et réponses conservées. Recette du dépôt web, de la lecture mobile et du multipart Bearer. | Visé |
| 5 | Activation et Bibliothèque éteinte | Activation par installation. Chemin historique par défaut. Dépôt et ouverture de portée classe disponibles avec le stockage configuré. | Visé |
| 6 | Suppression d’un fichier épinglé | Réponse 409 jusqu’au détachement selon les droits de classe. | Visé |
| 7 | Reprise navigateur | Essayer sur MinIO. Si l’expiration bloque la reprise, soumettre le renouvellement web avant de le coder. | Visé, recette à faire |

## État laissé

BIB-07a → plan visé, commit du visa bloqué par les droits Git locaux. Le contrat et le code suivent le commit du plan. BIB-07b reste à instruire avec BIB-08.

## Reste à faire, dans l’ordre

1. Commiter le visa seul, puis cette fiche séparément.
2. Écrire et tester le contrat de dépôt et d’ouverture. Poursuivre selon le § 9 sur le schéma actuel. Si une migration devient nécessaire, arrêter le lot et le signaler au coordinateur.
3. Vérifier les régressions du 400 et du 409, les droits, les deux écoles, les suites unitaires et d’intégration, puis la reprise navigateur sur MinIO.
4. Relire la boîte Codex à la reprise. Si le coordinateur annonce la priorité aux branches d’Alexis, terminer l’étape en cours et consigner le point d’arrêt.

## Commandes pour le chef de projet

Depuis le dossier de travail, pour débloquer les deux commits locaux si le canal direct conserve Git en lecture seule :

```powershell
git add -- docs/conception/bibliotheque/bib-07-cours-service-interne.md
git commit -m "BIB-07a : consigner le visa du chef"
git add -- docs/sessions/2026-12-11-feat-bib-07-cours-interne-3.md
git commit -m "BIB-07a : consigner la session de visa"
```

Pour la publication après réalisation et recette, depuis ce même dossier :

```powershell
git push -u origin feat/bib-07-cours-interne
gh pr create --base main --head feat/bib-07-cours-interne --title "BIB-07a : supports de cours sur le stockage interne" --fill
```

## Prompt de reprise

```text
Reprends BIB-07a sur feat/bib-07-cours-interne, dans ..\travaux-planner\bib-07-cours-interne.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et la boîte Codex.
Lis docs/conception/bibliotheque/bib-07-cours-service-interne.md et cette fiche.
Le chef a visé les questions 1, 5, 6 et 7. Vérifie le commit du visa seul avant le code.
Commence par le contrat des deux dépôts et de l’ouverture, en tenant compte de S6 dans origin/main.
Poursuis selon le § 9, avec des régressions 400 et 409 et une recette MinIO pour N3.
Si une migration devient nécessaire, arrête le lot et signale-le. Le coordinateur tient suivi.md.
Le chef seul publie la branche et ouvre la PR. Respecte toute nouvelle priorité arrivée dans la boîte.
```
