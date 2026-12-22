# Suivi des révisions

Version courante : **1.2** (à relire par le coordinateur ; la 1.0 et la 1.1 ne sont pas publiées)

| Version | Date | Auteur | Changements |
|---|---|---|---|
| 1.0 | 19 déc. 2026 | session QUA-18 (Claude) | Première version : les quatorze parties et les annexes, avec les mesures existantes (serveur de référence, solveur, cas réel agrégé). E6b et l'essai de charge sont dits « à mesurer ». |
| 1.1 | 20 déc. 2026 | session QUA-18 (Claude) | Résultats d'E6b sur le serveur de référence (partie 9 : grille, conditions, sept critères, portée) ; contre-mesure sur les instances scellées et calculs simultanés ajoutés « à mesurer » ; risques R7, R8 et R14, recette du moteur, glossaire (PAR10) ; annexe D, routes de l'API par fichier, produite par `routes-api.mjs`. Non publiée : la 1.2 la remplace. |
| 1.2 | 20 déc. 2026 | session QUA-18 (Claude) | Partie 9 : section « Machine de mesure (banc) », décidée par le chef le 20 déc. à 22 h 54 (budget fixe de 60 s par calcul, durées estimées d'E6c et du cas réel CX-33 un calcul à la fois, un calcul par cœur réservé dès la prochaine campagne, machine dédiée visée sans carte graphique, campagne entière sur une même machine) ; provenance « décidé » ajoutée ; glossaire : E6c et CX-33. Après la relecture de l'agent de Cursor (21 déc.) : mesures de MOT-02 limitées à la version après #182, compte des migrations corrigé (96 fichiers numérotés), durées marquées « calculé ». Seule la 1.2 est publiée (réponse du chef du 20 déc. au soir). |

Chaque version publiée porte une marque git `doc-cdc-V<numéro>`, posée par le chef de projet, et son PDF est joint à la version publiée. Le PDF n'est pas dans le dépôt : il se produit par `generer.ps1` (voir le fichier [README.md](README.md)).
