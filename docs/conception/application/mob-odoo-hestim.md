# MOB-ODOO · Contrat d'échange avec le système d'une école (Odoo) et démonstration — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec ADM-03 (import) · étude hors chantier, demande du chef du 7 déc. |
| Branche | `etude/mob-odoo-hestim` |
| Rédigé par | Claude (session Claude Code), le 2026-12-07 |
| **Validé** | en attente |

## 1. Objet et critère de « terminé »

Préparer une démonstration de l'application avec les données d'une école qui travaille sous Odoo : un contrat de données, des exemples validables, un chemin de chargement local, une hypothèse de correspondance avec Odoo, un courriel à l'école.

Terminé quand :
1. `docs/data-contract.md` décrit, par entité, ce que l'école fournit, avec le fichier et la ligne du code qui le prouve, et « à confirmer » partout où le code ne tranche pas ;
2. un JSON Schema par entité existe dans `docs/schemas/` ;
3. `docs/samples/` contient, par entité, un cas nominal, un cas limite et un cas vide, et `scripts/validate-json.mjs` les valide (et refuse un fichier faux, test à l'appui) ;
4. les instructions de la démo sont écrites et **vérifiées une fois de bout en bout** : exemples chargés dans une base locale, l'application mobile affiche les séances ;
5. `docs/odoo-mapping.md` donne l'hypothèse de correspondance, les questions à l'équipe informatique de l'école et la recommandation ;
6. le courriel (objet, corps, version courte) est livré dans la fiche de session.

## 2. Ce qui existe (constaté dans le code)

- **L'application ne lit jamais une source d'école.** Elle appelle seulement l'API de Planner (`mobile/src/api/donnees.js`, `mobile/src/api/client.js`) ; `API_PLANNER = ORIGINE/api` (`mobile/src/config.js:130`). Aucun mode mock ni hors-ligne par fichier (`grep mock` : rien dans `mobile/src`). Le seul « hors ligne » est un cache (`mobile/src/cache.js`).
- **Ce que l'application affiche aujourd'hui** (`mobile/README.md`, écrans) : séances, groupes, événements du calendrier, examens publiés, alertes, annonces, cours et supports, sondages, devoirs, quiz, jeux, bibliothèque, avis de stage, profil. **Pas d'absences, de notes ni de bulletins** (VSC non construit) : hors contrat, dits « non pris en charge aujourd'hui ».
- **Séances** : `GET /api/emplois-du-temps/moi?du=&au=` (`backend/routes/emploiDuTempsRoutes.js:36`), réponse construite par `seancesDeLEtudiant` (`backend/services/planning/monEmploiDuTemps.js:95-160`) : `{du, au, groupes[], seances[], evenements[], examens[]}`. Dates `AAAA-MM-JJ`, heures `HH:MM:SS` **sans fuseau** (le serveur n'en met pas ; `shared/session.js:25-30` les lit comme heure locale). Période : 62 jours au plus (`:22`). Tri par date puis heure côté serveur, puis `byStart` côté app (`donnees.js:36`).
- **Statuts** d'une séance : `planifie, confirme, annule, reporte, realise, a_reprogrammer` (`backend/models/Affectation.js:19`) ; l'application connaît `reporte, a_reprogrammer, annule` comme « changées » (`shared/session.js:90`).
- **Piège pour la démo** : l'étudiant ne voit que la **version publiée** de l'emploi du temps du mois (`EnvoiEdt`, `monEmploiDuTemps.js:15-17, 117` ; `backend/services/calendrier/versionPubliee.js`). Des séances insérées sans publication n'apparaissent pas.
- **Modèle côté serveur** : `Cours` (code, nom, niveau, volume, type, semestre, filière), `Groupe` (nom, niveau, type, année, filière, parent), `Salle` (nom, type, capacité, campus), `Creneau` (jour, heures, durée, régime, variante), `Affectation`, `Users` (nom, prénom, identifiant, email nullable, rôle) : `backend/models/*.js`. Les séances demandent un créneau **existant** (`Creneau`), pas deux heures libres.
- **Imports existants** : CSV pour étudiants, enseignants, salles, utilisateurs (`backend/routes/etudiantRoutes.js:68`, `enseignantRoutes.js:94`, `salleRoutes.js:36`, `userRoutes.js:91`), modèles fictifs dans `docs/modeles/`. **Aucun import de séances, de cours ni de groupes en lot** (ADM-03, « à faire »).
- Le dossier public ne contient aucune donnée réelle (EP, règle 7) ; le nom d'une école ne s'écrit pas dans le code du serveur, du site ou de l'application (`scripts/verifier-neutre.mjs`). Les documents sous `docs/` ne sont pas scannés, mais restent publics.
- **Écart à signaler** : la demande dit que l'école « travaille avec Odoo » et qu'il faut « créer un lien ». Le dépôt traite déjà cette école comme l'école pilote de Planner (identité, EDT mensuel à son format). À confirmer avec le chef : l'objet est bien une **synchronisation depuis Odoo** (et non un remplacement de ce que Planner fait déjà).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Où placer le contrat ? | Contrat d'**entrée** de Planner : ce que l'école envoie ; l'API de l'application sert de contrôle de sortie | Contrat d'entrée de Planner (7 déc.) | tranchée |
| 2 | Périmètre | Ce que l'application affiche ; absences et notes listées « non prises en charge » | Ce que l'application affiche (7 déc.) | tranchée |
| 3 | Mode test | Serveur Planner chargé depuis les JSON ; application inchangée | Serveur chargé depuis les JSON (7 déc.) | tranchée |
| 4 | Branche | `etude/mob-odoo-hestim`, dossier à part | Validée (7 déc.) | tranchée |
| 5 | Le chargement des JSON est un **nouveau script serveur** (pas de route, pas de migration), réservé à une base locale de démonstration, refusé si `NODE_ENV=production` : accepté ? Il touche `backend/` (code de production) sans changer son comportement | Oui : `scripts/charger-demo-ecole.mjs`, réutilise les modèles, publie l'EDT comme le fait « Publier et envoyer » | | étape 3 |
| 6 | Les champs obligatoires du serveur absents d'Odoo (`Cours.niveau`, `semestre`, `volume_horaire`, `Groupe.type_groupe`, `Creneau.regime`) : accepter des **valeurs par défaut écrites dans le contrat** (« à confirmer avec l'école ») ? | Oui, listées dans `data-contract.md`, jamais devinées en silence | | étape 1 |
| 7 | Le courriel nomme l'école : OK. Le fichier du courriel est-il versionné ? | Non : courriel dans la fiche de session seulement (dépôt public) | | livraison |
| 9 | **Changement du 7 déc. (chef)** : pour le test, les données viennent d'Odoo (API ou export), pas de la base de Planner. Conséquence : le contrat décrit **ce que l'application reçoit** (réponses de l'API), une couche d'adaptation Odoo → contrat sert l'application ; le chargeur `charger-demo-ecole.mjs` (question 5) est **remplacé** par `scripts/serveur-demo-odoo.mjs`, qui sert les JSON conformes et ne touche ni `backend/` ni `mobile/` | Appliqué ; l'adaptateur de conversion se précise à réception de l'export | | étapes 1 et 3 |
| 8 | Mesure d'identité : les comptes étudiants sont créés avec mot de passe par l'école (`Users.password_hash` obligatoire). Pour la démo : comptes fictifs, mot de passe jetable généré, jamais versionné ? | Oui | | étape 3 |

## 4. Solution

Le lien se fait **côté serveur** : Odoo ne parle pas à l'application. L'application reste inchangée.

```mermaid
flowchart LR
  O[Odoo de l'école] -- export JSON ou API --> A[Adaptateur Odoo → contrat]
  A -- JSON conformes aux schémas --> V[validate-json]
  V --> C[charger-demo-ecole : base locale]
  C --> S[Serveur Planner]
  S -- /api/emplois-du-temps/moi --> M[Application mobile]
```

Recommandation à confirmer par l'étape 4 : **export JSON ponctuel pour la démo** (aucune dépendance à l'accès réseau de l'école, données maîtrisées et anonymisées), l'adaptateur API étant la cible après la démo.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/data-contract.md` | créé | tableau par entité, preuves fichier:ligne, « à confirmer » | < 300 lignes |
| `docs/schemas/*.schema.json` | créés | un schéma par entité (JSON Schema 2020-12) | < 120 lignes chacun |
| `docs/samples/*.json` | créés | nominal, limite, vide, fictifs | |
| `scripts/validate-json.mjs` | créé | valide un fichier ou un dossier contre ses schémas ; code de sortie ≠ 0 si non conforme | < 120 lignes |
| `scripts/serveur-demo-odoo.mjs` | créé (remplace le chargeur, question 9) | sert à l'application les JSON conformes ; refuse un fichier non conforme | < 150 lignes |
| `docs/demo-ecole.md` | créé | lancer l'application avec les données de l'école | < 60 lignes |
| `docs/odoo-mapping.md` | créé | hypothèse de correspondance, questions, comparaison, recommandation | < 300 lignes |
| `backend/tests/…` | créé | un test par script (validation refusée, chargement refusé en production) | |
| `docs/sessions/2026-12-07-etude-mob-odoo-hestim.md` | créé | fiche, courriel, prompt de reprise | |

Aucun fichier de `mobile/`, `shared/` ni de route du serveur n'est modifié.

## 6. Données et migration

Aucune migration, aucune table nouvelle. Le script écrit dans les tables existantes (`Cours`, `Groupes`, `Salles`, `Creneaux`, `Affectations`, `Users`, `Appartenir`, `EnvoiEdt`) d'une **base locale de démonstration** ; il refuse de tourner contre une base de production. Rien de réel dans le dépôt : tous les exemples sont fictifs.

## 7. Sécurité, isolation et exigences produit

- Aucune donnée personnelle réelle ni secret ; mots de passe de démonstration générés à l'exécution, jamais écrits dans le dépôt.
- Le script ne s'exécute pas si `NODE_ENV=production` ; il ne passe par aucune route (rien d'ouvert, EP-15).
- Données de mineurs : **non** dans ce périmètre ; condition légale du plan respectée (fictives ou anonymisées).
- Le courriel cite la loi 09-08 et le RGPD seulement comme **engagements à faire valider par le chef** avant envoi (aucun avis juridique n'est donné ici).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Registre [14](../../etude-marche/14-reprendre-et-depasser.md) | Reprendre et dépasser | **À relire par le coordinateur** | Je n'ai pas lu les lignes du registre pour cette étude ; aucune ligne n'est citée à ce stade, pour ne rien affirmer sans preuve. Plan non validé tant que cette ligne n'est pas remplie |
| EP-5 | Saisie unique | Appliquée | Le contrat reprend les données d'Odoo, rien n'est ressaisi |
| EP-1 | Mise en route sans consultant | Visée | L'import de séances manque (ADM-03) ; cette étude mesure l'écart, elle ne le comble pas |

Public : le supérieur (étape 3), école sous Odoo. Le contrat reste neutre (pas de nom d'école, pas de pays dans les schémas).

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | Sans objet : outil de préparation de démonstration, aucun écran nouveau | — |
| **B. Connexion lente ou coupée** | Le chargement est local ; l'application garde son cache existant | démonstration vérifiée hors réseau |
| **C. Matériel de l'école** | La démo tourne sur un ordinateur et un téléphone de l'équipe | instructions pas à pas |

Aucun fuseau écrit en dur : le contrat dit « heure locale de l'école, sans fuseau » (constaté), la valeur du fuseau reste « à confirmer ».

## 8. Tests

- Validateur : chaque exemple nominal, limite et vide passe ; un fichier avec une date `2026-02-30`, un statut inconnu ou un champ obligatoire absent est refusé (un test par cas).
- Chargeur : refus en production ; deuxième exécution sans doublon ; après chargement, `GET /api/emplois-du-temps/moi` rend les séances de l'étudiant fictif (test d'intégration).
- Poids de l'exemple et du schéma : sans objet.

## 9. Étapes de livraison

1. Conception (ce document), commitée seule ; validation du chef.
2. Étape 1 : `data-contract.md` et schémas.
3. Étape 2 : exemples et validateur, avec tests.
4. Étape 4 : `odoo-mapping.md` et courriel (ne dépendent pas du code de chargement).
5. Étape 3 : chargeur local, instructions vérifiées de bout en bout (après validation de la question 5).
6. Fiche de session, prompt de reprise, commandes de push pour le chef.

## 10. Risques et retour arrière

- Un champ obligatoire du serveur sans équivalent dans Odoo : valeur par défaut visible dans le contrat, à confirmer avec l'école.
- Les créneaux d'Odoo ne tombent pas dans la grille de `Creneau` : l'adaptateur doit créer des créneaux ; point à valider avec l'école.
- L'école n'a pas de module scolaire (OpenEduCat ou autre) : le mapping vers `calendar.event` est alors plus pauvre (groupe et cours en texte libre). Hypothèse, à confirmer.
- Retour arrière : supprimer la branche ; aucune donnée ni migration.

## 11. Hors périmètre

Absences, notes, bulletins, paiements ; import de séances en production (ADM-03) ; appel de l'API Odoo en production ; changement du comportement de l'application ou du serveur.
