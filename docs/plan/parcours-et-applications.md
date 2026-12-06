# Parcours d'un établissement, actions gratuites et applications vendues

| | |
|---|---|
| Demande | chef, 4 déc. 2026 : un parcours complet de l'utilisation de Planner par un établissement, et un découpage en modules (« apps qui seront vendues ») ; puis, le même jour, les applications vendables relevées chez OpenEduCat, Go4School et Odoo, et les actions de chaque rôle écrites dans chaque module |
| Rédigé par | Claude Code (Opus 5.5), coordinateur ; version 3 du 2026-12-04 ; réponses du chef inscrites par Claude n° 2 (tâche T5) |
| État | **validé par le chef le 4 déc.** (« je valide », version 3, `5a88e1e5`) avec les propositions des questions 1 à 15 ; précisions du chef du même jour : questions 16 à 24 (§ 7) ; la vente reste gelée (5 nov.) : aucun prix ici |
| Sources | `docs/plan/modules/*.md` et `decisions.md` sur `main` (`25a3794a`) ; tuiles de `shared/charte/README.md` ; VEN-01 ; pages publiques lues le 4 déc. 2026 (§ 6) |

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
   - créer un quiz à partir de ses ressources (PDF, DOCX, Excel, MP4…), lancer un quiz en direct en classe (précision du 4 déc. : les jeux pédagogiques de Planner sont vendus, question 16) ;
   - faire un sondage, recevoir l'avis des étudiants sur le cours, le module et sur lui-même.
8. **Principe des modules vendus.** Tout ce qu'un établissement peut utiliser **seul** est un module vendu. Une école peut ne prendre que la planification optimale et garder ses autres outils.
9. **Chaque module dit, en bref, les actions de chaque rôle** : enseignant, étudiant, parent, scolarité et administration (§ 5).

## 2. Action ou module : la règle

- Une **action** est ce qu'une personne fait pour elle-même ou pour sa classe : un enseignant, un étudiant, un parent, un agent. Elle est **gratuite** pour cette personne.
- Un **module** est ce qui fait tourner un domaine de l'établissement pour l'administration : calculer, gérer, encaisser, piloter, rendre compte. Il est **vendu**, et il peut s'utiliser seul.
- Une action liée à un module vendu reste gratuite. Si l'école n'a pas ce module, l'action prend sa forme simple quand elle en a une (marquée ★ au § 5). Par exemple, « signaler un problème » part en notification à l'administration ; avec Ressources, il devient un ticket suivi.

## 3. Le parcours complet d'un établissement

Une année type. Les colonnes « Gratuit » et « Module » disent ce qui sert à chaque étape.

| # | Étape | Qui | Gratuit (actions, socle) | Module vendu |
|---|---|---|---|---|
| 1 | Découvrir, essayer | directeur | site, démonstration | — |
| 2 | Ouvrir l'établissement | Planner | base de l'école, premier administrateur | choix des modules (VEN-01) |
| 3 | Se présenter, ouvrir l'année | administrateur | identité, profil, année, périodes, calendrier | — |
| 4 | Créer les comptes | administrateur | personnes, rôles, import | — |
| 5 | Décrire les lieux | administrateur | liste simple des salles | **Ressources** |
| 6 | Décrire l'enseignement | responsable pédagogique | — | **Planification** |
| 7 | Donner ses disponibilités | enseignant | **action** | lue par Planification |
| 8 | Calculer, ajuster, publier | administrateur | emploi du temps saisi ou importé (question 1) | **Planification** |
| 9 | Voir son emploi du temps | enseignant, étudiant, parent | **action** (site, mobile, agenda) | — |
| 10 | Faire cours | enseignant | **actions** : supports, devoirs, quiz, quiz en direct, sondages | Bibliothèque partagée (question 4) ; **Jeux pédagogiques** (question 16) ; option IA (question 5) |
| 11 | Faire l'appel | enseignant | **action** : QR code, après coup, hors ligne | — |
| 12 | Demander, signaler | enseignant, étudiant | **actions** : report, document, problème | Planification, Documents, Ressources |
| 13 | Recevoir les avis | enseignant | **action** : avis sur son cours, son module, lui-même | campagnes (question 3) |
| 14 | Suivre l'assiduité, compter les heures | administration | — | **Suivi**, puis **Vacataires et heures** |
| 15 | Évaluer | enseignant, jury | notes de sa classe (question 2) | **Évaluations** |
| 16 | Familles, vie de l'école | administration | annonces | **Vie scolaire et familles**, services (§ 6) |
| 17 | Recruter, encaisser | admissions, caisse | — | **Inscriptions**, **Frais et caisse**, **Paiements en ligne** |
| 18 | Délivrer des documents | secrétariat | la demande est une action | **Documents vérifiables** |
| 19 | Piloter, rendre compte | direction | — | **Pilotage**, **Échanges avec l'État** |
| 20 | Clore et reconduire | administrateur | archivage, reconduction | — |

