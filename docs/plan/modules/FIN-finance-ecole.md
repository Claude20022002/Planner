# FIN · Finance de l'école

**Objet** : l'argent **de l'école** :
- frais de scolarité et échéanciers ;
- caisse et reçus ;
- relances et impayés ;
- export comptable.

C'est ce qu'une école privée demande le plus après les notes. L'argent **de Planner** (abonnements, factures), lui, est dans VEN.

**Hors module** (décision du 13 novembre) :
- le relevé des heures des vacataires et la paie : [RHP](RHP-personnel-paie.md) (FIN-03 y est devenue RHP-01) ;
- l'encaissement en ligne et le rapprochement des paiements : [PAI](PAI-paiements.md) ;
- cantine, transport, internat : [SER](SER-services-annexes.md).

**Tables possédées** : les tables de frais, d'échéances, de paiements et de reçus, à concevoir dans VSC-01.

## Ce qui existe

- **Rien pour les frais** (plan FIN-01 **validé** ; pour le pilote du supérieur, le code **n'attend plus VEN-02** (chef, 24 déc.) et vient avec le bloc F, à la fermeture du bloc D ; migrations à réserver auprès du coordinateur à l'ouverture du bloc).
- Ce qui existe pour les heures (visa des séances, « Mon service ») est décrit dans [RHP](RHP-personnel-paie.md).

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui.
- **Scolarité, administration** : frais, échéanciers, caisse, reçus, relances, export comptable.
- **Enseignant** : —
- **Étudiant** : voir son solde et ses reçus.
- **Parent** : voir le solde et les reçus.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| FIN-01 | Frais, échéanciers, caisse, reçus bilingues numérotés sans trou ; paiement par élève ou par famille ; colonne `devise` dès le départ | F-14 | 3 | XL | VSC-02 pour le seul lot 5 (VEN-02 levée pour le pilote, chef, 24 déc.) | plan validé ; code dans le bloc F |
| FIN-02 | Relances, impayés, export comptable (EP-5) | F-14 | 3 | L | FIN-01 | à faire |
| FIN-04 | Bourses, remises et remboursements : remise de fratrie, bourse totale ou partielle, avoirs et remboursements tracés, double validation | — | 3 | M | FIN-01 | à faire |
| FIN-05 | Échange comptable relu : export importable par Odoo et par deux logiciels comptables courants au Maroc (à choisir), rejouable sans doublon ; pas de comptabilité générale dans Planner (décision du 17 nov.) | — | 6 | M | FIN-02 | à faire |

FIN-03 est devenue **RHP-01** le 13 novembre ([RHP](RHP-personnel-paie.md)) ; son numéro ne resservira pas.

## Critères de « terminé »

- **FIN-01** :
  - un paiement ou un reçu n'est **jamais modifié** : on annule par une écriture inverse ;
  - les reçus sont numérotés sans trou ;
  - la règle est confirmée par un expert-comptable ;
  - une fratrie paie en un seul reçu.
- **FIN-02** : l'export est accepté par le logiciel comptable d'une école, ou par l'expert-comptable.
- **FIN-05** : le même export importé deux fois ne crée aucune écriture en double.

## Exigences produit

EP-5.

## Références

- [Conception C-5, partie « Finance »](../../conception/vie-scolaire/conception-c5-modele-donnees-scolaire.md)
- Archives : [plan par fonctionnalités, F-14](../../archives/plans/plan-produit/03-plan-par-fonctionnalites.md), [remarques par profil, § 8](../../archives/plans/remarques-par-profil.md)
