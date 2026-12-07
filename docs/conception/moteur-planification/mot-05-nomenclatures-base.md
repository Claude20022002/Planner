# MOT-05 · Profils et nomenclatures lus dans la base — conception

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · chantier ouvert le 2026-11-15 |
| Branche | `doc/mot-05-nomenclatures-base`, coupée de `origin/main` (`fd11fa82`, 2026-12-06) |
| Rédigé par | agent Qoder, le 2026-12-06 |
| **Validé** | en attente — **conception seule, aucun code** |

> État de départ lu à distance sur `origin/main` (`fd11fa82`), jamais dans cet arbre ni dans une branche de tâche.
> Le lot n'est pas codable aujourd'hui : il attend VSC-01 (PR #215, ouverte, non fusionnée) et la décision Q-08.
> Il est concevable, et c'est lui qui débloque FOR-01, FOR-02 et la fin de MOT-06.

## 1. Objet et critère de « terminé »

**Objet** (recopié du fichier du module) : profils et nomenclatures lus dans la base (cycle, niveau, classe,
demi-groupe, groupe transversal de langue ou d'option), à la place de `backend/config/referentiel.js`, importé
aujourd'hui par 30 fichiers. **Version réduite à l'étape 2, complète à l'étape 3.**

**Critère de « terminé »**, en trois preuves :

1. une école du supérieur, autre que celle de l'installation existante, **configure son vocabulaire sans
   toucher au code** : types de salle, régimes de formation, écoles internes, puis cycles et niveaux ;
2. un test montre que **les deux chemins** — listes statiques de `config/referentiel.js` et listes lues en
   base — donnent le **même résultat** pendant toute la transition, et que le problème sérialisé envoyé au
   solveur est **identique à l'octet** avant et après la bascule ;
3. **aucun calcul** ne lit la base pour une nomenclature : la lecture se fait au démarrage et à l'écriture,
   jamais dans la boucle de préparation ni dans une fonction de normalisation.

Ce que ce plan ne fait pas : il ne code rien. Il tranche la cible, la bascule, les dépendances et les tests.

## 2. Ce qui existe

### 2.1 L'inventaire réel des importeurs

Produit par une commande, pas de mémoire :

```powershell
git grep -l "config/referentiel" origin/main -- backend   # → 30 fichiers
git grep -n "config/referentiel" origin/main -- backend   # → le détail ci-dessous
```

**30 fichiers** importent `backend/config/referentiel.js` sur `origin/main` : 13 modèles, 3 contrôleurs,
1 middleware, 9 services, 3 migrations, 1 test. Le fichier du module dit « 28 fichiers » : le chiffre a vieilli
(il est hors de mon périmètre d'écriture ; à corriger à la livraison du code).

| # | Fichier | Ce qu'il consomme |
|---|---|---|
| 1 | `backend/models/Annonce.js` | `PORTEES_EVENEMENT` |
| 2 | `backend/models/CoursComposante.js` | `TYPES_COMPOSANTE`, `NIVEAUX_GROUPE`, `MODALITES` (colonnes `ENUM`) |
| 3 | `backend/models/Creneau.js` | `JOURS_SEMAINE`, `REGIMES`, `VARIANTES_GRILLE` |
| 4 | `backend/models/Disponibilite.js` | `PREFERENCES_CRENEAU` |
| 5 | `backend/models/Enseignant.js` | `STATUTS_ENSEIGNANT` |
| 6 | `backend/models/EnseignementEnseignant.js` | `ROLES_SERVICE`, `STATUTS_SERVICE` |
| 7 | `backend/models/Evenement.js` | `TYPES_EVENEMENT`, `PORTEES_EVENEMENT` |
| 8 | `backend/models/Filiere.js` | `REGIMES`, `ECOLES`, `CYCLES` (colonnes `ENUM`) |
| 9 | `backend/models/Groupe.js` | `TYPES_GROUPE` (`ENUM`), `normaliserAnnee` (crochet `beforeSave`) |
| 10 | `backend/models/Periode.js` | `CODES_PERIODE` |
| 11 | `backend/models/Reservation.js` | `STATUTS_RESERVATION`, `TYPES_RESERVATION` |
| 12 | `backend/models/ReservationParticipant.js` | `ROLES_PARTICIPANT` |
| 13 | `backend/models/Salle.js` | `TYPES_SALLE` (`isIn`), `RESERVABLE_PAR` (`ENUM`) |
| 14 | `backend/controllers/coursController.js` | `normaliserTypeComposante`, `periodeDuSemestre` |
| 15 | `backend/controllers/groupeController.js` | `anneeDepuisNiveau` |
| 16 | `backend/controllers/salleController.js` | `TYPES_SALLE`, `RESERVABLE_PAR`, `normaliserTypeSalle` |
| 17 | `backend/middleware/validationMiddleware.js` | 18 listes d'un seul bloc + `normaliserTypeSalle` (validation des corps de requête) |
| 18 | `backend/services/annees/annees.js` | `normaliserAnnee` |
| 19 | `backend/services/annonces/annonces.js` | `PORTEES_EVENEMENT` |
| 20 | `backend/services/enseignants/ligneImport.js` | `STATUTS_ENSEIGNANT` |
| 21 | `backend/services/moteur/valeurs/controleMarge.js` | `TYPES_SALLE` (clés des barèmes de marge MP-1) |
| 22 | `backend/services/planning/affectationRules.js` | `anneeDepuisNiveau` |
| 23 | `backend/services/planning/controleChampsSalle.js` | `normaliserTypeSalle` |
| 24 | `backend/services/planning/enseignements.js` | `anneeDepuisNiveau`, `normaliserAnnee`, `periodeDuSemestre` |
| 25 | `backend/services/planning/groupes.js` | `RANG_TYPE_GROUPE` |
| 26 | `backend/services/planning/preparation.js` | `anneeDepuisNiveau`, `normaliserAnnee`, `periodeDuSemestre` |
| 27 | `backend/migrations/0003-campus-salles.js` | `normaliserTypeSalle` |
| 28 | `backend/migrations/0006-maquette.js` | `normaliserTypeComposante` |
| 29 | `backend/migrations/0007-groupes.js` | `anneeDepuisNiveau` |
| 30 | `backend/tests/utils/referentiel.test.js` | les listes et les normalisations (test existant) |

Deux précisions d'inventaire :

- **Aucun fichier du site ni de l'application mobile n'importe ce module** : le site reçoit les types de salle
  par `GET /api/salles/referentiel` (`frontend/src/components/salles/useSalles.js:38`), mais il **réécrit
  certains libellés en dur** (`frontend/src/components/configuration/margeAffichage.js:7` compare
  `'Salle de cours'`, `'Salle TD'`, `'Amphithéâtre'` ; `frontend/src/i18n/en.js:1976` les traduit). C'est le
  vrai troisième lecteur, et il n'est pas dans l'inventaire `git grep`.
- `backend/config/referentiel.js` fait **96 lignes, 30 exports** : 21 listes fermées, 5 fonctions de
  normalisation, 2 alias, 2 ré-exports (`shared/offresStage.js`).

### 2.2 Ce que le fichier contient, et où chaque chose vit en base

| Contenu | Référence de code actuelle | Forme en base aujourd'hui |
|---|---|---|
| Types de salle | `Salle.type_salle` | `STRING` + `isIn(TYPES_SALLE)` — pas d'`ENUM`, donc extensible sans `ALTER` |
| Écoles internes | `Filiere.ecole` | **`ENUM('engineering','business')` non nul, valeur par défaut `engineering`** |
| Cycles | `Filiere.cycle` | **`ENUM`** (`prepa`, `licence`, `ingenieur`, `master`, `executive`) |
| Régimes | `Filiere.regime`, `Creneau.regime` | `ENUM` |
| Types de groupe | `Groupe.type_groupe` | **`ENUM('promotion','td','tp')`**, hiérarchie par `id_groupe_parent` |
| Niveau | `Groupe.niveau` | **texte libre** (`« 4A \| IIIA (S7) »`), plus `Groupe.annee` (entier) calculé par `anneeDepuisNiveau` |
| Demi-groupe | `CoursComposante.niveau_groupe` | `ENUM('promotion','td','tp')` |
| Groupe transversal | — | **rien** : le catalogue le marque `etat: absent` (`GRP.HIER.LANGUES`, `GRP.HIER.OPTIONS`) |
| Cycle et niveau comme cibles MP‑1 | `ValeurParametre.id_portee` | **pas de table** : R‑8 de la relecture MP‑1 le note comme limite connue |

### 2.3 Les cinq faits qui commandent la conception

1. **Les listes servent à définir des colonnes `ENUM`.** `DataTypes.ENUM(...TYPES_GROUPE)` est figé au
   chargement du modèle ; une liste qu'une école modifie ne peut pas rester un `ENUM` (sauf redémarrage et
   `ALTER`). Toute nomenclature réellement ouverte par l'école impose donc `STRING` + validation, pas `ENUM`.
2. **Les fonctions de normalisation sont pures, synchrones et appelées dans des boucles.**
   `preparation.js:127-128` appelle `anneeDepuisNiveau` dans `modules.map` **et** dans `groupes.some` :
   O(modules × groupes) appels par préparation. Occurrences sur `origin/main` (imports compris) :
   `anneeDepuisNiveau` 15, `normaliserTypeSalle` 15, `normaliserAnnee` 11, `periodeDuSemestre` 10,
   `normaliserTypeComposante` 7, `RANG_TYPE_GROUPE` 3. **Aucune de ces fonctions ne peut devenir asynchrone
   sans réécrire des boucles dans 9 fichiers.**
3. **Trois migrations importent le module** (`0003`, `0006`, `0007`). Une migration ne doit pas dépendre de
   données que la même installation n'a pas encore : le module doit continuer de fonctionner **sans base**.
4. **Les barèmes de marge MP‑1 sont indexés par le libellé du type de salle**
   (`SAL.CAPACITE.MARGE_PCT` = `{ "Salle de cours": 10, ... }`, contrôlé par `controleMarge.js`). Renommer un
   type de salle, c'est **migrer des données versionnées d'un autre domaine** (MOT‑01/MOT‑14).
5. **`Groupe.niveau` est du texte libre** écrit par l'import, la saisie et le site ; `Groupe.annee` en est
   déduit. Introduire `id_niveau` demande une reprise et un chemin de repli, jamais une bascule sèche.

## 3. Questions au chef

Rien n'est encore répondu. Chaque question porte une recommandation et son coût (échelle du dépôt :
S = ½ journée, M = 2 j, L = 5 j, bruts).

| N° | Décision demandée | Recommandation | Coût | Bloque |
|---|---|---|---|---|
| **Q‑08** (`decisions.md`) | Le catalogue n'a pas de profil maternelle ([profils.md](catalogue/profils.md) : primaire, collège, lycée, formation, université) ; la maternelle est-elle générée ? | **Non.** La maternelle reste en saisie simple avec Q‑07. Aucun profil n'est ajouté. Le cycle « maternelle » existe comme **donnée** (Cycle/Niveau) sans profil de moteur. | 0 j. Si l'on ajoutait le profil : ½ j de fichier de valeurs + pages du catalogue régénérées + tests, **et** un jeu de valeurs à faire valider par un pédagogue (choix de produit, pas technique) | MOT‑05 (liste des profils), MOT‑07 |
| MQ‑1 | Quelle frontière entre la base et le code ? | La règle de D‑06, appliquée strictement : ce que **l'école possède ou varie** va en base (types de salle, régimes, écoles internes, cycles, niveaux) ; ce qui décrit **le comportement du produit, un workflow ou le solveur** reste dans le code (jours, périodes S1/S2, types de composante, statuts, rôles, préférences, portées d'événement) ; le **sens** des normalisations reste toujours dans le code. | 0 j (règle) | MOT‑05 |
| MQ‑2 | Une table `Nomenclature` générique, ou une table par famille ? | **Une table générique** (`famille`, `code`, `libelle`, …), plus deux tables dédiées `Cycle` et `Niveau` (elles portent une hiérarchie et des identifiants cibles de MP‑1). | Générique : 1 migration, 1 modèle, 1 chargeur. Une table par famille : 5 tables, 5 modèles, 5 migrations, plus de jointures — **+2 j** et plus de surface de revue | MOT‑05 |
| MQ‑3 | `Filiere.ecole` (`engineering`/`business`) : nomenclature ou suppression ? | **Nomenclature** `ecole_interne`, valeurs actuelles reprises, **aucune valeur par défaut sur une base neuve** ; une école qui n'a qu'une structure interne laisse la famille vide et le champ disparaît des écrans. | S (colonnes + 2 écrans), dans une migration de type « élargir puis convertir » | MOT‑05, ADM |
| MQ‑4 | Le `code` d'une nomenclature est-il le libellé actuel ? | **Oui à l'étape 2** : `code = libellé actuel` (stable), `libelle` séparé pour l'affichage et la traduction. Une nouvelle valeur reçoit un code court choisi par l'école. Cela évite de réécrire les barèmes MP‑1 et les 8 clés de traduction du site. | 0 j. Renommer un libellé deviendrait une migration de données : **refusé** | MOT‑05 |
| MQ‑5 | `Groupe.id_niveau` : à l'étape 3 ou plus tard ? | **Étape 3**, en additif : colonne nullable, reprise par correspondance de code, `Groupe.niveau` (texte) **conservé** jusqu'à l'étape 7. | M | MOT‑05 (étape 3), ADM |
| MQ‑6 | Les groupes transversaux : MOT‑05 les crée ou les lit ? | **Lit seulement.** VSC‑07 crée la nature transversale (migration 0065, étape 5) ; MOT‑05 livre un lecteur testé sur une base **sans** donnée transversale. | ½ j (lecteur + fixture vide) | MOT‑05, MOT‑06 |
| MQ‑7 | Qui écrit les nomenclatures (écrans) ? | **ADM** ouvre les écrans sur le modèle de MOT‑05 ; MOT‑05 ne livre que le schéma, l'API de lecture et le chargement. Sinon le lot devient XL. | Écrans : +2 j côté ADM, hors MOT‑05 | MOT‑05, étape 2 |
| MQ‑8 | Numéros de migration | **À réserver au coordinateur à l'ouverture du code** (0105 est la dernière sur `origin/main` ; 0106 est annoncée réservée à STA‑02 lot 2). Ce plan n'écrit aucun numéro. | 0 j | MOT‑05 |

