# MOB-23 · lot 3 : stages encadrés par l'enseignant — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · plan parent [mob-23-applications-enseignant.md](mob-23-applications-enseignant.md), § 4.4 |
| Mission | `docs/plan/missions/mob-23-l3-stages-encadres.md` (branche `doc/coordination-cursor-2026-12-24`) · feuille de route `mob-cap-finir-application.md`, lot L3 |
| Branche | `feat/mob-23-l3-stages-encadres`, depuis `origin/main` à `a613c75af` |
| Rédigé par | session Claude « L3 stages encadrés » (Cursor), le 2026-12-26 |
| Migration | aucune. Aucun changement du serveur |
| **Validé** | **oui, par la coordination de Cursor le 26 déc. 2026** (plan `e7bb77a6`), questions 1 à 9 comme proposé, avec cinq conditions : (1) après l'envoi, le reçu dit « Message envoyé à l'étudiant », jamais « Rapport commenté » ; (2) question 2 : les e-mails se comparent sans tenir compte de la casse ni des espaces, et une convention que ni `role_vue`, ni l'e-mail, ni l'identifiant ne tranche n'est pas montrée ; (3) question 5 : l'effacement des copies ne porte que sur cette convention, prouvé par un test ; (4) le test du jeton du tuteur cherche sa valeur dans la sortie de `api.js`, dans l'écran rendu et dans toute écriture du stockage local ; (5) question 9 : les données de recette sont notées dans la fiche de session à leur création, avec la façon de les retirer. La lecture du fil par l'étudiant sur son téléphone et la notification remontent au chef comme lot à part |

## 1. Objet et critère de « terminé »

Sur le téléphone, l'enseignant référent retrouve les stages qu'il encadre, lit leur avancement et écrit à l'étudiant au sujet d'une remise.

**Terminé quand :**

1. La tuile « Stages encadrés » (groupe Mon travail) liste les seules conventions dont le compte est le référent. Un enseignant qui n'est référent d'aucun stage lit « Aucun stage encadré. », même s'il est responsable d'une filière.
2. La fiche montre l'étudiant, l'entreprise, les dates, les trois jalons, la présence et les deux remises (rapport, présentation) avec leur échéance et leur état.
3. Un rapport ou une présentation se lit par l'aperçu commun, avec son poids affiché avant le téléchargement, jamais par `Linking.openURL`.
4. Un commentaire part avec le même effet que sur le site (question 1). Une réponse perdue ne crée pas de doublon.
5. Une convention réaffectée à un autre référent n'est plus lisible dès la requête suivante.
6. Textes en français et en anglais, tests du § 7 verts, sept suites de règles d'interface vertes, recette sur l'émulateur sous le verrou.

## 2. Ce qui existe

### 2.1 Serveur (`/api/conventions-stage`, contrat [mon-stage.md](../../api/mon-stage.md))

| Route | Ce que lit le référent | Fichier |
|---|---|---|
| `GET /` | ses conventions **et** celles des filières dont il est responsable, mêlées | `services/stages/conventions.js`, `conventionsVisibles` |
| `GET /:id` | huit champs hors de ses filières (`role_vue: "referent"`) ; la convention entière dans ses filières | même fichier, `presenterReferent` et `presenter` |
| `GET /:id/suivi` | présences, jalons, taux, et le **lien du tuteur avec son jeton** | `services/stages/suivi.js`, `suiviDe` |
| `GET /:id/mon-stage` | remises, échéances, clôture, `capacites` | `services/stages/remises.js`, `lireMonStage` |
| `GET /:id/remises/:type/fichier` | le fichier, par plages (`Range`, `If-Range`, `ETag`) | même fichier, `lireOctetsRemise` |
| `GET` et `POST /:id/messages` | le fil avec l'étudiant ; `{ texte, cle_client }`, 1 à 2 000 caractères | `services/stages/echanges.js` |

Trois constats changent la mission :

- **Aucune route ne commente une remise.** Le seul écrit de texte lié aux remises est un message du fil, un par convention, sans lien avec le rapport ou la présentation. Le site fait de même (`EchangesStage.jsx`, onglet Échanges). Voir la question 1.
- **La liste ne dit pas toujours qui est référent.** Dans une filière dont l'enseignant est responsable, `role_vue` manque ; il reste `referent: { nom, email }`. Voir la question 2.
- **L'étudiant n'a pas ce fil sur le téléphone** : aucun appel à `/messages` ni à `/mon-stage` dans `mobile/src`. Il lit le message sur le site. L'envoi ne crée aucune notification (`ajouterMessage` n'écrit que le message et le journal). Voir la question 1.