## 4. Les actions gratuites du socle (validé le 4 déc.)

Ces actions existent même si l'école n'a acheté aucun module.

| Pour | Actions |
|---|---|
| **Enseignant** | voir son emploi du temps ; donner ses disponibilités ; demander un report ; faire l'appel (QR code, après coup, hors ligne) ; envoyer un support (PDF, DOCX, Excel, MP4…) ; créer un devoir et le corriger ; créer un quiz, y compris à partir de ses ressources, au besoin avec sa propre clé d'API (question 17) ; lancer un quiz en direct en classe ; faire un sondage ; recevoir l'avis des étudiants ; demander un document ; signaler un problème de salle ou de matériel ; écrire à sa classe ; ouvrir des créneaux de rendez-vous (question 11) |
| **Étudiant** | voir son emploi du temps ; scanner l'appel ; recevoir les supports ; rendre un devoir ; faire un quiz ; répondre à un sondage ; donner son avis ; demander un document ; signaler un problème |
| **Parent** | voir l'emploi du temps et les annonces de son enfant ; prendre un rendez-vous avec un enseignant |
| **Scolarité, administration** | comptes, année, calendrier, annonces, liste des salles, emploi du temps saisi ou importé (question 1) |

La tuile « Présences » disparaît des applications vendues : l'appel est une action. Les tuiles « Espace de cours » et « Quiz » deviennent l'**espace enseignant**, gratuit. Les jeux pédagogiques de Planner forment un module vendu (question 16).

## 5. Les modules vendus et les actions de chaque rôle (validé le 4 déc.)

Ce que le module apporte à l'administration est vendu. Les actions des rôles sont gratuites pour la personne ; ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4).

| Module (code) | Seul ? | Scolarité, administration | Enseignant | Étudiant | Parent |
|---|---|---|---|---|---|
| **Planification** (EDT) | **oui** | décrire classes, cours et volumes ; calculer, vérifier, ajuster ; versions et publication ; traiter reports et imprévus ; examens et surveillances | ★ voir son emploi du temps ; ★ donner ses disponibilités ; ★ demander un report ; voir ses surveillances | ★ voir son emploi du temps, ses examens, les changements | ★ voir l'emploi du temps de son enfant |
| **Ressources** (RES) | oui ; inclus avec Planification | sites, salles, capacité et marge, équipements, matériel ; réservations ; tickets et maintenance ; plus tard les stocks | réserver une salle ou du matériel ; ★ signaler un problème, suivre son ticket | ★ signaler un problème ; réserver une salle de travail (question 13) | — |
| **Suivi** (SUI) | oui, sur un emploi du temps saisi ou importé | assiduité par classe et par élève, alertes, justificatifs, visas, heures réalisées | ★ faire l'appel ; viser sa séance ; voir l'assiduité de sa classe | ★ scanner l'appel ; voir ses absences ; déposer un justificatif | voir les absences ; justifier (avec Vie scolaire) |
| Vacataires et heures (RHP) | avec Suivi | service prévu et réalisé, vacations, état de paie à exporter | voir ses heures, valider son relevé | — | — |
| Évaluations (VSC) | oui | maquettes, crédits, jurys, bulletins, relevés, mémoires | ★ saisir les notes de sa classe (question 2) ; siéger en jury | voir ses notes et relevés ; réclamer sur une note | voir les bulletins |
| Vie scolaire et familles (VSC) | oui | dossier de l'élève, responsables, discipline, activités, absences prévenues | noter un incident ; écrire aux familles | voir ses sanctions et activités | compte famille ; prévenir une absence ; écrire à l'école |
| Inscriptions (INS) | oui | prospects, candidatures, dossiers, décisions, réinscription | — | se réinscrire | inscrire son enfant, suivre le dossier |
| Frais et caisse (FIN) | oui | frais, échéanciers, caisse, reçus, relances, export comptable | — | voir son solde et ses reçus | voir le solde et les reçus |
| Paiements en ligne (PAI) | avec Frais et caisse | rapprochement des paiements | — | payer en ligne | payer en ligne |
| Documents vérifiables (DOC) | oui | modèles, délivrance, signature (question 12), vérification | ★ demander une attestation | ★ demander un document, le télécharger | demander un certificat |
| Pilotage (PIL) | avec un autre module | tableaux de bord ; campagnes d'avis sur les enseignants (question 3) | voir les résultats qui le concernent | répondre aux campagnes | — |
| Échanges avec l'État (ETA) | avec Vie scolaire ou Évaluations | Massar, puis d'autres connecteurs | — | — | — |
| Stages (STA) | oui | offres, conventions, tuteurs, suivi | suivre et noter ses stagiaires | chercher une offre, déposer convention et rapport | — |
| Formation et financeurs (FOR) | oui | sessions de formation continue, financeurs, feuilles d'émargement | animer une session | suivre une session, signer sa présence | — |
| Jeux pédagogiques (JEU) | oui (question 16) | allumer les jeux de Planner (terminal, simulations à défis, atelier) pour l'école | lancer un jeu au tableau ; suivre la progression de sa classe | jouer sur son téléphone, réussir des défis, voir sa progression | — |
| Option IA (IAG) | option | quota de l'école | générer un quiz ou un résumé depuis un support, au-delà du quota gratuit (question 5) | réviser avec un tuteur | — |

