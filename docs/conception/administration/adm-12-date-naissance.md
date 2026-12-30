# ADM-12 · Date de naissance d'un étudiant : conception

| | |
|---|---|
| Module | [ADM](../../plan/modules/ADM-administration.md) · identifiant et numéro de migration **à confirmer** par la coordination |
| Branche | `etude/adm-12-date-naissance`, depuis `origin/main` `911698449` |
| Rédigé par | session « Coordination Cursor », le 2026-12-28 |
| **Validé** | par le chef de projet, le 29 déc. 2026, avec les cinq propositions du § 3. Réponse donnée à la coordination de Cursor |

## 1. Objet et critère de « terminé »

Les écoles connaissent la date de naissance de leurs étudiants ; Planner ne la demande pas. Une fonction réservée aux majeurs ne peut donc pas appliquer sa règle au serveur.

**Terminé quand :**

1. la scolarité saisit, corrige ou efface la date d'un étudiant, et l'importe avec sa liste ;
2. l'étudiant lit la sienne, et personne d'autre ne la reçoit, par aucune route ;
3. le serveur répond à une seule question, « cette personne est-elle majeure ? », et répond **non** quand il ne sait pas ;
4. une école qui ne remplit rien ne voit aucune différence ;
5. la date disparaît avec l'anonymisation ou la suppression du compte.

**But unique** : protéger les mineurs. La date ne sert ni aux statistiques, ni au moteur, ni à l'assistant.

## 2. Ce qui existe

| Élément | Constat | Dans ce plan |
|---|---|---|
| [`Etudiant.js`](../../../backend/models/Etudiant.js) | numéro, niveau, date d'inscription ; de nombreuses lectures rendent la ligne entière | on n'y ajoute rien (§ 4.1) |
| [`etudiantRoutes.js`](../../../backend/routes/etudiantRoutes.js) | `etudiants.lire` pour quatre rôles, `etudiants.ecrire` pour la scolarité | la date suit `etudiants.ecrire` |
| [`etudiantController.js`](../../../backend/controllers/etudiantController.js) | l'import crée des comptes ; une ligne dont le numéro existe est refusée | colonne facultative, et un complément à part (lot 3) |
| [`fiche.js`](../../../frontend/src/components/etudiants/fiche.js) | modèle CSV de huit colonnes | une neuvième, facultative |
| [`anonymisation.js`](../../../backend/services/desactivation/anonymisation.js) | efface l'identité en une transaction | une suppression de plus |
| INS-01 | case « j'ai 18 ans, ou mon représentant légal a donné son accord », sans date de naissance (chef, 30 nov.) | inchangé : un candidat ne donne pas sa date |

## 3. Questions et réponses

Déjà décidé par le chef le 28 déc. 2026, dans l'autorisation d'écrire ce plan : champ facultatif ; sur la fiche et à l'import ; vu par la scolarité et l'étudiant ; modifié par la scolarité seule, avec une trace ; jamais le mot « mineur » à l'écran ; effacé à l'anonymisation.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | À quel âge est-on majeur ? L'âge change selon le pays | un réglage de l'école, de 18 à 21 ans, à 18 ans au départ | oui, 29 déc. 2026 | lot 1 |
| 2 | Des registres portent « 1er janvier » quand le jour exact est inconnu. Que fait-on ? | on accepte la date, mais la personne n'est comptée majeure qu'à la fin de l'année de sa majorité | oui, 29 déc. 2026 | lot 1 |
| 3 | Comment remplir la date des étudiants déjà inscrits ? | un import à part, de deux colonnes : numéro et date. Il remplit les dates vides et ne remplace jamais une date présente ; les écarts sont listés | oui, 29 déc. 2026 | lot 3 |
| 4 | Ajoute-t-on la date sur les attestations et les relevés ? | pas dans cette fonction : un autre but, donc une autre décision | oui, 29 déc. 2026 | non |
| 5 | L'administrateur technique voit-il la date ? | seulement s'il a déjà le droit de modifier les fiches des étudiants | oui, 29 déc. 2026 | lot 1 |

## 4. Solution

### 4.1 Une table à part

La date va dans sa propre table, pas dans `Etudiants`. Beaucoup de réponses rendent la ligne `Etudiants` telle quelle : une colonne de plus y partirait partout, vers les enseignants compris. Avec une table à part, la date ne sort que si une route la demande.

