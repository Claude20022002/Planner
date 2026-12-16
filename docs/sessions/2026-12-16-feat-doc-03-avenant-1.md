# Session du 2026-12-16 · DOC-03 avenant 1 · `feat/doc-03-avenant-1`

| | |
|---|---|
| Fait par | Codex |
| Chantier | DOC · avenant hors chantier sur consigne du chef |
| Dossier de travail | `..\travaux-planner\doc-03-avenant-1-code` |
| Dernier commit | `738b2d2c` (VSC-08, #522). Travail dans le dossier, commit par le coordinateur. |

## Objectif et plan

Lot A du catalogue des demandes, avec délivrance par PDF, guichet ou bulletin et migration 0121. Plan `docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md`, visé par le chef dans `b2dc347d`, dossier `..\doc-03-avenant-1`. Le droit visé `documents.demandes.delivrer` couvre la file entière pour la scolarité, y compris les comptes d'administration historiques repris par ADM-01.

## Premier passage, à 6 h 35

- Lecture de la mission, du plan visé et du code de #522. Le lot est suspendu au titre d’`AGENTS.md`, point 7. Seule cette fiche a été écrite dans la branche. Le coordinateur garde la main sur le commit local, selon sa consigne.
- `delivrerReleveAcademique` ouvre une transaction via `modifierContexte`. La délivrance DOC-03 tient déjà un verrou sur la demande. Un appel imbriqué mobilise une seconde connexion et valide le relevé indépendamment de la demande. Une série de délivrances concurrentes peut épuiser le pool, comme dans la régression du lot 1.
- Pour les demandes rattachées à un ancien modèle, `emettreDocument` exige `Users.role === "admin"`. Un compte qui porte uniquement le rôle `scolarite` a la valeur de compatibilité `personnel`. Changer la garde de la route laisse donc ce chemin en 403.

### Vérifié à 6 h 35

- Suite unitaire du serveur sur `738b2d2c` · 98 suites, 93 réussies, 5 arrêtées au chargement car `@aws-sdk/client-s3` est absent de la jonction `backend/node_modules`. Les 1 133 tests chargés ont réussi.
- Relance ciblée de `documentsDemandes.test.js` et `relevesAcademiquesRendu.test.js` · 2 suites, 51 tests réussis.
- `node scripts/verifier-neutre.mjs` · réussi, 7 exceptions existantes.
- ESLint · aucun fichier JavaScript modifié. Intégration · aucun test ajouté ni exécuté, MySQL à l’arrêt selon la consigne de mission.

### Questions traitées depuis

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | VSC-08 peut-il utiliser la transaction de la demande sur ce chemin ? | Faire accepter une transaction existante à `delivrerReleveAcademique`. Y verrouiller le contexte et garder la vérification `notes.releve.delivrer`. La route VSC-08 directe conserve sa transaction. | Visé par le chef, § 3 réponse 10 |
| 2 | Comment la scolarité délivre-t-elle une demande liée à un ancien modèle ? | Prévoir une entrée interne de délivrance réservée à la file et gardée par `documents.demandes.delivrer`. La délivrance directe de DOC-01 conserve sa garde historique. | Visé par le chef, § 3 réponse 11 |
| 3 | Peut-on inscrire les fichiers de câblage oubliés au § 5 ? | Confirmer `backend/models/definitions.js`, `backend/models/index.js` et `backend/services/documents/demandesVues.js` pour la résolution par école, les métadonnées et l’alerte de reprise. | Confirmé par le coordinateur, § 3 réponse 12 |

## Reprise après la consigne de 7 h 52

- Plan relu dans `..\doc-03-avenant-1`, complément `b912623a`, visa du chef `30329266`. Schéma 0121, réglage par l’administration et contrat `frais_regles` confirmés.
- Ébauche serveur dans 18 fichiers JavaScript du lot A. Elle couvre migration, modèles, catalogue et Autre, droits de la file, PDF privé, guichet et reprise, frais et frise, réemploi de la délivrance du relevé dans la transaction de la demande. Les lectures de délivrance utilisent `READ COMMITTED` pour observer un relevé validé pendant l’attente du verrou VSC-08. Ce choix reste à éprouver sur MySQL.
- Le second passage est suspendu au point 7 d’AGENTS.md. Le droit visé `documents.demandes.delivrer` échoue au contrôle de nommage dans `backend/tests/habilitations/matrice.test.js:19`, qui attend deux segments hors exceptions. Ce fichier ne figure pas au § 5 du lot A.

### Vérifications

- Base `738b2d2c` avec la jonction remise en état · 98 suites réussies sur 98, 1 279 tests réussis.
- Travail local · 98 suites réussies sur 99, 1 285 tests réussis sur 1 286. Sept nouveaux tests de catalogue et de décision des frais réussissent. Seul le contrôle de nommage de la matrice échoue.
- Syntaxe des 18 fichiers JavaScript, ESLint ciblé sur les fichiers backend éligibles, `git diff --check` et contrôle de neutralité réussis. Le contrôle de neutralité compte 7 exceptions historiques.
- Une suite MySQL écrite sur trois, `demandesCatalogue.test.js`, découverte par Jest. La première commande de collecte via npm a omis les options Jest au passage sous PowerShell et a lancé la suite. Je l’ai interrompue et ai refait la collecte en appelant Jest directement. Aucun résultat MySQL à retenir.

## Dernier passage, après la consigne de 8 h 13

- Le coordinateur a ajouté `backend/tests/habilitations/matrice.test.js` au lot A. Le nommage à trois segments est admis pour `documents.*`. Le test donne le droit d'écriture à la scolarité et en vérifie l'absence pour enseignant, étudiant et administrateur système.
- Les trois suites MySQL du lot couvrent le catalogue, le PDF privé, la délivrance au guichet, le bulletin VSC-08, la concurrence au-delà du pool, les droits historiques, la migration et le contrôle des frais par école. Les cas d'échec de frise vérifient l'annulation des écritures associées. Les deux résultats connus de FIN-01 sont simulés dans la suite unitaire de décision.
- Les trois documents du § 5 décrivent la garde ADM-01, les routes et les vues de l'API, ainsi que les données ajoutées à T-15.

### Vérifications finales

- Suite unitaire du serveur · 99 suites sur 99 et 1 287 tests sur 1 287.
- Intégration · 3 suites et 15 tests chargés par Jest. Exécution MySQL réservée au coordinateur.
- Syntaxe JavaScript · 21 fichiers vérifiés. ESLint ciblé · zéro erreur, un avertissement de longueur préexistant sur `backend/models/definitions.js` (614 lignes comptées par ESLint). `git diff --check` et contrôle de neutralité réussis (7 exceptions historiques).

### Question du rapport de 8 h 24

Lot A écrit dans le dossier de travail, en attente de validation MySQL, de relecture et de commit par le coordinateur. La base de branche est toujours `738b2d2c`.

1. Coordinateur · peux-tu prendre en charge `backend/tests/integration/baseNeuve.test.js` ou l'ajouter au périmètre du lot A ? L'assertion à la ligne 69 énumère exactement `ConfigurationEtablissement` et `SequelizeMeta` comme tables peuplées. Le § 6 visé exige six lignes de réglages désactivés dans `ReglagesCatalogueDemandesDocuments`. Proposition · ajouter cette table à la liste exacte et garder le test des six valeurs désactivées dans `demandesFrais.test.js`.

## Réglages par défaut, après la consigne de 8 h 59

- La migration 0121 crée la table des réglages vide. Sur base neuve ou peuplée, la lecture renvoie les six codes et donne la valeur `false` aux codes dont la ligne est absente. Le PUT conserve son upsert. La démo crée ou actualise les trois réglages actifs (bulletin, attestation de réussite et homologation). La descente reste refusée en présence d'un réglage actif.
- Le test de migration vérifie les six valeurs par défaut, une table vide après les lectures, la conservation d'une demande historique et deux relances de 0121, avec une table vide puis avec un réglage actif. Le test par école vérifie que la démo écrit exactement trois lignes. La consigne répond à la question de 8 h 24 et maintient l'assertion de `baseNeuve.test.js`.
- Écart au § 6 du plan visé dans `30329266` · la migration n'écrit aucune ligne de réglage, même lors d'une relance. Le coordinateur mettra le § 6 en accord avec la consigne de 8 h 59 et précisera au § 12 que les six valeurs sont exposées par l'API, avec une ligne facultative par code. Le schéma 0121 et le contrat de l'API restent ceux du visa.

### Vérifications après la correction

- Suite unitaire du serveur · 99 suites sur 99 et 1 287 tests sur 1 287.
- Intégration · 25 tests chargés dans les quatre suites ciblées, dont `baseNeuve.test.js`. Les 25 sont à exécuter sur MySQL par le coordinateur.
- Syntaxe et ESLint des quatre fichiers JavaScript touchés, `git diff --check` et contrôle de neutralité réussis. Le contrôle de neutralité compte 7 exceptions existantes.

## Relecture du lot A et découpage de la délivrance

- La consigne de relecture demande de ramener `demandes.js` sous 300 lignes. La préparation de la délivrance passe dans `delivranceDemande.js` (46 lignes). `demandes.js` passe de 303 à 267 lignes. Le point d’entrée conserve le contrôle d’accès, le verrou et la transaction qui écrit la demande et sa frise. Le fichier voisin reçoit cette même transaction pour préparer la délivrance ou le blocage pour frais.
- Le coordinateur a aligné les § 6 et 12 du plan sur les réglages par défaut dans `eac6aaf0`, sur `doc/doc-03-avenant-1`. La consigne de relecture autorise le fichier voisin en complément de la liste du § 5.

- Suite unitaire du serveur · 99 suites sur 99 et 1 287 tests sur 1 287. ESLint et syntaxe · deux fichiers vérifiés, zéro erreur et zéro avertissement ESLint. `git diff --check` et contrôle de neutralité réussis (7 exceptions historiques). La vérification MySQL revient au coordinateur.

### État laissé

Lot A remis pour exécution MySQL, relecture et commit par le coordinateur. La mise à jour du module DOC et le report d'état dans `suivi.md` lui reviennent aussi.

### Publication par le chef

Après clôture du lot, relecture, vérification MySQL et commit par le coordinateur, depuis ce dossier de travail :

```powershell
git push -u origin feat/doc-03-avenant-1
```

Le chef ouvre ensuite la PR vers `main` sur GitHub.

## Prompt de reprise

```text
Reprends DOC-03 avenant 1, lot A, dans ..\travaux-planner\doc-03-avenant-1-code
sur feat/doc-03-avenant-1, base 738b2d2c (#522). Lis AGENTS.md, la boîte Codex,
cette fiche, puis les § 3, 5, 6, 8 et 12 du plan visé (30329266).
Le lot et les trois documents sont écrits. La consigne de 8 h 59 fixe le défaut à
false en l'absence de ligne. La migration 0121 crée la table des réglages vide.
Le plan est aligné dans eac6aaf0. demandes.js compte 267 lignes et délègue la
préparation de la délivrance à delivranceDemande.js dans la même transaction.
Le coordinateur exécute les suites MySQL baseNeuve.test.js,
demandesCatalogue.test.js, demandesDelivrance.test.js, demandesFrais.test.js
et les régressions DOC/VSC-08. Vérifie la descente et la relance de 0121, les
trois réglages de la démo et les délivrances simultanées. Le coordinateur relit
et commite. Le chef publie la branche et ouvre la PR.
Rapport dans boites/codex/sortie.
```
