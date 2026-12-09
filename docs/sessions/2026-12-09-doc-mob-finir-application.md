# Session du 2026-12-09 · MOB (finir l'application) · `doc/mob-finir-application`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session du chef |
| Chantier | MOB (bloc D du pilote, et ce qui le suit) |
| Dossier de travail | `..\travaux-planner\mob-finir-application` |
| Dernier commit | `8173cd76` (plan) ; fiche dans le commit suivant |

## Objectif de la session

Le chef a demandé (9 déc. au soir) : « écris le plan pour finir le mobile ». Ses quatre réponses :

1. Le test va de A/B/C à A/B, puis A ou B devient l'application ; Alexis et Whissy font chacun une version, C est celle du chef. Les utilisateurs décident.
2. L'étudiant et l'enseignant doivent être complets.
3. Une interface par rôle, avec une étude des écrans d'accueil.
4. Relire correctement le plan MOB-02 (#450). Si Alexis ne code pas, on le code.

Premier usage réel : l'application seule dans le fonctionnement de l'école pilote, avec les données d'Odoo, pour trouver les bugs.

## Plan

[docs/conception/application/mob-finir-application.md](../conception/application/mob-finir-application.md) : une feuille de route en neuf lots (0 à 7, plus 1b). Les 20 questions ont reçu leur réponse du chef le 9 déc. au soir (outil de questions) ; visa du plan attendu.

## Fait

- `8173cd76` : le plan. Il contient :
  - le **socle commun sur `main`** pour les trois versions (question 3) ;
  - le test A/B/C, étendu à deux tâches d'enseignant ;
  - l'étude des rôles ;
  - le pilote avec l'export d'Odoo et l'import ADM-03 ;
  - la relecture de #450 (§ 4.6).
- **Relecture de #450**, verdict « à corriger » :
  1. la règle de lecture de l'enseignant (état réel) contredit la question 25 d'EDT-09, décidée le 7 déc. ; de plus, `edtEnseignant.js` exporte une fonction du nom réservé `seancesDeLEnseignant` ;
  2. `expo-sqlite` et `useSQLCipher` ont été ajoutés sur `feat/mob-08-socle` sans visa (D5) ;
  3. le code et le tableau du § 5 divergent (`monEmploiDuTemps.js`, `DepartureRow.jsx`, `mobile/src/i18n.js`…), et la branche part de `7a2fece2` ;
  4. points mineurs : la route `/hors-ligne` est ignorée, et la double authentification n'est que **possible** pour un enseignant (`mfa.js:22`), pas obligatoire.
- **Alexis a codé** avant le visa (`feat/mob-02-code`, `feat/mob-02-appel`, `feat/mob-08-socle`, `feat/mob-08-ecrans`, `feat/mob-01-essai-telephone`). La proposition (question 17) : garder son code, corriger le plan, rebaser, et ne pas recoder.

- **Lot 0 lancé** (chef, 9 déc. vers 22 h) :
  - relecture de #450 et décisions du chef déposées pour Alexis dans `boites\alexis\entree\2026-12-09-2207-mob-02-relecture-et-lot-0.md`, hors du dépôt ; le chef la lui transmet ;
  - protocole commun étendu sur `feat/mob-ab-c`, `ebbd2185` (`docs/recette/comparaison-abc.md`) : même périmètre pour A, B et C, deux tours, tâches T4 (appel en ligne) et T5 (appel sans réseau, tour 2 seulement), avis de deux enseignants.

- **Avenant 3 au plan C**, visé par le chef le 9 déc. au soir (`feat/mob-ab-c`, `3a9b6873`, `1631e4b9`). Il donne à C le périmètre des trois versions et confirme que la logique vient du socle. Décisions du chef :
  - `main` passe en SDK 58 par une PR à part, avant le socle ;
  - l'application de l'enseignant vient après l'étudiant ;
  - C attend la fusion du socle enseignant ;
  - la validation des quatre demandes (20 h 55) tient.
- **Correction de ce plan** : le § 2 disait à tort les quatre demandes du 9 déc. non validées ; la réponse à la question 7 est corrigée en conséquence.

## Vérifié

- Faits du plan relus sur `origin/main` `cdbc7b3c` :
  - `regles.js:12` ;
  - les routes de `emploiDuTempsRoutes.js` et de `presenceRoutes.js:50-88` ;
  - `appel.js:109-110` ;
  - `mfa.js:22, 34` ;
  - `monEmploiDuTemps.js:15-17` ;
  - les lignes R2, R9, M11, M12 et N2 du registre 14.
- Les branches d'Alexis ont été comparées à `main` (`git diff --stat`).
- Aucun code ni test : document seul.

## Questions

Les 20 questions du § 3, **répondues par le chef le 9 déc. au soir**, presque toutes selon la proposition. Ce qui change :

- **1** : les lettres du plan C sont gardées, **A = Whissy, B = Alexis**, C = chef ; aucun avenant n'est à faire.
- **7** : « étudiant complet » comprend les **justificatifs d'absence** : l'étudiant en dépose un, l'école le vérifie et, s'il est accepté, l'absence est justifiée. C'est le lot 1b, qui avance VSC-03 ; son plan revient au chef.
- **16** : l'accueil façon Odoo est pour le **site**, pour qui gère plusieurs applications ou modules. Sur le téléphone, l'accueil conçu le 9 déc. après-midi est gardé, avec des ajustements ; l'étude des rôles se réduit (§ 4.4).
- **20** (nouvelle) : la **scolarité** vérifie les justificatifs.

**Plan validé par le chef le 9 déc. au soir**, avec l'**avenant 1** (§ 12) : pendant le pilote, les données, l'affichage et les notifications suivent Odoo **en continu**, jamais statiques. Les choix : moins d'une minute de délai, Odoo seul source (Planner en lecture pour ces données), et chaque changement est publié et notifié aussitôt. Ils remplacent la réponse à la question 10 ; les questions A1 à A6 vont au plan du lot 6.

## État laissé

- Pour `suivi.md`, que le coordinateur reporte :
  - plan « Finir l'application mobile », en attente du visa du chef ;
  - un identifiant à donner ;
  - MOB-02 (#450) : relu, à corriger.
- Chantier MOB : rien de fusionné dans cette session.

## Reste à faire, dans l'ordre

1. Plan validé (9 déc.) ; le coordinateur lui donne un identifiant et attribue les lots 1b et 6.
1 bis. Lot 0, reste : Alexis corrige #450 et écrit l'avenant de MOB-08 natif ; le chef vise. (Avenant au plan C : fait et visé.)
1 ter. PR à part : `main` en SDK 58, tirée du commit du § 14 du plan C, avant les PR du socle.
2. Lot 0 : Alexis corrige #450 selon le § 4.6 ; protocole étendu à T4 et T5.
3. Lots 1, 1b, 2, 5 et 6 en parallèle (§ 4.2) ; le coordinateur attribue 1b et 6.

## Pour le coordinateur (non transmis : aucune session de coordination ouverte le 9 déc. au soir)

Le plan est poussé, PR #469. Le message envoyé le 9 déc. a atteint une session qui n'était pas la coordination ; elle n'a rien fait. À reprendre :

1. Donner un identifiant au plan.
2. Inscrire dans `decisions.md` et dans `suivi.md` :
   - les réponses aux questions 1 à 20 (§ 3 du plan) ;
   - l'avenant 1 (§ 12).
3. Transmettre à Alexis la relecture de #450 (§ 4.6 : trois points à corriger, deux mineurs) ; c'est le lot 0.
4. Attribuer le lot 1b (justificatifs d'absence) et le lot 6 (synchronisation continue avec Odoo). Codex est absent.
5. Réserver la migration du lot 6 le moment venu (identifiant externe et origine des données d'Odoo), avec le visa du chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-finir-application" push -u origin doc/mob-finir-application
gh pr create --base main --head doc/mob-finir-application --title "MOB : plan pour finir l'application mobile" --fill
```

## Prompt de reprise

```text
Tu reprends le plan « Finir l'application mobile » du chantier MOB, sur la branche doc/mob-finir-application,
dans le dossier ..\travaux-planner\mob-finir-application.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-finir-application.md et cette fiche
(docs/sessions/2026-12-09-doc-mob-finir-application.md).
Fait : plan (lots 0 à 7 et 1b), 20 questions répondues par le chef le 9 déc. ; relecture de #450 au § 4.6, verdict « à corriger ».
Reste : visa du chef ; lot 0 (correction de #450 par Alexis, protocole T4 et T5 ; lettres gardées : A = Whissy,
B = Alexis, C = chef) ; puis lots 1, 1b, 2, 5 et 6.
Questions en attente : A1 à A6 (§ 12), pour le plan du lot 6.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ;
aucun co-auteur Claude ni mention d'IA dans les commits.
```