Ce que ce plan laisse au chef : Q‑08 et MQ‑1 à MQ‑7. Ce qu'il laisse au coordinateur : MQ‑8, et la ligne
d'avancement du module (à la livraison du **code**, pas du plan).

## 4. Solution

### 4.1 Principe

Le vocabulaire sort du fichier et entre en base ; **le sens reste dans le code**. Les 30 importeurs ne
changent pas : `config/referentiel.js` garde ses 30 exports et son comportement synchrone, mais ses valeurs
sont construites **une fois au démarrage** depuis la base, avec repli sur les listes statiques quand la base
n'est pas disponible (migrations, tests, scripts).

```mermaid
sequenceDiagram
    participant S as server.js
    participant N as services/referentiel/nomenclatures.js
    participant DB as Base de l'école
    participant C as config/referentiel.js
    participant A as app.js (30 importeurs)

    S->>N: chargerNomenclatures()
    N->>DB: SELECT Nomenclature, Cycle, Niveau
    DB-->>N: lignes (dizaines)
    N->>N: instantané figé
    S->>A: await import("./app.js")
    A->>C: import des 30 exports
    C->>N: instantane() → listes
    N-->>C: listes lues en base
    Note over C: base absente (migration, test) → listes statiques
```

### 4.2 La cible : tables, clés, unicité, contraintes

