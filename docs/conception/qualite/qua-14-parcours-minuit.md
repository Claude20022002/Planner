# QUA-14 · Parcours de l'appel indépendants de minuit — plan court

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · correctif hors chantier (accord du chef, 5 déc.) |
| Branche | `fix/qua-14-parcours-minuit`, depuis `origin/main` (`b069d94a`) |
| Rédigé par | agent de Cursor (Grok 4.7), le 2026-12-05 |
| **Validé** | en attente du coordinateur (taille S, ni migration, ni sécurité, ni donnée de mineur) |

Aucun code dans cette session. Le choix retenu est **(a)**. **(b)** n'est pas retenu : il suffit de viser, au moment du test, la séance dont la date est celle de l'école.

## 1. Objet et critère de « terminé »

Les parcours de démonstration ne doivent plus échouer quand minuit, dans le fuseau du serveur, passe entre la création des données et un test. Rien ne change dans `backend/` ni `frontend/src/`.

Terminé quand :

1. Un passage de minuit pendant la suite ne fait échouer aucun parcours.
2. La preuve qui mord est rouge sur les tests d'`origin/main`, verte avec le correctif (section 8). Elle attend, elle n'entre pas dans la CI ordinaire.
3. Toute la suite des parcours est verte en local, au fuseau ordinaire (UTC, comme la CI). Lint du frontend et `verifier-neutre` verts.
4. La fiche de session porte les commandes et les preuves.

## 2. Ce qui existe

La base est préparée **une fois**, au démarrage (`frontend/tests/parcours/serveur.mjs`, puis `donnees.mjs`). Les tests passent ensuite l'un après l'autre (`playwright.parcours.config.cjs` : `workers: 1`).

`donnees.mjs` (l. 49-84) date les séances avec le fuseau de l'école (`APP_TIMEZONE`, sinon UTC) **à cet instant** :

| Séance | Date à la création | Rôle |
|---|---|---|
| `seance` | jour D | classe du jour, 00:00–24:00 ; l'identifiant est renvoyé, **pas la date** |
| séance du lendemain | D+1 | même classe, même horaire ; l'identifiant **n'est pas renvoyé** (`donnees.mjs` l. 77-79) |
| `seanceHier` | D−1 | appel papier, identifiant et date renvoyés |
| `seanceADistance` | D+7 | lien de visio, date absolue |

`serveur.mjs` l. 64 date l'appel hors ligne **autrement** : `new Date().toISOString().slice(0, 10)`, donc la date UTC, et **un seul jour**. Pas de séance du lendemain. `setupEnv.js` ne remplace pas un `APP_TIMEZONE` déjà posé.

Le serveur, lui, recalcule le jour à chaque requête (`shared/dates.js`, `jourDe` dans `repereHorsLigne.js`). Après minuit, D est hier.

### Pourquoi les deux échecs du 4 déc.

CI du 4 déc., 23 h 57 UTC, run `47450693962` : la suite part à 23 h 59 min 28 s, l'échec est à 0 h 01. #332, partie à 0 h 00 min 29 s, est verte. Le produit fait ce qu'il doit.

| Test | Ce qu'il affirme | Après minuit |
|---|---|---|
| `appelApresCoup.spec.cjs:20` | une seule ligne « Appel à saisir après coup » | **deux**. `seanceHier` (D−1) est encore dans les 7 jours (`dansLeDelai`, `apresCoup.js`). La séance D, devenue hier, l'est aussi (`historique.js` l. 61). Le clic et le `toHaveCount(0)` de la l. 40 visent toute la liste : le second reste après avoir saisi le premier. |
| `appelHorsLigne.spec.cjs:50` | `POST …/hors-ligne/preparer` répond 200 | **409**. `preparerHorsLigne` (`horsLigne.js` l. 67-68) refuse une date avant le jour de l'école. La séance unique est devenue hier. |

### Les autres lectures d'« aujourd'hui »

L'ordre des fichiers place `appel.spec.cjs` **avant** l'échec de 0 h 01. Tout ce qui est **après** `appelHorsLigne.spec.cjs` a tourné après minuit dans ce run, et n'est pas dans les échecs cités.

