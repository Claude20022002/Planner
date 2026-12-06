# STA-02 · Conventions de stage et tuteur — conception

**Auteur** : session Planner, 6 décembre 2026.
**Cadre** : module [STA](../../plan/modules/STA-stages-alternance.md), fonction STA-02. Le chef a placé STA-02 « à faire » (décision du 17 nov.) puis l'a laissée reportée à l'étape 7 (décision du 26 nov.) ; le feu blanc du 6 déc. demande de finaliser le module pour les pilotes. Ce document livre **le premier lot** : la convention et son tuteur. Il dit aussi, en § 12, pourquoi les deux autres morceaux attendent.

## 1. Objet et critère de « terminé »

Une convention de stage est le contrat tripartite entre l'école, l'entreprise et l'apprenant : qui, où, quand, sous la responsabilité de quel tuteur, pour quelles missions. L'école la valide ; une fois signée, elle ne se modifie plus.

Le critère du module reste : « une convention signée ne se modifie plus ; la présence en entreprise alimente l'assiduité de l'apprenant sans ressaisie ». Ce lot tient la **première moitié** du critère ; la seconde (présence en entreprise) est au lot suivant, parce qu'elle touche l'assiduité de classe, qui appartient à EDT et VSC-03 (§ 12).

## 2. Ce qui existe

