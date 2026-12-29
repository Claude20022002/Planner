# QJE-19 · Quiz complet : sondages, nuages de mots et animation de la classe — conception

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) |
| Branche | `etude/qje-19-quiz-complet` (ce plan) ; une branche par lot ensuite |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-26 |
| Maquette | [maquette.html](qje-19/maquette.html), [image](qje-19/maquette.png) |
| Migration | aucune aux lots 1 et 2 ; une au lot 3, une au lot 6, numéros à réserver |
| **Validé** | par le chef (Claude20022002), le 2026-12-26 : « Je valide tes propositions », l'ordre des lots et les huit réponses du § 3 ; chaque lot garde son plan court, et chaque migration son accord |

## 1. Objet et critère de « terminé »

Le chef, 26 décembre : « les quiz sont vraiment inspirés de Wooclap, c'est notre propre Wooclap », puis « avec Quiz, le prof peut créer des sondages aussi, je veux que Quiz offre toutes les options et possibilités de Wooclap ».

Ce plan remplace la décision d'octobre d'abandonner cette parité ([assainissement](../../archives/plans/assainissement.md), § 3.2).

C'est terminé quand un prof peut, dans un seul quiz, mélanger des questions notées, des sondages, des nuages de mots et des diapositives, animer sa classe en direct avec, recevoir les questions des étudiants, et retrouver tous les résultats dans son historique, directs compris.

On reprend des fonctions, pas une marque : ni nom, ni dessin, ni texte de Wooclap dans le produit.

## 2. Ce que fait Wooclap, ce que fait Planner

