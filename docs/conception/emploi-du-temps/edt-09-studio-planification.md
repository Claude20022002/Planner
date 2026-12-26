# EDT-09 · Le studio de planification — conception

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · conception seule, hors chantier (mission de RLufwa, 5 déc. 2026, élargie le 7 déc.) |
| Branche | `etude/edt-09-studio-planification` |
| Rédigé par | la session Claude Code de RLufwa, le 2026-12-05 ; **repris le 2026-12-07** sur la [vision d'ensemble](studio-planification.md) |
| Taille | L (huit étapes, aucune au-dessus de M) |
| **Validé** | **visé par le chef le 21 déc. 2026, vers 19 h 30** (outil de questions, « tels quels »), avec son [avenant d'après nOS](edt-09-avenant-nos.md) (visé le 21 déc. à 10 h 17) et la [vision](studio-planification.md). Ordre des étapes : § 9 de l'avenant. **État au 23 déc.** : étape 1 fusionnée (#589), sa suite D1 en PR (#599) ; étape 2 (E2) codée sur `feat/edt-09-e2-lecture`, PR après la fusion de D1 ([plan de travail](edt-09-e2-plan-travail.md)) |

Ce plan reprend le brouillon du 5 décembre. Il corrige trois points arrêtés depuis : **le verdict se calcule dans le navigateur**, avec **un seul évaluateur** partagé avec le serveur ; **les droits sont ceux d'ADM-01** (rôle 9, au lieu de `requireAdmin`) ; **les raisons de refus sont celles d'EDT-03** (pas de table `raisons.js`). Il ajoute la liste « À placer » et la séance verrouillée (RI-57, RI-58), sépare **appliquer** de **publier**, et applique la **règle du chef du 7 déc.** : sur un mois publié, l'enseignant voit le publié et l'appel le suit ; sur un mois jamais publié, rien ne change (§ 4, « Ce que voient l'enseignant et l'appel »).

**Corrigé le 9 déc.** d'après la relecture du coordinateur et deux décisions du chef du 7 déc. : **A** : **hors du studio, rien ne change** (sur un mois publié, une séance annulée, déplacée ou remplacée depuis les écrans actuels reste publiée et notifiée aussitôt) ; **B** : une séance **créée** depuis l'écran actuel sur un mois publié est **publiée aussitôt**, enseignant et étudiants prévenus. Le plan ne dit plus que les modifications « suivent la même règle à l'étape 9 » ; **l'étape 9 passe avant l'étape 3** ; les deux gestes de « Retirer de la grille » et de « Placer » sont revus (question 28) ; la séance qui change de mois est réglée (question 29).

**Repris le 12 déc.** (mission « planification assistée », lot 2) : l'**écran du studio** est refait dans le § 4 (zones, geste pas à pas, équivalent clavier de chaque geste, états), d'après l'étude 20 (#447, analyse écrite seulement) ; le **réarrangement local** (E7) devient celui d'IAG-02 : il entre dans le lot **comme un groupe** que la personne garde, ajuste ou annule (champs `groupe` et `revue` de la carte, liste de ce qu'il ne touche jamais seul) ; les décisions A et B du 7 déc. et l'ordre des étapes 1, 2, 9, 3 **ne changent pas**. Questions 31 à 38 ajoutées. Le § 9 finit par le plus petit premier pas codable.

Sources de cadrage : la [vision d'ensemble](studio-planification.md) ; [`regles-interface.md`](../../plan/regles-interface.md) (RI-01 à RI-59) ; **EDT-03** (plan d'explication des conflits, `docs/conception/emploi-du-temps/edt-03-explication-conflits.md`, **sur la branche `feat/edt-03-explication-conflits`, pas encore sur `main`** : le plan l'attend avant tout code) ; [ADM-01](../administration/adm-01-roles-habilitations.md) (avenant des douze rôles) ; `docs/plan/decisions.md` (5 déc., « Studio de planification, entrées du plan d'EDT-09 » ; 6 déc., ligne EDT-09 du coordinateur).

## 1. Objet et critère de « terminé »

**Demande du chef (5 déc.)** : déplacer une séance sur un calendrier visuel de la semaine, à la souris ou au doigt ; voir tout de suite si elle tient ; sinon lire la raison ; demander au moteur de réarranger seulement autour du déplacement. Le supérieur d'abord : CM, TD, TP, groupes emboîtés, plusieurs campus.

**Terminé quand** (chaque point a son test, § 8) :

1. on déplace une séance **sans glisser** (clavier, clic puis clic, « Déplacer vers… ») et au glisser ; le résultat est le même lot (RI-50) ;
2. pendant le geste, chaque créneau montre **possible, possible avec une préférence non tenue, ou impossible**, avec icône et texte, en **moins de 400 ms au 95e centile** sur le profil lent d'EP-18 (RI-51) ;
3. chaque créneau impossible donne sa raison, sa ressource et une solution, prises dans le catalogue d'EDT-03 (RI-52) ;
4. les changements vont dans un **lot** annulable et rétablissable pas à pas ; **rien n'est écrit tant qu'on n'a pas appliqué** ; **appliquer ne publie ni ne notifie** (RI-53, RI-54, RI-55) ;
5. « À placer (n) » reste visible tant que n > 0 ; une séance verrouillée refuse un geste avec sa raison (RI-57, RI-58) ;
6. un réarrangement local montre les séances qui bougeraient, avant et après, et attend « Appliquer » (RI-54) ;
7. le studio dit combien de séances le lot change **par rapport au planning publié** ;
8. **sur un mois publié**, l'enseignant et son appel lisent la **version publiée**, et la publication le **prévient une seule fois** avec la liste de ses changements ; **sur un mois jamais publié**, il lit le travail comme aujourd'hui ; une séance déplacée dans un autre mois se lit sur sa ligne publiée tant qu'elle en a une (question 29) ; chaque lecture de séance par un enseignant a son test ;
9. **hors du studio, rien ne change** (décision A) : depuis les écrans actuels, annuler, déplacer ou remplacer une séance d'un mois publié la publie et prévient aussitôt ; **créer** une séance sur un mois publié la publie aussitôt et prévient l'enseignant et les étudiants (décision B) ;
10. les temps sont mesurés par un banc rejouable et écrits dans la PR de chaque étape.

## 2. Ce qui existe

Lu dans le code de `main` le 7 décembre 2026 (chemins relatifs à la racine du dépôt).

### Interface

| Fait | Preuve |
|---|---|
| La grille est FullCalendar, plugin `timegrid` seul, semaine fixe, 8 h 30 à 18 h 30 en dur, **lecture seule** : pas de `editable`, `eventDrop` ni `selectable` ; un clic ouvre la fiche | `frontend/src/components/emploi-du-temps/EnhancedTimetable.jsx:205-206`, `:214-215`, `:223` |
| `@fullcalendar/interaction` est dans les dépendances et **jamais importé** : aucune dépendance nouvelle | `frontend/package.json:23-27` |
| « Déplacer » existe **par une boîte de dialogue** (assistant de créneaux), puis `PUT /affectations/:id` ; création, modification et suppression sont sur la **liste paginée** | `pages/gestion/Affectations.jsx:187`, `:227`, `:278`, `:315-331` ; `components/planning/AssistantCreneauxDialog.jsx` |
| Un conflit se lit **après** l'envoi : 409, puis `ViolationsDialog` avec forçage justifié. `POST /affectations/verifier` n'est appelé par aucun écran | `Affectations.jsx:313` ; `backend/routes/affectationRoutes.js:43` ; `frontend/src/services/api.js:422-440` |
| Filtres : groupe, enseignant ou tout le campus ; aucun filtre salle ni campus ; aucune légende | `pages/emploi-du-temps/EmploiDuTempsAdmin.jsx:82-118` |
| Cibles en `size="small"` ; aucun test ni axe sur la grille ; arabe et propriétés logiques absents | `components/affectations/ListeSeances.jsx:46-48` ; `frontend/tests/parcours/` ; `frontend/src/i18n/index.js:23-29` |

### Serveur

| Fait | Preuve |
|---|---|
| **`validerAffectation(séance, {transaction, verrouiller, cache})`** n'écrit rien ; elle rend `{code, bloquant, message, forceable}` et traite salle, enseignant, groupe (hiérarchie CM, TD, TP), capacité, type de salle, équipements, trajet entre campus, heures maximales, indisponibilités, plages déclarées, événements | `backend/services/planning/affectationRules.js:172`, `:233-391` |
| Codes bloquants : `date_passee`, `jour_creneau`, `grille_regime`, `salle_indisponible`, `capacite`, `type_salle`, `equipements`, `salle_requise`, `conflit_salle`, `conflit_enseignant`, `conflit_groupe`, `trajet_campus`, `max_heures_groupe`, `max_heures_enseignant`, `evenement`, `enseignant_indisponible`, `max_heures_semaine` ; non bloquants : `marge_capacite`, `salle_distanciel`, `voeu_eviter`, `hors_equipe` | `affectationRules.js:233-391` |
| **`enregistrerSeance`** : transaction avec verrou, revalidation, 409 si bloquant, forçage réservé à l'administration avec justification, historique, conflits ouverts | `backend/services/planning/seances.js:51-95` |
| **La publication et la notification sont à part** : `notifierChangementSeance`, appelée par le contrôleur après l'écriture, publie la séance et prévient aussitôt (décision du 21 oct.) | `seances.js:195-196` ; `backend/controllers/affectationController.js:158`, `:187` |
| Il n'existe **pas de brouillon de séances** : les séances vivantes sont l'emploi du temps de travail ; ce que voient les étudiants est la dernière publication (`EnvoiEdt`) | `backend/services/calendrier/versionPubliee.js` ; `backend/services/calendrier/envoiEdt.js` |
| **Aucun champ de verrou** sur une séance ; `epinglee` n'existe que dans le solveur et se reconstruit à chaque génération | `backend/models/Affectation.js` ; `solver/src/main/java/ma/hestim/solver/domain/Lecon.java:46-47` ; `backend/services/generation/timefold/probleme.js:174-186` |
| Assistant de créneaux (sans IA) : préfiltre sur les occupations du jour, confirme par `validerAffectation` sur 3 salles, compte les refus par raison ; plafonds 31 jours et 8 propositions | `backend/services/planning/assistant.js:21`, `:27-32`, `:67`, `:150` |
| `HistoriqueAffectation` garde anciennes et nouvelles données ; **sa route de lecture est désactivée** | `backend/models/HistoriqueAffectation.js` ; `backend/app.js:23`, `:176` |
| Droits d'ADM-01 codés (`planning.lire`, `ecrire`, `forcer`, `generer`, `publier`, `valider`) mais **aucune route de planning ne les utilise** | `backend/services/habilitations/matrice.js` ; `habilitationMiddleware.js` |

### Moteur

| Fait | Preuve |
|---|---|
| Le service Timefold n'a que `POST/GET/DELETE /timetables` et `/health` : **aucun point d'entrée pour un verdict ou une réoptimisation locale** | `solver/.../rest/EmploiDuTempsController.java:53-100` |
| Le noyau de MOT-14 est sur `main` comme moteur de génération complète (`SOLVER_MOTEUR=noyau`) ; sa classe `Deplacements` (grille des positions d'une séance, test d'une pose) **n'a aucune route**, c'est un outil en ligne de commande | `solver/.../noyau/Deplacements.java` |
| Temps mesurés : génération complète 86 à 99 s (480 étudiants), 156 à 227 s (960) ; **aucune mesure de verdict ni de réoptimisation locale** | `docs/conception/moteur-planification/mesures.md:8-13` |
| Un seul calcul de génération à la fois par processus (409) | `backend/services/generation/timefold/generation.js:124` |

### Ce qui gêne

1. **Le verdict ne peut pas venir d'un aller-retour serveur par créneau** : `validerAffectation` relit la base à chaque appel sans `cache`, et la connexion lente d'EP-18 interdit 400 ms par créneau. Le navigateur doit calculer sur un jeu de données chargé.
2. **Une écriture de séance publie et notifie aussitôt** (seulement parce que le contrôleur appelle `notifierChangementSeance`). Un lot doit écrire sans appeler cette fonction.
3. **Le solveur raisonne sur la semaine type** ; une réoptimisation autour d'une séance datée n'a aucun point d'entrée.
4. **Aucune séance n'est verrouillable** : « À placer » et le verrou (RI-57, RI-58) demandent un champ.
5. **Les droits d'ADM-01 ne sont pas branchés** : le plan commence après leur lot c2.

## 3. Questions et réponses

Les **questions 1 à 23 de la [vision](studio-planification.md#63-questions-au-chef)** sont les questions de ce plan : leurs propositions, **visées le 7 déc.**, s'appliquent ici. Celles qui suivent (18 à 30) sont propres à ce plan.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| V1 | Lot sur un emploi du temps pas encore validé ou publié (vision, question 1) | appliquer écrit dans le travail sans validation ; republier des corrections **ne demande pas** la direction, une **nouvelle version** oui (ADM-01, A4) | **Acceptée (7 déc.)** | E3, E6 |
| V2 | Appliquer = construction ou publication (vision, question 2) | **construction** : `planning.ecrire` à la portée de chaque séance du lot | **Acceptée (7 déc.)** | E3 |
| V3 à V17 | Voir la vision, § 6.3, questions 3 à 17 (génération en lot, publication du studio, série ou date, CM et descendants, forçage, droit de l'assistant, verrou, historique, concurrence, contraintes, menu, test, chiffres arabes) | les propositions de la vision | **Acceptées (7 déc.)**, sauf **12** (modèles de contraintes) et **16** (planificateurs testeurs), ouvertes | selon la ligne |
| 18 | **Un seul évaluateur**, partagé entre le navigateur et le serveur : où vit-il, et comment refondre `validerAffectation` sans la casser ? (vision, § 3.5) | `shared/planning/verdict/` (le dépôt a déjà `shared/`) : un module pur, sans accès à la base, qui lit un **jeu de données** et rend les violations avec les mêmes codes que `validerAffectation`, **que celle-ci appelle elle-même** après avoir chargé ses données. **Étape 1 : tests de caractérisation de `validerAffectation`, un par code, sur le comportement actuel ; la refonte n'a lieu qu'une fois ces tests verts.** Repli : si la refonte dépasse une étape M, second module et test de parité (le plan le réécrit alors) | | E1, E2 |
| 19 | **Combien de données charger pour une semaine ?** | seulement ce que le verdict lit : séances de la semaine et de la ressource, salles, indisponibilités, plages, événements, effectifs ; **sans coordonnées ni données de contact** ; **et, par séance, un indicateur « modifiable » calculé par le serveur, avec sa raison** (appel commencé, demande de report en cours, hors de la portée du compte, verrouillée) : le navigateur ne connaît ni l'appel ni les demandes de report, et ne doit pas les connaître ; la raison est un **code**, jamais un détail personnel. Le poids est mesuré en E1 et écrit dans la PR ; au-delà d'un seuil fixé après mesure, chargement par vue | | E1 |
| 20 | **Garder FullCalendar pour la grille, sous la contrainte d'un seul arrêt de tabulation (RI-17) ?** | oui pour le rendu et le glisser (`interaction`, sans dépendance nouvelle) ; une **couche clavier** de Planner : un seul `tabindex` dans la grille, flèches entre séances, mode déplacement. Les créneaux se montrent en **événements d'arrière-plan**. Si E4 montre que la couche ne tient pas, la question revient avec une grille propre en CSS | **chef, 23 déc. : une grille propre en CSS** (`display: grid`), sans FullCalendar : l'essai du pas 0 d'E2 donnait un second arrêt de tabulation et des rôles de grille contraires aux nôtres ([plan de travail d'E2](edt-09-e2-plan-travail.md), § 12). Lignes = créneaux de l'école, colonnes = jours ; le tableau du jour de N-a la reprend ; le glisser d'E3 se fait par les événements natifs, sans `interaction` | E2 |
| 21 | **Valeur des 5 commandes visibles** | celles du § 3.15 de la vision ; vérifiées par le test de cinq planificateurs avant le code d'E4 | | E4 |
| 22 | **Arabe** : RI-28 (bloquante) demande l'arabe pour tout texte ajouté ; l'application n'a pas d'arabe (UIX-04) | **les textes du studio sont écrits en français, anglais et arabe** dans leurs fichiers dès E2 ; l'affichage de droite à gauche et la police arabe viennent avec UIX-04, mais le studio n'utilise que des propriétés logiques et règle `direction` de FullCalendar | | E2 |
| 23 | **Rôle qui voit le studio en lecture** | direction et observateur en lecture (`planning.lire`), sans « Appliquer » ni « Publier » ; secrétariat selon la matrice d'ADM-01 | | E2 |
| 24 | **Examens et réservations** : le studio les déplace-t-il ? | non au départ ; ils comptent comme occupations dans le verdict | | — |
| 25 | **Règle de l'enseignant et de l'appel** (vision, questions 18 et 19) | **mois publié** : version publiée, appel compris ; **mois jamais publié** : travail. Un seul module décide (`seancesDeLEnseignant.js`) | **Décidée (7 déc.)** | E9, E3 |
| 26 | **Créer une séance sur un mois publié : que fait l'écran actuel ?** (vision, question 22 ; `createAffectation`) | ~~ne plus prévenir~~ **écartée**. **Publiée aussitôt** (`publierSeance`), **enseignant et étudiants prévenus** ; sur un mois jamais publié, comportement actuel ; **dans le studio**, la séance attend « Publier » | **Décidée (7 déc., décision B)** | E9 |
| 27 | **Les sept lectures de séance à faire changer** (vision, question 23) | écran, agenda exporté, « Mes classes » (séance en cours), appel, appel hors ligne, rappel d'appel, quiz et lien visio ; les outils du planificateur gardent le travail | | E9 |
| 28 | **Retirer de la grille, et placer une séance « à reprogrammer » : quels gestes ?** (revu le 9 déc. : le report « plus tard » ne peut pas servir) | `reporterPlusTard(demande, user)` exige une **demande de report en attente** et **notifie et publie aussitôt** : il ne peut pas servir dans un lot. **Retirer** : une carte **`retirer`** (sixième type) ; à « Appliquer », `lots.js` écrit le statut `a_reprogrammer`, date et créneau d'origine gardés, **sans demande ni notification** ; refusé si une demande de report est en cours sur la séance. **Placer** : une séance « à reprogrammer » **sans demande** (retirée par le studio) se place par une carte `placer` du lot ; une séance « à reprogrammer » **avec demande** (report « plus tard ») se place par **`reprogrammer`**, hors lot : la demande passe « à confirmer », l'enseignant confirme, la séance ne bouge qu'alors. Écrire cette dernière par `enregistrerSeance` sauterait sa confirmation et laisserait la demande bloquée | | E5 |
| 29 | **Une séance déplacée dans le studio d'un mois publié vers un mois jamais publié (ou l'inverse) : quel mois décide ?** (vision, question 29) | **tant qu'elle a une ligne publiée, l'enseignant lit cette ligne**, où qu'elle soit allée ; sans ligne, le mois actuel décide ; le studio prévient à l'application quand une séance passe d'un mois non publié à un mois publié ; le résumé de publication lie les deux mois d'un déplacement | | E9, E6 |
| 30 | **Un geste depuis un écran actuel (liste des séances, report, imprévu) sur une séance qui porte un changement du studio appliqué mais non publié : que fait-il ?** `publierSeance` écrit la séance telle qu'elle est en travail : le geste publierait en passant le changement du studio. Aucune décision ne couvre ce cas (vision, question 30) | **refuser le geste**, avec la raison : « Cette séance a un changement du studio non publié : publiez-le ou modifiez-la dans le studio » et un lien vers le studio. Autre choix : **publier l'état de travail** (changement du studio compris), le message disant l'état complet. Un troisième (publier seulement le geste, sur la ligne publiée) est écarté : il faudrait recomposer une ligne qui n'a jamais existé en travail | | E9 |
| 31 | **Pourquoi la maquette de la vision a-t-elle été écartée, et quelles captures ou vidéos le chef veut-il qu'on lise ?** Le dépôt n'a que l'analyse écrite (#447) ; le motif du refus n'est écrit nulle part. | **demander au chef** : (a) ce qui ne convenait pas (disposition, densité, couleurs, nombre de commandes, autre) ; (b) les captures et les vidéos à lire, **déposées hors dépôt** et **décrites en mots** dans la fiche de session. En attendant, la présente disposition (bandeau, « À placer », grille, volet à trois onglets) est une proposition, facile à changer : elle ne fige ni fichier ni schéma | **Chef, 12 déc. : voir « Ce que le chef veut voir ».** | E2 |
| 32 | **Où mettre le volet : à droite en trois onglets (Lot, Problèmes, Assistant), ou en bas ?** | **à droite**, repliable : la grille garde sa hauteur (8 h 30 à 18 h 30 tient sans défiler) et le volet reste lisible à côté ; en bas, il mangerait la hauteur | **Tranché par le coordinateur, 12 déc.** | E2 |
| 33 | **Le réajustement après un dépôt est-il automatique, ou sur demande ?** | **automatique quand les seuls bloquants sont des conflits entre séances modifiables** (c'est la consigne du chef du 9 déc.), **toujours visible, annulable en un geste, jamais écrit avant « Appliquer »** ; un bouton « Réarranger autour » reste dans le menu de la séance pour le recalculer ou pour partir d'un créneau impossible |  | E7 |
| 34 | **« Appliquer » avec des réajustements non relus** : l'interdire, ou le permettre en le disant ? | **le permettre en le disant** (« dont 3 à vérifier ») : forcer à tout relire ralentit sans rien protéger, puisque rien n'est publié avant « Publier » ; **« Publier » rappelle le compte** s'il en reste | **Tranché par le coordinateur, 12 déc.** | E3, E7 |
| 35 | **Ordre des étapes : amener le réarrangement (E7) avant « À placer » et le verrou (E5) ?** Le chef attend « l'IA réajuste » ; IAG-02 (étape 5) dépend d'E3 et E7. | **Décidé par le chef le 12 déc. : oui.** Ordre 1, 2, 9, 3, 4, **7**, 5, 6, 8. E7 n'a besoin ni du verrou ni de « À placer ». | | ordre |
| 36 | **Raccourcis : mêmes touches pour le studio et pour l'assistant ?** | **oui, un seul jeu** (tableau du § 4) ; touches simples **seulement dans la liste du lot** (WCAG 2.1.4) ; aucune combinaison Ctrl+Alt ; feuille Ctrl+/ | **Tranché par le coordinateur, 12 déc.** | E4 |
| 37 | **Un report s'accompagne toujours d'une autre disponibilité** (chef, 12 déc.) : que devient le report « plus tard » ? | le studio propose aussitôt des créneaux **sans conflit** pour le groupe, l'enseignant et la salle, classés du moins au plus dérangeant, avec ce que chacun déplace ; la séance quitte son créneau et prend le nouveau **dans le même geste**. **Le report « plus tard » ne reste permis que si aucun créneau sans conflit n'existe** ; la séance garde une date limite et remonte dans Problèmes jusqu'à ce qu'elle soit placée. Même question que la 47 d'IAG-02 : **au chef** | | E3, E7 |
| 38 | **Quatre temps (Recueillir, Construire, Résultats, Retoucher) : un plan d'accueil, quand ?** (besoin 1 du chef) | **un plan à part, après l'étape 4 du studio** : l'accueil ne se code qu'avec des écrans de préparation et de résultat qui existent ; d'ici là, la page du studio affiche l'état de l'emploi du temps en tête (vision, § 3.1) | **chef** | accueil |

## 4. Solution

**Principe.** Le studio est une couche d'interface et de contrat **au-dessus** de ce qui existe. La vérité reste `validerAffectation` et `enregistrerSeance`. Trois ajouts : (a) un **jeu de données de la semaine** et un **module d'évaluation partagé** qui donnent le verdict de chaque créneau dans le navigateur ; (b) un **lot de changements** appliqué en une transaction serveur, sans publication ; (c) une **chaîne de réarrangement local** qui propose des changements sous forme de cartes. Le **format de la carte de changement** est défini ici et réutilisé par IAG-02.

### Le geste

```mermaid
sequenceDiagram
    participant U as Planificateur (rôle 9)
    participant G as Grille (navigateur)
    participant E as Module d'évaluation partagé
    participant S as Serveur (studio)
    participant R as validerAffectation
    U->>S: ouvre une semaine (GET /api/studio-planification/semaine)
    S-->>G: jeu de données de la semaine + numéro de version
    U->>G: saisit une séance (souris, doigt, clavier)
    loop chaque créneau survolé
        G->>E: verdict(jeu de données, séance, créneau)
        E-->>G: possible / possible, mais… / impossible + raison EDT-03
    end
    U->>G: dépose : la carte entre dans le lot (annuler, refaire)
    U->>S: Appliquer (POST /api/studio-planification/lots)
    S->>S: une transaction : version du jeu, updatedAt, droits et portée
    S->>R: revalide chaque séance du lot, dans l'ordre
    R-->>S: violations (le serveur a le dernier mot)
    S-->>U: appliqué (sans publier ni notifier) ou 409 en bloc + raisons
```

### Composants

```mermaid
flowchart LR
    GR[Grille studio<br/>grille CSS + couche clavier] --> LOT[Lot en cours<br/>navigateur]
    GR --> EV[shared/planning/verdict/<br/>module pur]
    SEM[studio/semaine.js<br/>jeu de données] --> GR
    LOT --> LS[studio/lots.js<br/>transaction, concurrence]
    LS --> VA[validerAffectation]
    LS --> ES[enregistrerSeance<br/>sans notifierChangementSeance]
    ES --> HIST[HistoriqueAffectation<br/>studio:lot-id]
    VA -->|appelle| EV
    SE[planning/seancesDeLEnseignant.js<br/>publié si mois publié, sinon travail] --> LEC[écran, agenda, appel, quiz…]
    CAT[Catalogue d'EDT-03<br/>raisons, solutions] --> EV
    LOC[studio/local.js<br/>chaîne profondeur 2] --> EV
    LOC -. E8 .-> NOY[Deplacements du noyau]
    PUB[Publier : EDT-04, EDT-10] --- GR
```

### Droits et portée (ADM-01)

| Geste | Droit | Rôle | Portée |
|---|---|---|---|
| Ouvrir le studio, lire la semaine | `planning.lire` | rôle 9 ; direction, observateur en lecture | celle du compte ; hors portée : 404 |
| Appliquer un lot | `planning.ecrire` | rôle 9 | **chaque séance** du lot ; une séance hors portée refuse le lot en bloc |
| Forcer une violation forçable | `planning.forcer` | rôle 9 | séance |
| Verrouiller, déverrouiller | `planning.ecrire` | rôle 9 | séance |
| Proposer une date à une séance « à reprogrammer » **avec demande** (appelle `reprogrammer`) | `planning.ecrire` | rôle 9 | séance |
| Réarrangement local, demande à l'assistant | `planning.ecrire` | rôle 9 | séance (ils proposent, n'écrivent rien) |
| Génération complète | `planning.generer` | rôle 9 | école |
| Publier, demander la validation | `planning.publier`, `planning.proposer` | rôle 9 | école |
| Valider (EDT-10) | `planning.valider` | direction | école |

Les routes utilisent `exigerDroit` et `exigerPortee` (`habilitationMiddleware.js`) ; aucune n'utilise `requireAdmin`.

### Services et routes

Les services vivent dans `backend/services/planning/studio/`, les routes sous `/api/studio-planification/*` (décision du coordinateur, 6 déc. ; `services/studio/` appartient au Studio quiz).

| Route | Rôle |
|---|---|
| `GET /api/studio-planification/semaine?vue=&id=&semaine=` | jeu de données de la semaine et numéro de version |
| `POST /api/studio-planification/lots` | applique un lot : une transaction, revalidation de chaque séance, 409 en bloc |
| `POST /api/studio-planification/lots/:id/annuler` | construit le **lot inverse** à partir de l'historique (il n'applique rien : il le renvoie, RI-54) |
| `POST /api/studio-planification/reorganisation` | réarrangement local autour d'un déplacement : rend des cartes, n'écrit rien |
| `PUT /api/studio-planification/seances/:id/verrou` | pose ou retire le verrou |
| `GET /api/studio-planification/a-placer?portee=` | séances à placer : `a_reprogrammer` (avec, pour chacune, **sa demande de report en cours ou aucune**, qui décide du geste) et séances déduites du volume (vision, § 3.7) |
| `POST /api/studio-planification/a-placer/:id/proposer` | séance « à reprogrammer » **avec demande** : vérifie la place (verdict), puis appelle `reprogrammer` (demande « à confirmer », enseignant prévenu pour confirmer) ; **hors lot**, rien n'est écrit sur la séance avant sa confirmation |
| `POST /api/studio-planification/publication/resume` | (filière, mois) à publier d'après l'écart avec les lignes publiées, séances changées, **enseignants et étudiants prévenus** comptés séparément |

### Format de la carte de changement (partagé avec IAG-02)

Une carte est un objet JSON sans effet par lui-même. **Une seule enveloppe** pour les propositions du studio et celles d'IAG-02 : le champ **`objet`** dit sur quoi elle porte. **`seance`** : un changement de séance, avec les **six types** ci-dessous (`retirer` met la séance « à reprogrammer » sans demande de report ; l'assistant d'IAG-02 n'en propose pas) ; **`disponibilite`** et **`effectif`** : propositions de l'assistant (disponibilité d'enseignant, effectif de groupe), qui ne passent **ni par `validerAffectation` ni par le lot** et s'appliquent par leur service à « Appliquer » (IAG-02, question 24). **Le lot n'accepte que `objet = seance`.** Pour une carte `disponibilite` ou `effectif`, `type`, `seance` et `apres` portent la même forme réduite à leur objet (définie dans IAG-02).

```json
{
  "id": "…", "version": 1,
  "origine": "main" | "generation" | "reorganisation" | "assistant",
  "objet": "seance" | "disponibilite" | "effectif",
  "type": "deplacer" | "changer_salle" | "changer_enseignant" | "placer" | "annuler" | "retirer",
  "seance": { "id": 0, "avant": { "creneau": "…", "salle": "…", "enseignant": "…", "date": "…" } },
  "apres": { "creneau": "…", "salle": "…", "enseignant": "…", "date": "…" },
  "verdict": "possible" | "possible_mais" | "impossible",
  "violations": [ { "code": "conflit_salle", "ressource": "…", "solution": "…" } ],
  "forcable": false,
  "ecart_au_publie": 1,
  "groupe": "…",
  "revue": "a_verifier" | "gardee" | "ajustee" | null
}
```

Une carte porte **tous** les changements d'une séance (`apres` donne les nouvelles valeurs) ; son `type` est le principal, dans l'ordre `deplacer` (date ou créneau), `changer_salle`, `changer_enseignant`. Les `code` sont ceux du catalogue d'EDT-03 ; le texte vient de lui (la raison « une demande de report est en cours » est à y ajouter pour `retirer`). Une carte n'est **jamais appliquée seule** : « Appliquer » envoie les cartes retenues, le serveur **revalide chacune** (patron de `verifierPlace`, `reportDecision.js:27`). Les cartes de l'assistant ajoutent une signature (IAG-02) ; le corps est identique.

### L'écran du studio (repris le 12 décembre)

**Pourquoi cette reprise.** Le chef a écarté le 9 décembre la maquette tirée de la vision et demande un studio **inspiré** de ce qui se fait de plus clair dans les outils du genre, sans rien en copier (le dépôt est public : on reprend l'ordre et la clarté, ni phrase, ni image, ni mise en page reconnaissable). **Ce que cette reprise a lu** : l'analyse écrite de l'étude 20 (#447, `docs/etude-marche/20-analyse-ux-nos.md`, branche `etude/analyse-ux-nos`, pas encore sur `main`). **Ce qu'elle n'a pas** : les captures et les vidéos du chef ni celles de Whissy, qui sont hors du dépôt ; le **motif exact du refus de la maquette** n'est écrit nulle part (question 31). Les choix ci-dessous sont donc **des propositions**, pas une réponse au refus.

**Ce que l'analyse enseigne, dit avec nos mots, et ce que le studio en fait :**

| Leçon (étude 20, § 4 et § 5) | Ce que fait le studio |
|---|---|
| La structure suit le parcours du métier | trois zones qui suivent le travail : **Préparer, Construire, Publier** (vision, § 3.1) ; l'état de l'emploi du temps reste en tête |
| Les problèmes se voient avant le calcul, avec leur nombre, et chaque ligne a son action | onglet **Problèmes (n)** : chaque ligne dit la cause (raison d'EDT-03), la ressource, **une solution**, et porte son bouton (« Voir les créneaux possibles », « Réarranger autour ») |
| Chaque chiffre a son explication | le résumé du lot dit **quoi, combien, pourquoi** ; une séance non placée porte sa raison ; l'écart au publié se lit |
| L'assistant propose, la personne décide ; il ne masque pas les données | volet **à côté** de la grille, jamais par-dessus ; il propose des changements que l'on garde, ajuste ou annule |
| La confiance se travaille | le studio dit au bon moment ce qui part chez le fournisseur d'IA et ce qui n'en part jamais (IAG-02, § 4) |
| *Limite relevée par l'étude* : un conflit signalé par la seule couleur exclut les personnes daltoniennes | **icône et mot** sur chaque état (RI-20) ; la couleur n'est qu'un renfort |
| *Limite relevée* : un tableau dense devient illisible | **une densité fixe**, cibles de 24 px au moins dans les cellules, 44 px pour les actions ; pas de réglage de densité (§ 3.15 de la vision) |

**Les zones de l'écran de construction.** Une seule page, quatre zones. **Elle vit dans `<main>` de l'application** (`DashboardLayout.jsx:253`) et sous l'en-tête de l'application, qui est déjà le bandeau de la page : le studio **n'ajoute ni `main` ni `banner`** (axe-core signalerait le doublon). Chaque zone est une **région nommée** (`role="region"` et `aria-label`), les commandes du haut une **barre d'outils** (`role="toolbar"`) :

| Zone | Contenu | Repère |
|---|---|---|
| **Bandeau** (haut) | état de l'emploi du temps ; la vue (groupe, enseignant, salle) ; semaine précédente et suivante ; **Annuler, Refaire** ; **Appliquer *n* changements** ; **Publier** ; « Plus » | `toolbar` « Commandes du studio » |
| **À placer (n)** (gauche, repliable) | séances `a_reprogrammer` et séances non placées, chacune avec sa raison ; elle s'efface quand *n* = 0 | région « À placer » |
| **Grille** (centre) | la semaine ; chaque séance est une carte qui dit son module, son groupe, sa salle, son enseignant et son état (icône et mot) ; **un seul arrêt de tabulation** | région « Grille » |
| **Volet** (droite, repliable) | trois onglets, **une place pour chaque chose** (avec IAG-02, #504) : **Lot (n)** (changements à la main et **réajustements en groupe**), **Problèmes (n)** (dont « À signaler » de l'assistant), **Assistant** (dialogue et propositions) ; le **lot** montre chaque carte avec son avant et son après, et **les réajustements en groupe** (ci-dessous) | région « Volet » |

Le volet ne passe jamais sur la grille, sauf sous 700 px (vision, § 3.14, tiroir). **F6** et **Maj+F6** passent d'une zone à l'autre ; le focus revient où il était. La barre d'état sous la grille (`role="status"`) annonce le verdict du créneau, le résultat d'un geste et le compte du lot.

**Le geste, pas à pas** (grille, souris ou doigt ; chaque pas a son équivalent clavier dans le tableau suivant) :

1. **Repos.** Chaque séance porte un signe d'état (au repos, modifiée non publiée, en conflit, verrouillée, § 9 bis de l'étude 18). Rien ne bouge.
2. **Saisie.** On prend la séance (appui sur la séance, ou clic). Elle devient « saisie » : un contour, une icône « prise », le mot **« Saisie »**, et la barre d'état dit « Séance de [module] saisie. Choisissez un créneau. » Les séances **verrouillées** ne se saisissent pas : le cadenas dit pourquoi.
3. **Survol d'un créneau.** Sous le curseur, ou au pas du clavier, le créneau montre **son verdict, en moins de 400 ms** (RI-51) : coche et « Libre » ; point d'exclamation et « Possible, mais » + la préférence ; croix et la raison courte. Pendant la vérification, « vérification… » (au-delà de 400 ms).
4. **Conflit.** Sur un créneau impossible, une bulle au focus ou au survol donne **la raison** (EDT-03), **la ressource en cause** et **une solution** (« La salle B14 est libre à 10 h 15 »). Deux issues :
   - **les seuls bloquants sont des conflits avec d'autres séances modifiables** (`conflit_enseignant`, `conflit_groupe`, `conflit_salle`) : au dépôt, le studio **réajuste autour** (point 5) ;
   - **un autre bloquant** (créneau hors régime, enseignant indisponible, salle trop petite, date passée…) : le dépôt est **refusé avec sa raison** ; la séance reste saisie, rien n'est perdu. **Même règle que IAG-02 : refus par défaut, rien n'entre dans le lot.** « Poser quand même (en conflit) » est un **geste à part** (menu de la séance, jamais un bouton du refus), prévu par la vision (§ 3.6) ; la séance posée est marquée en conflit, et « Appliquer » refuse tant qu'un bloquant demeure, sauf forçage justifié.
5. **Dépôt.** La séance prend sa place **dans le lot** (rien n'est écrit dans les données). **Si le dépôt dérange d'autres séances**, le code (E7, chaîne de profondeur 2) cherche une nouvelle place valide à chacune, avec **le même évaluateur** que le survol. Le résultat entre dans le lot comme **un groupe** : la carte principale (celle que la personne a déposée) et, dessous, **une carte par séance réajustée**, chacune avec **sa raison** (« déplacée parce que M. X était pris à ce créneau »). Chaque carte réajustée porte la marque **« À vérifier »** (icône et mot) et un contour sur la grille. **Rien d'écrit, rien de notifié.**
6. **Relecture du groupe.** Trois gestes, par carte ou pour tout le groupe : **Garder** (la carte passe à « Gardée »), **Ajuster** (ouvre « Déplacer vers… » sur cette séance, qui devient « Ajustée »), **Annuler** (la modification disparaît ; **si une autre en dépendait, elle est nommée et recalculée** : IAG-02, question 33). Annuler le groupe entier rend l'état d'avant le dépôt. La séance déposée par la personne n'est **jamais** une carte « À vérifier » : c'est son geste.
7. **Annuler, Refaire.** `Ctrl+Z` et `Ctrl+Maj+Z`, ou les deux boutons du bandeau : un pas à la fois ; **un dépôt avec son groupe est un seul pas**.
8. **Appliquer.** Le bouton dit combien : « Appliquer 4 changements ». S'il reste des cartes « À vérifier », **la ligne d'état le dit** (« dont 3 à vérifier ») ; **il n'y a pas de fenêtre de confirmation** (RI-07) ; la fin dit « 4 séances déplacées. Annuler ce lot. » en `role="status"`. **Appliquer n'écrit rien en notification et ne publie rien.**
9. **Publier.** Seul geste qui confirme par une fenêtre, parce qu'il prévient des personnes (§ 3.8 de la vision).

**Chaque geste a son équivalent clavier** (aucune fonction n'est réservée à la souris, RI-17 et RI-50) :

| Geste | Souris ou doigt | Clavier |
|---|---|---|
| Entrer dans la grille | clic | **Tab** : un seul arrêt ; puis les flèches vont de séance en séance |
| Aller à un autre jour ou à une autre heure | clic | flèches ; **Début, Fin** : premier et dernier créneau du jour ; **Page précédente, Page suivante** : semaine précédente et suivante |
| Saisir | appui ou clic | **Espace** ou **Entrée** sur la séance |
| Choisir un créneau | survol | flèches, **un créneau par pas** ; chaque pas annonce le verdict en `role="status"` |
| Voir la raison d'un refus | bulle au survol | elle s'annonce au pas ; **Maj+F10** ou la touche Menu ouvre le détail et « Voir les créneaux possibles » |
| Déposer | relâcher ou clic | **Entrée** |
| Renoncer | glisser hors de la grille | **Échap** |
| Passer à la zone suivante | clic | **F6**, **Maj+F6** |
| Menu de la séance | clic droit | **Maj+F10** ou la touche Menu : « Déplacer vers… », « Verrouiller », « Changer de salle », « Réarranger autour », « Historique » |
| Garder, Ajuster, Annuler un réajustement | boutons de la carte | focus **dans la liste du lot** : **G**, **A**, **Suppr** sur la carte ; **Maj+G** et **Maj+Suppr** pour tout le groupe ; **Entrée** ouvre la carte |
| Annuler, Refaire | boutons | **Ctrl+Z**, **Ctrl+Maj+Z** (au niveau du studio ; dans un champ de saisie, le défaire du champ garde son sens) |
| Appliquer | bouton | **Tab** jusqu'au bouton du bandeau, puis **Entrée** ou **Espace** (aucun raccourci global) |
| Palette de commandes | bouton « Plus » | **Ctrl+K** |
| Feuille des raccourcis | « Plus » | **Ctrl+/** |

**Règle WCAG 2.1.4 (touches simples).** Les lettres **G**, **A** et les touches simples ne valent **que lorsque le focus est dans la liste du lot** ; dans la grille, seules les touches d'un composant (flèches, Espace, Entrée, Échap, Début, Fin, pages) agissent. **Aucun raccourci avec Ctrl+Alt** ; chacun est déclaré par `aria-keyshortcuts` et écrit dans la feuille Ctrl+/. **Un seul jeu de raccourcis** pour le studio et pour l'assistant d'IAG-02 (il ne s'ajoute rien de son côté).

**États de l'écran** (en complément du § 3.12 de la vision, zone par zone) :

| Zone | Première utilisation | Chargement | Vide | Erreur |
|---|---|---|---|---|
| **Grille** | une phrase qui dit à quoi sert la page + trois gestes (déplacer, placer, générer) | squelette de grille, `role="status"` ; la grille garde sa taille | « Aucune séance cette semaine pour ce groupe » + « Placer une séance » ou « Générer » | « La semaine n'a pas pu être chargée. Réessayer. » ; **le lot est gardé** (RI-32) |
| **À placer** | « Rien à placer pour l'instant. » | squelette de liste | la zone **disparaît** | « La liste n'a pas pu être chargée. Réessayer. » ; la grille reste utilisable |
| **Lot** | « Vos changements apparaîtront ici. Rien n'est enregistré avant « Appliquer ». » | — (le lot est local) | idem | « Appliquer » refusé : la raison, la séance en cause, **le lot est gardé** ; 409 : « La semaine a changé depuis votre ouverture : 2 séances modifiées par une autre personne. Recharger. » |
| **Problèmes** | « Aucun problème à signaler. » | squelette | idem | « Les problèmes n'ont pas pu être calculés. Réessayer. » |
| **Réajustement** | — | « Je cherche où placer les séances touchées… » au-delà de 1 s | « Rien n'a besoin de bouger. » | « Je n'ai pas trouvé de place pour [séance] : [raison]. » + ce qu'il faut du planificateur (IAG-02, § 4) |

Les textes passent par la traduction **français, anglais, arabe** (RI-28) ; l'écran est symétrique en `dir="rtl"` (propriétés logiques, RI-59).

**Ce qui part chez le fournisseur d'IA depuis cet écran : rien.** Saisir, survoler, déposer, réajuster, garder, ajuster et annuler **ne font aucun appel externe** : le verdict est calculé dans le navigateur et la chaîne de réajustement est du code (IAG-02, § 4). Seule une phrase écrite dans l'onglet « Assistant » part, après son aperçu.

### Ce que le chef veut voir (12 déc., décrit d'après ses captures)

Réponse à la **question 31** : le studio suit l'**organisation** de celui de nOS, **dans le style de Planner** (charte, composants, vocabulaire). Les captures restent hors du dépôt ; cette liste les remplace, avec nos mots. Elle dit des besoins, jamais une mise en page à recopier. La maquette écartée manquait surtout de ce fil conducteur. **Chaque besoin renvoie à l'étape qui le porte** ; ce qui dépasse le studio de retouche (1 à 5) est **proposé comme étape à ouvrir**, pas décidé.

| Besoin du chef | Où il vit dans ce plan |
|---|---|
| 1. **Un fil en quatre temps** : recueillir, construire, résultats, retoucher ; l'accueil dit où en est chacun et reprend là où l'on s'est arrêté | les trois zones **Préparer, Construire, Publier** de la vision (§ 3.1) deviennent quatre : **Recueillir** (données), **Construire** (règles, génération), **Résultats**, **Retoucher** (le studio). **À ouvrir : un plan d'accueil**, après l'étape 4 ; question 38 |
| 2. **Une barre haute fixe** : temps du fil, assistant, notes, changements en attente (nombre), recherche, export | la barre d'outils du § 4 (déjà : état, vue, Annuler/Refaire, Appliquer *n*, Publier, Plus) **gagne** l'assistant, le compteur et la palette de commandes (Ctrl+K, étape 4) ; **notes** et **export** : **hors des étapes actuelles, à ouvrir** (les notes demandent probablement une migration : au chef) |
| 3. **Avant de construire** : année passée, import ou saisie ; état par lot de données ; contrôle qui sépare **ce qui bloque** de **ce qui est à savoir**, action sur la ligne | **hors du studio de retouche** : l'étape « Préparer » de la vision et MOT-13c ; **à ouvrir : plan « Recueillir »** ; le studio n'y touche pas |
| 4. **Les règles en phrases** : chacune se lit en français courant, se modifie, se suspend, montre ce qu'elle coûte | MOT-13c (règles de génération, étape c3, en attente de la question 12) ; le studio **lit** les règles, ne les écrit pas (§ 3.4 de la vision) |
| 5. **Après le calcul** : quatre indicateurs au plus, puis pourquoi des séances n'ont pas trouvé de place, **groupées par cause**, chacune avec une action ; lecture par groupe, enseignant, salle | `generation-vue-utilisateur.md` (résultat de génération) ; la vue par groupe, enseignant ou salle est celle du bandeau ; **les causes viennent du catalogue d'EDT-03** |
| 6. **Retoucher** : la grille occupe l'écran ; volet à droite (Lot, Problèmes, Assistant) ; **indicateurs mis à jour pendant le geste** | § 4 « L'écran du studio » ; **nouveau** : une rangée d'indicateurs sous le bandeau (séances en conflit, séances changées, écart au publié) recalculée par le même évaluateur à chaque pas, **annoncée en `role="status"`** ; **portée par l'étape 3** (lot et verdict recalculé à chaque pas) |
| 7. **Suivi des ajustements** : barre flottante (compte, annuler, tout vider, appliquer) ; détail par changement : avant, après, **origine** (personne ou assistant), **effet mesuré** ; garder ou annuler un à un, ou tout | l'onglet **Lot** et la carte (`origine` existe ; **à ajouter : `effet`** = séances touchées, heures déplacées, conflits créés, calculé par le serveur) ; « Garder » et « Annuler » (**un seul mot, « Annuler »**, celui d'IAG-02) ; **le champ `effet` est écrit à l'étape 7** avec le groupe ; barre de suivi : étape 3 |
| 8. **L'assistant annonce avant d'agir** ; ses propositions arrivent **dans le même lot** que les gestes à la main | IAG-02 (« L'assistant annonce, puis propose dans le même lot ») ; ici : la même carte et le même onglet |
| 9. **Confort** : notes sur une séance, plein écran, recherche au clavier, thème clair et sombre, animations réduites | **notes** : à ouvrir (migration probable, au chef) ; palette de commandes (Ctrl+K), plein écran, thèmes et `prefers-reduced-motion` : étape 4 |

#### Le glisser : ce que l'on mesure

- **La séance suit le pointeur sans attendre le serveur** : le verdict est calculé dans le navigateur (400 ms au 95e centile, RI-51) ; aucun aller-retour réseau pendant le geste.
- **Les créneaux se lisent d'un coup d'œil** : possible, possible avec réserve, impossible, chacun avec une **icône et un mot**, pas la seule couleur (RI-51, RI-52).
- **À la dépose, la séance se place tout de suite** ; **un refus la ramène à sa place, visiblement, avec sa raison et une solution** (RI-36).
- **Le mouvement montre où va chaque séance** : ce qui se décale glisse vers sa nouvelle place en **150 à 250 ms** (repère à mesurer) ; **rien ne bouge** si la personne a réduit les animations (`prefers-reduced-motion`), la séance apparaît alors à sa place.
- **Focus toujours visible**, équivalent clavier de chaque geste (tableau du § 4 ; RI-16, RI-17, RI-19).
- **Une seule action pleine par zone** : « Appliquer » dans le lot, « Publier » ailleurs ; **le rouge ne sert qu'à retirer** (RI-01, RI-03).
- **Guides lus avant d'écrire cette partie** : `docs/plan/code-moderne.md` (guides de Chrome pour le site) et les règles d'interface.

### Déplacer sans glisser (RI-50, RI-19, RI-40)

- **Clavier** : Tab entre dans la grille (**un seul arrêt**, RI-17) ; les flèches vont de séance en séance ; Espace ou Entrée saisit ; les flèches déplacent la séance saisie **créneau par créneau**, chaque pas annonce le verdict en `role="status"` ; Entrée pose ; Échap renonce.
- **Souris sans glisser** : clic sur la séance, puis clic sur le créneau cible.
- **« Déplacer vers… »** (menu « Plus », clic droit, palette) : jour, heure, salle, **créneaux possibles en tête**.
- **Téléphone** : « toucher, puis toucher » (RI-40). **Tablette et ordinateur** : glisser au doigt ou à la souris.

### Ce que montre le créneau

Trois états, chacun avec **une icône et un mot** (RI-20, RI-51) :

| État | Icône | Texte |
|---|---|---|
| Possible | coche | « Libre » |
| Possible, préférence non tenue | point d'exclamation | « Possible, mais » + la préférence |
| Impossible | croix | la raison courte d'EDT-03 |

Un code **bloquant** de `validerAffectation` donne « Impossible » ; un code non bloquant (`marge_capacite`, `salle_distanciel`, `voeu_eviter`, `hors_equipe`) donne « Possible, mais ». Au-delà de 400 ms, l'indicateur « vérification… ». L'état d'une séance (repos, sélectionnée, saisie, modifiée non publiée, en conflit, verrouillée) a son signe propre : voir l'étude 18, § 9 bis.

### « À placer » et le verrou (RI-57, RI-58)

- **« À placer (n) »** est un panneau avec son compte, visible tant que n > 0 (vision, § 3.7). Une séance exige une date et un créneau : il n'existe pas de séance « sans place » en base. La liste a **deux provenances** : (1) des séances **déjà au statut `a_reprogrammer`**, qui gardent leur date et leur créneau d'origine, n'occupent aucune ressource et se publient « reportée · date à venir » ; **rien de nouveau à enregistrer, mais deux gestes selon leur origine** (question 28, revue le 9 déc.) : (1a) celles qu'un **report « plus tard »** a mises là **ont une demande de report en cours** : « Placer… » montre le verdict puis appelle **`reprogrammer`** (route `a-placer/:id/proposer`), la demande passe « à confirmer » et **l'enseignant confirme** ; la séance ne bouge qu'alors, comme aujourd'hui, et ce geste n'est **ni dans le lot ni annulable** (il envoie une proposition) ; (1b) celles que le planificateur **retire de la grille** (carte `retirer`, sans demande, sans notification) se placent par une carte **`placer`** du lot (`planifie` par `enregistrerSeance`, avec le verdict) ; une séance qui a une demande en cours **ne se retire pas** (refus : « une demande de report est en cours ») ; (2) des séances **que la génération n'a pas pu placer** : elles **ne sont pas des lignes**, elles se **déduisent** du volume de chaque enseignement (heures prévues moins séances existantes) par une fonction de lecture, avec la raison d'EDT-03 ; placer l'une d'elles **crée** une séance (carte `placer`). Elles sont recalculées à chaque ouverture, donc ne se périment pas. **Aucune migration** pour la liste. On tire une séance vers la grille, ou « Placer… » ouvre « Déplacer vers… ».
- **Le verrou** est un champ sur `Affectations` : verrouillée oui ou non, par qui, quand (**migration**, question 9 de la vision). Une séance verrouillée montre un cadenas ; un geste sur elle est refusé avec sa raison ; **la génération et l'assistant la laissent en place**. Le verrou remplace l'épinglage recalculé de `probleme.js:174-186`.

### Appliquer, annuler, publier

1. **Appliquer le lot** : `lots` revalide chaque séance dans une transaction, écrit **sans appeler `notifierChangementSeance`** et journalise `studio:lot-<id>`. Message : « 4 séances déplacées. Annuler ce lot. » Il dit aussi ce qui touche l'enseignant : « 3 séances modifiées pour aujourd'hui ne sont pas publiées » ; « 1 séance passe d'un mois non publié à un mois publié : l'enseignant ne la verra qu'à la publication » (question 29). **Seul le studio fonctionne ainsi** : les écrans actuels gardent leur comportement (décision A).
2. **Annuler ce lot** : `lots/:id/annuler` lit `HistoriqueAffectation`, **renvoie le lot inverse**, que la personne voit puis applique.
3. **Publier** : point unique, appelé par le studio ; EDT-04 y publie, EDT-10 y ajoute la demande de validation. L'écran liste les **(filière, mois)** à publier d'après l'écart avec les lignes publiées, **sans case par classe** (`publierEdtDuMois` publie toutes les classes d'une filière pour un mois) ; tout est coché, chaque ligne se décoche ; un mois jamais publié y apparaît « première publication ». **Une séance qui change de mois** lie ses deux (filière, mois) : ils se proposent, se cochent et se décochent ensemble, avec « cette séance change de mois » (question 29). Le résumé compte séances changées, **enseignants et étudiants prévenus** (séparément), conflits restants (RI-55), et les séances qui quittent un mois publié pour un mois jamais publié. **Une seule notification par personne** : après toutes les publications choisies, le serveur compare les lignes publiées avant et après, **séance par séance, toutes classes confondues**, regroupe par enseignant (celui de la nouvelle ligne et celui de l'ancienne s'il a changé) et envoie **un message par enseignant** : la liste de **ses** changements (douze lignes au plus, puis « et N autres », comme `CHANGEMENTS_MAX_MESSAGE`).

### Ce que voient l'enseignant et l'appel (règle du chef, 7 déc.)

Le module `backend/services/planning/seancesDeLEnseignant.js` (sœur de `seancesDeLEtudiant`) est **le seul** à décider. Il lit **séance par séance**, dans cet ordre (question 29) : (1) la séance a une **ligne publiée** (dans un mois publié, quel qu'il soit) : il rend cette **ligne** (source `publie`), **même si la séance a changé de mois dans le studio** ; (2) sinon, si le **mois actuel** de la séance est publié (au moins une de ses classes a une version publiée de ce mois), la séance est nouvelle et non publiée : **absente** pour l'enseignant ; (3) sinon la **séance de travail** (source `travail`). Une séance nouvelle, **créée dans le studio** sur un mois publié, **n'existe donc pas** pour l'enseignant avant la publication ; créée depuis l'écran actuel, elle est publiée aussitôt (décision B) et a donc une ligne. Les écrans ne recalculent rien.

| Lecture | Fichier | Avec la règle |
|---|---|---|
| Écran de l'enseignant | `EmploiDuTempsEnseignant.jsx:22`, `affectationController.js:200` | module |
| Agenda exporté | `calendrier/ics.js:211-228` | module |
| « Mes classes » : séance en cours, prochaine, état de l'appel | `planning/mesClasses.js` | module ; **les classes** restent déduites des services et des séances de travail |
| Appel et appel hors ligne | `presences/appel.js:109-110`, `presences/horsLigne.js:48` | module |
| Rappel d'appel | `presences/rappelAppel.js:31,45` | module |
| Quiz depuis une séance | `quiz/lancement.js:31`, `studio/sessions.js:48-52`, `quiz/parties.js:75` | module : sur un mois publié, seule une séance publiée porte un quiz (404 sinon) |
| Lien visio | `planning/lienVisio.js:32-36` | module |
| Statistiques, suivi, imprévus, report, occupations | `statistiquesController.js`, `suivi.js`, `imprevus.js`, `occupations.js` | **inchangés** : outils du planificateur, ils lisent le travail |

**Hors du studio, rien ne change (décision A, 7 déc.).** `updateAffectation`, `deleteAffectation` et les reports gardent `notifierChangementSeance` : sur un mois publié, une séance annulée, déplacée ou remplacée depuis les écrans actuels reste **publiée et notifiée aussitôt** (décision du 21 octobre). **Aucune étape d'EDT-09 n'y touche.** Seul le studio attend « Publier ».

**Créer une séance sur un mois publié (décision B, 7 déc.).** `createAffectation` prévient aujourd'hui l'enseignant à la création (`notifierNouvelleAffectation`) et ne publie rien. **Sur un mois publié, l'étape 9 la fait publier aussitôt** (`publierSeance`) **et prévenir l'enseignant et les étudiants** (le message de `notifierChangementSeance`, « nouvelle séance » ; l'enseignant garde `notifierNouvelleAffectation` : **un seul message pour lui**, à fixer au code, et un test le vérifie). **Sur un mois jamais publié**, comportement inchangé : l'enseignant prévenu, rien de publié, il lit le travail (question 26). Un test garde chaque branche.

### Réarrangement local (E7)

Un déplacement dont les seuls bloquants sont des conflits avec d'autres séances modifiables (`conflit_*`) déclenche le **réarrangement local** : (1) la séance va à sa place ; (2) pour chaque séance bousculée, chercher une position valide dans la même semaine avec le module d'évaluation partagé ; (3) recommencer une fois. Profondeur 2 au plus ; **au plus N séances**, N à fixer après mesure ; classées par le plus petit écart au publié. **Depuis le 12 déc. le résultat n'attend plus un geste avant d'entrer dans le lot** : il y entre **comme un groupe** (champs `groupe` et `revue` de la carte), chaque carte réajustée avec **sa raison** et la marque « À vérifier », et la personne **garde, ajuste ou annule** (écran du studio, § 4). Les cartes montrent **avant et après** ; **rien n'est écrit ni notifié avant « Appliquer »**. **Ce que le réarrangement ne touche jamais seul** : séance passée ou du jour, statut `realise`, `annule` ou `a_reprogrammer`, appel commencé, séance verrouillée, séance avec une demande de report en cours, séance hors des droits ou de la portée du compte, **changement d'enseignant**, examens et réservations (liste de IAG-02, question 32). Ce n'est pas un solveur : si rien n'est trouvé, la raison s'affiche telle quelle.

### Contrat attendu du moteur (E8, décrit ici, écrit par MOT-14)

Le noyau garde son contrat actuel pour la génération. Pour la réorganisation, le studio attend : **entrée** = séances de la semaine, ensemble des séances verrouillées, la séance déplacée et sa cible, un budget de temps ; **sortie** = liste de déplacements (séance, créneau, salle) avec le **delta de score** de chacun, ou « aucune solution » avec le motif d'EDT-03 ; **temps** = fixé après mesure de `Deplacements` (aucune mesure sur `main`, `mesures.md`). Le noyau ne s'exécute ni dans la file de génération ni dans le même processus qu'une génération en cours.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/planning/verdict/` (module pur) | créé | évaluation d'un déplacement sur un jeu de données, mêmes codes que `validerAffectation`, **appelé par elle** | ≤ 250 par fichier |
| `backend/services/planning/studio/semaine.js` | créé | jeu de données d'une semaine, numéro de version, sans coordonnées | ≤ 200 |
| `backend/services/planning/studio/lots.js` | créé | transaction : droits et portée, concurrence, revalidation, journal, lot inverse ; les six types de carte (`placer` et `retirer` avec E5) ; `retirer` écrit `a_reprogrammer` **sans demande ni notification** et refuse une séance qui a une demande en cours | ≤ 250 |
| `backend/services/planning/studio/verrou.js` | créé | pose et retrait du verrou, refus d'un geste sur une séance verrouillée | ≤ 120 |
| `backend/services/planning/studio/local.js` | créé | réarrangement local, profondeur 2 (E7), contrat réutilisable par le noyau (E8) | ≤ 250 |
| `frontend/src/components/studio-planification/ZonesStudio.jsx`, `VoletLot.jsx`, `CarteReajustee.jsx`, `BarreEtat.jsx`, `FeuilleRaccourcis.jsx` | créés | repères et ordre du focus (F6), volet à trois onglets, carte avec « Garder, Ajuster, Annuler » et la marque `revue`, annonceur `role="status"`, feuille des raccourcis | ≤ 200 chacun |
| `backend/controllers/studioPlanificationController.js`, `backend/routes/studioPlanificationRoutes.js` | créés | les routes du § 4, `exigerDroit` et `exigerPortee`, limiteur de débit | ≤ 200, ≤ 50 |
| `backend/services/planning/seances.js` | modifié | accepter une transaction extérieure ; un lot n'appelle pas `notifierChangementSeance` ; `validerAffectation` (`affectationRules.js`) est refondue pour appeler le module partagé (étape 1) | +30 |
| `backend/services/planning/seancesDeLEnseignant.js` | créé | ligne publiée si la séance en a une, sinon absente si son mois est publié, sinon travail (question 29) ; source rendue ; décide pour l'écran, l'agenda, l'appel et le quiz | ≤ 200 |
| `backend/services/planning/studio/publication.js` | créé | (filière, mois) à publier, résumé, **notification unique par enseignant** | ≤ 200 |
| `backend/services/planning/studio/aPlacer.js` | créé | `a_reprogrammer` (avec ou sans demande de report en cours) et séances déduites du volume ; la proposition de date d'une séance avec demande, qui appelle `reprogrammer` (`reportPlusTard.js`, **non modifié**) | ≤ 180 |
| lectures de l'enseignant (écran, `ics.js`, `mesClasses.js`, `appel.js`, `horsLigne.js`, `rappelAppel.js`, `lancement.js`, `sessions.js`, `parties.js`, `lienVisio.js`) | modifiées | appellent le module, un test par lecture | +10 à +30 chacune |
| `backend/controllers/affectationController.js` | modifié | `createAffectation` **publie aussitôt** (`publierSeance`) et prévient l'enseignant et les étudiants sur un mois publié (décision B) ; **`updateAffectation` et `deleteAffectation` ne sont pas touchés** (décision A) | +20 |
| `backend/migrations/<numéro à réserver>` et `backend/models/Affectation.js` | créé / modifié | colonnes `verrouillee`, `verrouillee_par`, `verrouillee_le` (nullables) | — |
| `backend/tests/studio-planification/*.test.js` | créés | caractérisation de `validerAffectation`, lots, verrou, portée, isolation, lectures de l'enseignant, notification unique | — |
| `frontend/src/pages/emploi-du-temps/StudioPlanification.jsx` | créé | page du studio | ≤ 250 |
| `frontend/src/components/studio-planification/` | créé | grille, couche clavier, carte de séance accessible, panneau « À placer », lot, cartes, « Déplacer vers… », annonceur | ≤ 200 chacun |
| `frontend/src/services/api.js`, `frontend/src/i18n/studioPlanification.{fr,en,ar}.js` | modifiés / créés | appels et textes | — |
| `frontend/tests/parcours/studio.spec.cjs` | créé | glisser, clavier, clic puis clic, tactile, lot, annulation, forçage, axe | — |
| `bench/studio/` | créé | banc des temps : verdict de survol, jeu de données, application d'un lot | ≤ 150 |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ligne EDT-09 | — |

## 6. Données et migration

- **Une migration, à l'étape E5** : trois colonnes nullables sur `Affectations` pour le verrou (`verrouillee`, `verrouillee_par`, `verrouillee_le`). **Numéro à demander au coordinateur, pas avant le code** (schéma partagé avec EDT, décision du chef du 18 nov.). Étendre puis contracter : colonnes nullables, aucune contrainte nouvelle, une base qui a déjà des données n'est pas modifiée (toutes les séances restent non verrouillées).
- **Aucune migration dans les autres étapes** : le lot vit dans le navigateur ; l'historique réutilise `HistoriqueAffectation` (action `modification`, `commentaire` = `studio:lot-<id>`) ; le brouillon visible est l'écart entre les séances vivantes et la dernière publication ; **la liste « À placer » n'en demande aucune** (séances `a_reprogrammer` existantes, autres déduites). Si le chef demande d'enregistrer les séances non placées (vision, question 20, réponse contraire), une migration de plus sera à réserver.
- Le **jeu de données** n'est pas stocké : il est calculé à chaque lecture.

## 7. Sécurité, isolation et exigences produit

- **Droits** : tableau du § 4, tous d'ADM-01 ; 403 hors rôle, 404 hors portée (réponse 4) ; le serveur relit rôles et portée en base à chaque requête. Le rôle 9 exige la double authentification (A3).
- **Dernier mot du serveur (EP-14)** : le verdict du navigateur **n'écrit rien**. `lots` revalide chaque séance avec `validerAffectation`, y compris le verrou et la concurrence (`updatedAt`, version du jeu de données). L'évaluateur étant **le même code** des deux côtés, il n'y a pas de parité à tester : les **tests de caractérisation** de `validerAffectation` (étape 1) garantissent qu'il se comporte comme avant.
- **Données personnelles (loi 09-08)** : le jeu de données ne contient que noms, disponibilités et affectations utiles au verdict, **jamais coordonnées**. Il passe dans le navigateur de la personne autorisée seulement, sous les mêmes droits que la grille actuelle. **À soumettre à un avis juridique** : la durée de garde du journal des lots et son niveau de détail.
- **Isolation (EP-12)** : base par école choisie par le nom d'hôte ; un test vérifie qu'une séance d'une autre école est introuvable (404).
- **Journal** : qui a appliqué un lot, qui a verrouillé, qui a forcé, avec le numéro du lot. Le journal de sécurité actuel ne couvre aucun événement de planification : le plan ajoute ces événements à la **liste fermée** de `backend/services/journalSecurite.js` ou les écrit dans `HistoriqueAffectation` (à trancher en E3).
- **Charge** : un seul appel de lecture par vue et par semaine ; limiteur de débit ; mesure en E1.
- **EP-4** : chaque refus nomme la règle et propose une solution.
- **EP-11** : français, anglais et arabe dans les fichiers de texte (question 22).
- **EP-19** : `interaction` en import dynamique, chargé seulement sur la page ; le **poids du premier chargement** est mesuré et écrit dans la PR.
- **EP-13** : aucun envoi sortant nouveau.

## 7 bis. Ce que disent les études

Public d'abord : **le supérieur** (étape 3) — CM, TD, TP, groupes emboîtés, plusieurs campus (D4, M18). Rien ne teste le type d'établissement : le studio reste neutre pour le scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | 14, § 3 | **appliquée** | chaque refus affiche sa règle et sa raison (EDT-03) |
| M3 | 14, § 3 | **appliquée** | `lots` revalide ; forçage tracé |
| M18 | 14, § 3 | **appliquée** | hiérarchie de groupes et trajet entre campus dans le verdict ; carte par descendant |
| P-90 | 16, § 6 | **appliquée** | catalogue d'EDT-03, pas de seconde table |
| P-91 | 16, § 6 | **écartée ici** | l'écart au meilleur possible est la marge de MOT-14 ; le studio affiche l'écart **au publié** |
| P-93 | 16, § 6 ; RI-54 | **appliquée** | carte à confirmer, format partagé avec IAG-02 |
| P-96 | 16, § 6 | **écartée**, en attente | hors périmètre |
| 18, § 9.1 à 9.12 | étude 18 | **appliquées** | RI-50 à RI-59, tableau ci-dessous |
| 18, § 11 | étude 18 | **appliquée** | classement des commandes ; test de cinq planificateurs avant E4 |
| R17 | 14, § 2 | sans objet | MOT-09 |

### Les règles du studio, une par une

| Règle | Comment ce plan la tient | Étape |
|---|---|---|
| RI-50 | déplacer au glisser, au clavier, par clic puis clic, par « Déplacer vers… » | E3, E4 |
| RI-51 | verdict dans le navigateur, indicateur au-delà de 400 ms, mesure au 95e centile | E1, E2 |
| RI-52 | raison, ressource et solution d'EDT-03, annoncées en `role="status"` ; un test par raison | E2 |
| RI-53 | Ctrl+Z, Ctrl+Maj+Z, boutons visibles, historique de la session lisible | E3, E6 |
| RI-54 | réarrangement et assistant en cartes, **groupe que l'on garde, ajuste ou annule** ; « Appliquer » ; tout annuler laisse tout en place | E3, E7 |
| RI-55 | brouillon visible en permanence ; résumé avant publication | E6 |
| RI-56 | cinq commandes visibles au plus ; le reste dans « Plus », clic droit, Ctrl+K | E4 |
| RI-57 | panneau « À placer (n) » | E5 |
| RI-58 | cadenas, geste refusé avec sa raison | E5 |
| RI-59 | semaine inversée en arabe ; propriétés logiques dès E2 ; affichage complet avec UIX-04 | E2, UIX-04 |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : le studio est un outil du personnel ; le résultat publié se lit déjà affiché ou imprimé | — |
| **B. Connexion lente (Slow 3G) ou coupée** | le verdict se calcule **sur place** : une fois le jeu de données chargé, il ne dépend plus du réseau ; le lot se **conserve** dans la session si la connexion tombe ; « Appliquer » attend le retour du réseau ; le poids de la page et du jeu de données est mesuré et écrit dans la PR | parcours Playwright, réseau coupé en cours de lot ; mesure « Slow 3G » |
| **C. Ordinateur et projecteur, ou rien dans la salle** | la grille se projette ; le PDF par classe existe | — |

Aucun pays supposé : jours, créneaux, régimes, fériés et campus viennent de la configuration de l'école.

## 8. Tests

- **Caractérisation** : pour un jeu de séances couvrant **chaque code** de `validerAffectation`, le comportement **avant** la refonte est figé par un test ; il reste vert après. Le module partagé et le serveur sont **le même code** ; un test vérifie en plus que le navigateur et le serveur chargent les mêmes données pour la même séance.
- **Un test par raison** (RI-52) : chaque code bloquant affiche sa raison, sa ressource et sa solution.
- **Lots** : tout ou rien (une séance refusée n'écrit aucune autre) ; 409 si une séance a changé ou si la version du jeu est périmée ; aucune notification à l'application, une seule par personne à la publication ; forçage sans justification refusé ; séance hors portée refuse le lot ; lot inverse exact.
- **Droits** : un compte hors du rôle 9 reçoit 403 ; un objet hors portée, 404 ; direction en lecture sans « Appliquer ».
- **Lectures de l'enseignant** : un test par lecture du § 4 ; sur un mois **publié**, une séance déplacée non publiée est vue à son ancienne place et l'appel ne l'ouvre pas à la nouvelle date ; une séance nouvelle non publiée est absente de l'écran, de l'agenda, de l'appel et du quiz ; sur un mois **jamais publié**, tout est lu dans le travail ; « Mes classes » garde ses classes.
- **Notification** : « Appliquer » ne notifie personne ; « Publier » envoie **un message par enseignant**, avec **ses** changements seulement ; l'ancien enseignant d'une séance reprise est prévenu ; un enseignant sans changement ne reçoit rien ; `createAffectation` sur un mois **publié** publie la séance aussitôt et prévient l'enseignant **une seule fois** et les étudiants (décision B) ; sur un mois **jamais publié**, il prévient l'enseignant seul et ne publie rien (comportement d'aujourd'hui).
- **Hors du studio** (décision A) : `PUT` (déplacer, remplacer), `DELETE` et un report confirmé, sur un mois publié, **publient et notifient aussitôt** ; un test par geste, qui échoue si une étape d'EDT-09 les change.
- **Séance qui change de mois** (question 29) : publié vers jamais publié, jamais publié vers publié, publié vers publié ; pour chacun, ce que lisent l'écran, l'agenda et l'appel de l'enseignant avant et après chaque publication, la notification, l'avertissement à l'application et la liaison des deux mois dans le résumé.
- **« À placer »** : une séance `a_reprogrammer` sans demande s'y trouve et se place par une carte `placer` ; **avec demande**, « Placer… » appelle `reprogrammer` : la demande passe « à confirmer », l'enseignant est prévenu, **la séance ne bouge pas avant sa confirmation** et la demande ne reste pas bloquée ; une séance non placée par la génération se déduit du volume et disparaît une fois placée.
- **Retirer de la grille** : la carte `retirer` écrit `a_reprogrammer`, date et créneau d'origine gardés, **sans demande de report et sans notification** ; elle est refusée avec sa raison si une demande est en cours (en attente, à confirmer, à reprogrammer) ; la séance retirée se publie « reportée · date à venir ».
- **Verrou** : un geste, une génération et une carte de l'assistant respectent une séance verrouillée.
- **Régression** : `PUT /affectations/:id` garde son comportement (409, forçage, **publication et notification aussitôt**) ; `enregistrerSeance` sans transaction extérieure est inchangé.
- **Parcours Playwright** : glisser à la souris ; au doigt (tablette) ; au clavier ; clic puis clic ; toucher puis toucher (390 px) ; annuler trois gestes ; réseau coupé ; arabe en `dir="rtl"`.
- **axe-core** : studio, grille et mode déplacement ouverts, à 1 280 px et 390 px ; cibles (`target-size`).
- **Banc des temps** (`bench/studio/`) : verdict de survol, jeu de données, application d'un lot, sur les deux campus de `mesures.md` ; p50 et p95 ; écrit dans la PR.
- **Écran et réajustement (12 déc.)** : (a) les repères existent et **F6** parcourt les quatre zones dans l'ordre, le focus revient où il était ; (b) **chaque geste du tableau du § 4 se fait sans souris** (parcours Playwright) ; (c) un dépôt qui crée un conflit avec une autre séance donne **un groupe** : la carte principale + une carte réajustée avec sa raison, **aucune écriture** (compte de lignes avant et après), **aucune notification** ; (d) « Garder », « Ajuster », « Annuler » d'une carte et du groupe ; annuler une carte dont une autre dépend **la nomme** et recalcule ; (e) `Ctrl+Z` défait **le dépôt et son groupe en un pas** ; (f) un bloquant autre qu'un conflit entre séances **refuse le dépôt** avec sa raison et garde la séance saisie ; (g) **chaque exclusion** de la liste de l'E7 (passée, du jour, `realise`, `annule`, `a_reprogrammer`, appel commencé, hors portée, demande en cours, examen, changement d'enseignant) est testée ; (h) **les touches simples sont inactives hors de la liste du lot et dans un champ de saisie** ; (i) états vide, chargement et erreur de chaque zone ; (j) `dir="rtl"` ; (k) un dépôt, un survol et un réajustement **n'appellent aucun service externe** (client d'IA simulé : zéro appel) ; (l) axe-core sans violation sur la page, volet ouvert et fermé.
- **Glisser et suivi (12 déc.)** : (m) réduction des animations : aucune transition, séance à sa place ; (n) un refus ramène la séance à sa place **et** annonce sa raison ; (o) les indicateurs se mettent à jour à chaque pas, annoncés en `role="status"` ; (p) la barre de suivi compte les changements, avec origine et effet.

## 9. Étapes de livraison

Chaque étape est une PR de taille M au plus, avec sa fiche de session et **la grille de relecture d'écran** (`regles-interface.md`, § 9) dans sa description. **Aucun code avant : le visa du chef sur la vision et sur ce plan ; le lot c2 d'ADM-01 ; #391 ; EDT-03 fusionnée.**

1. **Caractérisation, mesure et contrat** (M) : **tests de caractérisation de `validerAffectation`**, puis module partagé (squelette) et refonte de `validerAffectation` pour l'appeler, `semaine.js`, banc `bench/studio/` ; mesure du verdict et du jeu de données ; **les seuils autres que 400 ms et le poids maximal sont écrits ici**. Si les tests montrent que la refonte dépasse une étape M, repli sur un second module avec test de parité.
2. **Verdict et raisons** (M) : page du studio en lecture, trois états sur la grille, raisons d'EDT-03, textes en trois langues, propriétés logiques.
3. **Glisser, lot, « Appliquer »** (M, **après l'étape 9**) : `interaction` en import dynamique, lot, annuler et refaire, `lots.js`, sans publication ; **rangée d'indicateurs recalculée à chaque pas** et **barre de suivi** (compte, annuler, tout vider, appliquer).
4. **Clavier, « Déplacer vers… », tactile** (M) : couche clavier, `role="status"`, clic puis clic, toucher puis toucher, palette, axe-core.
5. **« À placer » et verrou** (M, **migration du verrou seule**) : colonnes, `verrou.js`, `aPlacer.js`, cartes `placer` et `retirer`, proposition de date par `reprogrammer`, panneau, cadenas, génération qui respecte le verrou.
6. **Historique, annulation d'un lot, écart au publié, résumé de publication** (M) : lot inverse, journal des lots, point « publier ».
7. **Réarrangement local** (M, **avant l'étape 5** : réponse du chef du 12 déc., question 35) : `local.js`, cartes avant et après, **groupe et marque `revue`**, gestes Garder, Ajuster, Annuler, exclusions de la liste de l'E7 (question 33). **Sans verrou ni « À placer »** : l'exclusion « verrouillée » est sans objet tant que l'étape 5 n'existe pas ; une séance que le réarrangement ne peut pas placer **reste où elle est et sa raison s'affiche** (elle n'est pas envoyée dans « À placer », qui n'existe pas encore).
8. **Noyau** (M, après MOT-14 E4) : même contrat branché sur `Deplacements`, mesuré.
9. **Lectures de l'enseignant et notification à la publication** (M) : `seancesDeLEnseignant.js` (règle par séance, question 29), les lectures du § 4, **`createAffectation` qui publie aussitôt et prévient sur un mois publié (décision B)** ; `updateAffectation`, `deleteAffectation` et les reports **ne changent pas** (décision A) ; la notification des enseignants (**un message par enseignant**) branchée sur la publication actuelle (`publierEdtDuMois`). Le résumé par (filière, mois) de `publication.js` vient avec l'étape 6. **À faire avant l'étape 3** (donc avant la 6) : tant qu'elle manque, « Appliquer » écrirait sans notifier alors que l'enseignant lit encore le travail, et son emploi du temps et son appel changeraient sans qu'il en soit prévenu. Numérotée 9 pour garder les références des autres plans. Elle ne dépend pas du verdict et peut avancer pendant l'étape 2.

**Ordre d'exécution : 1, 2, 9, 3, 4, 7, 5, 6, 8** (chef, 12 déc. : le réarrangement passe avant « À placer » et le verrou). Aucun code d'« Appliquer » (étape 3) avant que l'étape 9 soit fusionnée.

**Ordre complet du studio** (avenant d'après nOS, § 9, complété par l'[étude des options de nOS](edt-09-options-nos.md), § 6, visée le 23 déc.) : 1, 2, 9, 3, 4 (**+ M6** : échanger deux séances, plein écran), N-a (**+ M1** : regrouper par module), 7, 5, 6, N-b (**+ M2** : ce qui débloque le plus, « Ignorer »), MOT-13c c1 et c2, N-c, G1 (**+ M3** : résumé avant le calcul), G2 (**+ M4** : charges et occupation), G3, N-d, N-e, report avec groupe (IAG-02), **N-g** (exporter et imprimer), N-f ; puis l'essai ; 8 quand MOT-14 E4 est fusionnée ; l'assistant quand le modèle prévu par QJE-07 est posé. Les étapes N-a à N-g, leurs ajouts et leurs routes sont décrits dans l'[avenant](edt-09-avenant-nos.md), § 9.

**Le plus petit premier pas codable** (étape 1, découpée ; aucune interface, aucun changement de comportement) :

| | |
|---|---|
| **Objectif** | figer ce que fait `validerAffectation` pour les trois conflits que le studio réajuste, puis poser le module pur qui les évalue, **sans rien changer pour les écrans actuels** |
| **Fichiers créés** | `backend/tests/studio-planification/caracterisation-valider-affectation.test.js` ; `shared/planning/verdict/index.js` ; `shared/planning/verdict/conflits.js` (conflit d'enseignant, de groupe et de salle sur un jeu de séances en mémoire) ; `backend/tests/studio-planification/verdict-conflits.test.js` |
| **Fichier modifié** | aucun dans cette PR (`validerAffectation` n'appelle le module qu'à l'étape suivante, après les tests de caractérisation complets) |
| **Tests** | (1) **caractérisation** : pour chacun de `conflit_enseignant`, `conflit_groupe`, `conflit_salle`, un cas qui le déclenche et un cas voisin qui ne le déclenche pas, sur `validerAffectation` **telle qu'elle est** ; (2) **parité** : sur les mêmes jeux, `shared/planning/verdict` rend **les mêmes codes** ; (3) un créneau qui touche deux séances donne **deux violations**, pas une ; (4) aucune lecture de base dans le module (il reçoit un jeu de données) |
| **Hors de cette PR** | les autres codes, `semaine.js`, le banc, la page, le réajustement : suivent dans l'étape 1, puis 2 |
| **Mesure à écrire** | durée du verdict d'un créneau sur un jeu de la taille d'une filière (seuil de 400 ms au 95e centile, RI-51) |

Ce pas est **d'abord un filet de tests** : s'il échoue sur du code existant, c'est que le comportement actuel n'est pas celui que décrit le plan, et le plan se corrige avant tout code.

## 10. Risques et retour arrière

- **La refonte de `validerAffectation` casse un comportement** : tests de caractérisation d'abord, un par code ; repli sur un second module avec test de parité.
- **Une lecture de séance échappe à la règle** : la revue du § 4 porte sur les fichiers qui nomment `id_user_enseignant` et n'est pas exhaustive ; chaque lecture a son test, et la liste se complète au code (vision, question 23).
- **Séance commune à deux filières** dont une seule est publiée : l'enseignant voit la ligne publiée ou le travail selon le mois de **ses** classes ; le studio le signale à la publication.
- **Séance qui change de mois** : règle de la ligne publiée (question 29) ; le cas « jamais publié vers publié » cache la séance à l'enseignant jusqu'à la publication, d'où l'avertissement à l'application et la notification « nouvelle séance » à la publication.
- **Un écran actuel touche une séance qui porte un changement du studio non publié** : `publierSeance` écrirait la séance telle qu'elle est maintenant, changement du studio compris. **Question 30 au chef** ; un test garde la réponse retenue.
- **Écran actuel et studio sur la même séance** : « À placer » ne propose jamais une séance avec demande de report en cours autrement que par `reprogrammer` (question 28).
- **Le jeu de données est trop lourd** : mesuré en E1 ; chargement par vue au besoin.
- ~~**FullCalendar ne tient pas le clavier à un seul arrêt**~~ : levé le 23 déc. ; l'essai l'a confirmé et le chef a choisi une grille propre en CSS (question 20).
- **EDT-10 n'est pas là** : le studio appelle un point « publier » unique, qu'EDT-10 complète.
- **ADM-01 pas branché** : le plan commence après son lot c2.
- **Lot appliqué en partie** : exclu par la transaction ; test dédié.
- **Retour arrière** : une page, les routes du studio, un module partagé, trois colonnes nullables. Retirer la page et les routes suffit ; les séances écrites restent valides et les colonnes de verrou sont ignorées.

## 11. Hors périmètre

- Scénarios côte à côte (P-96).
- Le solveur et le noyau eux-mêmes (MOT-14) ; l'exposition du noyau en REST.
- La génération vue de l'utilisateur et le contrôle « Prêt à générer ? » : [plan à part](generation-vue-utilisateur.md).
- Les contraintes de génération (MOT-13c) et l'assistant en langage naturel (IAG-02).
- L'arabe affiché de droite à gauche et la police arabe (UIX-04).
- La lecture libre de l'historique (route désactivée) ; le déplacement d'examens et de réservations (question 24).