```mermaid
flowchart LR
    S[Scolarité<br/>etudiants.ecrire] -->|écrit, lit| R[Route de la date]
    E[Étudiant] -->|lit la sienne| R
    R --> T[(NaissancesEtudiants)]
    F[Fonction réservée aux majeurs] -->|est-elle majeure ?| M[estMajeur]
    M --> T
    M -->|oui ou non, jamais la date| F
```

### 4.2 Les routes

| Route | Droit | Reçoit | Rend |
|---|---|---|---|
| `GET /api/etudiants/:id/naissance` | l'étudiant lui-même, ou `etudiants.ecrire` dans sa portée | rien | `{ date_naissance }`, ou `null` |
| `PUT /api/etudiants/:id/naissance` | `etudiants.ecrire` dans sa portée | `{ date_naissance }`, une date ou `null` pour effacer | la même chose |
| `POST /api/etudiants/import` | inchangé | colonne `date_naissance` facultative | bilan |
| `POST /api/etudiants/naissances/import` (lot 3) | `etudiants.ecrire` | lignes `numero_etudiant`, `date_naissance` | bilan |

Hors de sa portée, la réponse est 404, comme pour un étudiant absent. Aucune autre réponse ne change : ni la liste, ni la fiche, ni la recherche, ni les exports.

### 4.3 La question « est-elle majeure ? »

`estMajeur(idUser)` lit la date et l'âge de majorité de l'école, avec le jour de l'école (son fuseau). Elle rend `true` seulement si la date est connue et l'âge atteint. Date absente, compte anonymisé, erreur de lecture : `false`.

Une fonction qui s'en sert ne dit jamais pourquoi elle est fermée : « Cette option n'est pas disponible pour votre compte. » L'école lit la même phrase. Aucune liste de mineurs n'existe dans Planner.

### 4.4 Les écrans

- **Fiche de l'étudiant, scolarité** : un champ date, facultatif, dans la fiche existante. Aide : « Sert à appliquer les règles d'âge. Visible par la scolarité et l'étudiant. »
- **Compte de l'étudiant, site et téléphone** : la date en lecture, avec « Une erreur ? Écrivez à la scolarité. » Rien ne s'affiche si elle est vide.
- **Import** : la neuvième colonne du modèle, marquée facultative.
- **Réglages de l'école** : l'âge de majorité.

### 4.5 L'import

