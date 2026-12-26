# IAG-02 · Étape 4 (avenant) : le report d'une séance et le premier panneau de l'assistant — conception

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · bloc C (la planification et son studio) |
| Plan parent | [IAG-02](iag-02-assistant-planification.md), visé par le chef le 21 déc. 2026 ; étape 4 de son § 9, dans l'ordre de l'[avenant de l'étape 2](iag-02-etape-2-propositions-lot.md) (visé le 24 déc.) ; suit l'[étape 3](iag-02-etape-3-cache.md) (#668, code #673) |
| Branche | `etude/iag-02-etape-4-report` (plan, depuis `origin/main` `aeb497e1`) ; code sur trois branches après le visa (§ 9) |
| Rédigé par | Claude Code, équipe « études et IA » de VS Code, le 2026-12-24 vers 23 h 35, à la demande du chef (« oui, commence l'avenant de l'étape 4 ») |
| Taille | trois PR de taille M au plus : 4a serveur, 4b panneau, 4c banc (q. 13) ; aucune migration |
| **Validé** | **questions 2 à 10 et 13 à 17 visées par le coordinateur de VS Code le 25 déc. 2026 à 1 h 26**, comme proposé ; q. 8 : 4b après la fusion d'E4a (§ 3). **Questions 1, 11 et 12 tranchées par le chef le 24 déc. vers 23 h 38** (outil de questions), comme proposé : (A) report sur une demande de l'enseignant seulement ; parcours avec l'assistant allumé dans le serveur des parcours seul ; banc avec DeepSeek d'abord |

## 1. Objet et critère de « terminé »

**Objet.** Deux choses, qui se montrent ensemble :

1. **le report d'une séance par l'assistant**, cas 1 du plan parent (§ 4, « L'assistant comme membre de la planification »), **sans dérangement**. L'assistant compare des options de report sans conflit, recommande la meilleure avec sa raison, et le planificateur la **propose à l'enseignant par le circuit qui existe** (décision A : hors du studio, rien ne change). Un report qui dérangerait d'autres séances attend le réajustement (étape 6) et la colonne `groupe_reajuste` de la réponse N9 (avenant nOS d'EDT-09, § 7) ;
2. **le premier panneau de l'assistant dans le studio** : saisie, aperçu exact de l'envoi, propositions de séance de l'étape 2 avec « Ajouter au lot », options de report avec « Proposer à l'enseignant », et les états du panneau (plan parent, q. 27).

Le **banc des cinquante phrases** et la **mesure du coût par message** (plan parent, q. 10 et q. 51) ferment l'étape. Ils sont le premier usage d'un vrai fournisseur, sur des données fictives seules (q. 12).

**Terminé quand** (chaque point a son test, § 8) :

1. `reporter_seance` sur une séance choisie qui a une **demande de report en attente** (`en_attente`) rend **au plus 5 options**. Chaque option est sans violation bloquante, ne déplace aucune autre séance, porte ses critères calculés par le serveur (q. 3), et **la première est recommandée avec le code de sa raison**.
2. « Proposer à l'enseignant » appelle **la route qui existe**, `PATCH /api/demandes-report/:id/traiter` (`action: "approuver"`, avec la date, le créneau et la salle de l'option). `verifierPlace` revalide (409 si la place a été prise), la demande passe à `a_confirmer`, et l'enseignant est prévenu comme aujourd'hui. **Aucune route d'écriture nouvelle.**
3. Une séance choisie **sans demande en attente** rend les mêmes options comparées, **comme des déplacements du lot** (« Ajouter au lot »), avec la mention qu'il ne s'agit pas d'un report (q. 1, réponse A du chef). Une demande déjà `a_confirmer` ou `a_reprogrammer` donne sa raison : la réponse de l'enseignant est attendue (q. 16).
4. Une position qui dérangerait une autre séance n'est **pas proposée**. Les positions écartées sont comptées par code (catalogue d'EDT-03), comme à l'étape 2.
5. Le **panneau** s'ouvre dans le studio pour un compte qui a `planning.ecrire`. Il montre l'aperçu exact avant tout envoi, puis les propositions et les options. Il tient la grille de relecture d'écran (§ 4) et passe axe-core. Ses textes existent en français, en anglais et en arabe.
6. **L'assistant n'écrit rien.** Les deux seules écritures viennent d'un geste du planificateur : « Appliquer » du lot (route du studio) et « Proposer à l'enseignant » (route du report). Un test compte `Affectation`, `HistoriqueAffectation`, `DemandeReport`, `Notification` et `EnvoiEdt` avant et après `/apercu` et `/message`.
7. **Assistant éteint** (`ASSISTANT_PLANIFICATION_ACTIF` absent ou `non`, valeur par défaut partout) : le panneau dit « non activé par votre école », et l'écran du studio marche comme avant. **Quota atteint** : « reprise demain ».
8. Le **poids du panneau** est mesuré : import dynamique, le morceau principal ne grossit pas (EP-19). Le **coût par message** et les résultats du banc sont écrits dans la PR de 4c.

## 2. Ce qui existe

Lu sur `origin/main` (`aeb497e1`) et sur `feat/iag-02-i3-cache` (`9d438f0c`, #673) le 24 déc.

| Fait | Preuve |
|---|---|
| `reporter_seance { seance: SEA-n, date? }` est **déjà dans la liste fermée** des intentions ; `tour.js` ne traite que `deplacer_seance`, `changer_salle` et `changer_enseignant`, et range les autres dans `non_pris_en_charge` | `backend/services/assistantPlanification/intentions.js` (`INTENTIONS`) ; `tour.js` (`INTENTIONS_DE_SEANCE`, `repondre`) |
| Une séance choisie qui a une demande `en_attente`, `a_confirmer` ou `a_reprogrammer` porte la garde `report_en_cours` et **n'est jamais proposée** | `contexteSeances.js` (`REPORT_EN_COURS`, `gardeDe`) |
| **Circuit du report** : l'enseignant demande (`POST /api/demandes-report`, **motif obligatoire**) ; l'administration approuve avec sa place (`PATCH /:id/traiter`, `date`, `id_creneau`, `id_salle`, `verifierPlace`, passage à `a_confirmer`, notification à l'enseignant) ; l'enseignant confirme ; `appliquerReport` applique et **publie aussitôt** | `backend/controllers/demandeReportController.js` (`createDemandeReport`, `placeValidee`, `traiterDemandeReport`) ; `services/planning/reportDecision.js` (`verifierPlace`) |
| **Droits** : `changements.traiter` au secrétariat et au **responsable de planification à portée école** ; `changements.demander` à l'enseignant et à l'intervenant ; `changements.demandes_autrui` (**demander pour autrui**) au **secrétariat seul**. Le rôle 9 peut donc approuver une demande, **pas en créer une** pour un enseignant | `backend/services/habilitations/matrice.js:123-125` ; `routes/demandeReportRoutes.js` (`TRAITER`, `DEMANDER`) |
| `propositionsDeReport` : la date demandée d'abord ; sans place ce jour-là, de J−7 à J+21, au plus **4 dates proches** ; tri par même créneau, puis même salle, puis plus petit écart d'heure ; **lu en base** par `proposerCreneauxSeance` | `backend/services/planning/reports.js` (`JOURS_PROCHES`, `NOMBRE_DATES_PROCHES`, `classer`) |
| Le jeu de la semaine **par le cache** (étape 3) : `jeuParLeCache(lundi)`, **12 entrées par école** ; l'évaluateur unique `evaluerPose` ; les essais de position de l'étape 2 (`essayer`, `juger`, `compter`), **non exportés** | `cache.js` ; `shared/planning/verdict/index.js` ; `propositions.js` |
| **Question 46 tranchée (N9)** : un report qui dérange s'applique **avec son groupe** à l'acceptation, enregistré dans une colonne `groupe_reajuste` (migration acceptée le 20 déc., numéro à demander) | `docs/conception/emploi-du-temps/edt-09-avenant-nos.md`, § 7 |
| **Studio, côté navigateur** : `StudioPlanification.jsx` assemble la page ; le volet `VoletLot` est dans la colonne de droite ; `useGlisser` expose `poser(seance, case)`, qui ne prend **que la date et le créneau**, et **aucun ajout d'une carte entière** (salle, enseignant) ; `lotStudio.js` offre `carteDepuisPose(…, { origine })` et `ajouterCarte` | `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx` ; `components/studio-planification/useGlisser.js` (`poser`) ; `lotStudio.js:53`, `:77` |
| **EDT-09 E4 en cours** dans l'équipe du studio : elle tient `StudioPlanification.jsx` et `BandeauStudio.jsx` ; la palette (Ctrl+K) vient avec E4b ; les onglets du contenu (Problèmes, Séance…) viennent avec N-a à N-c | `docs/conception/emploi-du-temps/edt-09-e4-plan-travail.md`, § 3 et § 5 |
| Les appels d'un module vivent dans leur propre fichier, qui importe `request` d'`api.js` (1 035 lignes) | `frontend/src/services/justificatifs.js` ; `api.js:65` |
| Textes du studio : `studioPlanification.{fr,en,ar}.js`, enregistrés dans `i18n/index.js` | `frontend/src/i18n/index.js:33-35` |
| **Fausse IA des parcours** : un serveur « compatible OpenAI » local (`fausseIa.mjs`, port 5198), avec une clé factice déjà dans le dépôt ; elle sert aujourd'hui au quiz | `frontend/tests/parcours/fausseIa.mjs` ; `serveur.mjs:38-41` |
| Vœu d'un enseignant : `Disponibilite.preference` ; un vœu « à éviter » ne bloque jamais | `backend/models/Disponibilite.js` ; `services/planning/enseignants.js:18` |

**Ce qui gêne.**
1. Le rôle 9 ne peut pas créer une demande de report pour un enseignant (q. 1).
2. Le studio n'offre pas d'ajout d'une carte entière au lot (q. 8).
3. L'équipe du studio code E4 dans les fichiers où le panneau doit se brancher (q. 8).
4. Une fenêtre de report couvre jusqu'à cinq semaines, donc cinq entrées du cache (q. 2).
5. Aucun vrai fournisseur n'est permis dans un test (q. 11 et 12).

### Le rôle qui s'en sert

Le **responsable de planification (rôle 9)**, à portée école ou filière (plan parent, q. 1) ; la direction lit seulement et n'a pas le panneau.

| Tâche du rôle 9 | Fréquence | Outil aujourd'hui | Ce que l'étape 4 ajoute | Ce qui manque encore |
|---|---|---|---|---|
| Traiter une demande de report d'un enseignant | plusieurs fois par semaine | « Demandes de report » : une place proposée, triée, sans comparaison | les options **comparées** (écart de jours, salle, marge, vœu), une recommandée, « Proposer à l'enseignant » depuis le studio | rien pour un report sans dérangement |
| Reporter une séance de lui-même (enseignant absent, salle perdue) | quelques fois par mois | déplacer dans le studio ; ce n'est pas un report : l'enseignant n'est pas consulté | les options comparées, comme des déplacements du lot, avec la mention « pas un report » (q. 1, A) | un report « au nom de l'enseignant » : écarté par le chef (q. 1) |
| Déplacer une séance, changer sa salle ou son enseignant, en une phrase | chaque semaine | le studio, à la main | le panneau : la phrase, l'aperçu, puis les propositions de l'étape 2, « Ajouter au lot » | le réajustement (étape 6) |
| Reporter une séance quand le créneau voulu en dérange d'autres | quelques fois par mois | à la main, séance par séance | rien : la position est écartée avec sa raison | étape 6 et colonne `groupe_reajuste` (N9) |

## 3. Questions et réponses

Propositions de l'auteur. **Au chef : 1, 11, 12.** Au coordinateur : les autres (structure, ordre et fichiers à l'intérieur du module ; aucune migration).

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | **Report demandé par le planificateur, sans demande de l'enseignant.** Le rôle 9 n'a pas `changements.demandes_autrui` : il ne peut pas créer la demande. **Au chef** (droits d'ADM-01, produit). | **(A) proposée** : l'étape 4 ne reporte que **sur une demande de l'enseignant** (`en_attente`). Sans demande, la phrase « reporte cette séance à jeudi » rend **les mêmes options comparées**, mais comme des **déplacements** du lot (« Ajouter au lot ») : la réponse dit que ce n'est pas un report et que l'enseignant le verra à « Publier ». **(B)** : donner `changements.demandes_autrui` au rôle 9 ; « Proposer à l'enseignant » crée alors la demande (motif saisi dans le panneau, jamais par le modèle) puis l'approuve ; c'est un changement de la matrice d'ADM-01, avec la relecture de l'équipe 6. **(C)** : une route propre de l'assistant qui crée la demande : écartée, elle doublerait le circuit | **chef, 24 déc. vers 23 h 38 : (A)** | 4a |
| 2 | **Fenêtre des dates.** | **celle du report qui existe** : la date demandée (celle de la phrase, sinon `nouvelle_date` de la demande) ; sans place ce jour-là, de J−7 à J+21, jamais aujourd'hui ni avant, au plus **4 dates proches** (constantes de `reports.js`, importées, pas recopiées) ; calcul **en mémoire**, sur les jeux du cache (au plus 5 semaines, dans la borne de 12 entrées) | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 3 | **Critères et classement des options.** | critères calculés par le serveur, **montrés** sur chaque option : écart de jours à la date demandée, même créneau, même salle, écart d'heure, **marge de capacité** (places libres de la salle), **vœu « à éviter » non tenu** (oui ou non). **Classement** : d'abord les options qui tiennent les vœux ; puis l'écart de jours ; puis l'ordre de `reports.js` (même créneau, même salle, écart d'heure). La première est **recommandée**, avec un code de raison (`meme_jour_meme_salle`, `jour_le_plus_proche`, `seule_sans_voeu_contrarie`…) rendu en texte par le navigateur | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 4 | **Combien d'options ?** | **au plus 5** (le plan parent dit « trois à cinq ») ; s'il n'y en a qu'une ou deux, on montre ce qui existe ; aucune : raisons comptées par code et dates proches | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 5 | **Le volume d'heures comme critère** (plan parent, cas 1). | **pas dans cette étape** : un report dans la période ne change pas les heures planifiées ; `volumes.js` vient avec l'étape 6, quand un réajustement peut en changer | coordinateur, 25 déc., 1 h 26 : comme proposé | — |
| 6 | **`cartes.js` et la signature.** Le § 9 du parent les met à l'étape 4. | **ni l'un ni l'autre ici** : une option de report n'est pas une carte du lot, et « Proposer à l'enseignant » passe par la route du report, qui revalide (`verifierPlace`). Les propositions de séance gardent le format du lot de l'étape 2. `cartes.js` et la signature viennent avec les disponibilités (étape 7). Écart avec le parent, noté dans son § 9 après le visa | coordinateur, 25 déc., 1 h 26 : comme proposé | — |
| 7 | **`resoudre.js` : trouver une séance par sa description** (« le TD de réseaux de mardi », avenant de l'étape 2, q. 1). | **reporté** : il faudrait que le modèle rende un nom de cours en texte libre, que le serveur rapproche des séances. Ici, `resoudre.js` résout le **report** : séance choisie (`SEA`), demande en cours, date demandée, fenêtre. La séance se désigne toujours en la choisissant dans le studio | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 8 | **Où se branche le panneau, et les fichiers du studio.** | le panneau vit dans `frontend/src/components/assistant-planification/` (les nôtres). **Deux points d'accroche dans le studio** : (a) `StudioPlanification.jsx` monte le panneau, en import dynamique, dans la colonne du volet, **au-dessus de `VoletLot`** (environ 10 lignes) ; (b) `useGlisser.js` expose `ajouter(carte)`, qui fait `ajouterCarte` puis `revalider` comme `poser` (environ 6 lignes). **L'ordre** : 4b se code **après la fusion d'E4a**, sur sa tête, pour ne pas écrire dans les fichiers que l'équipe du studio tient ; ou l'équipe du studio ajoute elle-même ces deux accroches dans E4a. Au coordinateur, qui répartit les fichiers | **coordinateur, 25 déc., 1 h 26 : 4b après la fusion d'E4a**, sur sa tête ; 4b pose elle-même les deux accroches (+10 et +6 lignes), relues avec l'équipe du studio. Si E4b est ouverte à ce moment, la seconde PR fusionnée reprend main. La palette (« Demander à l'assistant ») vient avec E4b (q. 9) | 4b |
| 9 | **Comment on ouvre le panneau.** | un bouton **« Assistant »** dans la colonne du volet, **hors du bandeau** (le plafond de 5 commandes visibles est celui du studio, vision § 3.15) ; l'entrée « Demander à l'assistant » de la palette **arrive avec E4b**, ajoutée par l'équipe du studio dans sa table des commandes. **Sous 700 px**, le panneau prend tout l'écran (plan parent, q. 22) ; Échap le ferme et rend le focus au bouton | coordinateur, 25 déc., 1 h 26 : comme proposé | 4b |
| 10 | **État de l'assistant pour le panneau.** | une route en lecture, **`GET /api/assistant-planification/etat`** → `{ actif, configure, restant }`, même droit (`planning.ecrire`) ; elle répond **même éteinte**, sans appel au fournisseur ni quota consommé. Le panneau en tire ses états « non activé » et « quota atteint » avant toute saisie | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 11 | **Le parcours du panneau. Au chef** (sa règle : `ASSISTANT_PLANIFICATION_ACTIF=non` partout). | **une seule exception** : le serveur des parcours (`tests/parcours/serveur.mjs`, processus de test lancé par Playwright) met la variable à `oui`, avec la **fausse IA locale** des parcours (`fausseIa.mjs`, clé factice déjà dans le dépôt). Aucune requête ne quitte le poste. Partout ailleurs, la variable reste à `non`. Sans cet accord, le panneau ne se prouve qu'éteint et en tests unitaires | **chef, 24 déc. vers 23 h 38 : oui, le serveur des parcours seul** | 4b |
| 12 | **Le banc des cinquante phrases et le coût par message. Au chef** (premier vrai fournisseur). | **4c, à part** : un script `bench/assistant/banc.mjs` et cinquante phrases **fictives** avec leurs intentions attendues (`bench/assistant/phrases.json`), dont des cas inspirés des emplois du temps réels du 17 déc. **réécrits** (aucun nom, aucune donnée réelle). Le script appelle `preparerEnvoi`, `envoyerAuFournisseur` et `lireIntentions` sur un **annuaire fictif** : il ne lit aucune base. **Il n'est jamais lancé en CI.** Le chef le lance sur son poste, la clé dans les variables de session (jamais dans le dépôt, une fiche ni une sortie). Il commence par **DeepSeek** (permis le 21 déc. sur données fictives), puis les modèles de la q. 51 (Haiku 5.5, Sonnet 5.5, Opus 5.5, un modèle hébergeable dans une région conforme) **si le chef fournit leurs clés**. Les mesures : intentions exactes, questions justes, erreurs de date, durée (p50, p95), jetons, **coût par message** au prix de la grille du fournisseur. Elles vont dans la PR et dans `bench/assistant/resultats.md` | **chef, 24 déc. vers 23 h 38 : DeepSeek d'abord**, les autres modèles s'il fournit leurs clés | 4c |
| 13 | **Découpage.** | **trois PR** : **4a serveur** (report, comparaison, `/etat`), **4b panneau** (navigateur, parcours), **4c banc** (script, phrases, résultats). 4b dépend de 4a et de la q. 8 ; 4c dépend seulement de 4a pour `reporter_seance` dans la consigne | coordinateur, 25 déc., 1 h 26 : comme proposé | tout |
| 14 | **Textes de la réponse.** | comme à l'étape 2 (EP-11) : le serveur rend des **codes et des nombres** ; le navigateur écrit les phrases dans `assistantPlanification.{fr,en,ar}.js` (fichiers neufs, les nôtres). Les repères (`ENS-1`, `SEA-1`) sont remplacés par les libellés du jeu du studio **au moment d'afficher** (plan parent, q. 24), et ne s'affichent jamais | coordinateur, 25 déc., 1 h 26 : comme proposé | 4b |
| 15 | **Refuser une demande depuis le panneau ?** | **non** : le panneau ne fait que « Proposer à l'enseignant ». Le refus, avec sa raison, reste dans l'écran « Demandes de report », où il est aujourd'hui | coordinateur, 25 déc., 1 h 26 : comme proposé | 4b |
| 16 | **Demande déjà `a_confirmer` ou `a_reprogrammer`.** | garde avec sa raison : `report_attend_enseignant` (`a_confirmer`) ; `report_plus_tard` (`a_reprogrammer`, qui reste à l'écran « Demandes de report » : fixer la date, plan parent q. 47). La garde `report_en_cours` de l'étape 2 **ne s'applique plus** à `reporter_seance` quand la demande est `en_attente` : c'est la séance que l'on reporte, pas une séance voisine (plan parent, q. 32). Elle reste pour les trois intentions de l'étape 2 | coordinateur, 25 déc., 1 h 26 : comme proposé | 4a |
| 17 | **Comparer les options sans l'IA ?** (idée de l'auteur, **ne bloque pas**) | la comparaison est du code : elle pourrait servir dans l'écran « Demandes de report » **même avec l'assistant éteint**. **Pas dans cette étape** ; à proposer au chef plus tard, comme une fonction d'EDT | coordinateur, 25 déc., 1 h 26 : comme proposé | — |

## 4. Solution

**Principe.** Le tour de l'étape 2 est inchangé jusqu'aux intentions. `reporter_seance` passe par `resoudre.js` : il lit la demande en attente de la séance choisie et fixe la date demandée et la fenêtre. Puis `comparer.js` essaie chaque créneau des dates de la fenêtre **en mémoire**, sur les jeux du cache. Il réutilise les essais de position de l'étape 2 (`essayer`, la salle actuelle puis les autres), écarte toute position qui dérange, calcule les critères et classe les options. **Le modèle ne reçoit rien de plus** : `reporter_seance` part déjà avec `SEA-1` et une date. Le navigateur montre les options, et « Proposer à l'enseignant » appelle la route du report.

```mermaid
sequenceDiagram
    participant P as Planificateur (studio)
    participant N as Panneau
    participant S as Serveur (assistantPlanification)
    participant I as Fournisseur d'IA
    participant R as Route du report (existante)
    P->>N: ouvre le panneau (bouton « Assistant »)
    N->>S: GET /etat
    S-->>N: actif, configuré, messages restants
    P->>N: choisit TD Réseaux (demande de l'enseignant en attente), écrit « reporte-la à jeudi »
    N->>S: POST /apercu
    S-->>N: texte exact qui partirait + empreinte
    P->>N: Envoyer
    N->>S: POST /message (empreinte)
    Note over S,I: aucune transaction ni verrou ouverts
    S->>I: demande pseudonymisée (SEA-1, date)
    I-->>S: reporter_seance {SEA-1, 2027-01-14}
    S->>S: resoudre : demande en_attente, date, fenêtre J-7 à J+21
    S->>S: comparer : jeux du cache, evaluerPose, sans dérangement, critères, classement
    S-->>N: options (au plus 5), recommandée et sa raison, positions écartées par code
    P->>N: Proposer à l'enseignant (option 1)
    N->>R: PATCH /api/demandes-report/:id/traiter {approuver, date, id_creneau, id_salle}
    R-->>N: a_confirmer (verifierPlace) ou 409 avec la raison
```

### La réponse de `/message` pour un report

```json
{
  "reports": [{
    "pour": "reporter_seance:SEA-1", "seance": 4217, "demande": 311, "date_demandee": "2027-01-14",
    "options": [{
      "rang": 1, "recommandee": true, "raison": "meme_jour_meme_salle",
      "place": { "date": "2027-01-14", "id_creneau": 3, "id_salle": 12 },
      "criteres": { "ecart_jours": 0, "meme_creneau": true, "meme_salle": true, "ecart_minutes": 0, "places_libres": 6, "voeu_contrarie": false }
    }],
    "ecartees": [{ "code": "conflit_groupe", "nombre": 4 }],
    "dates_proches": []
  }]
}
```

Données fictives. Les champs `propositions`, `ecartees`, `questions` et `reperes` de l'étape 2 restent les mêmes ; `reports` s'y ajoute. Sans demande en attente (q. 1, réponse A), les options arrivent comme `propositions` au format du lot (`type: "deplacer"`), avec `"rapport": "deplacement_sans_report"`.

### Le panneau

```text
┌ Assistant de planification ─────────────────────────── [Fermer] ┐
│ Séance choisie : TD Réseaux · L2-A · mar. 12 janv. 10 h 15
│ [ Reporte-la à jeudi                                   ] [Aperçu]
│ ─────────────────────────────────────────────────────────────
│ Ce qui va partir : « Reporte SEA-1 à jeudi. Séances choisies :
│ SEA-1 (séance)… »                                [Envoyer] [Modifier]
│ ─────────────────────────────────────────────────────────────
│ Demande de M. X : report au jeudi 14 janvier
│  ✓ Recommandée · jeu. 14 janv. 10 h 15, B12 (même salle, même heure)
│                                         [Proposer à l'enseignant]
│  ✓ jeu. 14 janv. 14 h, B12 · 4 h plus tard
│  ✓ ven. 15 janv. 10 h 15, B14 · un jour plus tard, autre salle
│  4 créneaux écartés : groupe occupé (3), salle prise (1)
└──────────────────────────────────────────────────────────────────┘
```

Une proposition de séance de l'étape 2 (déplacer, changer de salle, changer d'enseignant) se lit de la même façon, avec « Ajouter au lot » à la place de « Proposer à l'enseignant ». Le lot la montre ensuite comme une carte faite à la main, avec son origine.

| Question de la grille | Réponse du panneau |
|---|---|
| 1. Une action principale (RI-01, RI-04) | « Aperçu », puis « Envoyer », puis « Proposer à l'enseignant » (ou « Ajouter au lot ») sur l'option **recommandée** seulement en bouton plein ; les autres options ont leur bouton en texte ; jamais deux boutons pleins dans la même zone |
| 2. Clavier et focus (RI-16, RI-17) | l'ouverture met le focus dans le champ ; Entrée envoie l'aperçu, Maj+Entrée saute une ligne, Échap ferme et rend le focus au bouton « Assistant » ; les options forment une liste à un seul arrêt de tabulation, parcourue aux flèches |
| 3. axe-core (RI-14) | le parcours « ouvrir, aperçu, envoyer, proposer » passe axe-core à 1 280 px et à 390 px (§ 8) |
| 4. Nom accessible, pas la couleur seule (RI-05, RI-20) | icône **et** mot (« Recommandée », « Possible ») ; la raison est écrite |
| 5. Cibles (RI-18) | 44 px pour « Envoyer », « Proposer à l'enseignant », « Ajouter au lot » ; 24 px au moins ailleurs |
| 6. Autre voie que le glisser (RI-19, RI-40) | sans objet : rien ne se glisse dans le panneau |
| 7. Annuler plutôt que confirmer (RI-07) | l'aperçu est la seule étape d'accord exprès (ce qui part chez le fournisseur) ; « Proposer à l'enseignant » ne publie rien, et la demande peut être retirée dans « Demandes de report » ; « Ajouter au lot » s'annule par le lot (Ctrl+Z, « Retirer ») |
| 8. Quatre états (RI-27) | première ouverture (une phrase, trois exemples), chargement (« l'assistant réfléchit », indicateur après 1 s, « Arrêter » après 10 s), vide (« aucune proposition : précisez la demande »), erreur (phrase gardée, « Réessayer ») ; plus « non activé par votre école » et « reprise demain » (q. 10) |
| 9. Refus utile, saisie gardée (RI-31, RI-32, RI-34) | un envoi bloqué (nom d'étudiant) garde la phrase et dit quoi retirer, en `role="alert"` ; une place prise entre-temps (409) dit laquelle et propose l'option suivante |
| 10. Mots de l'école, traduits (RI-24, RI-26, RI-28) | « proposition », « option », « Proposer à l'enseignant », « Ajouter au lot » ; jamais « carte », « intention », « repère » ni « jeton » ; français, anglais, arabe |
| 11. Attente (RI-35) | indicateur après 1 s ; au-delà de 10 s, « Arrêter » abandonne l'appel côté navigateur (le serveur garde son délai `IA_DELAI_MS`) |
| 12. 700 px et 200 % (RI-23, RI-38, RI-39) | plein écran sous 700 px, une colonne ; une option par ligne, boutons sous le texte ; aucun survol nécessaire |
| 13. Gauche et droite (RI-41, RI-42) | propriétés logiques ; heures et dates isolées (`<bdi>`) en `dir="rtl"` |
| 14. Mesures (RI-37) | poids du panneau (import dynamique, `vite build`, gzip) dans la PR de 4b ; coût par message dans la PR de 4c |

Un changement d'état (« 3 options », « proposé à l'enseignant ») est annoncé en `role="status"` ; `role="alert"` reste réservé à l'envoi bloqué (plan parent, § 4).

### Composants

```mermaid
flowchart LR
    BTN[Bouton Assistant<br/>colonne du volet] --> PAN[PanneauAssistant.jsx<br/>import dynamique]
    PAN --> USE[useAssistant.js<br/>états, aperçu, envoi, arrêt]
    USE --> API[services/assistantPlanification.js]
    API --> ETAT[GET /etat]
    API --> TOUR[POST /apercu, /message<br/>tour.js]
    TOUR --> RES[resoudre.js<br/>demande, date, fenêtre]
    RES --> CMP[comparer.js<br/>options, critères, classement]
    CMP --> PRO[propositions.js<br/>essayer, juger, compter]
    CMP --> CAC[cache.js<br/>jeux des semaines]
    PAN --> OPT[OptionsReport.jsx] -->|Proposer à l'enseignant| REP[PATCH /demandes-report/:id/traiter]
    PAN --> LST[ListePropositions.jsx] -->|Ajouter au lot| LOT[useGlisser.ajouter, lot du studio]
```

## 5. Fichiers créés ou modifiés

| Fichier | PR | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|---|
| `backend/services/assistantPlanification/resoudre.js` | 4a | créé | séance du report, demande en cours et son statut, date demandée, fenêtre de dates (constantes de `reports.js`) | ≤ 120 |
| `backend/services/assistantPlanification/comparer.js` | 4a | créé | positions de la fenêtre en mémoire, rejet de tout dérangement, critères, classement, recommandée et sa raison, dates proches | ≤ 200 |
| `backend/services/assistantPlanification/propositions.js` | 4a | modifié | exporte `essayer`, `juger` et `compter`, sans les changer | ±5 |
| `backend/services/assistantPlanification/contexteSeances.js` | 4a | modifié | rend la demande en cours (identifiant, statut) ; la garde `report_en_cours` distingue `en_attente`, `a_confirmer` et `a_reprogrammer` (q. 16) | ±15 |
| `backend/services/assistantPlanification/tour.js` | 4a | modifié | `reporter_seance` branché ; `etat()` | +25 (≤ 175) |
| `backend/services/planning/reports.js` | 4a | modifié | exporte `JOURS_PROCHES` et `NOMBRE_DATES_PROCHES`, sans les changer | ±2 |
| `backend/controllers/assistantPlanificationController.js`, `backend/routes/assistantPlanificationRoutes.js` | 4a | modifiés | `GET /etat`, qui répond même éteinte | +15, +2 |
| `backend/tests/assistantPlanification/*.test.js`, `backend/tests/integration/assistantPlanificationReport.test.js` | 4a | créés | § 8 | — |
| `frontend/src/components/assistant-planification/PanneauAssistant.jsx`, `useAssistant.js`, `ApercuEnvoi.jsx`, `ListePropositions.jsx`, `OptionsReport.jsx`, `messagesAssistant.js` et leurs tests | 4b | créés | panneau, états, aperçu, propositions, options ; textes rendus depuis les codes | ≤ 200 chacun |
| `frontend/src/services/assistantPlanification.js` | 4b | créé | appels `/etat`, `/apercu`, `/message`, et l'approbation par la route du report | ≤ 60 |
| `frontend/src/i18n/assistantPlanification.{fr,en,ar}.js`, `frontend/src/i18n/index.js` | 4b | créés, modifié | textes en trois langues | — , +6 |
| `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx` | 4b | modifié (studio, q. 8) | bouton et montage du panneau en import dynamique | +10 |
| `frontend/src/components/studio-planification/useGlisser.js` | 4b | modifié (studio, q. 8) | `ajouter(carte)` | +6 |
| `frontend/tests/parcours/assistantPlanification.spec.cjs`, `serveur.mjs`, `fausseIa.mjs` | 4b | créé, modifiés (q. 11) | parcours ; variable à `oui` dans le serveur des parcours ; réponse d'intentions de la fausse IA quand la consigne est celle de l'assistant | — , +1, +20 |
| `bench/assistant/banc.mjs`, `bench/assistant/phrases.json`, `bench/assistant/resultats.md` | 4c | créés | banc, cinquante phrases fictives, résultats (q. 12) | ≤ 200, — , — |
| `docs/plan/modules/IAG-ia.md` | 4a, 4b, 4c | modifié | ligne IAG-02 | +1 chacune |

**Aucun nouvel envoi chez le fournisseur** : `reporter_seance` part déjà avec `SEA-1` et une date (étape 2). `docs/envois-sortants.md` n'a donc pas besoin de changer ; seul le banc (4c) envoie des phrases fictives, depuis le poste du chef.

## 6. Données et migration

**Aucune migration.** Aucune table nouvelle. Le report écrit par la route qui existe (`DemandeReport`, au geste du planificateur) ; l'usage et le journal sont ceux de l'étape 2. Un report qui dérange (colonne `groupe_reajuste`, N9) n'est **pas** dans cette étape. Une base qui a des données n'est pas touchée.

## 7. Sécurité, isolation et exigences produit

- **Droits** : le panneau et `/etat` exigent `planning.ecrire` ; chaque séance choisie passe la portée (étape 2, inchangé). « Proposer à l'enseignant » exige `changements.traiter`, comme l'écran « Demandes de report ». Seul le rôle 9 **à portée école** l'a (avec le secrétariat) : un planificateur à portée filière voit les options, mais pas le bouton, et la route le refuse de toute façon (403). La matrice d'ADM-01 ne change pas (q. 1, réponse A du chef).
- **Isolation (EP-12)** : une base par école ; la demande, les jeux du cache et les options ne se lisent que dans l'école de la requête (test sur deux écoles aux identifiants identiques, comme à l'étape 3).
- **Données** : rien de nouveau ne part chez le fournisseur ; aucun motif de report n'y part (le motif reste dans la demande, sur le serveur, et n'est pas montré dans l'aperçu) ; les libellés remplacent les repères dans le navigateur seulement.
- **Aucune écriture par l'assistant** : test des comptages (§ 1, point 6) ; aucune transaction pendant l'appel (test de l'étape 2, gardé).
- **Allumage** : `ASSISTANT_PLANIFICATION_ACTIF=non` partout, sauf dans le processus du serveur des parcours si le chef l'accepte (q. 11) ; aucune clé sur une installation ; le banc ne tourne jamais en CI (q. 12).
- **EP-5** : aucune durée ni heure écrite en dur ; la fenêtre reprend les constantes du report qui existe.
- **EP-11** : codes côté serveur, textes en trois langues côté navigateur.
- **EP-19** : panneau en import dynamique, poids mesuré.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** ; rien n'y dépend du type d'établissement.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-93 | 16, § 6 | **appliquée** | rien ne s'écrit sans un geste : « Ajouter au lot », puis « Appliquer » ; « Proposer à l'enseignant », qui ne publie rien |
| P-90 | 16, § 6 | **appliquée** | options comparées par critères, positions écartées par les codes du catalogue d'EDT-03 |
| R16 | 14, § 2 | **appliquée en partie** | assistant éteint par défaut, état « non activé » dans le panneau, en attendant l'interrupteur de l'école (QJE-16) |
| M3 | 14, § 3 | **appliquée** | la route du report revalide (`verifierPlace`) ; aucun forçage |
| M5, M6 | 14, § 3 | **appliquées** | isolation testée ; aperçu exact avant l'envoi ; aucun envoi nouveau |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : outil de la planification. Le report accepté se lit comme aujourd'hui (emploi du temps publié, imprimé ou projeté) | — |
| **B. Connexion lente (Slow 3G) ou coupée** | panneau en import dynamique, chargé à la première ouverture seulement, poids écrit dans la PR de 4b ; une coupure entre l'aperçu et l'envoi, ou pendant « Proposer », ne laisse rien à moitié fait : la phrase et les options restent affichées, « Réessayer » | parcours au profil lent ; parcours réseau coupé pendant l'envoi |
| **C. Ordinateur et projecteur (C1), ou rien (C2)** | sans objet : le panneau sert au poste du planificateur | — |

## 8. Tests

**4a, serveur** (client simulé seulement, `definirClientIa`) :
- **Options** : sur un jeu fictif connu, une demande en attente pour jeudi rend les options attendues, dans l'ordre de la q. 3 ; la recommandée porte la bonne raison ; une position qui dérange une autre séance n'apparaît pas ; aucune option : raisons comptées par code, puis dates proches de J−7 à J+21 ; jamais aujourd'hui ni avant ; **au plus 5**.
- **Vœux** : une option qui contrarie un vœu « à éviter » passe après celles qui le tiennent, et le dit (`voeu_contrarie`).
- **Gardes** : demande `a_confirmer`, `a_reprogrammer` : raison, aucune option ; séance passée, du jour, `realise`, appel commencé : les gardes de l'étape 2, inchangées ; la garde `report_en_cours` tient toujours pour `deplacer_seance` sur la même séance.
- **Sans demande** (q. 1, A) : les options arrivent comme des déplacements au format du lot, avec `rapport: "deplacement_sans_report"` ; `validerCartes` les accepte ; aucune `DemandeReport` n'est créée.
- **De bout en bout** (base d'intégration MySQL 8.4, `DB_PORT=3313`) : message → option 1 → `PATCH /traiter` approuve, la demande passe à `a_confirmer` ; la même option après qu'une autre séance a pris la place : 409, rien ne change.
- **Rien n'est écrit** par `/apercu`, `/message` ni `/etat` (comptages, § 1, point 6).
- **`/etat`** : éteint → `actif: false`, aucun envoi ; allumé sans fournisseur → `configure: false` ; `restant` suit le quota ; aucun quota consommé.
- **Cache** : la fenêtre de cinq semaines lit au plus cinq entrées, et un second message identique ne relit aucune ligne (compteur de l'étape 3).
- **Les tests mordent** : retirer le rejet des positions qui dérangent, l'exception de garde de la q. 16 ou le tri des vœux fait échouer leur test (preuve dans la fiche de session).

**4b, panneau** :
- unitaires : `messagesAssistant.js` (chaque code a son texte dans les trois langues ; aucun repère affiché) ; `useAssistant.js` (états, arrêt, phrase gardée après une erreur) ; `ajouter(carte)` dans le lot (la carte de l'assistant garde son origine, Ctrl+Z la retire).
- parcours (`assistantPlanification.spec.cjs`, fausse IA, si q. 11) : ouvrir, aperçu, envoyer, une proposition « Ajouter au lot » puis « Appliquer » ; une demande fictive en attente, « Proposer à l'enseignant », la demande est `a_confirmer` ; assistant éteint : « non activé » ; clavier seul ; axe-core à 1 280 et 390 px ; arabe en `dir="rtl"` ; réseau coupé pendant l'envoi.
- mesure : poids du morceau du panneau et du morceau principal, avant et après (`vite build`, gzip).

**4c, banc** : le script tourne à blanc sur le client simulé dans un test unitaire (format des phrases, calcul du coût) ; les vrais essais sont lancés par le chef seul (q. 12).

## 9. Étapes de livraison

1. **Ce plan**, visé ; puis, dans un commit à part sur cette branche, le § 9 du plan parent (q. 6 et q. 7 : `cartes.js`, la signature et la recherche par description quittent l'étape 4).
2. **4a, serveur** (M), sur `feat/iag-02-i4a-report`, **après la fusion de #673** (il modifie `tour.js`) : (a) `resoudre.js`, `comparer.js`, tests unitaires ; (b) branchement dans `tour.js`, gardes, `/etat`, tests d'intégration.
3. **4b, panneau** (M), sur `feat/iag-02-i4b-panneau`, après 4a **et** selon la q. 8 (après E4a, ou accroches posées par l'équipe du studio).
4. **4c, banc** (S), sur `feat/iag-02-i4c-banc`, après 4a ; la PR porte les résultats que le chef aura mesurés.

Chaque PR a sa fiche de session et la grille de relecture d'écran dans sa description (4b).

## 10. Risques et retour arrière

- **La place recommandée est prise avant « Proposer »** : la route du report répond 409 ; le panneau le dit et propose l'option suivante.
- **L'enseignant met des jours à répondre** : rien ne change par rapport à aujourd'hui ; la séance porte une demande `a_confirmer`, et l'assistant ne la propose plus (garde de la q. 16).
- **Conflit avec E4** dans les fichiers du studio : l'ordre de la q. 8 l'évite ; les deux accroches sont courtes et se relisent ensemble.
- **Le banc coûte** : cinquante phrases par modèle, lancées par le chef ; le coût d'un passage se lit dans `resultats.md` avant d'en lancer un autre.
- **Une clé fuit** : elle n'est que dans les variables de session du chef ; le script n'écrit jamais sa configuration ; aucun journal du banc ne contient l'en-tête d'autorisation.
- **Retour arrière** : 4a retire `reporter_seance` de `INTENTIONS_DE_SEANCE` et `/etat` ; 4b retire le montage du panneau (une ligne dans `StudioPlanification.jsx`) ; aucune donnée à défaire.

## 11. Hors périmètre

- Le report qui dérange (étape 6, colonne `groupe_reajuste`, N9) ; le volume d'heures (`volumes.js`, étape 6).
- Le report « plus tard » et la date à fixer (écran « Demandes de report », plan parent q. 47).
- Refuser une demande depuis le panneau (q. 15).
- Trouver une séance par sa description (q. 7) ; `cartes.js` et la signature (étape 7).
- Le panneau complet : onglets Lot et Problèmes, palette, raccourcis du panneau, réajustements (étape 5).
- L'interrupteur par école (QJE-16), le fournisseur de production et la conformité (QJE-07).
