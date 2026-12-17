# VSC-08 · Étape 4 — « Mes résultats » dans l'application — plan court

| | |
|---|---|
| Module | [VSC](../../plan/modules/VSC-vie-scolaire.md) · lecture seule de la version C |
| Branche | `doc/vsc-08-etape-4-mobile` |
| Dossier | `..\travaux-planner\vsc-08-etape-4-mobile` |
| Rédigé par | agent de Cursor, le 2026-12-15 |
| **Validé** | **visé par le coordinateur le 15 déc. (fonction S, lecture seule, sans migration ni droit nouveau)** ; le code attend la fusion du serveur et du site |
| **Avenant 1** | **16 déc., filtre par année scolaire et semestre sur Résultats et sur Absences** (demande du chef, décision du 16 déc. dans `decisions.md`) : § 12, visé par le coordinateur (M, sans migration ni droit nouveau) |

Plan visé de VSC-08 : `docs/conception/vie-scolaire/vsc-08-evaluations-releves.md` (`bd2b59e9`). Le § 9, point 4, réserve la lecture de la version C à un lot distinct, après le serveur et le site. Ce document ne code rien.

## 1. Objet et critère de « terminé »

L'étudiant ouvre ses semestres publiés depuis l'application, puis le détail d'un semestre. C'est terminé quand :

- la liste et le détail viennent de `GET /api/evaluations/mes-publications` et `GET /api/evaluations/mes-publications/:contexte`, droit `notes.lire.siennes` ;
- l'écran montre la moyenne du semestre, les crédits acquis, la décision, et chaque module avec son libellé, sa moyenne et son état ;
- aucune note d'épreuve et aucun rang n'apparaissent ;
- rien n'est écrit sur le téléphone : ni `planner.cache.*`, ni une autre copie ;
- sans réseau, l'écran dit que les résultats demandent une connexion, et l'étudiant ne voit aucun chiffre.

## 2. Ce qui existe

- **Barre.** Cinq onglets, pas un onglet Études : Aujourd'hui, Planning, Scanner, Applications, Compte (`mobile/src/app/(onglets)/_layout.jsx`, lignes 52 à 77). Études est un groupe de la feuille Applications.
- **Tuiles.** `RUBRIQUES_ETUDES` (`mobile/src/navigation/rubriques.js`, lignes 4 à 15) dit déjà « À venir dans Études : les notes (VSC-08) ». Les chemins actuels sont `/cours`, `/projets`, `/etudes/absences`, `/etudes/examens`, `/etudes/calendrier`, `/documents`.
- **Cache des autres écrans Études.** `useEcranEtudes` écrit dans `planner.cache.*` (`mobile/src/etudes/useEcranEtudes.js`, lignes 29 et 35). Ce lot ne l'utilise pas.
- **Purge.** `purgerTelephone` efface `planner.cache.*` à la déconnexion et à la session perdue (`mobile/src/auth/AuthContext.jsx`, ligne 19). Comme ce lot n'écrit rien, il n'ajoute pas de clé.
- **API.** `docs/api/evaluations.md` sur `feat/vsc-08-evaluations-releves` : réponses `private, no-store`. Liste paginée `publications`, `total`, `page`, `limite` (défaut 20, maximum 100). L'instantané, liste blanche dans `backend/services/evaluations/etudiant.js` (lignes 25 à 34) : `id_contexte`, `id_annee`, `id_periode`, `id_filiere`, `niveau`, `semestre_cursus`, `publie_le`, `moyenne_semestre`, `credits_acquis`, `decision`, et `lignes_modules` (`id_module`, `libelle`, `moyenne`, `credits_acquis`, `etat`). Pas de note d'épreuve, pas de rang, pas d'alerte, pas de motif. Décisions : `valide`, `non_valide`, `ajourne`. État de module : `valide`, `non_valide`, `incomplet`. Un 404 couvre l'objet absent, hors portée, ou non publié pour ce compte.
- **Site.** `frontend/src/pages/MesResultats.jsx` : liste puis détail, clé `user.id_user` pour ne pas garder l'écran d'un autre compte. `LignesResultat.jsx` affiche une seule phrase de crédits, `credits_acquis`. Les moyennes passent par `formaterNombreEvaluation` (`nombres.js`, lignes 2 à 6) : deux décimales pour une moyenne, selon la langue (`10,00` en français, `10.00` en anglais, essai `nombres.test.js`). Une moyenne nulle se dit « indisponible ».

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Où vit l'écran ? | Tuile « Résultats » dans Applications, groupe Études, après Examens. Liste `/etudes/resultats`, détail `/etudes/resultat`. Pas un sixième onglet. | Retenue (coordinateur, 15 déc.) : retire « À venir dans Études : les notes » du commentaire de `rubriques.js`. | non |
| 2 | Faut-il « crédits acquis sur crédits possibles » ? | L'API étudiante n'envoie que `credits_acquis`. Le site n'affiche que ce nombre. Même phrase ici. Un total « possibles » serait un champ nouveau, hors de ce lot. | Retenue (coordinateur, 15 déc.) : le seul nombre, comme le site. Un ratio serait un choix de produit, à demander au chef s'il le veut. | oui, seulement si le ratio est exigé |
| 3 | Le titre montre-t-il les identifiants internes ? | Le site écrit le semestre, le niveau et le numéro de contexte, puis tombe sur l'identifiant de filière ou d'année. Pour l'étudiant, les catalogues ne sont pas appelés. Proposition : semestre, niveau et date de publication. `id_contexte` reste le paramètre de route, pas le titre. | Retenue (coordinateur, 15 déc.). | non |
| 4 | Rien sur le téléphone ? | Confirmé, comme le propose le coordinateur et comme le § 7 ter B2 du plan visé. Pas de cache, pas de file. Sans réseau, aucun chiffre. L'étudiant sans réseau ne voit rien : c'est voulu, le papier reste le chemin hors ligne. | Retenue : conforme au § 7 ter B2 du plan visé (aucune note persistante). | non |

