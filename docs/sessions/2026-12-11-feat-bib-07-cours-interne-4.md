# Session du 2026-12-11 · BIB-07a · `feat/bib-07-cours-interne`

| | |
|---|---|
| Fait par | Session Claude (Claude Opus 5.5) |
| Chantier | BIB, lot B5 autorisé hors chantier |
| Dossier de travail | `..\travaux-planner\bib-07-cours-interne` |
| Dernier commit | voir `git log` : l'étape 3, puis cette fiche |

## Objectif de la session

Coder BIB-07a selon le § 9 du plan visé, étapes 1 à 3. Étape 1 : le contrat des deux dépôts et de l'ouverture. Étape 2 : le choix du stockage et le chemin natif, avec les régressions 400 et 409. Puis l'avenant de la question 7 (reprise du téléchargement sur le site), et l'étape 3 (recette d'une installation neuve sans StudyLib). Consigne du coordinateur du 11 déc. : la session est une session Claude, son rapport est cette fiche, et le coordinateur est prévenu à chaque fin d'étape.

## Plan

[docs/conception/bibliotheque/bib-07-cours-service-interne.md](../conception/bibliotheque/bib-07-cours-service-interne.md), visé par le chef le 11 déc. (questions 1, 5, 6 et 7 comme proposé). Aucune migration.

## Fait

- `9d1c682d` : fusion d'`origin/main` dans la branche, pour partir du correctif S6 (`d6a3aaa6`, 400 pour les types refusés).
- `a0fa63b1`, **étape 1** : contrat [docs/api/espace-cours.md](../api/espace-cours.md) et `espaceCoursContrat.test.js`, joué en chemin historique. Écart constaté et écrit dans le contrat : un POST anonyme reçoit 403, parce que la protection CSRF passe avant l'authentification, comme dans toute l'API. Le coordinateur l'a accepté.
- `00f6ccd1`, **étape 2**, chemin natif :
  - `services/cours/documentsCours.js` (créé) : réglage `SUPPORTS_COURS_STOCKAGE` (`studylib` par défaut, `bibliotheque`, toute autre valeur → 503). Il porte aussi le dépôt en transaction, avec la section « Général » créée sous verrou du groupe, et le lien signé après contrôle du document : cours de la classe pour la portée `classe`, statut `publie` pour la portée `ecole`. Enfin la recherche, l'épinglage, la publication et le retrait, qui verrouillent la ligne du document.
  - `services/cours/depotSupport.js` (créé) : contrôles avant lecture (droit, puis 411, 413 et forme multipart), lecture bornée par `lireDepot` en chemin natif seulement, et décodage par le lecteur multipart de Node (un seul `file`, au plus un `title`).
  - `services/bibliotheque/documents.js` : `enregistrerDocument` accepte `ensuite(document, transaction)`. Si l'écriture SQL échoue, le fichier est effacé, et une clé qu'on n'a pas pu effacer est consignée. `supprimerDocument` répond 409 tant qu'un support référence le document (question 6).
  - `services/cours/supports.js` et `routes/espaceCoursRoutes.js` : aiguillage par le réglage. Les routes et les réponses sont inchangées (question 1).
  - Documentation : `backend/.env.example`, `docker-compose.yml` (passage de la variable, défaut `studylib`), `README.md` et `DEPLOIEMENT.md`. Le registre des traitements a une ligne de plus dans T-09 (règle C-5) : lieu des fichiers en chemin natif, sans donnée nouvelle, l'ouverture ne note aucun téléchargement. La fiche du module BIB est à jour.
  - Tests : contrat rejoué en chemin natif, `espaceCoursNatif.test.js` (13 tests), `espaceCoursNatifDeuxEcoles.test.js` (3 tests). Un test du chemin historique a été ajouté à `espaceCours.test.js` : avec le réglage par défaut, un support d'une section masquée garde sa référence et se lit par StudyLib. `setupEnv.js` pose le réglage vide par défaut.
- `c24d4e76` : première version de cette fiche (étapes 1 et 2).
- Question 7 :
  - `7b917de2` : avenant § 9 bis du plan, commité seul, en suivant la réponse du chef (le site redemande `/ouvrir` après un échec, puis relance avec le lien neuf ; le lien reste à 5 minutes) ;
  - `03a2eab6` : visa du coordinateur et ses quatre précisions ;
  - `c84c834a` : `OPTIONS` ajouté à la seule règle de lecture de l'hôte des fichiers, dans `deploy/Caddyfile` et `deploy/vps/Caddyfile.vps`. Aucune autre méthode n'est ouverte, et les deux fichiers sont validés par `caddy validate`. Le chef l'applique au serveur au déploiement ;
  - `ff08521a` : sur le site, `services/telechargementSupport.js` (créé) et `hooks/useEspaceCours.js`. Le site lit le document par `fetch` ; après une coupure ou un 403, il demande un lien neuf et reprend par plages, trois liens neufs au plus. Le fichier n'est enregistré que complet, sous le nom de `Content-Disposition` ou, à défaut, sous le titre du support et son extension. L'adresse du `Blob` est libérée 30 s après l'enregistrement. Repli sur l'ancien comportement si le premier essai échoue avant le premier octet. Deux messages ajoutés en français et en anglais.
