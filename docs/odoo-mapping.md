# Correspondance Odoo → contrat de l'application mobile

Étude MOB-ODOO, 7 décembre 2026. **Tout ce document est une hypothèse à valider** avec l'équipe informatique de l'école : nous n'avons vu ni leur version d'Odoo, ni leurs modules, ni leur base. Contrat cible : [data-contract.md](data-contract.md).

Niveaux de certitude : **Haute** = modèle ou champ du noyau d'Odoo, stable d'une version à l'autre ; **Moyenne** = module éducation courant (OpenEduCat, dont les noms de modèles `op.*` figurent déjà dans nos études [docs/etude-marche/11-etude-openeducat.md](etude-marche/11-etude-openeducat.md)), à vérifier sur leur installation ; **Faible** = module sur mesure possible, aucune base pour trancher ; **Inconnue** = à demander. Aucun point d'accès ni nom de champ n'est inventé : tout champ marqué « à vérifier » doit être lu sur leur instance (liste des champs d'un modèle via l'interface technique ou `fields_get`).

## 1. Trois cas selon ce qu'ils ont installé

| Cas | Ce qu'on attend | Plausibilité |
|---|---|---|
| A. Module d'éducation (ex. OpenEduCat) | Séances, classes, matières, salles, enseignants, étudiants dans des modèles dédiés | À confirmer : dépend de leurs modules |
| B. Calendrier d'Odoo seul (`calendar`) + contacts | Les séances sont des événements de calendrier ; classes et matières en texte libre ou en catégories | À confirmer |
| C. Module sur mesure | Noms et champs propres à l'école | À confirmer |

Le tableau suivant donne le candidat pour A et B ; le cas C se traite après la réponse de l'école.

## 2. Mapping champ par champ

| Contrat | Candidat A (éducation) | Candidat B (noyau Odoo) | Transformation | Certitude |
|---|---|---|---|---|
| `user.id_user` | `op.student` ↔ `res.users`/`res.partner` : identifiant de l'étudiant | `res.partner.id` ou `res.users.id` | entier ; **garder un seul identifiant stable** | Moyenne |
| `user.nom`, `user.prenom` | `op.student` : prénom/nom (champs à vérifier) | `res.partner.name` à scinder | scinder « Prénom Nom » seulement si l'école ne les sépare pas | Moyenne / Haute pour `name` |
| `user.identifiant` | numéro d'étudiant (champ à vérifier) ou `res.users.login` | `res.users.login` | texte | Moyenne |
| `user.email` | `res.partner.email` | idem | **omettre pour la démo** (donnée personnelle) | Haute |
| `user.niveau` | année/cours de l'étudiant (`op.course`, à vérifier) | — | texte | Faible |
| `seance.id_affectation` | `op.session` : `id` | `calendar.event.id` | entier | Haute (`id`) |
| `seance.date_seance`, `creneau.heure_debut/heure_fin` | `op.session` début et fin (champs datetime, noms à vérifier) | `calendar.event.start`, `calendar.event.stop` | **Odoo stocke en UTC** : convertir vers l'heure locale de l'école (`res.users.tz` ou fuseau de la société, à confirmer), puis séparer date et heure | Haute (UTC) |
| `seance.statut` | état de la séance (brouillon, confirmé, terminé, annulé : à vérifier) | pas de statut natif ; `calendar.event.active` pour l'archivage | table de correspondance : confirmé → `confirme`, terminé → `realise`, annulé → `annule`, sinon `planifie` ; report : voir § 4 | Moyenne / Faible |
| `seance.date_seance_initiale`, `creneauInitial` | pas de champ évident | pas de champ | **non fourni** pour la démo ; un report se représente alors comme une nouvelle séance + une annulation | Faible |
| `cours.code_cours`, `cours.nom_cours` | `op.subject` (code, nom) | texte du titre ou catégorie | texte ; code absent → à demander | Moyenne / Faible |
| `cours.type_cours`, `composante.type` | type de séance si le module le porte (à vérifier) | à déduire du titre (« TD », « TP ») : **déconseillé** | `CM/TD/TP/Projet` ; sinon vide | Faible |
| `groupe.nom_groupe`, `groupes[]` | `op.batch` (groupe/promotion) ; `op.course` (programme) | participants (`calendar.event.partner_ids`) ou catégories | texte ; **un étudiant doit pouvoir être rattaché à ses groupes** | Moyenne / Faible |
| `enseignant` | `op.faculty` (lié à un partenaire) | `calendar.event.user_id` (organisateur) ou participant | prénom/nom seulement | Moyenne / Haute pour `user_id` |
| `salle.nom_salle`, `salle.batiment`, `salle.etage`, `salle.type_salle` | salle de classe du module (`op.classroom`, à vérifier : nom, capacité) | `calendar.event.location` (texte libre) | texte ; bâtiment/étage : absent d'Odoo en général → `null` | Moyenne / Haute pour `location` |
| `salle.campus` | — | `res.company` ou emplacement : à demander | `null` pour la démo | Inconnue |
| `lien_visio` | — | `calendar.event.videocall_location` (selon la version : à vérifier) | https seulement | Moyenne |
| `evenement.*` | calendrier des vacances/fériés du module ou du `resource.calendar.leaves` | `resource.calendar.leaves` (congés de l'entreprise) ou événements `allday` | dates locales ; type `ferie`/`vacances` à classer | Moyenne |
| `examen.*` | examens du module (`op.exam`, à vérifier) | événement taggé « examen » | date, heures, salles | Faible |
| `alertes.*` | pas de source d'office : Odoo n'a pas de « notification d'étudiant » équivalente | `mail.message` (fil de discussion) : **non conseillé** | générées par l'adaptateur (changement détecté entre deux synchronisations) ou vides en démo | Faible |
| `annonces.*` | communications du module (à vérifier) | `mail.message` sur un canal (`discuss.channel`) | titre, corps, date ISO 8601 UTC, auteur | Faible |
| `connexion` (jetons) | **ne vient pas d'Odoo** | idem | l'adaptateur émet ses jetons ; voir § 5 | — |

Absences et notes : modèles probables (`op.attendance.*`, `op.marksheet.line` cités dans nos études) mais **l'application ne les affiche pas** : hors périmètre de cette démo.

## 3. Pièges connus d'Odoo (à traiter dans l'adaptateur)

1. **Fuseaux** : les dates-heures d'Odoo sont stockées en UTC. Une séance à 08 h 30 Casablanca est `07:30:00` en base si UTC+1. Convertir avant d'envoyer (voir `data-contract.md` § 4, point 1).
2. **Identifiants** : l'application attend des entiers. Les identifiants Odoo sont entiers : bon ; ne pas les remplacer par des références texte.
3. **Droits** : l'étudiant ne doit voir que sa classe. Le filtrage se fait dans l'adaptateur (jamais dans l'application).
4. **Versions** : le contrat reste stable ; seul l'adaptateur change d'une version d'Odoo à l'autre.

## 4. Le report d'une séance

L'application affiche « reporté » grâce à `statut = reporte` + `date_seance_initiale` + `creneauInitial` (`shared/session.js:44-54`). Odoo ne le garde pas en général. Pour la démo : séance reportée = **deux lignes** (l'ancienne `annule`, la nouvelle `planifie`) ; `reporte` n'apparaît que si l'école garde l'historique. À confirmer.

## 5. Questions à l'équipe informatique de l'école

1. **Version d'Odoo** (nombre, Community ou Enterprise) ?
2. **Hébergement** : Odoo.sh / Odoo Online / hébergeur / serveur interne ?
3. **Modules installés** : éducation (lequel ?), Calendrier, RH, module sur mesure ? Nous envoyer la liste des applications installées.
4. **Où vivent les séances** : modèle et champs (pouvons-nous avoir la liste des champs du modèle des séances et des classes) ?
5. **Méthode d'accès** : API Odoo (quel type : externe XML-RPC/JSON-RPC, ou JSON selon la version), export de fichiers, accès base ? Y a-t-il une restriction réseau (VPN, liste d'adresses autorisées) ?
6. **Authentification** : un compte technique en lecture seule avec **clé d'API** (et non le mot de passe d'une personne) est-il possible ? Quel périmètre de droits ?
7. **Environnement de test** : une instance de test ou une base de démonstration avec des données fictives existe-t-elle ?
8. **Fuseau et calendrier** : fuseau de référence, gestion du Ramadan, semaine de travail (lundi-vendredi, samedi ?).
9. **Étudiants** : comment un étudiant est-il rattaché à sa classe ? Quel identifiant stable ?
10. **Volumétrie** : combien de classes, d'étudiants, de séances par semaine ?
11. **Données personnelles** : anonymisation possible côté Odoo ? Qui est le responsable de traitement, et quelle autorisation de leur côté ?