| Fichier | Tient après minuit | Pourquoi |
|---|---|---|
| `appel.spec.cjs` | oui, par lecture | Le bouton « Faire l'appel » suit la classe en cours. À 0 h 01, c'est la séance D+1 (00:00–24:00). L'identifiant est lu dans l'adresse, pas dans le fichier préparé. Le test figé à 23 h 30 utilise la date UTC **du moment du test**, pour le navigateur seulement. |
| `appelClasse.spec.cjs` | oui, le run le montre | « Supports de cours » existe grâce à D+1. La liste est la plus récente d'abord : « Appel à faire » (le jour) est avant « Appel à saisir après coup ». Le premier bouton du motif est celui du jour. |
| `entreRoles.spec.cjs` | oui, le run le montre | Le déplacement vise `seance.id` (date D, devenue passée). `date_passee` est bloquant (`affectationRules.js` l. 232) ; l'admin force (`seances.js` l. 66, le test envoie `forcer: true`). « Supports de cours » tient par D+1. |
| `edtPdf.spec.cjs` | oui, le run le montre | Il cherche le cours en `00h00 - 24h00`. D et D+1 portent cet horaire. |
| `espaceCours.spec.cjs` | oui, le run le montre | Ouverture par la carte. « Demain » est calculé au moment du test (`Date.now()`), pas à la préparation. En UTC, c'est le lendemain de l'école. |
| `lienVisio.spec.cjs` | oui | Date absolue D+7. |
| `sondage.spec.cjs`, `horlogeEcole.spec.cjs` | oui | Horloge du navigateur figée, réponse du serveur réécrite ou mockée. Ils supposent l'école à UTC+0 : la preuve au fuseau décalé ne les lance pas. |
| `configuration.spec.cjs` | oui | `aujourdhui` vient de `GET /api/moteur/reglages` au moment du test. |
| `desactivation.spec.cjs` | oui | Une date à dix jours, calculée au moment du test. |
| `iiia`, `generation`, référentiels, report, ressources | oui | Dates fixes ou noms, pas le jour de la préparation. |

`GET /api/etablissement` est public et rend `horloge` (fuseau et décalages). Le calcul du jour est celui de `shared/dates.js`. La table couvre plus d'un an : elle reste vraie au minuit qui suit. Le test calcule le jour **à l'instant de l'appel**, pas avec `calcule_le`.

Playwright transmet l'environnement du processus au serveur (`webServerPlugin.js` : `process.env` puis l'objet `env` de la config, qui ne pose pas `APP_TIMEZONE`). Un fuseau posé dans la commande arrive donc au serveur, sur `origin/main` comme sur la branche.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | `appelApresCoup` vise la séance dont la date est **hier selon le serveur au moment du test** (D−1 avant minuit, D après). Il n'exige plus une seule ligne dans toute la liste. Après la saisie, **cette** ligne a disparu ; l'autre séance passée peut rester. | oui | | oui |
| 2 | L'appel hors ligne a deux séances, datées dans le **fuseau de l'école** (pas `toISOString`) : le jour de la préparation et le lendemain. Le test ouvre celle dont la date est le jour du serveur à ce moment. | oui | | oui |
| 3 | Les autres parcours du tableau ne changent pas. | oui | | non |
| 4 | `entreRoles` continue de déplacer `seance.id`, même si minuit en a fait une date passée. | oui : le forçage le fait déjà passer | | non |
| 5 | La preuve (section 8) ne lance que ces deux specs, avec une attente entre la création des données et les tests. La suite complète reste le passage ordinaire, en UTC. | oui | | oui |
| 6 | Aucune date figée dans le serveur. | non, comme la fiche | | non |

## 4. Solution

**(a).** Chaque test qui casse choisit sa séance d'après la date de l'école **au moment où il tourne**. Les données ont déjà le jour et le lendemain pour la classe (`donnees.mjs` l. 77-79). L'appel hors ligne n'a pas le lendemain : on l'ajoute, dans `serveur.mjs`, qui est dans le périmètre.

