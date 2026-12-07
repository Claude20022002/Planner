# MOB-07 · Adresse de l'installation choisie dans l'application — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · chantier MOB ouvert par le chef le 2026-12-05 |
| Issue | #379 |
| Branche | `feat/mob-07-adresse-api` |
| Rédigé par | Whissy (`WhissyMt`), avec Claude Code, le 2026-12-05 ; complété le 2026-12-06 (règles d'interface, questions 3, 12 et 13) |
| **Validé** | le chef, 5 déc. (questions 1 à 5, 7, 8 et § 7) ; le coordinateur (6, 9 à 13). Réponse du chef transmise par le coordinateur sur #379 ([commentaire](https://github.com/Claude20022002/Planner/issues/379#issuecomment-7447871808)) ; décisions du coordinateur : [commentaire](https://github.com/Claude20022002/Planner/issues/379#issuecomment-7447719272) |
| Source mesurée | `origin/main` `0d06663a` |

## 1. Objet et critère de « terminé »

L'adresse du serveur est **figée à la construction** : `EXPO_PUBLIC_API_URL` (`mobile/eas.json`), lue une fois dans `mobile/src/config.js:6`. Une construction ne sert donc qu'une installation : c'est le canal I-12 de l'[audit d'isolation](../plateforme/18-audit-isolation.md).

Mots du plan : une **installation** est un serveur Planner, c'est-à-dire une origine HTTPS (`https://planner.exemple.org`), qui sert une école ou plusieurs. MOB-07 fait choisir l'**installation**. Choisir son école dans une installation, ou trouver une école par un code dans un annuaire, relève de MOB-04 et de PLA-10 (reportés), qui ne sont pas faits ici.

**Terminé quand** (fichier du module, issue #379) :

1. la même construction se connecte à deux installations différentes ;
2. aucun identifiant n'est envoyé à un serveur que l'utilisateur n'a pas choisi : HTTPS obligatoire hors développement, adresse confirmée avant la connexion.

## 2. Ce qui existe

| Élément | Où | Constat |
|---|---|---|
| Adresse | `config.js` : `ORIGINE`, `API_PLANNER`, `API_BIBLIO` (= origine + `/biblio/api`), constantes lues à l'import | Pas de changement possible sans reconstruire |
| Garde HTTPS | `config.js` : `configurationSure` (HTTPS, sauf `__DEV__`) ; `api/client.js:52` refuse sinon | À garder |
| Appelants | `api/client.js`, `api/donnees.js`, `ecole.js`, `agenda.js`, `espaces/ouvrir.js` | 5 fichiers, plus `scan.test.js` et `quiz.test.js` qui ont leurs propres origines |
| Jetons | `auth/stockage.js` : trousseau sécurisé (`iplanner.jeton_*`), **sans l'origine** qui les a émis | Rien n'empêche aujourd'hui d'envoyer un jeton à une autre adresse si l'adresse changeait |
| Identifiant d'appareil | `auth/stockage.js` : `iplanner.installation` (24 octets tirés au hasard), envoyé à Planner | Le même identifiant irait aux deux installations |
| Cache, identité de l'école | `cache.js` (`planner.cache.*`), `ecole.js` (`planner.ecole`, lu sur `GET /api/etablissement`, public) | À vider quand l'installation change |
| Notifications | `push.js` : jeton Expo inscrit sur le serveur (`/push-tokens`), désinscrit à la déconnexion | Déjà fait à la déconnexion |
| Garde de connexion | `app/(onglets)/_layout.jsx` : redirige vers `/connexion` sans session | Point d'entrée de l'écran nouveau |
| Constructions | `eas.json` : développement `http://192.168.1.10`, préproduction et production `https://planner.hestim.ma` | |
| Liens | `app.json` : schéma `iplanner` ; pas de lien universel | Un lien `iplanner://…` peut ouvrir l'application |
| Serveur | `GET /api/etablissement` (public : nom, logo), `GET /health` | De quoi reconnaître une installation sans rien ajouter au serveur |

## 3. Questions et propositions

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **(produit, chef)** Comment l'utilisateur donne-t-il l'adresse de son installation ? | **Un champ d'adresse** au premier lancement, et **un lien** `iplanner://installation?adresse=…` que l'école peut envoyer ou afficher en QR code (l'appareil photo du téléphone l'ouvre) ; le lien ne fait que **préremplir** le champ. Dans les deux cas, un écran de **confirmation**. Pas de code d'école : il demande un annuaire central (MOB-04, PLA-10) et un envoi vers lui (EP-13). Pas de QR code seul : il manque partout où l'école n'a rien à projeter (EP-18) | oui (chef, 5 déc.) | **oui** |
| 2 | Que devient l'adresse inscrite dans la construction ? | Elle devient **facultative** et sert d'**adresse proposée** : si elle existe, elle est prise **sans écran**, comme aujourd'hui, donc rien ne change pour les utilisateurs actuels ; « Changer d'installation » reste possible depuis la connexion. Sans adresse dans la construction, l'écran s'affiche au premier lancement. `eas.json` ne change pas | oui (chef, 5 déc.) | oui |
| 3 | Que montre la confirmation ? | Le **nom de domaine** en clair (`planner.exemple.org`), le **nom et le logo** de l'école lus sur `GET /api/etablissement`, et deux boutons-verbes (RI-07) : « Utiliser cette adresse » (action principale) et « Modifier l'adresse ». Une adresse qui ne répond pas comme une installation Planner (pas de JSON avec un `nom`) est refusée, la saisie gardée, avec un message qui dit quoi faire (RI-31) : « Cette adresse ne mène pas à Planner. Vérifiez-la auprès de votre école. » | oui (chef, 5 déc.) | oui |
| 4 | Quelles adresses sont acceptées ? | **HTTPS seul** hors développement (règle d'aujourd'hui). Saisie tolérante : `planner.exemple.org` devient `https://planner.exemple.org`. On garde l'**origine seule** (schéma, hôte, port) ; le chemin, la requête, le fragment et tout `nom@` sont retirés ; `http://` est refusé avec un message. Le certificat est contrôlé par le téléphone, sans exception | oui (chef, 5 déc.) | oui |
| 5 | Quand peut-on changer d'installation, et qu'est-ce qui est effacé ? | **Seulement déconnecté**, par « Changer d'installation » sur l'écran de connexion. Sont effacés le cache, l'identité de l'école et l'identifiant d'appareil (voir 6). Les jetons et l'inscription aux notifications le sont déjà à la déconnexion | oui (chef, 5 déc.) | oui |
| 6 | Un identifiant d'appareil par installation ? | **Oui** : un identifiant nouveau à chaque changement d'installation, pour que deux installations ne puissent pas reconnaître le même téléphone (même principe que l'invariant « une école n'apprend jamais qu'une personne a un compte dans une autre école », `docs/archives/plans/planner-multi-etablissements/10-verification.md`) | oui (coordinateur, 5 déc.) | non |
| 7 | Les jetons sont-ils liés à l'installation ? | **Oui** : l'origine est enregistrée avec les jetons. Au démarrage, si elle diffère de l'installation courante, les jetons sont **effacés sans être envoyés** | oui (chef, 5 déc.) | oui |
| 8 | Un lien `iplanner://installation` ouvert pendant une session | **Ignoré** s'il désigne une autre installation, avec le message « Déconnectez-vous d'abord pour changer d'installation ». Jamais de bascule silencieuse | oui (chef, 5 déc.) | non |
| 9 | Une installation, ou plusieurs mémorisées ? | **Une seule à la fois**. Plusieurs écoles pour un même compte, c'est PLA-11, et la liste des écoles, MOB-04 | oui (coordinateur, 5 déc.) | non |
| 10 | Où l'école trouve-t-elle son lien et son QR code ? | **Hors de MOB-07** : le format du lien est écrit ici (§ 4). L'afficher dans le site de l'école (page « Application mobile ») ou dans le courriel d'invitation est une petite fonction web, à inscrire par le coordinateur | oui (coordinateur, 5 déc.) | non |
| 11 | Comment prouver « deux installations » sans serveur HTTPS de test ? | Sur l'émulateur, en développement (HTTP permis) : **deux serveurs locaux** (le serveur de développement, port 5000, et un second sur un autre port, avec une autre base de démonstration). L'essai en HTTPS se fait sur la préproduction, par le chef | oui (coordinateur, 5 déc.) | non |
| 12 | Ordre avec MOB-11 (#366), qui modifie `connexion.jsx`, `AuthContext.jsx` et `i18n.js` | Le coordinateur permet de partir de `feat/mob-11-ecrans` (#379). Proposition : le plan reste sur `origin/main` ; au « validé », si #366 est fusionnée, le code part de `main`, sinon la branche est **rebasée sur `feat/mob-11-ecrans`** avant le premier commit de code, et la PR le dit. Dans `connexion.jsx`, une seule ligne ajoutée (adresse courante et « Changer ») | oui (coordinateur, 5 déc.) | non |
| 13 | Le mot montré à l'utilisateur | « Installation » est un mot du plan, pas de l'école (RI-28). À l'écran : **« adresse de l'école »** (« Adresse de l'école : planner.exemple.org · Changer »), même quand l'installation sert plusieurs écoles | oui (coordinateur, 5 déc.) | non |

## 4. Solution

1. **`mobile/src/installation.js`** (nouveau, court) :
   - `normaliserAdresse(texte)` (pure) rend l'origine ou une erreur nommée (`vide`, `http`, `invalide`) ;
   - `verifierInstallation(origine, lire = fetch)` lit `GET <origine>/api/etablissement` (délai 10 s) et rend `{ nom, logo }`, ou l'erreur `pas-planner` ou `injoignable` ;
   - `lireInstallation()`, `choisirInstallation(origine)`, `oublierInstallation()` : l'origine est gardée dans le trousseau sécurisé (`iplanner.origine`). Sans origine enregistrée, c'est l'adresse de la construction qui sert, si elle existe (question 2).
2. **`config.js`** : plus de constantes figées. `origine()`, `apiPlanner()` et `apiBiblio()` lisent l'installation courante, et `configurationSure()` devient une fonction. `ADRESSE_PROPOSEE` contient `EXPO_PUBLIC_API_URL`. Les cinq appelants passent aux fonctions, sans autre changement.
3. **Démarrage** : `AuthProvider` charge l'installation avant les jetons. Sans installation, `(onglets)/_layout.jsx` et `connexion.jsx` redirigent vers `/installation`.
4. **Écran `app/installation.jsx`** : un champ (clavier d'adresse, sans correction automatique), puis « Continuer », la vérification, et la confirmation (question 3). Une fois confirmé : le cache, l'identité de l'école et l'identifiant d'appareil sont effacés, l'origine est enregistrée, puis on passe à `/connexion`.
5. **Lien** `iplanner://installation?adresse=<origine>` : la route `installation` lit le paramètre et préremplit le champ. La vérification et la confirmation restent obligatoires (questions 1 et 8).
6. **`auth/stockage.js`** : les jetons sont enregistrés avec leur origine (question 7), et l'identifiant d'appareil est tiré à nouveau à chaque changement (question 6).
7. **`connexion.jsx`** : la ligne « Adresse de l'école : planner.exemple.org · Changer » (question 13).
8. **`i18n.js`** : les textes de l'écran, dans les langues que le fichier tient déjà.

## 5. Fichiers créés ou modifiés

Créés : `mobile/src/installation.js`, `mobile/src/app/installation.jsx`, `mobile/__tests__/installation.test.js`.
Modifiés : `mobile/src/config.js`, `api/client.js`, `api/donnees.js`, `ecole.js`, `agenda.js`, `espaces/ouvrir.js`, `auth/stockage.js`, `auth/AuthContext.jsx`, `app/(onglets)/_layout.jsx`, `app/connexion.jsx`, `i18n.js`, `mobile/README.md` ; `docs/plan/modules/MOB-application.md` (§ « Adresse de l'API », ligne MOB-07).

## 6. Données et migration

Rien sur le serveur : aucune route, aucune table, aucune migration. Sur le téléphone, la mise à jour se fait sans rien demander : un téléphone qui a déjà une session et pas d'origine enregistrée adopte l'adresse de la construction, et ses jetons y sont rattachés (pas de déconnexion des utilisateurs actuels).

## 7. Sécurité, isolation et exigences produit

- Aucun identifiant ni jeton ne part avant que l'origine soit **confirmée** par l'utilisateur, ou qu'elle vienne de la construction.
- HTTPS obligatoire hors développement ; aucune exception de certificat.
- Les jetons d'une origine ne sont jamais envoyés à une autre (question 7).
- Un lien ne fait que préremplir : pas d'hameçonnage par un lien qui changerait de serveur en silence (question 8).
- Un identifiant d'appareil par installation (question 6).
- La vérification ne s'adresse qu'à l'adresse tapée : pas d'annuaire, aucun tiers (EP-13).
- Ce que MOB-07 ne ferme pas : dans une installation qui sert plusieurs écoles, le choix de l'école (I-12 → PLA-10).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Registre `14-reprendre-et-depasser.md` | | sans objet | Aucune ligne ne vise l'adresse de l'application (relu le 5 déc. : R9 et N2 parlent du QR code de l'appel, pas de l'installation) |
| EP-13 | aucun envoi vers un tiers | appliquée | Pas d'annuaire central ; la vérification ne s'adresse qu'à l'installation tapée |
| EP-18 | tous les contextes | appliquée | Le champ marche sans QR code ; le lien est un plus (§ 7 ter) |

Public servi d'abord : toutes les écoles. La fonction est neutre, sans pays ni type d'école.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | Sans objet : il n'utilise pas l'application ; rien ne change pour lui | |
| **B. Connexion lente ou coupée** | Une seule requête (`/api/etablissement`, quelques Ko, logo à part), délai de 10 s puis message « Installation injoignable, réessayez » ; le choix demande le réseau une fois, ensuite tout reste comme aujourd'hui | test du délai ; poids mesuré dans la PR |
| **C. Ce qu'a l'école** | C1 : le lien peut être projeté en QR code ; C2 : l'adresse, courte, s'écrit au tableau ou sur papier | |

## 7 quater. Règles d'interface (grille du § 9 de `regles-interface.md`)

Les règles sont sur `origin/doc/etude-planificateurs` jusqu'à la fusion de #345 (relues le 6 déc.). Ce que prévoit l'écran `installation.jsx` ; la grille remplie va dans la PR.

| N° | Point | Prévu |
|---|---|---|
| 1 | Une action principale | « Continuer », puis « Utiliser cette adresse » |
| 2 | Clavier, focus | Champ puis boutons dans l'ordre ; « Continuer » sur la touche Entrée du clavier |
| 3 | axe-core | Sans objet (application native) ; libellés vérifiés par les tests du point 4 |
| 4 | Nom accessible, sans la couleur | Logo avec le nom de l'école en `accessibilityLabel` ; erreurs écrites, pas seulement en rouge |
| 5 | Cibles | 48 px (`CIBLE_TACTILE`) |
| 6 | Glisser | Aucun glisser |
| 7 | Annuler, confirmer | Le choix de l'adresse est confirmé (il décide où partent les identifiants) ; « Modifier l'adresse » revient au champ, saisie gardée |
| 8 | Quatre états | Vérification en cours, échec (injoignable, pas Planner, HTTP), confirmation ; « vide » : bouton désactivé tant que le champ est vide |
| 9 | Messages | Chacun dit quoi faire et garde la saisie (questions 3 et 4) |
| 10 | Mots | Question 13 ; textes dans `i18n.js` |
| 11 | Attente | Indicateur dès 1 s ; à 10 s la vérification s'arrête avec « Réessayer », et « Arrêter » reste visible pendant l'attente |
| 12 | Petit écran, grands caractères | Défilement ; essai à la taille de texte la plus grande de l'émulateur |
| 13 | Droite à gauche | Styles `start` et `end`, pas `left` et `right` |
| 14 | Mesures | Temps de la vérification et poids de `/api/etablissement`, dans la PR |

## 8. Tests

1. `normaliserAdresse` : nom seul, majuscules, chemin, requête, `nom@`, port, `http://` refusé (sauf en développement), texte vide, texte invalide.
2. `verifierInstallation` : réponse Planner, réponse qui n'est pas Planner, erreur réseau, délai dépassé.
3. Jetons rattachés à une autre origine : effacés, et **aucun appel** n'est fait avec eux.
4. Lien reçu pendant une session vers une autre installation : ignoré.
5. Aucun fichier de `mobile/src` ne lit `EXPO_PUBLIC_API_URL` hors de `config.js`.
6. Essai sur l'émulateur (question 11) : la même construction se connecte à l'installation A, se déconnecte, change d'installation, puis se connecte à l'installation B ; captures dans la PR.
7. `expo lint`, tests du mobile, `expo export --platform android`.

## 9. Étapes de livraison

1. `config.js` dynamique : rien ne change à l'écran, tous les tests restent verts.
2. `installation.js` et ses tests.
3. Jetons rattachés à l'origine, identifiant d'appareil par installation.
4. Écran, lien, ligne sur la connexion, textes.
5. Essai des deux installations ; fichier du module ; fiche de session.

Un commit par étape.

## 10. Risques et retour arrière

- Un appel oublié lit encore l'ancienne adresse : le test 5 et la recherche des appelants (§ 2) le couvrent.
- Conflit avec MOB-11 dans `connexion.jsx` et `i18n.js` : question 12.
- Retour arrière : annuler les commits. Un téléphone revient à l'adresse de la construction ; l'origine enregistrée est ignorée.

## 11. Hors périmètre

- MOB-04 et PLA-10 (trouver son école par adresse ou par code ; choisir son école dans une installation), PLA-11 (un compte, plusieurs écoles).
- Afficher le lien et le QR code côté web (question 10).
- Les liens universels (`https://…` qui ouvrent l'application).