### 2.2 Site

`Conventions.jsx` ouvre `MonStage.jsx` : Déclaration, Suivi, Dépôts, Échanges. Hors de ses filières, le référent n'a que cette fiche, et son onglet Suivi (`SuiviResumeStage.jsx`) montre le taux et les jalons, sans le détail des demi-journées ni les motifs.

### 2.3 Application

- Réutilisés sans les modifier : `stage/SuiviStage.jsx` et `stage/suivi.js` (taux, jalons, demi-journées), `stage/convention.js` (`textePeriode`), `api/donnees.js` (`chargerConventions`, `chargerSuiviStage`), `questions/api.js` (`nouvelleReference`, un UUID accepté par `cle_client`), `questions/logique.js` (`reseauCoupe`), `ui/EtatLecture.jsx`, `formulaire/ChampTexte.jsx`, `formulaire/BoutonEnvoi.jsx`, `documents/fichiers.js`, `apercu/dossier.js`.
- Modèle d'aperçu, lu dans `..\travaux-planner\mob-16-5-devoirs-projets` (`64d0500c2`) : `enseignant/projets/fichiers.js`, source `projet-rendu` (session, plages, dossier isolé, morceau effacé à la fin). `main` porte le lot 5a (#691), pas encore cette partie.

## 3. Données d'étudiant et refus du serveur

### 3.1 Ce qui s'affiche

| Donnée | Affichée | Source |
|---|---|---|
| Prénom et nom, filière | oui | liste |
| Entreprise, dates, statut de la convention | oui | liste |
| Jalons : prévu, fait, en retard | oui | suivi |
| Taux de présence et demi-journées (présent, absent, justifié) | oui | suivi |
| **Motif d'une absence justifiée** (peut toucher à la santé) | **non** (question 4) | suivi |
| Remises : échéance, état, date, nom et poids du fichier | oui | mon-stage |
| Contenu du rapport ou de la présentation | à la demande, dans l'aperçu | fichier |
| Messages du fil | oui | messages |
| Missions, tuteur (nom, e-mail, téléphone), motif de refus | non | reçus dans ses filières, écartés |
| **Jeton du lien du tuteur** | **jamais** : il ouvre la page publique de saisie des présences | reçu par `/suivi`, écarté |

`enseignant/stages/api.js` recopie les seuls champs affichés. Le reste n'entre ni dans l'état d'un écran ni dans un cache. Aucune donnée nouvelle n'est créée : le référent reçoit déjà tout ceci du serveur. Rien n'est gardé pour le hors ligne, sauf un fichier ouvert (question 5).

### 3.2 Ce que le serveur refuse à un enseignant non référent

| Demande | Ni référent ni responsable | Responsable de la filière, non référent |
|---|---|---|
| `GET /` | la convention est absente (liste vide s'il n'a rien) | la convention est présente : **l'application la retire** |
| `GET /:id`, `GET /:id/suivi` | 404 | 200 |
| `GET /:id/mon-stage`, le fichier, les messages (lire, écrire) | 404 | 404 |

