# MOT-15, MOT-16, VIT-28 · Le solveur vendu seul — étude et plan d'ensemble

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) (Planification depuis le 4 déc.) et [VIT](../../plan/modules/VIT-site-vitrine.md) · **aucun chantier ouvert** pour ce travail : étude et plan seulement (chef, 5 déc.) |
| Branche | `doc/etude-planificateurs` (étude) ; les branches de code viendront avec chaque fonction |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 5 décembre 2026 |
| Identifiants | **proposés** : MOT-15 (API vendue), MOT-16 (benchmark public), VIT-28 (rubrique « Solveur » du site) ; à confirmer avec le découpage du module Planification |
| **Validé** | par Claude20022002 le 2026-12-05, avec les dix propositions du § 8 (« je valide le plan et tes propositions ») |

## 1. Décisions du chef (5 décembre 2026)

1. On garde **Timefold 1.35** en repli et on **finit le noyau** de MOT-14.
2. Le solveur se **vend aussi seul**, comme le font Timefold ou Hexaly, avec un **benchmark** qui montre ses performances face aux autres sur la planification scolaire, et **une page entière** pour l'acheter, l'utiliser et lire ses politiques.
3. Réponses aux questions (outil de questions) : vendu en **API hébergée** ; benchmark sur des **instances publiques** ; page **dans le site Planner** ; **étude et plan maintenant**, code et chiffres publiés après la note sur 10 de MOT-14 et l'intégration du noyau.

**Critère de « terminé » de l'ensemble** : un établissement ou un éditeur de logiciel peut, depuis le site, lire le benchmark et refaire la mesure, créer une clé d'essai, envoyer un problème à l'API, recevoir un emploi du temps avec les raisons de chaque séance non placée, puis acheter une offre en ayant lu des conditions relues par un humain compétent.

## 2. Ce que font les autres

Lu le 5 décembre 2026 (sources en fin de document ; détail dans [16-planificateurs-nos-prime-qb365.md](../../etude-marche/16-planificateurs-nos-prime-qb365.md)).

| | Timefold | Hexaly | nOS |
|---|---|---|---|
| Ce qui est vendu | des API de planification hébergées, et le moteur (libre ou Enterprise) | le moteur, sous licence | une application, pas de solveur seul |
| Benchmark | aucune méthode publiée : des chiffres d'impact (« 1,000,000+ schedules generated ») et un essai gratuit sur ses données | **une vingtaine de comparaisons publiées** contre Gurobi, OR-Tools, CPLEX ; limite d'une minute, paramètres par défaut, matériel décrit (AMD Ryzen 7 7700, 32 Go), « all experimental details, datasets, and scripts » fournis | un plafond « meilleur possible » et douze raisons de refus, sur une école fictive |
| Prix | public : gratuit (1 fil, 4 Go), Pro **329 € par mois**, Enterprise **à partir de 6 000 € par an** | sur devis ; gratuit pour l'enseignement et la recherche ; essai d'un mois | public, par élève et par an |
| Politiques visibles | conditions d'utilisation, confidentialité, centre de confiance, badges SOC 2 et ISO 27001 | confidentialité, sécurité (ISO 27001), cookies | confidentialité, conditions, sécurité franche (« pas de SOC 2, pas de double authentification ») |

À retenir : **la méthode d'Hexaly** (limite de temps, matériel, scripts publiés) est la seule qui rende une comparaison crédible ; **la grille publique de Timefold** (gratuit, Pro, sur devis) est la plus simple à lire ; **la franchise de nOS** sur ses limites inspire confiance.

## 3. Ce qui existe

