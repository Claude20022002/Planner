# RES · Ressources

**Module vendu, utilisable seul ; inclus avec Planification** (décisions du chef du 4 déc. ; [parcours et applications](../parcours-et-applications.md), § 1, point 3, et § 5). Les fonctions venues d'autres modules gardent leur numéro ; les nouvelles prennent `RES-`.

**Objet** : les lieux et le matériel de l'établissement :
- sites, campus, salles, capacité et marge ;
- équipements des salles, matériel réservable (ordinateurs, projecteur mobile) ;
- réservations ;
- tickets et maintenance ;
- plus tard, les stocks et les achats (ancien module [STK](STK-stocks-achats.md)).

**Sans ce module** (actions gratuites, § 4 du document) : l'administration tient une liste simple des salles ; un signalement de problème part en notification à l'administration (réponse 6 du chef).

**Hors module** :
- le calcul de l'emploi du temps, qui lit salles, campus et trajets : [Planification](EDT-emploi-du-temps.md) et [MOT](MOT-moteur.md) ;
- les enseignants (Personnes, [ADM](ADM-administration.md)) et leurs disponibilités (Planification) ;
- la comptabilité générale : export vers l'outil de l'école (réponse 8) ;
- la Bibliothèque des documents de cours ([BIB](BIB-bibliotheque.md)).

**Tables possédées** :
- venues d'EDT le 4 déc. : `Salle`, `Campus`, `TrajetCampus`, `Reservation`, `ReservationParticipant` (ce dernier n'était déclaré par aucun module) ;
- à concevoir : équipements et matériel (EDT-07), tickets (RES-01), articles, mouvements de stock et bons de commande (STK-01).

## Ce qui existe

- **Serveur** : routes `salle`, `campus`, `reservation` ; service `services/planning/reservations.js` (le fichier n'est pas déplacé).
- **Décisions en vigueur** :
  - Planner ne connaît pas les bâtiments (4 novembre) ;
  - les bâtiments d'un même site forment un seul campus ; des campus éloignés se gèrent comme des établissements séparés, reliés par le registre d'occupation (R8) ; la règle des trajets reste pour les campus proches (chef, 4 déc., 11 h) ;
  - `capacite_max` d'une salle vaut aussi pour les réservations et les examens (étape 5 de la marge, MOT-14, chef, 4 déc.).
- **Absent** : équipements, matériel réservable, tickets, stocks.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui ; inclus avec Planification.
- **Scolarité, administration** : sites, salles, capacité et marge, équipements, matériel ; réservations ; tickets et maintenance ; plus tard les stocks.
- **Enseignant** : réserver une salle ou du matériel ; ★ signaler un problème, suivre son ticket.
- **Étudiant** : ★ signaler un problème ; réserver une salle de travail (question 13).
- **Parent** : —

## Fonctions

| ID | Fonction | Origine | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| EDT-07 | Équipements et matériel : équipements de chaque salle, matériel réservable (ordinateurs, projecteur mobile) ; le besoin d'une séance passe au moteur par MOT-11 | EDT, 4 déc. | libre | M | — | à faire |
| STK-01 | Inventaire (manuels, uniformes, matériel prêté), bons de commande validés par une seconde personne, lien entre la vente et le reçu de FIN-01 | STK, 4 déc. | 7 | M | FIN-01 | reporté (étape 7, feuille de route du 21 nov.) |
| RES-01 | Tickets et maintenance : un signalement (salle, matériel) devient un ticket suivi par la logistique, que l'auteur suit ; sans RES, le signalement part en notification (réponse 6) | nouvelle (§ 5, 4 déc.) | — | M + S + S + S | — | plan court écrit le 12 déc. ([res-01-tickets.md](../../conception/ressources/res-01-tickets.md)), **à viser par le chef** ; aucun code |
| RES-02 | Salles de travail : un étudiant réserve une salle libre, si l'école l'active (réponse 13) | nouvelle (§ 5, 4 déc.) | — | — | — | à concevoir |

**Fonctions liées, restées dans leur module** (réponse 19 du chef, 4 déc.) :
- [COM-04](COM-communication.md), guichet des demandes : une « panne de salle » y est une demande ; avec RES, elle devient un ticket (RES-01) ;
- [MOT-11](MOT-moteur.md), règles nouvelles du moteur : la famille « ressources » (F-7) lit le matériel d'EDT-07.

## Critères de « terminé »

- **EDT-07** : un même projecteur ne peut pas être réservé deux fois sur le même créneau, et le refus nomme la réservation qui le bloque.
- **STK-01** : un mouvement de stock n'est jamais modifié, il s'annule par un mouvement inverse ; une sortie sans bon ni vente est signalée.
- **RES-01, RES-02** : à écrire avec leur plan de conception.

## Stocks (plus tard)

Repris de STK (inventaire du 11 novembre, besoin Q ; décision du 13 novembre) : l'inventaire des manuels, des uniformes et du matériel prêté ; les bons de commande, avec validation ; le lien entre une vente et son reçu. L'inventaire voit dans les stocks un point d'entrée de la fraude.

## Références

- [Parcours et applications](../parcours-et-applications.md), § 1, § 5 et § 6 (tickets, maintenance, stocks chez OpenEduCat, Go4School et Odoo).
- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoin Q.