**`Nomenclature`** — vocabulaire fermé, plat, une ligne par valeur (propriétaire : ADM ; MOT lit).

| Colonne | Type | Contrainte |
|---|---|---|
| `id_nomenclature` | `INTEGER` | clé primaire |
| `famille` | `STRING(40)` | non nul ; `type_salle`, `regime_formation`, `ecole_interne`, puis `nature_groupe` (VSC‑07) |
| `code` | `STRING(60)` | non nul, **stable**, jamais réécrit |
| `libelle` | `STRING(120)` | non nul ; affichage et traduction |
| `ordre` | `INTEGER` | non nul, défaut 0 |
| `systeme` | `BOOLEAN` | vrai = fourni par le produit, non supprimable (règle de service, testée) |
| `actif` | `BOOLEAN` | défaut vrai ; on masque, on ne supprime pas |

Contrainte d'unicité : **`UNIQUE (famille, code)`**. Aucune clé étrangère entrante : les colonnes métier
gardent le `code` en texte (voir MQ‑4), ce qui évite une jointure sur le chemin du calcul.

**`Cycle`** — propriétaire ADM, cible de la portée MP‑1 `cycle` :

| Colonne | Type | Contrainte |
|---|---|---|
| `id_cycle` | `INTEGER` | clé primaire |
| `code` | `STRING(40)` | **`UNIQUE`**, non nul |
| `libelle` | `STRING(120)` | non nul |
| `ordre` | `INTEGER` | non nul |