Le refus est un 404, qui n'avoue pas que la convention existe. Tests du serveur déjà en place : `monStage.test.js` (« hors portée… 404 », « un référent réaffecté perd l'accès dès la requête suivante ») et `suiviStage.test.js` (« un enseignant qui n'est ni référent ni responsable… »). Le premier couvre `mon-stage` et le fichier ; pour le fil, le 404 se lit dans le code (`avecMonStage`), sans test dédié.

Autres refus à traduire : 409 `CONVENTION_NON_SIGNEE` (pas de remises ni de fil avant la signature), 409 `ECHANGES_CLOS` (30 jours après la dernière échéance), 400 (texte vide ou trop long).

## 4. Solution

```mermaid
sequenceDiagram
    actor R as Référent
    participant A as Application
    participant S as API stages
    R->>A: Ouvre Stages encadrés
    A->>S: GET /conventions-stage
    A->>A: Garde celles dont il est le référent
    R->>A: Ouvre une fiche
    A->>S: GET /:id/mon-stage (404 : la fiche se ferme)
    A->>S: GET /:id/suivi, si signée
    R->>A: Lire le rapport
    A->>S: GET /:id/remises/rapport/fichier, par plages, dans l'aperçu
    R->>A: Écrire à l'étudiant
    A->>S: POST /:id/messages, même cle_client à chaque essai
```

- **Liste** (`/stages-encadres`) : une ligne par stage, avec l'étudiant, l'entreprise, la période et le statut. États : chargement, vide, hors ligne, échec avec Réessayer.
- **Fiche** (`/stages-encadres/[id]`) : `mon-stage` est lu en premier. Son 404 affiche « Ce stage ne vous est pas confié. » et rien d'autre, même si la liste était ancienne. Viennent ensuite le résumé, les remises, puis `SuiviStage`. Les trois jalons sont toujours montrés : l'API ne rend que ceux déjà créés, les autres sont complétés « sans date ».
- **Échanges** (`/stages-encadres/echanges`) : le serveur trie du plus ancien au plus récent. L'écran lit la première page pour connaître le total, puis la dernière, et propose « Messages précédents ». Le champ disparaît quand le fil rend `lecture_seule: true` : pour un stage signé, le serveur le calcule d'après la même clôture que `capacites.ecrire_message`, et l'écran évite une requête.
- **Envoi** : hors connexion, rien ne part. Après une réponse perdue, le texte reste et la même `cle_client` repart ; le serveur rend alors le même message.
- **Fichier** : bouton présent si `capacites.telecharger` et `remise.fichier`. L'identité locale porte la version de la remise : un rapport remplacé n'ouvre pas l'ancien. Le PDF se lit dans l'application ; le PPTX passe par « Ouvrir avec… », comme les autres PPTX.

### Avenant du 28 déc. : une vraie conversation, et « Déposé » après un dépôt

Demande du chef après son essai sur iPhone, le 28 décembre, rapportée par la session des recettes : « Pour le stage, il faut faire en sorte que les échange paraissent vraiment comme des messages messenger et une fois un rapport ou présentation déposer (avec une deadline prévue par l'établissement pour les dépôts de rapports de stage et présentation) la bulle à rendre devient remis ou déposer. » Visé par la coordination de Cursor le même jour : téléphone seul, sans changement du serveur.

**La conversation** (`FilStage.jsx`, `BulleMessage.jsx`, `fil.js`, `EcrireMessage.jsx`)

- Le référent d'un côté, dans la couleur d'action ; l'étudiant en face, sur la couleur des cartes. Une bulle prend 82 % de la largeur au plus. Les côtés sont le début et la fin de la ligne : l'écran se retourne en arabe.
- Un séparateur par jour. Les messages du même auteur envoyés à cinq minutes d'écart au plus forment un groupe ; l'heure s'écrit en petit sous le dernier.
- Le lecteur d'écran lit d'un seul tenant l'auteur, la date avec l'heure, et le texte, pour chaque message.
- Le dernier message est visible à l'ouverture, quand le clavier s'ouvre et après un envoi. Qui a remonté le fil n'est pas ramené en bas, sauf s'il envoie. « Messages précédents » ajoute au-dessus sans déplacer ceux qu'on lit.
- Le champ et un bouton rond « Envoyer à l'étudiant » restent en bas, au-dessus du clavier. Le champ grandit avec le texte, puis défile. Le compteur ne paraît que dans les 200 derniers caractères.
- Les conditions du visa ne changent pas : « Message envoyé à l'étudiant. », texte gardé et même clé après une réponse perdue.

**Les remises** (`RemisesStage.jsx`)

| Remise | Pastille | Dates écrites |
|---|---|---|
| attendue | « À rendre », ou « En retard » après l'échéance | « À rendre pour le … » |
| déposée en ligne | « Déposé », ou « Déposé en retard » | « Déposé le … » |
| remise sur papier | « Remis », ou « Remis en retard » | « Remis sur papier le … » |

Ces mots s'accordent : « Déposé » et « Remis » pour un rapport, « Déposée » et « Remise » pour une présentation.

**Limite connue.** Le serveur dit le rôle de l'auteur, pas son nom. Si le référent a changé, les messages de l'ancien sont du même côté que ceux du nouveau ; le lecteur d'écran dit « Référent de l'école » pour les deux.

**Hors de ce lot**, questions au chef : la date limite fixée par l'établissement, le dépôt et les échanges depuis le téléphone de l'étudiant.

Tests : `stages-encadres-conversation.test.js` (côté de chaque auteur, regroupement, jours, bas de page, lecture d'écran, pastille avant et après dépôt, papier et en ligne, retard).

## 5. Fichiers

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/enseignant/stages/api.js` | créé | appels, champs recopiés, filtre du référent, clés de refus | 130 |
| `mobile/src/enseignant/stages/fichiers.js` | créé | source `stage-remise` de l'aperçu, morceau effacé à la fin | 70 |
| `mobile/src/enseignant/stages/RemisesStage.jsx` | créé | les deux remises : échéance, état, reçu, Lire, Commenter | 110 |
| `mobile/src/enseignant/stages/FilStage.jsx` | créé | messages, pages, champ et envoi | 160 |
| `mobile/src/enseignant/stages/textes.js` | créé | français et anglais | 110 |
| `mobile/src/app/stages-encadres/index.jsx`, `[id].jsx`, `echanges.jsx` | créés | les trois écrans | 80, 130, 60 |
| `mobile/src/app/apercu.jsx` | modifié, **après L4** | source `stage-remise` : **4 lignes** (un import, une copie gardée, deux pour le téléchargement) ; elle réutilise `id` et `rang` (`rapport-3` : type et version), sans paramètre nouveau | +4 |
| `mobile/src/i18n.js` | modifié, **après L4** | import, fusion et libellé de la tuile, dans les deux langues | +5 |
| `mobile/src/navigation/rubriquesEnseignant.js`, `textes.js`, `logosModules.js` | modifiés, **après L4** | tuile `stages`, nom court « Stages », logo `stages.svg` | +1 à +2 chacun |
| `mobile/__tests__/rubriques-enseignant.test.js` | modifié, **après L4** | `stages` entre dans la liste et sort des tuiles absentes | 2 |
| `mobile/__tests__/stages-encadres.test.js`, `stages-encadres-fil.test.js`, `stages-encadres-apercu.test.js` | créés | § 7 | 200 au plus chacun |
| `docs/plan/modules/MOB-application.md` | modifié | sa ligne | +1 |

Ordre : après le visa, `enseignant/stages/`, les écrans et leurs tests. Puis `main` est fusionnée une fois L4 passée, et les fichiers partagés sont branchés dans un commit à part. L1 (`feat/mob-23-l2-mon-service`, non fusionnée) touche aussi le groupe Mon travail : toutes les lignes sont gardées. Le lot ne se livre pas avant la fusion de L4.

## 6. Questions

| N° | Question | Proposition | Bloque |
|---|---|---|---|
| **1** | La mission dit « commenter une remise », et le serveur n'a pas de route pour cela. Que fait « Commenter » ? | **Écrire dans le fil de la convention**, comme sur le site. Le bouton « Commenter » d'une remise ouvre Échanges avec « Rapport : » ou « Présentation : » déjà écrit dans le champ, modifiable. L'écran dit : « L'étudiant lit ce message sur le site, dans Mon stage. » Un commentaire rattaché à une remise demanderait une route et une migration : je m'arrêterais, et le choix irait au chef. Le fil côté étudiant sur le téléphone (STA-05, lot C) serait un lot à part. | tout l'envoi |
| **2** | Comment ne garder que ses stages quand il est aussi responsable de la filière ? | Garder la ligne si `role_vue` vaut `referent`, ou si `referent.email` est l'e-mail du compte connecté (unique en base). Si le référent n'a pas d'e-mail, lire `/suivi` et comparer `convention.referent.id`. La fiche est protégée de toute façon par le 404 de `mon-stage`. Un champ `role_vue` partout serait plus simple, mais touche le serveur : à noter pour plus tard. | la liste |
| **3** | Quelles conventions lister ? Un référent peut être posé avant la signature. | Toutes celles dont il est le référent, comme le site, les signées d'abord. Non signée : la fiche montre le résumé et « Le suivi s'ouvre à la signature. » | la liste |
| **4** | Montre-t-on le motif d'une absence justifiée ? | Non. L'état « Justifié » suffit, et le site ne montre pas ce motif au référent hors de ses filières. `SuiviStage` reçoit les demi-journées sans le motif. | la fiche |
| **5** | Combien de temps un rapport ouvert reste-t-il sur le téléphone ? | Comme les copies et livrables de L4 : dossier isolé par école et par compte, effacé à la déconnexion, morceau effacé à la fin du transfert. En plus, si `mon-stage` répond 404 ou `contenus_conserves: false`, les copies de cette convention sont effacées à l'ouverture de la fiche. | l'aperçu |
| **6** | Ajoute-t-on la source `stage-remise` à `app/apercu.jsx` ? | Oui, 4 lignes, après la fusion de L4 (§ 5). | l'aperçu |
| **7** | Le référent peut aussi fixer une échéance, attester un papier, valider un jalon et déclarer une présence. Dans ce lot ? | Non : lecture et commentaire seulement, comme la fiche de mission. Ces quatre actions restent sur le site. | rien |
| **8** | Le serveur écrit une ligne `stage_remise_telechargee` par requête, et le moteur demande des plages de 1 Mio : un fichier de 20 Mio en écrit 20 au moins. On l'accepte ? | Oui pour ce lot. `lireOctetsRendu` (projets, L4) journalise de la même façon. À signaler au propriétaire de STA et de VSC : ne journaliser que la première plage. | rien |
| **9** | Avec quelles données faire la recette ? Aucun fichier de `backend/demo/` ne crée de convention. | Les créer par le site, sur la base de démonstration, avec des comptes et des fichiers fictifs : une convention signée avec le référent, un PDF et un PPTX déposés, et une seconde sans lui dans une filière dont il est responsable. | la recette |

À mon avis, aucune donnée personnelle nouvelle n'apparaît et le visa revient à la coordination. Si la question 1 appelle une route, il revient au chef.

## 7. Tests

`stages-encadres.test.js` :
- la liste garde la convention `role_vue: "referent"` et celle de sa filière où il est référent, et retire celle dont il n'est que responsable ; sans e-mail, elle compare l'identifiant ;
- liste vide, hors ligne, échec puis Réessayer ;
- la fiche montre l'étudiant, l'entreprise, les dates, les trois jalons, le taux et les deux remises ;
- ni le jeton du tuteur, ni ses coordonnées, ni un motif d'absence ne sortent de `api.js` ni ne s'écrivent à l'écran ;
- 404 de `mon-stage` : la phrase de refus, aucun nom d'étudiant, aucun appel à `/suivi` ;
- convention non signée : pas de remises, pas de bouton.

`stages-encadres-fil.test.js` :
- « Commenter » le rapport ouvre le fil avec « Rapport : » ; l'envoi appelle `POST /:id/messages` avec le texte et la clé ;
- texte vide refusé sans appel ; hors connexion, aucun appel ;
- réponse perdue puis nouvel essai : même `cle_client`, texte gardé ; un texte changé prend une nouvelle clé ;
- `ECHANGES_CLOS` : la phrase de clôture et la lecture seule ; plus de 20 messages : la dernière page d'abord.

`stages-encadres-apercu.test.js`, après L4 :
- le poids est montré et rien ne part avant l'appui ; le téléchargement passe par la session, dans le dossier isolé ; `Linking.openURL` n'est jamais appelé ;
- une version nouvelle de même poids n'ouvre pas l'ancienne copie ; morceau effacé, réussite ou échec.

Jest en `--runInBand`, puis la suite complète et les sept suites de règles : couleurs-etat, appuiPlacement, quand, echelle, textes-unslop, textes-humains, proprietes-logiques.

**Recette sur l'émulateur, sous le verrou** : le référent ouvre la fiche, lit le PDF et commente ; l'étudiant retrouve le message sur le site ; un autre enseignant n'y voit rien ; l'administration change le référent et la fiche se ferme au premier. Mode avion pendant l'envoi. 320 dp, texte à 200 %, français et anglais, captures sans donnée réelle.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur. Les mots « stage », « référent » et « remise » restent neutres pour la formation professionnelle.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| R10, N3 | [Synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | poids affiché avant le téléchargement ; reprise par plages si la connexion est coupée pendant le transfert et que l'écran reste ouvert. Le morceau étant effacé à la fin, un nouvel essai repart de zéro (choix de L4 pour les fichiers d'étudiants) |
| R9 | même synthèse | écartée | rien ne s'écrit hors ligne (décision de la mission) |
| M17 | même synthèse | appliquée | aucun pays écrit ; dates civiles et retards calculés par le serveur |

## 7 ter. EP-18

| Contexte | Ce que fait la fonction | Preuve |
|---|---|---|
| **A. Élève sans téléphone** | rien à faire pour lui : la remise papier attestée sur le site s'affiche « Remis sur papier » | test de la fiche |
| **B. Connexion lente ou coupée** | listes et fiches en JSON, aucun fichier chargé d'office ; 20 Mio prennent environ 7 min à 400 kbit/s, d'où le poids affiché avant ; un message non parti garde son texte | tests, recette en mode avion |
| **C. Projecteur, ou rien dans la salle** | sans objet : écran personnel de l'enseignant, avec des données d'étudiant à ne pas projeter | — |

## 8. Risques et retour arrière

- **L4 tarde** : le code du § 5 reste prêt sur la branche, sans tuile, donc invisible.
- **Conflits avec L1 et L4** sur les rubriques et `i18n.js` : lignes ajoutées seulement, dans un commit à part.
- **Retour arrière** : retirer la tuile suffit. Aucun changement du serveur ni de la base.
