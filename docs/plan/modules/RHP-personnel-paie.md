# RHP · Personnel, vacataires et paie

**Objet** : le **personnel enseignant**, et d'abord les vacataires :
- le dossier de l'intervenant, son contrat et son statut ;
- l'autorisation de cumul et le plafond d'heures ;
- la chaîne « heure prévue, faite, visée, payée » ;
- l'état mensuel signé et l'export vers la paie.

L'inventaire montre que cette chaîne casse partout : vacataires payés de 6 à 12 mois en retard au Sénégal et en France, employés fictifs sur la paie, changements de compte bancaire frauduleux.

**Hors module** :
- le calcul de la paie elle-même : s'intégrer au logiciel de paie de l'école ;
- les disponibilités et la planification ([Planification](EDT-emploi-du-temps.md), avec MOT) ;
- les enseignants partagés entre plusieurs écoles (ADM-07).

**Tables possédées** : dossiers des intervenants, contrats, autorisations de cumul, états mensuels et leurs signatures (à concevoir). Le visa des séances (`VisaSeance`) est dans [SUI · Suivi](SUI-suivi.md) depuis le 4 déc. (il était dans EDT) ; RHP le lit.

**Origine** : inventaire du 11 novembre (besoin G), décision du 13 novembre.

## Ce qui existe

- **Visa des séances** par l'administration : `VisaSeance`, migration 0039 ; module [SUI](SUI-suivi.md) depuis le 4 déc.
- **« Mon service »** de l'enseignant : `serviceRoutes`.
- **Statut de l'enseignant** (`Enseignant.statut`) :
  - heures dues sur l'année pour un permanent ;
  - pour un vacataire payé à l'heure : aucune heure due, et l'entreprise d'origine s'il vient de l'industrie.
- **Disponibilités** des enseignants : `Disponibilite`.
- **Règle déjà posée** : un appel validé est un indice, pas une preuve. Le visa est exigé avant tout export pour la paie.
- **Absent** : relevé mensuel (plan RHP-01 **validé**, migration 0093, code après ouverture du chantier), contrat, autorisation de cumul, état signé.

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : avec Suivi.
- **Scolarité, administration** : service prévu et réalisé, vacations, état de paie à exporter.
- **Enseignant** : voir ses heures, valider son relevé.
- **Étudiant** : —
- **Parent** : —

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| RHP-01 | Relevé mensuel des heures des vacataires, à partir des séances visées ; export pour la paie | FIN-03, remarques § 8, F-21 | 3 | M | — | plan validé (migration 0093) |
| RHP-02 | Dossier de l'intervenant : contrat, statut, autorisation de cumul et plafond d'heures (public et privé, formation professionnelle), déclaration mensuelle à l'AREF | VSC-06 (plafond de cumul), F-22 | 4 | M | RHP-01 | à faire |
| RHP-03 | Chaîne « prévu, fait, visé, payé » : état mensuel signé, historique des sommes dues qu'on ne peut pas effacer, double validation de la création d'un intervenant et de tout changement de compte bancaire, export vers le logiciel de paie | — | 4 | L | RHP-01, RHP-02 | à faire |
| RHP-04 | Congés et absences du personnel : demande, validation, effet sur les séances (remplaçant proposé par MOT-09), solde par personne, export vers la paie ; pas de paie dans Planner (décision du 17 nov.) | — | 6 | M | RHP-01, MOT-09 | à faire |

## Critères de « terminé »

- **RHP-01** : le relevé d'un mois ne compte que les séances visées ; il est identique s'il est refait.
- **RHP-02** : une affectation qui dépasserait le plafond d'heures autorisé est signalée avant d'être validée.
- **RHP-03** :
  - un changement de compte bancaire n'est actif qu'après une seconde validation par une autre personne ;
  - une somme due n'est jamais effacée : elle est annulée par une écriture inverse ;
  - l'export est accepté par le logiciel de paie d'une école ou par son comptable.

## Références

- [Inventaire du 11 novembre, rapport](<../../etude-marche/reports/Outils scolaires et besoins par pays.md>) : besoin G.
- Anciennes places : FIN-03 dans [FIN](FIN-finance-ecole.md), plafond de cumul dans VSC-06 ([VSC](VSC-vie-scolaire.md)).
