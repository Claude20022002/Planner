# UIX-14 · Inventaire des écrans par rôle : ce que le plan prévoit, ce que montrent les maquettes, les écarts

Annexe du [plan UIX-14](../uix-14-ecrans-roles.md). Écrite par l'équipe 7 (Interface) de la nuit du 24 déc. 2026, en face de la colonne de l'équipe 5 : `docs/conception/administration/adm-01d/inventaire-ecrans.md` (branche `feat/adm-01d-navigation`, ce que chaque rôle **atteint**, aujourd'hui et après le lot d d'ADM-01). Ici, ce que chaque rôle **doit voir** une fois entré.

**Sources** : le plan UIX-14, § 3 et § 4.3 (fusionné le 21 déc., #577, visé par le chef), qui fait foi ; les douze maquettes d'UIX-14a (PR #632, du 20 déc., **antérieures** au plan fusionné) ; l'inventaire de l'équipe 5 (commit `7f5cc45b`). Mêmes sigles et même ordre de colonnes que l'équipe 5 : SYS, DIR, SCO, PED, PLN, SAL, CPT, ENS, INT, ETU, VIE, OBS.

Aucun code. Rien ici ne change la navigation, le catalogue ni les gardes, qui sont au lot d (équipe 5).

## 1. Vue d'ensemble de chaque application : plan contre maquette

« Plan » : blocs du § 4.3 et action principale (RI-01, § 4.7). « Maquette » : titres `h2` et bouton plein de la page de #632.

| Rôle | Application | Plan : blocs | Plan : action pleine | Maquette #632 : blocs | Maquette : bouton plein | Écart |
|---|---|---|---|---|---|---|
| SYS | Administration système | Usage du mois · Journal : derniers événements · Identité (si incomplète) | aucune | À traiter · Journal de sécurité · École | Créer un compte | E1, E2, E3 |
| DIR | Direction | À décider · L'école cette semaine (Q12 : « rien d'autre ») | aucune | À valider · Instantané · Documents à signer · Annonces | Écrire une annonce | E2, E3, E4 |
| SCO | Scolarité | À traiter · Étudiants | aucune | Demandes de documents · Reports et imprévus · Étudiants | Chercher un étudiant | E2, E3 |
| PED | Pédagogie | Préparation · Suivi du mois · Séances à vérifier | aucune | Séances à viser · Enseignements · Charge des enseignants | Répartir les enseignements | E2, E3 |
| PLN | Planification | À traiter · Prochaines séances · Cette semaine · Examens à venir ; pastille de version | Planifier une séance | Conflits · À traiter · Aujourd'hui | Ouvrir la grille | E2, E3 |
| SAL | Salles | Réservations à traiter · Occupation · Salles indisponibles | aucune | Imprévus de salle · Réservations · Occupation | Traiter l'imprévu | E2, E3 |
| CPT | Comptabilité | Heures du mois | Exporter les heures | Heures des vacataires · Relevé mensuel · Frais et caisse | Exporter les heures | E2 |
| ENS | Espace enseignant | Aujourd'hui · Mes groupes · À faire · Mon service du mois | Faire l'appel | Aujourd'hui · Questions de la classe · À confirmer | Faire l'appel | E3 |
| INT | Espace enseignant (réduit) | comme ENS, sans annonce ni écriture du cours | Faire l'appel | Aujourd'hui · Service · Reports | Faire l'appel | — |
| ETU | Portail étudiant | Aujourd'hui · Changements · Annonces récentes · Examens à venir | aucune | Aujourd'hui · À faire · Examens | Scanner l'appel | E3 |
| VIE | Vie scolaire | Téléphones à changer · Séances d'aujourd'hui sans appel | aucune | Signalements · Téléphones · Justificatifs · Appels à corriger | Corriger un appel | E2, E3, E5 |
| OBS | Observation | Votre accès (portée, date de fin) · Heures réalisées · Enseignements ; bandeau permanent (Q16) | aucune | Aujourd'hui · Heures réalisées · Supports des cours | Ouvrir l'emploi du temps | E2, E3, E6 |

Bibliothèque (PED) n'a pas de Vue d'ensemble (§ 4.3) ; pas de maquette, c'est juste.

## 2. Les écarts

| N° | Écart | Où | Proposition |
|---|---|---|---|
| E1 | Le bloc « À traiter » de SYS liste les comptes sans double authentification : le plan l'a écarté (Q15, T3 : aucune route ne le donne) | SYS | Reprendre la maquette sur le plan : Usage du mois, Journal, Identité |
| E2 | Des blocs « prévu » sont dessinés (DIR 4, SCO 4, SAL 4, CPT 5, PLN 3, PED 2, VIE 2, OBS 1 mentions). Le plan l'interdit : « aucune tuile ni bloc “bientôt” » (§ 4.3, règle d'UIX-09 ; Q7) | huit maquettes | Retirer les blocs « prévu » des maquettes ; les garder décrits au § 4.3 du plan, comme il le fait déjà. La question 3 du `QUESTIONS.md` de #632 est donc tranchée par Q7 |
| E3 | Un bouton plein sur les douze maquettes ; le plan n'en donne qu'à trois applications (Planification, Espace enseignant, Comptabilité) et fixe « Planifier une séance » pour PLN | douze maquettes | Neuf maquettes : l'action devient un lien. PLN : « Planifier une séance » en bouton plein. ETU : « Scanner l'appel » est un geste du téléphone ; sur le site, un lien |
| E4 | La direction a quatre blocs ; Q12 en fixe deux, « rien d'autre » | DIR | Deux blocs : À décider (absent tant qu'EDT-10 n'existe pas), L'école cette semaine (trois chiffres, chacun lié à son application) |
| E5 | « Justificatifs » chez Vie scolaire ; Q9 les met en Scolarité | VIE | Retirer le bloc de VIE ; « Appels à corriger » devient « Séances d'aujourd'hui sans appel » (plan) |
| E6 | L'observateur n'a ni le bloc « Votre accès » ni le bandeau permanent (Q16, RI-09) | OBS | Ajouter le bandeau (portée, date de fin) et le bloc « Votre accès » ; « Supports des cours » attend la réponse du chef au point 4 de l'équipe 5 |

