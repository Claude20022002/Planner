# Parcours d'un établissement, actions gratuites et applications vendues

| | |
|---|---|
| Demande | chef, 4 déc. 2026 : un parcours complet de l'utilisation de Planner par un établissement, et un découpage en modules (« apps qui seront vendues ») |
| Rédigé par | Claude Code (Opus 5.5), coordinateur ; version 2 du 2026-12-04, après les réponses du chef |
| État | décidé en principe (§ 1) ; **§ 4 à § 6 : propositions à valider** ; la vente reste gelée (5 nov.) : aucun prix ici |
| Sources | `docs/plan/modules/*.md` et `decisions.md` sur `main` (`25a3794a`) ; tuiles de `shared/charte/README.md` ; VEN-01 |

## 1. Décidé par le chef (4 déc.)

1. **Planification** est l'application de base : le moteur (MOT) et la conception des emplois du temps (EDT). Elle garde le code **EDT**.
2. **Suivi** est un module à part (code **SUI**) : appel, présences, visas, heures réalisées. Il lit la planification.
3. **Ressources** est un module (code **RES**) : sites, campus, salles, équipements, matériel réservable, réservations, plus tard les stocks. Les enseignants restent dans Personnes ; leurs disponibilités sont dans Planification.
4. **Enseignements** (classes, groupes, cours, volumes) fait partie de Planification.
5. Le socle comprend Établissement, Personnes, Annonces et notifications. L'application mobile est un canal.
6. Les fonctions en cours gardent leur numéro ; les nouvelles prennent le code de leur module.
7. **Principe des actions gratuites.** Tout ce qu'un enseignant fait gratuitement sur Google Classroom ou Moodle, il le fait gratuitement sur son profil Planner, **sur un seul site, sans changer de page**. Par exemple :
   - envoyer un support, faire l'appel par QR code, voir son emploi du temps ;
   - demander un report ou un document, signaler un problème à la logistique ;
   - créer un devoir, donner ses disponibilités ;
   - créer un quiz à partir de ses ressources (PDF, DOCX, Excel, MP4…), lancer un jeu en classe ;
   - faire un sondage, recevoir l'avis des étudiants sur le cours, le module et sur lui-même.
8. **Principe des modules vendus.** Tout ce qu'un établissement peut utiliser **seul** est un module vendu. Une école peut ne prendre que la planification optimale et garder ses autres outils.

## 2. Action ou module : la règle

- Une **action** est ce qu'une personne fait pour elle-même ou pour sa classe : un enseignant, un étudiant, un parent, un agent. Elle est **gratuite**, incluse pour tout établissement qui utilise Planner.
- Un **module** est ce qui fait tourner un domaine de l'établissement pour l'administration : calculer, gérer, encaisser, piloter, rendre compte. Il est **vendu**, et il peut s'utiliser seul.
- Une action qui dépend d'un module vendu reste gratuite. Si l'école n'a pas ce module, l'action prend sa forme simple. Par exemple, « signaler un problème » part en notification à l'administration ; avec Ressources, il devient un ticket suivi.

## 3. Le parcours complet d'un établissement

Une année type. Les colonnes « Gratuit » et « Module » disent ce qui sert à chaque étape. Le détail de ce qui existe aujourd'hui sera relevé par l'audit de l'espace enseignant (§ 7, tâche B).

| # | Étape | Qui | Gratuit (actions, socle) | Module vendu |
|---|---|---|---|---|
| 1 | Découvrir, essayer | directeur | site, démonstration | — |
| 2 | Ouvrir l'établissement | Planner | base de l'école, premier administrateur | choix des modules (VEN-01) |
| 3 | Se présenter, ouvrir l'année | administrateur | identité, profil, année, périodes, calendrier | — |
| 4 | Créer les comptes | administrateur | personnes, rôles, import | — |
| 5 | Décrire les lieux | administrateur | liste simple des salles | **Ressources** : sites, capacités, marge, équipements, matériel |
| 6 | Décrire l'enseignement | responsable pédagogique | — | **Planification** |
| 7 | Donner ses disponibilités | enseignant | **action** | lue par Planification |
| 8 | Calculer, ajuster, publier | administrateur | emploi du temps saisi ou importé (question 1) | **Planification** : calcul optimal, vérification, versions, préparation, publication |
| 9 | Voir son emploi du temps | enseignant, étudiant, parent | **action** (site, mobile, agenda) | — |
| 10 | Faire cours | enseignant | **actions** : supports, devoirs, quiz depuis ses ressources, jeux en classe, sondages | Bibliothèque partagée (question 4) ; option IA (question 5) |
| 11 | Faire l'appel | enseignant | **action** : QR code, appel après coup, hors ligne | — |
| 12 | Demander, signaler | enseignant | **actions** : report, document, problème logistique | reçus par Planification, Documents vérifiables, Ressources |
| 13 | Recevoir les avis | enseignant | **action** : avis des étudiants sur son cours, son module, lui-même | campagnes de l'administration (question 3) |
| 14 | Suivre l'assiduité, compter les heures | administration | — | **Suivi**, puis **Vacataires et heures** |
| 15 | Évaluer | enseignant, jury | saisie de notes de sa classe (question 2) | **Évaluations** : crédits, jurys, bulletins |
| 16 | Familles | administration | annonces | **Vie scolaire et familles** |
| 17 | Recruter, encaisser | admissions, caisse | — | **Inscriptions**, **Frais et caisse**, **Paiements en ligne** |
| 18 | Délivrer des documents | secrétariat | la demande est une action | **Documents vérifiables** |
| 19 | Piloter, rendre compte | direction | — | **Pilotage**, **Échanges avec l'État** |
| 20 | Clore et reconduire | administrateur | archivage, reconduction | — |

