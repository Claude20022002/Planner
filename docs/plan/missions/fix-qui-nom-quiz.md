# Correctif · « Mes quiz » devient « Quiz » sur le site

| | |
|---|---|
| Demande | le chef, 26 déc. 2026 : « enlève Mes quiz par simplement Quiz ». Cette fiche vaut plan court |
| Agent | session « Recette R3 accessibilité et #579 », avant de reprendre MOB-25 lot C |
| Branche | `fix/qui-nom-quiz`, depuis `origin/main` |
| Dossier | `..\travaux-planner\fix-qui-nom-quiz` |

## À faire

Remplacer « Mes quiz », « My quizzes » et « اختباراتي » par « Quiz », « Quizzes » et « الاختبارات » dans les textes que le prof lit : le menu, le titre de la page, le retour de l'éditeur et du direct, l'aide. Relire chaque phrase, qui doit rester juste : « Retour aux quiz », « Dans « Quiz », cliquez sur « Diffuser » », « Vos quiz et les jeux restent disponibles. »

- Fichiers : `frontend/src/i18n/fr.js`, `en.js`, `direct.*.js`, `studio.*.js`, et les parcours `classQuizEteint`, `creerQuiz`, `questionnaireEditeur`, `studioQuiz`. Rien d'autre.
- « Mes quiz passés » de l'étudiant (`studio.fr.js`, `mesResultats`) ne change pas.
- Les noms de fichiers, de routes et de clés ne changent pas.
- Attention aux parcours : « Quiz » seul peut désigner deux éléments de la page. Garder `exact: true` et la portée du menu ou de `#contenu`.
- Le téléphone est fait par MOB-25 lot A.

Pas de co-auteur, pas de push, `suivi.md` non modifié, fiche de session. SHA à la coordination de Cursor.
