# VSC-08 · Unités d’enseignement et notes d’épreuve publiées — avenant 2

| | |
|---|---|
| Module | [Vie scolaire](../../plan/modules/VSC-vie-scolaire.md) · VSC-08 ouverte par le chef le 14 décembre 2026 |
| Branche | `doc/vsc-08-avenant-unites-epreuves` · base `094a38c0` |
| Rédigé par | Codex, le 16 décembre 2026 |
| **Validé** | Chef, 16 décembre 2026 (outil de questions) : les huit propositions du § 3 retenues, migration 0122 visée |
| Migration | 0122, réservée par le coordinateur le 16 décembre 2026 |

## 1. Objet et critère de « terminé »

Le chef a décidé le 16 décembre que l’étudiant voit ses épreuves après publication par le jury. Chaque épreuve présente son libellé, son type réglé par l’école, sa date et sa note sur le barème. Le chef a également décidé qu’une unité d’enseignement regroupe les matières et porte une moyenne pondérée, des crédits et un état. L’écran étudiant nomme ces niveaux « Module », « Matière » et « Épreuves ». Le rang reste exclu.

L’avenant révise la Q8 du [plan visé le 14 décembre](vsc-08-evaluations-releves.md) et le § 11 du [plan mobile](../application/mob-ab-c-vsc-08-mes-resultats.md) sur les épreuves. Les modalités du filtre de l’avenant 1 restent la référence. La livraison se vérifie sur le site et l’application, dans les vues par semestre et par date, avec une publication historique, un rattrapage et une correction republiée. Le relevé privé dépend de la réponse à la Q5.

## 2. Ce qui existe