Relevé le 26 décembre sur les pages publiques de Wooclap ([types de questions](https://docs.wooclap.com/en/collections/2357551-question-types), [fonctions](https://www.wooclap.com/en/features/), [réglages](https://docs.wooclap.com/en/articles/4615652-setting-up-a-wooclap-event)). Son centre d'aide liste 18 activités et 3 éléments de présentation. Les 55 articles de détail n'ont pas été lus. « Direct » : en classe, au rythme du prof. « Seul » : au rythme de l'étudiant.

### 2.1 Les activités

| Wooclap | Planner aujourd'hui | Lot |
|---|---|---|
| QCM | direct et seul ; plus vrai ou faux | fait |
| Trouver un nombre | direct et seul | fait |
| Remettre en ordre | direct et seul | fait |
| Texte à trous | seul | 2 |
| Association | seul | 2 |
| Trouver sur une image | seul | 2 |
| Question ouverte | seul | 1 |
| Nuage de mots | seulement à la correction d'une réponse courte | 1 |
| Sondage | un sondage à une question dans la classe, et le questionnaire du Studio, sans direct | 1 |
| Échelle de notation | dans le questionnaire du Studio, sans direct | 1 |
| Répartir des points (priorités) | absent | 4 |
| Remue-méninges | absent | 4 |
| Cadre à remplir (forces, faiblesses…) | absent | 4 |
| Nommer les parties d'une image | absent | 4 |
| Glisser-déposer sur une image | absent | 4 |
| Tirage au sort | absent | 5 |
| Concordance de script, jugement | absent | 7 |
| Diapositive, minuteur, vidéo seule | absents ; une question peut avoir une image, un son ou une vidéo | 5 |

### 2.2 L'animation et le reste

| Wooclap | Planner aujourd'hui | Lot |
|---|---|---|
| Compétition, rapidité, classement | fait | fait |
| Équipes | fait, par groupe de TP | fait |
| Répondre à plusieurs avec un seul appareil | absent | 4 |
| Code, QR | fait, et la classe est prévenue | fait |
| Feuille de présence | l'appel de Planner | fait |
| Questions créées par l'IA | fait | fait |
| Rapports | pour le travail seul, en CSV ; **rien pour le direct** | 1 (direct), 6 (Excel, PDF) |
| Afficher les réponses en direct, ou les cacher jusqu'à la fin | cachées jusqu'à la correction | 1 |
| Question rapide pendant le cours | absent | 1 |
| Mur de messages, avec modération | absent | 3 |
| « Je n'ai pas compris » | absent | 3 |
| Réactions, commentaires sur une réponse | absents | 3 |
| Comparer deux votes sur la même question | absent | 6 |
| Animer à plusieurs, partager un quiz avec un collègue, modèles | absents | 6 |
| Formules mathématiques et chimiques | absentes | 5 |
| Importer ses diapositives | absent | 5 |
| Réponses sans compte, par pseudonyme | comptes de l'école seulement | 7 |
| Réponses par SMS | absent | 7 |
| Module pour PowerPoint, Google Slides, Teams, Zoom | absent | 7 |

**Un défaut trouvé en chemin.** Un quiz donné en direct n'a ni copies ni réussite dans l'historique : ses réponses sont rangées à part (`JoueurDirect`, `ReponseDirect`) et `listerSessions` ne les compte pas. Et supprimer un quiz donné seulement en direct efface ses parties sans prévenir, alors que le serveur le refuse pour un quiz fait seul. Le lot 1 corrige les deux.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Dans quel ordre ? | Les lots du § 5 : sondages et historique d'abord, car c'est votre demande et le prof s'en sert à chaque cours. | oui, comme proposé (26 déc.) | tout |
| 2 | Un sondage en direct garde-t-il le nom de l'étudiant ? | Non. La réponse est enregistrée sans nom ; une autre ligne dit seulement « a répondu ». Le prof ne peut pas activer les noms pour un sondage. Un nuage de mots et une question ouverte suivent la même règle. | oui, comme proposé (26 déc.) | 1 |
| 3 | Que devient le sondage à une question de la classe ? | Il se crée désormais dans Quiz. Formulaires garde les enquêtes de plusieurs questions, à remplir chez soi. L'ancien écran disparaît quand les formulaires seront ouverts (MOB-25, lot E). | oui, comme proposé (26 déc.) | 1 |
| 4 | Qui voit les questions posées par les étudiants ? | Le prof seul, avec le nom. Au tableau, elles s'affichent sans nom et seulement s'il l'accepte. | oui, comme proposé (26 déc.) | 3 |
| 5 | Répondre sans compte, par pseudonyme ? | Pas maintenant. Tous vos étudiants ont un compte, et ouvrir la porte à des inconnus demande un vrai travail de sécurité. | oui, comme proposé (26 déc.) | 7 |
| 6 | Les réponses par SMS ? | Non, sauf demande d'une école : chaque SMS se paie, et il faut un opérateur par pays. | oui, comme proposé (26 déc.) | 7 |
| 7 | PowerPoint ? | D'abord importer ses diapositives en images entre les questions (lot 5). Un module installé dans PowerPoint viendra après, si les profs le demandent. | oui, comme proposé (26 déc.) | 5, 7 |
| 8 | La concordance de script, faite pour les études de santé ? | Quand une école de santé la demandera. | oui, comme proposé (26 déc.) | 7 |

## 4. Solution

### 4.1 Trois familles dans un seul quiz

```mermaid
flowchart LR
    A[Ajouter] --> V[Vérifier : a une bonne réponse, compte dans le score]
    A --> D[Demander un avis : aucune bonne réponse, sans nom, hors du score]
    A --> N[Animer : diapositive, minuteur, tirage au sort]
    V --> P[Même quiz, même code]
    D --> P
    N --> P
    P --> H[Historique, résultats, Relancer]
```

Le prof ne choisit pas entre « quiz » et « sondage » avant de commencer. Il ouvre un quiz et y ajoute ce qu'il veut. Un sondage seul est un quiz qui contient une activité d'avis. « Question rapide » en crée un et le lance aussitôt.

### 4.2 Quiz et Formulaires, pour ne pas se tromper

| | Quiz | Formulaires |
|---|---|---|
| Moment | pendant le cours, ou à réviser seul | chez soi, avec une date de fin |
| Contenu | questions notées, avis, diapositives | enquête de plusieurs questions, sections, sauts |
| Résultat | au tableau, tout de suite | chez le prof, à la fin |

### 4.3 En direct

- Chaque activité dit au prof si les réponses s'affichent à mesure ou à la fin. Un sondage les cache par défaut jusqu'à la fin du vote, pour que personne ne suive les autres.
- Une activité d'avis n'a ni bonne réponse, ni points, ni place dans le classement. Le classement ne s'affiche que s'il y a au moins une question notée.
- Le nuage regroupe les mots qui ne diffèrent que par la casse et les accents, comme aujourd'hui. Le prof retire un mot d'un toucher.
- Sous 3 réponses, un sondage affiche « Pas assez de réponses », comme le sondage actuel.

### 4.4 Le mur de questions (lot 3)

« Je n'ai pas compris » montre au prof un nombre, sans nom, sur son téléphone et jamais au tableau. « Poser une question » envoie un texte de 300 caractères au plus. Un étudiant peut dire « j'ai la même question ». Rien ne va au tableau sans l'accord du prof. Tout s'efface avec la partie.

## 5. Lots

| Lot | Contenu | Migration |
|---|---|---|
| **1** | Sondage, nuage de mots, échelle et question ouverte, en direct et seul ; question rapide ; historique et résultats du direct ; garde de suppression | selon la réponse 2 : les tables sans nom de la 0085 (QJE-14c) si elles conviennent, sinon une nouvelle |
| **2** | Association, texte à trous et image en direct ([plan court](qje-19-2-types-en-direct.md)) | aucune |
| **3** | Mur de questions, « Je n'ai pas compris », réactions | oui |
| **4** | Points à répartir, remue-méninges, cadre à remplir, image à légender, glisser-déposer, réponse à plusieurs | à dire au plan court |
| **5** | Diapositives, import PDF et PowerPoint, minuteur, tirage au sort, vidéo seule, formules | à dire au plan court |
| **6** | Excel et PDF, comparaison de deux votes, partage et animation à plusieurs, modèles | oui |
| **7** | Sans compte, SMS, module PowerPoint, concordance de script | aucune avant votre accord |

Chaque lot a son plan court, à valider, comme pour QJE-14. Chaque activité arrive en même temps sur le site (écrire, projeter), sur le téléphone du prof (écrire, piloter) et chez l'étudiant (répondre). Le lot 1 vient après les lots A et B de MOB-25 et après QJE-14c, dont il reprend l'anonymat. L'historique du direct ne dépend de rien et peut partir tout de suite.

Le lot 7 ne fait pas partie du critère de « terminé » du § 1.

## 6. Sécurité et données

- **Sans nom** veut dire que la base ne relie pas la réponse à l'étudiant, comme pour QJE-14c, avec la même limite pour l'exploitant du serveur.
- Le serveur reste seul juge : classe, étape en cours, une seule réponse, longueur des textes.
- Les textes libres sont affichés bruts, sans balise. La modération est faite par le prof ; aucun texte d'étudiant ne part à l'IA.
- Une diapositive importée est convertie en image par le serveur, dans les limites de taille des supports.
- Mineurs : rien ne s'ouvre à une personne extérieure à l'école.

## 7. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction |
|---|---|
| **A. Élève sans téléphone** | il répond avec un camarade (réponse à plusieurs, lot 4) ou sur un poste ; le prof peut aussi compter les mains levées et saisir le nombre pour un sondage |
| **B. Connexion lente ou coupée** | une réponse pèse quelques octets et se renvoie sans doublon ; les diapositives se chargent sur l'écran projeté, pas sur chaque téléphone |
| **C. Ordinateur et projecteur, ou rien** | sans projecteur, le résultat s'affiche sur le téléphone du prof et des étudiants |

## 8. Tests, à préciser lot par lot

- Un quiz qui mélange les trois familles : le score ne compte que les questions notées, le classement ne paraît pas sans elles.
- Un sondage : aucune table ne relie la réponse à l'étudiant ; une seule réponse ; seuil de 3.
- Historique : un direct montre ses participants et sa réussite ; un quiz joué en direct ne se supprime plus sans archivage.
- Régression : les quiz notés, le direct d'aujourd'hui et le sondage de la classe ne changent pas de comportement.

## 9. Retour arrière

Les activités nouvelles s'éteignent par lot. Un quiz qui en contient reste lisible ; l'ancien code ignore les types inconnus à la condition que le lot 1 l'ait prévu et testé.
