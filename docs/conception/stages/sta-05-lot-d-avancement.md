# STA-05, lot D · États d'avancement, dates de l'école et stage sur le téléphone de l'étudiant — conception

| | |
|---|---|
| Module | [STA](../../plan/modules/STA-stages-alternance.md) · suite de [STA-05](sta-05-mon-stage.md) ; chantier STA **non ouvert** : ouverture décidée à la question 11 |
| Branche | `etude/sta-05-etats-avancement`, depuis `origin/main` `c003fa528` : ce plan seul |
| Rédigé par | session Claude « Recettes du téléphone », le 2026-12-28 |
| **Validé** | par le chef le 28 déc. 2026 : « Oui à tout, je valide le plan des états d'avancement ». **D1** (lot C, « Application », du [plan accepté le 18 déc.](sta-05-mon-stage.md)) commence dès la fusion de #714 et de #726. **D2 à D4** attendent la fin d'un chantier ouvert. Migration de D2 : **0137**, inscription dans `suivi.md` demandée le 28 déc. |

**Mots du chef**, 28 déc. 2026 :

- « un prof en tant que encadrant peut reçois des états d'avancement du stage de l'étudiant avant de recevoir sont rapport final » ;
- « une deadline prévue par l'établissement pour les dépôts de rapports de stage et présentation » ;
- « dans les échanges entre l'étudiants et le prof se soit comme messsenger donc le message du possesseur ait une autre couleur ».

Les trois demandes touchent les mêmes tables et les mêmes écrans : un seul plan, une seule migration. Tout est lu dans le code ; rien n'a été lancé.

## 1. Objet et critère de « terminé »

1. Pendant le stage, l'étudiant envoie de courts états d'avancement : ce qui est fait, ce qui vient, les difficultés, avec un fichier s'il le veut.
2. L'encadrant choisit le rythme, voit les états dans l'ordre des dates, les marque comme lus et répond dans la conversation.
3. Un état manquant s'affiche en retard et l'étudiant reçoit un rappel. Rien n'empêche de déposer le rapport final.
4. L'école fixe la date limite du rapport et de la présentation. L'encadrant peut en donner une autre à un étudiant.
5. L'étudiant fait tout cela depuis son téléphone : états, rapport, présentation, conversation. Ses propres messages sont en couleur, de son côté.

## 2. Ce qui existe

| Élément | Constat |
|---|---|
| Remises | `RemisesStage` : une ligne par convention et par type, `rapport` ou `presentation`. Un dépôt remplace le précédent : ce n'est pas une suite d'envois |
| Conversation | `MessagesStage`, texte seul, 2 000 caractères. **Un message n'envoie aucune notification** |
| Jalons | `JalonsStage` : `demarrage`, `mi_parcours`, `bilan`, un de chaque. L'encadrant ou l'administration les valide ; l'étudiant n'y écrit rien |
| Date limite | l'encadrant la fixe étudiant par étudiant (`fixerEcheance`) ; à défaut, la fin du stage. L'école ne peut rien fixer |
| Droits | deux règles. **Suivi** (jalons, présences) : étudiant, encadrant, responsable de la filière, administration (`suivi.js`, `accesConvention`). **Remises et conversation** : l'administration voit les états, pas les contenus ; le responsable de filière ne voit rien (`remises.js`, `droitsMonStage`) |
| Clôture | 30 jours après la plus tardive des deux dates limites, puis effacement 90 jours plus tard. **Le calcul est écrit trois fois** : `remises.js`, `echanges.js`, `conservation.js` |
| Rappels | le modèle existe : `presences/rappelAppel.js`, une notification par échéance, sous verrou, sans doublon |
| Site | `MonStage.jsx` : onglets Déclaration, Suivi, Dépôts, Échanges, pour l'étudiant et l'encadrant |

**L'application, prévue par STA-05 (lot C)**. Il manque à l'étudiant l'essentiel :

