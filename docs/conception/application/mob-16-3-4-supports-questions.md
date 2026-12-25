# MOB-16 · lots 3 et 4 : supports et questions de la classe — avenant

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · plan parent [mob-16-prof-mobile.md](mob-16-prof-mobile.md) (visé le 18 déc.) ; avenant au § 5, lignes « 3. Dépôt de support » et « 4. Questions » |
| Mission | `docs/plan/missions/mob-16-l3-l4-supports-questions.md` (branche `doc/coordination-cursor-2026-12-24`) · feuille de route `mob-cap-finir-application.md`, lot L2 |
| Branche | `feat/mob-16-3-4-supports-questions`, depuis `origin/main` à `9af441bb` |
| Rédigé par | session Claude (Cursor), le 2026-12-25 |
| Migration | aucune. Aucun changement du serveur |
| **Validé** | **oui, par la coordination de Cursor le 2026-12-25 vers 11 h 25** (avenant `013e6724`), avec les sept propositions du § 7. Condition sur la question 5 : avec cinq parties, la barre de la classe tient à 320 dp et à 200 % de texte, montré par une capture à la recette ou par un test |

## 1. Objet et critère de « terminé »

Premières recettes du § 5 du parent : **lot 3**, déposer et publier un lien ou un fichier dans une section existante de la bonne classe ; **lot 4**, lire une question du bon groupe, y répondre, puis retrouver la réponse côté étudiant. Ce que `main` couvre déjà est montré par un test, pas recodé. L'avenant ne prend que ce qui manque à ces deux recettes et les textes du § 12 qui s'y rapportent.

**Terminé quand :**

