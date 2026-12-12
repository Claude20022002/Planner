# MOB-ab-c · Bibliothèque sur Planner, et un seul Stage : plan court

| | |
|---|---|
| Module | [BIB](../../plan/modules/BIB-bibliotheque.md) (BIB-10, tranche mobile) et [MOB](../../plan/modules/MOB-application.md) (version C) |
| Branche | `feat/mob-ab-c` |
| Rédigé par | agent de Cursor, le 2026-12-10 |
| **Validé** | Validé : coordinateur, 10 déc. |

Aucun code de ce lot avant la ligne « Validé ». Le correctif « À venir » (lot A de la consigne du 10 déc. 19 h 59) n'est pas ce document.

## 1. Objet et critère de « terminé »

La Bibliothèque de l'application lit `/api/bibliotheque` ([contrat](../../api/bibliotheque.md)). Le client `biblio` et l'adresse StudyLib ne servent plus. Chaque fonction a une seule entrée, sauf raccourci écrit ici : il n'y en a pas.

C'est terminé quand :

- une recherche, un filtre (type, filière) et « Mes dépôts » passent par Planner ;
- le poids d'un document s'affiche avant le téléchargement, l'ouverture passe par l'aperçu commun (M8, `bd71039d`), et une coupure reprend ;
- Ressources ouvre un seul « Stage » (Offres, Mon stage, Partager mon stage, Anciens) et une ligne « Idées de projet » ;
- le Compte ne mène plus à Mon stage ni aux Anciens ;
- la Bibliothèque n'affiche ni Mes cours, ni Mes modules, ni stage, ni idées ;
- « Archives » et « Liens de l'école » ne montrent rien tant que le serveur ne les sert pas, et aucune adresse n'est écrite en dur.

## 2. Ce qui existe

Lu le 10 déc. au soir, branche `feat/mob-ab-c`, commit `bd71039d`, arbre propre (la retouche non commitée de `bibliotheque.jsx`, commencée pour Q11, est jetée : elle retirait des imports encore appelés).

| Appel StudyLib | Fichier | Aujourd'hui |
|---|---|---|
| `biblio()` et le renouvellement sur `apiBiblio()` | `mobile/src/api/client.js` | client à part, base `/biblio/api` |
| `chargerSupports`, `chargerDocument`, `chargerDocuments`, `rechercherDocuments`, `lienTelechargement` | `mobile/src/api/donnees.js` l. 77-96 | formes StudyLib (`/modules/supports`, `/documents/search`, `POST …/download`) |
| compteur de supports de la séance en vedette | `mobile/src/accueil/useAccueil.js` l. 91-94 | `chargerSupports([code])` |
| étagères Mes cours, Mes modules, avis, offres, partager, idées | `mobile/src/app/bibliotheque.jsx` | panne StudyLib : « ne répond pas », le reste reste |
| fiche document | `mobile/src/app/document/[id].jsx` l. 46-50 | `chargerDocument` StudyLib si l'identifiant n'est pas un `uid` Planner |
| écran module | `mobile/src/app/module/[code].jsx` | `chargerSupports` puis `chargerDocuments` |

Déjà sur Planner, et réutilisé : `chargerDocumentsCours`, `chargerDocumentBibliotheque`, `lienBibliotheque` (`mobile/src/documents/bibliothequePlanner.js`), `chargerFilieres` (`donnees.js`), l'aperçu M8 (`app/apercu.jsx`, `apercu/charge.js`), le téléchargement avec `Range` (`documents/fichiers.js`). Les supports d'une classe passent par `chargerEspaceCours` et `ouvrirSupport` : ce lot n'y touche pas.

Entrées d'aujourd'hui :

