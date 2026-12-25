# MOB-16 lot 6 et MOB-23 lot 5 · Quiz et formulaires de l'enseignant · avenant

| | |
|---|---|
| Plans d'origine | [mob-16-prof-mobile.md](mob-16-prof-mobile.md) § 5, lot 6 (visé le 18 déc.) ; [mob-23-applications-enseignant.md](mob-23-applications-enseignant.md) § 4.4, lot 5 |
| Mission | [mob-16-l6-quiz.md](../../plan/missions/mob-16-l6-quiz.md) · feuille de route, lot L5 |
| Branche | `feat/mob-16-6-quiz`, depuis `origin/main` (`9af441bb`) |
| Taille | L · aucune migration, aucune route nouvelle, aucun interrupteur allumé |
| Visa | **visé par la coordination de Cursor le 25 déc. vers 11 h 25** : Q1 à Q4, Q6, Q7 et Q9 retenues ; Q5 soumise au chef (Q8). **Décision du chef sur Q5 (25 déc., vers 11 h 30)** : les sources de l'IA sont celles du site, à savoir un support de la classe, un fichier du téléphone ou un sujet écrit ; les trois sont branchées |

## 1. Ce que le lot livre

1. **Mes quiz** : la liste des quiz du Studio de l'enseignant (les quiz notés, pas les questionnaires), avec le nombre de questions à relire et la génération en cours.
2. **Ouvrir une passation** d'un quiz prêt, pour un de ses groupes, comme sur le site. Le code s'affiche en grand. Fermer une passation ouverte.
3. **Résultats de synthèse** d'une passation : copies rendues et en cours, moyenne, taux de réussite, question par question. Pas de liste nominative (Q3).
4. **Créer un QCM à la main** : un quiz, puis ses questions à choix unique, à choix multiple ou vrai/faux.
5. **Générer un brouillon par l'IA** depuis un support d'une de ses classes, un fichier du téléphone ou un sujet, par la route du serveur. Puis le **relire et le corriger** question par question.
6. **Formulaires** : un sondage EC-9 envoyé à un groupe (une question, de 2 à 6 choix, une date de fin), et ses statistiques. Clore un sondage.

Restent au site (MOB-16, réponse 6) : l'éditeur complet (sections, médias, voix, autres types), le pilotage du direct (déjà sur le téléphone par MOB-23 lot 1), la projection, la saisie papier, la correction détaillée et les copies nominatives, les questionnaires à plusieurs questions (Q2).

## 2. Ce qui existe

**Serveur** (rien à changer) :

| Besoin | Route | Remarque |
|---|---|---|
| quiz et compteurs | `GET /api/studio-quiz/questionnaires` | `nature`, `nb_questions`, `a_relire`, `generation` |
| un quiz | `GET /api/studio-quiz/questionnaires/:id` | questions avec `a_relire`, `origine` |
| créer, ajouter | `POST /questionnaires`, `POST /questionnaires/:id/questions` | `origine: manuel`, `a_relire: false` |
| relire | `PUT /questions/:id` (remet `a_relire` à faux), `POST /questions/:id/relue`, `DELETE /questions/:id`, `POST /questions/:id/regenerer` | |
| IA | `GET /studio-quiz/ia` (configurée, appels restants, `nombre_max`) ; `POST /studio-quiz/ia/generations` (corps brut du support, ou `sujet`) | 202, puis `generation.statut` du quiz à relire jusqu'à la fin |
| passations | `POST /questionnaires/:id/sessions` (`id_groupe`, `fermeture`) ; `GET /sessions` ; `PUT /sessions/:id` (`statut`) ; `GET /sessions/:id/resultats` | refus 409 `QUESTIONS_A_RELIRE` tant que l'IA n'est pas relue |
| sondages EC-9 | `GET`, `POST /api/classes/:idCours/:idGroupe/sondages` ; `POST /api/sondages/:id/cloture` | `actif: false` si l'école les a fermés ; compteurs nuls sous 3 réponses en ligne |

