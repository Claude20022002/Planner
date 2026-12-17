# MOB-ab-c · Écrans qui manquent à l'étudiant — conception

| | |
|---|---|
| Module | MOB-ab-c · version C de l'application mobile |
| Branche | `feat/mob-ab-c` |
| Rédigé par | agent Cursor, le 2026-12-09 |
| **Validé** | **par le chef, le 9 déc. 2026 vers 13 h 19** (« oui » aux huit propositions des Questions ; ordre du code : idée, trajet, Mon stage, anciens ; les écrans P2 ne sont pas codés tant que leur route manque) |

Comparaison du 9 décembre : routes de `backend/app.js` ouvertes à un étudiant authentifié, et écrans de `mobile/src/app/`. Public d'abord : le supérieur. Aucune migration dans ce plan. Toute route à ouvrir remonte au chef.

Hors de ce lot : demandes de documents (coordinateur) ; connexion, installation, mots de passe (Whissy, issue #459).

## Déjà là, ou retiré

| Piste | Verdict |
|---|---|
| Ajouter l'emploi du temps à l'agenda | Déjà dans le Compte : `ajouterAuCalendrier` appelle `GET /api/agenda/abonnement`. Pas un nouvel écran. |
| Où est ma salle (nom, étage, bâtiment) | Déjà sur la séance : `BlocSalle` lit la salle jointe à `/emplois-du-temps/moi` (`nom_salle`, `etage`, `batiment`, `campus.code`, `campus.nom`). |
| Réservations de salles | Retiré. `reservationRoutes.js` : administration seulement (décision du 15 octobre 2026). Un étudiant n'y a pas droit. |
| Idées de projet, la liste | Déjà dans la Bibliothèque : `GET /api/idees-projet`. Il manque le dépôt, ci-dessous. |

## Mon stage

| | |
|---|---|
| Rôle | L'étudiant voit sa convention, son tuteur, et, une fois le stage signé, les jalons et les présences en entreprise. |
| Accès | Compte, groupe Carrière. Pas dans Ressources : les offres et « partager mon stage » y sont déjà. |
| Contenu | État vide : « Aucune convention », bouton « Déclarer mon stage ». Liste : une carte par convention (entreprise, dates, statut). Détail, de haut en bas : statut et motif de refus s'il y en a un ; entreprise, ville, poste, missions, dates ; tuteur (nom, fonction, courriel, téléphone) ; si le statut est signé, le taux, les jalons, les demi-journées. Brouillon : modifier, déposer, supprimer. Déposée : lecture seule. Cartes `bg-cellule`, Lucide, `ui/Appui`, squelette, message hors connexion, 320 px, texte à 200 %. |
| Données | `GET /api/conventions-stage` et `GET /api/conventions-stage/:id` : `entreprise`, `ville`, `poste`, `missions`, `date_debut`, `date_fin`, `statut`, `motif_refus`, `tuteur.nom`, `tuteur.fonction`, `tuteur.email`, `tuteur.telephone`. Écriture du brouillon : `POST /api/conventions-stage`, `PUT /api/conventions-stage/:id`, `POST /api/conventions-stage/:id/depot`, `DELETE /api/conventions-stage/:id`. Suivi, lecture seule : `GET /api/conventions-stage/:id/suivi` — `convention`, `presences` (`date`, `demi_journee`, `statut`, `motif`), `jalons` (`type`, `prevu_le`, `fait_le`, `en_retard`), `taux`. |
| Priorité | P1 |
| Taille | M |

L'étudiant ne déclare pas une présence et ne valide pas un jalon : le serveur répond 403 (`suivi.js`, `ecriture: false`). Le lien du tuteur n'est pas rendu à l'étudiant.

## Réseau des anciens

| | |
|---|---|
| Rôle | L'étudiant lit l'annuaire des anciens et tient sa propre fiche, avec son accord. |
| Accès | Compte, groupe Carrière. Pas depuis une offre : l'offre montre déjà les avis d'anciens stagiaires de la même entreprise. |
| Contenu | Recherche, puis filtres filière, promotion, secteur. Sa fiche en tête, ou « Paraître dans l'annuaire » si elle n'existe pas. Cartes : nom affiché, promotion, filière, situation, entreprise, ville, secteur, présentation, lien. La sienne se modifie ou se retire. État vide, hors connexion, 320 px, texte à 200 %. |
| Données | `GET /api/anciens` (`filiere`, `promotion`, `secteur`, `recherche`, `page`, 20 par page) : `nom`, `promotion`, `filiere`, `niveau_atteint`, `situation`, `entreprise`, `ville`, `secteur`, `presentation`, `lien_externe`. Jamais d'identifiant de compte. `GET /api/anciens/moi`, `PUT /api/anciens/moi` (le consentement est obligatoire), `DELETE /api/anciens/moi`. |
| Priorité | P1 |
| Taille | M |

## Proposer une idée de projet

| | |
|---|---|
| Rôle | L'étudiant dépose une idée, qui paraît tout de suite dans la Bibliothèque, et retire la sienne. |
| Accès | Bibliothèque, au-dessus de la liste « Idées de projet ». Pas un nouvel onglet. |
| Contenu | Bouton « Proposer une idée ». Formulaire : titre, description, filière, niveau, semaines, difficulté. Envoi, puis retour à la liste. Sur une carte `mine`, « Retirer ». Pas de file d'attente : le serveur publie au dépôt. État vide de la liste déjà en place. Hors connexion : le formulaire ne part pas, le message le dit. |
| Données | `POST /api/idees-projet` : `titre`, `description`, `id_filiere`, `niveau`, `semaines`, `difficulte`. La liste existante rend `mine`. `POST /api/idees-projet/:id/retrait`. |
| Priorité | P1 |
| Taille | S |

`POST /api/idees-projet/ia` et `GET /api/idees-projet/credits` existent. Ils ne sont pas dans cet écran.

## Trajet entre deux campus

| | |
|---|---|
| Rôle | Si la séance suivante est sur un autre campus, l'étudiant voit le temps de trajet. |
| Accès | Depuis le bloc salle de la séance, une ligne. Pas un écran du menu : le lieu est déjà sur la séance. |
| Contenu | Une ligne « N minutes jusqu'au campus suivant », ou rien si le campus est le même ou inconnu. Pas de carte. Hors connexion : la ligne manque, le reste de la séance reste. |
| Données | `GET /api/campus/trajets` (tout utilisateur authentifié) : `defaut_minutes`, `trajets[]` avec `minutes`, `campus_a.code`, `campus_a.nom`, `campus_b.code`, `campus_b.nom`. Le campus de la salle est déjà dans la séance (`campus.code`). |
| Priorité | P1 |
| Taille | S |

## Retour sur une séance

| | |
|---|---|
| Rôle | Après une séance, l'étudiant laisse une note de 1 à 5 et un mot, sans que son nom soit lié. |
| Accès | Depuis la séance passée. Pas depuis l'accueil. |
| Contenu | Cinq notes, un mot de 40 caractères, envoyer. État déjà envoyé : lecture, pas un second envoi. Hors connexion : l'envoi attend, ou un message si la route ne sait pas reprendre. |
| Données | **Manque côté serveur.** Les tables `RetoursSeance` (`note`, `mot`, `jour`, `id_affectation`) et `RetoursSeanceParticipation` existent. Aucune route. Le modèle dit qu'aucun lien avec l'étudiant n'est gardé sur le retour. |
| Priorité | P2 |
| Taille | S |

## Signaler une erreur de présence

| | |
|---|---|
| Rôle | L'étudiant signale qu'une absence ou un retard affiché n'est pas le sien. |
| Accès | Sur une ligne de l'écran Absences, déjà en place. Pas un second écran de liste. |
| Contenu | « Ce n'est pas juste », un motif court, envoyer. Réponse : transmis, sans promesse de correction. |
| Données | **Manque côté serveur.** `GET /api/presences/miennes` alimente déjà Absences. `GET /api/presences/signalements` est l'administration (soupçons de fraude), pas un signalement de l'étudiant. Aucune route pour contester un statut. |
| Priorité | P2 |
| Taille | S |

## Réglages des alertes, par type

| | |
|---|---|
| Rôle | L'étudiant choisirait quelles alertes le téléphone reçoit. |
| Accès | Compte, à la place de l'interrupteur unique, seulement si le serveur sait les types. |
| Contenu | Une ligne par type (report, annulation, salle, annonce), chacune un interrupteur. Le tout coupé coupe les notifications, comme aujourd'hui. |
| Données | **Manque côté serveur.** Aujourd'hui : un interrupteur, `POST /api/push-tokens` et `DELETE /api/push-tokens/:token`. Aucune préférence par type. |
| Priorité | P2 |
| Taille | S |

## Études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M10 | 14, § 2 | Appliquée | Pas de nouvel onglet : Carrière, Bibliothèque, séance, Absences. |
| M18 | 14, § 2 | Appliquée | Le trajet sert le supérieur à plusieurs campus. Les minutes viennent du serveur, aucun campus écrit en dur. |
| N3 | 14, § 5 | Appliquée | Ces écrans ne téléchargent pas un fichier. Si le dépôt de convention devient un fichier, le poids s'affiche avant. |
| R9 | 14, § 3 | Écartée ici | L'appel hors ligne existe déjà. Ces écrans lisent le réseau et le disent quand il manque. |

## EP-18

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Sans téléphone | Ces écrans sont l'application. Sans appareil, la convention et l'annuaire restent sur le site. | Le site a déjà ces services. |
| B. Réseau lent ou coupé | Listes courtes, pas de fichier. Hors connexion : la copie en cache si elle existe, sinon le message. Rien n'est envoyé sans réponse du serveur. | Test de l'état hors connexion de chaque écran. |
| C. Salle de classe | Rien à projeter. Le retour de séance, s'il est un jour ouvert, ne se fait pas à voix haute : il est anonyme. | Sans objet pour le trajet et l'annuaire. |

Aucun pays, aucune devise, aucun fuseau écrit en dur.

## Questions

1. Mon stage s'ouvre depuis Carrière, dans le Compte. Proposition : oui.
2. L'étudiant ne saisit ni les présences en entreprise ni les jalons. Proposition : l'écran les montre, il ne les écrit pas. Ouvrir l'écriture serait un changement de serveur, pour le chef.
3. Une idée déposée est publiée tout de suite. Il n'y a pas de demande à suivre. Proposition : le formulaire et le retrait suffisent.
4. Les idées proposées par l'IA restent hors de cet écran. Proposition : oui, plus tard.
5. Le trajet est une ligne sur la séance, pas un écran. Proposition : oui.
6. Les réservations de salles restent à l'administration. Proposition : ne pas les montrer à l'étudiant.
7. Le retour de séance et le signalement d'une présence attendent une route. Proposition : ne pas coder ces deux écrans avant l'accord du chef sur la route.
8. L'interrupteur unique des alertes reste. Proposition : pas d'écran par type tant que le serveur n'a pas de préférence.