## 3. Pages qui s'ouvriront après le lot d à des rôles pour qui elles ne sont pas faites

Les trois points du § 4 de l'équipe 5 qui reviennent à l'interface. Deux sont déjà tranchés par le plan ; le troisième manque.

| N° | Point de l'équipe 5 | Ce que dit le plan UIX-14 | Ce qu'il reste à faire | Proposition |
|---|---|---|---|---|
| P1 | CPT sur `/gestion/suivi` : un mode « export seul » | Q8 : un rôle non propriétaire voit le tableau du propriétaire filtré par ses droits, avec le bandeau « Lecture seule » ; § 4.3 : la Vue d'ensemble de CPT porte déjà « Exporter les heures » | rendre les boutons de visa et d'écriture absents (pas grisés) quand le compte n'a pas le droit d'écrire | Au code d'UIX-14b : la page lit le droit d'écriture du suivi et retire ses boutons ; un test par rôle (CPT, OBS) |
| P2 | OBS sur les pages de gestion : mode lecture et bandeau de portée | Q8 (« Lecture seule ») et Q16 (bandeau permanent) : tranché | le même filtre que P1, sur emplois du temps, enseignements, suivi et préparation | Un composant commun « bandeau de lecture seule » (portée, date de fin) dans UIX-14b, posé par la page, sans toucher la navigation |
| P3 | PED et VIE : aucune liste des appels à corriger, donc `/appel/:id` n'a pas d'entrée | VIE : bloc « Séances d'aujourd'hui sans appel » (à créer) ; PED : « Séances à vérifier » (R-11), pour la paie, pas pour corriger un appel | une liste des séances dont l'appel est à corriger, dans la portée du rôle | **Question au chef** (Q-U1 ci-dessous) |

## 4. Exigences d'accessibilité de chaque Vue d'ensemble (au code)

Tirées du § 4.7 du plan et de la charte. Elles valent pour chaque ligne du § 1.

- axe-core vert (WCAG 2.1 A et AA) sur la Vue d'ensemble de chaque application, en clair et en sombre : le parcours d'UIX-03 (#633) en porte le modèle. Le thème sombre compte : la revue de la nuit (E3b) a trouvé des pastilles à 2,48:1 qu'aucun parcours en clair ne voyait.
- Un `h1` par page avant tout autre titre. Les maquettes de #632 placent l'encart « Pourquoi ces blocs » (`h2`) avant le `h1` : à garder hors de la page au code, ou après le `h1`.
- Chaque bloc : une `section` nommée par son titre ; quatre états (squelette, échec avec « Réessayer », vide avec l'action utile, aucun résultat) ; l'échec d'un bloc ne fait pas tomber les autres.
- Pastilles : icône et mot, jamais la couleur seule (RI-20) ; contraste AA dans les deux thèmes.
- Cibles de 44 px au toucher (RI-18, déjà dans le thème pour les champs et les boutons).
- Propriétés logiques seules ; page juste en `dir="rtl"` à 320, 390 et 1 280 px sans défilement horizontal (RI-23, RI-41 à RI-43). Heures et adresses en `dir="ltr"`, noms dans `<bdi>`.
- Textes en français, en anglais et en arabe, aucune chaîne en dur (RI-24 à RI-28).

**Mesure des maquettes de #632 (24 déc., 1 h 35).** axe-core 4.10 (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) par Playwright, sur les 13 pages, à 390 et 1 280 px, en `ltr` puis en `dir="rtl"` : **aucune violation, aucun débordement horizontal** (52 passages). Les écarts du § 2 sont des écarts au plan, pas à l'accessibilité.

## 5. Questions au chef

| N° | Question | Proposition |
|---|---|---|
| Q-U1 | PED et VIE corrigent un appel (`/appel/:id`), mais aucune liste ne les y mène. Où la mettre ? | Une rubrique « Corrections d'appel » dans Vie scolaire (déjà nommée au § 4.3, « Corrections d'appel ») : les séances de la portée du compte dont l'appel est ouvert à correction, du plus récent au plus ancien ; PED l'atteint par le même écran, filtré par sa portée. Elle demande une route de lecture (§ 6 du plan) : à concevoir dans UIX-14b, après le lot d |
| Q-U2 | Les maquettes de #632 doivent-elles être reprises sur le plan fusionné (écarts E1 à E6) avant la correction par le chef ? | Oui : l'équipe 7 les reprend sur la branche de #632 (`docs/maquettes/` est à elle), une maquette par commit, puis le chef corrige sur cette base |
