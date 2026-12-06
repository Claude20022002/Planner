# VEN · Vente, registre des modules, abonnements

**Objet** : Planner se vend **par modules**. Le module couvre :
- le **registre des modules** : ce qu'une école a activé, les dépendances entre modules, le menu qui suit ;
- tout ce qui sert à vendre : abonnements, factures, contrats, essai, école pilote, prix, entretiens.

**La vente est mise de côté depuis le 5 novembre.** Seuls VEN-01, dont la plateforme a besoin, et VEN-02, les entretiens de terrain, avancent.

## Ce qui existe

- **Fonctionnalités par école** : `services/etablissement/fonctionnalites.js`, avec ClassQuiz par école (migration 0057).
- **Interrupteurs de l'installation** : `shared/fonctions.js` (devoirs, surveillances, annonces des enseignants, quiz dans l'application).
- **Étude du modèle économique** (gelée) : [README](../../archives/plans/modele-economique/README.md), [benchmark de 20 éditeurs marocains](../../archives/plans/modele-economique/benchmark.md), [28 questions juridiques, fiscales et Massar](../../archives/plans/modele-economique/verifications-et-consequences.md).
- **Prix** : **quatre prix différents ont circulé** (4,99 MAD par compte, 5,40 MAD HT, 9,99 MAD par élève, une grille de 149 à 899 DH par école). **Aucun n'est en vigueur**. Une seule grille sera fixée quand la vente reprendra.

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| VEN-01 | **Registre des modules** : chaque module déclare ses dépendances ; les liaisons s'activent seules ; le socle et les actions gratuites sont toujours inclus ; le menu et les routes suivent les modules actifs de l'école ; plan mis à jour le 4 déc. (ci-dessous) | F-02, MO-1 | 2 | L (à revoir à la conception) | PLA-01 | à faire : conception à écrire, d'après le plan ci-dessous |
| VEN-02 | **Cinq entretiens de terrain** avec des directeurs d'écoles privées, séparés de toute démonstration : écouter, sans rien montrer, avant de concevoir VSC-04 et FIN-01 | C-4, L-1 de la revue | 3 | S par entretien | Q-06 | à faire |
| VEN-03 | Abonnements et factures | MO-2, ME-15 | — | L | VEN-01 | gelé |
| VEN-04 | Essai gratuit avec filigrane, effacé après 60 jours | MO-3 | — | M | VEN-01 | gelé |
| VEN-05 | Contrats (sous-traitance, conditions générales) | ME-23 | — | M | juriste | gelé |
| VEN-06 | Installation d'une école pilote | ME-27 | — | L | EXP-02, PLA-05 | gelé |
| VEN-07 | Démonstration aux directeurs | D-1 à D-4 | — | M | — | gelé |
| VEN-08 | Offre d'IA payante (les plafonds techniques restent, dans QJE-07) | ME-24 | — | M | QJE-07 | gelé |
| VEN-09 | Vidéos par lien dans le Studio quiz | ME-26 | — | M | — | gelé |

## Plan de VEN-01 (mis à jour le 4 déc.)

D'après le [parcours et applications](../parcours-et-applications.md), validé par le chef le 4 déc. (§ 1 à § 6 et réponses 1 à 24). **Aucun prix** : la vente reste gelée. VEN-01 n'a pas encore de plan de conception dans `docs/conception/` ; ce plan en est la base.

**1. Toujours inclus.** Le socle : Établissement, Personnes, Annonces et notifications ; l'application mobile est un canal. L'emploi du temps **saisi à la main ou importé** est dans le socle (réponse 1). Les **actions gratuites** du § 4 restent actives quels que soient les modules : l'espace enseignant (supports, devoirs, quiz, quiz en direct, sondages, avis), l'appel, les reports, les disponibilités, les demandes de document, le signalement, les rendez-vous (réponse 11), les notes de sa classe (réponse 2). Une action liée à un module vendu prend sa forme simple sans lui (★ du § 5) : par exemple, sans Ressources, le signalement part en notification (réponse 6).

**2. Entrées du registre.**

| Entrée | Code | Utilisable seul ? | Dépend de |
|---|---|---|---|
| Planification | EDT (avec MOT) | oui ; module de base | — |
| Ressources | RES | oui ; inclus avec Planification | — |
| Suivi | SUI | oui | un emploi du temps, saisi ou importé (socle) ou calculé (Planification) |
| Vacataires et heures | RHP | non | Suivi |
| Évaluations | VSC | oui | — |
| Vie scolaire et familles | VSC | oui | — |
| Inscriptions | INS | oui | — |
| Frais et caisse | FIN | oui | — |
| Paiements en ligne | PAI | non | Frais et caisse |
| Documents vérifiables | DOC | oui | — |
| Pilotage | PIL | non | au moins un autre module vendu |
| Échanges avec l'État | ETA | non | Vie scolaire et familles ou Évaluations |
| Stages | STA | oui | — |
| Formation et financeurs | FOR | oui | — |
| Jeux pédagogiques (`jeux`) | JEU | oui (réponse 16) | — |
| Bibliothèque partagée | BIB | vendue (réponse 4) ; « seul » non dit | — |
| Option IA | IAG | option, au-delà d'un quota gratuit (réponse 5) | — |
| Quiz (`quiz`) | QUI | entrée **gratuite** (espace enseignant, réponse 16) | — |
| Restauration, Transport, Internat, Santé | SER, VSC-14 | **candidats, sans calendrier** (réponses 7 et 21) ; Santé après avis juridique | — |

