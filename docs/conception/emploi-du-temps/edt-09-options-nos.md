# EDT-09 · Les options de nOS, une par une, et ce qu'il manque au studio

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09 (studio de planification), avec [IAG-02](../ia/iag-02-assistant-planification.md), MOT-13c et la [génération vue de l'utilisateur](generation-vue-utilisateur.md) |
| Branche | `etude/edt-09-options-nos`, depuis `origin/main` (`71a07faf`) ; dossier `travaux-planner\edt-09-options-nos` |
| Demande | chef, 23 déc. 2026 : « le studio doit offrir les mêmes options que nOS, dans le style de Planner » ; rien ne se copie de nOS |
| Rédigé par | session Claude Code, le 23 déc. 2026 |
| Plans qu'il complète | [vision](studio-planification.md), [EDT-09](edt-09-studio-planification.md) et son [avenant d'après nOS](edt-09-avenant-nos.md), tous visés le 21 déc. ; [plan de travail d'E2](edt-09-e2-plan-travail.md) |
| État | **étude visée par le chef le 23 déc. 2026 à 1 h 33, avec toutes ses propositions (Q1 à Q15)**, après la relecture du coordinateur. Aucun code. Aucune branche de code touchée (E2, E9, I2, contributions de RLufwa) |

**Règle du dépôt public.** Ce document décrit les options de nOS **avec nos mots** : ce qu'un planificateur peut y faire, jamais comment c'est écrit ou dessiné. Il ne contient ni capture, ni vidéo, ni image, ni phrase, ni libellé d'écran de nOS. Le relevé détaillé, avec ses renvois aux pages et aux minutes, reste **hors du dépôt** (`travaux-planner\etudes-hors-depot\nos-studio\releve-nos-studio.md`). Les dessins ci-dessous suivent la charte de Planner (`shared/charte/`, [DESIGN.md](../../../DESIGN.md)) et les [règles d'interface](../../plan/regles-interface.md).

## 0. En bref