| Entrée | Où elle s'ouvre |
|---|---|
| Mes cours | Bibliothèque, et Études › Mes cours (`/cours`) |
| Mes modules | Bibliothèque, écran `/module/[code]` |
| Offres de stage | Bibliothèque (`CarteOffresStage`) et Ressources (`/stage/offres`) |
| Partager mon stage | Bibliothèque et Ressources (`/stage/partager`) |
| Avis de stage | Bibliothèque, et la fiche d'offre (`/stage/offres/[id]`, `CarteStage`) |
| Idées, Proposer une idée | Bibliothèque ; le dépôt est `/idee` |
| Mon stage | Compte › Carrière (`/stage/moi`) |
| Anciens | Compte › Carrière (`/stage/anciens`) |
| CV, LinkedIn | Compte › Carrière |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Un document publié de type `cours`, `td`, `tp`, `examen` ou `exercice` reste-t-il dans la liste ? Q11 l'écartait de la recherche. Le chef, le 10 déc. au soir, garde « les documents de l'école ». | Oui, il reste. Q11 retire les étagères Mes cours et Mes modules, pas les documents publiés. Le filtre de type les cache seulement si la personne le choisit. Les articles restent. « Mes dépôts » montre tous les types, tous les statuts. | Oui. Les documents publiés de ces types restent dans la liste. | non |
| 2 | Le profil LinkedIn reste-t-il dans Carrière ? La consigne retire Mon stage et Anciens, et dit que le CV reste. Elle dit aussi « ne garde que le CV ». | Il reste, à côté du CV. Ce n'est pas une seconde entrée de stage. | Oui. LinkedIn reste dans Carrière, à côté du CV. | non |
| 3 | Quel `type` fait apparaître « Archives » ? Le contrat n'a que `cours`, `td`, `tp`, `examen`, `exercice`, `article`. | La rubrique n'existe que si la liste contient un document `type = archive`. Tant que le serveur n'en envoie pas, rien ne s'affiche. | Oui. « Archives » n'apparaît que si un document a `type = archive`. Rien avant. | non |
| 4 | Quel appel pour « Liens de l'école » ? Aucune route dans le contrat. Le lot serveur n'est pas sur cette branche. | Aucun appel, aucune adresse écrite en dur. La rubrique reste vide. Elle sera branchée quand le contrat nommera la route. | Oui. Aucun appel dans ce lot. La route viendra de S3 (`feat/bib-liens-ecole`) ; le branchement attendra le coordinateur. | non |
| 5 | Le dépôt d'un document (`POST /api/bibliotheque/documents`) entre-t-il dans ce lot ? | Non. « Mes dépôts » est une liste. Ouvrir et retirer (`DELETE`) oui. Déposer, plus tard. | Oui. Pas de dépôt. Liste, ouverture, retrait si `mine`. | non |
| 6 | Peut-on écrire hors de la liste fermée de la consigne, pour que le client `biblio` disparaisse vraiment ? | Oui, seulement les fichiers du § 5 marqués « demandé ». | Oui. Les fichiers marqués « demandé » au § 5 sont permis, y compris le retrait de `module/[code].jsx` et de `apiBiblio` dans `config.js`. Rien d'autre. | non |

## 4. Solution

La Bibliothèque devient une liste de documents Planner : recherche (`q`), panneau de filtres (type, filière) sur le même geste que les offres, puis les cartes. « Mes dépôts » est une seconde liste, même carte, statuts compris. Toucher une carte ouvre `/apercu` avec `source=bibliotheque`. Le poids vient de `fichier.taille`, affiché avant `GET …/telechargement`. La reprise est celle de M8 (`Range` sur le lien signé).

« Archives » et « Liens de l'école » sont des blocs conditionnels (§ 3, questions 3 et 4). Rien n'est inventé.

Ressources a trois lignes : Stage, Idées de projet, Bibliothèque. Stage ouvre `app/stage/index.jsx`, quatre lignes, quatre écrans déjà là. Idées ouvre la liste aujourd'hui dans la Bibliothèque, déplacée, avec « Proposer une idée » vers `/idee`.