**Téléphone** (on lit, on ne change pas) : `src/direct/lancer.js` (`chargerQuizStudio`), `src/classes/api.js` (`chargerMesClasses`, supports d'une classe), `src/documents/fichiers.js`, `src/refus/phrase`, `src/ui/`, `src/formulaire/` (champs), `shared/sondages.js` (`verifierSondage`, `SONDAGE`, `SEUIL_ANONYMAT`), `shared/quiz/studio/types.js`.

## 3. Où sont les écrans

Le dossier `src/app/classe-enseignant/` du plan d'origine a été abandonné (avenant 1a du 24 déc.) et la fiche d'une classe (`src/app/classes/`, `src/classes/`) appartient à L2. Le lot entre donc par **deux tuiles** du groupe Enseigner (Q1) :

| Fichier (sous `mobile/`) | Rôle |
|---|---|
| `src/app/quiz-enseignant/index.jsx` | Mes quiz, passations récentes, « Nouveau QCM », « Générer avec l'IA » |
| `src/app/quiz-enseignant/[id].jsx` | un quiz : questions, relecture, ajout, « Ouvrir une passation » |
| `src/app/quiz-enseignant/generer.jsx` | source, nombre, difficulté, attente de la génération |
| `src/app/quiz-enseignant/passation/[id].jsx` | synthèse d'une passation, fermer |
| `src/app/formulaires/index.jsx`, `src/app/formulaires/[classe].jsx` | choix de la classe ; sondages, statistiques, nouveau, clore |
| `src/enseignant/quiz/{api,passation,generation,question,textes}.js` | appels, vues de synthèse, attente, corps d'une question, phrases |
| `src/enseignant/quiz/{CarteQuestion,EditeurQuestion,OuvrirPassation,Synthese}.jsx` | composants |
| `src/enseignant/formulaires/{api,textes}.js`, `{CarteSondage,NouveauSondage}.jsx` | sondages |
| `src/navigation/rubriquesEnseignant.js`, `src/i18n.js` | deux tuiles, leurs titres et aides (mes seules lignes) |

Chaque fichier sous 300 lignes, avec son commentaire de rôle ; textes en français et en anglais.

## 4. Règles d'écran

- **Réseau requis** pour toute écriture (MOB-16, réponse 5) ; un refus du serveur s'affiche avec `phraseRefus` et garde la saisie.
- **Interrupteurs** : aucun n'est allumé. IA non configurée ou quota nul → le bouton « Générer » est remplacé par une phrase. Sondages fermés par l'école (`actif: false`) → une phrase, pas de formulaire.
- **Relecture** : une question de l'IA porte « À relire ». « Ouvrir une passation » reste grisé, avec le nombre à relire, tant qu'il en reste ; le 409 du serveur fait foi.
- **Génération** : relecture du quiz toutes les 3 s pendant au plus 3 min, arrêtée en quittant l'écran ; on peut partir et revenir, la liste montre « En cours ».
- **Statistiques des sondages** : sous 3 réponses en ligne, « Résultats visibles à partir de 3 réponses » (le serveur renvoie des compteurs nuls).
- **Accessibilité** : cibles de 44 × 44, à 320 dp et à 200 %, boutons nommés, code de passation d'au moins 48 px.

## 5. Tests (Jest, `--runInBand`)

| Fichier | Ce qu'il prouve |
|---|---|
| `__tests__/quiz-enseignant.test.js` | liste filtrée (quiz notés) ; corps de l'ouverture (groupe, fermeture) ; 409 `QUESTIONS_A_RELIRE` lu ; synthèse sans nom ni e-mail ; fermer |
| `__tests__/quiz-enseignant-edition.test.js` | corps d'un QCM (choix unique, multiple, vrai/faux, de 2 à 6 choix, une bonne réponse au moins) ; relecture : modifier, marquer relue, supprimer |
| `__tests__/quiz-enseignant-ia.test.js` | IA indisponible → pas de bouton ; envoi du support en corps brut et du sujet ; attente arrêtée à la fin, à l'erreur et au départ de l'écran |
| `__tests__/formulaires-enseignant.test.js` | `verifierSondage` partagé ; envoi ; sondages fermés par l'école ; compteurs sous le seuil ; clore |
| `__tests__/rubriques-enseignant.test.js` | **modifié** (Q9) : les deux tuiles, routes existantes, titres en deux langues |

Chaque test échoue sans le code (montré une fois dans la fiche de session). Recette sur l'émulateur sous le verrou, captures à 320 dp et à 200 %, sans donnée réelle.

## 6. Questions (chacune avec sa proposition)

1. **Entrée.** Deux tuiles dans Enseigner : « Mes quiz » (`/quiz-enseignant`) et « Formulaires » (`/formulaires`), sans toucher la fiche d'une classe (L2). Quiz et jeux (`/direct`) garde le direct. *Proposition : oui.*
2. **Formulaire = sondage EC-9.** Une question, de 2 à 6 choix, une date de fin, comme le site. Les questionnaires à plusieurs questions du Studio (« Google Forms », interrupteur de l'école) restent au site. *Proposition : oui ; les autres types de questions sont un lot à part si le chef les veut sur le téléphone.*
3. **Synthèse sans noms.** Le téléphone montre les nombres, la moyenne, la réussite et l'analyse par question, jamais la liste des copies ni les e-mails que la route renvoie (correction détaillée au site). *Proposition : oui.*
4. **Passation.** Réglages du quiz repris tels quels ; l'enseignant choisit le groupe parmi ses classes et, s'il veut, une date de fermeture. Il peut fermer une passation ; il ne la supprime pas. *Proposition : oui.*
5. **Source de l'IA.** Trois sources : un support déposé dans une de ses classes (le téléphone le télécharge puis l'envoie tel quel à la route), un fichier du téléphone, un sujet écrit. Réglages : nombre (10 par défaut, jusqu'à `nombre_max`), difficulté par défaut du serveur, langue de l'application. *Proposition : oui.*
6. **Relecture.** Pour les choix unique, multiple et vrai/faux : modifier l'énoncé, les choix, la bonne réponse et l'explication ; pour les autres types : « Marquer comme relue » ou supprimer, la modification se fait au site. « Proposer une autre question » (régénérer, quota du serveur) est offert. *Proposition : oui.*
7. **QCM à la main.** Choix unique, choix multiple et vrai/faux, 1 point par question. *Proposition : oui.*
8. **Visa.** La route existante envoie le texte du support au fournisseur d'IA du serveur, comme le site le fait déjà (EP-13 : le téléphone n'appelle aucun tiers). Aucun traitement nouveau. La fiche dit que ce cas revient au chef. *Proposition : la coordination vise l'ensemble et remonte la seule Q5 au chef ; s'il la refuse, la génération se limite au sujet écrit.*
9. **Fichier partagé.** `__tests__/rubriques-enseignant.test.js` liste les tuiles à l'identique : il faut y ajouter `quiz` et `formulaires` (L1 et L2 y ajoutent aussi les leurs). *Proposition : je modifie ses deux lignes, la coordination règle le conflit à la fusion.*