- **Le moteur** : `solver/src/main/java/ma/hestim/solver/noyau/` (34 fichiers, sur `main`), intégré par étapes (E1 validée, E2 en cours) ; Timefold 1.35 reste par défaut jusqu'à la note sur 10, puis en repli (plan d'intégration validé le 4 déc.).
- **Une API déjà asynchrone**, faite pour le serveur de Planner : `POST /timetables`, `GET /timetables/{id}`, `DELETE /timetables/{id}`, `GET /health` (`rest/EmploiDuTempsController.java:64-150`) ; le problème reçu est décrit par `rest/ProblemeRecu.java`, et le contrat du banc de MOT-14 (v1.3) le précise.
- **Un seul jeton partagé** (`securite/JetonFiltre.java`) : suffisant entre deux services de Planner, **insuffisant pour des clients** (ni clé par client, ni quota, ni journal d'usage).
- **L'explication des refus** : `rest/AnalyseDesRegles.java` (sur `ScoreAnalysis` de Timefold) et l'évaluateur hors solveur de MOT-13 ; P-90 (raisons de refus fixes) est retenue.
- **Le banc de MOT-14** : 43 instances de développement, protocole, note sur 10 par contexte. Aucune instance publique (ITC, XHSTT) n'y est encore lue.

## 4. Le produit : MOT-15, l'API vendue

1. **Une instance à part**, jamais la même que celle qui sert les écoles de Planner : la charge d'un client de l'API ne doit pas ralentir une génération d'école (question 4).
2. **Format public et versionné** : le contrat du banc, publié en JSON avec un schéma, un exemple complet et un validateur ; numéro de version dans chaque requête.
3. **Clés d'API par client**, stockées sous forme d'empreinte, révocables ; **quotas** par offre (résolutions par mois, durée maximale, taille du problème) ; journal d'usage sans contenu.
4. **Aucune donnée personnelle attendue** : identifiants opaques pour les enseignants, groupes et salles, écrit dans les conditions ; les problèmes sont effacés après N jours (question 6).
5. **Réponse** : l'emploi du temps, le score, les séances non placées avec leur raison (P-90), et l'écart au meilleur possible quand il est calculable (P-91).
6. Ce qui n'est **pas** dans MOT-15 : le paiement en ligne (question 7), une bibliothèque installable (écartée le 5 déc.).

## 5. Le benchmark : MOT-16

**Jeux** (à confirmer : contenu, licence et droit de redistribuer chaque jeu, avant toute copie) :

| Jeu | Ce qu'il représente | Pourquoi |
|---|---|---|
| ITC 2019 | emplois du temps d'universités réelles, anonymisés, avec validateur en ligne et meilleures solutions connues | le supérieur, notre premier marché |
| XHSTT (format de l'ITC 2011) | lycées et collèges de plusieurs pays | le secondaire |
| ITC 2007, piste 3 (par cursus) | université, plus ancien, très cité | comparaison avec la littérature |
| profils anonymes de MOT-14 | cas marocains et africains reconstruits, sans donnée réelle | ce que nos clients vivent |

**Adversaires** : la meilleure solution connue publiée pour chaque instance ; Timefold 1.35 (notre repli, même modèle) ; OR-Tools CP-SAT (essai accordé hors produit). Les logiciels du commerce (aSc, Prime…) ne sont pas mesurés dans le benchmark public.

**Protocole, sur le modèle d'Hexaly** :
- limites de temps annoncées **avant** de mesurer (par exemple 1, 5 et 30 minutes) ; matériel, système, versions et paramètres publiés ;
- plusieurs graines par instance, médiane et dispersion, pas seulement le meilleur passage ;
- indicateurs : planning faisable ou non (validé par le validateur officiel quand il existe), pénalité, écart à la meilleure solution connue, temps pour obtenir un premier planning faisable ;
- scripts, fichiers de résultats et solutions téléchargeables : chacun peut refaire la mesure ;
- **tous les résultats sont publiés, y compris ceux où nous perdons** ; aucune phrase du type « le plus rapide » sans le chiffre et la limite de temps à côté.

**Risque à connaître** : le noyau a été écrit pour le modèle de Planner. ITC 2019 ajoute la répartition des étudiants et des contraintes que Planner ne connaît pas encore ; il faudra un convertisseur, et les premiers résultats peuvent être loin des meilleurs connus (obtenus par des méthodes exactes sans limite de temps). C'est la raison de la question 2.

## 6. La page : VIT-28, rubrique « Solveur » du site

**Ordre des sections** (inspiré de Timefold et d'Hexaly) :
1. En-tête : ce que le solveur résout, en une phrase ; « Essayer gratuitement » et « Lire le benchmark ».
2. Ce qu'il sait faire : supérieur (CM, TD, TP, groupes emboîtés, cours mutualisés, plusieurs campus), secondaire, raisons de refus.
3. **Benchmark** : tableau de synthèse par jeu et par limite de temps, lien vers le protocole complet et les fichiers.
4. Comment ça marche : schéma requête et réponse, exemple JSON, temps de calcul typiques.
5. Documentation de l'API : référence, schéma, validateur, codes d'erreur, limites.
6. **Prix** : offres et quotas (question 8).
7. Ce que le solveur ne fait pas (P-92).
8. Sécurité : page franche, ce que nous avons et n'avons pas (P-92).
9. Questions fréquentes, puis appel à l'action.

**Politiques à rédiger**, chacune relue par une personne compétente en droit avant publication (question 9) :
- conditions générales de vente et d'utilisation de l'API ; licence d'usage du service ;
- politique d'utilisation acceptable (pas de données personnelles, pas de revente non autorisée, pas de surcharge volontaire) ;
- engagement de service : disponibilité visée **mesurée** (pas de « 99,99 % » sans mesure), délais du support, maintenance annoncée ;
- confidentialité et accord de sous-traitance (loi 09-08 et CNDP ; RGPD pour les clients européens) : quelles données, où, combien de temps ;
- remboursement, résiliation, réversibilité (récupérer ses résultats) ;
- règles de publication du benchmark (comment nous mesurons, comment contester un résultat).

**Style** (P-94, d'après les captures du 5 déc.) : fond blanc, titres très grands et gras finis par un point, un seul bleu pour les actions, captures réelles de l'application dans un cadre d'ordinateur portable plutôt que des illustrations, une phrase qui se colore au défilement, des sections à deux colonnes (titre à gauche, contenu à droite), questions fréquentes repliables, un grand pied de page. Pour Planner : la même construction avec la charte v3 (bleu nuit), **sans reprendre aucune image ni aucun texte de nOS**. Les captures sont **hors du dépôt** (`..\travaux-planner\captures\usenos-2026-12-05\` : 14 pages sur ordinateur, 3 sur téléphone, 2 vidéos du défilement), car leurs images appartiennent à nOS.

## 7. Ordre et dépendances

| Étape | Contenu | Attend |
|---|---|---|
| 1 | MOT-16 a : convertisseurs ITC 2019 et XHSTT vers le contrat du banc, validateur officiel branché ; mesures internes | intégration du noyau (E2 et suite) |
| 2 | MOT-16 b : protocole figé, mesures sur le serveur du banc, publication des fichiers | note sur 10 de MOT-14 ; réponse à la question 2 |
| 3 | MOT-15 : clés, quotas, instance séparée, documentation, effacement | questions 3 à 7 ; migration éventuelle ; serveur |
| 4 | VIT-28 : la rubrique, les politiques relues, le benchmark publié | étapes 2 et 3 ; questions 8 et 9 |

Aucun chantier n'est ouvert par ce plan : MOT-15 et VIT-28 entreront dans un chantier quand le chef le décidera (quatre sont ouverts, pour trois au plus).

## 8. Questions au chef

**Réponse du chef (5 déc.)** : les dix propositions sont validées telles qu'écrites ci-dessous. Le fichier `LICENSE` de la question 10 est ajouté à la racine du dépôt.

| N° | Question | Proposition |
|---|---|---|
| 1 | Nom commercial du solveur ? | « Planner Solveur » tant qu'aucun nom n'est choisi ; un nom à part seulement si des éditeurs le demandent |
| 2 | Publier le benchmark même si nous sommes loin des meilleures solutions connues sur ITC 2019 ? | oui, avec la limite de temps à côté ; mettre en avant les profils de nos clients et le temps pour un premier planning faisable |
| 3 | Qui sont les premiers clients visés ? | les éditeurs de logiciels scolaires d'Afrique francophone (ceux de l'étude 01 n'ont pas de vrai générateur), puis les établissements qui ont déjà un logiciel de gestion |
| 4 | Où tourne l'instance de l'API ? | une machine à part de celle des écoles, à décider avec EXP ; pas sur le serveur partagé avec n8n |
| 5 | Accepte-t-on les problèmes contenant des noms de personnes ? | non : identifiants opaques obligatoires, écrit dans les conditions ; rejet automatique impossible à garantir, donc engagement contractuel |
| 6 | Durée de conservation des problèmes et des résultats ? | 30 jours, puis effacement ; le client peut effacer plus tôt (`DELETE` existe déjà) |
| 7 | Paiement en ligne ou sur facture ? | sur facture au début (virement), paiement en ligne avec le module PAI ensuite |
| 8 | Grille de prix ? | trois offres comme Timefold : essai gratuit limité, offre mensuelle, offre sur devis ; **montants après VEN-02** (décision du 13 nov.) ; gratuit pour l'enseignement et la recherche |
| 9 | Qui relit les conditions et la politique de confidentialité ? | un juriste ou un avocat avant toute publication ; Claude rédige seulement des brouillons marqués comme tels |
| 10 | Le dépôt public reste-t-il sans licence ? | ajouter un fichier `LICENSE` « tous droits réservés » qui dit clairement que le code est lisible mais non réutilisable ; décision du chef (légal) |

## Sources (lues le 5 décembre 2026)

[Timefold, tarifs](https://timefold.ai/pricing) · [Timefold, API](https://timefold.ai/benchmarks) · [Hexaly, benchmarks](https://www.hexaly.com/benchmarks) · [Hexaly, tarifs](https://www.hexaly.com/pricing) · [nOS](https://www.usenos.org/) et ses pages listées dans l'étude 16 · [ITC 2019](https://www.itc2019.org/) (page d'accueil seule lue : instances, validateur et conditions d'usage restent à lire)