1. `donnees.mjs` ajoute `date` à l'objet `seance` (le jour D). Rien d'autre : l'identifiant du lendemain reste non renvoyé, les tests qui tiennent n'en ont pas besoin.
2. `outils.cjs` expose le jour de l'école : `GET /api/etablissement`, puis `configurerHorloge` et `aujourdhui` de `shared/dates.js`. Hier se calcule comme `plusJours` (calendrier, pas `toISOString` sur l'instant).
3. `appelApresCoup` retient la séance dont `date` est ce hier (`seanceHier` ou `seance`). La ligne est celle qui porte cette date **et** « Appel à saisir après coup ». L'adresse attendue est son identifiant. La disparition se vérifie sur cette ligne seule.
4. `serveur.mjs` date l'appel hors ligne comme `donnees.mjs` (fuseau de l'école). Il crée la même séance au lendemain (même enseignante, même élève, création directe, comme l'actuel `update`). L'objet renvoyé porte les deux `{ id, date }`. Le test garde celle dont la date est le jour lu à l'instant du test. Sans correspondance, il échoue tout de suite : c'est ce qui mord si le lendemain disparaît.
5. La config des parcours ne change le passage ordinaire que d'un crochet : si `PARCOURS_PREUVE_MINUIT=1`, un `globalSetup` attend (section 8). La CI ne pose pas cette variable. Playwright démarre le serveur **avant** `globalSetup` : les données existent, les tests non.

```mermaid
sequenceDiagram
    participant P as Préparation (une fois)
    participant S as Serveur
    participant T as Test, après minuit
    P->>S: séance D et séance D+1, fuseau de l'école
    Note over S: minuit, le jour de l'école devient D+1
    T->>S: GET /api/etablissement
    S-->>T: horloge
    T->>T: hier = D, aujourd'hui = D+1
    T->>S: la séance de cette date (après-coup ou hors ligne)
```

**(b)** n'est pas pris : une attente dans la préparation ordinaire ralentirait chaque passage de la CI, pour un cas rare. L'attente ne reste que dans la preuve, hors CI.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `frontend/tests/parcours/donnees.mjs` | modifié | champ `date` sur `seance` | quelques lignes |
| `frontend/tests/parcours/serveur.mjs` | modifié | hors ligne : fuseau de l'école, séance du lendemain | court |
| `frontend/tests/parcours/outils.cjs` | modifié | jour de l'école, en ajout | une fonction |
| `frontend/tests/parcours/appelApresCoup.spec.cjs` | modifié | vise hier selon le serveur | le test existant |
| `frontend/tests/parcours/appelHorsLigne.spec.cjs` | modifié | vise le jour selon le serveur | le test existant |
| `frontend/tests/parcours/preuveMinuit.mjs` | créé | lance la preuve, attend ; pas un `*.spec.cjs`, la CI ne le ramasse pas | court |
| `frontend/tests/parcours/attenteMinuit.mjs` | créé | `globalSetup` seulement si `PARCOURS_PREUVE_MINUIT=1` | court |
| `frontend/playwright.parcours.config.cjs` | modifié | branche le `globalSetup` sur cette variable seule | deux lignes |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié | une ligne QUA-14, à la livraison du correctif | une ligne |
| fiche de session | créé | à chaque fin de session | — |

`docs/plan/suivi.md` et `docs/plan/decisions.md` ne sont pas touchés.

## 6. Données et migration

Aucune table, aucune migration. Les séances de plus existent seulement dans la base jetable des parcours.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation. Aucun droit ne change. Le serveur n'est pas modifié : pas de date figée, pas de fuseau écrit en dur. EP-1 à EP-17 et EP-19 sans objet (aucun écran, aucun téléchargement).

## 7 bis. Ce que disent les études

Le correctif ne change pas le produit. Il garde verts les parcours qui couvrent déjà l'appel.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R9, N2 | 14, appel hors ligne | appliquée | `appelHorsLigne` reste le parcours de cet appel ; il choisit une séance du jour au lieu d'une séance devenue hier |
| EP-18, contexte C2 | appel sur papier, saisi après coup | appliquée | `appelApresCoup` vise la séance d'hier selon l'école, pas une ligne au hasard |
| M18 | le supérieur | écartée | rien dans ce correctif ne concerne les types de cours |
| N3 | poids et reprise | écartée | pas de téléchargement nouveau |

Public d'abord : le supérieur, comme le reste de Planner. Le fuseau vient d'`APP_TIMEZONE`, aucun pays dans le correctif.

## 7 ter. EP-18 : tous les contextes

Sans objet pour les contextes eux-mêmes : aucun écran ne change. Les parcours déjà en place restent la preuve.

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | inchangé : l'appel papier se saisit après coup | `appelApresCoup.spec.cjs` |
| **B. Connexion lente ou coupée** | inchangé : le brouillon hors ligne | `appelHorsLigne.spec.cjs` |
| **C. Projecteur ou rien dans la salle** | inchangé | les deux parcours ci-dessus |

## 8. Tests

Pas de test unitaire nouveau : le défaut est le décalage entre la préparation et le test, pas une fonction du serveur.

**Preuve qui mord**, `preuveMinuit.mjs` :

1. Choisit un fuseau IANA dont le minuit local est dans 2 à 3 minutes (décalages de 30 ou 45 minutes s'il y en a un dans la fenêtre : `Asia/Kathmandu`, `Australia/Eucla`, `Pacific/Chatham`, sinon le prochain fuseau connu). S'il faut attendre plus, le script attend. Il reste hors CI.
2. Pose `APP_TIMEZONE` et `PARCOURS_PREUVE_MINUIT=1`, puis lance seulement `appelApresCoup.spec.cjs` et `appelHorsLigne.spec.cjs`.
3. Le serveur part, les données sont datées, **puis** `attenteMinuit.mjs` attend que le jour de l'école ait dépassé le jour de la préparation. Repère déjà présent sur `origin/main` : `seanceHier.date` dans `.donnees.json` (le jour de préparation est le lendemain de cette date). Si la préparation a elle-même franchi minuit, l'attente est plafonnée (4 minutes) et le script **échoue** en disant que la preuve n'a pas mordu. Un faux vert n'est pas un vert.
4. **Rouge** : cette commande, tant que `appelApresCoup` et `serveur.mjs` sont ceux d'`origin/main` (`b069d94a`). Attendu : 2 lignes au lieu d'1 ; 409 au lieu de 200.
5. **Vert** : la même commande après le correctif. Les deux specs passent.

Le passage ordinaire (`npm run test:parcours`, sans la variable) ne lance pas l'attente. C'est le critère 4 de la fiche : suite, lint, `verifier-neutre`.

## 9. Étapes de livraison

1. Ce plan, commité seul. Visa du coordinateur.
2. Le correctif des cinq fichiers de tests, plus les deux fichiers de la preuve et le crochet de config.
3. Rouge puis vert, section 8. Suite complète, lint, `verifier-neutre`.
4. Ligne QUA-14 dans le fichier du module. Fiche de session. Pas de `suivi.md` ici.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| La préparation dure plus que la fenêtre | l'attente plafonnée échoue, elle ne déclare pas vert |
| `toISOString` laissé sur l'appel hors ligne | sous un fuseau décalé, la date UTC n'est pas le jour de l'école : le 409 resterait. Le plan date les deux séances comme `donnees.mjs` |
| Un test figé à l'heure UTC lancé sous ce fuseau | la preuve ne lance pas `appel.spec`, `horlogeEcole`, `sondage` |
| Retour arrière | retirer les commits : aucun schéma, la CI ordinaire ne connaît pas la variable |

## 11. Hors périmètre

- `backend/`, `frontend/src/`, `.github/workflows/`
- une date figée côté serveur (question 6 : non, sauf échec de (a) et accord du chef)
- les branches de la marge (#333, #334, #337)
- (b), l'attente dans la préparation de chaque passage