Hors registre : la comptabilité générale et la paie complète (export vers l'outil de l'école, réponse 8) ; la présence biométrique (refusée, réponse 10) ; GRP, non classé jusqu'à sa reprise à l'étape 7 (réponse 23). Les SMS passent par des crédits payés à l'usage (réponse 9, COM-03) ; le stockage des supports suit un quota par établissement (réponse 4).

**3. Points que la conception de VEN-01 doit trancher** (propositions, à valider) :
1. « Inclus avec Planification » : allumer Planification allume Ressources ; Ressources peut s'allumer seule. Proposition : oui.
2. Dépendance « l'un parmi plusieurs » (Pilotage, Échanges avec l'État) : la règle « allumer un module allume celui dont il dépend » ne sait pas lequel choisir. Proposition : refuser l'activation en nommant les modules qui la permettent.
3. Planification éteinte : la saisie, l'import et la vue de l'emploi du temps restent (socle) ; le calcul, les versions et les ajustements s'éteignent. Les tables restent à EDT. Proposition : oui. Le calendrier de l'année (`Evenement`, route `calendrier`) reste allumé : il est dans le socle (**réponse 22 du chef, 4 déc. : oui**).
4. Vie scolaire et familles et Évaluations sont deux entrées d'un même fichier de module (VSC) : deux clés du registre, à nommer à la conception.
5. Forme simple des actions ★ : chaque action liée à un module vendu dit sa forme sans lui. Proposition : une table dans la conception, reprise du § 5.

**4. Écarts à corriger avec la conception de VEN-01, pas avant** (réponse 24 du chef, 4 déc.) :
- [QJE-17](../../conception/jeux/qje-17-separer-quiz-jeux.md), point 4 : « deux modules vendables, Quiz et Jeux pédagogiques ». Depuis la réponse 16, Quiz est une entrée **gratuite** ; seuls les jeux sont vendus. Les clés `quiz` et `jeux` restent.
- [UIX-09](../../conception/interface/uix-09-grille-applications.md), question 2 : les modules non achetés, grisés avec « Découvrir », se montrent d'après la liste du registre (§ 2) ; une entrée gratuite n'est jamais grisée.

## Critères de « terminé »

- **VEN-01** :
  - éteindre un module retire son menu et ses routes (404) ;
  - allumer un module dont un autre dépend allume aussi celui-ci ;
  - HESTIM ne voit rien changer ;
  - Quiz (`quiz`) et Jeux pédagogiques (`jeux`) sont deux entrées du registre, chacune allumée ou éteinte seule (QJE-17, décision du chef du 26 nov. ; n° 4 et n° 18 de l'étude 15) ; Quiz est gratuit, Jeux pédagogiques est vendu (réponse 16 du 4 déc.) ;
  - une école sans aucun module vendu garde le socle et toutes les actions gratuites du § 4, avec un emploi du temps saisi ou importé ;
  - une école qui ne prend que Planification calcule et publie, et ses enseignants et étudiants gardent toutes les actions gratuites ;
  - allumer Vacataires et heures allume Suivi, et Paiements en ligne allume Frais et caisse ; allumer Pilotage ou Échanges avec l'État sans l'un des modules dont il dépend suit la règle retenue par la conception (§ 3, point 2) ; un test le prouve pour chaque cas.
- **VEN-02** :
  - cinq comptes rendus d'entretien sont rangés dans `docs/etude-marche/entretiens/`, anonymisés ;
  - les conséquences pour VSC-04 et FIN-01 sont écrites dans leurs modules.
- **VEN-02** (21 nov.) : pour l'étape 3, les entretiens se mènent auprès d'écoles **du supérieur** (le supérieur d'abord). Deux questions de plus : l'argent mobile pour payer les frais, là où il sert (N6 : PAI-03 reste reporté) ; et une **tutelle comme client**, réseau d'écoles, diocèse ou ONG (N8 : GRP reste reporté).

## Décisions

- Le socle est inclus dans tout abonnement (4 novembre).
- Découpage en modules vendus, actions gratuites et modules candidats : [parcours et applications](../parcours-et-applications.md), validé le 4 déc.
- Les comptes actifs sont facturés à l'école ; l'IA est incluse (11 octobre). Ces deux points sont à revoir avec la vente.

## Références

- Archives : [offre et exploitation](../../archives/plans/planner-multi-etablissements/13-offre-et-exploitation.md), [rémunération](../../archives/plans/planner-multi-etablissements/08-remuneration.md), [rencontre avec le directeur](../../etude-marche/04-rencontre-directeur.md)
