# VSC-02 · Élèves et familles — conception

| | |
|---|---|
| Module | [VSC](../../plan/modules/VSC-vie-scolaire.md) · chantier ouvert le 2026-11-18 |
| Branche | `feat/vsc-02-eleves-familles` |
| Rédigé par | Qoder (agent), le 2026-11-25 |
| **Validé** | le modèle par [VSC-01](../vie-scolaire/vsc-01-modele-donnees-scolaire.md), validé le 2026-11-25 (14 réponses retenues). Ce document-ci précise les écrans, les droits et les tests : à valider par le chef |
| Précédent | [VSC-01 · modèle de données du scolaire](../vie-scolaire/vsc-01-modele-donnees-scolaire.md) |
| Corrigé | le 2026-11-29 : `0065` livrée, l'élève sans compte entre dans sa classe (§ 1, § 6) ; la dépendance à PLA-01 est traitée et prouvée par un test (§ 7) |

## 1. Objet et critère de « terminé »

VSC-02 livre **les dossiers** : une personne (élève ou responsable), sa famille, son inscription d'une année, et la réinscription.

Recopié de la fiche du module : « une fratrie de trois enfants est inscrite par un seul responsable légal ; un enfant sans compte apparaît dans l'emploi du temps de sa classe ».

Le second point dépendait du rebranchement de `Etudiant` et de `Appartenir` sur `Personne` (migration `0065`), qui est une étape à part dans la conception VSC-01 (§ 9). Il est livré ici : `0064` est arrivée avec Q-20 (#270, fusionnée le 27 novembre), et ce lot porte `0065`.

Ce lot livre donc :

1. les tables `Personne`, `ResponsableLegal`, `LienFamille`, `Inscription` (migrations `0062`, `0063`) ;
2. l'API des dossiers et des inscriptions, y compris l'inscription d'une fratrie en une transaction ;
3. les écrans de dossier et d'inscription (web, puis application) ;
4. `0065` et son API : une personne sans compte s'affecte à une classe et son emploi du temps se lit ;
5. les tests C5-1, C5-3, C5-4, C5-11, et ceux du second critère.

## 2. Ce qui existe

- `Users` : compte obligatoire (adresse et mot de passe), `role` fermé à `admin`, `enseignant`, `etudiant`.
- `Etudiant` : clé `id_user` ; un élève ne peut pas exister sans compte.
- `Appartenir` : (`id_user_etudiant`, `id_groupe`), sans année ni état.
- `AnneeUniversitaire` (`libelle` unique) et `Groupe` (`annee_scolaire`, `id_annee` rempli par crochet) : l'année existe déjà, elle n'est pas à réinventer.
- Le gabarit d'une fonctionnalité verticale : `shared/` pour les règles pures, `models/` et `models/definitions.js`, `migrations/NNNN-nom.js`, `services/<domaine>/`, `routes/<domaine>Routes.js`, montage dans `app.js` — sans contrôleur séparé (comme `routes/annonceRoutes.js`).
- `ErreurMetier(message, statut, code)` et l'enveloppe `planification()` : les erreurs métier sortent au format commun.

## 3. Questions et réponses

Le modèle est tranché par VSC-01. Ce qui reste, et que ce lot doit décider :

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | L'identifiant de connexion de l'élève arrive-t-il dans ce lot ? | **non** : étape suivante (`0064`), le dossier n'en dépend pas | | — |
| 2 | Une personne peut-elle être à la fois élève et responsable (élève majeur, parent d'un autre élève) ? | **oui**, les deux rôles sont deux tables séparées, pas un attribut | | API |
| 3 | Combien de responsables par enfant, et combien de titulaires ? | **autant que la famille en déclare**, **un seul titulaire** (celui qui reçoit les courriers) ; le remplacement est une modification, pas une seconde ligne | | API |
| 4 | Que fait-on des élèves déjà en base ? | **aucune reprise automatique** : ils restent dans `Etudiant` et `Users` tant que `0065` n'est pas passé ; un écran de reprise sera écrit avec `0065` | | — |
| 5 | L'inscription porte-t-elle le groupe ? | **non** : le groupe reste dans `Appartenir` (VSC-01, Q-6) | | — |
| 6 | Peut-on radier sans trace ? | **non** : `etat` passe à `radiee` avec sa date, la ligne reste ; la suppression physique n'est pas offerte | | API |
| 7 | Une réinscription est-elle une nouvelle ligne ? | **oui**, une ligne par année, reliée à la précédente (`id_inscription_precedente`), ce qui donne l'historique sans table d'archive | | API |

## 4. Solution

Le dossier est la seule porte d'entrée : un écran par rôle, une API, une transaction par famille.

```mermaid
sequenceDiagram
    actor S as Scolarité
    participant W as Écran « Dossier et famille »
    participant API as /api/vie-scolaire
    participant DB as Base de l'école

    S->>W: responsable (nom, téléphone) et trois enfants
    W->>API: POST /familles { responsable, enfants[], id_annee }
    API->>DB: BEGIN
    API->>DB: Personne (responsable) puis ResponsableLegal
    loop chaque enfant
        API->>DB: Personne (élève)
        API->>DB: LienFamille (lien, titulaire)
        API->>DB: Inscription (année, niveau, état)
    end
    API->>DB: COMMIT
    API-->>W: 201, trois dossiers et un responsable
    W-->>S: liste des trois inscriptions
```

Règles portées par `shared/vieScolaire.js`, donc les mêmes au serveur, au site et à l'application :

- états d'inscription : `demandee` → `engagee` → `confirmee` → `inscrite` → `passante` ou `radiee` ; aucune autre transition ;
- un seul titulaire par enfant ;
- une inscription par personne et par année ;
- un lien de famille valide (`pere`, `mere`, `tuteur`, `autre`) ;
- une personne sans compte est normale, une personne sans nom ne l'est pas.

L'appartenance à une classe a deux portes depuis `0065`, et une seule table : `Appartenir` porte
`id_personne` (la porte de la personne, ouverte avec ou sans compte) et garde `id_user_etudiant` (la
porte du compte, celle que lisent l'appel, le quiz et les notes). Une personne qui a un compte remplit
les deux colonnes : rien de l'existant ne change de lecture. La clé `Etudiant.id_user` n'est pas
touchée — la déplacer aurait repris 674 références et changerait le sens de `findByPk` dans vingt
endroits —, ce qui fait de `0065` une migration seulement additive.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/vie-scolaire/vsc-02-eleves-familles.md` | créé | ce document | 100 lignes |
| `shared/vieScolaire.js` | créé | listes fermées, transitions, contrôle d'une personne | 90 lignes |
| `backend/models/Personne.js`, `ResponsableLegal.js`, `LienFamille.js`, `Inscription.js` | créés | les quatre tables | 4 × 40 |
| `backend/models/definitions.js`, `models/index.js` | modifiés | relations et résolveurs | +30 |
| `backend/migrations/0062-personnes-familles.js`, `0063-inscriptions.js` | créés | schéma, `down` complet | 2 × 90 |
| `backend/services/vie-scolaire/dossiers.js` | créé | personnes, responsables, liens, fratrie | 220 |
| `backend/services/vie-scolaire/inscriptions.js` | créé | inscriptions, états, réinscription | 130 |
| `backend/routes/vieScolaireRoutes.js` | créé | routeur `/api/vie-scolaire` | 150 |
| `backend/migrations/0065-appartenance-personne.js` | créé | `Appartenir` : clé de substitution, porte personne, reprise | 70 |
| `backend/services/vie-scolaire/affectations.js` | créé | classes d'une personne, élèves d'une classe, emploi du temps | 180 |
| `backend/services/planning/monEmploiDuTemps.js` | modifié | `seancesDesGroupes`, partagé avec le dossier | +45 |
| `backend/app.js` | modifié | montage | +2 |
| `backend/tests/vieScolaire.test.js` | créé | règles de `shared/vieScolaire.js` | 90 |
| `backend/tests/integration/vieScolaire.test.js` | créé | dossier, fratrie, états, isolation | 220 |
| `frontend/src/pages/gestion/DossiersEleves.jsx` + i18n | créés | liste, recherche, dossier, inscription | 320 |
| `mobile/src/app/dossiers/*` | créés | consultation du dossier et des enfants (étape suivante si le lot déborde) | 200 |

## 6. Données et migration

- `0062-personnes-familles` : `Personnes`, `ResponsablesLegaux`, `LiensFamille`. `down` supprime les trois tables, dans l'ordre inverse des clés.
- `0063-inscriptions` : `Inscriptions`, unique (`id_personne`, `id_annee`), `id_inscription_precedente` unique et facultatif.
- Aucune donnée créée d'office : une base HESTIM reste avec quatre tables vides, et la maquette ne change pas.
- Aucune reprise n'est automatique (question 4) : les élèves existants restent dans `Etudiant` et `Appartenir` ; `0065` ne fait que remplir `id_personne` à partir de `Personnes.id_user`, sans créer ni supprimer de ligne.

### 0065 · l'appartenance à une classe sans compte

| Étape | Ce qui est écrit |
|---|---|
| 1. Étendre | `Appartenir` reçoit `id_appartenance` (clé de substitution, auto-incrémentée), `id_personne` (facultative, clé étrangère vers `Personnes`, `ON DELETE CASCADE`), et deux index uniques : (`id_user_etudiant`, `id_groupe`) et (`id_personne`, `id_groupe`) |
| 2. Basculer | la clé primaire devient `id_appartenance` ; `id_user_etudiant` devient facultative ; l'index unique d'origine est posé **avant** la dépose de la clé, pour ne pas perdre la garde du doublon |
| 3. Reprendre | `UPDATE Appartenir a JOIN Personnes p ON p.id_user = a.id_user_etudiant SET a.id_personne = p.id_personne` : chaque élève qui a déjà un compte et un dossier trouve sa porte personne |

La clé étrangère d'origine `Appartenir_ibfk_1` (vers `Etudiants.id_user`) reste : le service ne remplit
`id_user_etudiant` que si la fiche d'élève existe, et laisse la personne seule sinon.

`down` refuse de descendre si des appartenances ne tiennent que par la personne : il faut d'abord leur
donner un compte ou les retirer, ce que le message dit. À l'aller, la reprise ne crée ni ne supprime
la moindre appartenance : elle remplit une colonne.

L'ordre des instructions de `down` n'est pas libre, et deux erreurs MySQL l'ont montré :

1. **La clé de substitution redevient une simple colonne avant la dépose de la clé primaire.** Une
   colonne auto-incrémentée doit être une clé ; retirer la clé primaire qu'elle porte la laisse
   orpheline (« there can be only one auto column and it must be defined as a key »).
2. **L'index unique `appartenir_etudiant_groupe` part en dernier.** La clé étrangère `Appartenir_ibfk_1`
   s'appuie sur ses colonnes ; tant que la clé primaire composée n'est pas revenue, c'est lui qui la
   porte (« Cannot drop index : needed in a foreign key constraint »).

Le test `classQuizEteint.test.js` rejoue `0057` en descendant toutes les migrations au-dessus : il
emprunte donc réellement ce `down`, et c'est lui, pas une vérification isolée, qui fait foi.

## 7. Sécurité, isolation et exigences produit

- **Droits** : création et modification d'un dossier — `admin` ; lecture — `admin`, et plus tard le responsable légal pour ses enfants (VSC-02a, à l'ouverture de l'espace parents).
- **Isolation (D-01)** : aucune colonne d'établissement ; les tables vivent dans la base de l'école ; aucune route publique.
- **Dépendance à PLA-01** (contexte d'école en production, mode strict) : VSC-02 n'ajoute ni connexion ni chemin de traverse. Tous ses modèles viennent de `models/index.js`, donc des résolveurs qui rendent le modèle de l'établissement courant (essai ME-3a, #142) ; ses transactions passent par `enTransaction` de `models/acces.js`, jamais par `sequelize.transaction` de `config/db.js` (la règle de lint l'interdit) ; `0065` n'ajoute aucune colonne d'école, et ses deux clés étrangères vivent dans la même base. Quand PLA-01 allumera `CONTEXTE_STRICT`, une requête de VSC-02 sans contexte échouera comme les autres (`HorsContexteError`), sans une ligne à changer ici. Ce qui est prouvé aujourd'hui : un dossier créé dans une école ne se lit pas dans l'autre (`contexteEtablissement.test.js`, `tests/integration/vieScolaire.test.js`). Ce qui reste à PLA-04 : le test d'isolation de chaque route, VSC comprise.
- **Mineurs** : ni CIN obligatoire ni donnée de santé (VSC-01, Q-7) ; l'adresse est facultative (Q-20), le dossier reste complet sans elle.
- **Suppression** : pas de suppression physique d'une inscription ; radiation avec date. Une personne sans inscription peut être supprimée si aucun lien de famille ne la retient.
- **Exigences** : EP-5 (une seule saisie : le responsable est saisi une fois pour la fratrie), EP-7 (pas de courriel sans adresse), EP-8 (l'école garde ses données).

## 8. Tests

| Règle | Test |
|---|---|
| C5-1 | une personne se crée sans compte : `POST /personnes` sans `id_user`, puis lecture |
| C5-3 | fratrie : un responsable, trois enfants, trois liens, une seule transaction ; échec au troisième enfant = rien en base |
| C5-4 | doublon d'inscription refusé, avec le numéro de l'inscription existante dans le message |
| C5-11 | deux bases : une personne de l'une n'apparaît pas dans l'autre |
| C5-états | `demandee` → `inscrite` accepté ; `radiee` → `confirmee` refusé |
| C5-titulaire | un second titulaire est refusé tant que le premier n'est pas changé |
| C5-classe (second critère) | une personne sans compte placée dans une classe : `POST /personnes/:id/classes` rend `a_un_compte: false`, `GET /personnes/:id/classes` la retrouve, et `GET /personnes/:id/emploi-du-temps` rend les séances de sa classe |
| C5-effectif | `GET /groupes/:id/eleves` liste l'élève sans compte à côté de celui qui a un compte, triés par nom |
| C5-double porte | une personne reliée à un compte d'élève remplit les deux colonnes, donc les lectures par compte (appel, quiz, notes) la voient comme avant |
| C5-doublon de classe | une seconde affectation à la même classe est refusée en 409 ; le retrait rend 204 et laisse le dossier |
| C5-droits | un enseignant reçoit 403 sur l'affectation et sur l'emploi du temps de la personne |
| C5-isolation | un dossier créé dans une école ne se lit pas dans l'autre (PLA-01, `contexteEtablissement.test.js`) |

## 9. Étapes de livraison

1. Ce document, commité seul.
2. `shared/vieScolaire.js` et ses tests.
3. Migrations `0062`, `0063`, modèles et relations.
4. Services et routes, montage dans `app.js`.
5. Tests d'intégration.
6. Écran web, puis écran de l'application.
7. `0064`, livrée avec Q-20 (#270, fusionnée le 27 novembre).
8. `0065` : migration, `affectations.js`, cinq routes, tests — ce lot, qui remplit le second critère de la fiche.

## 10. Risques et retour arrière

| Risque | Effet | Parade |
|---|---|---|
| `LiensFamille` sans garde | deux titulaires pour un enfant | contrôle dans le service + test C5-titulaire |
| Transaction de fratrie partielle | un responsable sans enfant, ou l'inverse | une seule transaction, test d'échec |
| Doublon d'inscription | deux inscriptions pour la même année | index unique et message explicite |
| Noms de tables au pluriel | incohérence avec l'existant (`Users`, `Groupes`, `Periodes`) | suivre l'existant : `Personnes`, `ResponsablesLegaux`, `LiensFamille`, `Inscriptions` |
| `id_user_etudiant` rempli pour un compte sans fiche `Etudiant` | la clé étrangère d'origine refuse l'écriture | le service ne remplit la colonne du compte que si `Etudiant.findByPk` le trouve ; le test de la porte personne le vérifie |
| Deux lignes pour la même personne et la même classe | effectif gonflé, double lecture | l'affectation refuse le doublon en regardant les deux portes, pas seulement celle qu'elle écrit |
| Descente de `0065` avec des appartenances sans compte | perte silencieuse | `down` compte ces lignes et refuse en le disant |

Retour arrière : `down` de `0063` puis de `0062` ; aucune donnée existante n'est touchée.

## 11. Hors périmètre

Le déplacement de la clé de `Etudiant` vers `Personne` (VSC-02 ne touche pas `Etudiant.id_user`, § 4), l'import d'un fichier d'élèves (VSC-02b), les frais (FIN), l'espace parents dans l'application (MOB-05), les absences (VSC-03), les notes (VSC-04), la santé (VSC-08).
