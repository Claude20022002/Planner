# QJE-19, lot 1a · Historique et résultats d'un quiz en direct — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) · plan d'ensemble `qje-19-quiz-complet.md` (branche `etude/qje-19-quiz-complet`, `fd6e60ed0`), validé par le chef le 2026-12-26 |
| Branche | `feat/qje-19-1a-historique-direct`, depuis `origin/main` (`a613c75af`) |
| Taille | S, serveur et site, sans migration |
| Rédigé par | session Claude « MOB-20 N1 », le 2026-12-26 |
| **Validé** | par la coordination de Cursor, le 2026-12-26 (lot S sans migration) : les huit propositions du § 3, et `resultatsSession` comme quatrième fonction |

## 1. Objet et critère de « terminé »

Un quiz donné en direct laisse des traces utiles au prof, comme un quiz fait seul. C'est terminé quand :

1. l'historique montre, pour un direct terminé, son nombre de participants et sa réussite ;
2. la page « Résultats » d'un direct montre la réussite de la classe, question par question ;
3. supprimer un quiz ou une diffusion dont un direct a reçu des réponses est refusé (409), et rien n'est effacé ;
4. rien ne change pour un quiz fait seul, ni pour le direct pendant la partie.

## 2. Ce qui existe

| Endroit | Constat |
|---|---|
| `backend/services/studio/sessions.js`, `listerSessions` | ne lit que `TentativeQuiz` : un direct rend `copies_rendues: 0`, `moyenne: null` |
| même fichier, `resultatsSession` | même cause : statistiques vides et chaque question à zéro réponse |
| même fichier, `supprimerSession` | ne compte que `TentativeQuiz` ; un direct joué s'efface |
| `questionnaires.js`, `supprimerQuestionnaire` | même défaut, avec toutes les parties du quiz (`ON DELETE CASCADE`, migration 0046) |
| `backend/models/quizDirect.js` | `JoueurDirect` : qui a rejoint. `ReponseDirect` : une réponse par joueur et par question, avec `part` (justesse, 0 à 1) et `points` (justesse **et** rapidité) |
| `analyse.js` | `statistiques` et `analyserQuestions` ne demandent que des copies `{ pourcentage, reponses, corrections }` : réutilisables tels quels |
| `direct.js`, `vueEnseignant` | rend déjà au prof le classement nominatif d'un direct terminé (`GET /api/quiz-direct/:id`) |
| Site, `OngletsQuiz.jsx` et `Resultats.jsx` | ne lisent pas `mode`. « Saisir une copie » est proposé pour un direct, alors que le serveur le refuse (`QUIZ_EN_DIRECT`) |
| Téléphone, `quiz/passation.js` | lit `copies_rendues`, `copies_en_cours`, `statistiques` et `questions` : ces noms et leurs formats ne changent pas |

Les défauts sont lus dans le code. Ils restent à prouver par des tests qui échouent avant le correctif (§ 8).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Sur quoi calculer la réussite ? | Sur la **justesse** seule, pondérée par les points de chaque question. Les points du jeu comptent la rapidité : 100 % de bonnes réponses lentes donneraient environ 50 %. | | serveur |
| 2 | Que vaut une question posée à laquelle un joueur n'a pas répondu ? | Zéro, comme dans une copie faite seul. Tous ceux qui ont rejoint comptent, comme au classement. Limite : un étudiant arrivé en retard perd les questions déjà passées. | | serveur |
| 3 | Et les questions jamais posées, si le prof arrête avant la fin ? | Elles ne comptent pas et ne sont pas listées ; la page dit « 8 questions posées sur 12 ». La dernière question posée ne compte que si elle a reçu une réponse, car le prof l'a peut-être coupée. | | serveur |
| 4 | Que montrer pendant la partie ? | « En cours » et le nombre de participants, sans réussite ni analyse. Un direct est terminé quand son étape est `termine` ou que sa diffusion est fermée, ce qui couvre une partie abandonnée puis fermée par le prof. | | serveur, site |
| 5 | Afficher les étudiants un par un ? | Non dans ce lot : `copies` reste vide et aucun nom ne passe par la route des résultats. Un bouton « Voir le classement » ouvre l'écran du direct, qui le montre déjà au prof. L'export en tableur, vide aujourd'hui pour un direct, est masqué jusqu'au lot 6. | | serveur, site |
| 6 | Montrer aussi ce que la classe a répondu ? | Oui : bonne réponse, barres par option et nuage des réponses courtes, avec le composant de l'écran projeté. C'est ce que la classe a déjà vu, sans nom. | | serveur, site |
| 7 | Bloquer la suppression si des étudiants ont rejoint sans jamais répondre ? | Non : seules les réponses bloquent. Un lancement d'essai sans réponse reste supprimable. | | serveur |
| 8 | Garder « Rouvrir » pour un direct ? | Le masquer quand l'étape est `termine` : rouvrir ne relance pas la partie, le code affiché répond « terminé ». Il reste pour un direct fermé en cours de route. Le serveur ne change pas : `modifierSession` est hors du périmètre. | | site |