1. **Lot 3, reçu** : après un dépôt réussi, la partie Supports affiche « Support publié dans « {{section}} ». » (ou la phrase du brouillon, question 4), annoncée au lecteur d'écran, avec le nom de la section renvoyé par l'espace.
2. **Lot 3, textes du § 12** : bouton « Ajouter un support » ; bouton d'envoi « Publier le support » ; section manquante : « Choisissez une section avant de publier le support. » ; lien refusé (400 sur un lien) : « Ce lien n'est pas valide. Vérifiez son adresse. » ; fichier refusé (400 ou 415 sur un fichier) : « Ce fichier ne peut pas être publié. Vérifiez son format et sa taille. ». Les refus 413 et 503 gardent leurs phrases actuelles.
3. **Lot 3, réponse perdue** (réseau coupé après l'envoi, délai, 5xx) : « La publication du support n'a pas été confirmée. », la saisie reste, et l'écran relit l'espace de la classe ; si un support du même titre est apparu dans la section choisie depuis l'envoi, le reçu remplace l'erreur (§ 10 du parent : relire avant de proposer un nouvel envoi).
4. **Lot 4, partie Questions** : la fiche de classe a une cinquième partie « Questions », montrée seulement si `GET /questions-classe/classes/:idCours/:idGroupe` répond `peut_repondre: true`. Elle liste les fils du groupe (`chargerFilsQuestions`, lecture commune), avec les filtres « Toutes », « Sans réponse », « Avec réponse », l'état de chaque fil, la page suivante, et les vides et l'erreur du § 12. Un 403 ou un 404 sur cette lecture cache la partie, sans message.
5. **Lot 4, répondre** : toucher un fil ouvre l'écran `classes/question` (paramètres `classe` et `fil`), qui lit le fil (`chargerFil`). Sans réponse publiée, il offre « Répondre » : champ « Réponse », la phrase « La classe pourra lire votre réponse et voir votre nom. », bouton « Publier la réponse ». Texte vide : « Écrivez une réponse. ». Plus de 2 000 caractères : le compteur et le refus de la borne du serveur (`LIMITE_TEXTE`). Réussite : « Réponse publiée. », puis le fil relu montre la réponse.
6. **Lot 4, sûreté de l'envoi** : la même `reference_demande` sert à tous les essais d'une réponse (le serveur rend alors le même reçu, `ecriture.js:42`). Hors connexion (`getNetworkStateAsync`), rien ne part (réponse 5 du chef). Réponse perdue : « La publication de la réponse n'a pas été confirmée. », le texte reste, et le fil est relu ; si la réponse y est, le reçu remplace l'erreur. 409 `QUESTION_DEJA_REPONDUE` (un co-enseignant a répondu) : la phrase de la question 3, le texte reste, le fil relu montre l'autre réponse.
7. Les tests du § 4 passent, chacun échoue sur le code d'avant ; la suite mobile complète est verte (`--runInBand`). Recette sur l'émulateur sous le verrou, captures sans donnée réelle.

## 2. Ce qui existe sur `main`

**Lot 3, couvert pour l'essentiel par MOB-23 lot 1 (#610).**

- `mobile/src/classes/depot.js` : `deposerFichier` (multipart vers `POST /sections-cours/:id/fichiers`, progression, Arrêter, renouvellement du jeton, 20 Mo, 503), `deposerLien` (`POST /sections-cours/:id/liens`), brouillon par `PUT /supports-cours/:id`.
- `mobile/src/classes/PartieSupportsEnseignant.jsx` (189 lignes) : sections de l'espace de **la** classe (`chargerEspace(idCours, idGroupe)` dans `app/classes/[classe].jsx`), choix Fichier ou Lien, section, Publier ou Garder en brouillon, progression, Arrêter après 10 s, lecteurs par support.
- Tests : `classes-depot.test.js` (fichier vers la section avec progression, lien dans la section choisie, brouillon, Arrêter, refus dit) ; `classes-supports-ecran.test.js` (Ajouter propose Fichier et Lien ; brouillon non masqué et Réessayer).
- **Manque** : aucun reçu après le dépôt (le formulaire se ferme en silence) ; les textes du § 12 (« Ajouter », « Déposer », « Section » comme raison) ; un seul refus `depotEchec` pour un lien invalide, un fichier refusé et une réponse perdue ; pas de relecture avant un nouvel essai.

**Lot 4, à faire côté enseignant.**

- Serveur, rien à changer : `backend/routes/questionsClasseRoutes.js` : `GET /classes/:c/:g` → `{ peut_publier, peut_repondre }` (`peut_repondre` vrai pour l'enseignant de la classe) ; `GET …/fils` (filtres `sans_reponse`, `avec_reponse`, curseur) ; `GET …/fils/:id` ; `POST …/fils/:id/reponse` `{ texte, reference_demande }`, idempotent par auteur et référence, 409 `QUESTION_DEJA_REPONDUE` si une autre réponse existe, 403 pour un non-enseignant (`services/cours/questions/ecriture.js:37`).
- Lectures communes du mobile, réutilisées sans les changer : `chargerFilsQuestions` (`src/api/donnees.js:387`), `chargerFil` et `nouvelleReference` (`src/questions/api.js`), `FILTRES`, `filtreServeur`, `libelleEtat`, `libelleAuteur`, `LIMITE_TEXTE`, `reseauCoupe` (`src/questions/logique.js`).
- Écrans de l'étudiant (`src/app/questions/[classe]/`) : liste, fil, poser. Le fil montre déjà la réponse de l'enseignant (`[fil].jsx:147-157`) : c'est la fin de la recette du lot 4, montrée par un test (§ 4), pas recodée.
- **Manque** : aucune entrée enseignant vers les questions (la fiche de classe a Supports, Annonces, Élèves, Fil) ; aucun appel `POST …/reponse` dans le mobile.

## 3. Fichiers

Tous dans le périmètre de la fiche de mission. Aucun fichier de `src/questions/`, `src/app/questions/`, `backend/` ni `suivi.md`.

| Fichier | Action |
|---|---|
| `mobile/src/classes/PartieSupportsEnseignant.jsx` | reçu, textes du § 12, relecture après réponse perdue. S'il dépasse 200 lignes, le formulaire de dépôt part dans `src/enseignant/supports/FormulaireSupport.jsx` |
| `mobile/src/classes/depot.js` | `cleRefusDepot(erreur, mode)` : 400 lien, 400 ou 415 fichier, réponse perdue (statut 0, délai, 5xx hors 503) |
| `mobile/src/enseignant/supports/recu.js` (créé) | logique pure : retrouver le support déposé dans l'espace relu (section, titre, absent avant l'envoi) |
| `mobile/src/enseignant/questions/api.js` (créé) | `lireDroitsQuestions(idCours, idGroupe)`, `publierReponse(idCours, idGroupe, idQuestion, { texte, reference_demande })` |
| `mobile/src/enseignant/questions/PartieQuestions.jsx` (créé) | liste du groupe, filtres, page suivante, vides, erreur avec Réessayer |
| `mobile/src/enseignant/questions/Repondre.jsx` (créé) | champ, phrase de visibilité, compteur, envoi avec la même référence, hors connexion, réponse perdue, 409 |
| `mobile/src/enseignant/questions/textes.js` (créé) | textes FR et EN des lots 3 et 4 qui ne sont pas déjà dans `classes/textes.js` |
| `mobile/src/app/classes/[classe].jsx` | partie « Questions » si `peut_repondre` ; l'adresse accepte `?partie=questions` |
| `mobile/src/app/classes/question.jsx` (créé) | fil d'une question côté enseignant : question, réponse ou Répondre |
| `mobile/src/classes/textes.js` | les clés du lot 3 changées (ses seules lignes) |
| `mobile/src/i18n.js` | une ligne pour fondre `enseignant/questions/textes.js`, si le modèle des autres textes l'exige |
| `mobile/__tests__/supports-enseignant.test.js`, `questions-enseignant.test.js` (créés) | § 4 |
| `docs/plan/modules/MOB-application.md` | la ligne de MOB-16 |

`rubriquesEnseignant.js` ne change pas : pas de tuile nouvelle, tout passe par Mes classes.

## 4. Tests

`supports-enseignant.test.js` :
- le dépôt part vers une section de l'espace **de la classe ouverte** (cours et groupe de l'adresse) ; une classe homonyme n'est pas touchée ;
- reçu « Support publié dans « TP ». » après un lien et après un fichier ; phrase du brouillon ;
- sans section, le bouton donne « Choisissez une section… » ;
- 400 lien, 400 et 415 fichier, 413, 503 : chacun sa phrase ;
- réponse perdue : phrase « n'a pas été confirmée », saisie gardée, espace relu ; support retrouvé → reçu, pas d'erreur.

