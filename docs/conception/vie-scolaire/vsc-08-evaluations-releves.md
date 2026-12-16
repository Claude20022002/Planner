# VSC-08 · Évaluations, crédits, jurys et relevés du supérieur — conception

| | |
|---|---|
| Module | [Vie scolaire](../../plan/modules/VSC-vie-scolaire.md) · fonction ouverte par le chef le 14 décembre 2026 |
| Branche | `doc/vsc-08-evaluations-releves` · base examinée `d3d6f65f` |
| Rédigé par | Codex, le 14 décembre 2026 |
| **Validé** | Chef, 14 décembre 2026, 8 h 08 : les douze propositions du § 3 retenues (Q8 : moyennes, crédits et décision, sans notes d'épreuve ni rang), migration 0119 visée |

## 1. Objet et critère de « terminé »

1. L'école définit les épreuves, barèmes, coefficients et crédits des modules. L'enseignant habilité saisit les notes des étudiants dont il a la charge et voit l'avancement de sa saisie.
2. Le calcul fournit les moyennes pondérées par module puis par semestre, les crédits acquis et le résultat de validation. L'école configure la compensation et le rattrapage. Le jury dispose de la version complète à examiner, délibère et publie.
3. Sur le site, l'étudiant connecté voit uniquement ses résultats publiés, regroupés par année universitaire et par semestre de cursus, avec un état explicite en l'absence de publication. La version C de l'application reprend cette lecture dans un lot distinct, après fusion du serveur et du site.
4. La scolarité délivre un relevé à partir de la publication. VSC-08 fournit les lignes et les totaux. [DOC-01](../documents/doc-01-certificats.md) fournit l'enveloppe scellée, le code, la vérification et l'impression. La recette suit une épreuve jusqu'au relevé, y compris un rattrapage, un crédit acquis par compensation et une correction republiée.

## 2. Ce qui existe

| Source vérifiée | Réemploi et limites |
|---|---|
| [`Cours.js:21`](../../../backend/models/Cours.js#L21), [`coursController.js:50`](../../../backend/controllers/coursController.js#L50), [`referentiel.js:96`](../../../backend/config/referentiel.js#L96) | Le module porte `niveau`, `semestre`, `volume_horaire`, `type_cours`, `coefficient`, `id_filiere` et `ects`. Un semestre de cursus tel que S3 est rattaché au calendrier S1 par la conversion existante. Le volume et le type décrivent le cours. Coefficient et crédits existants peuvent préremplir la maquette après validation explicite. |
| [`Periode.js:14`](../../../backend/models/Periode.js#L14), [`AnneeUniversitaire.js:7`](../../../backend/models/AnneeUniversitaire.js#L7), [`Groupe.js:17`](../../../backend/models/Groupe.js#L17) | `Periode` porte l'année et un code de calendrier unique dans cette année. `Groupe` porte filière, niveau, année éventuellement non liée et groupe parent. La clé de la publication combine année, période et contexte de cursus. |
| [`Appartenir.js:7`](../../../backend/models/Appartenir.js#L7), [`appartenirController.js:27`](../../../backend/controllers/appartenirController.js#L27), [`Etudiant.js:7`](../../../backend/models/Etudiant.js#L7) | `Appartenir` relie la fiche étudiante au groupe par deux identifiants. Il sert à établir l'effectif initial. Une inscription d'évaluation historise le contexte et garde les publications accessibles à l'étudiant après changement de groupe. |
| [`CoursComposante.js:18`](../../../backend/models/CoursComposante.js#L18), [`Enseignement.js:12`](../../../backend/models/Enseignement.js#L12), [`EnseignementGroupe.js:12`](../../../backend/models/EnseignementGroupe.js#L12), [`enseignements.js:18`](../../../backend/services/planning/enseignements.js#L18), [`droits.js:37`](../../../backend/services/cours/droits.js#L37) | Les composantes et groupes d'enseignement peuvent être mutualisés. L'origine de la composante est gardée sur le lien. La préparation des habilitations de saisie doit résoudre la composante et le groupe effectifs, sans ouvrir tout un module mutualisé. L'accès à l'espace de cours sert de référence, avec un contrôle spécifique pour la notation. |
| [`DevoirRendu.js:15`](../../../backend/models/DevoirRendu.js#L15), [`devoirs.js:336`](../../../backend/services/quiz/devoirs.js#L336), [`reservationRoutes.js:17`](../../../backend/routes/reservationRoutes.js#L17) | Des notes existent au niveau du devoir. Une réservation peut viser les participants d'un jury. Sur la base examinée, les modèles et routes consultés ne fournissent ni carnet officiel du supérieur, ni délibération avec publication semestrielle. |
| [`modelesDeDepart.js:46`](../../../backend/services/documents/modelesDeDepart.js#L46), [`delivrance.js:179`](../../../backend/services/documents/delivrance.js#L179), [`verification.js:26`](../../../backend/services/documents/verification.js#L26), [`DocumentsPdf.jsx:104`](../../../frontend/src/pages/DocumentsPdf.jsx#L104) | Le `releve` livré s'intitule « Relevé d'inscription ». La délivrance, protégée par la garde administrative historique, fige et scelle un contenu sans lignes académiques. La vérification publique lit une liste blanche de champs imprimés. VSC-08 doit fournir les lignes au rendu privé et à l'archive. |
| [`authMiddleware.js:49`](../../../backend/middleware/authMiddleware.js#L49), [`habilitationMiddleware.js:17`](../../../backend/middleware/habilitationMiddleware.js#L17), [`matrice.js:168`](../../../backend/services/habilitations/matrice.js#L168), [`resolveur.js:11`](../../../backend/contexte/resolveur.js#L11) | La session charge les habilitations en base. Les gardes servent à déclarer les droits et les portées. Les modèles sont résolus dans le contexte de l'école. Les droits détaillés des notes restent à introduire selon [ADM-01](../administration/adm-01-roles-habilitations.md). |
| [Mission ADM-03b](../../plan/missions/adm-03b-synchro-odoo.md) | Le périmètre répertorie séances, groupes, cours, salles, étudiants et enseignants. La synchronisation des notes demanderait un avenant et une validation explicite. |

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quels barèmes, coefficients et arrondis ? | Barème positif par épreuve et échelle commune configurable. Préremplir la pondération du module avec `Cours.coefficient` et les crédits avec `Cours.ects` quand les valeurs existent. Confirmer les deux séparément, sans les déduire des heures. Calcul décimal sans arrondi intermédiaire. Proposer deux décimales à l'affichage, arrondi au plus proche avec les demis relevés. Comparer au seuil sur la valeur avant arrondi et signaler les cas proches dans la vue du jury. L'école valide valeurs et précision avant son premier usage. | Proposition retenue (14 déc.) | Calcul |
| 2 | Comment traiter une note absente et un zéro ? | Distinguer « à saisir », « absent » et « noté », avec motif d'absence codé si utile. Zéro est une note valide. Une absence bloque le calcul définitif tant que la règle de l'école ne la résout pas explicitement. Montrer le nombre de résultats incomplets au jury. | Proposition retenue (14 déc.) | Saisie et calcul |
| 3 | Quels seuils, règles de compensation et de validation du semestre ? | Configuration versionnée par école et applicable par maquette. Moyenne semestrielle pondérée par les coefficients des modules. Compensation désactivée jusqu'à configuration explicite, sur un périmètre du semestre, avec seuil, plancher et exclusions. Le jury valide les crédits acquis par module selon la règle applicable. Chaque crédit compte une fois et la décision indique le motif de validation. | Proposition retenue (14 déc.) | Calcul et crédits |
| 4 | Quel effet a le rattrapage ? | Conserver les deux tentatives. L'école fixe le remplacement, la meilleure note ou le plafond et le périmètre des épreuves rattrapables. Proposer la meilleure note à échelle commune sans plafond comme option à activer explicitement. Définir un cas d'exemple attendu par règle et traiter le cas d'une première tentative absente. | Proposition retenue (14 déc.) | Rattrapage |
| 5 | Qui saisit, qui corrige après publication et avec quelle trace ? | Enseignant de la classe, intervenant ou correcteur sans séance explicitement mandaté pour des couples épreuve/groupe. La scolarité ouvre une demande motivée après publication. Le correcteur habilité propose la correction et un membre du jury désigné valide et republie. Garder acteur, date, motif, avant/après et référence de la publication dans l'historique métier. Confirmer qui compose le jury et qui peut désigner un correcteur. | Proposition retenue (14 déc.) | Droits et corrections |
| 6 | Quand verrouiller les saisies, l'effectif et les règles ? | Figer maquette, effectif et mandats applicables quand la session ouvre à la saisie. Gérer les changements d'effectif ou de mandat par acte explicite et tracé avant délibération, avec retrait d'accès immédiatement effectif. À la remise, verrouiller les notes. Réouverture motivée avant décision par le jury et nouvelle remise. Après publication, correction sur une nouvelle révision. | Proposition retenue (14 déc.) | Cycle et migration |
| 7 | Le jury publie-t-il par module ou par semestre ? | Publication atomique par semestre après délibération pour le périmètre filière/niveau. Un même membre désigné peut décider et publier si le chef le valide. Exiger des dossiers complets et traiter les cas à ajourner par un état explicite adopté par le jury. | Proposition retenue (14 déc.) | Publication |
| 8 | L'étudiant voit-il les épreuves, les seules moyennes ou un rang ? | Montrer les moyennes par module, la moyenne du semestre, les crédits et la décision. Pas de rang dans la proposition. Si le chef retient les notes d'épreuve, les inclure dans le seul instantané de l'étudiant après publication. | Proposition retenue (14 déc.) | Contrat étudiant |
| 9 | Pendant le pilote, d'où viennent les notes ? | Privilégier la saisie dans Planner pour la première livraison. Si Odoo est déjà le registre des notes du pilote, confirmer le calendrier et passer par un avenant ADM-03b. Importer d'abord en brouillon, dédoublonner par identifiant source et refuser les élèves/modules non appariés. Fixer une source unique par périmètre et interdire les modifications concurrentes de la même note dans deux outils. | Proposition retenue (14 déc.) | Calendrier et éventuel import |
| 10 | Quelles données conserver et combien de temps ? | Soumettre au chef et au référent compétent cinq ans après l'année close pour les notes et traces métier, piste R-7 à confirmer. Fixer séparément les délais des brouillons, du journal de sécurité et des relevés scellés (T-15/R-11). Valider le traitement à la désactivation, à l'anonymisation et à l'export, et les éventuelles obligations d'archives avant données réelles. | Proposition retenue (14 déc.) | Registre et usage réel |
| 11 | Quel découpage et quel ordre de livraison ? | Serveur (0119, saisie, calcul, jury), site du personnel et de l'étudiant, relevé DOC-01, puis mobile C après fusion serveur/site. Confirmer l'estimation provisoire L et la place du pilote. Démontrer l'ensemble sur données fictives avant ouverture de la saisie réelle. | Proposition retenue (14 déc.) | Démarrage et ouverture |
| 12 | Quel détail le code public du relevé vérifie-t-il après correction ? | Afficher l'état et les champs imprimés approuvés, dont année et semestre si retenus. Exclure les notes, les lignes et la décision du jury de la réponse publique. À la republication, retirer le caractère valide des relevés touchés par une correction et délivrer un nouveau code à l'émission. Faire viser cette évolution DOC par le chef. | Proposition retenue (14 déc.) | Contrat DOC |

## 4. Solution proposée

```mermaid
sequenceDiagram
    participant S as Scolarité et responsable pédagogique
    participant E as Enseignant ou correcteur habilité
    participant V as Serveur VSC
    participant J as Jury habilité
    participant T as Étudiant
    participant D as DOC-01
    S->>V: Valider la maquette et l'effectif
    E->>V: Saisir les notes et remettre
    V->>V: Calculer les résultats et verrouiller la révision
    J->>V: Délibérer puis publier la révision validée
    V-->>T: Résultats propres, par année et semestre
    S->>D: Délivrer pour l'étudiant et la publication
    D->>V: Lire les lignes et totaux publiés
    D-->>T: Relevé scellé et code de vérification
```

### 4.1 Maquette, effectif et calcul

Le contexte de notation du supérieur porte l'année, la période de calendrier, la filière, le niveau et le semestre de cursus. Le serveur contrôle leur cohérence, par exemple un groupe de troisième semestre dans une période annuelle S1. La maquette validée fixe les modules, crédits, coefficients et épreuves. Le rattachement des étudiants part des groupes et sous-groupes autorisés du contexte, dédoublonnés par étudiant. Les cas sans année rattachée, groupe orphelin, module sans maquette ou rattachement ambigu remontent à la scolarité. Une inscription issue d'un transfert garde ses résultats historiques et est rapprochée explicitement pour la session en cours.

Le moteur normalise chaque note au barème commun, applique la règle de rattrapage, puis calcule deux moyennes pondérées. Chaque moyenne divise la somme des notes pondérées par la somme des coefficients admissibles, sur les épreuves du module puis sur les modules du semestre. Un dénominateur nul ou une épreuve obligatoire non résolue donne un résultat incomplet. Une règle sélectionnée fige son numéro de version, ses seuils, ses exclusions et sa politique de crédit. Un résultat par module conserve moyenne, statut, crédits et motif. Le résultat du semestre conserve sa moyenne, son total de crédits et la décision du jury. Le moteur rend la même sortie pour la même révision et utilise une arithmétique décimale déterministe.

### 4.2 Remise, délibération et publication

Flux proposé `brouillon → saisie ouverte → remis → délibéré → publié`. La remise vérifie la version courante de l'effectif, des notes et des règles. La révision est verrouillée à la remise. Une réouverture avant publication invalide la délibération de travail. Une publication active par contexte, mise à jour dans la même transaction que les résultats et la trace du jury, sert d'unique source à la lecture étudiante. Une révision concurrente obsolète échoue en 409. Un nouvel envoi de la même commande retrouve la publication créée sans dupliquer décisions ou traces. Une correction prépare une version séparée et l'étudiant conserve la version publiée jusqu'à la bascule atomique. La lecture étudiante se fonde sur l'inscription de la publication et la session active de l'étudiant.

### 4.3 Relevé vérifiable

La route de délivrance académique appelle le service DOC avec l'étudiant, le contexte et la publication active, après autorisation nominative et par portée. Le droit nommé dédié autorise cet appel du lot DOC. Le serveur fournit l'année universitaire de la publication, le numéro de semestre, les libellés figés des modules, les moyennes, crédits et totaux retenus. DOC intègre ces lignes structurées à `contenu_fige` avant le sceau. Le site et l'archive impriment à partir de ce contenu. Un relevé d'inscription existant reste lisible et vérifiable avec son propre registre. Vérifier la configuration du [sceau DOC](../../../backend/services/documents/empreinte.js#L55) dans la recette de mise en service.

La délivrance académique est idempotente pour l'étudiant, la publication et le modèle. Elle partage le verrou utilisé à la republication, pour circonscrire la course entre émission et correction. La republication corrige la validité des relevés académiques affectés dans la même transaction, selon la décision Q12. Le journal conserve les références, hors contenu des notes. L'archive DOC s'exécute après validation et se réessaie si le stockage manque. La vérification publique garde le contrôle du sceau et la liste blanche. Un changement ultérieur de maquette ou de modèle d'impression laisse intacts les octets scellés.

## 5. Fichiers envisagés pour les lots après visa

| Emplacement | Créé ou modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0119-evaluations-superieur.js`, `backend/models/evaluations/`, `backend/models/definitions.js`, `backend/models/index.js` | Ajouts et raccordements | Tables, contraintes et modèles résolus par école | ≤ 300 lignes par fichier |
| `backend/routes/evaluationRoutes.js`, `backend/services/evaluations/`, `backend/app.js`, `backend/services/habilitations/matrice.js` | Ajouts et raccordements | Routes, droits, saisie, calcul et publication. Répartir la matrice par domaine si nécessaire pour respecter le plafond. | ≤ 300 lignes par fichier, ≤ 200 par contrôleur |
| `frontend/src/pages/`, `frontend/src/components/`, `frontend/src/i18n/` | Ajouts et raccordements | Maquette, saisie, jury, lecture étudiante et traductions | ≤ 300 lignes par fichier |
| `backend/services/documents/`, `backend/routes/documentRoutes.js`, `shared/documents.js`, `frontend/src/pages/DocumentsPdf.jsx` | Extension | Délivrance académique, rendu privé, filtre public et remplacement | ≤ 300 lignes par fichier |
| `backend/tests/`, `frontend/tests/`, `docs/conformite/registre-traitements.md` | Ajouts et mise à jour | Vérifications, parcours et registre avant ouverture réelle | ≤ 300 lignes par fichier source |

## 6. Données et migration 0119

Numéro **0119** réservé le 14 décembre sur la branche de coordination. Noms et regroupements ci-dessous à viser. Tables appartenant à VSC dans la base de l'école.

| Tables proposées | Données et contraintes principales |
|---|---|
| `ContextesEvaluation`, `MaquettesEvaluation` | Contexte supérieur unique par année/période/filière/niveau/semestre de cursus, avec référence à `Periodes`. Versions de maquette uniques par contexte, barème commun et règles validées, référence à la publication active. Le contexte fournit les coordonnées du supérieur. La maquette porte des règles réutilisables. |
| `ModulesEvaluation`, `EpreuvesEvaluation` | Un module par `Cours` dans chaque maquette, libellé figé, coefficients et crédits décimaux. Épreuves rattachées au module évalué, barème positif, coefficient et règle de rattrapage. Ordre et identifiants stables. |
| `InscriptionsEvaluation`, `InscriptionsModulesEvaluation` | Une inscription par étudiant et contexte. Conserver les groupes et le périmètre validés pour le module. Un étudiant peut suivre plusieurs groupes sans doubler une inscription au module. |
| `MandatsEvaluation`, `MembresJuryEvaluation` | Mandat de saisie limité à un compte, une épreuve et un groupe. Jury rattaché au contexte, membres et capacité de délibérer/publier. Garder date, acteur et fin de mandat. |
| `NotesEvaluation`, `HistoriqueEvaluation` | Unicité inscription au module/épreuve/tentative/révision. Contrainte de cohérence entre état et valeur, borne de barème vérifiée par le serveur, clés assurant que l'épreuve et l'inscription visent le même module. Historique des décisions, changements de portée et corrections, écrit dans la transaction métier. |
| `PublicationsEvaluation`, `ResultatsEvaluation` | Une publication par contexte et révision, référence à la maquette, aux acteurs et dates du jury. Un instantané par publication et inscription, avec les lignes par module et le résultat semestriel. Index de lecture par étudiant et contexte. Contrainte d'appartenance de la publication au contexte et de l'inscription au résultat. |
| `RelevesEvaluation` | Lien entre le résultat publié, le modèle DOC et `DocumentsDelivres`, unique pour une émission académique. Prévu dans 0119 pour rendre le raccordement du lot DOC additif. Les documents antérieurs restent indépendants de ce lien. |

Les écritures anciennes de planning, d'appartenance et de DOC restent compatibles. La montée crée des tables vides et leurs index, sans fabriquer d'inscriptions ou de résultats historiques. Les références aux données source figées protègent l'historique sans faire de suppression en cascade sur les résultats. Traiter avec l'effacement documenté de Q10 les références nominatives et les actes d'administration susceptibles de supprimer une source. Tester la reprise d'une montée interrompue sur MySQL. Descente autorisée uniquement tant que les tables métier sont vides, sur le modèle de [0117](../../../backend/migrations/0117-projets-filiere.js). Après première saisie, retour applicatif avec schéma conservé et correctif en avant.

Pour [VSC-04](../../plan/modules/VSC-vie-scolaire.md) et N7, inscription, barème, épreuve, tentative et résultat dépendent du contexte de notation. Les contraintes `Cours`/`Periodes` du supérieur s'attachent à sa maquette et à son contexte. Une extension future pourra ajouter une source scolaire par classe, période et matière avec ses propres clés. Le code du moteur commun ne dépendra ni du libellé d'un semestre ni des crédits, qui sont une règle du supérieur. Le contrat de QJE-10 pourra verser un résultat vers la même note d'épreuve avec une référence de source. Le premier lot livre la saisie directe.

## 7. Sécurité, isolation et exigences produit

| Droit nommé proposé | Acteurs et limite |
|---|---|
| `notes.maquette.ecrire`, `notes.effectif.ecrire` | Responsable pédagogique pour sa filière/niveau et la maquette. Scolarité pour l'effectif. Le serveur vérifie les périmètres de chaque module et groupe. |
| `notes.saisir`, `notes.remettre` | Enseignant ou intervenant habilité selon l'épreuve, le groupe et le mandat actif. Même contrôle pour le correcteur sans séance. Pour chaque saisie, vérifier aussi l'inscription au module et le verrou de la révision. |
| `notes.lire.gestion`, `notes.correction.ouvrir` | Lecture de gestion pour scolarité, direction et responsable pédagogique dans les portées visées. Ouverture de correction motivée par la scolarité. |
| `notes.jury.deliberer`, `notes.jury.publier` | Direction ou responsable pédagogique selon le visa, avec garde supplémentaire de membre de jury désigné pour le contexte et de capacité de l'acte. La désignation suit Q5. |
| `notes.lire.siennes`, `notes.releve.delivrer` | Étudiant pour ses seules publications, compte tiré de la session. Scolarité pour délivrer un relevé nominatif autorisé par le service DOC. |

Administrateur système et observateur sans droit de notes par leur seul rôle. Appliquer `authenticateToken`, les gardes ADM-01 et la protection CSRF existante. Retour 403 hors droit, 404 pour un objet hors portée ou appartenant à un autre étudiant. Les listes filtrent en requête avant pagination. Réponses nominatives `Cache-Control: no-store`, absence de notes dans télémétrie, notifications, URL et journaux techniques. Les identifiants de requête et les champs affichés sont contrôlés côté serveur. Vérifier l'annexe des routes ADM-01 pour chaque action ajoutée, ainsi que l'exposition publique EP-15 via le seul vérificateur DOC existant.

Isolation D-01/D-03. Transactions et modèles dans le contexte de l'école (I-1), reprise du sceau et de l'identité de l'école (I-3), purges par école si automatisées (I-7), contrôles de session et de cache au changement de compte sur mobile (I-4, I-12), journaux à faible détail et bornés (I-14). Recette avec deux bases et les mêmes identifiants. Voir l'[audit d'isolation](../plateforme/18-audit-isolation.md).

Le [registre](../../conformite/registre-traitements.md) cite VSC-08 dans les traitements à venir. Avant ouverture réelle, inscrire finalité et base proposée à viser, étudiants et personnels concernés, notes, crédits, décisions, traces, destinataires et restrictions de portée, délais d'effacement et traitement des droits. Prévoir l'accès et l'export privé, la rectification avec traçabilité et l'effacement ou l'anonymisation selon les règles validées. Distinguer le registre des notes, les copies T-10/T-11 et les relevés scellés T-15. Consigner les échanges avec DOC et, si choisi, le flux ADM-03b. La mission prend pour cible le supérieur. Toute utilisation auprès de mineurs doit faire l'objet d'un visa spécifique.

EP-2, EP-4, EP-6, EP-11 et EP-16 guident le formulaire de saisie et le parcours. Libellés lisibles, erreurs près du champ, usage clavier, français/anglais/arabe et droite à gauche. Un blocage dit quelle donnée corriger et par qui, dans la portée de la personne. Prévoir mesures de temps/clics selon EP-6 et EP-17 et joindre grille du § 9 des [règles d'interface](../../plan/regles-interface.md) à la PR, avec vérification de chaque règle bloquante. EP-5 fonde la saisie unique, EP-8/9 l'historique et la montée additive, EP-12/13 l'isolation et le registre des envois, EP-14/15 les droits et le contrôle de route, EP-18/19 la recette ci-dessous.

## 7 bis. Ce que disent les études

Voir la [synthèse des concurrents](../../etude-marche/14-reprendre-et-depasser.md). Public initial du supérieur, étape 3. L'école choisit les barèmes, la validation et les périodes selon son organisation.

| Lignes | Décision dans ce plan |
|---|---|
| R14, N7 | Un contexte de notation par maquette. Plusieurs systèmes scolaires par classe restent possibles, à livrer dans VSC-04. |
| M17, M18 | Barèmes et crédits configurables. Réemploi des filières, composantes, groupes et intervenants du supérieur. |
| M4, M5, M6, M8 | Droits nommés, listes filtrées, recette à deux écoles, registre des échanges et montée additive. |
| M7, M9, M10, M14 | Réemploi des référentiels, saisie ciblée, traductions et vérifications d'accessibilité. |
| M11, M12, N1 | Mesure de la lecture et des écrans de saisie sur réseau lent. Vérification mobile dans son lot. |
| R9, N2, R11 | Le mode hors ligne étudié concerne l'appel. Pour les notes, le chemin papier est privé et la reprise est contrôlée à la saisie. Aucun envoi de résultats par SMS proposé. |
| R10, N3 | Impression privée sur le site. Pour tout téléchargement proposé, afficher le poids exact avant transfert et permettre une reprise authentifiée. Le lot DOC doit vérifier le rendu côté archive si ce chemin sert au téléchargement. |

## 7 ter. EP-18 · tous les contextes

| Contexte | Parcours proposé | Preuve prévue |
|---|---|---|
| A · Étudiant sans appareil | Accès sur un poste de l'école avec sa session individuelle, ou remise en main propre du relevé imprimé par la scolarité. | Recette avec session sur poste partagé, déconnexion et remise privée au bon étudiant. |
| B1 · Slow 3G, 400 kbit/s et 400 ms | Charger d'abord la liste légère des semestres, puis le détail demandé. Accuser réception d'une saisie après confirmation serveur. Si le téléchargement est proposé, afficher le poids et reprendre les mêmes octets sur session valide. | Mesurer requêtes et octets transférés sur les parcours de lecture et de saisie et les publier dans la PR selon EP-19. Simuler une coupure du téléchargement autorisé et une tentative de reprise hors compte. |
| B2 · Réseau coupé | Consulter le relevé déjà remis sur papier. Utiliser une grille de saisie papier sous garde du personnel puis ressaisir au retour. Une écriture interrompue reste signalée et la reprise relit la révision serveur avant nouvelle soumission. La publication attend une connexion. | Couper avant puis après validation d'une saisie, vérifier la reprise et l'absence de doublon. Contrôler l'absence de notes persistantes dans le stockage du navigateur et sa mémoire cache. |
| C1 · Un poste et un écran projeté | Au besoin projeter l'avancement agrégé, avec un niveau d'agrégation validé pour éviter d'identifier une personne. Consulter individuellement les résultats. | Aucun nom, rang ou note dans la vue destinée à la projection. |
| C2 · Aucun équipement dans la salle | La scolarité prépare et remet les documents par canal privé. Saisie et jury en ligne depuis un poste de l'école quand disponible. | Recette papier puis saisie et remise, contrôle de la garde des copies et du compte utilisé. |

## 8. Tests prévus

- **Calcul**. Barèmes mixtes, zéro, absence, poids manquant ou invalide, seuil à la limite et arrondi, compensation et exclusion, trois règles de rattrapage, calcul incomplet, dédoublonnage des crédits. Un jeu attendu par configuration validée. Les résultats publiés restent stables après modification des règles ou du cours.
- **Intégration**. Montée 0119 sur base vide et existante, reprise après interruption et refus d'une descente non vide. Couvrir S3 avec calendrier S1, deux années, appartenance à des sous-groupes mutualisés, transfert et correcteur sans séance. Vérifier refus hors droits, portée, école et compte, listes filtrées, héritage des parcours existants, écritures concurrentes, remises incomplètes et reprise idempotente après réponse perdue.
- **Publication et DOC**. Invisibilité du brouillon jusqu'au jury, transaction annulée sans lecture partielle, correction et republication, stabilité de l'ancienne version en cours de correction, course avec délivrance, sceau et rendu, contrôle de la liste publique, remplacement sans fuite. S'appuyer sur [`documentsDeuxEcoles.test.js`](../../../backend/tests/integration/documentsDeuxEcoles.test.js) pour les cas DOC et les deux bases.
- **Parcours**. Scolarité → enseignant → jury → étudiant → relevé. États vides et refus, classe fictive, clavier, axe-core, droite à gauche et 200 %, réseau lent et contexte papier. Mesurer temps et clics de saisie puis de lecture. Pour C, ajouter lecture après fusion, compte changé et retour après coupure sur l'environnement de recette mobile.

## 9. Étapes de livraison proposées

1. Relecture du coordinateur, réponses du chef et visa du plan. Conserver les décisions et le plan au premier commit de conception. Le coordinateur reporte l'état et la réservation 0119 dans le suivi.
2. Livrer le serveur sur les jeux fictifs. Migration, maquette, effectif, mandats, saisie, moteur, jury, publication et API étudiante. Vérifier le socle ADM-01 et les périmètres avant la recette de reprise.
3. Livrer les écrans du site et vérifier la chaîne jusqu'à la lecture. Raccorder le relevé au lot DOC-01 après accord Q12. Valider registre, règles de l'école et recette avant toute utilisation réelle.
4. Livrer la lecture de la version C dans un lot distinct après fusion du serveur et du site. Une éventuelle alimentation Odoo suit un avenant ADM-03b validé séparément.

## 10. Risques et retour arrière

| Risque | Réponse proposée |
|---|---|
| Mauvais semestre, groupe mutualisé ou étudiant transféré | Clés d'année et de cursus, vérification des groupes et des composantes d'origine, contrôle des rapprochements en préparation et historique indépendant de l'appartenance courante. |
| Moyenne plausible mais fausse, ou règle modifiée rétroactivement | Exemples signés par la scolarité et le jury, version de maquette figée, calcul reproductible et révision corrigée. |
| Publication partielle, duplication ou perte en cas de coupure | Verrou du contexte, contrainte d'unicité, journal et bascule dans la même transaction. Relecture avant reprise. |
| Note accessible à une autre personne, ou relevé corrigé encore valide | Vérifier les portées à chaque route, tester avec deux bases et deux comptes. Restreindre la vérification publique et invalider le relevé affecté lors de la republication. |
| Retour d'image après mise en service | Garder 0119, geler les nouvelles écritures et préserver les données de publication et DOC. Reprendre par correctif en avant avec décision du chef. Avant usage, la descente vide reste possible après vérification. |

## 11. Hors périmètre

Bulletins et conseil de classe VSC-04, portail familles, grilles de compétences, examens et surveillance, versement QJE-10, notifications et intégration Odoo sans avenant. Les écritures de notes hors ligne persistantes et la saisie des notes dans l'application demandent une conception distincte. Les formats de relevé propres à un outil national suivent leur connecteur.
