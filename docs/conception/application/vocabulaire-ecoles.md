# Vocabulaire de l'application : les mots des écoles

Référence des textes de l'application de l'étudiant, demandée par le chef le 16 déc. 2026 : des textes humains, et chaque mot pris dans le vocabulaire que les établissements partagent (écoles supérieures, universités, lycées, au Maroc d'abord). Le coordinateur l'a établie, et elle sert aux lots 1, 2 et 3 de la refonte (`mob-ab-c-refonte-ui.md`). Quand un texte n'a pas son mot ici, on prend celui que dirait la scolarité au guichet.

## 1. Écrire comme la scolarité parle à un étudiant

1. **Vouvoyer**, au présent, en phrases courtes. Un texte par idée.
2. **Dire ce qui se passe, puis quoi faire.** « Pas de connexion. Vos notes s'afficheront dès votre retour en ligne. » Et non « Erreur réseau ».
3. **Un écran vide dit pourquoi, et quand il se remplit.** « Vos notes apparaîtront ici dès que l'école les publie. »
4. **Pas de mots de la machine** : ni publication, contexte, maquette, synchroniser, charger, données, requête, ni identifiant technique. On dit : les notes sont « publiées » par l'école, les documents « envoyés ».
5. **Pas de formule** : ni « Voici », ni « N'hésitez pas », ni point d'exclamation, ni « Oups ».
6. **Titres et libellés sans point final.** Un bouton dit son action à l'infinitif : « Déposer le justificatif », « Réessayer », « Garder ».
7. **Dates et nombres comme à l'école** : « mardi 15 décembre », « 9 h – 10 h 45 », « 13,54 / 20 », « 30 crédits sur 30 », « 4e année » (pas « 4ème »).
8. **Rien de propre à une école** : pas de nom d'établissement, de logiciel ni d'enseigne dans les textes. « L'école » désigne l'établissement, quel qu'il soit.

## 2. Les mots

| Notion | Français | Anglais | Arabe (usage marocain) | À éviter |
|---|---|---|---|---|
| Tuile et écran des résultats du semestre | **Notes** ; titre d'écran « Mes notes » | Grades ; « My grades » | النقط | Résultats (c'est le mot des quiz), bulletin pour le supérieur |
| Notes d'un semestre, détaillées | Relevé de notes | Transcript | بيان النقط | Publication |
| Moyenne | Moyenne (« 13,54 / 20 ») | Average | المعدل | Score |
| Crédits | Crédits (« 30 crédits sur 30 ») | Credits | الأرصدة | ECTS seul |
| Décision `valide` | Semestre validé | Semester passed | أسدس مستوفى | Validé seul, sans sujet |
| Décision `non_valide` | Semestre non validé | Semester not passed | أسدس غير مستوفى | Échoué, refusé |
| Décision `ajourne` | Ajourné | Deferred | مؤجل | Recalé |
| Décision `incomplet` | Notes incomplètes | Grades incomplete | نقط غير مكتملة | Incomplet seul |
| Sessions d'examen | Session normale, session de rattrapage | Main session, resit session | الدورة العادية، الدورة الاستدراكية | Seconde chance |
| Épreuves | Examens ; « Mes examens » | Exams | الامتحانات | Évaluations (mot du personnel) |
| Semestre | Semestre (S1, S2) | Semester | الأسدس | Période |
| Année | Année (« 2025-2026 ») ; ni « universitaire » ni « scolaire », pour valoir partout | Year | السنة | Exercice |
| Planning de la semaine | Onglet « Planning » (place comptée) ; titre d'écran « Emploi du temps » | Timetable | استعمال الزمن | Agenda, calendrier |
| Une séance | Séance ; Cours, TD, TP | Class ; lecture, tutorial, lab | حصة | Créneau, événement |
| L'année en périodes | Calendrier de l'année | Year calendar | الجدولة السنوية | Calendrier académique |
| Absences | Absences ; « Absence justifiée », « non justifiée », « justificatif en cours d'examen » | Absences ; excused, unexcused, under review | الغياب ؛ مبرر، غير مبرر | Présence manquée |
| Pièce d'absence | Justificatif (« Déposer un justificatif ») | Absence note | مبرر الغياب | Pièce jointe |
| Cours et ce qui va avec | Cours ; supports de cours | Courses ; course materials | الدروس ؛ المراجع | Ressources pédagogiques |
| Enseignant | Enseignant, enseignante | Teacher | الأستاذ، الأستاذة | Formateur, intervenant |
| Formation suivie | Filière, et niveau (« Génie informatique, 4e année ») | Programme, year | الشعبة، المستوى | Cursus seul |
| Demandes à la scolarité | Documents ; attestation de scolarité, certificat de scolarité, relevé de notes | Documents ; certificate of enrolment, transcript | الوثائق ؛ شهادة مدرسية، بيان النقط | Pièces administratives |
| Service qui les délivre | La scolarité | Registrar's office | مصلحة الشؤون الطلابية | Administration seule |
| Argent | Tuile « Finance » (choix du chef) ; titre d'écran « Mes frais de scolarité » ; échéance, paiement, reçu | Fees ; due date, payment, receipt | رسوم التمدرس ؛ الأجل، الأداء، الوصل | Facture, solde débiteur |
| Stage | Stage ; offres de stage, convention de stage, rapport de stage, soutenance | Internship ; placement agreement, report, defence | التدريب ؛ اتفاقية التدريب | Job |
| Messages de l'école | Annonces | Announcements | الإعلانات | News |
| Ce qui arrive sur le téléphone | Notifications (la cloche) | Notifications | الإشعارات | Push |
| Lieux | Salle (« salle B12 »), amphi | Room | القاعة، المدرج | Local |

L'arabe se relit par une personne arabophone avant toute livraison (voir les 181 libellés en attente chez le chef). On n'ajoute pas de clé arabe sans traduction.

## 3. Qui applique quoi

- **Lot 1** (agent de Cursor) : `etudes/textes.js` et les écrans des notes, des absences et des examens. « Résultats » devient « Mes notes » en titre d'écran. Les décisions et les états suivent le tableau.
- **Lot 2** (Codex) : textes des Cours et de la Bibliothèque.
- **Lot 3** (agent de Cursor, après la fusion des lots 1 et 2) : la tuile « Notes » (`navigation/textes.js`), l'entrée du Compte (`i18n.js`, `app.rubriques.resultats` : « Mes notes », aide « Moyennes, crédits et décision de chaque semestre »), l'écran Finance, puis une passe sur les textes des autres écrans de l'application avec ce document.
- Les clés du code (`resultats`, `/etudes/resultats`) ne changent pas : seul le texte affiché change.