| Sur le téléphone de l'étudiant | État |
|---|---|
| Déclarer, corriger, déposer sa convention | fait (`app/stage/moi/`) |
| Voir l'encadrant, les jalons, les présences | fait (`ReferentEcole.jsx`, `SuiviStage.jsx`) |
| Voir les dates limites, déposer rapport et présentation, relire le reçu | **absent** : aucun appel à `/mon-stage` ni à `/remises` |
| Lire et écrire dans la conversation | **absent** : aucun appel à `/messages` |

Côté encadrant, la PR #714 apporte la liste, la fiche, la lecture des remises et la conversation en bulles.

### Un état d'avancement est-il un jalon ?

**Non, et les deux se complètent.**

| | Jalon | État d'avancement |
|---|---|---|
| Qui l'écrit | l'encadrant | l'étudiant |
| Combien | trois, un de chaque | autant que le rythme en demande |
| Contenu | une date et un commentaire | trois textes et un fichier |
| Conservation | celle de la convention | effacé 90 jours après la clôture |

Les mettre dans `JalonsStage` obligerait à casser son unicité et à mêler deux durées de conservation. En revanche, **une seule liste à l'écran** : jalons et états se lisent ensemble dans Suivi, par date. L'encadrant valide le jalon de mi-parcours après avoir lu les états ; aucun jalon ne se valide tout seul.

## 3. Questions et réponses

Réponses du chef le 28 déc. : « Oui à tout » (questions 1 à 6), puis « Oui à tout, je valide le plan des états d'avancement » (question 5 confirmée, 7 à 12).

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Que contient un état d'avancement ? | un court texte en trois parties : fait, à venir, difficultés ; un fichier s'il le veut | **oui** | — |
| 2 | À quel rythme ? | l'encadrant choisit chaque semaine, toutes les deux semaines, chaque mois, ou sans date fixe ; l'étudiant peut toujours en envoyer un de plus | **oui** | — |
| 3 | Que fait l'encadrant ? | il les voit par date, les marque comme lus et répond dans la conversation ; pas de note | **oui** | — |
| 4 | Et si un état manque ? | il s'affiche en retard, l'étudiant reçoit un rappel ; le rapport final se dépose quand même | **oui** | — |
| 5 | Qui peut les lire ? | l'étudiant, son encadrant, les personnes de l'école qui suivent déjà le stage ; pas le tuteur de l'entreprise | **oui**, confirmé pour le responsable de la filière | — |
| 6 | L'étudiant fait-il tout depuis son téléphone ? | oui : états d'avancement et conversation | **oui** | — |
| 7 | Comment l'école fixe-t-elle la date limite du rapport et de la présentation ? | l'administration la fixe par année, pour toute l'école, une filière, ou une filière et un niveau ; la plus précise compte. L'encadrant peut donner une autre date à un étudiant, comme aujourd'hui. L'école peut toujours **reculer** sa date ; elle ne peut l'**avancer** que vers une date à venir. Dans les deux cas, les étudiants concernés reçoivent la nouvelle date | **oui** | — |
| 8 | Quel fichier peut accompagner un état ? | un PDF ou une photo, 5 Mo au plus. Le rapport et la présentation gardent leurs 20 Mo | **oui** | — |
| 9 | Prévient-on par une notification ? | oui : l'encadrant quand un état arrive, et chacun quand l'autre lui écrit. Une seule notification tant qu'elle n'est pas lue, et jamais le contenu dedans | **oui** | — |
| 10 | Si la date du rapport tombe avant la fin du stage, que deviennent la conversation et les états ? | ils restent ouverts jusqu'à 30 jours après la **fin du stage** au plus tôt. Aujourd'hui, ils pourraient se fermer pendant le stage. L'effacement reste 90 jours après la clôture | **oui** | — |
| 11 | Commence-t-on ? | oui pour D1, déjà accepté le 18 déc. comme lot C : dès la fusion de #714 et de #726. Le reste après le « validé » de ce plan, quand un des chantiers ouverts se termine | **oui** | — |
| 12 | L'étudiant peut-il retirer un état envoyé par erreur ? | oui, tant que l'encadrant ne l'a pas marqué comme lu. Le texte et le fichier sont effacés, et la date redevient attendue. L'écran dit que l'école a pu le lire avant | **oui** | — |