## 6. Ce que vendent OpenEduCat, Go4School et Odoo (lu le 4 déc. 2026)

Pages lues : `openeducat.org/features/`, `go4school.net/fr#modules`, `odoo.com/fr_FR/page/all-apps`. Résumé de ce qu'elles annoncent, sans leurs prix.

- **OpenEduCat** (logiciel de gestion d'école, une base libre et des offres payantes) : environ 74 fonctions en 8 familles. On y trouve admissions, examens, enseignants, frais, emploi du temps, présences, devoirs, congés, plateforme de cours, quiz, bibliothèque, tableaux de bord, correction de feuilles optiques, signature électronique, documents, événements, mémoires, application mobile, présence biométrique, transport, internat, cantine, placement, sondages, tickets d'assistance, forums, relevés sécurisés, réclamations, annonces, rendez-vous, évaluation des cours, et des liaisons vers Moodle, Zoom, Meet, Teams et WhatsApp. Il s'appuie sur Odoo pour la comptabilité, les achats, les stocks, la paie et la relation client.
- **Go4School** (gestion scolaire) : un cœur de 6 modules (scolarité et notes, configuration, documents, studio de documents, RH, frais), 8 modules en plus (comptabilité, dépenses, paie, stocks, communication, restauration, santé, flotte de véhicules), et des services inclus ou payés à l'usage (indicateurs, crédits d'IA, crédits de SMS, stockage de 10 à 50 Go, partage, analyses, outils d'enseignement et d'apprentissage).
- **Odoo** (suite de gestion généraliste) : 49 applications en 9 familles, chacune activable seule. Pour une école, les plus proches sont l'assistance, la maintenance, les rendez-vous, les événements, les sondages, la signature, les documents, la formation en ligne, la flotte, les dépenses, les achats, l'inventaire, le recrutement, les congés et la paie.

Ce que Planner en retient. Le tableau a été validé avec le document le 4 déc. ; les lignes qui renvoient à une question sont décidées par sa réponse, les autres sont des orientations, à préciser quand leur module sera conçu.

| Ce qu'ils vendent | Proposition pour Planner | Actions des rôles |
|---|---|---|
| tickets d'assistance, maintenance | dans **Ressources** (déjà prévu) | enseignant, étudiant : signaler, suivre |
| stocks, achats, inventaire | dans **Ressources**, plus tard | logistique : entrées, sorties, inventaire |
| restauration, cantine | **Restauration**, nouveau module candidat (question 7) | parent : réserver un repas, payer ; étudiant : voir le menu |
| transport, flotte | **Transport**, module candidat (question 7) | parent : inscrire, voir la ligne et les retards |
| internat | **Internat**, module candidat (question 7) | étudiant : voir sa chambre ; parent : autorisations de sortie |
| bibliothèque (prêts de livres) | **Bibliothèque** : prêts physiques ajoutés à la bibliothèque numérique (question 4) | étudiant : réserver, emprunter, prolonger |
| santé, infirmerie | **Santé**, module candidat après avis juridique (question 7) | parent : fiche de santé ; infirmerie : passages |
| comptabilité, paie complète | **ne pas construire** : exporter vers l'outil de l'école (question 8) | — |
| dépenses | dans **Frais et caisse** (sorties de caisse) | — |
| communication, crédits de SMS | messages et e-mails gratuits ; SMS en crédits payés à l'usage (question 9) | enseignant : écrire à sa classe |
| présence biométrique | **refuser** (question 10) | — |
| rendez-vous | **action gratuite** (question 11) | enseignant : ouvrir des créneaux ; parent : réserver |
| événements | annonces du socle, avec inscription simple | étudiant, parent : s'inscrire |
| signature électronique | dans **Documents vérifiables** (question 12) | étudiant : signer sa convention de stage |
| réclamations | action gratuite, vers Évaluations (note) ou vers un ticket | étudiant : réclamer, suivre |
| sondages, évaluation des cours | action gratuite et Pilotage (déjà prévu) | — |
| forums | plus tard, dans l'espace enseignant | — |
| correction de feuilles optiques | dans Évaluations, plus tard (question 14) | enseignant : scanner les copies |
| plateforme de cours, liaisons Moodle et Teams | l'espace enseignant gratuit ; une liaison vers Moodle, Zoom ou Meet pour les écoles qui les gardent (question 15) | — |
| studio de documents, relevés sécurisés | dans **Documents vérifiables** | — |
| placement, insertion | dans **Stages** | étudiant : offres d'emploi |
| stockage (quota) | quota par établissement (question 4) | — |
| crédits d'IA | **Option IA** (déjà prévu) | — |