- Étape 3 (commit après cette liste) :
  - `espaceCoursRecetteMinio.test.js`, sautée sans `RECETTE_MINIO_URL` (la CI n'a pas de MinIO) : installation neuve sans support, Bibliothèque de l'école fermée, chemin natif, MinIO réel derrière un proxy de connexion lente qui coupe le premier transfert, et un StudyLib qui note tout appel ;
  - `espaceCoursHistorique.test.js` : le cas « année archivée ».

## Vérifié

- Base de test à moi, en mémoire : conteneur `bib07_test_mysql`, port 3397 (`DB_PORT=3397`). MinIO de recette : conteneur `bib07_recette_minio`, port 9397. Les deux sont retirés en fin de session, ainsi que la jonction `frontend/node_modules`, posée pour ESLint et les tests du site vers `plan_B_projet_PACTE\frontend\node_modules`.
- Suite unitaire du serveur : 1 188 tests sur 1 188.
- Intégration ciblée, après l'étape 2 : 12 suites, 114 tests, tous verts. Ce sont `espaceCours` (15), `espaceCoursContrat` (10, les deux chemins), `espaceCoursNatif` (13), `espaceCoursNatifDeuxEcoles` (3), `ouvertureCours`, `bibliothequeApi`, `bibliothequeApiDeuxEcoles`, `bibliothequeEteinte`, `bibliothequeDeuxEcoles`, `poidsSupports`, `lecturesSupports` et `lecturesSupportsDeuxEcoles`.
- Intégration ciblée, en fin de session, recette MinIO comprise : 14 suites, **117 tests**, tous verts (les mêmes, plus `espaceCoursHistorique` et `espaceCoursRecetteMinio`).
- Les régressions mordent. Sans S6, le type inconnu `text/plain` reçoit 415 au lieu de 400. Sans le garde, le retrait d'un document épinglé reçoit 204 au lieu de 409. Code restauré ensuite.
- Le réglage inconnu (`minio`) répond 503 au dépôt et à l'ouverture d'un document, sans rien écrire ni signer (test).
- En chemin natif, StudyLib n'est jamais appelé : un piège compte ses appels dans les trois fichiers natifs, et le compte reste à zéro.
- Mémoire : décoder un formulaire de 20 Mo ajoute environ 67 Mo au pic du processus (environ 3,3 fois le corps), en 99 ms. Les dépôts restent limités à 30 par heure et par compte.
- Recette N3 sur MinIO réel (script hors dépôt, fichier de 3 Mo) :
  - la plage `0-0` répond 206, avec la taille totale et la pièce jointe ;
  - coupure après 1 000 000 octets ;
  - au bout de 310 s, l'ancien lien répond **403 AccessDenied** ;
  - un lien neuf avec `Range: bytes=1000000-` répond 206 ;
  - le fichier reconstitué a la bonne taille et la bonne empreinte SHA-256.
- `node scripts/verifier-neutre.mjs` et `git diff --check` réussis. ESLint propre sur les fichiers touchés.
- Étape 3, recette sur MinIO réel (`espaceCoursRecetteMinio.test.js`, 2 tests sur 2) :
  - l'enseignant dépose comme le site, puis l'étudiant lit comme l'application (Bearer, liste des cours, écran de la classe avec le poids, lien) ;
  - l'écran, hors fichier, pèse **675 octets** ;
  - le fichier de 307 812 octets, coupé vers 100 000 octets puis repris avec un lien neuf et une plage, arrive en **7,7 s sous 400 kbit/s et 400 ms**, avec une empreinte conforme ;
  - l'enseignant télécharge le fichier complet, pour l'imprimer ou le projeter (cas A et C) ;
  - **StudyLib n'a reçu aucun appel**.
- Année archivée, chemin historique avec le réglage par défaut : le support garde son UUID et son lien est demandé à StudyLib (1 test).
- Site, `npm run test:unit` : 316 tests, 315 verts. Les 6 nouveaux tests du téléchargement passent. Le seul échec, `pages/avis-stage/ecransArabe.test.js` (« l'arabe est entré dans le sélecteur »), échoue aussi sans mes changements : il existait avant cette session et vient de `main`. ESLint propre sur les fichiers du site touchés.
- Navigateur réel : le service du site dans Chromium 147, avec une page et un stockage sur deux origines différentes (CORS réel vers MinIO), et une coupure à 40 000 octets. Résultat : nom lu dans `Content-Disposition` (MinIO l'expose), deux liens demandés, plage `bytes=40000-`, fichier identique à l'empreinte près, **aucune requête OPTIONS** (Chromium 147 n'en envoie pas pour une plage simple). L'ajout d'OPTIONS dans Caddy sert les navigateurs qui en envoient une.
- N1 : le premier chargement du site grossit de 384 octets (102 octets compressés), pour les deux messages. La page de la classe, chargée à part, passe de 38 500 à 40 921 octets.
- Pas fait : un parcours de bout en bout dans l'interface (site construit dans un navigateur, application Expo sur un téléphone). La recette joue les mêmes requêtes que ces clients, et le service du site tourne dans un vrai Chromium. Le parcours sur téléphone reste à faire par le chef ou par une personne de l'équipe.
- **Mémoire de plusieurs dépôts simultanés** (demande du coordinateur) :
  - En chemin natif, chaque envoi en cours garde son corps en mémoire, 21 Mo au plus, pendant toute la durée du transfert. À la fin, le décodage ajoute environ 67 Mo pendant environ 0,1 s : pic d'environ 88 Mo pour un dépôt de 20 Mo.
  - La limite actuelle compte 30 dépôts par heure et par compte, mais elle ne borne pas les envois **simultanés**. Dix enseignants qui envoient 20 Mo en même temps gardent environ 210 Mo, plus les pics de décodage s'ils se croisent. Un seul compte peut ouvrir ses 30 envois d'un coup, soit environ 630 Mo gardés, puis 67 Mo par décodage.
  - En chemin historique, le corps passait en flux et n'était pas gardé.
  - Si ce chiffre gêne pour le serveur visé, c'est une question pour le chef. Une proposition : borner à 2 ou 3 les dépôts natifs en cours pour tout le serveur, avec une réponse 429 au-delà.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 7 | Reprise du navigateur après expiration du lien | Le chef, le 11 déc. : le site redemande `/ouvrir` après un échec, puis relance avec le lien neuf ; le lien reste à 5 minutes. Avenant § 9 bis visé par le coordinateur ; OPTIONS dans Caddy accepté par le chef. Codé (`ff08521a`, `c84c834a`) et vérifié dans Chromium. | Levée |
| 8 | Faut-il borner les dépôts natifs simultanés (mémoire, voir « Vérifié ») ? | Proposition : 2 ou 3 dépôts natifs en cours pour tout le serveur, 429 au-delà, avant d'activer le chemin natif sur un petit serveur. | À trancher par le chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : BIB-07a → étapes 1 à 3 faites sur la branche, avec la reprise du téléchargement sur le site. Restent la PR, la décision du chef sur l'activation (`SUPPORTS_COURS_STOCKAGE=bibliotheque`) et la question 8.
- Chantier BIB : BIB-07b reste à instruire avec BIB-08.

## Reste à faire, dans l'ordre

1. Le chef pousse la branche et ouvre la PR (commandes ci-dessous). La CI joue les suites ; la recette sur MinIO y est sautée.
2. Le chef tranche la question 8 (borne des dépôts simultanés), puis décide d'activer ou non le chemin natif sur une installation sans support StudyLib (plan § 6). Au déploiement, il applique l'ajout d'OPTIONS dans Caddy.
3. Parcours sur téléphone de l'application Expo, par une personne de l'équipe, sur une installation où le chemin natif est actif.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\bib-07-cours-interne" push -u origin feat/bib-07-cours-interne
gh pr create --base main --head feat/bib-07-cours-interne --title "BIB-07a : supports de cours sur le stockage interne" --fill
```

## Prompt de reprise

```text
Tu reprends BIB-07a (supports de cours sur le service interne de la Bibliothèque) du chantier BIB,
sur la branche feat/bib-07-cours-interne, dans le dossier ..\travaux-planner\bib-07-cours-interne.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/bibliotheque/bib-07-cours-service-interne.md, le contrat docs/api/espace-cours.md
et cette fiche (docs/sessions/2026-12-11-feat-bib-07-cours-interne-4.md).
Fait : étapes 1 à 3 du § 9 (contrat, chemin natif, régressions 400 et 409, deux écoles, recette sur MinIO réel)
et l'avenant § 9 bis (reprise du téléchargement sur le site, OPTIONS dans Caddy).
Reste : PR par le chef, question 8 (borne des dépôts natifs simultanés), activation par le chef,
parcours de l'application sur téléphone.
Tu es une session Claude : préviens le coordinateur par message direct à chaque fin d'étape.
Règles : pas de code hors du plan validé ; aucune migration (si le code en demande une, arrête-toi et dis-le) ;
questions avant toute supposition ; fiche de session à jour en fin de session, suivi.md non modifié ;
jamais de git push ; aucune mention de Claude ou d'IA dans les commits.
```
