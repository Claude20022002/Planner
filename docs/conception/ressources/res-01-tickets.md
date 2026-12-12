# RES-01 · Tickets et maintenance — conception courte

| | |
|---|---|
| Module | [RES](../../plan/modules/RES-ressources.md) · chantier **non ouvert** |
| Branche | aucune : plan seul, demandé par le chef le 12 déc. 2026 |
| Rédigé par | le coordinateur, le 2026-12-12 |
| **Validé** | en attente du chef. **Aucun code** : RES-01 attend l'ouverture de son chantier |

## 1. Objet

Une personne de l'école signale un problème matériel (projecteur, prise, ordinateur, climatisation, porte, réseau). Le service informatique ou logistique le reçoit, le traite, et la personne suit son état sans relancer.

**Terminé** quand : un enseignant signale une panne depuis sa séance en moins de 30 secondes ; le service la voit dans sa file ; la personne est prévenue de la prise en charge et de la résolution ; un étudiant ne voit que ses propres tickets (404 sur les autres).

## 2. Ce qui existe

Rien pour les tickets. Réutilisés : `Salle`, `Campus`, les notifications, le dépôt de fichiers et son contrôle, les rôles et portées d'ADM-01. Voisins : COM-04 (guichet des demandes), EDT-07 (équipements), les imprévus de la planification.

**Pas de doublon avec COM-04** : un seul geste « Signaler un problème ». COM-04 garde les demandes administratives ; une panne devient un ticket ici. Sans le module RES, le signalement part en simple notification (réponse 6 du chef, 4 déc.).

## 3. Le parcours

```mermaid
stateDiagram-v2
    [*] --> Nouveau: signalé
    Nouveau --> Pris: un agent le prend
    Pris --> En_attente: pièce ou prestataire
    En_attente --> Pris
    Pris --> Resolu: solution écrite
    Resolu --> Pris: rouvert par l'auteur, sous 7 jours
    Resolu --> [*]: clos après 7 jours
    Nouveau --> [*]: doublon ou refus, avec la raison
```

| Rôle | Ce qu'il voit, et rien de plus |
|---|---|
| Enseignant, personnel | « Signaler un problème » depuis une séance ou une salle (lieu déjà rempli) ; ses tickets |
| Étudiant | la même chose, si l'école l'active |
| Service informatique ou logistique | sa file : à prendre, en cours, en attente ; filtres par lieu et par urgence |
| Scolarité | les tickets qui rendent une salle inutilisable, avec le lien vers les séances touchées |
| Direction | délais de prise en charge et de résolution, pannes qui reviennent |

Un signalement : catégorie, lieu, une phrase, une photo facultative, « le cours peut-il continuer ? ». Cette dernière réponse fixe l'urgence : pas de liste de priorités à deviner.

**Le lien avec la planification** fait la différence avec un outil de tickets ordinaire : une salle marquée inutilisable montre les séances touchées et propose d'autres salles libres. Le planificateur décide, rien ne bouge seul.

**L'assistance de l'IA** vient ensuite, et seulement pour proposer : catégorie d'après la phrase, tickets semblables déjà ouverts, solution qui a marché la dernière fois. Un nom de personne n'est jamais envoyé.

## 4. Données et sécurité

- Deux tables : `Tickets` et `EvenementsTicket` (qui, quand, quel changement ; jamais modifié). **Migration : au chef**, avec son numéro, à l'ouverture du chantier.
- Droits nommés `tickets.traiter` et `tickets.configurer` ; signaler est ouvert aux comptes actifs, avec une limite de débit.
- Photo : même contrôle que les autres dépôts (type réel, taille, position GPS retirée). Durée de garde à inscrire au registre des traitements.

## 5. Découpage

| Lot | Contenu | Taille |
|---|---|---|
| a | signaler, file du service, états, notifications | M |
| b | salle inutilisable, séances touchées, salles proposées | S |
| c | délais, pannes qui reviennent, export | S |
| d | assistance de l'IA, après IAG-02 | S |

Les équipements numérotés (EDT-07) et les stocks (STK-01) viennent après : le lot a n'en a pas besoin.

## 6. Questions au chef

| N° | Question | Proposition |
|---|---|---|
| 1 | Qui traite : un nouveau rôle « service technique », ou le droit donné à un compte du personnel ? | **validé (chef, 12 déc.)** : un nouveau rôle, « service technique » ; ces personnes ne voient pas les données des étudiants. Il s'ajoutera aux douze rôles d'ADM-01, par migration, à l'ouverture du chantier |
| 2 | Les étudiants signalent-ils ? | oui, si l'école l'active ; éteint au départ |
| 3 | Quand ? | après le mobile et la planification ; le lot a seul suffit pour un essai |