## 7. Questions au chef et réponses

Le chef a validé le 4 déc. (« je valide ») les propositions des questions 1 à 15. Les questions 16 à 21 lui ont été posées le même jour par Claude n° 2 (tâche T5, outil de questions) ; il a suivi les propositions, sauf à la question 16, qui reprend sa propre réponse.

1. **Emploi du temps gratuit.** Pour que l'appel, les reports et « voir son emploi du temps » marchent sans Planification, il faut un emploi du temps **saisi à la main ou importé** dans le socle. Le calcul optimal reste vendu. Proposition : oui. **Réponse : oui.**
2. **Notes.** Saisir les notes de sa classe et les montrer à ses étudiants est une action gratuite (Classroom le fait) ; bulletins, crédits et jurys restent dans Évaluations ? Proposition : oui. **Réponse : oui.**
3. **Avis.** L'enseignant reçoit gratuitement l'avis sur son propre cours. Une campagne de l'administration sur tous les enseignants relève de Pilotage, vendu ? Proposition : oui. **Réponse : oui.**
4. **Bibliothèque.** L'envoi des supports est gratuit, avec un quota de stockage par établissement. La bibliothèque partagée (StudyLib), avec les prêts de livres papier, est vendue ? Proposition : oui, quota à fixer après mesure. **Réponse : oui ; quota fixé après mesure.**
5. **IA.** La génération d'un quiz par l'IA est gratuite dans un quota, puis passe par l'option IA ? Proposition : oui, quota à fixer après mesure. **Réponse : oui ; quota fixé après mesure.**
6. **Signalement.** Sans Ressources, un problème part en notification ; avec Ressources, il devient un ticket suivi ? Proposition : oui. **Réponse : oui.**
7. **Nouveaux modules candidats.** Restauration, Transport, Internat et Santé s'ajoutent au registre comme « candidats », sans calendrier, après les modules du § 5. Santé attend un avis juridique (données de santé, souvent de mineurs). Proposition : oui. **Réponse : oui.**
8. **Comptabilité et paie.** Planner ne fait ni la comptabilité générale ni la paie complète ; il exporte vers l'outil de l'école. Proposition : oui. **Réponse : oui.**
9. **SMS.** Les messages dans l'application et les e-mails sont gratuits ; les SMS coûtent à chaque envoi et passent par des crédits payés à l'usage, comme l'IA. Proposition : oui. **Réponse : oui.**
10. **Présence biométrique.** Planner ne la propose pas (données biométriques). Proposition : non, on ne la fait pas. **Réponse : Planner ne la fait pas.**
11. **Rendez-vous.** L'enseignant ouvre des créneaux et le parent ou l'étudiant en réserve un : action gratuite. Proposition : oui. **Réponse : oui.**
12. **Signature électronique.** Elle va dans Documents vérifiables (conventions de stage, contrats de vacation), après vérification du cadre légal marocain. Proposition : oui. **Réponse : oui, après vérification du cadre légal.**
13. **Salles de travail.** Un étudiant peut réserver une salle libre avec Ressources. Proposition : oui, si l'école l'active. **Réponse : oui, si l'école l'active.**
14. **Feuilles optiques.** La correction de QCM sur papier scanné entre dans Évaluations, plus tard. Proposition : oui, en dernier. **Réponse : oui, en dernier.**
15. **Liaisons.** Une école qui garde Moodle, Zoom ou Meet peut y relier Planner (lien de visioconférence dans la séance, export des notes). Proposition : oui, après l'espace enseignant. **Réponse : oui, après l'espace enseignant.**