**Question 5, lue dans le code** : « les personnes de l'école qui suivent déjà le stage » sont celles du **suivi**, c'est-à-dire l'administration et le responsable de la filière. Elles liront donc les états d'avancement, sans gagner aucun accès à la conversation, au rapport ni à la présentation. L'étudiant le voit écrit avant d'envoyer. STA-05 écarte ce responsable des contenus privés du stage : le chef a confirmé son « oui » en le sachant.

## 4. Solution

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant T as Téléphone ou site
    participant S as Serveur
    participant B as Base de l'école
    actor P as Encadrant
    P->>S: rythme : toutes les deux semaines
    Note over S: les dates attendues se calculent, rien n'est créé d'avance
    E->>T: fait, à venir, difficultés
    T->>S: envoie le texte, avec sa clé
    S->>B: verrouille la convention, écrit l'état
    S-->>T: reçu
    opt un fichier est joint
        T->>S: envoie le fichier de cet état
        S-->>T: reçu, ou « le fichier n'est pas arrivé, réessayer »
    end
    S-->>P: notification, sans le contenu
    P->>S: marque comme lu, répond dans la conversation
    Note over S,E: le lendemain d'une date manquée : un seul rappel
```

### 4.1 Le rythme et les dates attendues

- L'encadrant choisit le rythme et la première date, proposée un intervalle après le début du stage. Sans rythme choisi : « sans date fixe », rien n'est jamais en retard.
- Les dates se **calculent**, de la première jusqu'à la fin du stage, par une fonction pure partagée, `shared/avancementStage.js`. Aucune ligne n'est créée d'avance. « Chaque mois » garde le même jour, ou le dernier du mois s'il n'existe pas.
- Un changement de rythme ne vaut que pour la suite. Les états reçus gardent leur date.
- **À quelle date répond un envoi ?** À celle du jour s'il y en a une sans réponse ; sinon à la dernière passée, si elle est restée vide ; sinon à la prochaine ; sinon il est « en plus ». L'écran l'écrit avant l'envoi : « Pour le 12 janvier ».
- États affichés : attendu, en retard, reçu, reçu en retard. Dès que la date suivante est passée, une date vide devient « non envoyé » : on ne demande pas à l'étudiant de rattraper trois semaines.

### 4.2 L'envoi

- Le **texte part d'abord**, le fichier ensuite : sur un réseau faible, l'encadrant a au moins le texte. Un fichier qui n'arrive pas se renvoie seul.
- Une clé de répétition par envoi (`cle_client`, comme les messages) : un double appui ne crée qu'un état.
- « Fait » et « À venir » sont obligatoires, « Difficultés » facultatif ; 2 000 caractères chacun, comme un message.
- Un état envoyé ne se modifie pas : l'encadrant ne lit jamais un texte qui a changé dans son dos.
- **Un envoi par erreur se retire** (question 12), tant que l'encadrant ne l'a pas marqué comme lu et que le stage n'est pas clos. Le texte et le fichier sont effacés de la base, la date redevient attendue, et sa notification ne mène plus à aucun texte. Lecture et retrait prennent le même verrou : le premier arrivé l'emporte. Un état lu ne se retire plus ; un état sur papier, noté par l'encadrant, non plus.
- L'administration et le responsable de la filière ont pu lire l'état avant son retrait, et une sauvegarde le garde jusqu'à son remplacement. La confirmation dit : « Il sera effacé. Votre école a pu le lire avant. »
- **Sans appareil** : l'encadrant note « reçu sur papier », avec la date.

### 4.3 La date limite de l'école

Trois sources, dans cet ordre : la date donnée par l'encadrant à cet étudiant, puis celle de l'école (filière et niveau, puis filière, puis toute l'école), puis la fin du stage.

- La fiche dit d'où vient la date : « Date de l'école » ou « Date donnée par votre encadrant ».
- L'année est celle qui contient la fin du stage. Le **niveau est figé** sur la convention à sa signature, comme la filière l'est déjà : un passage en année supérieure ne change pas la date.
- L'école peut toujours **reculer** sa date. Elle ne peut l'**avancer** que vers une date à venir. Aucune des deux **ne rouvre un stage déjà clos** (§ 4.4).
- Avant d'enregistrer, l'administration lit combien de stages sont concernés. Un étudiant dont la date vient de son encadrant n'est pas concerné.
- Chaque étudiant dont la date change reçoit **une** notification : la nouvelle date, rien d'autre. Un second changement avant lecture remplace la première.
- **Supprimer** une date de l'école remet la source suivante, avec les mêmes règles et la même notification.

### 4.4 Un seul calcul de la clôture

Le calcul écrit trois fois devient une fonction, `calendrierStage`, dans `conservation.js` : dates effectives, clôture, effacement. Les remises, la conversation, les états et la purge la lisent. La clôture ne tombe jamais avant 30 jours après la fin du stage (question 10).

**Un stage clos le reste.** Ce nouveau calcul, comme une date de l'école reculée, pourrait rouvrir un stage dont le contenu est peut-être déjà effacé. La clôture se **fige** donc : une colonne, `cloture_figee_le`, sur la convention. Remplie, elle remplace le calcul, et l'effacement tombe 90 jours après elle : il ne recule pas. Elle s'écrit à trois moments, et ne se réécrit jamais :

1. **par la migration**, avec le calcul d'aujourd'hui, pour chaque stage déjà clos ce jour-là ;
2. par la tâche de chaque jour, dès qu'un stage est clos ;
3. avant tout changement d'une date de l'école, dans la même transaction, pour les stages concernés déjà clos.

### 4.5 Les écrans

**Une seule place par action.** Les noms sont ceux du site.

| Qui | Où | Ce qui s'ajoute |
|---|---|---|
| Étudiant, téléphone | `Mon stage`, un stage | quatre parties, comme sur le site : Déclaration, Suivi, Dépôts, Échanges. **Suivi** : jalons et états par date, un seul bouton « Envoyer un état d'avancement ». **Dépôts** : rapport et présentation, date limite, poids, barre d'envoi et coche de #726, reçu |
| Étudiant, téléphone | Échanges | la conversation de #714. **Ses messages en couleur, de son côté** ; ceux de l'encadrant en face |
| Encadrant, téléphone | Stages encadrés, un stage | les états par date, « Marquer comme lu », « Répondre », qui ouvre la conversation avec « État du 12 janvier : » déjà écrit ; le rythme sur une ligne, qui ouvre une liste |
| Encadrant, téléphone | Stages encadrés, la liste | le nombre d'états non lus, stage par stage |
| Étudiant et encadrant, site | `MonStage.jsx`, onglet Suivi | la même chose |
| Responsable de filière, administration, site | le suivi du stage | les états en lecture |
| Administration, site | page des conventions | « Dates limites » : année, filière, niveau, rapport, présentation |

Les bulles de #714 disent « encadrant à droite ». Elles diront « **moi** à droite » : `BulleMessage` et `FilStage` passent dans `mobile/src/stage/` et reçoivent le rôle du lecteur. Un seul composant pour les deux comptes.

## 5. Lots et fichiers

| Lot | Contenu | Migration | Attend |
|---|---|---|---|
| **D1** (lot C du 18 déc.) | Téléphone de l'étudiant : conversation, dates limites, dépôt du rapport et de la présentation. Le serveur sait déjà tout faire | non | #714, #726 |
| **D2** | Serveur : états, rythme, dates de l'école, clôture unique, notifications et rappels | **0137** | un chantier terminé |
| **D3** | Téléphone : états d'avancement, étudiant et encadrant | non | D1, D2 |
| **D4** | Site : états, rythme, dates limites de l'école | non | D2 |

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/stage/{BulleMessage,FilStage,EcrireMessage}.jsx`, `fil.js` | déplacés de `enseignant/stages/`, modifiés | la conversation, vue par « moi » (D1) | inchangée |
| `mobile/src/app/stage/moi/[id].jsx` | modifié | quatre parties ; la déclaration sort dans `stage/DeclarationStage.jsx` (D1) | 120 |
| `mobile/src/stage/DepotsStage.jsx`, `depots.js` | créés | rapport et présentation (D1) | 180, 100 |
| `backend/migrations/0137-avancement-stage.js` | créé | § 6 (D2) | 90 |
| `shared/avancementStage.js` | créé | dates attendues, date d'un envoi, état affiché (D2) | 110 |
| `backend/models/remisesStage.js`, `stages.js` | modifiés | modèles (D2) | — |
| `backend/services/stages/avancement.js` | créé | écrire, lire, marquer, papier, rythme, fichier (D2) | 220 |
| `backend/services/stages/echeancesEcole.js` | créé | dates de l'école (D2) | 130 |
| `backend/services/stages/rappelsAvancement.js` | créé | rappel et notifications (D2) | 110 |
| `backend/services/stages/{conservation,remises,echanges}.js` | modifiés | calcul unique, purge étendue (D2) | — |
| `backend/routes/avancementStageRoutes.js`, `echeancesStageRoutes.js` | créés | routes, déclarées dans `routesDeclarees` (D2) | 110, 60 |
| `backend/services/taches/periodiques.js`, `server.js` | modifiés | un passage par jour, école par école (D2) | — |
| `mobile/src/stage/{EtatsAvancement,EnvoyerEtat}.jsx`, `avancement.js` | créés | liste et envoi (D3) | 150, 160, 90 |
| `mobile/src/enseignant/stages/` | modifié | lecture, « lu », rythme (D3) | — |
| `frontend/src/pages/conventions-stage/{AvancementStage,DatesLimites}.jsx` | créés | D4 | 200, 180 |
| `docs/api/mon-stage.md` | modifié | contrat (D2) | — |