| Source vérifiée | Comportement et point de reprise |
|---|---|
| [0119, maquettes et épreuves](../../../backend/migrations/0119-evaluations-superieur.js#L45), [résultats et contraintes](../../../backend/migrations/0119-evaluations-superieur.js#L143), [modèles](../../../backend/models/evaluations/definitions.js#L6) | `ModulesEvaluation` contient un cours par matière, avec crédits, ordre et coefficient. `EpreuvesEvaluation` contient libellé, barème et règle de rattrapage. `ResultatsEvaluation` fige les lignes de matière en JSON. Les modèles sont instanciés par connexion. |
| [Validation et création de maquette](../../../backend/services/evaluations/maquettes.js#L15), [écriture](../../../backend/services/evaluations/maquettes.js#L73), [ouverture de saisie](../../../backend/services/evaluations/remises.js#L21) | Une nouvelle version est créée dans un contexte brouillon puis figée à l’ouverture. Les cours sont contrôlés par filière, niveau et semestre de cursus. Les inscriptions et les mandats existants visent des matières et des épreuves. |
| [Dossiers de la révision](../../../backend/services/evaluations/dossiers.js#L7), [calcul du jury](../../../backend/services/evaluations/deliberation.js#L12), [moteur](../../../backend/services/evaluations/calcul.js#L66), [tentatives](../../../backend/services/evaluations/epreuves.js#L13) | Les dossiers réunissent les matières effectivement suivies et les tentatives de la révision. Le moteur calcule sur des fractions exactes, pondère le semestre sur les matières et applique la compensation, si activée, à son périmètre semestriel. Le rattrapage utilise le même barème d’épreuve. |
| [Publication](../../../backend/services/evaluations/publication.js#L17), [correction](../../../backend/services/evaluations/publication.js#L54), [lecture étudiante](../../../backend/services/evaluations/etudiant.js#L8), [routes](../../../backend/routes/evaluationRoutes.js#L84) | La transaction fige les résultats, invalide les anciens relevés et remplace le pointeur actif. Une correction ouvre une révision et conserve la dernière publication visible jusqu’à la suivante. La lecture filtre le compte, la publication active, puis `annee` et `periode` sur la liste. Le DTO (objet de réponse de l’API) énumère les champs rendus. Le montage des routes applique `private, no-store` ([garde](../../../backend/routes/evaluationRoutes.js#L19)). |
| [Maquette web](../../../frontend/src/components/evaluations/MaquetteSemestre.jsx#L37), [champs des épreuves](../../../frontend/src/components/evaluations/ModulesMaquette.jsx#L8), [Mes résultats](../../../frontend/src/pages/MesResultats.jsx#L15), [lignes partagées avec le jury](../../../frontend/src/components/evaluations/LignesResultat.jsx#L13) | La scolarité saisit déjà une maquette complète et le site étudiant lit le détail d’un semestre. Le filtre web est à raccorder aux paramètres déjà livrés par #526. La base `main` contient le plan mobile de #528. La branche distante `origin/feat/mob-ab-c` contient `mobile/src/app/etudes/resultats.jsx`, `resultat.jsx` et le client filtré `mobile/src/etudes/resultatsApi.js` (l. 9–20). `vocabulaire-ecoles.md` (§ 1–2) s’y trouve aussi. |
| [Délivrance académique](../../../backend/services/documents/relevesAcademiques.js#L22), [rendu partagé](../../../shared/releveAcademique.js#L17), [invalidations](../../../backend/services/documents/relevesAcademiques.js#L87), [vérification publique](../../../backend/services/documents/verification.js#L26) | DOC-01 délivre déjà un relevé scellé à partir d’un résultat publié. Le contenu privé contient les matières, leurs moyennes et leurs crédits acquis. Le rendu partagé sert à l’impression et à l’archive. La vérification publique applique sa propre liste de champs. |

Décisions de référence dans [decisions.md](../../plan/decisions.md#L1222), lignes 1222–1228 pour VSC-08 et 855, 869 pour DOC. Le visa du 14 décembre et le complément sur la compensation et le rattrapage s’appliquent aux maquettes de 0119.

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quel schéma et quel traitement des maquettes historiques ? | 0122 additive. Tables des unités, des types et des lignes d’épreuve publiées. Les versions existantes gardent leur mode de calcul et leurs dates et types inconnus. Toute nouvelle maquette au format unités exige une unité par matière, un type et une date civile par épreuve. Les anciens brouillons peuvent être remplacés à la demande. | Retenue (chef, 16 déc.) | Migration |
| 2 | Comment calculer les moyennes et accorder les crédits ? | Moyenne de l’unité pondérée par les coefficients des matières suivies, semestre pondéré par les coefficients des unités suivies. Dans une unité, compensation facultative avec seuil, plancher et exclusions. Crédits acquis en bloc par unité validée. Aucun transfert de crédits entre unités. Règle et seuils figés dans la maquette. | Retenue (chef, 16 déc.) | Calcul et validation |
| 3 | Quelles tentatives et quelles notes publier, notamment avec un plafond ? | Afficher les deux tentatives enregistrées avec les notes brutes et le barème. Identifier le rattrapage et, si un plafond s’applique, indiquer la note retenue sur l’échelle de l’épreuve. Une absence déclarée reste distincte d’un zéro. La date du rattrapage est facultative si elle est inconnue. La correction remplace ensemble les agrégats et les lignes d’épreuve visibles. | Retenue (chef, 16 déc.) | Contrat étudiant |
| 4 | Qui règle le catalogue et où la scolarité compose-t-elle la maquette ? | Catalogue propre à l’école dans les paramètres de « Notes et évaluations », écriture par la direction via `parametres.modifier` dans l’école résolue. Les titulaires de `notes.maquette.ecrire` lisent les types actifs dans leur contexte et composent les unités, matières et épreuves dans le formulaire de maquette existant. | Retenue (chef, 16 déc.) | Droits et saisie |
| 5 | Quelle présentation pour le relevé officiel ? | Sur une nouvelle édition privée en mode unités, imprimer les unités, leurs moyennes et crédits acquis, et les moyennes des matières sous chaque unité. Le détail des épreuves reste dans « Mes notes ». Garder la vérification publique au périmètre de Q12. | Retenue (chef, 16 déc.) | Rendu et contrat DOC |
| 6 | Quelles vues et quels termes sur le site et l’application ? | Dans « Mes notes », proposer « Par semestre » et « Par date », avec les mêmes filtres Année et Semestre que l’avenant 1. Le détail hiérarchique affiche « Module », « Matière » et « Épreuves ». La vue par date commence par la plus récente, avec une fin de liste « Date indisponible » pour les rattrapages concernés. | Retenue (chef, 16 déc.) | Parcours et textes |
| 7 | Quel ordre de livraison et quelle taille ? | L plutôt que M provisoire. Codex livre le serveur, puis le site. Cursor reprend ensuite le mobile sur `feat/mob-ab-c` après disponibilité du contrat et fusion du serveur et du site. Le travail DOC se raccorde au lot site, sous réserve de Q5 et avant le mobile. | Retenue (chef, 16 déc.) | Mise en œuvre |
| 8 | Quelle preuve suffit pour accepter la livraison ? | Exécuter la recette fictive du § 8 sur deux bases, puis le parcours site et mobile, y compris l’accès direct avant publication, une correction concurrente à la lecture, les anciennes maquettes et le comportement hors réseau. | Retenue (chef, 16 déc.) | Recette avant livraison |

## 4. Solution proposée

```mermaid
sequenceDiagram
    participant P as Scolarité
    participant E as Correcteur habilité
    participant J as Jury
    participant V as VSC-08
    participant T as Étudiant
    P->>V: Enregistrer unités, matières et épreuves dans la maquette
    E->>V: Saisir les tentatives et remettre la révision
    J->>V: Délibérer puis publier
    V->>V: Figer les agrégats et tentatives puis basculer le pointeur actif
    T->>V: Lire le semestre ou les épreuves filtrées par date
    V-->>T: Instantané publié du compte connecté
```

### 4.1 Maquette et saisie sur le site

Dans les paramètres de « Notes et évaluations », la direction ajoute, renomme, ordonne ou désactive les types. Un code stable, unique dans la base de l’école, identifie chaque type. Proposer les cinq libellés de la mission à l’initialisation d’un catalogue d’école, avec confirmation ou édition. Une désactivation maintient les références historiques. La maquette fige le libellé du type à l’écriture et conserve ce libellé lorsqu’elle réutilise une épreuve existante dont le type est devenu inactif. Une nouvelle sélection exige un type actif. Conserver la casse et les accents pour l’affichage, et contrôler les doublons de libellé actif après normalisation.

Dans le formulaire de maquette du semestre, ajouter la section « Modules » avec libellé, crédits, coefficient et ordre, puis rattacher chaque matière (cours déjà proposé) à un module via un sélecteur. Boutons d’ordre utilisables au clavier. Le retrait d’un module contenant des matières demande de les réaffecter avant validation. La saisie de chaque épreuve ajoute son type et sa date civile de session normale, avec une date de seconde session facultative si la règle prévoit un rattrapage. Server et formulaire valident la cohérence et l’ordre des deux dates, l’appartenance à la maquette et la présence d’au moins une matière par unité. Les dates inconnues de seconde session n’empruntent aucune date de saisie. Les droits de notation, les inscriptions et la remise restent à la granularité matière, épreuve et groupe actuelle.

### 4.2 Calcul et crédits

- Normaliser et résoudre les tentatives avec `calculerEpreuve`, puis calculer la moyenne de matière avec le poids de ses épreuves. Respecter le traitement de l’absence, de la non-saisie et des épreuves facultatives déjà en place. Les comparaisons et moyennes utilisent les fractions exactes jusqu’à la présentation.
- Pour un étudiant, une unité s’applique dès qu’il suit au moins une de ses matières. La moyenne de l’unité est `Σ(moyenne matière × coefficient matière) / Σ(coefficients des matières suivies)`. Une matière suivie sans moyenne rend l’unité incomplète. Une unité qui ne s’applique pas est omise. Les matières choisies ou dispensées suivent l’effectif figé du dossier.
- Le seuil de matière détermine la validation directe. Si la compensation est activée, seules les matières suivies et admissibles de l’unité peuvent en bénéficier. La moyenne de ce sous-ensemble doit atteindre le seuil de compensation et chaque matière admissible respecter le plancher. Une matière exclue continue de contribuer à la moyenne affichée de l’unité et doit atteindre directement son seuil. Une unité complète est validée si sa moyenne atteint le seuil d’unité et si chaque matière applicable est validée directement ou par compensation. Les seuils de matière, d’unité et de compensation, le plancher et les exclusions sont configurables par version. La compensation est désactivée par défaut.
- Les crédits configurés de l’unité sont acquis une seule fois à sa validation. La somme des crédits d’unités validées fournit le total du semestre. Les lignes de matière portent un état et une moyenne. La compatibilité `lignes_modules` conserve le champ `credits_acquis` à zéro en mode unités, puisque le crédit est porté par l’unité. Le nouvel écran filtre ce champ selon le mode. Le semestre est `Σ(moyenne unité × coefficient unité) / Σ(coefficients des unités suivies)`. Une unité applicable incomplète donne un semestre incomplet, avec ajournement selon la règle existante. Le jury conserve la décision du semestre.
- Pour 0119, réutiliser le calcul actuel de matière et de semestre, ses crédits par matière, sa compensation et son contrat. Pour les unités, étendre les alertes du jury aux seuils exacts applicables et distinguer seuil direct, compensation et plancher. La recette couvre les deux modes à partir des mêmes notes.

### 4.3 Instantané, API et vues

À la publication, construire les nouveaux champs depuis les dossiers de la révision et la maquette associée à la délibération. Figer les libellés d’unité, de matière, d’épreuve et de type dans la transaction qui écrit les résultats. Persister une ligne par tentative notée ou déclarée absente, rattachée au résultat de cet étudiant. Une tentative à saisir reste absente de la liste. Les lignes d’une révision en cours restent dans les tables de saisie. Une lecture du détail qui assemble agrégats et tentatives utilise le même instantané SQL ou une transaction de lecture cohérente autour du pointeur actif.

| Lecture | Champs et portée proposés |
|---|---|
| Liste `/mes-publications` | Conserver la pagination, les filtres et les champs de synthèse et de compatibilité. Les épreuves et la hiérarchie détaillée chargent à la demande. |
| Détail `/mes-publications/:contexte` | Conserver les champs existants. Ajouter `format` (`matieres` ou `unites`), l’`echelle` figée disponible et `unites` dans le nouveau format. Unité : `id_unite`, `libelle`, `moyenne`, `credits`, `credits_acquis`, `etat`, `matieres`. Matière : `id_module`, `libelle`, `moyenne`, `etat`, `epreuves`. Épreuve : `id_epreuve`, `libelle`, `type` (libellé figé), `date` (date civile ou `null`), `tentative` (1 ou 2), `etat` (`note` ou `absent`), `note`, `bareme`, et `note_retenue` si le rattrapage est plafonné. Le moteur produit la note retenue avant conversion d’affichage au barème de l’épreuve. Pour une absence, `note` vaut `null`. |
| Nouvelle liste `/mes-epreuves` | `annee`, `periode`, `page`, `limite` comme sur la liste existante. Requête paginée sur les lignes figées dont le résultat appartient au compte courant et dont la publication est active. Ajouter le libellé publié de l’unité et de la matière, et la référence de semestre permettant d’ouvrir le détail. Trier en base par date décroissante, dates inconnues en dernier, puis par identifiant de ligne décroissant. Ainsi le tri couvre toute la sélection avant pagination. Recommencer en première page lors d’un changement de filtre ou d’un rafraîchissement. |

Le site réutilise le calendrier authentifié et la logique de l’avenant 1. Le mobile réutilise `FiltreAnneeSemestre` et le client de résultats. L’année active et le semestre contenant aujourd’hui sont sélectionnés par défaut selon l’avenant 1. « Toute l’année » omet `periode`. En vue par semestre, le détail présente état, moyenne et crédits par module, moyenne et état par matière et les lignes d’épreuve. En vue par date, chaque ligne présente sa date, son libellé, son type, sa note sur le barème et ses libellés de module et de matière. Deux tentatives sont distinguées par « Session normale » et « Session de rattrapage ». Les dates civiles sont formatées dans la langue de l’écran sans décalage de jour. Les publications historiques donnent la liste plate et la mention « Le détail des épreuves est indisponible pour ce semestre ». Après changement de compte ou de filtre, les réponses arrivées pour l’ancienne sélection sont ignorées.

### 4.4 Relevé scellé

Sous réserve de Q5, la délivrance privée projette les unités et matières du résultat actif vers une enveloppe DOC-01 versionnée. Les lignes d’épreuve, leur type, leur date et les tentatives sont exclues du contenu scellé. Les relevés historiques conservent leur contenu et leur rendu plat. Le rendu partagé utilise la version du contenu pour l’impression et l’archive. La vérification publique garde sa liste blanche sans notes, lignes de modules ou de matières ni décision. Le basculement d’une publication invalide les relevés liés à la publication remplacée dans la même transaction. La nouvelle émission crée son propre code et son propre sceau.

## 5. Fichiers créés ou modifiés à la mise en œuvre

| Fichier ou groupe | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0122-evaluations-unites-epreuves.js`, `backend/models/evaluations/{attributs,definitions}.js`, `backend/models/index.js` | Créé, modifiés | Schéma et modèles résolus par école. | Moins de 300 lignes par fichier |
| `backend/services/evaluations/{maquettes,calcul,deliberation,publication,etudiant}.js`, services dédiés aux unités et au catalogue selon le découpage | Modifiés, créés | Validation, calcul, écriture atomique et projection des résultats. | Moins de 300 lignes par service |
| `backend/routes/evaluationRoutes.js`, `docs/api/evaluations.md` | Modifiés | Contrat, filtres, droits et pagination. | Route sous 300 lignes |
| `frontend/src/components/evaluations/{MaquetteSemestre,ModulesMaquette,LignesResultat}.jsx`, `frontend/src/pages/MesResultats.jsx`, `frontend/src/services/evaluations.js`, `frontend/src/i18n/evaluations.*.js` et composants du catalogue et des vues | Modifiés, créés | Maquette, jury, catalogue et lecture étudiante. | Moins de 300 lignes par composant |
| `backend/services/documents/relevesAcademiques.js`, `shared/releveAcademique.js` et textes DOC si nécessaire | Modifiés | Projection DOC et rendu privé partagé, selon Q5. | Moins de 300 lignes par fichier |
| `mobile/src/app/etudes/{resultats,resultat}.jsx`, `mobile/src/etudes/{resultatsApi,phrasesResultat}.js` et composants de détail sur `feat/mob-ab-c` | Modifiés, créés | Lecture filtrée et parcours privé dans l’application. | Moins de 300 lignes par écran ou composant |
| Tests d’évaluations serveur et parcours site/mobile du § 8 | Modifiés, créés | Couvrir les nouveaux modes et protéger la compatibilité. | Moins de 300 lignes par fichier |

## 6. Données et migration

VSC possède toutes les additions. Les identifiants et références utilisent les conventions de 0119. Les modèles déclarent séparément leurs attributs et associations.

| Objet 0122 | Champs et contraintes proposés |
|---|---|
| `UnitesEvaluation` | `id_unite`, `id_contexte`, `id_maquette`, `libelle`, `credits`, `coefficient`, `ordre`. Clé étrangère du couple contexte/maquette, clé unique cible `(id_contexte, id_maquette, id_unite)`, ordre unique par version. Crédits ≥ 0, coefficient > 0, ordre ≥ 0. |
| `TypesEpreuveEvaluation` | `id_type_epreuve`, `code` unique, `libelle`, `ordre`, `actif`. Catalogue par base d’école, sans modification transversale. |
| `MaquettesEvaluation`, `ModulesEvaluation`, `EpreuvesEvaluation` | `mode_unites` vaut faux pour l’existant. `id_unite` nullable avec clé composite sur contexte/maquette/unité. Sur l’épreuve, `id_type_epreuve`, `libelle_type`, `date_epreuve` et `date_rattrapage`, nullables pour l’historique. Les dates sont `DATEONLY`. Type et date normale sont exigés par le validateur si `mode_unites` est vrai. Cohérence du contexte contrôlée en base et du dossier contrôlée dans la transaction métier. |
| `ResultatsEvaluation` et `EpreuvesPublieesEvaluation` | `ResultatsEvaluation` ajoute `lignes_unites` et `echelle_publiee` nullables. Les lignes d’épreuve figent les champs publics du § 4.3, les identifiants de matière et d’unité et leurs libellés. Référence vers `id_resultat`; unicité `(id_resultat, id_epreuve, tentative)`; index de lecture par résultat et de tri par date et identifiant. Les droits passent par les jointures résultat → publication → contexte, comme pour le détail actuel. |

Appliquer 0122 après 0119 sur chaque base. Le DDL de MySQL nécessite une montée rejouable après interruption, avec contrôle des tables, index, colonnes et contraintes nommées. Les lignes anciennes restent en place. Une révision déjà ouverte, une maquette en service et une correction historique restent en mode matières. L’activation du format unités par contexte se fait sur un brouillon par une écriture explicite, après déploiement du formulaire compatible. Une maquette déjà ouverte reste figée. La liste par date ne reconstruit aucune épreuve historique à partir des notes vivantes. Le premier enregistrement des types proposés se fait dans le parcours de configuration avec une opération idempotente, jamais à la lecture étudiante.

Pour la descente, contrôler avant tout DDL que les nouvelles tables sont vides et que les colonnes ajoutées ne contiennent aucune donnée métier. Retirer les clés composites et autres FK ajoutées avant les index, colonnes et tables correspondants. Rejouer une descente interrompue sur un schéma partiel. Dès qu’une donnée utilise 0122, la descente refuse et laisse les données intactes. Le retour applicatif se fait en conservant le schéma et en désactivant les nouvelles entrées pour l’écriture, avec lecture des instantanés déjà publiés maintenue par un serveur compatible.

## 7. Sécurité, isolation et exigences produit

- **I-1, I-4, I-12** : transactions, modèles et catalogue résolus dans la connexion de l’école. Le téléphone réutilise la session et le client de l’école sélectionnée. La lecture contrôle `notes.lire.siennes` et `id_etudiant = user.id_user`. Aucun paramètre de compte accepté. Contexte absent, non publié ou détenu par un autre étudiant : même 404 au détail. Index et références empêchent les rattachements hors maquette, et les tests utilisent les mêmes identifiants sur les deux bases.
- **I-14 et confidentialité** : réponses `private, no-store`, sans notes dans les URL, le cache local, les notifications, les journaux de requêtes ou d’erreurs, et les listes publiques. Les journaux métier gardent les traces déjà prévues, sous les droits du personnel. Les listes blanches reconstruisent chaque ligne par sélection explicite. Aucun motif d’absence, auteur de saisie, identifiant d’étudiant, note d’un tiers, brouillon ou rang dans les DTO étudiants. Les repères I-1 à I-16 viennent de l’[audit d’isolation](../plateforme/18-audit-isolation.md#L17).
- **EP-18, EP-19** : lectures déclenchées par la vue choisie, listes paginées, mesures des requêtes et octets avec un semestre fourni. Le rendu DOC et tout téléchargement gardent les exigences du plan visé. Pas d’export d’épreuves dans cet avenant.
- **Interface** : renseigner la grille du [§ 9 des règles d’interface](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran) pour le catalogue, la maquette, le jury et les deux vues de lecture sur chaque support. Vérifier filtres et réordonnancement au clavier, focus, libellés de champs et retours d’erreur, lecteur d’écran, cibles tactiles, contraste, zoom 200 % et direction droite à gauche. Écrire les libellés avec `vocabulaire-ecoles.md` sur `origin/feat/mob-ab-c` et faire relire l’arabe avant livraison.

## 7 bis. Ce que disent les études

Le [registre des études](../../etude-marche/14-reprendre-et-depasser.md) et le § 7 bis du plan initial restent la référence. Public initial du supérieur, étape 3. Échelles, dates, nomenclature et règles viennent de l’école. Le scolaire garde son propre chantier VSC-04.

| Lignes | Étude | Application à l’avenant |
|---|---|---|
| R14, N7, M17, M18 | Registre 14 | Maquette par contexte et version, barèmes, types, crédits et seuils configurables. |
| M4, M5, M6, M8 | Registre 14 | Droits nommés, données filtrées, deux bases et migration additive. |
| M7, M9, M10, M14 | Registre 14 | Formulaire de maquette réutilisé, lisible au clavier, avec traductions et états explicites. |
| M11, M12, N1 | Registre 14 | Chargement du détail à la demande, liste par date paginée et mesure sur réseau lent. |
| R9, N2, R11 | Registre 14 | Consultation des notes en ligne et remise privée du relevé papier pour la lecture sans réseau. |
| R10, N3 | Registre 14 | Impression privée via DOC-01. Pour un téléchargement DOC proposé, poids exact indiqué avant transfert et reprise authentifiée. |

## 7 ter. EP-18 · tous les contextes

| Contexte | Parcours | Preuve attendue |
|---|---|---|
| A · Sans téléphone ni ordinateur | Accès individuel depuis un poste de l’école, ou remise privée du relevé papier par la scolarité. La lecture du détail des épreuves se fait sur le poste. | Déconnexion sur poste partagé et ouverture par un autre compte sans rémanence. |
| B1 · Slow 3G, 400 kbit/s et 400 ms | Charger la page de la vue demandée. Le détail d’un semestre se charge à son ouverture. | Mesurer octets, requêtes et temps d’affichage par vue. Tester toute reprise de téléchargement DOC prévue. |
| B2 · Coupure | Montrer « Pas de connexion. Vos notes s’afficheront dès votre retour en ligne. » et une action de réessai. La scolarité peut remettre un relevé déjà imprimé. Pour une saisie interrompue, relire la version serveur avant réessai. | Coupure avant et après lecture et écriture, aucun chiffre affiché ni stocké après perte du réseau et aucun doublon à la reprise. |
| C1 · Ordinateur et projecteur | Consultation sur un poste individuel. Toute projection d’avancement reste agrégée selon le plan visé. | Vérifier qu’une projection d’avancement ne donne ni identité ni note. |
| C2 · Salle sans équipement | Remise en main propre du document imprimé. Saisie différée sur un poste de l’école. | Contrôler le bon destinataire et la garde des copies. |

## 8. Tests et recette proposés

Les chiffres suivants décrivent un jeu fictif. Échelle 20, seuils de matière, d’unité et de compensation à 10, plancher à 8, compensation active dans chaque unité et aucune exclusion dans ce jeu. Chaque matière a une épreuve de coefficient 1.

| Module · coefficient, crédits | Matière · coefficient | Épreuve et tentatives fictives |
|---|---|---|
| Méthodes · 2, 6 crédits | Analyse · 2 | Exercices de synthèse, examen écrit, 2031-10-09, **8 / 20**. Rattrapage le 2031-11-04, **12 / 20**, plafonné à **10 / 20** pour le calcul. |
| Méthodes · 2, 6 crédits | Expression · 1 | Présentation, oral, 2031-10-13, **13 / 20**, corrigé ensuite à **7 / 20**. |
| Pratique · 1, 4 crédits | Atelier · 1 | Prototype, projet, 2031-10-20, **7 / 10**, normalisé à **14 / 20**. |

1. **Avant publication**, saisie, remise et délibération réalisées. L’étudiant obtient des listes vides et un 404 au détail direct. Un autre étudiant de la même école reçoit les mêmes réponses. Rejouer avec un compte de la seconde base, les mêmes identifiants, d’autres valeurs et un autre catalogue. Le compte de la seconde école peut lire uniquement ses propres résultats publiés.
2. **Publication initiale**, dans un cas témoin sans rattrapage, Analyse à 8 respecte le plancher de compensation. La moyenne de Méthodes vaut `29/3`, sous le seuil de compensation de 10, et l’unité n’acquiert aucun crédit. Avec le rattrapage prévu, Méthodes vaut `(2 × 10 + 13) / 3 = 11`, Pratique vaut 14, le semestre vaut 12 et acquiert 10 crédits. Contrôler les quatre lignes d’épreuve ordonnées par date en commençant par le rattrapage, les types, le barème mixte et les deux tentatives. Vérifier la pagination et les filtres année seule et année + semestre, en ajoutant une publication d’un autre semestre. Un filtre invalide répond 400.
3. **Correction**, pendant la révision en cours les deux vues conservent la publication précédente, y compris avec un nouvel appel. Après remise, décision et republication, Méthodes vaut `(2 × 10 + 7) / 3 = 9`, non validé, Pratique vaut 14, le semestre vaut `32/3`, affiché 10,67, total **4 crédits**. Le détail ne mélange jamais les deux révisions. Simuler une erreur avant le basculement, un doublon de requête de publication et une lecture concurrente. Tester le relevé privé, son invalidation et le nouveau code, puis vérifier l’absence de notes dans la réponse publique.
4. **Calcul** : ajouter un cas compensé pour lequel le plancher est respecté, par exemple Analyse 8 et Expression 16 sans rattrapage, moyenne exacte `32/3` pour Méthodes. Tester aussi exclusion, compensation désactivée, matière hors inscription, unité incomplète, épreuve facultative, zéro, absence, seuil avant arrondi, égalité de dates et rattrapage sans date. Le jeu historique de 0119 conserve valeurs et champs.
5. **Migration et parcours** : étendre `evaluationsMigration.test.js`, `evaluationsModeles.test.js`, `evaluationsCalcul.test.js`, `evaluationsPublication.test.js`, `evaluationsFiltrePublications.test.js` et `evaluationsDeuxEcoles.test.js`, ou des fichiers voisins de même niveau. Couvrir montée sur base vide et peuplée, reprise du DDL, descente vide et refus peuplé, FK entre maquettes, date civile, catalogue désactivé et droits. Rejouer `frontend/tests/parcours/evaluations.spec.cjs` en adaptant l’assertion de la liste blanche du nouveau détail. Sur mobile, compléter `mobile/__tests__/resultats.test.js`, puis vérifier à l’émulateur le changement de compte, le filtrage, la coupure et la reprise. Documenter les mesures et contrôles d’interface du § 7 par lot.

## 9. Étapes de livraison

1. Relecture par le coordinateur, réponses aux Q1 à Q8 et visa du chef. Le coordinateur reporte la réservation 0122 et l’état de la fonction dans le suivi.
2. **Serveur, Codex**. Livrer 0122, le catalogue, les maquettes versionnées, les calculs, le jury et les lectures publiées. Ajouter les tests unitaires, MySQL et deux bases. Demander au chef la mise à disposition des environnements nécessaires et limiter les essais à des données fictives.
3. **Site, Codex**. Livrer catalogue, maquette, lecture du jury et « Mes notes » par semestre et par date. Raccorder la projection et l’impression DOC au même lot selon Q5, avec test du sceau, de l’archive et du contrat public. Vérifier les parcours sur réseau lent avant la fusion.
4. **Application, agent de Cursor**, sur `feat/mob-ab-c` après fusion serveur et site. Réutiliser filtres et client d’école, ajouter les deux vues, vérifier accessibilité et session à l’émulateur. La recette commune du § 8 clôt l’avenant.

## 10. Risques et retour arrière

| Risque | Mesure |
|---|---|
| Nouvelle moyenne appliquée par mégarde à une ancienne maquette | Mode porté par la version, test de non-régression avec publication 0119 et correction historique. |
| Publication partielle, fuites entre comptes ou republication servie en cache | Écriture et basculement dans une transaction, lectures liées au pointeur actif, liste blanche, deux bases, en-têtes privés et protection contre les réponses obsolètes. |
| Hausse du volume des réponses et du stockage | Synthèses conservées sur la liste actuelle, pagination en base de la vue par date, mesure sur jeu fourni et vérification du plan de requête avant livraison. |
| Retour à une version incapable de rendre les crédits d’unités | Conserver la version compatible du serveur tant que des résultats d’unités sont visibles. En cas d’incident, suspendre les nouvelles maquettes enrichies et retirer leur accès depuis le formulaire jusqu’au correctif. |

## 11. Hors périmètre

Import Odoo ou historique, rang, notifications de publication, saisie mobile, changement des barèmes d’une maquette ouverte, édition publique de lignes de notes, rattachement automatique aux examens planifiés et déploiement sur le serveur.