- **69 options** relevées chez nOS, sur seize écrans ou zones (§ 3).
- **9 sont déjà faites** sur `main` sans rien de plus à prévoir (règles en phrases, contradictions entre règles, marge annoncée, génération arrêtable, bilan par contrainte…) ; **Planner a déjà un écran ou un service pour 33 options** en tout, souvent hors du studio.
- **43 sont prévues** par un plan visé (E2 à E9, N-a à N-f, G1 à G3, MOT-13c c1 et c2, IAG-02).
- **8 sont écartées** pour une raison écrite (plusieurs écoles sous un compte, mémoire de l'IA sur la personne, contenu montré au seul survol, modes de génération différés…).
- **9 manquent** et ne sont dans aucun plan. Elles se rangent en **7 manques** (M1 à M7) : **une étape nouvelle** (N-g, export et impression), **des ajouts à des étapes existantes** (N-a, N-b, E4, G1, G2) et un report à ADM-03, sans migration nouvelle (§ 5).
- Les étapes de l'avenant (N-a à N-e) n'avaient pas leurs **routes du serveur** : elles sont écrites au § 5.8.
- **15 questions** au chef, chacune avec sa proposition (§ 7). Aucune ne bloque E2, E9 ni I2.

## 1. Sources et limites

| Source | Ce qu'elle donne | État au 23 déc. |
|---|---|---|
| Relevé hors dépôt du 20 déc. (`etudes-hors-depot\nos-studio\`) | écran par écran, à partir de la transcription de la vidéo de démonstration et des pages publiques de nOS, avec leurs descriptions écrites des vidéos | lu en entier |
| Étude 20 (#447, branche `etude/analyse-ux-nos`) | mise en page et système visuel, lus sur les miniatures de la vidéo | lue par le relevé |
| `G:\usenos` : `index.html` (analyse), `pages.html` (75 pages), `medias.html` (48 vidéos, 168 visuels) | tout ce qui demande l'image | **non lu : le disque n'est pas branché sur le poste le 23 déc.** |
| Captures du chef, `docs/studio schedule example/` | ce que le chef a retenu | **dossier absent du poste le 23 déc.** (ni dans le dépôt principal, ni dans les dossiers de travail) |
| Code de `main` (`71a07faf`) | ce que Planner a déjà | lu pour chaque ligne « Fait » |

**Conséquence.** L'inventaire est complet pour ce que décrivent les pages publiques et la vidéo. Ce que seules les images montreraient (orientation du tableau, retour pendant un glisser, contenu d'une ligne des changements, téléphone, thème sombre) reste marqué **[à confirmer]**, comme dans l'avenant (§ 11). La question Q1 propose la suite quand le disque et les captures reviennent.

**Une différence de fond, rappelée.** nOS bâtit une grille annuelle par période pour le secondaire et place des élèves selon leurs vœux. Planner bâtit des séances datées du supérieur (CM, TD, TP, groupes emboîtés, plusieurs campus), publiées par filière et par mois. Le mode de nOS **sans vœux d'élèves** est le plus proche : c'est lui qui sert de référence quand les deux modes diffèrent.

## 2. Comment lire l'inventaire

Chaque option a un numéro (I-01 à I-69), dit avec nos mots, puis trois colonnes :

- **Planner a déjà** : **Fait**, avec le fichier de `main` qui le prouve ; ou « rien ».
- **Le plan prévoit** : l'étape d'un plan visé qui la porte (E2 à E9 d'EDT-09, N-a à N-f de l'avenant, G1 à G3, c1 et c2 de MOT-13c, étapes d'IAG-02).
- **Manque** : ce qui n'est dans aucun plan (**M1** à **M7**, repris au § 5), ou **Écarté** avec sa raison.

## 3. Inventaire écran par écran

### 3.1 Accueil de la planification

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-01 | quatre étapes du métier dans l'ordre, chacune avec son état | rien (le menu mène à des écrans séparés) | N-e : quatre cartes Recueillir, Construire, Résultats, Retoucher, **état chiffré** | — |
| I-02 | les notes du jour listées à l'accueil, une note ramène à l'endroit où elle a été posée | rien | N-d et N-e | — |
| I-03 | reprendre là où l'on s'était arrêté | rien | N-e (« Reprendre : studio, mardi 12 janvier, vue Salles ») | — |
| I-04 | des raccourcis qui s'ouvrent au survol d'une carte [à confirmer] | rien | — | **Écarté** : un contenu montré au seul survol est interdit (RI-38) ; chaque carte porte ses liens visibles |

### 3.2 Démarrage et import

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-05 | partir de l'année passée (niveaux qui montent, sortants retirés) | rien | passage d'année d'ADM-06, étape 7, **hors de l'essai** | — |
| I-06 | importer un fichier en voyant ce qui a été lu **avant** que rien n'entre | import d'ADM-03 (lecture puis écriture, sans écran de revue commun) | — | **M7** (à reporter dans ADM-03, Q10) |
| I-07 | le seul désaccord entre le fichier et les réglages est nommé et tranché | rien | — | **M7** |
| I-08 | se connecter au logiciel de vie scolaire de l'école | synchronisation Odoo d'ADM-03b (lot à part) | — | hors du studio |

### 3.3 Classeur des données

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-09 | un classeur à onglets (enseignants, salles, cours, groupes, périodes) | **Fait**, en écrans séparés : salles, campus, enseignements, groupes, disponibilités, calendrier (`frontend/src/App.jsx:222`, `:426`, `pages/gestion/Campus.jsx`, `pages/gestion/Calendrier.jsx`) | Recueillir (N-e) : une page d'état qui y renvoie | **Écarté** comme écran de saisie : les écrans existent (avenant, § 5) |
| I-10 | l'état de chaque lot de données (prêt, à compléter) | rien | N-e, temps 1 | — |

### 3.4 Contrôle avant calcul

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-11 | le titre compte ce qui bloque, puis passe à « prêt, un point à savoir » | contrôles **côté serveur** sans écran avant le lancement (`backend/services/moteur/contraintes/avantGeneration.js`, `manquesDePlace`) | G1 | — |
| I-12 | une action sur chaque ligne | rien | G1 | — |
| I-13 | un plafond annoncé avant le calcul (« au plus tant ») | **Fait** dans la configuration : la marge du moteur (`frontend/src/components/configuration/SectionMarge.jsx`, `margeAffichage.js`) | G1 la reprend en tête du contrôle | — |
| I-14 | un résumé de ce qui va être calculé (combien, quoi, avec quelles hypothèses) avant le lancement | `LancementGeneration.jsx` : période et filières seulement | — | **M3** |

### 3.5 Règles du calcul

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-15 | une règle se lit en langue courante | **Fait** : phrases des contraintes (`backend/services/moteur/contraintes/phrases.js`, `frontend/src/components/configuration/phrases.js`) | onglet Règles du studio (N-c) | — |
| I-16 | ferme ou préférence | **Fait** : plage interdite (bloquante), plage à éviter (avertissement) (`gabarits.js`) | N-c nomme « obligatoire » et « préférence » | — |
| I-17 | dire qu'une règle en contredit une autre | **Fait** : `backend/services/moteur/contraintes/contradictions.js`, appelé par `POST /api/moteur/contraintes/verifier` | — | — |
| I-18 | dire qu'une règle contredit l'emploi du temps actuel (« ce cours est déjà là ») | aperçu sans compte des séances (`FenetreApercu.jsx`, `useApercu.js`) | c2 (effet chiffré), N-c | — |
| I-19 | voir **qui** une règle couvre avant de bouger quoi que ce soit | aperçu existant | c2 : nombre et liste des séances touchées | — |
| I-20 | modifier une règle | rien (retirer, puis ajouter) | c1 | — |
| I-21 | suspendre puis reprendre une règle | rien | N-c : liste « Retirées » et « Reprendre », sans migration | — |
| I-22 | écrire une règle en phrase libre, traduite par l'IA | rien | MOT-13d, après QJE-07 | — |
| I-23 | des règles de charge d'enseignant (au plus N d'affilée, une plage libre, une pause sans service, une plage commune à deux enseignants) | six modèles (`gabarits.js`) : plafond par jour, plage interdite, à éviter, moment de la journée, répartition, ensemble ou séparé | MOT-13c c3, **en attente de la question 12** | candidats à donner au chef (Q9) |

### 3.6 Générer

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-24 | lancer le calcul sur une période et un périmètre | **Fait** (`components/generation/LancementGeneration.jsx`) | G1 ajoute « garder les séances verrouillées » | — |
| I-25 | suivre la progression et arrêter en gardant la meilleure solution | **Fait** (`AttenteGeneration.jsx`, `POST /sessions/:id/arreter`) | — | — |
| I-26 | plusieurs objectifs de calcul, comparés | un seul objectif | — | **Écarté** : différé après l'essai (N10) |
| I-27 | un calcul plus long en arrière-plan, proposé seulement s'il fait mieux | rien | — | **Écarté** : différé avec I-26 (Q15) |
| I-28 | une animation d'attente | progression en étapes | — | **Écarté** : notre calcul dure 86 à 227 s ; une animation décorative n'aide pas et gêne en mouvement réduit |

### 3.7 Résultats

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-29 | quatre indicateurs en rangée | rien | G2 (N3 : séances placées, conflits, enseignants dans leur charge, changements non publiés) | — |
| I-30 | pourquoi des séances n'ont pas de place, causes groupées et comptées | **Fait** côté serveur : explications d'EDT-03 (`GET /api/generation-automatique/sessions/:id/explications`, catalogue de 38 motifs) | G2 : groupes par cause, avec action | — |
| I-31 | une seule raison par échec, la première vérification qui échoue | catalogue d'EDT-03 | G2 (avenant, § 4.3) | — |
| I-32 | ce que le calcul a décidé, règle par règle | **Fait** : bilan par contrainte (`RapportGeneration.jsx`) | — | — |
| I-33 | des chiffres par ressource : charge des enseignants, occupation des salles | **Fait hors des résultats** : suivi des enseignants (`GET /api/suivi/enseignants`), occupations (`services/planning/occupations.js`) | — | **M4** |
| I-34 | ouvrir la fiche d'un cas depuis les résultats | `ExplorerEmplois.jsx` (emplois par classe) | G3 : « Ouvrir dans le studio » ; N-b : onglet Séance | — |
| I-35 | un bandeau d'avertissement avant de partager | rien | G2 et § 4.8 de l'avenant | — |

### 3.8 Studio : le tableau

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-36 | toutes les séances d'un jour, une ligne par salle, par enseignant ou par groupe | semaine d'une entité en lecture seule (`components/emploi-du-temps/EnhancedTimetable.jsx`) | N-a | — |
| I-37 | regrouper aussi par cours (module) | rien | — | **M1** (Q3) |
| I-38 | filtrer par département et par niveau | filtres groupe, enseignant ou campus entier (`EmploiDuTempsAdmin.jsx:82-118`) | N-a : filtre de portée (campus, filière, niveau) | — |
| I-39 | glisser une séance | rien (`interaction` installé, jamais importé) | E3 | — |
| I-40 | savoir **avant** la dépose si la case est libre | rien | E2 (verdict à trois états, icône et mot, 400 ms) | — |
| I-41 | une phrase après la dépose : où, conflit ou non, qui est dérangé, compte des changements | rien | N-a (message en `role="status"`) | — |
| I-42 | une séance en conflit se voit sur le tableau | page Conflits, après coup (`pages/gestion/Conflits.jsx`) | E2 : signe et mot sur la carte | — |
| I-43 | déplacer sans glisser (clavier, toucher puis toucher) | rien | E2 (navigation), E4 (déplacement) | — |
| I-44 | annuler, refaire [à confirmer chez nOS] | rien | E3 | — |
| I-45 | échanger deux séances | rien | listé dans « Plus » par la vision (§ 3.15), **dans aucune étape** | **M6** (Q14) |

### 3.9 Studio : les problèmes

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-46 | une liste de problèmes classée par cause, avec actions rapides | page Conflits (`Conflits.jsx`) ; séances à vérifier (`GET /api/suivi/seances-a-verifier`) | N-b (onglet Problèmes, calcul « À signaler » sans IA) | — |
| I-47 | le détail par sous-groupes, chacun avec son pourquoi | rien | N-b | — |
| I-48 | plusieurs corrections par problème | assistant de créneaux, remplaçants, relogement (`imprevuRoutes.js`) | N-b : créneaux possibles, réajuster, dédoubler, choisir un enseignant, demander une disponibilité | — |
| I-49 | ignorer un problème | rien | N-b (« Ignorer », grisé, « Ignoré par X ») **sans dire où c'est gardé** | **M2** (Q6) |
| I-50 | ce qui rapporte le plus : les corrections classées par ce qu'elles débloquent | rien | cas 5 d'IAG-02 (« conseil »), **avec l'assistant seulement** | **M2** (Q5) |

### 3.10 Studio : la fiche d'une séance

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-51 | chercher une séance, un groupe, un enseignant, une salle | liste paginée des séances (`pages/gestion/Affectations.jsx`) | N-b (recherche de l'onglet Séance) ; Ctrl+K (E4) | — |
| I-52 | pourquoi elle ne tient pas | refus après l'envoi (`ViolationsDialog.jsx`) | N-b, raisons d'EDT-03 | — |
| I-53 | toutes les façons de la placer, l'une recommandée avec sa raison | créneaux possibles sans recommandation (`AssistantCreneauxDialog.jsx`, `services/planning/assistant.js`) | N-b (critères du cas 1 d'IAG-02, `comparer.js`, **à écrire** à l'étape 3 d'IAG-02) | — |

### 3.11 Studio : règles et ajouts

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-54 | poser une règle depuis le studio ; seules les séances qui la violent bougent | rien | N-c : « Réajuster ces séances » (E7) | — |
| I-55 | une séance qui ne peut pas être replacée est **nommée avant** qu'on garde | rien | N-c, E7 (groupe « à vérifier ») | — |
| I-56 | ajouter une section (ici : dédoubler un groupe) | rien | N-c | — |
| I-57 | ajouter un enseignant à l'emploi du temps | rien | N-c : **choisir** un enseignant existant pour un enseignement qui n'en a pas | **Écarté pour l'essai** : créer un enseignant ou un poste « à pourvoir » sort du studio (Q7) |
| I-58 | ajouter une séance de plus | rien | N-c (carte `placer`) | — |

### 3.12 Changements en attente

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-59 | les changements attendent jusqu'à « appliquer », l'envoi aux personnes est une étape à part | rien dans un studio ; hors studio, publication par filière et par mois (`components/edt/PublicationMois.jsx`) | E3 (lot), E6 et E9 (publication, une notification par personne) | — |
| I-60 | compte des changements, tout appliquer, tout annuler | rien | E3, § 4.5.6 de l'avenant | — |
| I-61 | une ligne par changement : avant, après, origine, effet ; en annuler une seule [à confirmer chez nOS] | rien | E3, E7 (champ `effet`) | — |

### 3.13 L'assistant

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-62 | dire en mots ce qui a changé ; plusieurs étapes sur une seule proposition | **Fait en partie** : contrat des données, intentions, pseudonymisation, envoi sans transaction (`backend/services/assistantPlanification/`, I1) | IAG-02 étapes 3 à 10 | — |
| I-63 | « et si » sur une copie | rien | IAG-02 (`etSi.js`, en mémoire) | — |
| I-64 | joindre un courriel, un tableur, un PDF **ou une image** | rien | IAG-02 étape 9 : texte, PDF, DOCX, tableur ; **pas d'image** | **Écarté** pour l'image (Q8) |
| I-65 | ce que l'IA retient de la personne, réglable | — | — | **Écarté** : rien n'est gardé (IAG-02, q.11) |

### 3.14 Scénarios et versions

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-66 | des copies de l'emploi du temps comparées côte à côte ; revenir à une version | **Fait en partie** : versions de génération, activer et revenir en arrière (`GET /snapshots`, `POST /snapshots/:id/activate`, `/rollback` ; `VersionsGeneration.jsx`) | historique des lots (E6) ; comparer : **différé** (N10, P-96) | **Écarté** pour l'essai |

### 3.15 Export, impression et envoi

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-67 | exporter ce que l'on voit (tableur, CSV, PDF), imprimer | **Fait hors du studio** : PDF par classe et par mois (`components/edt/DocumentEdtMois.jsx`, EDT-04), agenda exporté (`services/calendrier/ics.js`), `vacataires.csv` (`suiviRoutes.js`) | besoin 2 du chef : « export » dans la barre haute, **hors des étapes, à ouvrir** (EDT-09, § 4) | **M5** (Q2) |

### 3.16 Confort et réglages

| N° | Option | Planner a déjà | Le plan prévoit | Manque |
|---|---|---|---|---|
| I-68 | notes, signets, cochés « fait » ; thème sombre ; plein écran ; téléphone ; plusieurs campus avec trajet | **Fait** : thème clair et sombre du site (`frontend/src/design-system/themeCharte.js:19`), trajet entre campus dans le verdict (`trajet_campus`, `affectationRules.js`), campus (`pages/gestion/Campus.jsx`) | notes et signets : N-d ; plein écran et mouvement réduit : E4 (besoin 9) ; écran étroit : vision § 3.14 et avenant § 4.5.1 | **plein écran : M6** (rien n'en dit le geste, Q12) |
| I-69 | plusieurs écoles sous un compte | une école par installation | — | **Écarté** (D-01, 7 déc.) |

## 4. Bilan

Un seul état par option, le plus avancé qui la couvre entièrement :

| État | Nombre | Options |
|---|---|---|
| **Fait** sur `main`, rien de plus à prévoir | 9 | I-08 (hors du studio), 09, 13, 15, 16, 17, 24, 25, 32 |
| **Prévu** par un plan visé | 43 | toutes les autres lignes sans « Manque » ni « Écarté » |
| **Écarté**, avec sa raison | 8 | I-04, 26, 27, 28, 57, 65, 66, 69 (et l'image d'I-64) |
| **Manque**, dans aucun plan | 9 | I-06 et 07 (M7), 14 (M3), 33 (M4), 37 (M1), 45 (M6), 49 et 50 (M2), 67 (M5) ; plus le plein écran d'I-68 (M6) |

**Planner a déjà un écran ou un service pour 33 options** (colonne « Planner a déjà » remplie, souvent hors du studio, que le plan reprend ou complète) : I-06, 08, 09, 11, 13, 14, 15, 16, 17, 18, 19, 23, 24, 25, 28, 30, 31, 32, 33, 34, 36, 38, 42, 46, 48, 51, 52, 53, 59, 62, 66, 67, 68. I-26 (« un seul objectif ») et I-69 (« une école par installation ») n'y comptent pas : ils disent une limite, pas une option.

Ce qui manque est petit à côté de ce qui est prévu : **le travail du studio est d'abord de coder les plans visés**. Les manques tiennent sans migration nouvelle.

## 5. Ce qui manque, rangé en étapes du studio

| Manque | Ce qu'il faut | Étape qui le porte | Migration |
|---|---|---|---|
| **M1** | regrouper le tableau du jour par **module** | ajout à **N-a** | non |
| **M2** | « Ce qui débloque le plus » dans Problèmes, **sans IA** ; « Ignorer » gardé | ajout à **N-b** ; « Ignorer » gardé par la table de **N-d** | non (la table de N-d est déjà visée) |
| **M3** | un résumé de ce qui va être calculé, au-dessus de « Générer » | ajout à **G1** | non |
| **M4** | charges des enseignants et occupation des salles dans Résultats | ajout à **G2** | non |
| **M5** | exporter et imprimer la vue du studio | **N-g, étape nouvelle** | non |
| **M6** | échanger deux séances ; plein écran | ajout à **E4** | non |
| **M7** | import revu avant d'entrer, désaccord nommé | **à reporter dans ADM-03** (hors du studio) | à voir dans ADM-03 |

Chaque dessin suit les règles du studio déjà visées : **une seule action pleine par zone**, **icône et mot** pour chaque état (RI-20), cibles de **24 px** dans les cases et **44 px** pour les actions, textes en **français, anglais et arabe** (RI-28), **propriétés logiques** et `dir="rtl"` (RI-41, RI-59), **une seule** zone `role="status"` par page (plan de travail d'E2, § 6), aucun raccourci d'une touche hors d'un composant (WCAG 2.1.4), **aucun mouvement** sous `prefers-reduced-motion: reduce`.

### 5.1 M1 · Regrouper par module (ajout à N-a)

| | |
|---|---|
| **Geste** | « Regrouper par » gagne une quatrième valeur, **Modules**, après Salles, Enseignants, Groupes. Une ligne par module de la portée (« Réseaux · L2 · 3 séances ce jour ») ; ses séances du jour s'y placent, chacune avec son groupe, sa salle et son enseignant |
| **Pourquoi** | vérifier d'un coup d'œil qu'un module a bien son CM avant ses TD, ou qu'il n'a pas deux séances au même créneau dans deux groupes qui partagent un enseignant |
| **Route** | aucune : le tableau du jour lit le jeu de la semaine (`GET /api/studio-planification/semaine`) et ses libellés (plan de travail d'E2, question 4) ; le module est déjà dans chaque séance |
| **États** | vide : « Aucun module n'a de séance ce jour dans votre portée. » ; le reste comme N-a |
| **Clavier et lecteurs d'écran** | comme N-a : un arrêt de tabulation, flèches haut et bas entre lignes ; l'en-tête de ligne est un `rowheader` qui dit le module et son compte |
| **320 px** | comme N-a : la liste des créneaux d'**un** module choisi |
| **Test** | la même séance apparaît une fois par regroupement ; les quatre regroupements donnent le même nombre de séances |

### 5.2 M2 · Ce qui débloque le plus, et « Ignorer » gardé (ajout à N-b)

**Ce qui débloque le plus.** En tête de l'onglet Problèmes, une section repliable **« Ce qui débloque le plus »** : les **trois** corrections qui règlent le plus de séances, chacune avec son compte et son coût, calculées par le serveur **sans modèle d'IA**. Exemples : « Demander une disponibilité à M. Valmont le jeudi matin · débloque 4 séances » ; « Dédoubler le groupe TD2 · débloque 3 séances, crée 1 groupe » ; « Libérer la salle B12 le mardi · débloque 2 séances, déplace 1 réservation ». Chaque ligne a son bouton, le même que dans le détail du problème. **Elle marche pendant l'essai, sans l'assistant** ; l'assistant la lira plus tard pour répondre « que faire en premier ? » (cas 5 d'IAG-02).

| | |
|---|---|
| **Calcul** | pour chaque problème ouvert, les corrections que N-b sait déjà proposer, rejouées **en mémoire** par l'évaluateur unique (`shared/planning/verdict/`) : séances qui deviennent placables, séances déplacées, ressources ajoutées. Tri : séances débloquées, puis le moins de séances déplacées. Même calcul contrefactuel que le cas 3 d'IAG-02 (« la disponibilité qui débloque ») |
| **Route** | `GET /api/studio-planification/problemes?portee=&semaine=` rend la liste **et** le bloc `leviers` (trois au plus) ; `planning.lire`, portée du compte |
| **Ignorer** | `POST /api/studio-planification/problemes/:cle/ignorer` et `DELETE …/ignorer` ; la ligne passe en bas, grisée, « Ignoré par X, le 12 janv. », et se rétablit d'un geste. **Où c'est gardé** : dans la table de N-d (`NotesPlanification`, cible `probleme`), avec **une troisième valeur de `nature`, `ignore`**, à côté de `note` et `signet` (avenant, § 4.7) : la migration de N-d la prévoit dès sa création, donc **sans migration de plus**, mais l'avenant § 4.7 se corrige d'une ligne avant que N-d écrive sa migration ; avant N-d, dans la session du navigateur seulement (Q6) |
| **États** | chargement : squelette de trois lignes, `aria-busy` ; vide : la section ne s'affiche pas ; erreur : « Le calcul de ce qui débloque n'a pas abouti. » + « Réessayer », la liste des problèmes reste utilisable |
| **Clavier** | la section est un bouton de repli (`aria-expanded`) puis une liste ; Entrée sur une ligne lance son action ; aucun raccourci propre |
| **Lecteurs d'écran** | chaque ligne se lit « correction, compte, coût, action » ; le résultat d'une action s'annonce dans la barre d'état |
| **320 px** | une colonne ; le coût passe sous le titre |
| **Mesure** | durée du calcul des leviers sur le jeu de 12 000 étudiants du banc (`bench/studio/`), écrite dans la PR de N-b |

### 5.3 M3 · Résumé avant le calcul (ajout à G1)

Au-dessus du bouton « Générer », une ligne **toujours visible**, sans fenêtre de confirmation (RI-07) : « Calcul de la période du 6 janvier au 28 février, filières L2 et L3 : 412 séances à placer, 38 séances verrouillées gardées, environ 3 minutes. » La durée annoncée vient des mesures du moteur pour la taille du problème ; sans mesure, la ligne dit « durée inconnue pour cette taille ». **Aucune route nouvelle** : G1 lit déjà la préparation (`etatPreparation`, contrôles de place). Clavier et lecteurs d'écran : un paragraphe lié au bouton par `aria-describedby`. 320 px : la ligne passe sur trois lignes, le bouton reste plein écran en largeur.

### 5.4 M4 · Charges et occupation dans Résultats (ajout à G2)

Sous les quatre indicateurs et les causes, deux tableaux repliés : **charge des enseignants** (heures de la semaine type, plafond, écart, trié par l'écart le plus grand) et **occupation des salles** (taux par créneau et par type de salle). Chaque ligne a « Voir dans le studio » (le tableau du jour, regroupé par enseignant ou par salle, sur ce jour). **Routes** : `GET /api/suivi/enseignants` (existe) et une lecture des occupations sur la période du résultat, ajoutée à `GET /api/generation-automatique/sessions/:id` (champ `occupation`, sans route nouvelle). Les deux tableaux sont de vrais `table` avec en-têtes, triables au clavier (bouton dans l'en-tête, `aria-sort`) ; à 320 px, ils défilent horizontalement (RI-23, seule exception permise).

### 5.5 M5 · N-g, exporter et imprimer depuis le studio (étape nouvelle)

| | |
|---|---|
| **Ce qu'elle fait** | « Plus › Exporter » et la palette (« Exporter la vue ») : la **vue en cours** (tableau du jour, ou semaine d'une entité, avec ses filtres) en **tableur** (`.xlsx`), en **CSV** ou **à l'impression**. Les changements non appliqués sont **exclus** par défaut ; une case « Inclure les changements en attente » les ajoute, marqués dans une colonne « État » |
| **Ce qu'elle ne fait pas** | elle **n'envoie rien à personne** : envoyer, c'est « Publier ». Le PDF officiel par classe reste celui d'EDT-04 (`DocumentEdtMois.jsx`), auquel l'écran renvoie (« Le document d'une classe pour le mois se fait depuis Publier ») |
| **Route** | **aucune** : le fichier se construit **dans le navigateur** à partir du jeu de la semaine et de ses libellés, déjà chargés ; tableur par SheetJS, **déjà dans les dépendances du site** (IAG-02, q.12), chargé par import dynamique au premier export (EP-19). Le CSV est écrit sans bibliothèque |
| **Données** | seulement ce que voit l'écran : module, nature, groupe, salle, enseignant, date, créneau, état ; **aucune coordonnée**, aucun nom d'étudiant (le jeu n'en a pas) |
| **Impression** | une feuille de style `@media print` : la vue sur une page paysage par jour, en-têtes répétés, signes d'état en mot (l'impression en noir et blanc ne perd rien) ; `window.print()`, aucune dépendance |
| **Droit** | `planning.lire` ; la direction et l'observateur peuvent exporter ce qu'ils lisent |
| **États** | préparation au-delà de 1 s : « Préparation du fichier… » dans la barre d'état, le bouton reste actif pour annuler ; erreur : « Le fichier n'a pas pu être préparé. Réessayer. » ; rien à exporter : « Cette vue est vide : aucun fichier n'est créé. » |
| **Clavier et lecteurs d'écran** | la fenêtre d'export est un `dialog` modal (format, case, « Exporter ») ; Échap ferme et rend le focus au bouton d'origine ; la fin s'annonce : « Fichier prêt : 34 séances. » |
| **320 px** | la fenêtre en plein écran, trois boutons radio empilés |
| **Mouvement réduit** | sans objet (aucune animation) |
| **Tests** | le fichier contient exactement les séances de la vue (compte et identifiants) ; les changements en attente n'y sont qu'avec la case ; aucune colonne de contact ; impression en `dir="rtl"` ; axe-core sur la fenêtre |
| **Taille** | S |

### 5.6 M6 · Échanger deux séances, plein écran (ajout à E4)

**Échanger.** Dans le menu de la séance (Maj+F10, clic droit, palette) : « Échanger avec… ». Le studio passe en mode choix ; chaque autre séance du tableau montre le **verdict de l'échange** (les deux poses évaluées ensemble par l'évaluateur unique), icône et mot ; Entrée ou un clic choisit, Échap renonce. L'échange entre dans les changements comme **un groupe de deux cartes** `deplacer`, un seul pas pour Ctrl+Z. **Aucune route nouvelle** : `POST /api/studio-planification/lots` applique déjà plusieurs cartes en une transaction.

**Plein écran.** « Plus › Plein écran » et la palette : l'API Fullscreen sur la région du studio ; Échap en sort (comportement du navigateur) ; le bouton dit son état (« Quitter le plein écran »). Sous 700 px, l'option n'est pas proposée (le navigateur du téléphone gère seul). Aucune animation d'entrée.

### 5.7 M7 · Import revu avant d'entrer (à reporter dans ADM-03)

Hors du studio. Le patron à reporter : (1) le fichier est lu, **rien n'entre** ; (2) l'écran montre les comptes par nature (salles, enseignants, groupes, enseignements) et les lignes refusées avec leur raison ; (3) **un** désaccord avec les réglages de l'école (par exemple des créneaux qui ne tombent pas sur la grille) est nommé et tranché par la personne ; (4) « Importer » écrit tout en une transaction. Proposé comme avenant court d'ADM-03, après l'essai (Q10). Le temps « Recueillir » de N-e y renverra.

### 5.8 Les routes des étapes de l'avenant, écrites ici

L'avenant (§ 9) nomme les étapes N-a à N-f sans leurs routes. Les voici, toutes sous `/api/studio-planification/*`, avec `exigerDroit` et `exigerPortee` (jamais `requireAdmin`), 404 hors portée, limiteur de débit. **Proposition** : elles se valident avec le plan de travail de chaque étape, comme celui d'E2.

| Étape | Route | Droit | Ce qu'elle rend ou fait |
|---|---|---|---|
| N-a | aucune nouvelle : `GET /semaine` (E1, E2) | `planning.lire` | le tableau du jour est une vue du jeu de la semaine |
| E3 (indicateurs) | `GET /indicateurs?debut=&fin=&portee=` | `planning.lire` | le volume prévu de la période et les plafonds de charge ; le navigateur recalcule les quatre indicateurs à chaque pas |
| N-b | `GET /problemes?portee=&semaine=` | `planning.lire` | la liste « À signaler » (le `signaler.js` d'IAG-02, un seul calcul) et les leviers (M2) |
| N-b | `POST /problemes/:cle/ignorer`, `DELETE /problemes/:cle/ignorer` | `planning.ecrire` | M2 |
| N-b | `GET /seances/:id/options?semaine=` | `planning.lire` | créneaux possibles classés, l'un « recommandé » avec sa raison (critères de `comparer.js`, à écrire à l'étape 3 d'IAG-02 ; si N-b passe avant, N-b l'écrit et IAG-02 le reprend) |
| N-c | `GET /enseignements/:id/enseignants-possibles` | `planning.ecrire` et rôle 4 | enseignants compétents et libres, du moins au plus chargé (logique de `remplacantsPossibles`, `imprevus.js:45`) |
| N-c | `POST /lots` (existe en E3) | selon chaque carte | accepte `objet: groupe` et `objet: enseignement` (avenant, § 4.6) |
| N-c | règles : routes existantes de MOT-13 (`/api/moteur/versions`, `/apercu`, `/:id/appliquer`, `GET /versions/:id`) et celle de l'effet chiffré de c2 | celles de MOT-13c | aucune route du studio |
| N-d | `GET /notes?cible_type=&cible=`, `POST /notes`, `PATCH /notes/:id` (texte, fait), `DELETE /notes/:id` | lire `planning.lire` ; écrire `planning.ecrire` ; supprimer : l'auteur ou un compte à portée école | avenant, § 4.7 |
| N-e | `GET /accueil` | `planning.lire` | les comptes des quatre temps, les notes ouvertes, la dernière vue du compte (« Reprendre ») |
| N-g | aucune | `planning.lire` | M5 |

**La dernière vue du compte** (« Reprendre », I-03) se garde **dans le navigateur** (stockage local, par compte et par école) : aucune table. Si le chef veut la retrouver d'un poste à l'autre, elle irait dans la table de N-d (nature `signet`, cible `vue`, marquée « dernière vue ») : Q13.

## 6. Ordre proposé

L'ordre de l'avenant ne change pas ; les ajouts se logent dans leurs étapes, et N-g vient avant l'installation d'essai :

1, 2, 9, 3, 4 (**+ M6**), N-a (**+ M1**), 7, 5, 6, N-b (**+ M2**), MOT-13c c1 et c2, N-c, G1 (**+ M3**), G2 (**+ M4**), G3, N-d, N-e, report avec groupe (IAG-02), **N-g**, N-f ; puis l'essai ; E8 quand MOT-14 E4 est fusionnée ; l'assistant quand le modèle prévu par QJE-07 est posé.

**Ce qui ne change pas** : aucun code d'« Appliquer » avant E9 ; hors du studio, rien ne change (décision A) ; un report a toujours une autre disponibilité (12 déc.) ; E7 avant E5 ; l'assistant travaille comme un membre de la planification et dit ce qu'il attend quand c'est impossible ; tout marche au clavier.

## 7. Questions au chef

| N° | Question | Proposition |
|---|---|---|
| Q1 | Le disque `G:\usenos` n'est pas branché et le dossier `docs/studio schedule example/` n'est pas sur le poste (23 déc.). L'inventaire repose sur le relevé du 20 déc. **Le valider tel quel ?** | **oui**, et une passe courte quand le disque revient : relevé hors dépôt d'abord, puis un avenant d'une page qui corrige les lignes [à confirmer] et ajoute ce que seules les images montrent |
| Q2 | **Ouvrir N-g** (exporter et imprimer la vue du studio) ? | **oui**, taille S, avant l'installation d'essai : tableur et CSV construits dans le navigateur (SheetJS déjà là), impression par feuille de style ; le PDF officiel reste EDT-04 ; aucun envoi |
| Q3 | Regrouper le tableau du jour **par module** (M1) ? | **oui**, quatrième regroupement de N-a, sans route |
| Q4 | Charges des enseignants et occupation des salles **dans Résultats** (M4) ? | **oui**, deux tableaux repliés de G2, sur des lectures qui existent |
| Q5 | « Ce qui débloque le plus » dans Problèmes, **calculé sans IA**, pendant l'essai (M2) ? | **oui** : c'est l'aide au conseil la plus utile sans l'assistant, et l'assistant la réutilisera |
| Q6 | « Ignorer » un problème : où le garder ? | dans la **table de N-d**, avec une troisième nature `ignore` prévue dès sa migration (une ligne de l'avenant, § 4.7, à corriger), sans migration de plus ; avant N-d, le temps de la session seulement |
| Q7 | Ajouter un enseignant **qui n'existe pas encore** (poste à pourvoir, vacataire à recruter) depuis le studio ? | **non pour l'essai** : on choisit un enseignant existant (N-c) ; un poste « à pourvoir » demanderait une ressource sans compte, donc une migration, à décider plus tard |
| Q8 | Joindre **une image** (capture) à l'assistant ? | **non** : une image peut porter des noms d'étudiants que le détecteur ne lit pas, et la lire demanderait un modèle qui voit les images ; texte, PDF, DOCX et tableur suffisent (IAG-02 étape 9) |
| Q9 | Question 12 de MOT-13c, toujours ouverte : quelles règles de charge ajouter ? Candidats tirés du mode « enseignants seuls » : (a) au plus N séances d'affilée ; (b) une pause de midi d'au moins N minutes ; (c) au plus N jours de cours par semaine ; (d) une plage commune libre à deux enseignants ; (e) au plus N modules différents dans la journée | **retenir (a), (b) et (c)** pour c3 : ce sont les plaintes les plus fréquentes d'un emploi du temps du supérieur ; (d) et (e) après l'essai |
| Q10 | L'import **revu avant d'entrer** (M7) : avenant d'ADM-03 ? | **oui, après l'essai** ; l'essai part d'une copie du référentiel déjà chargée |
| Q11 | Résumé avant le calcul (M3) : sans fenêtre de confirmation ? | **oui** : une ligne au-dessus du bouton (RI-07) ; la seule fenêtre de confirmation reste « Publier » |
| Q12 | Plein écran (M6) : par le menu « Plus » et la palette ? | **oui**, sans raccourci propre |
| Q13 | « Reprendre » (I-03) : la dernière vue se garde **dans le navigateur**, ou sur le serveur pour la retrouver d'un poste à l'autre ? | **dans le navigateur** pour l'essai (aucune table) ; sur le serveur plus tard, dans la table de N-d, si les testeurs changent de poste |
| Q14 | **Échanger deux séances** : la vision le met dans « Plus » sans étape. À E4 ? | **oui**, à E4 (M6) : un groupe de deux cartes, un seul pas pour Ctrl+Z |
| Q15 | Le calcul plus long en arrière-plan, proposé seulement s'il fait mieux (I-27) : différé avec les modes de génération (N10) ? | **oui, différé** : il demande deux calculs par génération, alors qu'un seul calcul tient à la fois (S13 de la vision) |

## 8. Grille de relecture d'écran pour les ajouts (`regles-interface.md`, § 9)

| Question | M1 Modules | M2 Débloque, Ignorer | M3 Résumé | M4 Charges | M5 Export | M6 Échanger, plein écran |
|---|---|---|---|---|---|---|
| 1. Une action principale | Appliquer (bandeau) | une action par ligne | Générer | aucune pleine | « Exporter » dans la fenêtre | Entrée sur la séance choisie |
| 2. Clavier, focus | comme N-a | repli, liste | lié au bouton | en-têtes triables | `dialog`, Échap | mode choix, Échap |
| 3. axe-core | à tester | à tester | à tester | à tester | à tester | à tester |
| 4. Pas la couleur seule | compte en mot | compte en mot, « Ignoré par » | texte | écart en chiffre | « État » en mot | verdict icône et mot |
| 5. Cibles | 24 px, 44 px | 44 px | 44 px | 44 px | 44 px | 24 px, 44 px |
| 6. Autre voie que le glisser | clavier | — | — | — | — | menu, palette |
| 7. Annuler plutôt que confirmer | Annuler | Ignorer réversible | aucune fenêtre | — | aucun envoi | Ctrl+Z |
| 8. Quatre états | § 5.1 | § 5.2 | — | squelette, vide, erreur | § 5.5 | comme E4 |
| 9. Refus utile | — | raison et action | durée inconnue dite | — | « vue vide » | verdict de l'échange |
| 10. Trois langues | oui | oui | oui | oui | oui, colonnes comprises | oui |
| 11. Attente | — | squelette | — | squelette | « Préparation… » au-delà de 1 s | verdict < 400 ms |
| 12. 700 px, 200 %, 320 px | liste d'un module | une colonne | trois lignes | défilement du tableau | plein écran | sans plein écran |
| 13. Droite à gauche | logique | logique | logique | logique | impression RTL | logique |
| 14. Mesures | — | durée des leviers | — | — | poids du module de tableur | — |
