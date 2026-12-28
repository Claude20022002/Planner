# EDT · Une séance retirée se dit « Reportée » partout : plan court (correctif)

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · demande du chef, 26 déc. 2026 : « Un cours peut être reporté, pas annulé » |
| Branche | `fix/seance-reportee-partout`, depuis `origin/main` `cd2acd4f` |
| Rédigé par | session Claude « Recette R1 mobile », le 2026-12-26 |
| À côté | #701 (`fix/mob-seance-reportee`), encore ouverte, fait la même chose sur le téléphone ; ses mots sont repris ici |
| **Validé** | visé par la coordination de Cursor le 26 déc. 2026 (`596319230`, correctif S, sans migration) ; corrections A et B reportées ici, réponses et conditions au § 5 |

Tout ce qui suit est lu dans le code. Rien n'a été lancé, ni test ni base.

## 1. Critère de « terminé »

1. Une séance de cours retirée par l'administration se dit « Reportée » dans les notifications, les courriels, l'agenda et sur le site.
2. Sur le site, sa carte est grisée et marquée « Reportée », ni barrée ni rouge.
3. Les valeurs en base, les routes, les codes de réponse et `STATUS:CANCELLED` ne changent pas.
4. Épreuves d'examen, réservations de salle, rendez-vous et versions de réglages gardent « Annulé ».

## 2. Textes du serveur