16. **Jeux pédagogiques.** Réponse du chef : l'accès aux jeux pédagogiques que Planner crée est **payant** ; l'enseignant conçoit gratuitement, depuis son espace, ses quiz et ses sondages. Confirmé ensuite : les jeux de Planner (terminal, simulations à défis, atelier : module JEU) forment un **module vendu, utilisable seul** ; le quiz en direct en classe (QUI) reste gratuit.
17. **Clé d'API de l'enseignant.** L'enseignant peut aussi préparer ses quiz avec son propre agent et sa clé d'API. **Réponse : oui**, une fonction IAG « à concevoir » : la clé est à lui, chiffrée, jamais lue par l'école ni par Planner ; ses appels ne comptent pas dans le quota gratuit. Enjeu de sécurité : le plan revient au chef.
18. **Tables des Enseignements.** `Cours`, `CoursComposante`, `Enseignement`, `EnseignementEnseignant`, `EnseignementGroupe`, `Groupe` et `Filiere` vont dans Planification (EDT) ; `Enseignant` et `CompetenceEnseignant` restent dans Personnes (ADM). **Réponse : oui.**
19. **Fonctions à cheval sur deux modules.** COM-04 (guichet des demandes), COM-05 (rendez-vous), MOB-08 (appel hors ligne), VSC-03 (absences prévenues, justificatifs) et VSC-06 (assiduité pour les bourses) gardent leur module et leur numéro ; RES et SUI les citent. **Réponse : oui.**
20. **Besoins sans fonction.** Tickets et maintenance, réservation d'une salle de travail, alertes d'assiduité : fonctions RES et SUI nouvelles, « à concevoir », sans étape ni taille. **Réponse : oui.**
21. **Modules candidats.** SER-01 à SER-03 gardent leur étape ; « candidat, sans calendrier » veut dire inscrit au registre, sans chantier ouvert. Restauration, Transport et Internat renvoient à SER-01, SER-02 et SER-03 ; Santé renvoie à VSC-14 et attend l'avis juridique. **Réponse : oui.**
22. **Calendrier de l'année.** L'étape 3 du § 3 le met dans le socle, mais ses données sont à EDT : `Evenement` (fériés, vacances, événements qui bloquent les affectations) et la route `calendrier` ; il n'y a pas de table `Calendrier`, et `AnneeUniversitaire` et `Periode` sont à ADM. Proposition : `Evenement` reste à EDT, et VEN-01 garde le calendrier allumé quand Planification est éteinte. **Réponse : oui.**
23. **GRP (groupes et réseaux d'écoles).** Il n'est classé ni au § 4 ni au § 5. Proposition : « non classé », hors registre, jusqu'à sa reprise à l'étape 7. **Réponse : oui.**
24. **Conceptions qui anticipent VEN-01.** `qje-17-separer-quiz-jeux.md` (point 4) fait de Quiz un « module vendable », contraire à la réponse 16 ; `uix-09-grille-applications.md` (question 2) grisera les modules non achetés, ce qui suppose la liste du registre. Proposition : l'écart est noté dans le plan de VEN-01 et ces deux conceptions sont corrigées avec celle de VEN-01, pas avant. **Réponse : oui.**

Salles et campus : la décision de 11 h les plaçait dans Planification ; celle des applications, prise ensuite le même jour, et le § 1 (point 3) les mettent dans **Ressources**. Planification lit ces tables.

## 8. Travaux qui en découlent (répartition du 4 déc.)

| Tâche | Agent | Livrable | Code |
|---|---|---|---|
| A. Ce document, puis les fichiers de module (RES, SUI, EDT) et `docs/plan/README.md` après le visa | coordinateur, puis Claude n° 2 (tâche T5, 4 déc.) | branche `doc/parcours-applications` | non |
| B. **Audit de l'espace enseignant** : chaque action du § 4 relevée dans le code (site et mobile), avec ce qui existe, ce qui manque et ce qui est bridé | agent de Cursor | `docs/conception/espace-enseignant/audit-actions.md` | non |
| C. **Parité Classroom et Moodle** : les actions gratuites de Classroom, Moodle et Teams pour l'enseignant et l'étudiant, avec leurs sources | Codex, avec lecture du web | `docs/etude-marche/parite-classroom-moodle.md` | non |
| D. Plan de VEN-01 (registre des modules) mis à jour : actions gratuites, modules utilisables seuls, dépendances, modules candidats du § 6 | Claude n° 2 (tâche T5, 4 déc.) | `docs/plan/modules/VEN-vente-modules.md` | non |