## 4. Les actions gratuites (proposition)

| Pour | Actions |
|---|---|
| **Enseignant** | voir son emploi du temps ; donner ses disponibilités ; demander un report ; faire l'appel (QR code, après coup, hors ligne) ; envoyer un support (PDF, DOCX, Excel, MP4…) ; créer un devoir et le corriger ; créer un quiz, y compris à partir de ses ressources ; lancer un jeu en classe ; faire un sondage ; recevoir l'avis des étudiants ; demander un document ; signaler un problème de salle ou de matériel ; écrire à sa classe |
| **Étudiant** | voir son emploi du temps ; scanner l'appel ; recevoir les supports ; rendre un devoir ; faire un quiz ou un jeu ; répondre à un sondage ; donner son avis ; demander un document |
| **Parent** | voir l'emploi du temps et les annonces de son enfant (le compte famille complet est dans Vie scolaire) |
| **Administration** | comptes, année, calendrier, annonces, liste des salles, emploi du temps saisi ou importé (question 1) |

La tuile « Présences » disparaît des applications vendues : l'appel est une action. Les tuiles « Espace de cours » et « Quiz et jeux » deviennent l'**espace enseignant**, gratuit.

## 5. Les modules vendus (proposition)

| Module | Ce qu'il apporte à l'administration | Utilisable seul ? | Code |
|---|---|---|---|
| **Planification** | calcul optimal, vérification, ajustement assisté, versions, préparation, publication, reports et imprévus, examens | **oui** : le cas « planification seule » | EDT |
| **Ressources** | sites, salles, marge et plafond, équipements, matériel, réservations, tickets de logistique ; plus tard les stocks | oui (réservations seules) ; inclus avec Planification | RES |
| **Suivi** | assiduité par classe et par élève, alertes, visas des séances, heures réalisées | oui, sur un emploi du temps saisi ou importé | SUI |
| Vacataires et heures | service, vacataires, état de paie | avec Suivi | RHP |
| Évaluations | crédits, jurys, bulletins, mémoires | oui | VSC |
| Vie scolaire et familles | élèves et responsables, absences prévenues, discipline, activités | oui | VSC |
| Inscriptions | candidatures, accréditations, réinscription | oui | INS |
| Frais et caisse | frais, caisse, reçus, relances, export comptable | oui | FIN |
| Paiements en ligne | paiement, rapprochement | avec Frais et caisse | PAI |
| Documents vérifiables | attestations et certificats | oui | DOC |
| Pilotage | tableaux de bord, campagnes d'avis sur les enseignants (question 3) | avec un autre module | PIL |
| Échanges avec l'État | Massar, puis d'autres connecteurs | avec Vie scolaire ou Évaluations | ETA |
| Stages | offres, conventions, tuteurs | oui | STA |
| Formation et financeurs | formation continue, financeurs | oui | FOR |
| Option IA | génération assistée (quiz depuis un support, tuteur), au-delà d'un quota gratuit (question 5) | option | IAG |

## 6. Questions au chef

1. **Emploi du temps gratuit.** Pour que l'appel, les reports et « voir son emploi du temps » marchent sans Planification, il faut un emploi du temps **saisi à la main ou importé** dans le socle. Le calcul optimal reste vendu. Proposition : oui.
2. **Notes.** Saisir les notes de sa classe et les montrer à ses étudiants est une action gratuite (Classroom le fait), et les bulletins, crédits et jurys restent dans Évaluations ? Proposition : oui.
3. **Avis.** L'enseignant reçoit gratuitement l'avis sur son propre cours. Une campagne lancée par l'administration sur tous les enseignants, avec ses résultats, relève de Pilotage, vendu ? Proposition : oui.
4. **Bibliothèque.** L'envoi des supports est gratuit, avec un quota de stockage par établissement. La bibliothèque partagée de l'école (StudyLib) est vendue ? Proposition : oui, quota à fixer après mesure.
5. **IA.** La création d'un quiz est gratuite ; la génération par l'IA à partir d'un support coûte à chaque appel. Elle est gratuite dans un quota, puis passe par l'option IA ? Proposition : oui, quota à fixer après mesure (le fournisseur n'est pas encore choisi).
6. **Signalement.** Sans Ressources, un problème de logistique part en notification à l'administration ; avec Ressources, il devient un ticket suivi ? Proposition : oui.

## 7. Travaux qui en découlent (répartition du 4 déc.)

| Tâche | Agent | Livrable | Code |
|---|---|---|---|
| A. Ce document, puis les fichiers de module (RES, SUI, EDT) et `docs/plan/README.md` après le visa | coordinateur | branche `doc/parcours-applications` | non |
| B. **Audit de l'espace enseignant** : chaque action du § 4 relevée dans le code (site et mobile), avec ce qui existe, ce qui manque et ce qui est bridé aujourd'hui par une fonctionnalité payante | agent de Cursor | `docs/conception/espace-enseignant/audit-actions.md` | non |
| C. **Parité Classroom et Moodle** : la liste des actions gratuites de Google Classroom, Moodle et Microsoft Teams pour l'enseignant et l'étudiant, avec leurs sources | Codex, avec lecture du web | `docs/etude-marche/parite-classroom-moodle.md` | non |
| D. Plan de VEN-01 (registre des modules) mis à jour : actions gratuites, modules utilisables seuls, dépendances du § 5 | après le visa de ce document | — | non |
