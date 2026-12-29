# QJE-19, lot 2 · Association, texte à trous et image en direct — plan court

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) ; plan d'ensemble [QJE-19](qje-19-quiz-complet.md), lot 2 |
| Branche | `feat/qje-19-2-types-en-direct`, à créer depuis `main` après le « validé » |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-29 |
| Taille, migration | M ; **aucune migration** |
| **Validé** | par le chef (Claude20022002), le 2026-12-29 : « Oui, je valide le plan du lot 2 avec tes propositions » (réponses 1 à 5 du § 3) |

## 1. Objet et critère de « terminé »

Trois types de question se font aujourd'hui seul, mais pas en direct : l'association, le texte à trous et la zone à trouver sur une image. Un quiz qui en contient un ne peut pas être lancé en classe.

C'est terminé quand :

1. un prof lance en direct un quiz qui contient ces trois types ;
2. l'étudiant y répond sur son téléphone, dans l'application comme sur le site ;
3. le tableau montre la bonne réponse et ce que la classe a réussi ou manqué ;
4. les résultats du direct les montrent ensuite dans l'historique ;
5. les six types déjà permis se jouent comme avant.

Il restera un seul type hors du direct : la réponse rédigée. La question ouverte en direct est au [lot 1b](qje-19-1b-avis-en-direct.md).

## 2. Ce qui existe

| Endroit | Constat |
|---|---|
| `shared/quiz/studio/direct.js`, `TYPES_DIRECT` | la liste des six types permis ; le serveur et le téléphone du prof la lisent tous les deux |
| `shared/quiz/studio/correction.js` | corrige déjà les trois types, avec des points partiels ; rien à changer |
| `backend/services/studio/direct.js`, `lancerDirect` | copie les questions dans la partie (`questions`, en JSON) : un tirage peut y être gardé sans nouvelle colonne |
| `shared/quiz/studio/vueEtudiant.js` | sait déjà préparer les trois types pour l'étudiant, à partir d'un ordre tiré |
| `frontend/.../reponses/ReponsesInteractives.jsx`, `ReponsesSaisie.jsx` | les trois saisies existent sur le site, au clavier et au toucher |
| `frontend/.../direct/QuestionDirect.jsx` | ne donne pas l'image à la saisie : une zone sur image s'y afficherait sans image |
| `mobile/src/quiz/ReponseDirect.jsx` | six types ; les autres affichent « Répondez à cette question sur l'écran de la classe » |
| `repartition` et `Repartition.jsx`, `Barres.jsx` | des barres par choix ; rien pour ces trois types |
| Durée d'une question | 20 s par défaut, 5 à 120 s ; une question peut avoir la sienne |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | 20 secondes suffisent-elles ? | Non. Si le prof n'a pas réglé la durée de la question : au moins **60 s** pour une association ou un texte à trous, **30 s** pour une image. Une durée plus longue choisie au lancement est gardée. | **oui, comme proposé (29 déc.)** | serveur |
| 2 | Que devient une réponse commencée quand le temps s'arrête ? | Le téléphone **l'envoie tout seul** à la fin du chrono, si l'étudiant a rempli quelque chose. Ce qui manque compte faux. Pour ces trois types seulement. | **oui, comme proposé (29 déc.)** | téléphone, site |
| 3 | Que montre le tableau à la correction d'une association ou d'un texte à trous ? | La bonne réponse et, pour chaque ligne ou chaque trou, le **nombre de réponses justes**. Les textes faux écrits par les étudiants ne vont **jamais au tableau** : le prof les lit ensuite dans ses résultats, sans nom. | **oui, comme proposé (29 déc.)** | serveur, site |
| 4 | Et pour une image ? | La bonne zone et **un point par réponse**, sans nom : on voit d'un coup d'œil où la classe s'est trompée. | **oui, comme proposé (29 déc.)** | serveur, site |
| 5 | Une image lourde ralentit toute la classe : chaque téléphone la télécharge. Que faire ? | La réduire quand le prof l'ajoute (1 600 px de large, 400 Ko visés). Pour une image déjà enregistrée de plus de 1 Mo, prévenir le prof avant le lancement, sans bloquer. | **oui, comme proposé (29 déc.)** | site |

