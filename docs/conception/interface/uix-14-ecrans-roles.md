# UIX-14 · Écrans de chaque rôle : une application par rôle, une « Vue d'ensemble » courte — conception

| | |
|---|---|
| Module | [UIX](../../plan/modules/UIX-interface.md) · bloc **B** du pilote (portails par rôle) |
| Branche | `doc/uix-14-ecrans-roles`, depuis `origin/main` (`de18c364`) |
| Dossier | `..\travaux-planner\uix-14-plan` |
| Mission | `docs/plan/missions/uix-14-plan.md` (branche `doc/coordination-2026-12-14-soir`), attribuée le 18 déc. ; décision du chef du 18 déc., 23 h 54 |
| Rédigé par | Claude Code (Sonnet 5.5), le 2026-12-20 (la fiche recommandait Opus 5.5 ou Fable 5.2 : à signaler à la relecture) |
| Taille | L (douze applications, une Vue d'ensemble chacune) ; ce plan est de la conception seule |
| Annexe | [taches-par-role.md](uix-14/taches-par-role.md) : les tâches des douze rôles ; [maquettes](uix-14/maquettes/) : treize pages et leurs captures |
| **Validé** | **par Claude20022002 le 2026-12-20** (« Je valide le plan »), propositions Q9 à Q17 et T1 à T14 comprises ; **relecture du coordinateur demandée** avant tout code |
| Remplace | [uix-14-modules-applications.md](https://github.com/Claude20022002/plan_B_projet_PACTE/blob/feat/uix-14-modules-applications/docs/conception/interface/uix-14-modules-applications.md) (branche `feat/uix-14-modules-applications`, 8 déc., jamais visé en entier) : réponse Q2 du chef |

## 1. Objet et critère de « terminé »

**Ce que veut le chef** (18 et 19 déc.). Le tableau de bord de l'administration est « trop chargé ». C'est le premier écran après la mise en route du compte et il montre des éléments de la planification qui ne sont pas les tâches de l'administration. La méthode : « une déstructuration des tâches selon les rôles. Mets-toi toujours dans le rôle et demande-toi ce qu'il faut pour occuper ce rôle avec ces outils. »

**Terminé (de la conception)** quand :

1. Les **tâches de chacun des douze rôles** sont listées, avec fréquence, déclencheur, outil et manque ([annexe](uix-14/taches-par-role.md)). Fait.
2. Pour chacune des **douze applications** d'ADM-01 § 4.5 : son rôle propriétaire, ses rubriques, sa **Vue d'ensemble** (ses blocs, chacun avec la question à laquelle il répond pour ce rôle). Rien d'un autre rôle. § 4.3.
3. Le **tableau de la direction** ne garde que ce qui sert à la direction. Chaque bloc déplacé ou retiré est nommé (§ 4.4).
4. Un **compte qui cumule des rôles** : ce qu'il voit en arrivant, et comment il passe d'une application à l'autre (§ 4.5).
5. Les règles RI-01 à RI-59 et la charte sont appliquées (§ 4.7) ; **une maquette par application**, en images neutres, dans le dépôt (§ 12).
6. Les fichiers du site touchés, et ce qui attend le lot d d'ADM-01 (§ 5 et § 9).
7. Les questions au chef sont numérotées, chacune avec sa proposition (§ 3).

**Terminé (du code, plus tard)** : chaque compte arrive sur la grille ; chaque application s'ouvre sur sa Vue d'ensemble ; **aucune** application ne montre un bloc d'un autre rôle ; la tâche la plus fréquente de chaque rôle se fait en **trois clics au plus depuis la grille** (EP-2, mesuré par un parcours).

## 2. Ce qui existe

| Constat | Preuve |
|---|---|
| Après la connexion, la grille est atteinte (`/applications`) ; cinq renvois ramènent encore au tableau du rôle | `Connexion.jsx:52` ; plan court [fix-uix-arrivee-grille](fix-uix-arrivee-grille.md) (en cours d'attribution à l'agent de Cursor) |
| **Un seul tableau pour l'administration**, six blocs : file « À traiter », « Cette semaine », « Suivi », « À venir », « Usage du mois », « Prochains départs » ; deux filtres (mois, campus) ; un bouton plein « Planifier une séance » | `pages/dashboard/AdminDashboard.jsx:30-79`, `components/dashboard/*` |
| La file « À traiter » mélange **quatre sortes de tâches de quatre rôles** : conflits (planification), demandes de report (scolarité et planification), téléphones à changer (vie scolaire), séances à vérifier avant la paie (pédagogie) | `components/dashboard/FileATraiter.jsx:15-40` |
| Les tuiles de la grille rangent les entrées du menu **par thème** (planning, pédagogie, personnes, établissement, annonces, activités, bibliothèque, projets), pas par application de rôle ; la rubrique inconnue tombe dans « planning » | `components/applications/catalogue.js:2-15` |
| Le menu de l'administration est **une seule liste de 27 entrées**, sans notion d'application ; l'enseignant et l'étudiant ont chacun leur menu et leur tableau (`/dashboard/enseignant`, `/dashboard/etudiant`) | `components/layouts/navigation.jsx:54-195` |
| Les rubriques d'aujourd'hui qu'**aucune application d'ADM-01 § 4.5 ne nomme** : offres et conventions de stage, documents et demandes, justificatifs d'absence, évaluations (maquettes, gestion, jury, saisie, résultats), liens de l'école, projets de filière, espace Carrière | `navigation.jsx:60-66, 108-111, 158-180` ; `navigation.jsx:197-210` (justificatifs, évaluations, documents ajoutés à la première section) |
| Le serveur renvoie les droits nommés dans `/auth/me`, la garde du site peut les lire (`aDroit`) | `utils/droits.js` ; ADM-01, § 4.5 « Pages du site » |
| ADM-01 lot d (navigation par application, catalogue par rôle propriétaire, garde par droit) **n'est pas codé** | [adm-01-roles-habilitations.md](../administration/adm-01-roles-habilitations.md), § 9, point 5 |
| Le studio de planification (EDT-09) et la validation par la direction (EDT-10) sont **conçus, pas codés** | [EDT](../../plan/modules/EDT-emploi-du-temps.md), lignes EDT-09 et EDT-10 |

**Écart relevé dans la documentation** (à signaler au coordinateur, pas à trancher ici) : la ligne EDT-10 du fichier de module dit que « le responsable pédagogique demande la validation » ; l'avenant d'ADM-01 (réponse A4) l'a donnée au **responsable de planification** (rôle 9). Ce plan suit l'avenant.

## 3. Questions et réponses

### 3.1. Posées au chef le 20 déc. (outil de questions), toutes **selon la proposition**

| N° | Question | Réponse du chef |
|---|---|---|
| Q1 | Les tuiles sont-elles les 12 applications par rôle d'ADM-01 § 4.5, ou les modules du site vitrine ? | **12 applications par rôle**. Le plan du 8 déc. (tuiles = modules du site) est donc dépassé sur ce point |
| Q2 | Que devient le plan du 8 déc. (`feat/uix-14-modules-applications`) ? | **Remplacé** par ce plan ; le coordinateur archive l'ancien ; l'étude des noms validée est reprise (§ 4.8) |
| Q3 | L'intervenant, le parent et le compte cumulé ? | **Tableau de tâches pour les 12 rôles** ; le parent est noté « après ADM-05 » ; un compte cumulé voit la réunion de ses applications, toujours sur la grille (§ 4.5) |
| Q4 | Où vont les blocs que la direction quitte ? | **Chacun chez son propriétaire** (§ 4.4) |
| Q5 | Comment fixer les tâches ? | **Je rédige, vous corrigez** : les tâches non établies sont marquées « à confirmer » et reprises en T1 à T14 (§ 3.3) ; le visa vaut réponse |
| Q6 | Forme des maquettes | **HTML statique + capture PNG** |
| Q7 | Que montrent les applications maigres (Comptabilité, Observation, Vie scolaire, Administration système) ? | **Seulement ce qui existe** ; ce que les modules à venir ajouteront est décrit au § 4.3, pas à l'écran |
| Q8 | Un rôle non propriétaire entre dans l'application d'un autre | **Le tableau du propriétaire, filtré par ses droits**, bandeau « Lecture seule » ; un bloc dont aucune donnée n'est permise est retiré, pas grisé |

### 3.2. À trancher au visa (une réponse par ligne ; la proposition vaut si le chef vise sans autre réponse)

| N° | Question | Proposition |
|---|---|---|
| Q9 | Les rubriques sans application dans § 4.5 : où vont-elles ? | **Scolarité** : documents et demandes, justificatifs d'absence, offres et conventions de stage. **Pédagogie** : projets de filière, maquettes d'évaluation et crédits. **Direction** : jurys (à venir). **Espace enseignant** : saisie des notes. **Portail étudiant** : mes absences, mes résultats, mes examens, espace Carrière. **Bibliothèque** : liens de l'école. VSC-08 précise le partage des évaluations, comme le dit § 4.5 |
| Q10 | Où va chaque ligne de la file « À traiter » ? | Conflits → **Planification** ; demandes de report en attente → **Scolarité** (elle décide) et, une fois acceptées et à replacer, **Planification** ; téléphones à changer → **Vie scolaire** (A13) ; séances du mois à vérifier avant la paie → **Pédagogie** (suivi et visa) |
| Q11 | Noms des applications et de la première page | Les noms de § 4.5 : Administration système, Direction, Scolarité, Pédagogie, Planification, Salles, Comptabilité, **Espace enseignant**, Bibliothèque, **Portail étudiant**, Vie scolaire, Observation. Première page : **« Vue d'ensemble »** (étude du 8 déc.). « Espace de cours » reste le nom d'une **rubrique** (enseignant et étudiant), pas d'une tuile. En anglais : voir § 4.8 |
| Q12 | Que montre la direction ? | **Deux blocs** : « À décider » (versions d'emploi du temps à valider ; absent tant qu'EDT-10 n'existe pas) et « L'école cette semaine » (trois chiffres, un par domaine, chacun menant à l'application qui le possède). Rien d'autre |
| Q13 | Un compte qui entre dans une application par **deux rôles** voit des blocs différents : sélecteur « Voir en tant que » ? | Un sélecteur à deux ou trois choix (« Tout », puis un par rôle) **apparaît seulement** quand deux des rôles du compte donnent des blocs différents dans cette application ; le choix est gardé par application. Sinon, l'union filtrée par les droits |
| Q14 | Pastille « à traiter » sur la tuile de la grille ? | **Non** en première version : elle coûterait un appel par application à chaque ouverture de la grille (EP-3, EP-19). À rouvrir si la recette montre qu'un compte à plusieurs rôles ne sait pas où regarder |
| Q15 | L'Administration système montre-t-elle une liste de comptes qui demandent un geste ? | **Non** en première version (T3) : aucune route ne la donne. Trois blocs d'existants (§ 4.3) |
| Q16 | L'observateur voit-il son périmètre et sa date de fin en permanence ? | **Oui**, en bandeau permanent dans son application (RI-09 : aucun mode caché) |
| Q17 | L'IA par rôle (orientation du 9 déc.) | Hors UIX-14 : aucune zone d'IA sur les Vues d'ensemble. Une place est notée dans l'Espace enseignant et dans Planification (IAG-02), à ajouter par ces fonctions |

### 3.3. Tâches « à confirmer » (T1 à T14)

Elles sont au bas de l'[annexe](uix-14/taches-par-role.md), chacune avec sa proposition. **Le visa du chef les confirme toutes**, sauf celles qu'il corrige.

## 4. Solution

### 4.1. Le parcours

```mermaid
flowchart LR
    C[Connexion] --> G[Grille : mes applications]
    G -->|une tuile| V[Vue d'ensemble de l'application]
    V -->|menu de l'application| R[Rubrique]
    R -->|menu| R
    V -->|Applications| G
    R -->|Applications| G
```

**Un compte arrive toujours sur la grille** (chef, 18 déc.). Un clic sur une tuile ouvre l'application : son nom, son menu (ses rubriques, deux niveaux au plus, RI-12) et sa **Vue d'ensemble**, courte, en première page. Le retour à la grille est un lien nommé « Applications », jamais une icône seule (RI-05).

### 4.2. Les douze rôles : qui entre dans quelle application

La méthode a produit, pour chaque rôle, un tableau « tâche, fréquence, déclencheur, outil, manque » ([annexe](uix-14/taches-par-role.md)). Les applications en sont déduites : **une application regroupe les tâches d'un rôle** ; un autre rôle y entre quand ses tâches l'y appellent, avec ses droits.

| Rôle | Application propriétaire | Entre aussi dans (lecture, ou sa part) |
|---|---|---|
| SYS | Administration système | Direction (usage) |
| DIR | Direction | en lecture : Scolarité, Pédagogie, Planification, Salles, Comptabilité, Vie scolaire (§ 4.5 d'ADM-01) |
| SCO | Scolarité | Pédagogie (groupes, cours), Planification (reports, imprévus, examens), Direction (lecture des étudiants) |
| PED | Pédagogie, et **Bibliothèque** (modération, V5) | Planification (lecture), Vie scolaire (corrections d'appel), Direction (sa part des statistiques), Espace enseignant (modération dans sa portée) |
| ENS | Espace enseignant | Bibliothèque (lecture et dépôt) ; un enseignant responsable de filière porte **aussi** le rôle PED |
| SAL | Salles | Planification (lecture), Direction (sa part des statistiques) |
| CPT | Comptabilité | Pédagogie (export des vacataires) |
| ETU | Portail étudiant | Bibliothèque |
| PLN | Planification | Direction (configuration en lecture et vérification à blanc), Scolarité (reports, imprévus) |
| INT | *aucune* : entre dans **Espace enseignant**, version réduite (sans annonces, sans écriture du cours, A6) | Bibliothèque |
| OBS | Observation | — |
| VIE | Vie scolaire | Scolarité (lecture des étudiants) |

Le **parent** (rôle 8 bis, ADM-05) entrera dans le Portail étudiant ; il n'a pas de tableau avant.

### 4.3. Les douze applications

Règles de toutes les Vues d'ensemble : **quatre blocs au plus** ; chaque bloc répond à **une question** que se pose son rôle ; **un chiffre mène à ses lignes** (volet, UIX-11) ; le bloc se charge et échoue seul (quatre états, RI-27) ; **une seule action principale** (RI-01) ; les périodes sont écrites (« cette semaine », « ce mois »). Une application à **une seule rubrique** s'ouvre directement sur elle (Bibliothèque). Les blocs « existants » sont **déplacés, pas réécrits** ; les blocs « à créer » demandent une route de lecture (§ 6).

| App | Propriétaire | Rubriques (menu) | Vue d'ensemble : bloc → question du rôle | Source |
|---|---|---|---|---|
| **1. Administration système** | SYS | Utilisateurs (comptes, rôles, portées), Journal de sécurité, Identité de l'école, Fonctions de l'école (T2) | **Usage du mois** → « L'école se sert-elle de Planner ce mois ? » · **Journal : derniers événements** → « Est-il arrivé quelque chose d'anormal ? » · **Identité de l'école** (seulement si incomplète) → « Le nom, le logo et les couleurs sont-ils posés ? » | existant (Usage) · à créer (Journal, 5 lignes) · à créer (Identité) |
| **2. Direction** | DIR | Vue d'ensemble, Statistiques, Configuration (règles de génération, réglages), Validation des emplois du temps (EDT-10) ; plus tard Jurys (VSC-08), Signatures (DOC) | **À décider** → « Qu'attend ma décision ? » (versions à valider) · **L'école cette semaine** → « Est-ce que ça tourne ? » : séances planifiées, occupation des salles, enseignements en retard, un chiffre chacun, chacun lié à l'application qui le possède | à créer (EDT-10) · existant (chiffres de « Cette semaine » et « Suivi », réduits) |
| **3. Scolarité** | SCO | Étudiants, Demandes de report, Imprévus, Justificatifs, Documents (demandes, délivrance, modèles, registre), Offres et conventions de stage, Annonces ; plus tard Inscriptions (INS), Relevés (VSC-08) | **À traiter** → « Qu'est-ce qui m'attend ? » : demandes de report en attente, justificatifs en attente, demandes de documents, conventions à signer · **Étudiants** → « Mes dossiers sont-ils à jour ? » : étudiants sans groupe, comptes créés cette semaine | existant (reports) · à créer (autres comptes, lecture) |
| **4. Pédagogie** | PED | Filières, Groupes, Cours, Enseignements, Enseignants, Préparation, Suivi, Projets de filière, Maquettes d'évaluation | **Préparation** → « Mes filières sont-elles prêtes pour la génération ? » · **Suivi du mois** → « Mes enseignements sont-ils en retard ? Combien d'heures réalisées ? » · **Séances à vérifier** → « Quelles séances confirmer avant la paie ? » | à créer (Préparation) · existant (Suivi) · existant (R-11, ligne de la file) |
| **5. Planification** | PLN | Emplois du temps (grille, liste, mois), Génération, Conflits, Examens, Calendrier, Créneaux, Disponibilités, Emploi du temps mensuel, Reports et imprévus (à replacer), Studio de planification (EDT-09), Validation (EDT-10) | **À traiter** → « Que dois-je résoudre ? » : conflits ouverts, reports à replacer · **Prochaines séances** (« Prochains départs », filtre par campus) → « Qu'est-ce qui démarre ? » · **Cette semaine** → « Où en est ma semaine ? » : séances planifiées, enseignants qui ont cours · **Examens à venir** (14 jours) → « Quelles épreuves approchent ? ». **Action principale** : « Planifier une séance ». **État de la version** (brouillon, proposée, validée, publiée : EDT-10) en pastille permanente de l'en-tête (RI-09) | existants, **déplacés** depuis le tableau de l'administration |
| **6. Salles** | SAL | Campus, Salles (capacités, équipements, indisponibilités), Réservations | **Réservations à traiter** → « Qui attend une réponse ? » · **Occupation cette semaine** → « Quelles salles sont saturées ou vides ? » · **Salles indisponibles** → « Quelles salles ne sont pas utilisables ? » | existant (réservations en attente, occupation) · à créer (indisponibilités en cours) |
| **7. Comptabilité** | CPT | Export des vacataires ; plus tard Frais et caisse (FIN-01), Paiements (PAI), Vacataires et heures (RHP-01) | **Heures du mois** → « Quelles heures dois-je payer ce mois ? » : heures réalisées, vacataires séparés ; action principale « Exporter les heures » | existant (heures de « Suivi », déplacé) |
| **8. Espace enseignant** (ENS, et INT en version réduite) | ENS | Mon emploi du temps, Mes groupes, Mes quiz, Jeux, Mon service (service, disponibilités, demandes de report), Mes surveillances, Annonces (ENS seul), Saisie des notes (VSC-08), Bibliothèque | **Aujourd'hui** → « Où suis-je, avec qui, à quelle heure ? » ; action principale : « Faire l'appel » de la séance en cours · **Mes groupes** → « Quels groupes ai-je ? » · **À faire** → « Qu'ai-je en retard ? » : reports à confirmer, disponibilités à renseigner, surveillances à venir · **Mon service du mois** → « Combien d'heures ? » | existant (tableau de l'enseignant, `EnseignantDashboard.jsx`) |
| **9. Bibliothèque** | PED | Documents ; liens de l'école (Q9) | **Pas de Vue d'ensemble** : rubrique unique, elle s'ouvre sur Documents | — |
| **10. Portail étudiant** | ETU | Vue d'ensemble, Annonces, Emploi du temps, Mes examens, Mes cours, Quiz, Mes absences, Mes résultats, Documents, Carrière (conventions, offres, avis, idées, anciens) | **Aujourd'hui** → « Où est mon prochain cours ? » · **Changements** → « Quelque chose a-t-il bougé ? » · **Annonces récentes** → « Que dit l'école ? » · **Examens à venir** → « Quand sont mes épreuves ? » | existant (tableau de l'étudiant) · à créer (changements) |
| **11. Vie scolaire** | VIE | Signalements de présence, Demandes de changement de téléphone, Corrections d'appel ; plus tard Absences prévenues (VSC-03), Discipline (VSC-13) | **Téléphones à changer** → « Qui attend un nouveau téléphone ? » · **Séances d'aujourd'hui sans appel** → « Quels appels manquent ? » | existant (ligne de la file) · à créer (séances sans appel du jour) |
| **12. Observation** | OBS | Emploi du temps, Enseignements et volumes, Heures réalisées, Statistiques (portée école), Supports des cours : tout en lecture | **Votre accès** → « Sur quoi puis-je regarder, jusqu'à quand ? » (portée, date de fin, ce qui est masqué) · **Heures réalisées** → « Les heures prévues sont-elles faites ? » (sans aucun nom d'étudiant) · **Enseignements** → « Quels volumes par filière ? » | à créer (lecture ; `/auth/me` donne portée et date de fin) |

**Ce que les modules à venir ajouteront** (décrit, **pas à l'écran**, règle de UIX-09 : aucune tuile ni bloc « bientôt ») : FIN-01 → Comptabilité (« encaissé, attendu, en retard »), PAI → Comptabilité (« paiements à rapprocher »), RHP-01 → Comptabilité et Espace enseignant (relevé de paie), VSC-08 → Direction (jurys à valider), Scolarité (relevés à éditer), Espace enseignant (notes à saisir), VSC-03 → Vie scolaire (absences prévenues du jour), VSC-13 → Vie scolaire (incidents à traiter), INS → Scolarité (dossiers à instruire), DOC → Direction (documents à signer), EDT-09 → Planification (séances à placer), IAG-02 → Planification (proposition de l'IA). L'agent qui livre le module écrit son bloc et **retire de ce plan sa ligne « à venir »** ; si l'application passe de quatre blocs, il en retire un.

### 4.4. Le tableau de la direction, et ce qui le quitte

Le tableau d'aujourd'hui est celui d'un administrateur qui fait **tout** (le compte `admin` de l'ancien modèle). Il se découpe : chaque bloc va chez le rôle dont il sert la tâche.

| Bloc ou élément d'aujourd'hui | Où il va | Pourquoi (tâche servie) |
|---|---|---|
| Filtre « mois » et filtre « campus » | **Planification** (campus) ; **Pédagogie** et **Comptabilité** (mois) | chaque filtre suit le bloc qu'il règle ; la direction n'en a plus |
| Bouton « Planifier une séance » | **Planification** (action principale) | c'est le métier du rôle 9 (A1) |
| File « À traiter » : conflits | **Planification** | résoudre les conflits |
| File « À traiter » : demandes de report | **Scolarité** (décider) ; **Planification** (replacer) | A1 et § 4.5 |
| File « À traiter » : téléphones à changer | **Vie scolaire** | A13 |
| File « À traiter » : séances à vérifier avant la paie | **Pédagogie** | suivi et visa |
| « Cette semaine » : séances planifiées, enseignants qui ont cours | **Planification** | planifier |
| « Cette semaine » : occupation des salles | **Salles** | arbitrer les salles |
| « Suivi » : enseignements en retard | **Pédagogie** | suivi |
| « Suivi » : heures réalisées du mois | **Pédagogie** et **Comptabilité** | visa, paie |
| « À venir » : examens des 14 jours | **Planification** | planifier les examens |
| « Usage du mois » : comptes actifs | **Administration système** | technique |
| Panneau « Prochains départs » | **Planification** | planifier |

**Ce que la direction garde** : « À décider » et « L'école cette semaine » (§ 4.3). Les trois chiffres de ce dernier **renvoient vers l'application qui les possède** : un clic ouvre la Vue d'ensemble de la Planification, de Salles ou de Pédagogie, sans copie du bloc. Elle garde aussi ses rubriques : Statistiques, Configuration, Validation.

Un compte **`admin` de l'ancien modèle** reçoit les huit rôles du personnel à la migration (A3 d'ADM-01) : il voit neuf tuiles et chacune a sa Vue d'ensemble courte. **Rien ne se perd** : chaque élément du tableau d'aujourd'hui a une maison dans le tableau ci-dessus.

### 4.5. Un compte qui cumule des rôles

- **À l'arrivée** : toujours la grille. Elle montre la **réunion** des applications de ses rôles (propriétaires, puis celles où il entre). Les tuiles sont triées : d'abord celles dont il est propriétaire, puis les autres. Aucune tuile « bientôt ».
- **Passer d'une application à l'autre** : lien « Applications » (retour à la grille), présent en haut de chaque page, nommé. La recherche de la grille (UIX-15) retrouve une application ou une rubrique. L'application ouverte en dernier n'est **pas** rouverte automatiquement (chef, 18 déc.).
- **Dans une application où il entre par deux rôles** (par exemple SYS et DIR dans Direction), la Vue d'ensemble montre l'**union** de leurs blocs, filtrée par ses droits. Si les deux rôles donnent des blocs différents, un sélecteur « Tout » puis un choix par rôle apparaît (Q13), et son choix est gardé par application. Un seul rôle qui donne des blocs : pas de sélecteur.
- **Dans une application que le compte n'a pas en propre** (Q8) : le tableau du propriétaire, filtré par ses droits, avec le bandeau « Lecture seule ». Aucun bouton d'action que son droit n'ouvre pas ; un bloc entier non permis disparaît.
- **Cas types** : *responsable de filière qui enseigne* (ENS + PED) : Espace enseignant, Pédagogie, Bibliothèque, Planification (lecture), Vie scolaire (corrections d'appel) ; *directeur des études* (DIR + PED + PLN) : Direction, Pédagogie, Planification, Bibliothèque, et en lecture Scolarité, Salles, Comptabilité, Vie scolaire ; *intervenant* (INT) : Espace enseignant réduit, Bibliothèque ; *observateur* (OBS) : Observation seule.
- **Droits** : le filtre est ergonomique. **Le serveur reste l'autorité** : un compte qui ouvre à la main l'adresse d'une application non permise voit « Vous n'avez pas accès à cette application », avec le bouton « Retour aux applications » (RI-34), et chaque route de données répond 404 hors de sa portée.

### 4.6. De chaque entrée d'aujourd'hui à son application

Toutes les entrées du menu actuel y figurent ; aucune ne se perd. Les entrées de l'enseignant et de l'étudiant gardent leur chemin ; ce qui change est **la porte**.

| Entrée d'aujourd'hui (clé) | Application | Entrée d'aujourd'hui (clé) | Application |
|---|---|---|---|
| `nav.dashboard`, `nav.board` | **supprimée** : devient la Vue d'ensemble de chaque application | `nav.users`, `nav.securityLog` | Administration système |
| `nav.announcements` | Scolarité (école), Espace enseignant (ses groupes), Portail étudiant (lire) | `nav.identity` | Administration système |
| `nav.offerStages`, `nav.conventions` | Scolarité (Q9, T6) ; Portail étudiant (Carrière) | `nav.students` | Scolarité |
| `nav.preparation`, `nav.tracking`, `nav.programs`, `nav.groups`, `nav.courses`, `nav.teaching`, `nav.teachers` | Pédagogie | `nav.reports`, `nav.incidents` | Scolarité (décider), Planification (replacer) |
| `nav.timetables`, `nav.generation`, `nav.conflicts`, `nav.exams`, `nav.calendar`, `nav.slots`, `nav.monthly` | Planification | `nav.planningSettings` | Direction (configuration) |
| `nav.campus`, `nav.rooms`, `nav.bookings` | Salles | `nav.attendanceReports` | Vie scolaire |
| `nav.statistics` | Direction ; part de Salles, de Pédagogie, d'Administration système | export des vacataires (`nav.tracking`) | Comptabilité |
| `nav.timetable`, `nav.myClasses`, `nav.myQuizzes`, `nav.games`, `nav.myService`, `nav.myInvigilations` | Espace enseignant | `nav.myExams`, `nav.myCourses`, `nav.takeQuiz`, Carrière (`nav.career`, `nav.reviews`, `nav.projectIdeas`, `nav.alumni`) | Portail étudiant |
| `nav.library`, `liensEcole.titre`, `liensEcole.gestion` | Bibliothèque | justificatifs, documents, évaluations (`entreesJustificatifs`, `entreesEvaluations`) | Q9 |

Les **onglets du bas** sur téléphone (`bottomTabsFor`) restent ceux de l'enseignant et de l'étudiant : la Vue d'ensemble devient leur premier onglet. L'application mobile reprend ce découpage avec MOB, pas dans UIX-14 (§ 11).

### 4.7. Les règles d'interface appliquées

| Règle | Application dans ce plan |
|---|---|
| RI-01 | Une action principale par Vue d'ensemble : « Planifier une séance » (Planification), « Faire l'appel » (Espace enseignant), « Exporter les heures » (Comptabilité) ; les autres applications **n'ont aucun bouton plein**, leur action est un lien vers la rubrique |
| RI-02, RI-12 | Filtres à côté du bloc qu'ils règlent ; deux niveaux : Vue d'ensemble, puis volet des lignes (un troisième niveau n'existe pas) |
| RI-03, RI-20 | Les pastilles d'état (conflit, retard) portent icône **et** texte ; aucune couleur d'état pour classer un bloc ou une application |
| RI-05, RI-18 | « Applications » et le volet sont des boutons nommés ; cibles de 44 px sur tactile |
| RI-09 | État permanent affiché : version de l'emploi du temps (Planification), périmètre et date de fin (Observation), « Lecture seule » (non propriétaire) |
| RI-14 à RI-17 | axe-core vert sur une Vue d'ensemble par application ; focus visible ; un seul arrêt de tabulation par liste de lignes |
| RI-24 à RI-28 | « Vue d'ensemble », « Applications », « À décider » : les mots de l'école ; trois langues, aucune chaîne en dur |
| RI-27 | Chargement (squelette), échec (« Réessayer »), vide (l'action utile : « Rien à traiter. Ouvrir les demandes »), aucun résultat : quatre états pour chaque bloc |
| RI-35 | Un bloc de plus d'une seconde montre un squelette ; chaque bloc charge seul |
| RI-39, RI-23 | Sous 700 px : une colonne, l'ordre du plus urgent au moins urgent ; 320 px sans défilement horizontal |
| RI-41 à RI-43 | Propriétés logiques seules ; maquettes vérifiables en `dir="rtl"` |
| RI-50 à RI-59 | Concernent le Studio (EDT-09) : hors de ce plan, qui ne fait que lui donner son entrée de menu |

### 4.8. Les noms (reprise de l'étude du 8 déc., validée par le chef)

- **Application** pour tout ce que voit l'utilisateur ; « module » réservé à la vente et aux documents internes.
- **Vue d'ensemble** : première page de chaque application. Elle remplace « Tableau de bord » et « Accueil ». **Tableau de bord** reste le nom de Pilotage (PIL), quand il existera.
- **Planification** : nom de l'application du rôle 9 et du métier ; « Emploi du temps » reste le nom de ce qu'on regarde (grille, liste, mois). **Planning** disparaît des intitulés. **Studio de planification** s'écrit en entier (« Studio » seul est le Studio quiz). En anglais : « Scheduling studio ».
- **Scolarité** : réservé au rôle et à l'application des dossiers étudiants. Le groupe filières, groupes, cours, enseignements se nomme **Enseignements** dans le menu de Pédagogie.
- **Espace enseignant** (Q11) : nom de la tuile ; « Espace de cours » nomme la rubrique de ses groupes.
- **Mes groupes** plutôt que « Mes classes » (« classe » ne désigne pas une cohorte du supérieur) : question restée ouverte le 8 déc., **reposée au visa avec Q11** ; proposition : « Mes groupes ».
- **Anglais** (propositions, à relire avec le site anglais) : Administration système = *System administration*, Direction = *Management*, Scolarité = *Registrar*, Pédagogie = *Academics*, Planification = *Scheduling*, Salles = *Rooms*, Comptabilité = *Accounting*, Espace enseignant = *Teacher space*, Bibliothèque = *Library*, Portail étudiant = *Student portal*, Vie scolaire = *Student life*, Observation = *Observation*.
- Chaque terme est **une clé de traduction unique** ; un test échoue si deux clés de la grille ou du menu ont le même texte.

## 5. Fichiers créés ou modifiés (au code, après le lot d d'ADM-01)

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `components/applications/catalogue.js` (+ test) | modifié par **le lot d** | 12 applications par rôle propriétaire, droits d'entrée, rubriques | ≤ 200 |
| `components/applications/vueEnsemble/<application>.jsx` × 11 | créés | une page par Vue d'ensemble (Bibliothèque exclue) : assemble ses blocs | ≤ 120 chacun |
| `components/applications/vueEnsemble/BlocsLecture.jsx` | créé | bandeau « Lecture seule », retrait d'un bloc non permis | ≤ 100 |
| `components/applications/vueEnsemble/SelecteurRole.jsx` | créé | sélecteur « Tout / rôle » (Q13) | ≤ 100 |
| `components/dashboard/FileATraiter.jsx` | **découpé** en quatre files : `FileConflits`, `FileReports`, `FileTelephones`, `FileSeancesAVerifier` | chacune chez son propriétaire | ≤ 80 chacune |
| `components/dashboard/BlocSemaine.jsx` | **découpé** : occupation → Salles ; séances et enseignants → Planification | idem | ≤ 100 |
| `components/dashboard/BlocSeances`, `BlocAVenir`, `BlocSuivi`, `BlocUsage` | déplacés (imports) | inchangés | — |
| `pages/dashboard/AdminDashboard.jsx` | **retiré** ; `/dashboard/admin` redirige vers `/applications` | | — |
| `pages/dashboard/EnseignantDashboard.jsx`, `EtudiantDashboard.jsx` | déplacés dans les deux Vues d'ensemble ; `/dashboard/enseignant` et `/dashboard/etudiant` redirigent | | — |
| `components/layouts/navigation.jsx` | modifié par **le lot d** (navigation découpée par application) | | ≤ 300 (l'actuel dépasse) |
| `i18n/vueEnsemble.fr.js`, `.en.js`, `.ar.js` | créés | titres, questions, états vides | ≤ 200 |
| `tests/parcours/vue-ensemble-<rôle>.spec` | créés | un parcours par rôle : grille, application, trois clics, axe-core | — |
| `docs/…/uix-14/maquettes/` | créés (ce plan) | | — |

**Ce qui attend le lot d** : tout. La grille par rôle, la garde par droit (`aDroit`) et le menu par application sont le lot d ; UIX-14 pose **les pages** qui en dépendent. Seul le **déplacement des blocs** (§ 4.4) peut se faire avant, mais il n'a pas de sens sans les applications : il n'est **pas** livré seul. Les redirections `/dashboard/<rôle>` du plan court de `fix/uix-arrivee-grille` restent : **le parcours « premier administrateur » ouvre `/dashboard/admin` à la main** et doit continuer à marcher (ce chemin redirige vers la grille).

## 6. Données et routes

**Aucune table, aucune migration.** Les blocs « existants » lisent des routes existantes. Les blocs « à créer » (§ 4.3) demandent des **routes de lecture** : *le module propriétaire écrit la route et ses tests d'intégration avant l'écran* (README du plan, § 5).

| Bloc à créer | Route de lecture | Module propriétaire | Droit de la matrice d'ADM-01 § 4.2 (le nom du droit est fixé par `matrice.js`) |
|---|---|---|---|
| Journal : derniers événements | liste du journal, `limit=5` (existe, vérifier) | ADM | ligne « Comptes, rôles, sécurité, journal » (SYS) |
| Identité incomplète | lecture de `/gestion/identite` (existe) | ADM | ligne « Identité de l'école » (SYS) |
| Scolarité : justificatifs, documents, conventions en attente | compteurs des listes existantes | VSC, DOC, STA | droits de chaque liste (VSC-03a, DOC, STA) |
| Étudiants sans groupe | `etudiants?sans_groupe=1` (à créer) | ADM | ligne « Étudiants et leurs groupes » (SCO) |
| Préparation incomplète | état de préparation par filière de la portée | EDT | ligne « Enseignements, services, préparation » (PED, portée) |
| Salles indisponibles en cours | indisponibilités à ce jour | RES | ligne « Salles, campus, équipements… » (SAL) |
| Séances du jour sans appel | séances d'aujourd'hui sans appel validé | VSC | ligne « Appel, corrections, signalements » (VIE) |
| Changements de l'étudiant | séances annulées ou déplacées, 7 jours | EDT | étudiant, sa classe |
| Observation : portée, heures, volumes | `/auth/me` (portée, fin), lectures sans nominatif | ADM, EDT | `observation.lire` (nommé par ADM-01 ; `sansNominatif`) |
| Direction : versions à valider | EDT-10 | EDT | `planning.valider` (nommé par ADM-01, A4) |

Toute route est **aussi** vérifiée par le test `routes.declarees` d'ADM-01. Une route qui sert un compteur ne renvoie **jamais** plus que son compte et trois lignes.

## 7. Sécurité, isolation et exigences produit

- **Droits** : le site masque ce que le droit n'ouvre pas ; le serveur décide (ADM-01, § 4.10). Un bloc qui lirait une donnée interdite répond 404 et le bloc **disparaît** (Q8).
- **Observation** : aucune route de ses blocs ne renvoie un nom d'étudiant (`sansNominatif`, test de la matrice).
- **Isolation** : aucun bloc ne lit hors de l'école du compte ; aucune clé d'un autre module n'est exposée.
- **EP-2** (menu sobre, trois clics) : mesuré, § 8. **EP-3, EP-10, EP-19** : chaque bloc charge seul ; une Vue d'ensemble pèse au plus ce que pèse le tableau d'aujourd'hui et moins pour tous les rôles sauf Planification, **mesuré et écrit dans la PR** (RI-37). **EP-11, EP-16** : trois langues, aucune chaîne en dur. **EP-12** : sans objet (aucune donnée nouvelle).
- **EP-17** : le parcours chronométré « de la grille à la tâche la plus fréquente » est écrit pour chaque rôle (§ 8) ; la comparaison avec OpenEduCat Community se fait quand l'essai du plan 08 l'a mesuré.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M10 | [Interfaces vieillies, menus qui submergent](../../etude-marche/14-reprendre-et-depasser.md) (aSc, EduPage, OpenEduCat, Classter) | **appliquée** | menu limité à l'application ouverte ; quatre blocs au plus ; chaque bloc a une question |
| § 1.14, 11 | [étude 18](../../etude-marche/18-regles-interface.md), divulgation progressive | appliquée | deux niveaux : la Vue d'ensemble, puis le volet (RI-12) |
| Orientation 9 déc. (b) | « interface simple, épurée et ergonomique par rôle, comme chez Odoo » | appliquée | une application par rôle ; la Vue d'ensemble est son tableau |
| Orientation 9 déc. (d) | « l'IA dans chaque rôle où elle aide » | **reportée** | hors UIX-14 (Q17) ; une place pour IAG-02 dans Planification |
| EP-18 | Tous les contextes | appliquée | § 7 ter |

Public servi d'abord : le **supérieur** (étape 3). Les blocs sont neutres : le vocabulaire (filière, groupe, séance) suit le profil de l'école (UIX-02, RI-24).

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | la Vue d'ensemble de l'enseignant ne suppose aucun appareil de l'élève ; le bloc « Aujourd'hui » dit « Faire l'appel » aussi pour l'appel sur papier (MOB-08) | parcours de l'enseignant |
| **B. Connexion lente ou coupée** | chaque bloc charge seul : un bloc en échec dit « Réessayer » et n'arrête pas les autres ; poids mesuré (RI-37) ; hors ligne, la Vue d'ensemble de l'enseignant et de l'étudiant montre les séances déjà chargées, marquées « Hors ligne » | mesure en Slow 3G dans la PR |
| **C. Ordinateur et projecteur, ou rien dans la salle** | aucune Vue d'ensemble ne se projette ; aucun bloc n'a de version imprimée en dehors de l'emploi du temps | sans objet |

Aucun pays supposé : les jours de la semaine, les fériés et la devise viennent de la configuration de l'école.

## 8. Tests

- **Unitaires** : un test par bloc (quatre états, un chiffre qui mène à ses lignes) ; **un test du catalogue** : chaque entrée du menu d'aujourd'hui (§ 4.6) apparaît dans **une et une seule** application ; chaque droit d'entrée de § 4.5 est dans la matrice ; aucune clé de traduction en double (§ 4.8).
- **Parcours** (Playwright) : un par rôle, qui se connecte, arrive sur la grille, ouvre son application et **compte les clics jusqu'à sa tâche la plus fréquente** (trois au plus : EP-2, EP-17) ; le **cas du compte cumulé** (§ 4.5) ; le **cas de l'observateur** (aucun nom d'étudiant, bandeau permanent) ; le cas d'une adresse **non permise** (message et retour à la grille) ; axe-core sur chaque Vue d'ensemble.
- **Régression** : `/dashboard/admin`, `/dashboard/enseignant`, `/dashboard/etudiant` redirigent et ne cassent pas le parcours « premier administrateur ».
- **Mesure** : poids de chaque Vue d'ensemble et premier chargement (RI-37, EP-19), écrits dans la PR.

## 9. Étapes de livraison

1. **Ce plan** : commit seul ; relecture du coordinateur ; visa du chef. Les réponses au § 3.2 et 3.3 sont reprises ici.
2. **Après ADM-01 lot d** (navigation par application, catalogue par rôle, garde par droit) : **UIX-14a** : les gabarits de Vue d'ensemble (page, blocs, états, bandeau lecture seule, sélecteur) et les **applications dont les blocs existent déjà** : Planification, Pédagogie (Suivi, séances à vérifier), Espace enseignant, Portail étudiant, Salles (occupation). M.
3. **UIX-14b** : les routes de lecture manquantes du § 6 (une PR par module propriétaire, contrat d'abord) puis les Vues d'ensemble de Scolarité, Vie scolaire, Administration système, Comptabilité, Observation. L.
4. **UIX-14c** : la Direction (après EDT-10 pour « À décider ») ; le retrait de `AdminDashboard.jsx` ; les redirections. S.
5. À chaque fonction qui livre un module à venir : son bloc (§ 4.3), par l'agent de cette fonction.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| L'ancien `admin` perd son tableau d'un coup | la migration lui donne tous les rôles du personnel (A3) : chaque bloc a sa maison (§ 4.4) ; livraison de **UIX-14a à c dans une seule version** visible, et le tableau ancien reste derrière un interrupteur jusqu'à la recette |
| Une application sans bloc existant paraît vide (Comptabilité) | un seul bloc réel, **sans** case vide ; le menu porte le reste |
| Trop de tuiles pour un compte à huit rôles | recherche de la grille (UIX-15) ; tri propriétaire d'abord ; pastille écartée (Q14) |
| Un module à venir surcharge une Vue d'ensemble | règle des quatre blocs ; l'agent qui livre le module retire un bloc ou le met dans une rubrique |
| Le plan dépend d'ADM-01, lot d | rien du code d'UIX-14 n'est livré avant lui (§ 5) |
| Les captures du chef (studio) | **hors dépôt** (décision du 8 déc.) ; le Studio n'est ici qu'une entrée de menu |

**Retour arrière** : l'ancien tableau reste dans le dépôt jusqu'à UIX-14c ; une redirection se retire en une ligne.

## 11. Hors périmètre

- Le **Studio de planification** (EDT-09), la **validation** (EDT-10), l'**IA** (IAG-02, Q17) ; les modules à venir (FIN, PAI, RHP, VSC-03, VSC-08, VSC-13, INS, DOC).
- L'**application mobile** : elle reprend ce découpage avec MOB (MOB-07, MOB-10) ; la Vue d'ensemble de l'enseignant et de l'étudiant y existe déjà sous forme d'onglet.
- Les **pages de gestion** elles-mêmes (une rubrique garde son écran).
- Le **sélecteur d'espaces** (« Planner » et les autres espaces) : inchangé.
- Le **parent** (ADM-05) : aucune Vue d'ensemble.
- Les **fonctions de l'école** (T2) : l'écran des interrupteurs est un lot d'ADM.

## 12. Maquettes

Treize pages **HTML statiques**, images et chiffres **neutres** (noms inventés, aucune donnée réelle, aucune école ; `scripts/verifier-neutre.mjs`), aux couleurs de la charte (`shared/charte/jetons.json`, Inter). Chaque page montre la **Vue d'ensemble** de l'application, en clair, avec ses blocs, ses états, son action principale. Captures PNG à 1440 px et à 390 px.

| N° | Page | Montre |
|---|---|---|
| 00 | [Grille d'un compte cumulé](uix-14/maquettes/00-grille-cumul.html) | une direction d'études (DIR, PED, PLN) : quatre tuiles, propriétaires d'abord |
| 01 | [Administration système](uix-14/maquettes/01-administration-systeme.html) | usage, journal, identité |
| 02 | [Direction](uix-14/maquettes/02-direction.html) | « À décider » et « L'école cette semaine » |
| 03 | [Scolarité](uix-14/maquettes/03-scolarite.html) | à traiter, étudiants |
| 04 | [Pédagogie](uix-14/maquettes/04-pedagogie.html) | préparation, suivi, séances à vérifier |
| 05 | [Planification](uix-14/maquettes/05-planification.html) | l'ancien tableau, avec « Planifier une séance » et les prochaines séances |
| 06 | [Salles](uix-14/maquettes/06-salles.html) | réservations, occupation, indisponibilités |
| 07 | [Comptabilité](uix-14/maquettes/07-comptabilite.html) | heures du mois, export |
| 08 | [Espace enseignant](uix-14/maquettes/08-espace-enseignant.html) | aujourd'hui, groupes, à faire, service |
| 09 | [Bibliothèque](uix-14/maquettes/09-bibliotheque.html) | s'ouvre sur Documents (pas de Vue d'ensemble) |
| 10 | [Portail étudiant](uix-14/maquettes/10-portail-etudiant.html) | aujourd'hui, changements, annonces, examens |
| 11 | [Vie scolaire](uix-14/maquettes/11-vie-scolaire.html) | téléphones, séances sans appel |
| 12 | [Observation](uix-14/maquettes/12-observation.html) | accès, heures, enseignements, bandeau permanent |

Les maquettes sont **une illustration du plan**, pas du code : elles fixent l'ordre des blocs, le texte des questions et l'action principale. Le gabarit réel suit `components/dashboard/Bloc.jsx` et `Chiffre.jsx`.