## 4. Solution

Deux lectures GET, le jeton de session déjà utilisé par l'application. La liste demande `page` et `limite=20`, le défaut de l'API. Au bout de la liste, la page suivante, s'il en reste. Le détail ne part qu'au toucher d'une ligne.

Les nombres suivent `formaterNombreEvaluation` : moyenne à deux décimales selon la langue ; crédits sans zéros superflus. Une moyenne `null` se dit indisponible. Les mots de décision et d'état sont ceux du site (`evaluations.fr.js`, `etat`) : Validé, Non validé, Ajourné, Incomplet. L'arabe est entre crochets, fourni plus tard par le chef.

Le détail et la liste sont remontés quand le compte change (`id` du compte dans la clé, comme `MesResultats.jsx`). Aucune variable de module ne garde un instantané.

Sans réseau, ou si la requête échoue sans statut : la phrase de connexion, un bouton Réessayer, rien d'affiché des chiffres déjà lus dans cette visite. Un 404 : « Ce semestre n'est pas publié. », la même phrase pour un autre compte et pour un semestre retiré. Un 401 suit le chemin de session déjà en place.

Phrases proposées. Arabe : [à fournir par le chef].

- fr : « Résultats. » / « Aucun résultat publié. » / « Les résultats demandent une connexion. » / « Les résultats n'ont pas pu s'afficher. Réessayez. » / « Ce semestre n'est pas publié. »
- en : « Results. » / « No published result. » / « Results need a connection. » / « Results could not be shown. Try again. » / « This semester is not published. »

```mermaid
sequenceDiagram
  participant E as Étudiant
  participant A as Application
  participant S as API évaluations
  E->>A: ouvre Résultats
  alt sans réseau
    A-->>E: la phrase de connexion, aucun chiffre
  else en ligne
    A->>S: GET mes-publications
    S-->>A: publications, sans note d'épreuve
    E->>A: un semestre
    A->>S: GET mes-publications/id_contexte
    S-->>A: moyennes, crédits, décision
  end
```

## 5. Fichiers créés ou modifiés