Réponse aux huit questions : « acceptées », coordination de Cursor, 2026-12-26. Trois précisions du visa :

1. `natureQuestionnaire.js` ne compte que `TentativeQuiz` : vérifié, un direct ne l'atteint pas. Ce compte (`refuserAnonymeFige`) fige l'anonymat, pas la nature, que `refuserNatureDifferente` interdit toujours de changer. Un quiz noté n'est jamais anonyme et un questionnaire ne se lance pas en direct (`refuserHorsQuizNote`). Fichier non modifié ; `participations.js` expose tout de même `compterParticipations`.
2. La page des résultats dit que tous ceux qui ont rejoint comptent, même arrivés en cours de partie.
3. `participations.js` et les deux suppressions partent dans un premier commit, avec leurs propres tests.

## 4. Solution

Un fichier nouveau, `resultatsDirect.js`, transforme un direct en données que l'historique et l'analyse savent déjà lire. `sessions.js` choisit selon `mode`.

```mermaid
flowchart LR
    L[listerSessions] -->|rythme| C[TentativeQuiz]
    L -->|direct| R[resultatsDirect.js]
    S[resultatsSession] -->|rythme| C
    S -->|direct| R
    R --> J[JoueurDirect]
    R --> P[ReponseDirect]
    R --> A[analyse.js, inchangé]
    D1[supprimerSession] --> G[participations.js]
    D2[supprimerQuestionnaire] --> G
    G --> C
    G --> P
```

### 4.1 L'historique, `GET /api/studio-quiz/sessions`

Pour toute la liste, au plus une requête par table : `TentativeQuiz` pour les diffusions au rythme, `JoueurDirect` groupée par session, `ReponseDirect` groupée par session et par question (somme de `part`, nombre de réponses). L'index unique `reponses_direct_unique` commence par ces deux colonnes.

| Champ | Direct terminé | Direct en cours |
|---|---|---|
| `participants` (nouveau, direct seulement) | nombre de joueurs | nombre de joueurs |
| `direct_etape` (nouveau, direct seulement) | `termine`, ou l'étape atteinte | étape actuelle |
| `copies_rendues` | = `participants` | 0 |
| `copies_en_cours` | 0 | = `participants` |
| `moyenne` | réussite, en %, à une décimale | `null` |

Réussite = Σ (points de la question × somme des `part`) ÷ (participants × Σ des points des questions comptées). Elle vaut `null` sans participant ou sans question comptée. C'est la moyenne des pourcentages des joueurs, donc le même chiffre que sur la page des résultats.

### 4.2 Les résultats, `GET /api/studio-quiz/sessions/:id/resultats`

Même route, même forme. Pour un direct terminé :

- `copies: []` et `questions_saisie: []` ;
- `statistiques` : `statistiques()` sur un pourcentage par joueur, calculé sur les questions comptées ;
- `questions` : `analyserQuestions()` sur les questions comptées ; un joueur sans réponse a le statut `sans_reponse` et zéro point ;
- `questions[].detail` (nouveau) : `{ question, bonne_reponse, repartition, nuage }`, au format de l'écran projeté. Le champ `repartition` existant garde le sien ;
- `questions_posees` (nouveau), pour « 8 questions posées sur 12 ».

Pour un direct en cours, `questions` est vide et les statistiques sont nulles : la page peut être projetée, elle ne doit pas donner la réponse.

### 4.3 La garde de suppression, `participations.js`