| Fichier | Avant | Après |
|---|---|---|
| `controllers/affectationController.js:146` (titre) | Séance annulée | Séance reportée |
| même fichier, `:148` (message) | {cours} du {date} est annulée. | « {cours} » du {date en toutes lettres} est reportée : la nouvelle date vous sera communiquée. |
| `services/planning/imprevus.js:188` (titre) | Séance annulée | Séance reportée |
| même fichier, `:189` (message) | {cours} du {date} est annulée ({motif}). Un rattrapage sera proposé. | « {cours} » du {date en toutes lettres} est reportée ({motif}) : la nouvelle date vous sera communiquée. |
| même fichier, `:181` (erreur) | Indiquez le motif de l'annulation | Indiquez le motif du report |
| `services/desactivation/desactivation.js:38` (titre) | Séance annulée | Séance reportée |
| même fichier, `:39` (message) | La séance du {date} est annulée. Un rattrapage sera proposé. | « {cours} » du {date en toutes lettres} est reportée : la nouvelle date vous sera communiquée. Sans cours : « Séance ». |
| même fichier, `:61` (erreur) | … ou choisissez de les annuler | … ou choisissez de les reporter |
| `services/desactivation/programmation.js:79` | … à confier à un remplaçant ou à annuler | … à confier à un remplaçant ou à reporter |
| `services/planning/traitementHoraire.js:30` (refus, administration ; oubli ajouté le 26 déc., accord de la coordination) | Cette séance n'est plus active : elle est annulée ou déjà à reprogrammer. | Cette séance n'est plus active : elle est déjà reportée ou à reprogrammer. |
| `services/calendrier/envoiEdt.js:69` (courriel et notification du mois) | Annulé : {jour} · {cours} | Reporté : {jour} · {cours} (question 2) |
| même fichier, `:75` (`a_reprogrammer`) | Reporté, date à venir : {jour} · {cours} | inchangé (correction B) |
| même fichier, `:91` | Annulé ou retiré : {jour} · {cours} | Retiré : {jour} · {cours} (question 3) |
| `services/calendrier/ics.js:142` (titre d'agenda de `annule`) | Annulé : {cours} | Reporté : {cours} ; `a_reprogrammer` garde « Reporté, date à venir » (correction B) |
| même fichier, `:148` (description de `annule`) | Séance annulée. | Séance reportée. Sa nouvelle date apparaît dans votre emploi du temps dès qu'elle est fixée. (correction A) |
| `services/presences/appel.js:117`, `apresCoup.js:66` (refus 409) | Séance annulée | Séance reportée |
| `utils/sendEmail.js:208` (courriel que rien n'appelle aujourd'hui) | Les étudiants ont été notifiés de l'annulation de l'ancienne séance. | Les étudiants ont été prévenus de la nouvelle date. |
| `demo/edtFichier.js:96` (démo) | Séance annulée : {cours} | Séance reportée : {cours} |
| même fichier, `:97` | est annulée ({motif}) | est reportée à une date ultérieure ({motif}) |
| `catalogue/parametres/16-imprevus.json`, `ANNULATION` | Annulation d'un cours. La séance reste visible comme annulée. | Report d'un cours sans date. La séance reste visible, marquée « Reportée ». |
| même fichier, `FERMETURE` | Journée annulée : toutes les séances du jour sont à reprogrammer. | Journée sans cours : toutes les séances du jour sont à reprogrammer. |

Le titre « Séance reportée » existe déjà : le téléphone le reconnaît (`mobile/src/alertes/bandeau.js:8`) et lui donne la pastille du report. **Correction C (coordination, 26 déc.)** : sous ce titre, le bandeau « aujourd'hui / demain » ne lit le jour que dans « « Cours » du mardi 15 décembre 2026 est reportée ». Les trois messages ci-dessus prennent donc cette forme, écrite une seule fois (`messageSeanceReportee`, `services/planning/reports.js`) ; `bandeau.js` ne change pas, et les applications déjà installées en profitent. Les notifications déjà enregistrées gardent leur texte.

## 3. Textes du site

`shared/i18n/` sert aussi au téléphone. #701 y remplace déjà ces deux mots par les mêmes.

| Clé | Français, avant | Français, après | Anglais, avant | Anglais, après |
|---|---|---|---|---|
| `status.annule` (`shared/i18n`) | Annulée | Reportée | Cancelled | Rescheduled |
| `status.a_reprogrammer` (`shared/i18n`) | Reportée · date à venir | Reportée | Postponed · date to come | Rescheduled |
| `mesSeances.statuts.annule` | Annulée | Reportée | Cancelled | Rescheduled |
| `mesSeances.statuts.a_reprogrammer` | Reportée · date à venir | Reportée | Postponed · date to come | Rescheduled |
| `monthly.postponed` | Reportée · date à venir | Reportée | Postponed · new date to come | Rescheduled |
| nouvelle clé, fiche d'une séance | (rien) | Cette séance est reportée. Sa nouvelle date vous sera communiquée. | (rien) | This session has been rescheduled. You will be told its new date. |
| `appel`, `annulee` (ligne 433) | Séance annulée : pas d'appel. | Séance reportée : pas d'appel. | Session cancelled: no roll call. | Session rescheduled: no roll call. |
| `incidents.tabs.day` | Journée annulée | Journée sans cours | Cancelled day | Day without classes |
| `incidents.dayIntro` | … toutes les séances du jour sont annulées et notifiées, puis rattrapées une à une … | … toutes les séances du jour sont reportées, les personnes concernées sont prévenues, puis chaque séance est replacée avec l'assistant. | … every session of the day is cancelled and notified, then made up … | … every session of the day is rescheduled and the people concerned are told; each one is then given a new date with the assistant. |
| `incidents.cancelDay` (un, plusieurs) | Annuler {n} séance ; Annuler les {n} séances | Reporter {n} séance ; Reporter les {n} séances | Cancel … | Reschedule … |
| `incidents.dayCancelled` (un, plusieurs) | {n} séance annulée ; {n} séances annulées | {n} séance reportée ; {n} séances reportées | … cancelled | … rescheduled |
| versions, `intro` (ligne 357) | … rétablit ses séances et annule celles des autres versions … | … rétablit ses séances et retire celles des autres versions … | … cancels those of other versions … | … removes those of other versions … |
| versions, `confirmBody` (ligne 364) | … sont annulées. | … sont retirées. | … are cancelled. | … are removed. |
| agenda, `intro` (ligne 794) | (report, annulation, changement de salle) | (report, changement de salle) | (postponement, cancellation, room change) | (rescheduling, room change) |
| publication, `confirmerMessage` (ligne 813) | (séance déplacée ou annulée, report) | (séance déplacée ou reportée) | (session moved or cancelled, postponement) | (session moved or rescheduled) |
| aide, imprévus (lignes 908 et 910) | « Journée annulée » | « Journée sans cours » | a day is cancelled ; the cancelled day | a day has no classes ; the day without classes |
| aide, suivi (ligne 950) | … doit donc être reportée ou annulée, sinon elle est comptée. | … doit donc être reportée, sinon elle est comptée. | … rescheduled or cancelled, otherwise … | … rescheduled, otherwise … |
| aide, alertes (ligne 1100) | Un report ou une annulation arrive dans vos alertes … | Un report arrive dans vos alertes … | A rescheduled or cancelled session arrives … | A rescheduled session arrives … |
| `comptes.annulerSeances` (un, plusieurs) | Annuler la séance à venir ; Annuler les {n} séances à venir | Reporter la séance à venir ; Reporter les {n} séances à venir | Cancel … | Reschedule … |
| `comptes.ouRemplacant` | … plutôt que les annuler … | … plutôt que les reporter … | … instead of cancelling them … | … instead of rescheduling them … |
| `comptes.apercu.bloquant` | … de les annuler, ou confiez-les … | … de les reporter, ou confiez-les … | … to cancel them … | … to reschedule them … |
| accueil public (ligne 1906) | Reports et annulations | Reports de séances | Reschedules and cancellations | Rescheduled sessions |
| accueil public (ligne 1918) | Reports et annulations. Une séance reportée ou annulée est signalée immédiatement … | Reports de séances. Une séance reportée est signalée immédiatement … | A rescheduled or cancelled session … | A rescheduled session … |

**Écrans de l'administration, où deux états se choisissent ou se comparent (question 1) :**

| Endroit | Valeur | Avant | Après |
|---|---|---|---|
| Liste « Statut » de `SeanceDialog.jsx` | `annule` | Annulé | Reportée, date à venir |
| même liste | `reporte` | Reporté | Reportée, nouvelle date fixée |
| Studio (`studioPlanification.*`) | `annule` | Annulée ; Cancelled ; ملغاة | Reportée, date à venir ; Rescheduled, date to come ; مؤجلة، التاريخ لاحقًا |
| Studio, en anglais seulement (`studioPlanification.en.js`) ; accepté par la coordination le 28 déc. | `reporte` | Postponed | Rescheduled |

**Arabe.** Le site n'a de mot arabe pour une séance que dans le studio, à la ligne ci-dessus. `مؤجلة` y traduit déjà « Reportée ». La formule est à faire relire par une personne qui lit l'arabe.

## 4. Aspect sur le site

`annule` et `a_reprogrammer` ont le même aspect, comme sur le téléphone. Une fonction commune, `nAPasLieu`, le décide ; elle est écrite dans `shared/session.js`, à côté d'`estChangee`.

| Endroit | Aujourd'hui | Après |
|---|---|---|
| `emploi-du-temps/CarteSeance.jsx` (grille et liste) | `annule` barrée, à 75 % d'opacité, pastille rouge | fond et bord gris, texte atténué, rien de barré, opacité pleine |
| `emploi-du-temps/FicheSeance.jsx` | cours barré | non barré, avec la phrase « Cette séance est reportée… » |
| `design-system/board/DepartureBoard.jsx` (panneau) | cours barré d'un trait rouge, lampe rouge | texte atténué, lampe grise |
| `design-system/tokens.js`, pastille de `annule` et `a_reprogrammer` | rouge ; orange | gris de `statut-realise`, déjà dans la charte |
| `mesSeances/ListeMesSeances.jsx` | puce rouge ; puce orange | puce grise |
| `edt/DocumentEdtMois.jsx` | mention rouge pour `a_reprogrammer` | mention grise |
| `emploi-du-temps/LienVisio.jsx`, `pages/dashboard/EnseignantDashboard.jsx` | visio et appel cachés pour `annule` seul | cachés aussi pour `a_reprogrammer` |

Une séance déplacée à une date connue (`reporte`) garde sa carte normale et sa pastille orange « Reportée ». Les jetons de `shared/charte/` ne changent pas : le rouge `statut-annule` sert aussi aux erreurs.

## 5. Questions à la coordination

| N° | Question | Proposition |
|---|---|---|
| 1 | Dans la liste « Statut » de l'administration et dans le studio, `annule` et `reporte` porteraient le même mot. On ne saurait plus lequel choisir. | Y préciser : « Reportée, date à venir » et « Reportée, nouvelle date fixée ». Partout ailleurs, « Reportée » seul. |
| 2 | Le courriel et la notification du mois listent aussi les séances qu'une régénération a remplacées, car elles sont `annule` en base. La nouvelle date est alors dans le même message, à la ligne « Ajout ». « Date à venir » y serait faux. | « Reporté : {jour} · {cours} », sans parler de la date. |
| 3 | « Annulé ou retiré » s'applique à une séance qui a disparu de la base, par suppression. | « Retiré : … ». La notification « Séance supprimée » reste aussi telle quelle : une suppression ne promet pas de nouvelle date. |
| 4 | Dans l'agenda, une séance remplacée par une régénération dirait « la nouvelle date vous sera communiquée », alors que la nouvelle séance est déjà dans l'agenda. L'ancienne a `STATUS:CANCELLED` ; selon l'application, elle disparaît ou reste marquée. #701 a laissé ces doublons à part. | Garder la phrase et noter la limite. Retirer ces doublons serait un autre correctif, avec `retirerRemplacees` de #701. **Réponse : correction A**, une phrase vraie dans les deux cas ; les doublons restent hors de ce lot. |
| 5 | L'historique et le commentaire enregistrent « Annulée : {motif} » et « Annulée : enseignant parti ». C'est un texte, mais écrit en base, et l'administration le lit dans la fiche de la séance. | Écrire « Reportée : … » pour les nouvelles lignes, sans toucher aux anciennes. |
| 6 | Les deux refus 409 de l'appel disent « Séance annulée ». La mission dit que les réponses des routes ne changent pas. | Changer la phrase, garder le code 409 et le mode `annulee`. |
| 7 | Le document du mois ne montre pas du tout les séances `annule`, mais montre `a_reprogrammer`. | Ne pas y toucher : ce serait un changement de contenu, pas de mot. |

**Réponses de la coordination, 26 déc. :** oui aux questions 1, 2, 3, 5, 6 et 7 ; correction A pour la 4 ; correction B sur `a_reprogrammer` dans l'agenda et le courriel du mois. Conditions :

1. Avant la question 5, vérifier qu'aucun code ne lit le texte « Annulée : ».
2. Vérifier que les examens, les réservations et les rendez-vous n'utilisent pas les pastilles changées dans `tokens.js` ; sinon, les séparer.
3. `16-imprevus.json` : les textes seulement ; si un test fige le catalogue, prévenir avant de le modifier.
4. Chercher aussi « annulée » dans `frontend/tests`, parcours et simulations.

## 6. Tests, un par canal

| Canal | Test | Où il tourne |
|---|---|---|
| Notification | `integration/imprevus.test.js:163`, `regles.test.js:241` : titre « Séance reportée » ; la phrase entière, avec le cours et la date en toutes lettres ; `desactivation.test.js` : même vérification ajoutée | CI (base MySQL) |
| Courriel | `integration/agenda.test.js:169` et `:183`, `reportPlusTard.test.js:119` : lignes « Reporté : » et « Retiré : » | CI (base MySQL) |
| Agenda | `integration/agenda.test.js:87` : `SUMMARY:Reporté : …`, et `STATUS:CANCELLED` toujours présent | CI (base MySQL) |
| Refus de l'appel | `integration/appelApresCoup.test.js:88` : `/reportée/`, code 409 inchangé | CI (base MySQL) |
| Bandeau du téléphone | `mobile/__tests__/bandeau-changements.test.js` : les phrases exactes du serveur, aujourd'hui et demain, avec et sans motif (test seul, code inchangé) | CI |
| Démo | `demo/edtFichier.test.js` | en local |
| Site | test neuf : mots de `status` et de `mesSeances` en français et en anglais, distinction de la question 1, aucun « annulée » pour une séance ; test neuf de `nAPasLieu` | en local, `test:unit` |

Les tests de l'administration, des examens et des réservations ne bougent pas : c'est la preuve qu'ils gardent « Annulé ». Les tests d'intégration ont besoin de Docker, que je ne lance pas : la CI les prouvera. L'aspect (carte grisée, clair et sombre, 320 px) reste à voir à l'écran, sous le verrou.

## 7. Risques et retour arrière

- Aucune migration, aucune donnée modifiée. Revenir en arrière : `git revert`.
- **Ordre avec #701** : aucun fichier de code commun. Si ce correctif passe le premier, le téléphone dit « Reportée » sur une carte encore barrée, jusqu'à #701. Mieux vaut fusionner #701 d'abord.
- Une notification déjà envoyée garde « Séance annulée ».
