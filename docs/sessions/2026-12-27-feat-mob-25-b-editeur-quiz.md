# Fiche de session · MOB-25 lot B, éditeur de quiz et suivi du direct · 27 déc.

| | |
|---|---|
| Branche | `feat/mob-25-b-editeur-quiz`, PR #716 (brouillon) ; contient #712 et #715, se fusionne après elles |
| Plan | avenant du 27 déc. de `docs/conception/application/mob-25-espace-du-prof.md`, visé par la coordination de Cursor |
| État | codé ; attend la CI et le retour du chef sur iPhone |

## Fait

- Éditeur en trois onglets (Questions, Réponses, Paramètres), neuf types de question, une carte ouverte à la fois : modifier, dupliquer, déplacer, supprimer. Les réglages s'enregistrent seuls.
- Suivi du direct sur le téléphone du prof : barres, nuage, classement et compteurs animés. `GET /api/quiz-direct/:id?suivi=1` donne la répartition avant la correction, sans nom ni bonne réponse, à l'auteur seul.
- Un type qui ne se pose pas en direct (association, texte à trous, réponse rédigée) bloque « En direct », avec la raison.

- **Retour du chef, 27 déc.** : le clavier gênait l'ajout de questions. La barre « Question » monte au-dessus du clavier, avec « Fermer le clavier » ; le champ en cours reste visible ; une carte incomplète dit pourquoi dans la barre (`formulaire/useClavier.js`, `editeur/PiedQuestions.jsx`). Les écrans d'une classe suivent aussi le clavier.

## Vérifié

- Suites mobiles touchées vertes ; ESLint sans erreur après `d1b8f725`.
- Par l'API de l'essai : création, copie, ordre, direct complet ; la vue projetée ne contient pas la répartition.
- Après le correctif du clavier : suite mobile entière verte (214 suites, 1 699 tests), ESLint sans erreur, neutralité vérifiée.
- **Non fait** : clavier et écrans vus sur un vrai téléphone ; `quizDirect.test.js` joué en local (laissé à la CI).

## À savoir

- Quand tous les étudiants connectés ont répondu, la question se ferme. Avec un seul étudiant, on ne voit donc pas les barres bouger.

## Hors du lot

Sondage, nuage de mots, échelle et question ouverte en direct (QJE-19 lot 1, après la 0085) ; image dans une question ; sections.

## Prompt de reprise

Reprends MOB-25 lot B (PR #716, dossier `..\travaux-planner\mob-25-b-editeur-quiz`). Lis AGENTS.md, l'avenant du 27 déc. du plan, puis cette fiche. Corrige ce que le chef signale après son essai, un test par correctif. Le code neuf hors de l'avenant demande un plan validé.