```mermaid
flowchart LR
  ressources[Ressources]
  ressources --> stage[Stage]
  ressources --> idees[Idées]
  ressources --> biblio[Bibliothèque]
  stage --> offres[Offres]
  stage --> moi[Mon stage]
  stage --> partager[Partager]
  stage --> anciens[Anciens]
  biblio --> apercu[Aperçu M8]
  offres --> avis[Avis sur l'offre]
```

### Carte des entrées

Chaque ligne retirée a une seule place après le lot.

| Retirée de | Place unique ensuite |
|---|---|
| Bibliothèque › Mes cours | Études › Mes cours, `/cours` |
| Bibliothèque › Mes modules, et l'écran `/module/[code]` | Études › Mes cours, `/cours` |
| Bibliothèque › Offres | Ressources › Stage › Offres, `/stage/offres` |
| Ressources › Offres (raccourci direct) | la même fiche, seulement via Stage |
| Bibliothèque › Partager mon stage | Ressources › Stage › Partager, `/stage/partager` |
| Ressources › Partager (raccourci direct) | la même fiche, seulement via Stage |
| Bibliothèque › avis de stage | la fiche de l'offre, `/stage/offres/[id]` |
| Bibliothèque › idées | Ressources › Idées |
| Compte › Mon stage | Ressources › Stage › Mon stage, `/stage/moi` |
| Compte › Anciens | Ressources › Stage › Anciens, `/stage/anciens` |

Le CV reste dans Carrière. Aucun raccourci ne double ces chemins.

L'accueil : `useAccueil` n'appelle plus StudyLib. Si la séance en vedette a `raw.cours.id_cours`, le nombre affiché est `pagination.total` de `GET /api/bibliotheque/documents?id_cours=…&limit=1`. Sinon la ligne de supports reste cachée. Ouvrir le cours ne change pas.

`document/[id].jsx` ne appelle plus StudyLib. Un `uid` Planner qui y arriverait encore ouvre l'aperçu. Les supports de classe restent sur `source=support`.

