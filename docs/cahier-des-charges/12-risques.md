# Risques

Cette partie recense dix-huit risques du projet. Probabilité et impact sont notés faible, moyenne ou forte par jugement de l'équipe (aucune mesure ne les fonde) ; chaque ligne dit la parade et la partie qui la détaille.

## Les risques

| N° | Risque | Probabilité | Impact | Parade | Partie |
|-----|-----------------------|-------------|----------|---------------------------------------|----------|
| R1 | Données de mineurs mises en ligne avant le cadre légal (contrat de sous-traitance, dossier de l'autorité, test d'intrusion) | moyenne | forte | condition écrite : aucune donnée réelle avant ces trois pièces ; démonstration en données fictives | 4, 7 |
| R2 | Fuite entre écoles sur une installation partagée (seize canaux relevés par l'audit) | moyenne | forte | une base par école ; fermeture des canaux à l'étape 2 ; test d'isolation de chaque route dans la CI (PLA-04) | 7, 8 |
| R3 | Droits non branchés : la matrice d'ADM-01 n'est pas encore appliquée sur toutes les routes | forte aujourd'hui | forte | lots d'ADM-01 ; avenant des 175 routes absentes visé le 21 déc. ; contrôles d'avant gardés en attendant ; EXP-08 confirme | 5, 7 |
| R4 | Mémoire sans échange sur le serveur de référence : un pic tue un conteneur | moyenne | moyenne | limites par conteneur ; mesure de la consommation réelle ; ajout de mémoire si besoin | 9 |
| R5 | Serveur partagé avec des services voisins : un changement chez eux invalide une mesure ou charge la machine | moyenne | moyenne | mesures faites à voisins stables ; machine dédiée avant une école réelle (à décider) | 9, 10 |
| R6 | Point unique de défaillance : une machine, un relais d'entrée | moyenne | forte | sauvegarde nocturne chiffrée hors du serveur, essai mensuel de restauration ; reprise sur une autre machine à écrire | 10 |
| R7 | Solveur à grande échelle : 20 000 étudiants non résolus en 600 s | forte pour cette taille | moyenne | cible MOT-10 ; deux moteurs ; E6b (19 déc., verdict le 20) et E6c (21 déc.) : le noyau résout tous les cas synthétiques en 60 s, et il est en production depuis le 21 déc. ; cette taille n'est pas mesurée ; pistes P1, P2 et P3 non retenues, M0 mesurée (24 déc.) | 9 |
| R8 | Mesures faites sur un poste, pas sur le serveur de référence | moyenne depuis E6b | moyenne | E6b faite sur le serveur de référence (19 déc.), un calcul à la fois ; restent la charge de plusieurs utilisateurs et la consommation réelle des conteneurs ; chaque tableau dit sa machine | 9 |
| R9 | Dépendance au fournisseur d'IA et envoi de données | faible | moyenne | l'IA ne reçoit aucun nom ni identifiant ; interrupteur par école ; clé vide = rien ne part | 7 |
| R10 | Qualité de l'écriture par plusieurs agents : conflits, régressions, fichiers hors périmètre | moyenne | moyenne | un seul propriétaire par fichier, plan visé avant le code, relecture du coordinateur, CI verte | 11 |
| R11 | Adresse du serveur ou donnée réelle publiée par erreur dans un dépôt public | moyenne | moyenne | contrôle des secrets au commit ; règle de neutralité ; revue de chaque PR ; contrôle de ce cahier avant chaque génération | 4, 10 |
| R12 | Dérive du plan : trop de fonctions ouvertes, étapes sans dates | moyenne | moyenne | au plus trois chantiers ouverts ; suivi unique tenu par le coordinateur | 11 |
| R13 | Document périmé (ce cahier) | forte | faible | règle de mise à jour par partie ; tableau des révisions ; chiffres avec provenance | Révisions |
| R14 | Absence de niveau de service : aucun engagement chiffré possible | forte | moyenne | décision du chef sur un niveau de service après l'essai de charge (E6b est faite) | 7, 9 |
| R15 | Faille trouvée par l'audit de sécurité (QUA-19) et pas encore corrigée en production | moyenne | forte | délais de correction selon la gravité (72 h, 7 jours, 30 jours) ; correctifs en PR publique au titre neutre ; avis privé de GitHub tant que la faille est ouverte ; le détail d'une faille ouverte ne figure pas dans ce cahier | 7 |
| R16 | Dépendance indirecte vulnérable : la version corrigée sort de la plage que demande le paquet parent | forte | moyenne | audits des dépendances dans la CI ; `overrides` par lots, chacun relu par l'équipe de sécurité ; une alerte écartée l'est avec sa raison écrite (24 déc.) ; trois lots fusionnés le 24 déc. (#667) | 7 |
| R17 | Test lié à l'heure : un test passe ou échoue selon l'heure de la CI | moyenne | faible | l'heure est figée dans le test (correctif de MOB-16 1b, 24 déc.) ; un test de régression pour chaque cas rencontré | 13 |
| R18 | Poste de développement partagé par plusieurs agents : disque, ports et cache de tests communs | forte | moyenne | un verrou pour les tests lourds, une base jetable et un cache par agent ; ménage des dossiers jetables. Le 24 déc., le disque plein a empêché de lancer l'émulateur Android | 11 |

Table: Les risques, leur cote et leur parade.

## Conclusion

Cinq risques sont jugés à impact fort : des données de mineurs mises en ligne avant le cadre légal, une fuite entre écoles, des droits pas encore branchés sur toutes les routes, une faille d'audit non corrigée, et la machine unique, dont la reprise sur une autre machine reste à écrire. Leurs parades sont dans les parties 4, 5, 7, 8 et 10. La partie 13 dit comment chaque livraison est reçue.
