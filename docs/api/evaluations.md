# API privée des évaluations du supérieur

Toutes les routes partent de `/api/evaluations`. Elles utilisent la session du compte et la base de son établissement. Pour une écriture depuis le navigateur, envoyer le jeton CSRF de la session dans `X-CSRF-Token`. Les réponses portent `Cache-Control: private, no-store`.

Les routes paginées prennent `page` (1 par défaut) et `limite` (20 par défaut, 100 au maximum). La base applique le filtre d'établissement, de portée ou de compte avant la pagination. La réponse contient le tableau indiqué, `total`, `page` et `limite`.

## Maquette et effectif

| Méthode et chemin | Droit et portée | Corps ou résultat |
|---|---|---|
| `GET /contextes` | `notes.lire.gestion`, direction, scolarité ou responsable pédagogique dans sa portée | Liste paginée `contextes` |
| `GET /contextes/:contexte` | `notes.lire.gestion`, même portée | Année, période, filière, niveau, semestre, état, révision et référence active |
| `POST /contextes` | `notes.maquette.ecrire`, responsable pédagogique dans sa portée | `id_annee`, `id_periode`, `id_filiere`, `niveau`, `semestre_cursus`. Crée le contexte en brouillon, révision 1 |
| `GET /contextes/:contexte/maquette` | `notes.lire.gestion`, même portée que le contexte | Dernière maquette, modules et épreuves |
| `POST /contextes/:contexte/maquette` | `notes.maquette.ecrire`, responsable pédagogique dans sa portée | Crée une version complète en brouillon. Voir le corps ci-dessous |
| `GET /contextes/:contexte/effectif` | `notes.lire.gestion`, même portée que le contexte | Liste paginée `inscriptions` de l'effectif actif |
| `POST /contextes/:contexte/effectif` | `notes.effectif.ecrire`, scolarité | `revision`, `transferts_confirmes` (liste facultative d'identifiants étudiants). Renvoie `enregistre`, `nombre_etudiants` en cas de succès et `anomalies` |

La période appartient à l'année universitaire choisie. Le numéro de semestre de cursus doit correspondre au niveau et à la période annuelle. Par exemple, S3 se déroule en période S1 pour un niveau de deuxième année. Les cours doivent appartenir à la filière, au niveau et au semestre du contexte.

Exemple de maquette en brouillon avec un module et une épreuve.

```json
{
  "revision": 1,
  "echelle": "20",
  "regles": {
    "seuil_module": "10",
    "compensation": {
      "active": true,
      "seuil": "10",
      "plancher": "8",
      "exclusions": []
    }
  },
  "modules": [
    {
      "id_cours": 1,
      "coefficient": "2",
      "credits": "3",
      "epreuves": [
        {
          "libelle": "Épreuve fictive",
          "bareme": "100",
          "coefficient": "1",
          "obligatoire": true,
          "regle_rattrapage": {"type": "plafond", "plafond": "12"}
        }
      ]
    }
  ]
}
```

Les exclusions sont des identifiants de cours du contexte. Sans configuration, la compensation est désactivée. Une épreuve est obligatoire par défaut. Les règles de rattrapage sont `remplacement`, `meilleure_note` et `plafond`. Le plafond porte sur l'échelle commune.

Le rapprochement d'effectif utilise les appartenances et les composantes suivies pour la période. Les groupes imbriqués et les enseignements mutualisés ne dupliquent pas les inscriptions. Si des anomalies bloquent l'enregistrement, la route renvoie 409 avec `enregistre: false` et les références à vérifier. Les codes sont `groupe_sans_annee`, `groupe_orphelin`, `groupe_niveau_incoherent`, `cours_sans_module`, `module_sans_groupe`, `rattachement_ambigu`, `module_sans_rattachement`, `etudiant_sans_module`, `transfert_a_confirmer` et `revision_a_rouvrir`. Le rapprochement conserve les identités des inscriptions pouvant être utilisées par les résultats historiques.

### Maquette par unités

Le choix se fait en brouillon avec `mode_unites: true`. Le tableau `unites` contient `ref_unite` (entier positif propre à la requête), `libelle`, `credits` et `coefficient`. L'ordre des tableaux définit l'ordre des unités, des matières et des épreuves. Chaque entrée de `modules` reste liée à un cours et porte `ref_unite`, `coefficient` et `epreuves`. Chaque unité contient au moins une matière. La réponse remplace les références temporaires par `id_unite` dans les unités et matières. Le champ `credits` des matières vaut zéro dans ce format.

`regles.seuil_module` fixe le seuil direct des matières. `regles.seuil_unite` fixe celui des unités. La compensation facultative s'applique au sein de chaque unité aux matières suivies et admissibles. Les exclusions sont des identifiants de cours. Le semestre pondère les unités par leur coefficient. Une unité validée accorde ses crédits en bloc.

Une épreuve porte `id_type_epreuve`, `date_epreuve` et, si une règle de rattrapage est définie, éventuellement `date_rattrapage`. Les dates sont civiles, au format `AAAA-MM-JJ`. La date de rattrapage peut être égale ou postérieure à la date normale. Pour réutiliser un type devenu inactif, reprendre `id_epreuve` depuis la dernière maquette du contexte sur la même matière, avec le même identifiant de type. Le serveur reprend alors le libellé figé. Dans les autres cas, le type choisi doit être actif. Les réponses de maquette portent `libelle_type`.

### Catalogue des types d'épreuve

| Méthode et chemin | Droit et portée | Corps ou résultat |
|---|---|---|
| `GET /types-epreuve` | `parametres.modifier`, école courante | `types`, actifs et inactifs |
| `POST /types-epreuve` | `parametres.modifier`, école courante | Crée un type avec `code`, `libelle`, `ordre` et `actif` (facultatif, vrai par défaut) |
| `PUT /types-epreuve/:type` | `parametres.modifier`, école courante | Remplace `libelle`, `ordre` et `actif` (vrai par défaut). Le code est permanent |
| `POST /types-epreuve/initialisation` | `parametres.modifier`, école courante | Enregistre `{ "types": [...] }` après confirmation, si le catalogue est vide. Renvoie le catalogue courant à chaque appel |
| `GET /contextes/:contexte/types-epreuve` | `notes.maquette.ecrire`, portée du contexte | `types` actifs |

Un type contient `id_type_epreuve`, `code`, `libelle`, `ordre` et `actif`. Le code est unique dans l'école et utilise des lettres minuscules ASCII, des chiffres et des traits de soulignement séparant les mots. Les libellés actifs sont uniques après normalisation des espaces, accents et casse. Les listes trient par ordre, puis par identifiant.

## Recherche nominative du personnel

| Méthode et chemin | Droit et portée | Corps ou résultat |
|---|---|---|
| `GET /contextes/:contexte/candidats?usage=mandat&q=…&page=…` | `notes.mandats.gerer`, responsable pédagogique dans la filière et le niveau du contexte | Liste paginée `candidats` d'enseignants et d'intervenants actifs de l'école |
| `GET /contextes/:contexte/candidats?usage=jury&q=…&page=…` | `notes.jury.designer`, direction | Liste paginée `candidats` des comptes actifs de direction et responsables pédagogiques qui couvrent le contexte |

La recherche exige deux caractères au moins après retrait des espaces aux extrémités. Elle cherche dans les deux ordres du prénom et du nom. Le serveur lie le texte comme paramètre SQL et filtre l'école, les rôles actifs et la portée avant de paginer. Chaque résultat porte `id_user`, `prenom` et `nom`. Avec `usage=mandat`, il porte aussi `enseigne_dans_le_semestre`. Les comptes qui assurent un enseignement d'un module de la maquette courante dans la période passent en premier. Le journal HTTP conserve le seul chemin générique des évaluations et la réponse porte `Cache-Control: private, no-store`.

Les anomalies de rapprochement portent, si disponible, un objet `libelles` dont les clés correspondent aux références existantes (`id_groupe`, `id_cours`, `id_module`, `id_etudiant`). Les valeurs sont le nom du groupe, le code du cours, ou le prénom et le nom de l'étudiant.

## Saisie et remise

| Méthode et chemin | Droit et portée | Corps ou résultat |
|---|---|---|
| `GET /mes-mandats` | `notes.saisir`, enseignant ou intervenant, mandats actifs du compte | Liste paginée `mandats` |
| `GET /contextes/:contexte/mandats` | `notes.lire.gestion`, même portée que le contexte | Liste paginée `mandats` |
| `POST /contextes/:contexte/mandats` | `notes.mandats.gerer`, responsable pédagogique dans sa portée | `revision`, `id_user`, `id_epreuve`, `id_groupe`, `termine_le` (date ISO 8601 en UTC) |
| `POST /contextes/:contexte/mandats/:mandat/retrait` | `notes.mandats.gerer`, même portée | `revision`. Met fin au mandat |
| `GET /contextes/:contexte/mandats/:mandat/notes` | `notes.saisir`, compte et groupe du mandat actif | Révision, état, épreuve, barème et liste paginée `inscriptions` et leurs notes |
| `PUT /contextes/:contexte/mandats/:mandat/notes/:inscription` | `notes.saisir`, compte, épreuve, groupe et inscription au module | `revision`, `tentative` (1 ou 2), `etat`, `valeur` et `motif_absence` |
| `POST /contextes/:contexte/mandats/:mandat/remise` | `notes.remettre`, compte, épreuve et groupe du mandat actif | `revision`. Fige les notes couvertes et renvoie la référence du mandat |
| `POST /contextes/:contexte/ouvrir` | `notes.saisie.ouvrir`, responsable pédagogique dans sa portée | `revision`. Ouvre la saisie après rapprochement de l'effectif sur la maquette courante |
| `POST /contextes/:contexte/verrouiller` | `notes.saisie.verrouiller`, responsable pédagogique dans sa portée | `revision`. Verrouille après remise de tout le périmètre requis |

Les mandats portent les champs `prenom` et `nom` du correcteur. Dans `/mes-mandats`, ils portent aussi `nom_groupe`.

La liste d'un contexte ajoute `groupes_mandatables` pour les comptes titulaires de `notes.mandats.gerer` dans la portée de ce contexte. Ce tableau donne `id_groupe`, `nom_groupe` et les `id_epreuves` de la maquette que chaque groupe peut recevoir. Le rapprochement suit les enseignements de la période, leur composante d'origine en cas de mutualisation et les sous-groupes correspondants. La liste est vide sans maquette.

Le paramètre de la route d'écriture est l'identifiant **d'inscription au module** donné par la liste de saisie. `etat` vaut `a_saisir`, `absent` ou `note`. Donner `valeur` seulement avec `note`, zéro compris. La valeur ne dépasse pas le barème de l'épreuve et a au plus six décimales. Le motif est facultatif et réservé à l'absence. Écrire la tentative 2 ouvre un rattrapage si l'épreuve le permet et si la première tentative est notée ou absente.

Une absence peut être remise. Une note obligatoire encore à saisir et un rattrapage ouvert non terminé bloquent la remise. Le verrouillage global exige la couverture des inscriptions concernées par les remises de la révision courante.

## Jury et publication

| Méthode et chemin | Droit et portée | Corps ou résultat |
|---|---|---|
| `GET /contextes/:contexte/jury` | `notes.lire.gestion`, même portée que le contexte | Liste paginée `membres` |
| `POST /contextes/:contexte/jury` | `notes.jury.designer`, direction | `revision`, `id_user`, `peut_deliberer`, `peut_publier` |
| `POST /contextes/:contexte/jury/:membre/retrait` | `notes.jury.designer`, direction | `revision` |
| `GET /contextes/:contexte/deliberation` | `notes.jury.deliberer`, direction ou responsable pédagogique dans sa portée, membre apte | Dossiers calculés avec leurs alertes de seuil, nombre d'incomplets et décisions de la révision |
| `POST /contextes/:contexte/deliberation` | `notes.jury.deliberer`, mêmes conditions | `revision`, `decisions` (un objet avec `id_inscription` et `decision` par dossier) |
| `POST /contextes/:contexte/publication` | `notes.jury.publier`, direction ou responsable pédagogique dans sa portée, membre apte | `revision`. Renvoie `id_publication`, `id_contexte`, `revision` et `publie_le` |
| `POST /contextes/:contexte/reouverture` | `notes.jury.deliberer`, mêmes conditions | `revision`, `motif`. Nouvelle révision de saisie avant publication |
| `POST /contextes/:contexte/correction` | `notes.correction.ouvrir`, scolarité | `revision`, `motif`. Nouvelle révision de saisie avec maintien de la publication active |

Les décisions sont `valide`, `non_valide` et `ajourne`. Un dossier incomplet doit être ajourné. Le flux va de `brouillon` à `saisie_ouverte`, puis `remis`, `delibere` et `publie`. La réouverture rend caduque la délibération de la révision précédente. Une correction nécessite une nouvelle remise et une nouvelle délibération. Quand le même membre renvoie la même commande de publication, le serveur renvoie la publication créée pour cette révision. La publication et ses résultats deviennent visibles ensemble, à la validation de la transaction.

Les membres du jury portent les champs `prenom` et `nom` du compte. La délibération porte `prenom` et `nom` de l’étudiant dans chaque dossier. Les dossiers de la seule réponse de délibération portent `alertes_seuil` (un tableau, éventuellement vide). Chaque alerte donne `portee` (`module`, `compensation` ou `plancher`), le `seuil` de la maquette et le `cote` (`dessous` ou `dessus`). Une alerte de module ou de plancher donne également `id_module`. La comparaison utilise la valeur exacte côté serveur. La marge inclusive s'ajuste à l'échelle, à raison de 0,25 point sur 20. L'égalité est rendue par `dessus` et un dossier incomplet n'a pas d'alerte. Le seuil de compensation se compare à la moyenne des modules admissibles. Le plancher se compare aux modules de ce périmètre sous le seuil individuel. Les moyennes exactes et leurs écarts ne sont jamais transmis. Les instantanés publiés excluent les alertes.

En mode unités, les dossiers incluent `lignes_unites`. Chaque ligne porte la moyenne, les crédits prévus et acquis, l'état, le libellé et les identifiants de ses matières dans `matieres`. Les alertes portent `id_unite`, avec une portée `matiere` pour le seuil direct, `unite` pour le seuil d'unité, `compensation` pour le seuil de compensation et `plancher` pour les matières admissibles sous le seuil direct. Les alertes de matière et de plancher ajoutent `id_module`. Les alertes restent disponibles pour les moyennes qui peuvent être calculées dans un dossier incomplet.

## Lecture du compte étudiant

| Méthode et chemin | Droit et portée | Résultat |
|---|---|---|
| `GET /mes-publications` | `notes.lire.siennes`, étudiant titulaire de la session | Liste paginée `publications`. `annee` et `periode` facultatifs |
| `GET /mes-publications/:contexte` | `notes.lire.siennes`, même compte et résultat publié | Instantané actif du semestre |
| `GET /mes-epreuves` | `notes.lire.siennes`, étudiant titulaire de la session | Liste paginée `epreuves` des publications actives. `annee` et `periode` facultatifs |

Chaque instantané contient les coordonnées du semestre, la date de publication, les libellés et moyennes de module, leur état et les crédits acquis, la moyenne semestrielle, les crédits acquis au semestre et la décision. Le détail historique et la liste par semestre conservent cette structure. Le rang, les données de saisie et les identifiants de compte sont exclus des réponses étudiantes. Le compte provient de la session.

Le détail d'une publication au format unités ajoute `format: "unites"`, `echelle` et `unites`. Une unité contient `id_unite`, `libelle`, `moyenne`, `credits`, `credits_acquis`, `etat` et `matieres`. Chaque matière contient `id_module`, `libelle`, `moyenne`, `etat` et `epreuves`. Dans la liste plate `lignes_modules`, les crédits des matières valent zéro pour ce format.

Chaque ligne d'épreuve représente une tentative notée ou une absence déclarée et expose `id_epreuve`, `libelle`, `type` (libellé figé), `date` (date civile ou `null`), `tentative` (1 ou 2), `etat` (`note` ou `absent`), `note` et `bareme`. Une absence donne `note: null`. Lorsqu'un plafond réduit la seconde note, `note_retenue` donne la valeur ramenée au barème de l'épreuve, à six décimales. Une ligne à saisir est omise.

La liste par date ajoute `id_contexte`, `id_unite`, `id_module`, `libelle_unite` et `libelle_matiere`. La base trie les dates de la plus récente à la plus ancienne, place les dates inconnues à la fin et départage les dates identiques par identifiant de ligne décroissant. Les publications historiques ne produisent aucune ligne dans cette liste.

`annee` et `periode` sont facultatifs. Chacun, s'il est présent, est un entier positif : `annee` filtre `id_annee`, `periode` filtre `id_periode`. Sans `periode`, la liste couvre toute l'année demandée. Une valeur absente ne filtre pas. Une valeur qui n'est pas un entier positif répond 400 avec le code `FILTRE_INVALIDE`. Le compte lu reste celui de la session.

## Relevé académique

La scolarité délivre le relevé sous `notes.releve.delivrer` par la
[route DOC-01](documents.md#délivrance-du-relevé-académique), avec le contexte, l'étudiant et
la publication active. La délivrance et la republication prennent le même verrou de contexte.
La republication révoque les relevés liés à la publication remplacée dans la transaction qui
active les nouveaux résultats.

## Codes de réponse

| Code | Sens |
|---|---|
| 200 | Lecture, écriture ou transition réussie |
| 201 | Création d'un contexte, d'une maquette, d'un mandat ou d'un membre du jury |
| 400 | Corps invalide, valeur hors barème, données incohérentes, pagination invalide ou filtre `annee` / `periode` invalide (`FILTRE_INVALIDE`) |
| 401 | Session requise ou expirée |
| 403 | Droit ou capacité de jury manquants, ou contrôle CSRF refusé |
| 404 | Objet absent, hors portée, hors mandat ou non publié pour le compte étudiant |
| 409 | Révision obsolète (`revision_obsolete`), transition indisponible, doublon ou dossier incomplet pour l'action |
| 413 | Corps JSON trop volumineux |
| 500 | Erreur serveur, avec réponse expurgée |

Les notes et les motifs de correction transitent dans les corps de requête. Le journal technique conserve le chemin générique et le statut. Les traces métier restent dans la base de l'établissement et sont écrites dans la transaction de l'opération.