- STA-01 livrée (PR #230, fusionnée) : offres de stage, filières, droits « administration ou responsable de filière ».
- STA-03 livrée : avis et idées, avec la même règle de filière figée au dépôt.
- STA-04 livrée (PR #399, fusionnée) : annuaire des anciens.
- **Livré par ce plan** (PR #400, fusionnée le 6 décembre, `7b9b0d4f`) : la convention, son tuteur et sa revue.
- **Absent** : la présence en entreprise et les jalons, au lot suivant (§ 12).

## 3. Décisions

1. **Deux tables neuves** : `ConventionsStage` (le contrat) et `TuteursStage` (le tuteur d'entreprise, un par convention, créé avec elle). Le tuteur vit dans sa table parce que le module le déclare comme table possédée ; sa réutilisation entre conventions viendra si un besoin réel apparaît, pas avant.
2. **Quatre états** : `brouillon` → `deposee` → `signee` (ou `refusee` → retour au brouillon). Une convention `deposee` n'est plus modifiable par l'étudiant : la revue porte sur un texte stable ; l'administration refuse pour rouvrir.
3. **Signée = figée.** Toute modification, dépose ou suppression d'une convention `signee` répond 409 `CONVENTION_SIGNEE`. C'est le critère du module, testé.
4. **La filière est figée au dépôt**, comme pour un avis STA-03 : un stage garde la filière de son époque. Elle sert aux droits des responsables de filière.
5. **Droits** : l'étudiant ne voit et ne modifie que les siennes (celles d'un autre : 404). L'administration voit tout et signe. Un enseignant **responsable de filière** voit et signe les conventions de ses filières, avec les mêmes règles que les offres STA-01.
6. **Le tuteur est une personne de l'entreprise**, jamais un compte Planner : nom, fonction, courriel et téléphone facultatifs. Ces coordonnées ne sortent que par la convention, jamais dans une liste publique — il n'y a d'ailleurs aucune liste publique ici.
7. **Aucun fichier dans ce lot.** La convention signée est un état daté, pas un PDF déposé ; le dépôt du scan viendra avec DOC (offre de documents vérifiables), sans changer cette table.
8. **Pas de gratification dans la convention** : le montant est celui de l'offre STA-01 ; une convention peut en être rapprochée par `id_offre_stage`, facultatif.
9. **Une durée bornée** : 1 à 366 jours entre le début et la fin. Cela arrête la faute de frappe (« 2026 » au lieu de « 2027 ») sans inventer de règle de pays.
10. **Objet et missions obligatoires** (20 à 2 000 caractères) : une convention sans missions n'est pas une convention.

## 4. Modèle de données (une migration, deux tables)

`0105-conventions-stage.js` :

- `TuteursStage` : `id_tuteur`, `nom` (2-100), `fonction` (100, facultatif), `email` (190, facultatif), `telephone` (30, facultatif).
- `ConventionsStage` : `id_convention`, `id_user_etudiant` (FK Users, CASCADE), `id_filiere` (FK Filiere, SET NULL, figée), `id_offre_stage` (FK OffreStage, SET NULL), `id_tuteur` (FK TuteursStage, CASCADE), `entreprise` (2-150), `ville` (2-100), `poste` (2-150), `missions` (TEXT 20-2 000), `date_debut`, `date_fin` (DATEONLY), `statut` ENUM(`brouillon`, `deposee`, `signee`, `refusee`), `motif_refus` (300, facultatif), `deposee_le`, `signee_le`, `refusee_le` (DATE, facultatifs).
- Index : `statut`, `id_user_etudiant`, `id_filiere`.
- Retour arrière : `ConventionsStage` puis `TuteursStage`, sans toucher aux tables existantes.

## 5. Règles partagées

`shared/conventionsStage.js` : `CONVENTION_STAGE` (bornes), `STATUTS_CONVENTION`, `verifierConvention` (rend `{ motif }` ou `{ convention, tuteur }` nettoyés), `dateValide`, `dureeEnJours`, `MOTIFS_CONVENTION`. Le site valide avant l'envoi avec les mêmes fonctions que le serveur.

## 6. Routes

| Méthode | Adresse | Qui | Effet |
|---|---|---|---|
| GET | `/api/conventions-stage` | étudiant, personnel | les siennes, ou toutes pour l'administration et les responsables |
| GET | `/api/conventions-stage/:id` | mêmes droits que la ligne | une convention, sinon 404 |
| POST | `/api/conventions-stage` | étudiant | création en brouillon (tuteur compris) |
| PUT | `/api/conventions-stage/:id` | auteur (brouillon ou refusée) | modification ; une refusée redevient brouillon |
| POST | `/api/conventions-stage/:id/depot` | auteur | `brouillon` → `deposee` |
| POST | `/api/conventions-stage/:id/signature` | administration, responsable de filière | `deposee` → `signee`, date posée par le serveur |
| POST | `/api/conventions-stage/:id/refus` | mêmes droits | `deposee` → `refusee`, motif obligatoire |
| DELETE | `/api/conventions-stage/:id` | auteur, brouillon seulement | suppression ; une déposée se refuse, une signée reste |

Codes : 400 `CONVENTION_INVALIDE` (contenu), 400 `MOTIF_REQUIS`, 409 `CONVENTION_SIGNEE`, 409 `CONVENTION_DEPOSEE`, 409 `CONVENTION_NON_DEPOSEE`, 404 hors de ses droits.

## 7. Écrans

Une page, `/conventions-stage`, entrée « Conventions de stage » de l'espace Carrière (même forme que `/offres-stage` et `/avis-stage`) :

- **Étudiant** : « Mes conventions » ; bouton « Nouvelle convention » ; une carte par convention (entreprise, poste, dates, statut, motif de refus) ; actions modifier, déposer, supprimer (brouillon) ; formulaire en dialogue, tuteur dans une section à part.
- **Administration et responsable de filière** : la même liste, toutes conventions ; filtres statut et recherche ; actions signer et refuser (motif).
- Trois dictionnaires `conventions.fr.js`, `.en.js`, `.ar.js` (namespace `conventions`), six formes plurielles arabes, `dir="auto"` sur les textes libres.

## 8. Fichiers

| Fichier | Nature |
|---|---|
| `backend/migrations/0105-conventions-stage.js` | neuf |
| `shared/conventionsStage.js` | neuf |
| `backend/models/stages.js` | ajout de `TuteurStage`, `ConventionStage`, relations |
| `backend/models/definitions.js` | import, `relierStages`, export |
| `backend/services/stages/conventions.js` | neuf |
| `backend/routes/conventionStageRoutes.js` | neuf |
| `backend/app.js` | montage `/api/conventions-stage` |
| `frontend/src/services/api.js` | `conventionStageAPI` |
| `frontend/src/pages/conventions-stage/Conventions.jsx` | neuf |
| `frontend/src/pages/conventions-stage/FormulaireConvention.jsx` | neuf |
| `frontend/src/pages/conventions-stage/CarteConvention.jsx` | neuf |
| `frontend/src/pages/conventions-stage/DialogueRefus.jsx` | neuf |
| `frontend/src/i18n/conventions.{fr,en,ar}.js`, `i18n/index.js` | neuf et modifié |
| `frontend/src/App.jsx`, `navigation.jsx`, `i18n/fr.js`, `i18n/en.js` | routes, menu, libellés |
| `backend/tests/utils/conventionsStage.test.js`, `backend/tests/integration/conventionsStage.test.js` | neufs |
| `frontend/src/pages/conventions-stage/conventions.test.js` | neuf |

## 9. Sécurité et vie privée

- Tuteur : coordonnées facultatives, visibles seulement des personnes qui voient la convention ; aucune route publique, aucun annuaire.
- Un étudiant ne lit jamais la convention d'un autre : 404, comme une offre close STA-01.
- Le motif de refus est un texte d'administration, affiché à l'étudiant seulement.
- Aucune donnée d'élève n'est envoyée à un modèle (règle IAG).
- Neutralité : aucun libellé d'État ni de pays en dur ; « tuteur » n'est pas « maître d'apprentissage », le libellé reste générique.

## 10. Tests

- Unitaire (règles) : bornes, dates (format, ordre, durée maximale), courriel du tuteur, motif de refus.
- Intégration : création, dépôt, signature, refus, immutabilité après signature (409), suppression refusée après dépôt, 404 pour la convention d'un autre étudiant, responsable de filière limité à ses filières.
- Site : parité fr/en/ar, six pluriels arabes, `dir="auto"`, aucune propriété physique, clés employées toutes définies.

## 11. Étapes de livraison

1. Migration et modèles.
2. Règles partagées, service, routes, tests serveur.
3. Écrans, dictionnaires, routes du site, menu.
4. Tests du site, session et PR.

## 12. Hors périmètre de ce lot, et pourquoi

- **Présence en entreprise** : la présence de classe vit dans `Presence`, accrochée à une `Affectation` (une séance planifiée). « Alimenter l'assiduité sans ressaisie » exige donc une séance ou une passerelle de session : c'est FOR-01 (sessions et cohortes), aujourd'hui « à faire » et de taille L. Ce lot prépare la table des conventions ; le lot suivant branchera la présence.
- **Jalons de l'apprentissage** : ce sont les étapes d'une session de formation continue ; ils suivent FOR-01.
- **Le PDF signé** : dépôt de document, donc DOC (documents vérifiables).

## 13. Risques et retour arrière

- Deux tables neuves, aucun changement sur une table existante : le retour arrière retire les deux tables.
- Le risque principal est de dupliquer le tuteur : assumé (une ligne par convention), documenté en § 3.1.
- Un étudiant peut avoir plusieurs conventions successives ; l'écran les liste de la plus récente à la plus ancienne.