**Routes** (D2), sous `/api/conventions-stage/:id`, `private, no-store` :

| Méthode et chemin | Qui | Effet |
|---|---|---|
| `GET /avancements` | ceux du suivi | dates attendues, états, rythme, capacités |
| `POST /avancements` | l'étudiant | `{ fait, a_venir, difficultes, cle_client }` → 201 |
| `PUT` et `GET /avancements/:etat/fichier` | l'étudiant dépose ; ceux du suivi lisent | corps brut, une seule fois par état ; lecture avec poids et reprise |
| `DELETE /avancements/:etat` | l'étudiant | retire un état non lu ; 409 s'il est lu ou si le stage est clos |
| `PUT /avancements/:etat/lu` | l'encadrant | rejouable sans effet |
| `PUT /avancements/papier` | l'encadrant | `{ periode_le, remis_le }` |
| `PATCH /avancements/rythme` | l'encadrant | `{ rythme, premiere_le }` |

Et `GET`, `PUT` et `DELETE /api/stages/dates-limites`, pour l'administration.

## 6. Données et migration

Une migration, **0137**, inscription dans `suivi.md` demandée le 28 déc. Elle ajoute, sans modifier les données existantes.

| Table | Colonnes |
|---|---|
| `EtatsAvancementStage` (nouvelle) | `id_etat` ; `id_convention` (suppression en cascade) ; `periode_le` (date attendue, vide pour un envoi « en plus ») ; `canal` (`numerique`, `papier`) ; `fait`, `a_venir`, `difficultes` (vides pour le papier) ; `remis_le` (papier) ; `cle_client` ; `envoye_le` ; `lu_le` ; nom, type, taille et empreinte du fichier. Uniques : `(id_convention, cle_client)` et `(id_convention, periode_le)` |
| `FichiersEtatAvancement` (nouvelle) | `id_etat`, `contenu` : dans la base de l'école, comme les remises |
| `EcheancesStage` (nouvelle) | année, filière (vide : toute l'école), niveau (vide : tous), `type`, `echeance_le`, `posee_le`, `id_auteur`. MySQL accepte plusieurs lignes vides dans une clé unique : une colonne calculée porte l'unicité |
| `ConventionsStage` (complétée) | `rythme_avancement` (`semaine`, `deux_semaines`, `mois`, vide), `premier_avancement_le`, `niveau`, `cloture_figee_le` |

**Base qui a déjà des données** : les conventions signées restent « sans date fixe », sans date d'école ; rien ne passe en retard le jour de la mise en service. Leur `niveau` est repris du compte de l'étudiant. Les stages déjà clos reçoivent leur `cloture_figee_le` (§ 4.4) ; un stage encore ouvert la garde vide. Une convention signée reste figée : comme l'encadrant et le lien du tuteur, le rythme est du suivi, pas du contrat.

**Taille** : à 5 Mo par état et un état par semaine, un stage de six mois peut peser 130 Mo dans la base et dans chaque sauvegarde, si chaque état porte un fichier au maximum. C'est la raison des 5 Mo de la question 8. À mesurer avant l'ouverture.

**Conservation** : états et fichiers s'effacent avec la conversation, 90 jours après la clôture, par la même tâche.

## 7. Sécurité, isolation et exigences produit

- **Droits** : chaque appel relit le compte et la convention, sous verrou pour une écriture. Hors portée : 404. Action interdite dans un dossier visible : 403. Stage clos : 409. L'étudiant n'écrit que pour lui ; seul l'encadrant marque comme lu et choisit le rythme.
- **Tuteur de l'entreprise** : son lien ne rend rien de tout cela. Un test cherche les textes dans la réponse de `suiviPublique`.
- **Santé et vie privée** : « Difficultés » peut recevoir une confidence. L'écran dit qui lira, et invite à ne pas y écrire d'information de santé. Le texte n'entre dans aucun journal, aucune notification, aucun message d'erreur, et ne part à aucun service d'IA.
- **Mineurs** : mêmes règles ; aucune donnée ne sort de l'école. Le registre des traitements reçoit une ligne avant l'ouverture.
- **Fichier** : type annoncé, contenu réel, nom et taille contrôlés avant l'écriture, par les fonctions des remises ; servi en pièce jointe, avec `nosniff`.
- **Volume** : un état par clé ; au plus un envoi « en plus » par jour, pour que la conversation reste la conversation.
- **Isolation** : tables dans la base de l'école ; rappels et purge école par école, un échec laissant avancer les autres. Canaux de l'[audit](../plateforme/18-audit-isolation.md) : I-1, I-7, I-11, I-12, I-14.
- **EP-2, EP-11, EP-15** : 320 px, texte à 200 %, clair et sombre, français, anglais et arabe ; un état se dit en mots, jamais par la couleur seule ; routes déclarées et testées par rôle.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur. Rien n'est propre à un pays ; « encadrant », « filière » et « niveau » conviennent aux lycées professionnels et à l'alternance.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R10, N3 | [registre](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | poids écrit avant chaque lecture, reprise après coupure |
| M6 | données envoyées en cachette | appliquée | rien ne sort de l'école ; l'écran dit qui lit |
| M11 | application lente | appliquée | le texte part seul ; aucune pièce ne se charge d'elle-même |
| M14 | formulaire inaccessible | appliquée | libellés visibles, erreurs près du champ, états en mots |
| R9, N2 | travail hors ligne | écartée ici | la saisie reste à l'écran après un échec ; pas d'envoi différé dans ce lot |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Étudiant sans téléphone ni ordinateur** | il remet un état sur papier ; l'encadrant le note reçu, avec sa date. Ou il l'écrit sur un poste de l'école | parcours papier : la date n'est plus en retard, aucun rappel ne part |
| **B. Connexion lente ou coupée** | un texte pèse moins de 10 Ko. 5 Mo prennent environ 1 min 45 s à 400 kbit/s, avec la progression et « Arrêter ». Après une coupure, la saisie reste et la clé évite le double | tests « réponse perdue », « texte arrivé sans son fichier », « double envoi » |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet : écrans personnels, jamais projetés | — |

## 8. Tests

- **Dates** (`shared/avancementStage.js`) : chaque rythme ; 31 janvier puis février ; première et dernière date ; rythme changé en cours de stage ; date d'un envoi dans chacun des quatre cas du § 4.1 ; changement de jour au fuseau de l'école.
- **États** : envoi, double envoi l'un après l'autre et en même temps ; texte vide ou trop long ; fichier refusé (type, contenu, taille) ; papier ; « lu » rejoué ; stage non signé, clos, effacé.
- **Retrait** : texte et fichier absents de la base, date de nouveau attendue, nouvel envoi possible ; refusé après lecture, après clôture, par un autre compte ; retrait et lecture en même temps, un seul réussit.
- **Droits** : étudiant, autre étudiant, encadrant, ancien encadrant, autre enseignant, responsable de la filière et d'une autre, administration, tuteur ; deux écoles aux mêmes identifiants. Le responsable de filière lit les états et reçoit toujours 404 sur la conversation et les remises.
- **Dates de l'école** : ordre des trois sources ; filière et niveau contre filière seule ; étudiant passé au niveau suivant ; date passée refusée ; reculée, avancée, supprimée ; une seule notification, aucune à qui tient sa date de son encadrant ; stage clos non rouvert.
- **Clôture** : dates limites avant la fin du stage, la conversation reste ouverte ; les quatre lecteurs du calcul donnent la même date ; purge rejouable, états et fichiers compris. **Stage clos avant la mise en service, dont le nouveau calcul donnerait une clôture à venir** : il reste clos, sa date d'effacement est la même avant et après, un envoi est refusé (409).
- **Rappels** : un seul par date ; aucun avant la date, après réception, sans date fixe, après la fin du stage ; ni texte ni nom dans la notification.
- **Migration** : base peuplée (stage ouvert, clos, déjà effacé), aller et retour ; clôture figée pour les seuls stages clos.
- **Téléphone** : « moi » en couleur et de mon côté pour les deux comptes ; coche seulement après la réponse ; saisie gardée après un échec ; de droite à gauche.
- **Parcours du site** : rythme, envoi, lecture, réponse ; date de l'école, puis date donnée par l'encadrant.

**À revoir par le chef sur son iPhone** : la conversation des deux côtés (D1) ; un état envoyé puis lu (D3).

## 9. Étapes de livraison

1. Fait le 28 déc. : relecture de la coordination, réponses et « validé » du chef.
2. **D1**, une PR, dès la fusion de #714 et de #726 : ce que le chef verra le plus vite, sans migration.
3. **D2**, une PR : migration 0137, recette sur une base peuplée de données fictives. Fusion par le chef.
4. **D3**, puis **D4**, une PR chacune.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| le calcul de la clôture change ce qui s'efface | les stages clos gardent leur clôture, figée par la migration ; pour les autres, l'effacement ne peut que tomber plus tard ; test avant et après sur une base peuplée |
| l'étudiant se confie en croyant n'écrire qu'à son encadrant | « Lu par votre encadrant et l'école » au-dessus du champ |
| trop de rappels | un par date manquée ; aucun si l'encadrant n'a pas choisi de rythme |
| conflit avec #714 (bulles déplacées) | D1 part après sa fusion |
| base et sauvegardes plus lourdes | 5 Mo au plus, effacement automatique, mesure avant l'ouverture |

Retour arrière : D1, D3 et D4 s'annulent sans effet sur les données. Pour D2, on coupe les routes et la tâche de rappel ; les tables restent, vides ou non, jusqu'à une décision du chef.

## 11. Hors périmètre

Note d'un état ; accès du tuteur ; fichiers dans la conversation ; envoi différé hors ligne ; présence en entreprise ; résumé des états par une IA ; signature de la convention.