`questions-enseignant.test.js` :
- `peut_repondre: true` montre la partie Questions ; `false`, 403 ou 404 la cache ;
- la liste appelle `chargerFilsQuestions` avec le cours et le groupe de la classe, et le filtre du serveur ; vide et vide filtré ; erreur et Réessayer ;
- Répondre : texte vide refusé sans appel ; envoi `POST …/fils/:id/reponse` avec texte et référence ; reçu, fil relu ;
- hors connexion : aucun appel ; réponse perdue puis nouvel essai : **même** référence ; réponse perdue et fil relu avec la réponse : reçu ; 409 : phrase de la question 3, texte gardé ;
- côté étudiant, l'écran `app/questions/[classe]/[fil].jsx` affiche le texte et l'auteur d'une réponse reçue (recette « retrouver la réponse », sans changer l'écran).

Jest en `--runInBand`, ni pendant Gradle ni pendant l'émulateur. Au moment de l'avenant, le verrou est tenu pour l'APK de MOB-20 : aucun test ne tourne avant qu'il soit rendu.

## 5. Recette sur l'émulateur

Sous le verrou de tests, comptes fictifs de la base de démonstration : un enseignant dépose un lien puis un fichier dans « TP » d'une classe et lit le reçu ; un étudiant de ce groupe pose une question ; l'enseignant la lit dans Questions, y répond ; l'étudiant retrouve la réponse. Mode avion pendant l'envoi d'une réponse : message, texte gardé, nouvel essai sans doublon. Captures à 320 pt, FR et EN, sans donnée réelle.

## 6. Hors de ce lot

Retirer ou modifier sa réponse, signaler, modérer (restent sur le site) ; poser une question en tant qu'enseignant ; la lecture des supports téléchargés hors ligne (lecteur existant) ; l'arabe (décision du chef du 25 déc. : après la première version) ; la reprise d'un envoi interrompu sur MinIO (§ 6 du parent, non promise).

## 7. Questions

| N° | Question | Proposition |
|---|---|---|
| 1 | Où l'enseignant lit-il les questions ? | Une cinquième partie « Questions » dans la fiche de classe, après « Fil », montrée seulement quand le serveur répond `peut_repondre: true`. Pas de tuile dans Applications. |
| 2 | Le fil d'une question côté enseignant réutilise-t-il l'écran de l'étudiant `app/questions/[classe]/[fil].jsx` ? | Non : cet écran est hors périmètre et porte les actions de l'étudiant (retirer, signaler). Un écran enseignant `app/classes/question.jsx` qui reprend les lectures communes (`chargerFil`, `libelleAuteur`, `libelleEtat`). |
| 3 | Texte quand un co-enseignant a déjà répondu (409), absent du § 12 ? | FR « Une réponse a déjà été publiée. Votre texte est conservé. » · EN “A reply has already been published. Your text has been kept.” Le fil relu montre la réponse existante. |
| 4 | Le bouton d'envoi et le reçu quand « Garder en brouillon » est choisi (le § 12 ne prévoit que la publication) ? | Bouton « Enregistrer le brouillon » / “Save draft” ; reçu « Brouillon enregistré dans « {{section}} ». » / “Draft saved in “{{section}}”.” Avec « Publier », les textes du § 12. |
| 5 | L'onglet de la classe passe-t-il de « Supports » à « Supports de cours » (harmonisation du § 12) ? | Non pour l'onglet : cinq parties sur 320 pt demandent un mot court ; « Supports » reste. Le bouton « Ajouter un support » et les phrases du § 12 portent le nom complet. |
| 6 | L'avenant est-il signalé dans le § 5 du plan parent, comme celui du lot 2 ? | Oui : j'ajoute sur ma branche une ligne « 3 et 4, avenant du 25 déc. » au tableau du § 5, qui renvoie à ce fichier. Sinon la coordination l'ajoute sur la sienne. |
| 7 | Le texte « La classe pourra lire votre réponse et voir votre nom. » s'affiche-t-il à chaque réponse ou derrière une confirmation ? | Affiché en permanence sous le champ, sans fenêtre de confirmation : un geste de moins, le même sens. |
