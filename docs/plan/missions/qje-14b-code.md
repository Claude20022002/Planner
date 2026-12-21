# Mission · QJE-14b · l'éditeur de quiz sur une page (code)

| | |
|---|---|
| État | close (#583 fusionnée le 21 déc., `d0bbd691`) |
| Agent | agent de Cursor (sans éditeur, par sa boîte) |
| Modèle recommandé | son modèle le plus fort, effort élevé : taille L, quatre étapes, des compléments de l'API du Studio (garde des questionnaires fermés, anonymat) |
| Attribuée le | 2026-12-21, par le coordinateur ; accord du chef : oui, le 2026-12-21 à 0 h 12 (le code passe de Codex à l'agent de Cursor, Codex gardant ADM-01c) |
| Module et chantier | [QUI](../modules/QUI-quiz.md) · QJE-14 (Studio quiz « comme Google Forms ») |
| Fonction | QJE-14b : un enseignant compose sur une seule page un quiz noté ou un questionnaire non noté, en sections, avec sauts, déplacements au clavier, au toucher et au glisser, et un aperçu local sans passation · taille L |
| Branche | `feat/qje-14b-editeur`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\qje-14b-editeur` |
| Plan de conception | [qje-14b-editeur.md](../../conception/jeux/qje-14b-editeur.md) · **visé par le chef le 20 déc. 2026, 16 h 49** (plan, maquette, neuf réponses du § 3 telles que proposées) |

## Critère de « terminé »

Celui du plan, § 1, vérifié par le § 8 : un questionnaire non noté « Avis sur un atelier » créé depuis la banque, trois sections, ordre, questions et saut retrouvés après rechargement ; le même déplacement au pointeur sans glisser, en glissant et au clavier ; deux chemins dans l'aperçu sans session ni copie ; 1440 et 390 px ; français, anglais, arabe RTL ; un quiz noté ancien s'édite dans les mêmes cartes et s'imprime, s'ouvre, se passe et se corrige ; questionnaires fermés par l'école : le quiz noté marche normalement.

## Périmètre d'écriture

L'agent peut modifier les fichiers des lots A à G du plan, § 5, et eux seuls :

- A : `frontend/src/pages/studio/MesQuiz.jsx`, `frontend/src/components/studio/editeur/NouveauQuizDialog.jsx`
- B : `frontend/src/pages/studio/EditeurQuiz.jsx`, `editeur/OngletsQuiz.jsx`
- C : `editeur/ListeQuestions.jsx`, `EditeurQuestion.jsx`, `ChampsChoix.jsx`, `ChampsSaisie.jsx`, `ChampsQuestionnaire.jsx` (nouveau), `frontend/src/components/studio/outils.js`, `typesQuestion.jsx`
- D : `editeur/SectionEditeur.jsx`, `CommandeDeplacement.jsx`, `ordreEditeur.js`, `ordreEditeur.test.js` (nouveaux)
- E : `editeur/ApercuEditeur.jsx`, `apercuEditeur.js`, `apercuEditeur.test.js` (nouveaux) ; lecture seule de `components/studio/reponses/ReponseQuestion.jsx`
- F : `frontend/src/services/studioApi.js` ; pour les seuls compléments visés (réponses 2, 4, 5, 7) : `backend/routes/studioQuizRoutes.js`, `backend/services/studio/questionnaires.js`, `backend/services/studio/natureQuestionnaire.js`, `backend/tests/integration/questionnairesNature.test.js`
- G : `frontend/src/i18n/{studio.fr.js,studio.en.js,studio.ar.js,index.js,studioEditeur.test.js}`, `frontend/tests/parcours/{questionnaireEditeur.spec.cjs,studioQuiz.spec.cjs}`
- la ligne QJE-14 de `docs/plan/modules/QUI-quiz.md` (état de 14b) et sa fiche de session (pas `docs/plan/suivi.md`)

L'agent ne touche pas :

- `backend/services/studio/tentatives.js` (lot c3d d'ADM-01c, Codex) ni aucun fichier de `backend/middleware/`, `backend/services/habilitations/`
- aucune migration (le plan n'en a pas : 0084 suffit)
- tout le reste : s'il doit en sortir, il s'arrête et le demande

## Ce qui est déjà décidé

- Les neuf réponses du § 3 du plan, visées le 20 déc. (une banque, deux natures ; capacité de l'école lue par le Studio et garde du détail non noté ; première section qui reprend le bloc existant ; position facultative dans le POST d'une question ; déplacement atomique entre sections ; aperçu sur les données enregistrées ; « Nominatif » par défaut et refus du passage en anonyme s'il reste du texte libre, contrôlé aussi par le serveur ; une carte ouverte à la fois, brouillons en mémoire ; Questions, Réglages, Aperçu pour le non noté).
- Ordre des étapes (plan, § 9) : (1) lots F et A ; (2) lots C et D ; (3) lots E et B ; (4) lot G et les recettes FR, EN, AR, avec la grille RI § 9 et les mesures de chargement dans la PR. Un commit local par étape ; le coordinateur relit chaque étape avant la suivante.
- 14b passe avant 14c.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| — | aucune à l'ouverture | — | — |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : QJE-14b (l'éditeur de quiz sur une page), chantier QUI.
Lis d'abord AGENTS.md, docs/plan/README.md, puis ta fiche de mission docs/plan/missions/qje-14b-code.md
(branche doc/coordination-2026-12-14-soir, recopiée dans ta boîte) et le plan visé docs/conception/jeux/qje-14b-editeur.md.
Branche : feat/qje-14b-editeur, dans le dossier qje-14b-editeur. Étape en cours : celle que donne le message.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Règles : questions avant toute supposition ; un test de régression par correctif ; fichiers sous 300 lignes,
commentaire de rôle en tête, noms en français ; rien de réel ; fiche de session à jour, suivi.md non modifié ;
un commit local par étape, sans co-auteur ; jamais de git push.
Quand l'étape est finie, rapport dans ta sortie : le coordinateur relit avant l'étape suivante.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-21 | mission ouverte, étape 1 (lots F et A) remise à l'agent de Cursor | — |
| 2026-12-21 | étapes 2 et 3 relues, corrections demandées puis acceptées (`460d627d`, `43c1aa9a`) | à corriger, puis accepté |
| 2026-12-21 | étape 4 (`5b30cf20`) relue : 395 tests du site relancés, diff relu, contrôles propres ; écarts écrits dans la grille RI (NVDA, zoom 200 %, EP-10/EP-19) ; aucun serveur laissé ouvert. Poussée, **PR #583** | prête pour la PR |

**Bilan de la mission (pour la règle du chef)** : un agent sans éditeur, un lot à la fois, relu entre chaque lot, a tenu le périmètre. Deux accrocs : un serveur Vite et une API de test laissés ouverts à l'étape 3 (lancement bloqué 1 h 30), puis corrigé à l'étape 4 ; un commit impossible chez Codex le même jour (bac à sable), aucun chez Cursor.
| 2026-12-21 | CI de #583 verte après relance d'un job (délai dépassé dans `structurePlanifiee.test.js`, sans rapport avec QJE-14b) ; **#583 fusionnée** (`d0bbd691`), dossier `qje-14b-editeur` retiré | close |