Ce qui ne change pas, donc sans question : les points partiels suivent le réglage du quiz, la rapidité compte comme pour les autres types, et une réponse envoyée ne se modifie plus.

## 4. Solution

### 4.1 Le serveur tire l'ordre, une fois par partie

```mermaid
sequenceDiagram
    participant P as Prof
    participant S as Serveur
    participant E as Téléphone de l'étudiant
    P->>S: lancer le quiz
    S->>S: tire l'ordre et les repères de chaque question, gardés avec la partie
    P->>S: question suivante
    S-->>E: question, dans l'ordre tiré
    E->>S: réponse, écrite avec les repères
    S->>S: contrôle la forme, traduit, corrige, enregistre
    P->>S: voir les réponses
    S-->>E: bonne réponse et résultat
    S-->>P: réussite par ligne, par trou, ou points sur l'image
```

- Tout le monde a le même ordre : le tableau et les téléphones se lisent ensemble. La colonne de droite d'une association porte des lettres (A, B, C…), les mêmes partout.
- Les repères envoyés sont propres à la partie. Le serveur les traduit avant de corriger ; la base garde la réponse dans le format habituel, que l'historique lit déjà.
- La remise en ordre passe par le même tirage. Le téléphone et le site gardent leur mélange : une application plus ancienne continue de marcher.
- Une partie lancée avant la mise en ligne n'a pas de tirage : elle se termine comme avant.

### 4.2 Contrôle strict de la réponse

Règle du chef du 28 décembre. Un module commun vérifie la forme avant toute écriture ; sinon 400, et rien n'est enregistré.

| Type | Accepté |
|---|---|
| Association | un objet ; clés : les lignes de la question ; valeurs : les repères de la partie ; un repère sert une seule fois |
| Texte à trous | un objet ; clés : les trous de la question ; textes de 300 caractères au plus ; pour un trou à liste, une valeur de la liste |
| Image | `x` et `y`, deux nombres de 0 à 100, rien d'autre |
| Les six autres | leur forme habituelle, avec les identifiants de la question |

`index` est un entier. La taille totale passe de 2 000 à 4 000 caractères, pour dix trous remplis. Les réponses que l'application actuelle envoie restent acceptées.

### 4.3 Ce que voit chacun

| | Étudiant, téléphone | Tableau, question ouverte | Tableau, correction |
|---|---|---|---|
| **Association** | une ligne par élément ; un toucher ouvre la liste des réponses, avec leur lettre ; une réponse prise ailleurs est grisée | deux colonnes : 1, 2, 3 à gauche, A, B, C à droite | « 1 → C », et le nombre de réponses justes par ligne |
| **Texte à trous** | le texte avec des trous numérotés, puis un champ ou une liste par trou | le texte et ses trous numérotés | le texte complété, et le nombre de réponses justes par trou |
| **Image** | il touche l'image, un repère se pose ; un autre toucher le déplace | l'image en grand | la bonne zone et les points de la classe |

- « Valider » s'active dès qu'une partie est remplie, et dit combien : « Valider (3 sur 5) ».
- L'image ne s'affiche qu'une fois : elle est la zone de réponse.
- Le repère suit l'image réelle, pas le cadre autour : le calcul tient compte de ses proportions.
- Pendant le vote, le prof voit le nombre de réponses reçues, comme pour une remise en ordre. Pas de détail avant la correction.
- Si le prof ferme la question avant la fin, une réponse non validée est perdue, comme aujourd'hui. Son écran montre déjà combien ont répondu.

### 4.4 Données rendues

`correction` et le détail des résultats gagnent deux champs ; `repartition` reste vide pour ces types, donc une application plus ancienne n'affiche pas de barres sans nom.