**`Niveau`** — propriétaire ADM, cible de la portée MP‑1 `niveau` (R‑8) :

| Colonne | Type | Contrainte |
|---|---|---|
| `id_niveau` | `INTEGER` | clé primaire |
| `id_cycle` | `INTEGER` | **`REFERENCES Cycle(id_cycle)`**, non nul |
| `code` | `STRING(40)` | non nul |
| `libelle` | `STRING(120)` | non nul |
| `annee_etudes` | `INTEGER` | nullable (ce que `anneeDepuisNiveau` devine aujourd'hui) |
| `ordre` | `INTEGER` | non nul |

Contrainte d'unicité : **`UNIQUE (id_cycle, code)`** — « 4A » peut exister dans deux cycles ; l'identifiant
stable reste `id_niveau`, que MP‑1 stocke dans `id_portee`.

**Colonnes métier touchées**, dans l'ordre où elles changent :

| Colonne | Aujourd'hui | Étape 2 | Étape 3 |
|---|---|---|---|
| `Filiere.ecole` | `ENUM` non nul, défaut `engineering` | `STRING` validé contre `Nomenclature(ecole_interne)`, sans défaut | inchangé |
| `Salle.type_salle` | `STRING` + `isIn` | validé contre la base (chargée au démarrage) | inchangé |
| `Filiere.cycle` | `ENUM` | inchangé | **`id_cycle`** (`REFERENCES Cycle`), reprise par code |
| `Groupe.niveau` | texte libre | inchangé | + `id_niveau` nullable, texte conservé |
| `Groupe.type_groupe` | `ENUM('promotion','td','tp')` | inchangé | inchangé (hiérarchie du solveur, reste du code) |
| `Groupe` (transversal) | — | — | lecture seule de `nature_groupe` (créée par VSC‑07) |

Contraintes d'intégrité à écrire : un `code` de `Nomenclature` **ne se modifie jamais** (règle de service) ;
une ligne `systeme = true` ne se désactive pas si des données l'utilisent (comptage avant désactivation) ;
une valeur inconnue à l'écriture est **refusée en la nommant** (EP‑4), jamais convertie en silence.

### 4.3 Ce qui reste en configuration statique

| Reste dans `config/referentiel.js` | Pourquoi |
|---|---|
| `JOURS_SEMAINE`, `CODES_PERIODE` (S1/S2) | sémantique du calendrier de planification, lue par le solveur ; les périodes **scolaires** sont à VSC‑04 (N7) |
| `VARIANTES_GRILLE` | couplée aux colonnes de `Creneau` et aux rangs recalculés |
| `TYPES_GROUPE`, `RANG_TYPE_GROUPE` | hiérarchie du moteur (promotion → TD → TP), pas un vocabulaire |
| `TYPES_COMPOSANTE`, `NIVEAUX_GROUPE` | granularité du solveur (CM/TD/TP/Projet) |
| `MODALITES`, `STATUTS_ENSEIGNANT`, `ROLES_SERVICE`, `STATUTS_SERVICE`, `PREFERENCES_CRENEAU` | produit et workflow |
| `TYPES_RESERVATION`, `STATUTS_RESERVATION`, `ROLES_PARTICIPANT`, `TYPES_EVENEMENT`, `PORTEES_EVENEMENT`, `RESERVABLE_PAR` | produit (qui a le droit, quel événement bloque quoi) |
| `DEVISES`, `STATUTS_OFFRE_STAGE` | déjà dans `shared/offresStage.js`, partagé serveur/site |
| `ALIAS_TYPES_SALLE` et les 5 fonctions de normalisation | **le sens** (D‑06) : ils traduisent l'ancien vers le nouveau et restent purs |
| `config/parametresPlanning.js`, catalogue JSON (498 paramètres, 5 profils) | MOT‑01 ; un profil est un jeu de **valeurs**, pas une nomenclature |

Changer une ligne de ce tableau est une **nouvelle fonction**, pas une extension de MOT‑05.

### 4.4 Étape 2 (réduite) et étape 3 (complète), et ce qui bascule

**Étape 2 — « une deuxième école du supérieur se configure seule »**

- tables `Nomenclature` et `Cycle`, reprises des listes actuelles pour l'installation existante ;
- familles ouvertes : `type_salle`, `regime_formation`, `ecole_interne` ;
- `Filiere.ecole` : `ENUM` → `STRING` validé (élargir, puis convertir) ;
- l'adaptateur de démarrage et le repli statique ;
- **pas** de `Niveau`, **pas** de `id_niveau`, **pas** de profil maternelle.

**Étape 3 — « le supérieur jusqu'au bout »**

- table `Niveau` + `Groupe.id_niveau` (additif, texte conservé) ;
- `Filiere.cycle` → `id_cycle` ;
- portées MP‑1 `niveau` et `cycle` **vérifiables** (R‑8) : l'écran ne propose que des cibles existantes ;
- `nature_groupe` (`langue`, `option`) **lue** (créée par VSC‑07, étape 5) ;
- phase de contrat : les familles déplacées ne sont plus lues dans le fichier que par le repli de test.

| Bascule entre les deux | Étape 2 | Étape 3 |
|---|---|---|
| Types de salle, régimes, écoles internes | en base | en base |
| Cycles | en base (table) | en base, **cible MP‑1** |
| Niveaux | texte libre | en base, **cible MP‑1** |
| Groupes transversaux | absents | lus (données fournies par VSC‑07) |
| Repli statique | chemin de production | **chemin de test seulement** |

### 4.5 La bascule : un adaptateur synchrone alimenté au démarrage

**Choix recommandé : adaptateur synchrone alimenté au démarrage**, et non injection progressive.

*Pourquoi pas l'injection progressive* : rendre les listes et les normalisations asynchrones oblige à
réécrire des boucles dans `preparation.js`, `enseignements.js`, `affectationRules.js`, `groupes.js`,
`annees.js` (O(modules × groupes) appels), soit 9 services et leurs tests — et à payer une requête par appel
si la lecture est naïve.

*Pourquoi l'adaptateur* : les 30 importeurs restent intacts ; la lecture est **une fois par processus**, pas
par calcul ; le repli statique garantit que les migrations et les tests ne dépendent pas de la base.

**Ordre de démarrage.** `server.js` charge les nomenclatures **avant** d'importer l'application :

```js
// server.js — l'ordre est le contrat
import { chargerNomenclatures } from "./services/referentiel/nomenclatures.js";
await chargerNomenclatures();                 // remplit un instantané figé ; échec → repli
const { default: app } = await import("./app.js");
```

`config/referentiel.js` construit ses exports depuis `instantane()` ; si l'instantané est vide, il rend les
listes de `config/referentielParDefaut.js` (les listes actuelles, déplacées sans changement). Les modèles,
les migrations et les scripts continuent donc de fonctionner **sans base**.

**Rechargement et cohérence.** Une écriture de nomenclature reconstruit un **nouvel** instantané et le pose
d'un seul coup : un calcul en cours garde l'ancien, jamais un mélange. Pas de minuterie, pas de TTL.

**Coût** : S pour sortir les listes par défaut, M pour les tables + la reprise + le chargeur, S pour le
contrôle d'écriture et le rechargement, M pour `Niveau`/`id_niveau`/`Filiere.cycle` à l'étape 3 — soit
environ **L au total**, ce que le module annonce (M + L).

**Risque principal** : l'ordre d'évaluation des modules ESM. Si l'application était importée statiquement
ailleurs (tests, `seed.js`, scripts), l'instantané serait vide et le **repli** jouerait — silencieusement.
Parades : `source()` expose `« base »` ou `« defaut »` ; un test d'intégration exige `« base »` ; le test
différentiel (§ 8) compare les deux chemins sur le même jeu.

**Retour arrière** : retirer l'appel `chargerNomenclatures()` de `server.js` suffit — le fichier statique
reprend la main, les tables restent (inertes). Un commit, aucune donnée perdue.

### 4.6 Ce que VSC‑01 doit fournir avant que le code commence

Liste vérifiable ; chaque ligne dit **comment on la vérifie**.

| # | À obtenir | Vérification |
|---|---|---|
| 1 | PR #215 **fusionnée** ; `conception-c5-modele-donnees-scolaire.md` fait référence | `gh pr view 215 --json state` → `MERGED` |
| 2 | `Cycle` et `Niveau` décrits (clés, unicité, hiérarchie, codes stables) | C‑5 § 2 « Cycle et niveau » + § 6 étape 1 « Référentiels » |
| 3 | Propriétaire des tables (ADM) et migration « Référentiels » ouverte | C‑5 § 7 + un numéro réservé par le coordinateur |
| 4 | Lien niveau ↔ profil (`ETA.ID.PROFIL`) tranché, avec la portée | C‑5 § 4 + réponse à Q‑08 |
| 5 | `nature_groupe` (langue, option) : nom, valeurs, propriétaire VSC‑07 (0065) | C‑5 § 2 + complément § 4 |
| 6 | Règle de reprise : valeurs reprises pour l'installation existante, **base neuve neutre** | C‑5 § 6 étape 1, phrase « reprises uniquement les valeurs confirmées » |
| 7 | Contrat de transition : `Groupe.niveau` (texte) et `type_groupe` **conservés** | C‑5 § 3 « Groupe » |
| 8 | Recette commune C5‑6 : problème sérialisé du solveur identique avant/après | C‑5 § 9, règle C5‑6 |

Tant que 1 à 4 ne sont pas tenus, le code de MOT‑05 ne peut pas commencer : il écrirait un schéma que
VSC‑01 peut contredire. Les lignes 5 à 8 peuvent arriver pendant l'étape 2 (elles concernent l'étape 3).