- Formats acceptés : `AAAA-MM-JJ` et `JJ/MM/AAAA`. Toute autre écriture est refusée, avec le numéro de la ligne. L'aide montre un exemple.
- **Jour et mois inversés** : `04/25/2007` est refusé, car il n'y a pas de mois 25. Si un fichier contient au moins une date de ce genre, aucune de ses dates à barres obliques n'est enregistrée : `03/04/2007` y serait lu de travers. Le bilan demande de corriger le format, en une seule phrase.
- **Dates suspectes** : si plus d'une ligne sur cinq, et au moins dix, porte la même date, le bilan prévient. Rien n'est bloqué.
- Une date refusée n'empêche pas de créer l'étudiant : il est créé sans date, et le bilan le dit.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/<numéro>-naissances-etudiants.js` | créé | table et réglage de l'âge | 60 |
| `backend/models/NaissanceEtudiant.js` | créé | la table | 40 |
| `shared/dateNaissance.js` | créé | lecture stricte d'une date, commune au site, au téléphone et au serveur | 60 |
| `backend/services/etudiants/naissance.js` | créé | lire, écrire, effacer, `estMajeur` | 120 |
| `backend/services/etudiants/importNaissances.js` | créé (lot 3) | le complément | 120 |
| `backend/routes/etudiantRoutes.js` | modifié | les routes et leurs droits | +25 |
| `backend/controllers/etudiantController.js` | modifié | la colonne de l'import ; le fichier dépasse déjà 200 lignes, la logique va dans le service | +5 |
| `backend/services/desactivation/anonymisation.js` | modifié | effacer la date | +1 |
| `frontend/src/components/etudiants/` | modifié | champ, modèle CSV, bilan | +60 |
| Compte de l'étudiant, site et `mobile/src/compte/` | modifié | lecture | +20 chacun |
| `docs/conformite/registre-traitements.md` | modifié | une ligne | — |

## 6. Données et migration

| Table | Colonnes | Remarques |
|---|---|---|
| `NaissancesEtudiants` | `id_user` (clé, vers `Etudiants`, suppression en cascade), `date_naissance` (DATEONLY, obligatoire), `modifie_le`, `modifie_par` (peut devenir nul) | pas de ligne = date inconnue |
| `ConfigurationEtablissement` | `age_majorite`, entier, 18 au départ | de 18 à 21 |

- Numéro de migration : à réserver auprès de la coordination de VS Code.
- Étape « étendre » seulement : rien n'est retiré ni rempli. Une base existante reste sans date.
- Retour arrière : il efface les dates saisies. La migration le refuse si la table n'est pas vide, sauf ordre explicite.

## 7. Sécurité, isolation et exigences produit

- **Contrôle strict des entrées** (règle du chef, 28 déc.) : liste fermée de champs ; une vraie date du calendrier, passée, de moins de 120 ans ; le 30 février est refusé et non corrigé. Tests de refus pour chaque cas.
- **Trace** : le journal de sécurité note qui a changé la date de qui, et quand. Il ne note jamais la date, ni l'ancienne ni la nouvelle.
- **Journaux** : la date n'apparaît ni dans les journaux du serveur, ni dans une adresse, ni dans un message d'erreur.
- **Isolation** : lecture et écriture dans l'école et la portée du compte. 404 sinon.
- **Jamais envoyée** : ni à l'IA, ni par courriel, ni en notification, ni dans un calendrier abonné.
- **Téléphone** : la date n'est pas gardée dans le cache hors connexion.
- **Garde** : un test liste les fichiers du serveur qui ont le droit de nommer `NaissanceEtudiant` ; un autre lit les réponses des routes qui montrent un étudiant et échoue si la date s'y trouve.
- **Conformité** : une ligne au registre, avec le but, les destinataires et la durée (celle du compte). La note d'information aux étudiants est à relire par le juriste de l'école. Ce plan n'est pas un avis juridique.
- **Étudiants dans MOB-26** : cette fonction rend le contrôle possible ; elle ne l'ouvre pas. Il faut encore l'avis d'un juriste et l'accord du chef.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur, où quelques étudiants ont 17 ans. Le réglage de l'âge et la réponse « non » par défaut restent justes pour un lycée ou un collège.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M17 | [14](../../etude-marche/14-reprendre-et-depasser.md) : un pays écrit dans le produit | appliquée | l'âge de majorité est un réglage de l'école |
| M18 | 14 : le supérieur oublié | appliquée | le cas de l'étudiant de 17 ans est traité |
| § 4, point 3 | 14 : tester l'isolation, élève contre élève compris | appliquée | tests du § 8 |
| Fiches lisibles par tous | [09](../../etude-marche/09-failles-erp-scolaires.md), § sur les fiches d'élèves : date de naissance lue par tout élève connecté chez un concurrent | appliquée | table à part, deux lecteurs seulement |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Un élève sans téléphone ni ordinateur** | la scolarité saisit la date et la corrige à sa demande | parcours de la fiche |
| **B. Connexion lente ou coupée** | un champ de plus sur une fiche existante ; un import refusé en chemin peut être relancé, il ne remplace rien | poids mesuré dans la PR ; test de reprise |
| **C. Ce qu'a l'école** | une feuille de calcul suffit ; rien ne se projette | modèle CSV |

## 8. Tests

- **Lecture d'une date** : formats admis, 29 février, 30 février, date à venir, plus de 120 ans, texte, nombre, liste, objet, champ en trop.
- **`estMajeur`** : la veille, le jour et le lendemain de l'anniversaire, dans deux fuseaux ; né un 29 février ; né un 1er janvier ; date absente ; âge réglé à 21 ans.
- **Droits** : chaque rôle ; un autre étudiant ; une autre portée ; une autre école.
- **Fuite** : la date ne sort d'aucune réponse qui montre un étudiant, et d'aucun journal.
- **Effacement** : anonymisation, suppression du compte.
- **Import** : colonne absente, vide, mauvaise ; dates identiques ; jour et mois inversés ; complément qui ne remplace pas.
- **Migration** : montée sur une base remplie, refus du retour arrière si des dates existent.

## 9. Étapes

| Lot | Contenu | Taille |
|---|---|---|
| 1 | Migration, service, routes, `estMajeur`, gardes, anonymisation, registre | M |
| 2 | Fiche de la scolarité, colonne de l'import, compte de l'étudiant (site et téléphone), réglage de l'âge | M |
| 3 | Complément des étudiants déjà inscrits | S |

- Le lot 1 utilise le module de contrôle des entrées de QUA-21 s'il est fusionné.
- Chaque lot passe par une relecture de sécurité. La fusion du lot 1 revient au chef (migration).
- Risque accepté : une date fausse saisie par l'école donne une réponse fausse. La trace et la lecture par l'étudiant limitent ce risque.