États : liste vide, réseau coupé (le message déjà utilisé ailleurs ; la dernière liste lue avec `lireCache` / `ecrireCache`, sans modifier `cache.js`), largeur 320, texte à 200 % (pas de largeur fixe sous 320, le texte suit le réglage du téléphone).

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/api/client.js` | modifié | `biblio` et le cas StudyLib du renouvellement partent | court |
| `mobile/src/api/donnees.js` | modifié | listes, recherche, dépôts, lien, sur `planner` | le bloc StudyLib remplacé |
| `mobile/src/app/bibliotheque.jsx` | modifié | recherche, filtres, liste, dépôts, états | sous 300 |
| `mobile/src/bibliotheque/PanneauFiltres.jsx` | créé | type et filière | court |
| `mobile/src/bibliotheque/lire.js` | créé | requête, filtre, « mes dépôts », archive ou non | court |
| `mobile/src/app/(onglets)/ressources.jsx` | modifié | trois lignes | déjà court |
| `mobile/src/navigation/rubriques.js` | modifié | Stage, Idées, Bibliothèque | court |
| `mobile/src/app/stage/index.jsx` | créé | quatre lignes | court |
| `mobile/src/app/idees/index.jsx` | créé, demandé | liste et « Proposer une idée » | sous 300 |
| `mobile/src/app/compte.jsx` | modifié | seulement si le groupe Carrière l'exige | |
| `mobile/src/compte/GroupeCarriere.jsx` | modifié | sans Mon stage ni Anciens | |
| `mobile/src/accueil/useAccueil.js` | modifié | plus de StudyLib | |
| `mobile/src/app/cours/[classe].jsx` | modifié | le document de Bibliothèque ouvre l'aperçu | |
| `mobile/src/cours/ouvrirSupport.js` | modifié, demandé | `ouvrirDocumentBibliotheque` vise `/apercu` | |
| `mobile/src/app/document/[id].jsx` | modifié | plus d'appel StudyLib | |
| `mobile/src/apercu/charge.js` | modifié, demandé | source `bibliotheque` : poids, lien, reprise | |
| `mobile/src/app/apercu.jsx` | modifié, demandé | seulement si la source nouvelle l'exige | |
| `mobile/src/app/module/[code].jsx` | retiré, demandé | plus aucune entrée, et il appelle StudyLib | |
| `mobile/src/config.js` | modifié, demandé | `apiBiblio` part, plus d'adresse `/biblio/api` | |
| `mobile/src/i18n.js`, `ressources/textes.js`, `compte/textes.js` | modifiés | libellés des lignes ; clés sans écran retirées | |
| `mobile/__tests__/` | modifiés | § 8 | |

Interdits, et non demandés : `backend/`, `mobile/src/appel/`, `mobile/src/auth/`, `mobile/src/cache.js`. `CarteStage.jsx` reste : les avis sont sur l'offre. `CarteIdee.jsx` sert la nouvelle liste.

## 6. Données et migration

Aucune. Lecture et retrait sur le contrat déjà en place. Pas de numéro de migration.

## 7. Sécurité, isolation et exigences produit

Le compte est celui de Planner. Un document d'une autre école n'existe pas (404 du contrat). Le lien signé ne sort qu'après l'affichage du poids. Le retrait n'est proposé que si `mine` est vrai. Rien de nouveau sur les canaux I-1 à I-16. N3 : poids avant, reprise après coupure, via M8.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur (étape 3). Aucun nom d'école, aucun outil nommé en dur.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| N3 | poids avant téléchargement, reprise après coupure | appliquée | `fichier.taille` puis aperçu M8 ; le lien signé répond `Range` |
| R10 | même exigence, côté marché | appliquée | c'est N3 pour la Bibliothèque |
| R9 | appel hors ligne | écartée | ce lot ne fait pas l'appel ; le hors ligne de lecture reste MOB-06 |
| M18 | le supérieur (CM, TD, TP, groupes) | appliquée | les cours restent dans Études ; la Bibliothèque ne les redit pas en étagère |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | la Bibliothèque et le Stage sont des écrans de téléphone. Sans appareil, les documents et les offres restent sur le site. Ce lot n'imprime rien. | sans objet pour un écran nouveau : le site n'est pas modifié |
| **B. Connexion lente ou coupée** | le poids est affiché avant ; une coupure reprend ; sans réseau, la dernière liste lue reste, sinon un message. L'écran ne charge pas StudyLib. | test du poids passé à l'aperçu ; test d'une liste vide quand la lecture échoue et qu'aucune copie n'existe |
| **C. Ordinateur et projecteur, ou salle sans rien** | rien à projeter de plus. Les mêmes documents sont déjà sur le site. | sans objet |

Aucun pays supposé. Les filières viennent de `GET /filieres`. Les types viennent du contrat, pas d'une liste d'écoles.

## 8. Tests

Un test qui échoue sans le lot : la Bibliothèque ne contient plus les chemins `/stage/` ni `/idee`, et `rubriques.js` n'ouvre plus `/stage/offres` directement. La recherche construit `GET /bibliotheque/documents`, pas `/biblio/`.

Autres :

- `client.js` n'exporte plus `biblio` ;
- une convocation de document sans `fichier.taille` ne lance pas le téléchargement (le poids manque) ;
- `stage/index` mène aux quatre écrans, et à eux seuls ;
- Carrière n'a plus `monStage` ni `anciens` ;
- le type `archive` absent : pas de titre d'archives ; un document `archive` dans la liste : le titre est là ;
- les tests qui citaient StudyLib (`client.test.js`, `jetonsOrigine.test.js`, `config.test.js`) suivent le client unique.

`npm test` dans `mobile/`, `eslint src`, `node scripts/verifier-neutre.mjs`.

## 9. Étapes de livraison

1. Ce plan, commité seul.
2. Après validation : le client et les lectures, puis les écrans, puis les tests. Un commit pour le lot, ou deux si le client et les écrans se séparent proprement. Pas de `suivi.md`. Pas de push.

## 10. Risques et retour arrière

StudyLib est déjà arrêté : retirer le client ne retire pas une voie qui marche. Le retour arrière est le commit inverse. Le risque est la question 1 : écarter les types de cours viderait la Bibliothèque de la démo. D'où le blocage.

## 11. Hors périmètre

Le dépôt d'un document, la modération, la note, les liens de l'école tant que le contrat ne les nomme pas, le serveur, l'appel, l'authentification, `cache.js`.

## 12. M4 · Mes documents

| | |
|---|---|
| **Validé** | Validé : coordinateur, 10 déc. |

Aucun code de cette section avant la ligne « Validé ». DOC-03 lot 1 est sur la branche depuis la fusion de `origin/main` (`docs/api/documents.md`, demandes de documents ; `docs/conception/documents/doc-03-demandes.md`, § 4.2). Les trois écrans restent ceux du plan déjà validé par le chef : Mes documents, Nouvelle demande, Suivi.

L'étudiant n'appelle pas les gestes de la scolarité.

| Geste | Route |
|---|---|
| Ses demandes | `GET /api/demandes-documents` |
| Modèles demandables | `GET /api/demandes-documents/modeles` |
| Envoyer une demande | `POST /api/demandes-documents` |
| Une demande et sa frise | `GET /api/demandes-documents/:id` |
| Retirer | `POST /api/demandes-documents/:id/retirer` |
| Document prêt | `GET /api/documents/:id`, puis l'aperçu commun, poids affiché avant le lien |

États affichés, écrits en toutes lettres : `envoyee`, `en_cours`, `bloquee`, `prete`, `refusee`, `retiree`.

Le motif (libellé et texte) n'apparaît que pour `bloquee` et `refusee`, sur la carte et sur l'étape de la frise. Les autres états n'en montrent pas. Aucun montant.

« Retirer la demande » n'est proposé qu'en `envoyee` ou `bloquee`. Pas en `en_cours`, ni quand l'état est final (`prete`, `refusee`, `retiree`).

## 13. M5 · Absences et justificatifs

| | |
|---|---|
| **Validé** | Validé : coordinateur, 11 déc. (avec ajouts 1 à 7) |

Aucun code de cette section avant la ligne « Validé ». Le lot 1 est sur la branche depuis la fusion de `origin/main` (`79e1be90`, #478) : [docs/api/justificatifs.md](../../api/justificatifs.md) et [vsc-03a-justificatifs-absence.md](../vie-scolaire/vsc-03a-justificatifs-absence.md), § 4, § 5 « Lot 2 · téléphone », § 7, § 8. L'écran reste celui de la version C, Études > Absences. Pas de socle séparé sur `main`. L'étudiant n'appelle pas les gestes de la scolarité (file, décision, guichet, lecture du fichier).

La fonction est éteinte par défaut. Tant que `JUSTIFICATIFS_ACTIFS` n'est pas `"true"`, chaque route répond 404 sans code, message « Ressource introuvable ». L'écran dit alors « Cette fonction n'est pas encore ouverte dans votre école » et ne réessaie pas ; la tuile disparaît. `shared/fonctions.js` n'est pas dans les fichiers permis : le téléphone apprend l'extinction par ce 404, il n'ajoute pas de clé.

### La liste

`GET /api/justificatifs/absences?du=&au=` fournit les absences et leur état. L'écran ne recalcule plus rien : plus de croisement séances publiées / `GET /api/presences/miennes`, plus de plafond de 100 présences.

États écrits en toutes lettres, avec une icône : `a_justifier`, `en_attente`, `justifiee`, `refusee`, `delai_depasse`. Le motif de refus n'apparaît que pour `refusee`.

| Fichier | Devenir |
|---|---|
| `etudes/absences.js` | gardé pour l'affichage. Le chargement qui recalcule (`chargerAbsences` et la borne des 100 présences) sort. Le fichier met la liste du serveur en forme pour les diagrammes. |
| `etudes/semainesAbsences.js` | gardé pour l'affichage : les semaines du diagramme, à partir des dates renvoyées. |
| `etudes/diagrammesAbsences.js` | gardé pour l'affichage : comptes par cours et par semaine, à partir de la liste du serveur. |

Le taux de présence de l'écran actuel se calculait sur le téléphone (présents / séances terminées connues). La route ne rend pas les présences. Ce chiffre n'est plus dessiné. Les diagrammes par cours et par semaine restent, comptés sur les absences reçues.

La liste ne se relit pas hors connexion (plan VSC-03a, § 7 ter B). L'écran cesse d'utiliser `useEcranEtudes` pour elle, parce que ce crochet écrit toujours une copie. `cache.js` et `useEcranEtudes.js` ne sont pas modifiés.

La tuile Absences est déclarée dans `navigation/rubriques.js` et dessinée par `(onglets)/etudes.jsx`. Ces deux fichiers sont permis pour cette tuile seulement (ajout 1). Elle disparaît quand les routes répondent 404 sans code. Les autres tuiles ne changent pas.

### Le dépôt

Écran `mobile/src/app/etudes/deposer.jsx`, ouvert depuis la liste. L'étudiant choisit de 1 à 30 absences dont `peut_deposer` est vrai. Il joint un seul fichier, par l'un de ces trois gestes (ajout 2) : « Prendre une photo » (appareil, autorisation demandée au moment du geste ; `expo-image-picker` est déjà là), « Choisir une photo », « Choisir un PDF ».

La réduction passe par `reduirePhoto` de `stage/photo.js`, sans modifier ce fichier (JPEG, 1 600 px, 2 Mo). Si la prise de vue l'exige, une petite fonction vit dans `mobile/src/justificatifs/`. Le PDF passe par `expo-document-picker` (question 13, acceptée par le chef). La dépendance est déjà dans le téléphone : `package.json`, `package-lock.json` et `app.json` ne changent pas pour elle.

Aucun aperçu en grand (ajout 4) : une vignette et le poids suffisent.

L'envoi est `POST /api/justificatifs?seances=12,13`, corps brut, `Content-Type` du fichier. Aucun nom de fichier. Aucune file d'envoi. La copie locale (sélecteur de PDF et photo réduite) est effacée après un envoi réussi, à l'abandon et à la fermeture de l'écran (ajout 3) : un justificatif peut être une donnée de santé. Un test le prouve. Après un envoi réussi (ajout 5) : retour à la liste relue, l'absence passe à « en attente », message « Envoyé » sans détail. Hors connexion, le bouton Envoyer est désactivé, avec la raison. Le choix des absences reste à l'écran.

L'étudiant n'écrit aucun commentaire.

### Mes dépôts

`GET /api/justificatifs/mes`. Un dépôt `en_attente` propose « Retirer le justificatif », confirmation à deux verbes (RI-07), puis `DELETE /api/justificatifs/:id`. Le motif de refus s'affiche quand le serveur le rend.

### Refus du serveur

L'écran réagit au `code`, et montre le texte en français et en anglais. Le français est celui du serveur.

| Statut | Code | Texte du serveur |
|---|---|---|
| 400 | (sans code) | « Le contenu du fichier ne correspond pas à son type » ; « Fichier vide » |
| 400 | `PDF_ACTIF` | « Ce PDF contient un élément actif (script ou fichier joint) : enregistrez-le de nouveau sans, ou envoyez une photo » |
| 400 | `DELAI_DEPASSE` | « Le délai pour justifier cette absence est dépassé : voyez la scolarité » |
| 400 | `ABSENCE_NON_JUSTIFIABLE` | « Seules les absences constatées à l'appel se justifient » |
| 400 | `SEANCES_INVALIDES` | « Choisissez les absences que ce justificatif couvre » |
| 400 | `SEANCES_TROP_NOMBREUSES` | « Un justificatif couvre 30 absences au plus » |
| 400 | `PERIODE_INVALIDE`, `DATE_INVALIDE` | période ou date illisible |
| 409 | `ABSENCE_DEJA_JUSTIFIEE` | « Cette absence a déjà un justificatif » |
| 409 | `TROP_DE_DEPOTS` | « Vous avez déjà 5 justificatifs en attente : attendez leur traitement ou retirez-en un » |
| 409 | `DEJA_TRAITE` | « Ce justificatif est déjà traité : il ne se retire plus » |
| 413 | | « Fichier trop volumineux : 5 Mo au plus » |
| 415 | | « Fichier : PDF, JPEG, PNG ou WebP seulement » |
| 404 | | fonction éteinte, sans code (ajout 6) : « Cette fonction n'est pas encore ouverte dans votre école ». L'écran ne réessaie pas. La tuile disparaît. |
| 404 | `ABSENCE_INTROUVABLE` | « Absence introuvable » |
| 404 | `JUSTIFICATIF_INTROUVABLE` | « Justificatif introuvable » |
| 429 | | « Vous avez déjà déposé 10 justificatifs cette heure : réessayez plus tard. » |

Un refus garde le choix à l'écran (RI-32).

### Alertes

Le serveur pose `lien: "/absences"` sur la notification de l'étudiant (`decision.js`). `alertes/liens.js` ouvre `/etudes/absences`. La notification de l'enseignant n'a pas de lien : elle n'est pas routée ici.

### Textes et tests

Les phrases vivent dans `mobile/src/justificatifs/textes.fr.js` et `textes.en.js`, en français et en anglais seulement (ajout 7). `i18n.js` ne reçoit qu'une ligne d'import.

Tests dans `mobile/__tests__/justificatifs*.test.js` :

- règles : une absence sans `peut_deposer` n'est pas cochable ; 31 absences ne partent pas ; le motif n'est rendu que pour `refusee` ; hors connexion, Envoyer est désactivé ;
- API : les quatre routes de l'étudiant, corps brut, aucun nom de fichier, aucun `id_user` ;
- dépôt : la photo appelle `reduirePhoto` ; le PDF passe par le sélecteur ; après l'envoi, à l'abandon et à la fermeture, plus de copie locale ; aucune file.

EP-18. A : l'étudiant sans téléphone dépose au guichet, lot 3 du site, pas dans cet écran. B : connexion coupée, bouton désactivé et raison dite, choix gardé, rien en arrière-plan, liste non relue hors ligne. C : ni projecteur ni imprimante ; photo ou PDF depuis le téléphone. Largeur 320 et texte à 200 % : les lignes s'empilent, comme l'écran actuel.

## 14. Liens de l'école

| | |
|---|---|
| **Validé** | Validé : coordinateur, 11 déc., 23 h 35 |

La question 4 laissait la rubrique vide tant que le contrat ne nommait pas la route. Le contrat la nomme : `GET /api/bibliotheque/liens` (`docs/api/bibliotheque.md`, « Liens de l'école »). Aucun code de cette section avant la ligne « Validé ».

L'écran `mobile/src/app/bibliotheque.jsx` n'a pas encore de bloc pour ces liens. Un bloc en tête, avant la recherche des documents. Chaque ligne montre le titre et le domaine de l'adresse. Le toucher ouvre l'adresse par le moyen déjà employé dans C pour une adresse externe (`ouvrirAdresse`), sans nouvelle dépendance. Le rôle est « lien ». Le nom lu par le lecteur d'écran est le titre et le domaine. La cible fait 44 px. Seules les adresses `https://` sont montrées. Une liste vide ne montre pas le bloc. Une Bibliothèque fermée (503) montre `app.bibliotheque.indisponible`, déjà utilisé quand la liste des documents échoue, et rien d'autre. Pas de gestion, pas de dépôt. Quand le lot 1 de l'audit apporte le composant d'échec commun, ce bloc le reprend.

Tests : liste vide, liste servie, 503, adresse qui n'est pas `https://` écartée, adresse `http://` ou `javascript:` écartée. Français et anglais.