## 5. Fichiers créés ou modifiés

Aucun fichier de code dans cette livraison. Ce tableau est la cible du **code**, après validation.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/moteur-planification/mot-05-nomenclatures-base.md` | créé | ce plan | — |
| `backend/config/referentielParDefaut.js` | créé | les listes actuelles, figées, sans import de base | < 120 |
| `backend/config/referentiel.js` | modifié | 30 exports construits depuis l'instantané, repli statique | < 120 |
| `backend/services/referentiel/nomenclatures.js` | créé | chargement, instantané figé, `source()`, rechargement | < 150 |
| `backend/models/Nomenclature.js`, `Cycle.js`, `Niveau.js` | créés | les trois tables | < 100 chacun |
| `backend/migrations/0xxx-nomenclatures.js`, `0xxx-reprise-niveaux.js` | créées | socle + reprise (numéros au coordinateur) | < 200 chacune |
| `backend/server.js` | modifié | charger avant d'importer `app.js` | +5 |
| `backend/models/Filiere.js`, `Groupe.js` | modifiés | `ecole` en texte validé ; `id_niveau` (étape 3) | +10 chacun |
| `backend/routes/referentielRoutes.js` | créé | lecture des nomenclatures (écrans ADM) | < 100 |
| `backend/tests/utils/nomenclatures.test.js`, `backend/tests/integration/nomenclaturesBascule.test.js` | créés | différentiel et bascule | < 250 chacun |
| Écrans de configuration | **hors MOT‑05** | ADM ouvre les écrans (MQ‑7) | — |

Hors périmètre d'écriture : `frontend/`, `mobile/`, `docs/plan/suivi.md`, `docs/plan/decisions.md`,
`docs/plan/modules/MOT-moteur.md` (à la livraison du code), le catalogue JSON, `solver/`.

## 6. Données et migration

- **Trois tables**, deux migrations (socle étape 2, reprise niveaux étape 3), numéros réservés par le
  coordinateur (MQ‑8).
- **Étendre puis convertir** : la reprise insère les valeurs actuelles **avant** que le lecteur change ;
  `Filiere.ecole` s'élargit (`ENUM` → `STRING`) sans perdre de valeur ; `Groupe.niveau` n'est jamais
  supprimé.
- **Base existante** : chaque `code` inséré est **exactement** le libellé actuel (`Salle de cours`…), pour que
  les barèmes MP‑1 et les traductions du site restent valides.
- **Base neuve** : aucune valeur d'école reprise (ni cycle, ni école interne) ; seules les valeurs marquées
  `systeme` du produit (types de salle génériques) sont proposées, et l'école les ajuste.
- **Retour arrière** : les migrations sont additives ; le retour se fait par le code (§ 4.5), pas par une
  migration inverse.

## 7. Sécurité, isolation et exigences produit

- **Isolation (D‑01)** : les nomenclatures vivent **dans la base de l'école**. Aucune colonne d'établissement,
  aucun canal I‑1 à I‑16 nouveau. Une école ne lit jamais le vocabulaire d'une autre.
- **Droits** : lecture ouverte aux rôles qui lisent déjà les référentiels ; écriture réservée à
  l'administration (mêmes gardes que les référentiels ADM). Un enseignant ne modifie pas un type de salle.
- **EP‑4** : une valeur inconnue est refusée en la nommant et en proposant la liste.
- **EP‑5 / EP‑18** : aucun pays supposé ; aucune liste par défaut liée à un pays.
- **EP‑16** : les `libelle` sont des **données** (comme un nom de salle), pas des textes d'interface ; les
  textes d'écran restent traduits.
- **EP‑19** : l'écran de nomenclatures charge des dizaines de lignes (quelques Ko), mesuré à la livraison.

## 7 bis. Ce que disent les études

Le public de cette fonction est d'abord **le supérieur** (étape 2 et 3), et le vocabulaire reste neutre pour
la suite.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M7 — mise en route lourde | [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | une deuxième école se configure **sans code** (EP‑1) ; c'est l'objet de l'étape 2 |
| M17 — un pays écrit dans le produit | idem | appliquée | aucune liste de pays, de cycle ni d'école interne en dur ; base neuve neutre |
| M18 — le supérieur oublié | idem | appliquée | cycles du supérieur, CM/TD/TP et demi-groupes restent la cible ; les noms sont des données |
| M9 — textes non traduisibles | idem | appliquée, avec nuance | `libelle` = donnée locale ; les textes d'écran restent traduits (EP‑16) |
| N1 — poids mesuré | idem, § 5 | appliquée | aucun téléchargement ajouté ; l'écran reste sous le seuil EP‑19 |
| N7 — plusieurs systèmes d'évaluation | idem | écartée | les périodes **scolaires** appartiennent à VSC‑04 ; MOT‑05 ne touche ni `CODES_PERIODE` ni `Periode` |
| C5 — modèle du scolaire | [conception-c5](../../conception/vie-scolaire/conception-c5-modele-donnees-scolaire.md) (PR #215) | appliquée | les tables `Cycle`/`Niveau` et les codes stables sont ceux de C‑5 § 2 ; les groupes transversaux restent à VSC‑07 |

## 7 ter. EP‑18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Rien à faire : la fonction n'a **aucun écran élève**. Elle alimente les listes du secrétariat et le calcul ; l'emploi du temps produit reste imprimable comme aujourd'hui. | aucune route sous un espace élève dans le périmètre ; le test de génération ne change pas |
| **B. Connexion lente (Slow 3G) ou coupée** | Le vocabulaire est lu **côté serveur, une fois au démarrage** : aucun aller-retour ajouté à la génération. L'écran de configuration charge quelques dizaines de lignes (poids mesuré à la livraison, très en dessous de 200 Ko). Coupure : l'administration réessaie ; rien n'est perdu côté serveur. | test « zéro requête de nomenclature pendant une génération » (espion sur le modèle) |
| **C. Ce qu'a l'école : ordinateur et projecteur, ou rien dans la salle** | La configuration se fait au poste de l'administration, pas en salle. Rien ne se projette ni ne s'imprime pour cette fonction ; la génération et son impression ne changent pas. | recette de l'étape 2 sur le poste de l'école |

## 8. Tests

1. **Différentiel des deux chemins** (le test qui répond à la demande) : pour chaque liste, l'instantané lu en
   base et `referentielParDefaut.js` donnent **les mêmes codes, dans le même ordre** ; le test échoue sur un
   ajout, un renommage ou un décalage.
2. **Reprise** : les lignes insérées par la migration égalent exactement les listes statiques ; rejouer la
   migration ne duplique rien (idempotence).
3. **Unicité et intégrité** : `(famille, code)` refuse un doublon ; une ligne `systeme` ne se supprime pas ;
   désactiver une valeur utilisée est refusé en la nommant.
4. **Bascule à l'identique** : sur le jeu de démonstration, le problème sérialisé envoyé au solveur est
   **identique à l'octet** avant et après le passage en base (recette C5‑6) ; le planning produit est le même.
5. **Effet réel de la base** : ajouter une valeur (ex. `salle_arts` / « Salle d'arts ») la fait apparaître dans
   la route de lecture et à la création d'une salle ; une valeur inconnue est refusée par son nom.
6. **Repli** : sans base (test unitaire, migration), le module rend les listes statiques et `source()` vaut
   `« defaut »` ; avec la base chargée, `« base »`. Un test d'intégration exige `« base »`.
7. **Coût** : espion sur `Nomenclature`/`Cycle`/`Niveau` pendant une génération complète → **zéro** requête.
8. **Barèmes MP‑1** : une clé de `SAL.CAPACITE.MARGE_PCT` qui n'est pas un `type_salle` connu est refusée
   (le test existant de `controleMarge` est conservé).
9. **Régression** : un test par correctif, comme partout.

## 9. Étapes de livraison

1. Ce plan ; questions au chef ; réponses reportées dans ce fichier par un commit seul.
2. Vérifier les 8 lignes de VSC‑01 (§ 4.6) ; numéro(s) de migration réservés auprès du coordinateur.
3. Étape 2 : `referentielParDefaut.js`, tables, migration de reprise, chargeur, ordre de `server.js`,
   route de lecture, tests 1 à 3 et 6.
4. Étape 2 : `Filiere.ecole` élargie puis convertie, contrôle d'écriture, rechargement, tests 5 et 7 ;
   recette d'une deuxième école configurée sans code.
5. Étape 3 : `Niveau`, `Groupe.id_niveau`, `Filiere.cycle`, portées MP‑1 (R‑8), lecteur transversal ;
   tests 4 et 8 ; phase de contrat.
6. Module MOT, fiche de session, CI, revue.

## 10. Risques et retour arrière

| Risque | Effet | Parade |
|---|---|---|
| Ordre d'import ESM | le repli joue en production sans qu'on le voie | `source()` exposé, test d'intégration qui exige `« base »`, test différentiel |
| `ENUM` → `STRING` | réécriture de table, verrou bref | tables petites (salles, filières) ; migration additive élargie d'abord ; fenêtre de maintenance choisie par le chef |
| Renommage d'un code | barèmes MP‑1 et traductions du site cassés | le code ne se renomme **jamais** (MQ‑4) ; test de stabilité |
| Une école désactive un type utilisé | salles orphelines | comptage avant désactivation, refus nommé |
| Le schéma de VSC‑01 change | tables à refaire | le code n'ouvre pas avant les lignes 1 à 4 de § 4.6 |
| Le lot grossit (écrans ADM) | MOT‑05 en XL | MQ‑7 : les écrans restent à ADM |

**Retour arrière** : retirer l'appel `chargerNomenclatures()` dans `server.js` ; les tables restent, le
fichier statique reprend la main. Aucune donnée applicative n'est perdue, aucune migration inverse n'est
nécessaire.

## 11. Hors périmètre

- **Aucun code** dans cette livraison.
- Les écrans de configuration des nomenclatures (ADM) et l'assistant de démarrage (EP‑1).
- Les profils du moteur eux-mêmes (catalogue MOT‑01) et la valeur `ETA.ID.PROFIL`.
- Les périodes scolaires et systèmes d'évaluation (VSC‑04, N7).
- Les groupes transversaux en tant que **données** (VSC‑07) et les conflits par élève (MOT‑06).
- Le vocabulaire du site et de l'application (`frontend/`, `mobile/`) : il lit, il ne définit pas.
- `solver/`, `shared/`, le catalogue JSON, `docs/plan/suivi.md`, `docs/plan/decisions.md`,
  `docs/plan/modules/MOT-moteur.md` (la ligne d'avancement se met à la livraison du code, pas du plan).