`compterParticipations` et `refuserSiParticipations`, avec `{ id_session }` ou `{ id_questionnaire }`, additionnent un compte par table, écrit dans une liste (`TentativeQuiz`, `ReponseDirect`). QJE-14c y ajoutera ses réponses anonymes sans toucher aux deux appelants. Inchangés : les essais du prof ne bloquent pas, les deux messages, les 409 et le code `QUIZ_DEJA_PASSE`.

### 4.4 Le site

- **Diffusions** (`OngletPassations`) : étiquette « En direct » ; « 24 participants · Réussite 71 % » au lieu de « copies » et « Moyenne » ; « Reprendre » ouvre l'écran du direct tant qu'il n'est pas terminé ; « Rouvrir » selon la question 8.
- **Textes** : un bloc `studio.direct` complet dans les trois langues, six formes de pluriel en arabe. Le reste de ces deux écrans n'a pas d'arabe aujourd'hui et s'affiche en français : hors du lot.
- **Résultats** : si `mode` vaut `direct`, la page affiche `ResultatsDirect` : participants, réussite, médiane, taux d'étudiants au-dessus du seuil, puis une ligne par question avec sa réussite, ses « sans réponse » et le détail à déplier. Les boutons « Saisir une copie » et « Télécharger » sont absents.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/studio/resultatsDirect.js` | créé | compteurs de la liste et résultats d'un direct | 130 |
| `backend/services/studio/participations.js` | créé | garde de suppression, un compte par table | 45 |
| `backend/services/studio/sessions.js` | modifié | `listerSessions`, `resultatsSession`, `supprimerSession` seulement | 270 (260 aujourd'hui) |
| `backend/services/studio/questionnaires.js` | modifié | `supprimerQuestionnaire` seulement ; le fichier fait déjà 374 lignes et ne grossit pas | 374 au plus |
| `backend/tests/unit/resultatsDirect.test.js` | créé | calculs, sans base | 150 |
| `backend/tests/unit/participationsQuiz.test.js`, `backend/tests/integration/quizDirectSuppression.test.js` | créés | garde de suppression (premier commit) | 90 et 70 |
| `backend/tests/integration/quizDirectHistorique.test.js` | créé | historique, résultats, droits | 120 |
| `frontend/src/components/studio/resultats/ResultatsDirect.jsx` | créé | résultats d'un direct | 160 |
| `frontend/src/components/studio/resultats/Indicateur.jsx` | créé | sorti de `Resultats.jsx`, partagé par les deux pages | 15 |
| `frontend/src/pages/studio/Resultats.jsx` | modifié | aiguillage selon `mode`, boutons masqués | 235 |
| `frontend/src/components/studio/editeur/OngletsQuiz.jsx` | modifié | ligne d'un direct | 185 |
| `frontend/src/utils/passationDirect.js` et son test | créés | terminé ou non, boutons à montrer | 40 et 60 |
| `frontend/src/i18n/studio.{fr,en,ar}.js` | modifiés | environ 20 textes, dans les trois langues | — |
| `frontend/tests/parcours/quizDirect.spec.cjs` | modifié (ajouté après le visa, accepté par la coordination) | la fin du parcours ouvre les résultats et l'historique | +16 |
| `docs/plan/modules/QUI-quiz.md`, fiche de session | modifié, créée | ce qui existe | — |

Écart avec la mission : elle nomme trois fonctions de `backend/services/studio/` à modifier. J'y ajoute `resultatsSession`, dans le même fichier, sans quoi la page des résultats reste vide.

## 6. Données et migration

Aucune migration, aucun modèle modifié, aucune écriture nouvelle. Les directs déjà joués apparaissent avec leurs vrais chiffres dès la mise en ligne, car leurs réponses sont en base.

## 7. Sécurité, isolation et exigences produit

- Droits inchangés : la liste ne prend que les sessions du prof ; `sessionDe` répond 404 pour celle d'un autre. Les lectures nouvelles partent des identifiants ainsi obtenus.
- La route des résultats ne rend, pour un direct, ni nom, ni e-mail, ni identifiant d'étudiant. Le nuage montre des textes d'étudiants sans auteur, affichés bruts par React.
- EP-12 (isolation testée), EP-16 (trois langues), EP-11 (la bonne réponse porte une icône, pas seulement une couleur).

## 7 bis. Ce que disent les études

Registre : [14-reprendre-et-depasser.md](../../etude-marche/14-reprendre-et-depasser.md). Public d'abord : le supérieur, sans rien qui lui soit réservé.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M5 | fuite entre comptes | appliquée | test : un autre prof reçoit 404, un étudiant est refusé ; aucun nom dans la réponse |
| M12, N1 | site lourd ; sobre et mesuré | appliquée | aucune dépendance ajoutée ; poids de la page mesuré et écrit dans la PR |
| M18 | le supérieur oublié | appliquée | premier usage : le quiz de début de TD |
| N3 | poids avant téléchargement | sans objet | aucun téléchargement nouveau |
| Relevé Wooclap | plan d'ensemble QJE-19, § 2.2 | appliquée en partie | rapport du direct à l'écran ; Excel et PDF au lot 6 |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Il n'a pas rejoint, donc il ne baisse pas la réussite de la classe. Pour garder sa réponse, le prof donne le même quiz « à son rythme » et saisit sa copie ; un direct ne l'accepte pas. | test : seuls les joueurs comptent |
| **B. Connexion lente ou coupée** | Un seul appel par écran. Les réponses reçues par le serveur pendant la partie sont gardées ; une réponse perdue compte comme « sans réponse ». Sans réseau, la page affiche l'erreur habituelle. | taille de la réponse mesurée pour 20 questions, écrite dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : les résultats se projettent sans nom. C2 : le prof les lit sur son téléphone, dont l'écran lit déjà ces champs ; rien à imprimer. | test des champs lus par le téléphone |

Aucun pays supposé : ni devise, ni fuseau, ni format national.

## 8. Tests

Les tests marqués « régression » sont écrits d'abord et doivent échouer sur le code actuel.

**Intégration (MySQL)** :
1. Régression : un direct joué par deux étudiants rend dans la liste `participants: 2` et la réussite attendue.
2. Régression : `DELETE` du quiz puis de la diffusion : 409, et les réponses sont toujours en base.
3. Régression : les résultats rendent la réussite de chaque question, le même total que la liste, et aucun nom ni e-mail.
4. Un direct rejoint sans réponse se supprime ; un essai du prof aussi.
5. Un autre prof reçoit 404 ; un étudiant est refusé.
6. Liste de plusieurs diffusions des deux modes : au plus une requête par table.

**Unitaires** : réponse juste mais lente à 100 % ; partiel ; poids différents ; joueur sans réponse ; partie arrêtée ; dernière question sans réponse ; direct en cours ; direct sans joueur ; champs lus par le téléphone.

**Site** : test de `passationDirect.js`, textes présents dans les trois langues, ESLint, puis vue à l'écran en français et en arabe.

**Non-régression** : `studioQuiz` et `quizDirect` (intégration), sans modification.

## 9. Étapes de livraison

1. Ce plan, commité seul ; visa de la coordination.
2. Tests de régression, vus en échec : les unitaires tout de suite ; ceux d'intégration au signal, sous le verrou, car ils demandent Docker.
3. `participations.js` et les deux suppressions, dans un commit à part : c'est ce qu'attend QJE-14c.
4. `resultatsDirect.js`, `listerSessions`, `resultatsSession`.
5. Site et textes.
6. Module QUI, fiche de session, SHA à la coordination.

La fusion de `main` sur #701 et #702 passe avant, au signal.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Conflit avec QJE-14c dans `backend/services/studio/` | fichiers nouveaux, quatre fonctions touchées ; ce lot fusionne avant |
| Conflit de textes avec #703 (`studio.fr/en/ar.js`) | textes dans un bloc nouveau, `direct` ; à reprendre à la fusion de `main` |
| Le téléphone affiche un direct autrement | champs existants gardés, testés ; `mobile/` n'est pas touché |
| Un prof ne peut plus supprimer un quiz qu'il supprimait hier | c'est voulu ; le message lui propose d'archiver |

Retour arrière : annuler la PR suffit, aucune donnée n'est transformée.

## 11. Hors périmètre

- `mobile/` : après la fusion de MOB-25 lot A.
- Sondages, nuages et échelles en direct (reste du lot 1) ; Excel et PDF (lot 6).
- `modifierSession` accepte de rouvrir un direct terminé : signalé, non corrigé.
- `backend/services/desactivation/regles.js` compte les copies d'un utilisateur, mais pas ses réponses en direct : signalé, à trancher à part.