## 6. Deux approches d'intégration

| Critère | 1. Export JSON ponctuel | 2. Synchronisation par l'API Odoo + couche d'adaptation |
|---|---|---|
| Ce que c'est | L'école (ou nous, avec son aide) extrait un fichier ; l'adaptateur le convertit en JSON du contrat ; le serveur de démonstration le sert | Un service lit Odoo régulièrement via son API, convertit, et sert (ou pousse) au contrat |
| Dépendances côté école | Un export d'écran ou de script ; pas d'ouverture réseau | Compte technique, clé d'API, accès réseau, environnement de test |
| Délai pour la démo | Court (jours) | Plus long (accord IT, droits, test) ; risque de blocage |
| Données | Un instantané, anonymisable avant envoi | Données vivantes : plus de risque pour une démonstration |
| Fidélité à la production | Moyenne : montre le résultat, pas le branchement | Haute : montre le vrai lien |
| Risque | Formats d'export variables | Quotas, droits, changement de version, indisponibilité pendant la démo |
| Réutilisation | L'adaptateur de conversion (à écrire) est conservé | Le même adaptateur ; s'ajoute le client Odoo |

**Recommandation pour la démo : l'approche 1 (export JSON ponctuel)**, avec un adaptateur de conversion à écrire dès réception de l'export (non écrit à ce jour : il dépend du format reçu). La conversion Odoo → contrat sera la même pour l'approche 2 ; seule la source changera. Raisons : démo maîtrisée, données anonymisées avant d'arriver chez nous, aucune dépendance au réseau de l'école le jour J. Passer à l'approche 2 si l'école fournit tôt une instance de test et une clé d'API en lecture seule.

L'étape suivante après la démo (hors périmètre) : la synchronisation côté serveur de Planner, avec import réel (fonction ADM-03 du plan).
