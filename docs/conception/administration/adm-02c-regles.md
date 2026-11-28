# ADM-02c (MOT-13c) · L'onglet « Règles de génération » — plan court

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · chantier ouvert ; étape 3 sur 3 d'ADM-02 ; MOT-13c vient de [MOT](../../plan/modules/MOT-moteur.md) |
| Plan parent | [adm-02-configuration.md](adm-02-configuration.md), validé par le chef le 22 nov. (§ 4 réponses 6, 11, 12, 14, 16 à 18 ; § 5.6 ; § 6 bloc « ADM-02c » ; § 9 ; § 10) ; [mot-13-contraintes-declarees.md](../moteur-planification/mot-13-contraintes-declarees.md) |
| Conventions | celles du [plan court d'ADM-02b](adm-02b-configuration.md) : fonctions pures testées par `node --test`, textes chargés avec la page (`textes.js`), `i18n/index.js` non touché, `EnteteGestion` |
| Mission | `docs/plan/missions/adm-02.md` |
| Branche | `feat/adm-02c-regles`, depuis `origin/feat/adm-02b-configuration` (`756b821b`, 02b pas encore fusionnée) ; `git merge origin/main` dès sa fusion |
| Rédigé par | Claude Code (Opus 5.5), sous-agent du coordinateur, le 28 nov. 2026 |
| **Validé** | par le coordinateur le 28 nov., réponses 1 à 6, dont 2 par un champ `modifiable` (ajouté par `profil.js`, lu par le site, au lieu de l'élimination) ; écarts 1 à 6 acceptés |

## 1. Ce que l'étape livre

Le troisième onglet de `/gestion/configuration`, **« Règles de génération », placé en premier et ouvert par défaut** (réponse 4 ; réponse 1 du plan d'ADM-02b) :

1. **Le profil de l'école**, affiché, non modifiable (réponse 11) ;
2. **La liste « Déjà pris en compte »** : les 23 règles de `GET /contraintes/profil`, chacune avec son nom, sa phrase, son état (active, coupée, sans effet et pourquoi) et ce que l'école peut en faire : rien (fixée par Planner), un des **quatre choix** pour les six règles réglables (réponse 12), « Se règle dans Réglages » pour les deux plafonds, « Réglée par chaque enseignant » pour les deux vœux ;
3. **Les contraintes de l'école** en vigueur, avec leur phrase **composée par le site dans la langue de la personne** (réponse 6), et « Retirer » ;
4. **L'assistant « Ajouter une contrainte »** : six modèles, cibles, quand ou combien, nature et insistance, phrase en direct, « Vérifier » (refus sous leur champ, contradictions, contrôle de place), « Ajouter au brouillon » ;
5. **Le contrôle de place** pour la période proposée (en cours, sinon la suivante), modifiable, **avertissement, jamais refus** (réponse 14), dans l'assistant et dans l'aperçu.

Tous les changements vont au **brouillon d'ADM-02b** (`regles`, `contraintes`, `retirer`, déjà dans son corps) et passent par le même aperçu et le même « Appliquer ». L'aperçu et le détail de l'historique disent les règles et les contraintes dans la langue de la personne.

Critère de « terminé » de l'étape : point 6 du critère du plan parent, et les points 3, 7 et 8 pour l'onglet (refus sous le champ, trois clics depuis le menu, axe-core, français et anglais, EP-19) ; suites du site vertes, lint, `verifier-neutre`.

## 2. L'API telle que le code la sert (relevé du 28 nov., sur `756b821b`)

Toutes sous `/api/moteur`, `authenticateToken` et `requireAdmin` (`routes/moteurContraintesRoutes.js:7`, `routes/moteurValeursRoutes.js:8`).

| Appel | Forme réelle (le code fait foi) |
|---|---|
| `GET /contraintes/profil` (`moteurContraintesController.js:28-35`, `contraintes/profil.js:39-74`) | `{ date, profil, regles: [{ id, nom, description, famille, force, poids, poids_de_depart, origine, verrouillee, etat: active\|coupee\|sans_effet, raison, raison_code: aucune_valeur\|condition_non_remplie\|null, conditions: [{ parametre, op, attendu, actuelle }] }] }`. `profil` est un code (`universite`…). `nom`, `description` et `raison` sont en français. La liste ne dépend pas du profil : 23 règles (filtre `profil.js:43`) |
| `GET /reglages` (`moteurValeursController.js:54`, `valeurs/valeursDeLEcole.js:71-89`) | en plus de ce qu'ADM-02b lit : `regles: [{ id, choix: coupee\|peu\|normal\|beaucoup\|particulier, poids, poids_du_profil, choix_possibles }]` (les six réglables, `reglagesEcole.js:46-81`) |
| `GET /contraintes?date=` (`moteurContraintesController.js:23`, `contraintes/verification.js:37-58`) | `{ date, contraintes: [{ id_contrainte, id_version, gabarit, cibles: [{ type, id }], parametres, nature, insistance, poids, phrase, tenue_par_le_calcul, avertissements: [{ champ, code, message }] }] }`. **Aucun nom de cible** : le site les lit dans le référentiel |
| `GET /gabarits` (`moteurContraintesController.js:18`, `contraintes/gabarits.js:125-136`) | `[{ code, nom, description, natures, cibles, champs: [{ cle, type: jours\|heure\|choix\|entier\|matieres, valeurs?, min?, max?, obligatoire }], insistances, regles, tenu }]` |
| `POST /contraintes/verifier` (`moteurContraintesController.js:38`, `verification.js:65-101`) | corps `{ contraintes, id_periode?, date? }` → `{ date, contraintes: [{ index, contrainte, phrase, violations: [{ champ, code, message }], avertissements }], contradictions: [{ code, message, contraintes: [index], en_vigueur: [id_contrainte] }], place: null \| [{ type: groupe\|salle, id, besoin, libres, contraintes: [id_contrainte], contraintes_en_plus: [index], message }] }`. Rien n'est écrit ; `place` n'est calculé qu'avec `id_periode` |
| `POST /versions/apercu` (`moteurValeursController.js:82`, `valeurs/apercu.js:55-69`) | accepte `regles: [{ id, choix }]`, `contraintes`, `retirer`, `id_periode`. Rend en plus : pour une règle, `avant` et `apres` portent `choix` (`apercu.js:24-28`) et `effet: "prochaine_generation"` ; `contraintes` = la réponse de `/contraintes/verifier` (si des contraintes sont ajoutées) ; `retirees: [{ id_contrainte, phrase }]`. Les refus des contraintes sont **aussi** dans `violations`, avec `contrainte: index` (`versionsContraintes.js:30`) ou `retrait: id` (`:40-41`), ceux des règles avec `regle: id` (`valeursDeLEcole.js:57-59`). Le contrôle de place **n'entre pas** dans `peut_appliquer` |
| `POST /versions` avec `appliquer` (`moteurValeursController.js:73`, `versions.js:117-137`) | même corps ; 400 `REGLAGES_REFUSES`, 409 `VERSION_DEPASSEE` comme en 02b |
| `GET /versions/:id` (`valeurs/historique.js:54-76`) | `contraintes` et `retraits` portent `gabarit, cibles, parametres, nature, insistance` (le site compose la phrase) ; une ligne de règle n'a que `valeur` (`false` = coupée), `poids` ou `retiree` |

**Codes de refus d'une contrainte** (`contraintes/controle.js:33-104`, `cibles.js:50-67`, `versionsContraintes.js:40-41`) : `cibles_vides`, `cible_interdite`, `cibles_incompatibles`, `cible_inexistante`, `champ_manquant`, `champ_invalide`, `hors_liste`, `plage_inversee`, `matieres_communes`, `nature_interdite`, `insistance_interdite`, `borne_depassee`, `contrainte_introuvable` ; malformés : `gabarit_inconnu`, `champ_inconnu`, `cible_invalide`, `doublon`. Avertissement : `plage_sans_effet` (`controle.js:135`). Règles : `regle_non_reglable`, `choix_invalide`.

**Lu ailleurs, sans route nouvelle** : `filiereAPI`, `groupeAPI`, `coursAPI`, `salleAPI`, `enseignantAPI` (`getTous`), les rythmes = `regime` distincts de `creneauAPI.getTous` (comme `cibles.js:52`), les périodes de `calendrierAPI.getAnnees()`.

## 3. Fichiers

Dans `frontend/src/components/configuration/` sauf mention. Les `.js` purs sont testés par `npm run test:unit` ; les hooks ne font qu'appeler.

| Fichier | Rôle | Taille visée |
|---|---|---|
| `phrases.js` + `phrases.test.js` | `composerPhrase(contrainte, noms, t)` et `qui()` : la phrase dans la langue de `t`, listes par `Intl.ListFormat`, heures « 8 h » / « 8:00 » ; noms tirés du référentiel (`nomsDesCibles`), repli « groupe n° 12 » | 120 + 150 |
| `regles.js` + `regles.test.js` | `sorteDeRegle` (fixée, réglable, valeur, enseignant ; § 4.2), texte de la raison à partir de `raison_code` et `conditions`, clé de texte d'une règle | 70 + 90 |
| `contraintes.js` + `contraintes.test.js` | contrainte vide d'un modèle, « toute l'école » exclusive, contrainte complète ou non, natures permises (question 3), refus rangés par champ, texte d'un manque de place | 110 + 120 |
| `periodes.js` + `periodes.test.js` | `periodeProposee(annees, aujourdhui)` : celle qui contient le jour, sinon celle qui commence le plus tôt après, parmi les années actives ; sinon `null` ; nom « S2 · 2026-2027 » | 30 + 50 |
| `brouillon.js` + `.test.js` (modifiés) | actions `choisir` (un choix égal à celui en vigueur sort du brouillon), `ajouterContrainte`, `enleverContrainte`, `retirerEnVigueur`, `garderEnVigueur` ; `corpsDe` ôte la clé locale des contraintes et ajoute `id_periode` | 57 → 100 ; 68 → 120 |
| `refus.js` + `.test.js` (modifiés) | codes du § 2 ; `champ_invalide` et `hors_liste` dits selon le type du champ (bornes reçues de `/gabarits`) | 37 → 60 ; 43 → 70 |
| `configurationApi.js` (modifié) | `lireProfil()`, `lireContraintes()`, `lireGabarits()`, `verifierContraintes(corps)` | 28 → 40 |
| `useRegles.js` | profil, contraintes, modèles : chargés à la première ouverture de l'onglet ; `recharger()` après « Appliquer » | 70 |
| `useCibles.js` | listes du référentiel et périodes, une fois ; `noms` (Map) pour les phrases | 80 |
| `useAssistant.js` | état du formulaire, « Vérifier », résultat valable pour le contenu qui l'a produit (comme `useApercu`) | 90 |
| `OngletRegles.jsx` | profil, liste du profil, contraintes, bouton de l'assistant | 110 |
| `ListeDuProfil.jsx`, `ChoixRegle.jsx` | 23 lignes (cartes sous 600 px) ; les quatre choix en `ToggleButtonGroup` | 140, 60 |
| `ListeContraintes.jsx` | en vigueur et ajoutées au brouillon, « Retirer », « Garder », état vide | 120 |
| `AssistantContrainte.jsx`, `ChoixCibles.jsx`, `ChampsDuModele.jsx` | la fenêtre ; les cibles (`Autocomplete` multiple par type admis) ; les champs par type | 190, 110, 170 |
| `ResultatVerification.jsx` | refus restants, avertissements, contradictions, place : partagé par l'assistant et l'aperçu | 110 |
| `ChoixPeriode.jsx` | liste des périodes, la proposée choisie d'abord, « Pas de contrôle de place » | 50 |
| `FenetreApercu.jsx` (modifié) | nom traduit et choix des règles (avant → après) ; section des contraintes ajoutées et retirées (`ResultatVerification`) ; `ChoixPeriode` ; refus `contrainte`, `retrait`, `regle` rangés sous leur ligne, plus en double dans le bloc général | 122 → 175 |
| `useApercu.js` (modifié) | `id_periode` envoyé ; aperçu redemandé quand la période change | 102 → 110 |
| `DetailVersion.jsx` (modifié) | phrases composées, nom traduit des règles et leur choix (question 4) | 38 → 65 |
| `textes.js` (modifié) | fusionne `configuration.regles.{fr,en}.js` sous `configuration.regles` | 10 → 16 |
| `pages/gestion/ParametresPlanning.jsx` (modifié) | trois onglets, `regles` en premier et par défaut, période de la page, rechargement après « Appliquer » | 85 → 115 |
| `i18n/ressources/configuration.fr.js`, `.en.js` (modifiés) | onglet, choix, refus nouveaux | 116 → 150 chacun |
| `i18n/ressources/configuration.regles.fr.js`, `.en.js` (créés) | profils, règles, états, modèles, champs, cibles, phrases, place (§ 5) ; à part pour rester sous 300 lignes | 230 chacun |
| `frontend/tests/parcours/configurationRegles.spec.cjs` (créé) | § 6 | 240 |
| `frontend/tests/parcours/configuration.spec.cjs` (modifié) | l'onglet par défaut change : `ouvrir()` va à `?onglet=reglages` ; le test des trois clics passe par l'onglet « Réglages » | +4 |

Charte d'UIX-10b : `EnteteGestion`, `StateChip`, `EmptyState` (lus, jamais modifiés) ; aucune couleur en dur ; marges logiques. **Rien du serveur**, sauf si les questions 1 et 4 sont acceptées.

## 4. Comportement

### 4.1 Profil

En tête de l'onglet : « Profil de l'école : Université et école d'ingénieurs », et l'aide qui dit qu'il ne se change pas ici (réponse 11). Le nom vient de `profils.<code>` ; un code inconnu s'affiche tel quel.

### 4.2 Liste « Déjà pris en compte »

Une ligne par règle de `GET /contraintes/profil`, dans l'ordre du serveur : nom et phrase (textes du site par identifiant, repli sur `nom` et `description` du serveur pour une règle que le site ne connaît pas encore), pastille d'état, puis selon `sorteDeRegle` :

| Sorte | Comment le site la reconnaît | Ce qui est montré |
|---|---|---|
| fixée | `verrouillee` | pastille « Fixée par Planner » |
| réglable | son `id` est dans `regles` de `GET /reglages` (réponse 16 : rien de recopié) | les choix de `choix_possibles` ; « Réglage particulier » montré, non choisissable, si `choix === "particulier"` |
| valeur | son `id` est dans `reglages` de `GET /reglages` (les deux plafonds) | lien « Se règle dans Réglages » (`?onglet=reglages`) |
| enseignant | ni verrouillée, ni réglable, ni l'un des cinq réglages : aujourd'hui les deux vœux (niveau « personne ») | « Réglée par chaque enseignant », lien vers `/gestion/enseignants` |

« Sans effet » dit sa raison dans la langue de la personne : `aucune_valeur`, ou une phrase par condition de `conditions` (nom du paramètre, opérateur, valeur attendue, valeur actuelle ; deux paramètres servent de condition : `ETA.TAILLE.CAMPUS`, `MAT.VOL.MODALITE`). Repli : `raison` du serveur.

Un choix changé va au brouillon (`regles`), avec la pastille « Changé dans le brouillon » d'ADM-02b ; choisir celui en vigueur l'en retire. Aucune requête pendant la saisie (EP-18).

### 4.3 Contraintes de l'école

La liste des contraintes en vigueur aujourd'hui (`GET /contraintes`) : phrase composée, pastille « Obligatoire » ou « Souhait · {insistance} », avertissements (`plage_sans_effet`). « Retirer » met l'`id_contrainte` dans `retirer` ; la ligne montre alors « Retirée dans le brouillon » et « Garder ». Les contraintes ajoutées au brouillon suivent, avec « Ajoutée dans le brouillon » et « Retirer du brouillon ». État vide : « Aucune contrainte pour l'instant ». Une contrainte d'une version à venir n'est pas dans cette liste : l'historique la montre (« Prévue le … »).

### 4.4 L'assistant « Ajouter une contrainte »

Une fenêtre (plein écran sous 600 px), un seul formulaire, de haut en bas :

1. **Modèle** : six cartes (nom, description, exemple), dans l'ordre de `GET /gabarits` ;
2. **Qui** : un champ par type de cible admis par le modèle (`cibles` du modèle), options du référentiel seulement (R-8) ; « Toute l'école » est une case qui vide et grise les autres ;
3. **Quand ou combien** (`ChampsDuModele`, par type) : `jours` (sept cases), `heure` (champ `type="time"`, HH:MM), `choix` (liste des `valeurs`), `entier` (bornes `min` et `max` reçues), `matieres` (`Autocomplete` multiple) ;
4. **Nature**, si le modèle en a deux : « Obligatoire » ou « Souhait » ; **insistance** d'un souhait : Peu, Normal (par défaut), Beaucoup, Indispensable ;
5. **La phrase**, composée en direct dès que le modèle est complet ;
6. **Période du contrôle de place** (`ChoixPeriode`), la proposée d'abord ;
7. « **Vérifier** » : `POST /contraintes/verifier` avec la contrainte, `id_periode` et la date du jour à l'école. Les refus vont **sous leur champ** (par `champ`) ; avertissements, contradictions (citant les phrases du site, par `contraintes` et `en_vigueur`) et manques de place s'affichent sous le formulaire, en avertissement ;
8. « **Ajouter au brouillon** » : actif quand la dernière vérification du contenu actuel n'a aucun refus (question 5) ; les avertissements, place comprise, n'empêchent rien (réponse 14).

### 4.5 Contrôle de place (réponse 14)

La page tient **une période**, proposée à l'ouverture par `periodeProposee` à partir de `aujourdhui` de `GET /reglages` (jamais la date du navigateur), modifiable dans l'assistant et dans l'aperçu (même état). Sans période proposée : « Aucune période en cours ni à venir : le contrôle de place n'est pas fait. » L'aperçu envoie `id_periode` ; les manques s'affichent en avertissement ; « Appliquer » ne dépend que de `peut_appliquer`, que la place ne touche pas (`apercu.js:68`). Un manque se dit : « Le groupe {nom} : {besoin} créneaux nécessaires par semaine, il en reste {libres} à cause de « … ». Retirez ou réduisez l'une de ces contraintes. » (salle : « Les salles de type « … » »). Voir la question 1 pour ce que les données ne portent pas.

### 4.6 Aperçu et historique

- **Aperçu** : une règle : nom traduit, « Avant : Normal → Après : Coupée », « S'applique à la prochaine génération. » ; contraintes ajoutées : phrase, refus sous la ligne (par `index`), avertissements ; retirées : « Retirée : » et la phrase composée (contrainte trouvée dans la liste en vigueur par `id_contrainte`, sinon la phrase du serveur) ; contradictions et place.
- **Historique** (`DetailVersion`) : « Contrainte ajoutée : » et « Contrainte retirée : » avec la phrase composée ; une ligne de règle : nom traduit et choix (question 4).

## 5. Textes nouveaux (FR · EN)

Clés sous `configuration.` ; ceux du § 5.2 à 5.6 dans `configuration.regles.*.js`, sous `configuration.regles.`. Interface neutre : groupe, enseignant, séance, matière, période, campus ; jamais « classe », « module » ni « semestre » (le catalogue écrit « Une classe n'a qu'un cours à la fois » et « CM avant TD et TP du même module » : le site a ses propres textes).

### 5.1 Onglet, choix, refus (`configuration.fr.js`, `.en.js`)

| Clé | Français | Anglais |
|---|---|---|
| `onglets.regles` | Règles de génération | Generation rules |
| `choix.coupee`, `.peu`, `.normal`, `.beaucoup` | Coupée · Peu · Normal · Beaucoup | Off · A little · Normal · A lot |
| `choix.particulier`, `choix.libelle` | Réglage particulier · Importance de la règle | Custom setting · Importance of the rule |
| `apercu.periode`, `apercu.retiree`, `apercu.ajoutee` | Période du contrôle de place · Retirée : {{phrase}} · Ajoutée : {{phrase}} | Period for the room check · Removed: {{phrase}} · Added: {{phrase}} |
| `refus.cibles_vides` | Choisissez au moins une cible. | Choose at least one target. |
| `refus.cible_interdite` | Ce modèle ne s'applique pas à cette sorte de cible. | This template does not apply to this kind of target. |
| `refus.cibles_incompatibles` | « Toute l'école » ou une salle ne se combine pas avec une autre sorte de cible : déclarez une contrainte à part. | “The whole school” or a room cannot be combined with another kind of target: declare a separate constraint. |
| `refus.cible_inexistante` | Cette cible n'existe plus : choisissez-en une autre. | This target no longer exists: choose another one. |
| `refus.champ_manquant` | Ce champ est à remplir. | This field is required. |
| `refus.champ_invalide.jours`, `.heure`, `.entier`, `.matieres` | Choisissez au moins un jour. · Saisissez une heure. · Saisissez un nombre entier de {{min}} à {{max}}. · Choisissez au moins une matière. | Choose at least one day. · Enter a time. · Enter a whole number from {{min}} to {{max}}. · Choose at least one subject. |
| `refus.hors_liste` | Choisissez une valeur de la liste. | Choose a value from the list. |
| `refus.plage_inversee` | L'heure de fin doit venir après l'heure de début. | The end time must come after the start time. |
| `refus.matieres_communes` | Une même matière ne peut pas être des deux côtés. | The same subject cannot be on both sides. |
| `refus.nature_interdite` | Ce modèle ne peut pas être obligatoire avec ces réglages. | This template cannot be required with these settings. |
| `refus.insistance_interdite` | Une contrainte obligatoire n'a pas d'insistance. | A required constraint has no priority level. |
| `refus.contrainte_introuvable` | Cette contrainte n'est plus en vigueur : rechargez la page. | This constraint is no longer in force: reload the page. |
| `refus.regle_non_reglable`, `refus.choix_invalide` | Cette règle ne se règle pas depuis votre école. · Ce choix n'existe pas pour cette règle. | This rule cannot be set by your school. · This choice does not exist for this rule. |

`gabarit_inconnu` et `champ_inconnu` rejoignent la famille `mal_forme` ; `borne_depassee` garde son texte d'ADM-02b.

### 5.2 Profil, états, sortes

| Clé | Français | Anglais |
|---|---|---|
| `profil.titre`, `profil.aide` | Profil de l'école : {{profil}} · Le profil donne à votre école ses règles et ses valeurs de départ. Il ne se change pas ici : demandez-le à l'équipe Planner. | School profile: {{profil}} · The profile gives your school its rules and starting values. It cannot be changed here: ask the Planner team. |
| `profils.primaire`, `.college`, `.lycee`, `.universite`, `.formation` | Primaire · Collège · Lycée · Université et école d'ingénieurs · École privée et centre de formation | Primary school · Lower secondary school · Upper secondary school · University and engineering school · Private school and training centre |
| `liste.titre`, `liste.intro` | Déjà pris en compte · Ce que le calcul des emplois du temps applique déjà, sans rien saisir. | Already taken into account · What timetable generation already applies, with nothing to enter. |
| `etat.active`, `.coupee`, `.sans_effet` | Active · Coupée · Sans effet | Active · Off · No effect |
| `sorte.fixee`, `.valeur`, `.enseignant` | Fixée par Planner · Se règle dans Réglages · Réglée par chaque enseignant | Set by Planner · Set in Settings · Set by each teacher |
| `sorte.voirEnseignants` | Voir les enseignants | See teachers |
| `raison.aucune_valeur` | Aucune valeur n'est renseignée. | No value is entered. |
| `raison.condition` | Il faut {{op}} {{attendu}} ({{parametre}}) ; votre école : {{actuelle}}. | It needs {{op}} {{attendu}} ({{parametre}}); your school: {{actuelle}}. |
| `raison.op` `>=`, `<=`, `=`, `!=` | au moins · au plus · exactement · autre chose que | at least · at most · exactly · something other than |
| `raison.parametres.ETA_TAILLE_CAMPUS`, `.MAT_VOL_MODALITE` | nombre de campus · modalité des séances | number of campuses · session mode |
| `raison.valeurs.presentiel`, `.distanciel`, `.hybride`, `.rien` | en présentiel · à distance · hybride · rien | on site · remote · hybrid · nothing |

### 5.3 Les 23 règles (`regles.<identifiant, points en « _ »>.nom` / `.phrase`)

| Identifiant | Français : nom · phrase | Anglais : nom · phrase |
|---|---|---|
| `GRP.REGLE.CONFLIT` | Un groupe n'a qu'une séance à la fois · Aucun groupe n'a deux séances en même temps, sous-groupes compris. | One session at a time per group · No group has two sessions at the same time, subgroups included. |
| `MAT.REGLE.DUREE` | Durée de séance correcte · Chaque séance dure entre la durée minimale et la durée maximale prévues. | Correct session length · Each session lasts between the planned minimum and maximum length. |
| `MAT.REGLE.JOURS_DIFFERENTS` | Séances sur des jours différents · Deux séances d'un même enseignement évitent le même jour. | Sessions on different days · Two sessions of the same course avoid the same day. |
| `MAT.REGLE.CO_INTERVENTION` | Co-enseignants présents ensemble · Tous les enseignants d'une séance y sont en même temps. | Co-teachers together · All the teachers of a session are there at the same time. |
| `ENS.CHARGE.MAX_H_JOUR` | Heures par jour · enseignant · Un enseignant ne dépasse pas son plafond d'heures par jour. | Hours per day · teacher · A teacher never exceeds the daily hours limit. |
| `ENS.REGLE.CONFLIT` | Un enseignant n'a qu'une séance à la fois · Aucun enseignant n'a deux séances en même temps, co-enseignement compris. | One session at a time per teacher · No teacher has two sessions at the same time, co-teaching included. |
| `ENS.REGLE.INDISPONIBLE` | Enseignant disponible · Aucune séance sur un créneau où l'enseignant est indisponible, ni hors des créneaux déclarés par un vacataire. | Teacher available · No session on a slot where the teacher is unavailable, nor outside the slots an hourly-paid teacher declared. |
| `SAL.REGLE.CONFLIT` | Une salle n'accueille qu'une séance à la fois · Aucune salle n'est occupée deux fois en même temps. | One session at a time per room · No room is booked twice at the same time. |
| `SAL.REGLE.CAPACITE` | Capacité suffisante · L'effectif du groupe ne dépasse pas la capacité de la salle. | Enough seats · The group's size never exceeds the room's capacity. |
| `SAL.REGLE.TYPE` | Type de salle respecté · Une séance qui demande un type de salle n'a lieu que dans ce type. | Room type respected · A session that needs a room type only takes place in that type. |
| `SAL.REGLE.EQUIPEMENTS` | Équipements présents · La salle a tous les équipements demandés. | Equipment available · The room has all the requested equipment. |
| `SAL.REGLE.REQUISE` | Salle requise en présentiel · Une séance en présentiel a toujours une salle. | Room required on site · An on-site session always has a room. |
| `SAL.REGLE.DISTANCIEL_SANS_SALLE` | Pas de salle à distance · Une séance à distance ne bloque aucune salle. | No room for remote sessions · A remote session never takes up a room. |
| `SAL.REGLE.TAILLE_ADAPTEE` | Salle à la taille du groupe · Le calcul évite les grandes salles pour les petits groupes. | Room sized to the group · Generation avoids large rooms for small groups. |
| `HOR.REGLE.GRILLE_RYTHME` | Grille du rythme · Une séance reste sur les créneaux de la grille de son rythme. | Study mode grid · A session stays on the slots of its study mode's grid. |
| `HOR.REGLE.MAX_H_JOUR_GROUPE` | Heures par jour · groupe · Un groupe ne dépasse pas son plafond d'heures par jour. | Hours per day · group · A group never exceeds the daily hours limit. |
| `HOR.REGLE.TROUS` | Éviter les trous · Pas de créneau vide entre deux séances d'un groupe ; la pause de midi n'en est pas un. | Avoid gaps · No empty slot between two sessions of a group; the lunch break does not count. |
| `HOR.REGLE.CHANGEMENT_SALLE` | Éviter les changements de salle · Deux séances qui se suivent restent dans la même salle. | Avoid room changes · Two back-to-back sessions stay in the same room. |
| `HOR.REGLE.UN_CAMPUS_PAR_JOUR` | Un seul campus par jour · Un groupe reste sur un seul campus dans sa journée. | One campus per day · A group stays on one campus for the day. |
| `PED.PROG.CM_AVANT_TD` | Cours avant TD et TP · Dans la semaine, le cours magistral d'une matière passe avant ses TD et TP. | Lecture before tutorials and labs · Within the week, a subject's lecture comes before its tutorials and labs. |
| `LOG.REGLE.TRAJET_REALISABLE` | Temps de trajet réalisable · Deux séances sur deux campus laissent le temps du trajet. | Travel time allowed · Two sessions on two campuses leave time to travel. |
| `PRF.ENS.CRENEAUX_PREFERES` | Créneaux préférés · Le calcul favorise les créneaux qu'un enseignant préfère. | Preferred slots · Generation favours the slots a teacher prefers. |
| `PRF.ENS.CRENEAUX_EVITER` | Créneaux à éviter · Le calcul évite les créneaux qu'un enseignant demande d'éviter. | Slots to avoid · Generation avoids the slots a teacher asks to avoid. |

### 5.4 Contraintes, assistant, modèles

| Clé | Français | Anglais |
|---|---|---|
| `contraintes.titre`, `.intro` | Contraintes de l'école · Ce que votre école demande en plus, écrit à partir de six modèles. | School constraints · What your school asks for on top, written from six templates. |
| `contraintes.vide.titre` / `.description` | Aucune contrainte pour l'instant / Ajoutez-en une à partir d'un modèle : une plage interdite, un plafond par jour… | No constraints yet / Add one from a template: a blocked time, a daily limit… |
| `contraintes.ajouter`, `.retirer`, `.garder`, `.retireeBrouillon`, `.ajouteeBrouillon` | Ajouter une contrainte · Retirer · Garder · Retirée dans le brouillon · Ajoutée dans le brouillon | Add a constraint · Remove · Keep · Removed in the draft · Added in the draft |
| `contraintes.obligatoire`, `.souhait` | Obligatoire · Souhait · {{insistance}} | Required · Wish · {{insistance}} |
| `contraintes.pasTenue` | Pas encore appliquée par le calcul | Not yet applied by generation |
| `assistant.titre`, `.modele`, `.qui`, `.quand`, `.nature`, `.insistance`, `.phrase` | Ajouter une contrainte · Modèle · Qui · Quand ou combien · Nature · Insistance · La phrase | Add a constraint · Template · Who · When or how much · Type · Priority · The sentence |
| `assistant.verifier`, `.ajouter`, `.fermer`, `.verifie`, `.aVerifier` | Vérifier · Ajouter au brouillon · Fermer · Aucun refus : vous pouvez l'ajouter au brouillon. · Vérifiez la contrainte avant de l'ajouter. | Check · Add to the draft · Close · No refusal: you can add it to the draft. · Check the constraint before adding it. |
| `natures.impossible`, `.souhait` | Obligatoire : jamais enfreinte · Souhait : le calcul la suit autant qu'il le peut | Required: never broken · Wish: generation follows it as far as it can |
| `insistances.peu`, `.normal`, `.beaucoup`, `.indispensable` | Peu · Normal · Beaucoup · Indispensable | A little · Normal · A lot · Essential |
| `cibles.ecole`, `.rythme`, `.filiere`, `.groupe`, `.matiere`, `.enseignant`, `.salle` | Toute l'école · Rythmes · Filières · Groupes · Matières · Enseignants · Salles | The whole school · Study modes · Programs · Groups · Subjects · Teachers · Rooms |
| `champs.jours`, `.debut`, `.fin`, `.moment`, `.quoi`, `.seuil`, `.ecart_jours`, `.matieres_a`, `.matieres_b`, `.relation` | Jours · De · À · Moment · Ce qui est plafonné · Au plus, par jour · Écart minimal, en jours · Premières matières · Secondes matières · Relation | Days · From · To · Time of day · What is limited · At most, per day · Minimum gap, in days · First subjects · Second subjects · Relation |
| `valeurs.matin`, `.apres_midi`, `.pas_en_fin_de_journee` | Plutôt le matin · Plutôt l'après-midi · Pas en fin de journée | Preferably in the morning · Preferably in the afternoon · Not at the end of the day |
| `valeurs.heures`, `.seances`, `.seances_a_la_suite` | Heures de cours · Séances · Séances à la suite | Hours of sessions · Sessions · Sessions in a row |
| `valeurs.en_meme_temps`, `.jamais_le_meme_jour`, `.jamais_a_la_suite` | En même temps · Jamais le même jour · Jamais à la suite | At the same time · Never on the same day · Never back to back |
| `jours.lundi` … `.dimanche` | lundi · mardi · mercredi · jeudi · vendredi · samedi · dimanche | Monday · Tuesday · Wednesday · Thursday · Friday · Saturday · Sunday |

Modèles (`modeles.<code>.nom` / `.description` / `.exemple`) :

| Code | Français | Anglais |
|---|---|---|
| `plage_interdite` | Plage interdite / Aucune séance pour ces cibles sur cette plage, chaque semaine. / Pas de cours pour toute l'école le vendredi, de 12 h à 14 h. | Blocked time / No session for these targets in this time range, every week. / No sessions for the whole school on Friday, from 12:00 to 14:00. |
| `plage_a_eviter` | Plage à éviter / Le calcul évite cette plage pour ces cibles, autant qu'il le peut. / Éviter les cours pour toute l'école le samedi, de 14 h à 18 h. | Time to avoid / Generation avoids this time range for these targets as far as it can. / Avoid sessions for the whole school on Saturday, from 14:00 to 18:00. |
| `moment_de_la_journee` | Moment de la journée / Placer ces séances plutôt le matin, plutôt l'après-midi, ou loin de la fin de journée. / Les cours de Mathématiques : plutôt le matin. | Time of day / Place these sessions preferably in the morning, in the afternoon, or away from the end of the day. / Mathematics sessions: preferably in the morning. |
| `plafond_par_jour` | Plafond par jour / Pas plus d'heures, de séances ou de séances à la suite dans une même journée. / Pas plus de 2 séances à la suite par jour pour un enseignant. | Daily limit / No more hours, sessions or sessions in a row in one day. / No more than 2 sessions in a row per day for a teacher. |
| `repartition` | Répartition dans la semaine / Les séances d'une matière sur des jours différents, avec un écart minimal en jours. / Les cours d'Anglais : au moins 2 jours d'écart entre deux séances. | Spread over the week / A subject's sessions on different days, with a minimum gap in days. / English sessions: at least 2 days between two sessions. |
| `ensemble_ou_separe` | Ensemble ou séparé / Deux listes de matières en même temps, jamais le même jour, ou jamais à la suite. / Espagnol et Allemand en même temps. | Together or apart / Two lists of subjects at the same time, never on the same day, or never back to back. / Spanish and German at the same time. |

### 5.5 La phrase composée par le site (réponse 6, `phrase.*`)

Le français reproduit **mot pour mot** `contraintes/phrases.js` (test § 6) ; seule différence voulue : un rythme est nommé par son libellé (`ref.regimes`, « Formation initiale ») au lieu de son code.

| Morceau | Français | Anglais |
|---|---|---|
| `qui.ecole` | toute l'école | the whole school |
| `qui.rythme_one` / `_other` | le rythme « {{noms}} » / les rythmes {{noms}} (chacun entre « ») | study mode “{{noms}}” / study modes {{noms}} (each in “ ”) |
| `qui.filiere_one` / `_other` | la filière {{noms}} / les filières {{noms}} | program {{noms}} / programs {{noms}} |
| `qui.groupe_one` / `_other` | le groupe {{noms}} / les groupes {{noms}} | group {{noms}} / groups {{noms}} |
| `qui.enseignant` | {{noms}} | {{noms}} |
| `qui.salle_one` / `_other` | la salle {{noms}} / les salles {{noms}} | room {{noms}} / rooms {{noms}} |
| `qui.cours`, `qui.coursPour` | les cours de {{matieres}} · {{cours}} pour {{reste}} | {{matieres}} sessions · {{cours}} for {{reste}} |
| `qui.inconnu` | {{type}} n° {{id}} | {{type}} no. {{id}} |
| `jour`, `jours` | le {{jour}} · {{liste}} | {{jour}} · on {{liste}} |
| `heure`, `heureMinutes` | {{h}} h · {{h}} h {{mm}} | {{h}}:00 · {{h}}:{{mm}} |
| `plage` | {{jours}}, de {{debut}} à {{fin}} | {{jours}}, from {{debut}} to {{fin}} |
| `plage_interdite` | Pas de cours pour {{qui}} {{plage}}. | No sessions for {{qui}} {{plage}}. |
| `plage_a_eviter` | Éviter les cours pour {{qui}} {{plage}}. | Avoid sessions for {{qui}} {{plage}}. |
| `moment.matin`, `.apres_midi`, `.pas_en_fin_de_journee` | {{Qui}} : plutôt le matin. · {{Qui}} : plutôt l'après-midi. · {{Qui}} : pas en fin de journée. | {{Qui}}: preferably in the morning. · {{Qui}}: preferably in the afternoon. · {{Qui}}: not at the end of the day. |
| `plafond` | Pas plus de {{quoi}} par jour pour {{qui}}. | No more than {{quoi}} per day for {{qui}}. |
| `quoi.heures_one/_other` | {{count}} heure de cours / {{count}} heures de cours | {{count}} hour of sessions / {{count}} hours of sessions |
| `quoi.seances_one/_other` | {{count}} séance / {{count}} séances | {{count}} session / {{count}} sessions |
| `quoi.seances_a_la_suite_one/_other` | {{count}} séance à la suite / {{count}} séances à la suite | {{count}} session in a row / {{count}} sessions in a row |
| `repartition.memeJour`, `repartition.ecart` | {{Qui}} : des séances sur des jours différents. · {{Qui}} : au moins {{count}} jours d'écart entre deux séances. | {{Qui}}: sessions on different days. · {{Qui}}: at least {{count}} days between two sessions. |
| `ensemble.en_meme_temps`, `.jamais_le_meme_jour`, `.jamais_a_la_suite` | {{a}} et {{b}} en même temps{{pour}}. · Jamais {{a}} et {{b}} le même jour{{pour}}. · Jamais {{a}} et {{b}} à la suite{{pour}}. | {{a}} and {{b}} at the same time{{pour}}. · Never {{a}} and {{b}} on the same day{{pour}}. · Never {{a}} and {{b}} back to back{{pour}}. |
| `ensemble.pour` | (vide pour toute l'école) « pour {{qui}} » précédé d'une espace | (empty for the whole school) “for {{qui}}” preceded by a space |
| `inconnu` | Contrainte d'un modèle inconnu. | Constraint from an unknown template. |

`{{Qui}}` : `qui` avec une majuscule. Les listes (« a, b et c », « a, b, and c ») viennent d'`Intl.ListFormat` dans la langue de la personne.

### 5.6 Vérification, place, contradictions

| Clé | Français | Anglais |
|---|---|---|
| `verification.plage_sans_effet` | Aucun cours n'est prévu sur cette plage dans la grille : cette contrainte est sans effet. | No session is planned in this time range in the grid: this constraint has no effect. |
| `verification.contradiction` | « {{a}} » et « {{b}} » se contredisent. | “{{a}}” and “{{b}}” contradict each other. |
| `place.titre`, `place.aucunePeriode`, `place.sansControle` | Contrôle de place · Aucune période en cours ni à venir : le contrôle de place n'est pas fait. · Pas de contrôle de place | Room check · No current or upcoming period: the room check is not done. · No room check |
| `place.aide` | Un avertissement : vous pouvez appliquer quand même, mais la génération refusera tant que la place manque. | A warning: you can still apply, but generation will refuse while space is missing. |
| `place.groupe`, `place.salle` | Le groupe {{nom}} · Les salles de type « {{nom}} » | Group {{nom}} · Rooms of type “{{nom}}” |
| `place.manque` | {{qui}} : {{besoin}} créneaux nécessaires par semaine, il en reste {{libres}} à cause de {{causes}}. Retirez ou réduisez l'une de ces contraintes. | {{qui}}: {{besoin}} slots needed per week, {{libres}} left because of {{causes}}. Remove or reduce one of these constraints. |
| `place.ok` | Assez de place pour la période choisie. | Enough space for the chosen period. |

## 6. Tests

**Unitaires** (`npm run test:unit`, i18next réel chargé avec les fichiers de textes) :
- `phrases.test.js` : les **huit exemples recopiés de `backend/tests/utils/contraintesDeclarees.test.js`** (« MOT-13a : les phrases »), sortie française **égale** à celle du serveur ; les mêmes en anglais ; pluriels (seuil 1 et 6, écart 1 et 2) ; rythme par son libellé ; cible inconnue (repli « groupe n° 12 ») ; modèle inconnu ;
- `regles.test.js` : les quatre sortes (dont les vœux), raison `aucune_valeur`, une et deux conditions (campus, modalité), repli sur `raison` ;
- `contraintes.test.js` : « toute l'école » exclusive, contrainte incomplète, natures permises (cas des tests serveur de `natureAdmise`), refus rangés par champ, texte d'un manque ;
- `periodes.test.js` : période en cours, suivante, année inactive écartée, aucune ;
- `brouillon.test.js` (ajouts) : choix égal à celui en vigueur retiré, ajout et retrait d'une contrainte, retrait d'une contrainte en vigueur et « Garder », compte, corps sans clé locale avec `id_periode` ;
- `refus.test.js` (ajouts) : codes nouveaux, `champ_invalide` selon le type.

Chaque test pur est montré **mordant** (une version fautive dans mon dossier, puis remise), comme en 02b.

**Parcours `configurationRegles.spec.cjs`** (base partagée ; passe après `configuration.spec.cjs` et avant `generation.spec.cjs`) :
1. menu « Configuration » (depuis l'application « Établissement ») : l'onglet « Règles de génération » est choisi ; le profil lu par l'API est nommé ; autant de lignes que de règles rendues par `GET /contraintes/profil` ; « Un groupe n'a qu'une séance à la fois » porte « Fixée par Planner » ; un choix est atteint au deuxième clic depuis le menu ; axe-core ;
2. couper « Éviter les trous » : barre « 1 changement » ; aperçu « Avant : Normal → Après : Coupée » et « S'applique à la prochaine génération. » ; « Appliquer » ; la ligne montre « Coupée » ;
3. assistant, plage interdite sur le groupe « 4A GEN » du lundi au samedi, de 8 h à 20 h : phrase en direct ; fin avant début → refus **sous le champ « À »**, « Ajouter » inactif ; corrigée, période « S2 · 2026-2027 » choisie : « Vérifier » rend le **manque de place** en avertissement, « Ajouter au brouillon » actif ; l'aperçu montre la contrainte et le manque, **« Appliquer » reste actif** ; puis « Tout effacer » (rien n'est appliqué : la génération qui suit n'en est pas gênée) ;
4. une plage à éviter créée et appliquée par l'API : la liste la montre ; « Retirer » ; aperçu « Retirée : … » ; « Appliquer » ; elle n'est plus dans la liste ; l'historique montre « Contrainte retirée : … » ;
5. en anglais, à 390 px, thème sombre : onglet « Generation rules », règles et phrase de l'assistant en anglais (« No sessions for group 4A GEN on Monday, … »), axe-core sur l'onglet et sur l'assistant, aucun défilement horizontal.

**Remise en état** (`afterEach`, comme 02b) : au départ, `version_courante`, les choix de `GET /reglages` et les `id_contrainte` de `GET /contraintes` sont lus ; à la fin, les brouillons créés sont abandonnés et les versions appliquées depuis le départ annulées **de la plus récente à la plus ancienne** (inverses exclus) ; puis le test **vérifie** que les choix des six règles, les contraintes en vigueur et les cinq réglages sont ceux du départ. Joué deux fois de suite sur la même base (`--repeat-each=2`), et montré mordant.

`configuration.spec.cjs` : `ouvrir()` va à `?onglet=reglages`, et le test des trois clics clique l'onglet « Réglages » (menu, onglet, champ).

## 7. Mesure EP-19, étapes, retour arrière

**EP-19** : `npm run build` sur `756b821b` (avant) puis à la fin ; gzip de `index.html`, du point d'entrée, de ses `modulepreload` et de sa feuille de style (comme 02b), et du morceau de la page ; script hors du dépôt. Attendu : premier chargement inchangé (textes et composants dans le morceau de la page, chargé à la demande) ; les deux chiffres dans la fiche de session et la PR.

**Étapes** (un commit chacune) : 1. ce plan, seul, puis sa ligne « Validé » ; 2. mesure « avant », fonctions pures et leurs tests, client ; 3. onglet, liste du profil, choix, contraintes, textes ; 4. assistant, vérification, place, aperçu, historique ; 5. parcours, mesure « après », suites, lint, `verifier-neutre`, fichiers des modules ADM et MOT (ce qui existe), ligne du plan dans `docs/conception/README.md`, fiche de session. `git merge origin/main` dès la fusion d'ADM-02b.

**Retour arrière** : revenir sur les commits de l'étape (le site seul) : la page reprend ses deux onglets. Rien du serveur ni des données ne change ; une contrainte appliquée depuis l'onglet reste une version, qui s'annule depuis l'historique.

## 8. Écarts avec le plan parent, et questions

**Écarts (précisions au code, à confirmer)** :
1. les textes des règles sont ceux du site, par identifiant : le catalogue écrit « Une classe n'a qu'un cours à la fois » et « … du même module », mots exclus de l'interface ; repli sur le nom du serveur pour une règle inconnue du site ;
2. les tests du site sont des `.test.js` de `node --test` à côté de leur fichier (comme 02b), pas `__tests__/phrases.test.js` ;
3. fichiers en plus pour tenir les tailles : `regles.js`, `contraintes.js`, `periodes.js`, `useRegles.js`, `useAssistant.js`, `ChoixRegle.jsx`, `ChoixCibles.jsx`, `ResultatVerification.jsx`, `ChoixPeriode.jsx`, `configuration.regles.{fr,en}.js` ; et des fichiers d'ADM-02b modifiés (`brouillon.js`, `refus.js`, `configurationApi.js`, `useApercu.js`, `FenetreApercu.jsx`, `DetailVersion.jsx`, `textes.js`, la page, `configuration.spec.cjs`), tous dans le périmètre de la fiche ;
4. EP-2 se compte **depuis le menu** (critère 7 validé : « trois clics au plus depuis le menu ») : menu, onglet « Réglages », champ = 3 ; menu, choix d'une règle = 2. Le parcours d'ADM-02b comptait aussi le lanceur ; il suit maintenant le critère ;
5. un rythme est nommé par son libellé (« Formation initiale ») et non par son code, comme le fait le serveur ;
6. le § 5.6 du plan parent dit « lien vers les disponibilités et les vœux » : `/disponibilites` est réservé aux enseignants ; le lien mène à `/gestion/enseignants`.

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Un manque de place porte `type`, `id`, `besoin`, `libres`, `contraintes`, mais pas la partie visée (« Les cours de X du groupe Y », `place.js:80-88`) ni « et des disponibilités des enseignants » (`parDisponibilites`, perdu par `avantGeneration.js:40-44`). Le site ne peut pas les dire en anglais | **Ajouter deux champs en données**, `matieres: [id_cours]` (vide pour tout le groupe) et `par_disponibilites`, dans `place.js` et `avantGeneration.js` (une ligne chacun, plus un cas de test serveur) : hors du périmètre de la fiche (`services/moteur/contraintes/`), comme l'extension de `profil.js` (réponse 17). Sinon : phrase du site sans ces deux nuances, et la phrase française du serveur en aide | coordinateur |
| 2 | Les vœux (niveau « personne ») ne sont pas marqués par `GET /contraintes/profil` | Les reconnaître **par élimination** (ni verrouillés, ni réglables, ni l'un des cinq réglages), dans `sorteDeRegle`, testé ; limite écrite : une règle nouvelle de ce genre serait montrée « réglée par chaque enseignant ». Sinon : un champ `modifiable` ajouté à `profil.js` | coordinateur |
| 3 | « Obligatoire » n'est permis que pour un plafond d'heures et pour « en même temps » (`natureAdmise`, `gabarits.js:105-112`) : le site doit-il le savoir ? | **Oui** : `naturesPossibles` dans `contraintes.js`, testée sur les cas du serveur ; le choix « Obligatoire » n'est offert que s'il est permis, et le serveur refuse de toute façon (`nature_interdite`) | coordinateur |
| 4 | Dans l'historique, une ligne de règle n'a que `valeur` ou `poids` : comment dire « Peu » ou « Beaucoup » sans recopier la formule du serveur ? | **`choix` ajouté à chaque ligne de règle par `GET /versions/:id`** (`historique.js`, dans le périmètre : `services/moteur/valeurs/`), calculé par `choixEnCours` avec le poids du profil, plus une assertion dans `configurationEcole.test.js`. Sinon : « Coupée », « Normal », ou « Importance changée » sans le mot | coordinateur |
| 5 | « Ajouter au brouillon » sans « Vérifier » ? | **Non** : actif seulement quand la dernière vérification du contenu actuel n'a aucun refus ; les avertissements (place, plage sans effet, contradictions) n'empêchent rien | coordinateur |
| 6 | Période proposée : parmi quelles années ? | **Les années actives** ; la période qui contient le jour de l'école, sinon celle qui commence le plus tôt après ; aucune : pas de contrôle, et le message du § 5.6 | coordinateur |

Aucune question ne relève du chef : aucune décision de produit, de schéma, de migration ni de sécurité ; les questions 1 et 4 touchent le serveur sans nouvelle route, par ajout de champs en lecture.
