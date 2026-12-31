# QJE · Corrigé, fermeture et accès d'un quiz fait seul : plan court

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md), et [JEU](../../plan/modules/JEU-jeux-pedagogiques.md) pour le suivi des jeux |
| Branche | `fix/qje-corrige-des-quiz`, posée sur `feat/qje-14c-reponses` (#709) |
| Rédigé par | session Claude, le 2026-12-29 |
| Taille, migration | M ; **aucune migration** |
| **Validé** | par le chef (Claude20022002), le 2026-12-29 : « Oui, je valide le plan du lot 7 avec tes propositions. » (réponses 1 à 4 du § 3). Réponse donnée dans la session de coordination, qui l'a transmise à cette session |

## 1. Objet et critère de « terminé »

Un prof donne un quiz que chacun fait seul, avec ou sans classe. Ce plan applique les décisions du chef du 28 décembre 2026 sur ce quiz.

C'est terminé quand :

1. l'étudiant qui a rendu sa copie voit sa note totale, et rien d'autre avant la fermeture ;
2. à la fermeture, il lit le corrigé, le commentaire du prof et la transcription des sons ;
3. la date de fermeture vaut pour toutes les copies, même celles déjà commencées ;
4. un quiz sans classe se commence avec son code ;
5. une copie saisie par le prof reste au prof tant qu'elle n'est pas rendue ;
6. avant la correction, rien de ce que reçoit l'étudiant ne dépend de la bonne réponse ;
7. dans le suivi d'un jeu, un prof voit les étudiants de ses classes.

## 2. Ce qui existe

| Endroit | Constat |
|---|---|
| `backend/services/studio/reglages.js` | quatre façons de montrer la correction : après chaque question, à la fin, score seul, jamais |
| `backend/services/studio/tentatives.js` | commencer, répondre, rendre, lire sa copie ; le résultat y est composé ; 282 lignes |
| `backend/services/studio/copies.js` | correction, heure de fin d'une copie avec 30 s de marge, rendu d'office |
| `backend/services/studio/sessions.js`, `modifierSession` | ferme, rouvre, change la date de fermeture ; 282 lignes |
| `backend/services/studio/copieSaisie.js` | copie saisie par le prof (EP-18), `origine = enseignant` |
| `TentativesQuiz.ordre` | JSON : l'ordre tiré pour cette copie ; il peut recevoir un champ sans migration |
| `shared/quiz/studio/tirageDirect.js`, `formeReponse.js` | écrits par [QJE-19, lot 2, étape 1](qje-19-2-types-en-direct.md) : repères d'affichage, traduction, contrôle de forme ; repris ici |
| `backend/services/jeux/jeux.js`, `suiviDuModule` | progression des étudiants à un jeu, par module |
| `backend/services/planning/mesClasses.js` | les classes d'un prof, remplacements compris ; repris ici |
| Site : `OngletsQuiz.jsx` | « Fermer » demande une confirmation, « Rouvrir » agit aussitôt ; aucun champ pour changer la date d'un quiz déjà donné |
| Téléphone de l'étudiant | il n'a pas d'écran pour un quiz fait seul : il ouvre le site |

La suppression d'un devoir (décision du même jour) est déjà faite dans la branche des devoirs. Le devoir quiz montre déjà son corrigé après la date limite. Ce plan n'y touche pas.

## 3. Questions et réponses

Les règles du § 4 viennent des décisions du chef. Restent quatre choix qu'elles ne couvrent pas.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | La date de fermeture est passée et le prof appuie sur « Rouvrir ». Jusqu'à quand le quiz est-il rouvert ? | La fenêtre demande une **nouvelle date de fin, facultative**. Sans date, le quiz reste ouvert jusqu'à ce que le prof le ferme. | **oui, comme proposé (29 déc.)** | étapes 1 et 3 |
| 2 | Le prof peut-il changer la date d'un quiz encore ouvert depuis un écran ? Aucun écran ne le propose aujourd'hui. | **Pas dans ce lot.** Le serveur appliquera la règle ; l'écran fera l'objet d'une demande à part. | **oui, comme proposé (29 déc.)** | non |
| 3 | Des quiz déjà donnés sont encore ouverts, parfois sans date. La règle vaut-elle pour eux ? | **Oui, dès la mise en ligne.** Leur corrigé s'ouvre quand le prof les ferme, et la liste de ses quiz le lui dit. | **oui, comme proposé (29 déc.)** | étape 1 |
| 4 | Comment l'étudiant apprend-il que le corrigé est ouvert ? | Sa liste de quiz passés affiche **« Corrigé ouvert »**. Pas de notification dans ce lot. | **oui, comme proposé (29 déc.)** | étape 3 |

## 4. Solution

### 4.1 Quand le corrigé s'ouvre

Le corrigé s'ouvre quand le prof ferme le quiz, ou 30 secondes après la date de fermeture. Ces 30 secondes sont la marge déjà laissée au dernier enregistrement ; à la date elle-même, on ne peut déjà plus commencer. Une seule fonction le dit, pour tout le serveur.

| Réglage du quiz | Copie rendue, quiz ouvert | Quiz fermé |
|---|---|---|
| Après chaque question (entraînement) | corrigé complet, comme aujourd'hui | corrigé complet |
| À la fin | **note totale** : points, pourcentage, réussi ou non | corrigé, commentaire, transcription |
| Score seul | note totale | note totale |
| Jamais | rien | rien |

- Le nombre de tentatives restantes ne compte plus dans cette règle.
- Avant l'ouverture, la réponse du serveur ne contient ni les questions, ni les réponses de l'étudiant, ni les points par question, ni le commentaire, ni la transcription. L'écran ne les cache pas, il ne les reçoit pas.
- Elle dit quand le corrigé s'ouvrira : la date, ou « quand votre enseignant fermera le quiz ».
- Un quiz rouvert redevient ouvert, donc son corrigé se referme.
- L'aperçu du prof montre toujours le corrigé à la fin : c'est son propre quiz.

### 4.2 La fermeture vaut pour toutes les copies

```mermaid
sequenceDiagram
    participant P as Prof
    participant S as Serveur
    participant E as Étudiant
    E->>S: commencer
    S->>S: verrouille le quiz, vérifie qu'il est ouvert, crée la copie
    P->>S: changer la date de fermeture
    S->>S: verrouille le quiz, rend les copies déjà finies, recalcule la fin des autres
    E->>S: réponse
    S->>S: vérifie le quiz, puis la copie
    S-->>E: enregistré, avec l'heure de fin à jour
    P->>S: fermer
    S->>S: rend toutes les copies en cours
    S-->>E: corrigé
```

- Fin d'une copie : la plus proche entre « début + durée du quiz » et la date de fermeture. Sans durée ni date, elle n'a pas de fin. Le même calcul sert au début et à chaque changement de date.
- Date repoussée : la copie commencée gagne ce temps, sans dépasser la durée du quiz. Une copie dont le temps était déjà écoulé est rendue avant le calcul et ne repart pas.
- Chaque réponse enregistrée vérifie l'état du quiz. S'il est fermé, la copie est rendue avec ce qui est déjà enregistré. Le code reste `TEMPS_ECOULE`, que le site sait déjà traiter.
- `commencer` vérifie l'état du quiz une fois le verrou pris.
- Les verrous se prennent toujours dans le même ordre, le quiz puis la copie. L'enregistrement d'une réponse prend un verrou partagé sur le quiz : les étudiants d'une classe ne s'attendent pas.
- Rouvrir un quiz dont la date est passée demande une nouvelle date ou « sans date » (question 1). Sinon : 409, `FERMETURE_PASSEE`.
- Fermer ou rouvrir un quiz en direct ne change pas.

### 4.3 Commencer un quiz

`POST /api/passations/sessions/:id/tentatives` accepte un seul champ, `code`.

| Cas | Réponse |
|---|---|
| Quiz d'une classe, étudiant de cette classe | commence, sans code |
| Quiz sans classe, bon code | commence |
| Quiz sans classe, l'étudiant y a déjà une copie à lui | reprend, ou nouvelle tentative, sans code |
| Quiz absent, autre classe, code manquant ou différent | 404, toujours le même texte : « Quiz introuvable. Entrez son code pour le rejoindre. » |
| Champ en trop, ou code qui n'est pas un texte de 4 à 8 lettres et chiffres | 400 |

Les codes envoyés ici comptent avec ceux de la page « Rejoindre » : 20 par quart d'heure et par compte. Un début réussi ne compte pas. `POST /rejoindre` ne change pas : un étudiant qui a le code d'une autre classe lit toujours que ce quiz n'est pas pour la sienne.

### 4.4 Copie saisie par le prof

Tant qu'elle est en cours, elle appartient au prof. Pour l'étudiant, commencer, répondre, rendre et lire donnent 409, `COPIE_SAISIE`, avec ce texte : « Votre enseignant saisit votre copie. Vous n'avez rien à envoyer. » Elle n'apparaît pas dans sa liste. Une fois rendue, elle suit le § 4.1. Un changement de date ne lui donne pas d'heure de fin.

### 4.5 Repères propres à la copie

- Association et remise en ordre : les éléments à placer portent des repères tirés pour cette copie (`r1`, `r2`…), dans l'ordre affiché.
- Le serveur traduit la réponse reçue, puis corrige. La base garde les identifiants de la question : les résultats, l'analyse et l'export du prof ne changent pas.
- Une copie neuve porte `reperes: true` dans son champ `ordre`. Une copie commencée ou rendue avant la mise en ligne ne l'a pas : elle se lit et se finit comme avant.
- Une remise en ordre à deux éléments suit un tirage libre, comme en direct.
- `formeReponse.js` contrôle toutes les réponses d'un quiz fait seul : identifiants de la question, repères de la copie, un repère une seule fois, texte de 300 caractères au plus. Il gagne la réponse rédigée, avec la longueur réglée par le prof. `marquee` et `valider` sont des booléens. Sinon : 400, rien n'est enregistré.

### 4.6 Suivi d'un jeu

| Qui | Voit |
|---|---|
| Prof ou intervenant qui a une classe dans le module, remplaçant compris | les étudiants de ses classes et de leurs sous-groupes |
| Responsable de la filière | tout le module |
| Enseignant du module sans classe | une liste vide |
| Les autres | 404, comme pour un module absent |

Même règle que pour les devoirs (décision du chef). Proposer ou retirer un jeu ne change pas.

### 4.7 Ce que disent les écrans

Textes en français, à traduire en anglais et en arabe avec le code.

| Écran | Changement |
|---|---|
| Étudiant, copie rendue | sous la note : « Le corrigé s'ouvrira le 12 janvier à 18:00. » ou « Le corrigé s'ouvrira quand votre enseignant fermera le quiz. » |
| Étudiant, quiz passés | « Corrigé ouvert » sur la ligne concernée |
| Étudiant, pendant le quiz | le temps restant suit l'heure de fin renvoyée à chaque réponse enregistrée |
| Prof, réglage de la correction | « Note à la fin, corrigé à la fermeture » |
| Prof, « Diffuser ce quiz », sous la date de fermeture | « Sans date, le corrigé s'ouvre quand vous fermez le quiz. » |
| Prof, fenêtre « Fermer » | ajoute : « Le corrigé s'ouvrira aux étudiants. » |
| Prof, fenêtre « Rouvrir le quiz » (nouvelle) | « Le corrigé sera caché jusqu'à la prochaine fermeture. Des étudiants ont pu le lire. », le champ « Nouvelle date de fin (facultatif) », boutons « Annuler » et « Rouvrir » |
| Prof, liste et résultats | un quiz dont la date est passée s'affiche « Fermé », avec « Rouvrir » |
| Prof, liste, quiz ouvert sans date | « Le corrigé s'ouvre à la fermeture. » |

Les phrases sur le corrigé n'apparaissent que si le réglage est « À la fin ». La phrase « Des étudiants ont pu le lire » n'apparaît que si une copie est rendue.

« Rouvrir » reste un seul bouton, à la même place. Sa fenêtre sert à choisir la date et porte l'avertissement demandé par le chef. Elle reprend la fenêtre de l'application (titre lu à l'ouverture, Échap pour sortir, focus rendu au bouton). Un refus du serveur s'affiche près du champ et garde la date saisie.

## 5. Téléphones déjà installés

**Aucune mise à jour n'est nécessaire.** Les deux applications n'appellent que des routes dont la forme ne change pas.

| Usage | Effet |
|---|---|
| L'étudiant scanne le code | `POST /rejoindre` ne change pas ; le site s'ouvre et envoie le code lui-même |
| Le prof donne, ferme, lit les résultats | mêmes appels, mêmes réponses |
| Quiz en direct | non touché |
| Textes du prof | l'ancienne application dit encore « Le score et les bonnes réponses » jusqu'à sa mise à jour |

Une page du site restée ouverte pendant la mise en ligne finit sa copie normalement. Si elle doit commencer un quiz sans classe, elle lit le texte du § 4.3 et l'étudiant retape le code.

## 6. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/studio/corrige.js` | créé | quiz fermé ou non, ce que contient le résultat ; sorti de `tentatives.js` | 90 |
| `backend/services/studio/fermeture.js` | créé | fin d'une copie, fermer, rouvrir, changer la date ; `modifierSession` y vient | 110 |
| `backend/services/studio/tentatives.js` | modifié | code, verrous, repères, copie du prof | 280 |
| `backend/services/studio/copies.js` | modifié | transaction acceptée par les rendus d'office | +10 |
| `backend/services/studio/sessions.js` | modifié | perd `modifierSession` | 265 |
| `backend/services/studio/passationQuestionnaire.js` | modifié | import de `modifierSession` | 0 |
| `backend/routes/passationRoutes.js`, `studioQuizRoutes.js` | modifiés | champ `code`, limite d'essais, import | +10 |
| `shared/quiz/studio/tirageDirect.js`, `formeReponse.js`, `vueEtudiant.js` | modifiés | repères d'une copie, réponse rédigée, tirage à deux éléments | +30 |
| `backend/services/jeux/jeux.js` | modifié | étudiants des classes du prof | +20 |
| `frontend/src/components/studio/editeur/RouvrirDialog.jsx` | créé | la fenêtre « Rouvrir le quiz » | 80 |
| `frontend/.../editeur/OngletsQuiz.jsx`, `FormReglages.jsx`, `OuvrirPassationDialog.jsx` | modifiés | textes et état du § 4.7 | +25 |
| `frontend/.../joueur/ResultatCopie.jsx`, `useEpreuve.js`, `reponses/ReponsesSaisie.jsx` | modifiés | date du corrigé, heure de fin à jour, 300 caractères | +20 |
| `frontend/src/pages/studio/Quiz.jsx`, `Resultats.jsx`, `services/studioApi.js` | modifiés | envoi du code, « Corrigé ouvert », état | +20 |
| `frontend/src/i18n/studio.fr.js`, `.en.js`, `.ar.js` | modifiés | textes | +12 chacun |
| `mobile/src/enseignant/quiz/textes.js`, `textesEditeur.js`, `passation.js`, `app/quiz-enseignant/passation/[id].jsx` | modifiés | réglage et fenêtre « Fermer » | +10 |
| tests du § 9, `QUI-quiz.md`, `JEU-jeux-pedagogiques.md`, fiche de session | créés, modifiés | | |

`OngletsQuiz.jsx`, `copies.js` et les textes du téléphone changent aussi sur d'autres branches : ce lot se code après leur fusion.

## 7. Données, sécurité et exigences produit

- **Migration** : aucune. `reperes` va dans le JSON `ordre` d'une copie. Aucune copie existante n'est réécrite.
- **Données personnelles** : aucune nouvelle. Le traitement T-11 du registre et sa durée ne changent pas. Le suivi d'un jeu se limite aux étudiants dont le prof a la charge. Rien de nouveau dans un journal, rien ne sort du serveur.
- **Droits** : `jeux.jouer` et `quiz.creer` ne changent pas. La portée vient de la session, jamais de l'envoi.
- **Entrées** : listes fermées de champs, types et bornes, contrôlés avant toute écriture.
- **EP-11** : la note et « Corrigé ouvert » se lisent en mots, pas seulement en couleur.
- **EP-16** : français, anglais et arabe.
- **Grille du § 9 de `regles-interface.md`** : remplie dans la PR. Points à prouver : une action principale par fenêtre (RI-01), refus qui propose une solution (RI-34), 320 px et 200 % de zoom (RI-39), droite à gauche (RI-42).

## 7 bis. Ce que disent les études

Public d'abord : le supérieur ; rien ne lui est réservé.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M5 | isolation testée sur chaque route | appliquée | un test par refus : autre classe, autre prof, autre étudiant |
| M11, M12, N1 | application et site légers | appliquée | aucune dépendance ; avant la fermeture, la réponse du serveur est plus courte |
| M17 | aucun pays écrit dans le produit | appliquée | dates à l'heure et dans la langue de l'écran |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | le prof saisit sa copie ; après la fermeture, l'élève lit le corrigé sur un poste de l'école, ou le prof le projette depuis les résultats | tests du § 4.4 |
| **B. Connexion lente ou coupée** | chaque réponse est gardée à l'envoi ; à la fermeture, la copie part avec ce qui est arrivé, marge de 30 s comprise | test de la marge |
| **C. Projecteur (C1), ou rien (C2)** | C1 : le prof projette ses résultats. C2 : chacun lit le corrigé sur son écran | sans objet de plus |

Aucun pays supposé.

## 8. Ce qui change pour les écoles

Le corrigé s'ouvre à la fermeture, et non plus après la dernière tentative. Un prof qui laisse ses quiz ouverts devra les fermer, ou mettre une date. Ces deux points vont dans la note de mise en production.

## 9. Tests

Chaque ligne « refus » vérifie le statut, le code et que rien n'a changé en base. Chaque test de régression échoue sur le code d'avant.

| Sujet | Refus, un test chacun | Régression et cas permis |
|---|---|---|
| **Corrigé** | | quiz ouvert, une seule tentative, copie rendue : note totale, aucun autre champ ; après la fermeture par le prof, puis par la date : corrigé, commentaire, transcription ; rouvert : note totale ; sans classe : même suite ; les quatre réglages ; l'aperçu du prof |
| **Fermeture** | répondre après une date avancée ; commencer pendant une fermeture ; rouvrir sans date un quiz dont la date est passée ; date passée ou illisible | date repoussée : temps gagné, durée du quiz jamais dépassée ; copie au temps écoulé : rendue, ne repart pas ; réponse dans les 30 s acceptée ; fermer et répondre en même temps, 20 fois : ni erreur 500, ni copie en cours |
| **Accès** | sans code ; mauvais code ; autre classe ; champ en trop ; code trop long ou non textuel ; 21 codes | le corps du 404 est identique dans les quatre cas ; bon code ; classe sans code ; reprise et nouvelle tentative sans code |
| **Copie du prof** | commencer, répondre, rendre, lire | rendue : l'étudiant lit sa note ; date changée : toujours sans heure de fin |
| **Repères** | repère inconnu ; en double ; ligne inconnue ; option inconnue ; texte trop long ; mauvais type ; `marquee` ou `valider` non booléen | pour chaque type, à tirage égal, l'étudiant reçoit la même chose quelle que soit la bonne réponse ; traduire puis montrer rend la même réponse ; copie d'avant la mise en ligne finie et lue ; résultats du prof inchangés |
| **Suivi d'un jeu** | prof d'un autre module ; étudiant | deux profs du même module, chacun sa classe ; sous-groupe ; remplaçant ; intervenant ; responsable : tout le module |

- **Tests existants à adapter** : `studioQuiz.test.js` attend le corrigé dès la remise ; `studioQuiz`, `ep18CopieSaisie` et `routes.passation` commencent un quiz sans envoyer son code.
- **Site** : `studioQuiz.spec.cjs` rend une copie, lit la date du corrigé, ferme, lit le corrigé, rouvre. axe-core sur la fenêtre « Rouvrir le quiz ».
- **Téléphone** : les textes, et la fenêtre « Fermer » selon le réglage.

## 10. Étapes de livraison

1. Serveur : corrigé, fermeture, copie du prof, accès, avec leurs tests. Le site envoie le code dans la même PR.
2. Serveur et partagé : repères et contrôle de forme.
3. Site : textes, fenêtre « Rouvrir le quiz », état des quiz.
4. Suivi d'un jeu : commit à part, sans lien avec les autres.
5. Téléphone : textes du prof.

Les étapes 1 à 4 se mettent en ligne ensemble. Avant l'étape 1, la branche reprend `main` avec #709 et l'étape 1 de QJE-19 lot 2, dont ce lot utilise deux fichiers.

## 11. Risques et retour arrière

| Risque | Réponse |
|---|---|
| Le prof oublie de fermer un quiz sans date | la liste et la fenêtre « Diffuser ce quiz » le disent (§ 4.7) |
| Deux verrous se croisent | un seul ordre, et le test de 20 fermetures simultanées |
| Retour à la version d'avant | aucune donnée à défaire. Une copie en cours avec des repères serait mal lue par l'ancien code : fermer d'abord les quiz ouverts, ou garder l'étape 2 |

## 12. Hors périmètre

Le quiz en direct ; un écran pour changer la date d'un quiz ouvert (question 2) ; une notification à l'ouverture du corrigé (question 4) ; la note versée au carnet (QJE-10) ; les questionnaires non notés (QJE-14c).