Aucun dans ce lot de conception. Le lot de code, après le visa et après la fusion du serveur et du site, toucherait au moins :

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/navigation/rubriques.js` | modifié | la tuile Résultats | inchangée, quelques lignes |
| `mobile/src/app/etudes/resultats.jsx` | créé | la liste | moins de 200 lignes |
| `mobile/src/app/etudes/resultat.jsx` | créé | le détail | moins de 200 lignes |
| `mobile/src/etudes/resultatsApi.js` | créé | les deux GET, aucun cache | moins de 120 lignes |
| `mobile/src/etudes/textes.js` | modifié | phrases fr et en | le fichier reste sous 300 lignes |
| `mobile/__tests__/resultats.test.js` | créé | faux service | moins de 250 lignes |

## 6. Données et migration

Aucune table, aucune migration. Les chiffres restent dans la base de l'établissement, déjà livrée par le serveur de VSC-08.

## 7. Sécurité, isolation et exigences produit

- Droit déjà en place : `notes.lire.siennes`. Le compte lu est celui de la session. L'application n'envoie pas d'identifiant d'étudiant.
- Réponses `private, no-store`. L'application n'en fait pas une copie. Le corps n'est pas écrit dans un journal, une notification, ni l'adresse. L'adresse du détail ne porte que `id_contexte`.
- Changement de compte et session perdue : rien à effacer en plus de `purgerTelephone`, parce que rien n'a été posé. L'écran repart vide tant que la nouvelle lecture n'est pas arrivée.
- Isolation : les deux GET restent dans le client de l'école déjà ouverte (I-1, I-4). Pas d'envoi vers un tiers.
- Accessibilité : le libellé se lit avec TalkBack, le texte à 200 % ne coupe pas la moyenne ni la décision, l'écriture de droite à gauche suit le lot 13n, chaque ligne se touche sur au moins 44 px (les cibles de l'application sont déjà en `min-h-12`).

## 7 bis. Ce que disent les études

Le plan visé de VSC-08 a déjà rangé ces lignes. Public : le supérieur.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M11, M12, N1 | 14, citées au § 7 bis du plan visé | appliquée | la liste part avant le détail ; le poids de l'écran se mesure au lot de code |
| R9, N2 | 14 | appliquée | pas de résultats hors ligne ; le papier reste le chemin sans réseau |
| M7, M14 | 14 | appliquée | phrases fr et en, TalkBack, 200 %, droite à gauche |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Sans téléphone ni ordinateur** | le relevé papier, ou la session sur un poste de l'école. Cet écran ne le remplace pas. | sans objet pour l'élève sans appareil |
| **B. Lent ou coupé** | la liste, puis le détail. Coupé : la phrase de connexion, rien n'est gardé, rien n'est rattrapé au retour. | essai : réseau coupé, aucune clé de cache, aucun chiffre |
| **C. Projecteur ou salle vide** | ce n'est pas un écran de classe. On ne projette pas un résultat nommé. | sans objet |

## 8. Tests

Après le visa, avec un faux service, sans réseau réel :

- la liste puis le détail montrent la moyenne, les crédits, la décision, le libellé, la moyenne et l'état de chaque module ;
- le corps du faux service qui porterait une note d'épreuve ou un rang n'est pas affiché, parce que l'écran ne lit pas ces champs ;
- `10.00` s'écrit `10,00` en français et `10.00` en anglais ;
- un rejet réseau n'écrit rien dans le cache et montre la phrase de connexion ;
- un 404 montre « Ce semestre n'est pas publié. » et n'affiche pas le semestre du compte précédent ;
- après changement de compte, la liste affichée est celle du nouveau compte.

À l'émulateur, plus tard, pas dans ce lot : compte changé, retour après une coupure, mode avion.

## 9. Étapes de livraison

1. Ce plan, relecture du coordinateur.
2. Le code, seulement après le visa et après la fusion du serveur et du site (plan visé, § 9, point 4).
3. Les essais du § 8, puis l'émulateur sur un créneau libre.

## 10. Risques et retour arrière

- Un instantané du compte précédent resterait visible si l'écran n'était pas lié au compte. La clé de compte l'empêche.
- Écrire dans `useEcranEtudes` copierait des notes sur le téléphone. Ce lot ne l'appelle pas.
- Retour arrière : retirer la tuile et les deux écrans. Aucune donnée locale à effacer.

## 11. Hors périmètre

Le relevé (DOC-01), les notifications de publication, toute saisie dans l'application, l'alimentation Odoo, les alertes de seuil, les notes d'épreuve, le rang, et un champ « crédits possibles » tant que la question 2 n'est pas tranchée autrement.

## 12. Avenant 1 (16 déc.) : filtrer par année scolaire et semestre

**Demande du chef (16 déc.)** : dans l'application, les absences et les notes se filtrent par année scolaire et par semestre. **Réponse retenue** : deux sélecteurs en tête d'écran, l'année puis le semestre (ou « Toute l'année ») ; par défaut, l'année active et le semestre qui contient aujourd'hui (sinon « Toute l'année ») ; le même motif sur Résultats et sur Absences ; sans migration.

### 12.1 Ce qui existe

- **Années et semestres** : `GET /api/calendrier/annees` (tout compte connecté) rend chaque `AnneeUniversitaire` (`id_annee`, `libelle`, `date_debut`, `date_fin`, `active`) avec ses `periodes` (`id_periode`, `libelle`, `date_debut`, `date_fin`), de la plus récente à la plus ancienne (`backend/controllers/calendrierController.js`, `getAnnees`). L'application l'appelle déjà pour le calendrier (`mobile/src/etudes/calendrierAnnee.js`).
- **Résultats** : `GET /api/evaluations/mes-publications` ne filtre pas (`listerPublicationsEtudiant`, `backend/services/evaluations/etudiant.js`) ; chaque publication porte `id_annee` et `id_periode`. Filtrer dans le téléphone une liste paginée serait faux : le filtre va au serveur.
- **Absences** : `GET /api/justificatifs/absences?du=&au=` prend déjà une période, 90 jours par défaut, **366 au plus** (`absencesDe`, `backend/services/absences/etatAbsence.js`). Une année ou un semestre tient dans cette borne : aucun changement du serveur. L'application l'appelle sans période (`mesAbsences()`, `mobile/src/justificatifs/api.js`), donc sur 90 jours.

### 12.2 Solution

1. **Serveur (une branche depuis `main`, après la fusion de #522)** : `listerPublicationsEtudiant` accepte `annee` et `periode` facultatifs, entiers positifs, ajoutés au `where` du contexte (`id_annee`, `id_periode`). Une valeur qui n'est pas un entier positif répond **400** (`FILTRE_INVALIDE`), jamais 500. Pas de droit nouveau ; la portée reste celle de la session. `docs/api/evaluations.md` décrit les deux paramètres.
2. **Application (version C)** : un composant partagé `FiltreAnneeSemestre` (deux sélecteurs accessibles, cibles de 44 px, texte à 200 %, droite à gauche) et un module pur `periodesFiltre.js` qui calcule le choix par défaut et la période `{ du, au }` d'un choix.
   - **Résultats** : la liste envoie `annee` et `periode` ; « Toute l'année » n'envoie que `annee`. Toujours rien de gardé sur le téléphone (§ 4 et § 7).
   - **Absences** : l'écran (`mobile/src/app/etudes/absences.jsx`, qui lit `mesAbsences()` sans cache) envoie `du` et `au` du semestre choisi, ou de l'année entière. L'année se borne à 366 jours ; une année plus longue en base se coupe à `date_debut + 365` et l'écran le dit (aucun cas connu). Une réponse arrivée pour un ancien choix est ignorée (dernier choix gagnant).
   - La liste des années vient de `/api/calendrier/annees`. Sans réseau : le filtre est caché, l'écran garde son comportement actuel.
3. **Mots** (fr, en ; arabe entre crochets, fourni par le chef) : « Année scolaire » / « School year » ; « Semestre » / « Semester » ; « Toute l'année » / « Whole year » ; « Aucune absence sur cette période. » / « No absence in this period. » ; « Aucun résultat publié pour cette période. » / « No published result for this period. ».

### 12.3 Fichiers

| Fichier | Créé / modifié | Rôle |
|---|---|---|
| `backend/services/evaluations/etudiant.js` | modifié | `annee`, `periode`, 400 sur une valeur invalide |
| `backend/tests/integration/evaluationsPublication.test.js` (ou un fichier voisin sous 300 lignes) | modifié | filtre par année, par semestre, 400, rien d'une autre école |
| `docs/api/evaluations.md` | modifié | les deux paramètres |
| `mobile/src/etudes/periodesFiltre.js` | créé | choix par défaut, bornes `{ du, au }`, borne de 366 jours |
| `mobile/src/etudes/FiltreAnneeSemestre.jsx` | créé | les deux sélecteurs |
| `mobile/src/etudes/resultatsApi.js` | créé (§ 5) | reçoit `annee` et `periode` |
| `mobile/src/justificatifs/api.js` | modifié | `mesAbsences({ du, au })` |
| `mobile/src/app/etudes/absences.jsx` | modifié | le filtre en tête ; reste sous 300 lignes |
| `mobile/src/app/etudes/resultats.jsx` | créé (§ 5) | le filtre en tête |
| `mobile/__tests__/periodesFiltre.test.js` | créé | défaut au milieu d'un semestre, entre deux semestres, hors année ; bornes ; 366 jours |

### 12.4 Tests ajoutés au § 8

- serveur : `annee` seule, `annee` et `periode`, `periode=abc` → 400, un autre étudiant et une autre école → rien ;
- application : le choix par défaut ; « Toute l'année » ; les absences demandent `du` et `au` du semestre ; une réponse d'un ancien choix n'écrase pas le nouveau ; sans réseau, pas de filtre et pas de plantage.

### 12.5 Livraison

Deux branches, un seul agent (l'agent de Cursor) : le serveur depuis `main` (PR vers `main`), puis l'application depuis `feat/mob-ab-c` avec le reste de l'étape 4. Le site (`MesResultats.jsx`) n'est pas filtré dans ce lot : le chef l'a demandé pour l'application.