| Champ | Contenu | Où |
|---|---|---|
| `par_element` | `[{ id, justes }]`, une entrée par ligne ou par trou | tableau, téléphone du prof, résultats |
| `points` | `[{ x, y }]`, arrondis à l'unité, triés par position | tableau, téléphone du prof, résultats |
| `erreurs` | par trou, les textes faux les plus fréquents, 5 au plus, avec leur nombre | **résultats seulement**, une fois la partie terminée |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/quiz/studio/tirageDirect.js` | créé | tirer, montrer, traduire une réponse | 100 |
| `shared/quiz/studio/formeReponse.js` | créé | contrôle de forme, par type | 100 |
| `shared/quiz/studio/detailDirect.js` | créé | réussite par élément, points, erreurs fréquentes | 80 |
| `shared/quiz/studio/direct.js` | modifié | types permis, durée minimale par type | 140 |
| `backend/services/studio/direct.js` | modifié | tirage au lancement, correction, message de refus | 200 |
| `backend/services/studio/directJoueur.js` | modifié | contrôle, traduction, taille | 150 |
| `backend/services/studio/directEtat.js` | modifié | durée selon le type | 120 |
| `backend/services/studio/resultatsDirect.js` | modifié | détail des trois types | 145 |
| `frontend/src/components/studio/direct/` : `AssociationProjetee`, `TrousProjetes`, `ImageProjetee` | créés | le tableau | 70 chacun |
| `frontend/.../direct/QuestionDirect.jsx`, `Repartition.jsx`, `pages/studio/DirectJoueur.jsx` | modifiés | branchement, envoi à la fin du chrono | 200 au plus |
| `frontend/.../editeur/MediaEditeur.jsx` | modifié | réduction de l'image (reprend `utils/reduireImage.js`), avertissement | +20 |
| `mobile/src/quiz/reponses/` : `Association`, `Trous`, `ZoneImage` | créés | les trois saisies ; l'association reprend `formulaire/ListeChoix` | 80 chacun |
| `mobile/src/quiz/ReponseDirect.jsx`, `useDirect.js`, `app/quiz-direct/[id].jsx` | modifiés | branchement, envoi à la fin du chrono, image unique | 150 au plus |
| `mobile/src/direct/suivi/EtapeCorrection.jsx` et un composant | modifié, créé | correction sur le téléphone du prof | 60 |
| textes du direct et des résultats, `QUI-quiz.md`, fiche de session | modifiés, créée | — | — |

`tentatives.js` (quiz fait seul) n'est pas touché ici : #709 le modifie. Il pourra reprendre `formeReponse.js` ensuite.

## 6. Données et migration

Aucune migration. Le tirage est gardé dans la copie des questions de la partie (`SessionsQuiz.questions`, JSON). Aucune donnée nouvelle sur les étudiants : les réponses vont dans `ReponsesDirect`, comme celles des six autres types.

## 7. Sécurité, isolation et exigences produit

- Droits inchangés : la classe visée, avoir rejoint, l'étape en cours, une seule réponse.
- Avant la correction, rien de ce que reçoit un téléphone ou le tableau ne dépend de la bonne réponse.
- `par_element`, `points` et `erreurs` ne portent ni nom ni identifiant d'étudiant. `erreurs` est réservé à l'auteur du quiz, dans ses résultats.
- Les textes s'affichent comme du texte, sans balise. Rien ne part à l'IA.
- EP-11 : juste ou faux se dit avec une icône et un mot, pas seulement une couleur. Avec un lecteur d'écran, le repère se déplace par actions (haut, bas, gauche, droite) et sa position est dite. Une image sans description reste difficile pour un étudiant aveugle : l'éditeur la demande déjà.
- EP-16 : français et anglais, comme les écrans actuels du direct ; les résultats aussi en arabe. L'arabe du direct entier est dans UIX-03.

## 7 bis. Ce que disent les études

Public d'abord : le supérieur ; rien ne lui est réservé.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M5 | fuite entre comptes | appliquée | test : un autre prof reçoit 404, un étudiant d'une autre classe 403 ; aucun nom dans le détail |
| M12, N1 | site lourd ; sobre et mesuré | appliquée | aucune dépendance ajoutée ; image réduite ; poids écrit dans la PR |
| M11 | application lente | appliquée | mesure sur l'essai iPhone, puis sur un Android |
| N3 | poids avant téléchargement | écartée | l'image arrive avec la question, dans le temps du chrono ; c'est le prof qui est prévenu |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | il répond sur un poste de l'école avec son compte. Sinon, le prof donne le même quiz « à son rythme » et saisit sa copie ; la feuille imprimée existe déjà | parcours existant de la copie saisie |
| **B. Connexion lente ou coupée** | une réponse pèse moins de 4 Ko et ne compte qu'une fois. Une image de 400 Ko demande environ 8 s à 400 kbit/s : d'où les 30 s de la question 1. L'envoi en fin de chrono profite de la marge de 1,5 s du serveur ; au-delà, la réponse est perdue et l'écran le dit | tailles mesurées, écrites dans la PR |
| **C. Projecteur (C1), ou rien (C2)** | C1 : tableau au § 4.3. C2 : la question entière est sur le téléphone de l'étudiant, la correction sur celui du prof | test de l'écran de l'étudiant sans tableau |

Aucun pays supposé.

## 8. Tests

- **Partagé** : le tirage n'est jamais l'ordre d'origine quand c'est évitable ; traduire puis montrer rend la même réponse ; durée minimale par type, durée du prof gardée.
- **Avant la correction** : pour chaque type, la réponse du serveur est la même que la question ait une bonne réponse ou une autre, à tirage égal.
- **Refus, un test par cas** : clé inconnue, repère inconnu, repère en double, texte trop long, valeur hors de la liste, `x` hors bornes ou non numérique, champ en trop, mauvais type, `index` non entier. À chaque fois 400, et aucune ligne écrite.
- **Intégration (MySQL)** : une partie avec les trois types, deux étudiants, points partiels, classement, résultats, historique ; un autre prof et une autre classe refusés ; une partie sans tirage se termine.
- **Régression** : les six types ; une réponse envoyée par l'application actuelle est acceptée ; un quiz avec une réponse rédigée est toujours refusé.
- **Téléphone** : chaque saisie, remplie à moitié puis envoyée à la fin du chrono ; rien de rempli, rien d'envoyé ; repère juste sur une image haute et sur une image large ; 320 px, texte à 200 %, clair et sombre.
- **Site** : le parcours `quizDirect.spec.cjs` joue une association et une image, avec axe-core.
- **À l'essai** : l'iPhone du chef, avec un vrai projecteur si possible.

## 9. Étapes de livraison

1. Partagé et serveur, avec leurs tests. Les trois types restent fermés.
2. Téléphone : répondre, puis correction côté prof.
3. Site : tableau, réponse, résultats, réduction de l'image.
4. **Ouvrir les trois types** dans `TYPES_DIRECT`, une fois l'application à jour chez les étudiants, avec le parcours complet.

Une PR par étape. Le lot 1b touche les mêmes fichiers du serveur : l'étape 1 de l'un se fusionne avant de commencer celle de l'autre. Si un contrôle commun de forme est déjà sur `main` à ce moment-là, l'étape 1 le reprend au lieu d'en créer un second.

## 10. Risques et retour arrière

| Risque | Réponse |
|---|---|
| Un étudiant a une application plus ancienne | elle ne sait pas afficher ces types : d'où l'ouverture en dernier. En dépannage, il répond sur le site avec le code |
| Le clavier cache le trou en cours | reprendre `formulaire/useClavier.js`, déjà utilisé par l'éditeur du prof |
| Une association longue ne tient pas au tableau | 8 lignes et 4 réponses en trop au plus ; le texte se réduit, la page défile en dernier recours |

Retour arrière : retirer les trois types de `TYPES_DIRECT`. Les parties déjà jouées restent lisibles.

## 11. Hors périmètre

Question ouverte, sondage, nuage et échelle en direct (lot 1b) ; image à légender et glisser-déposer (lot 4) ; créer une zone sur une image depuis le téléphone ; plusieurs points attendus sur une même image.
