# QJE-19 · L'expérience et l'aspect des quiz en direct : plan court

| | |
|---|---|
| Module | [QUI](../../plan/modules/QUI-quiz.md) ; plan d'ensemble [QJE-19](qje-19-quiz-complet.md) |
| Branche | `etude/qje-19-experience` (ce plan) ; une branche par lot ensuite |
| Rédigé par | Claude (Opus 5.6), le 2026-12-29 |
| Maquettes | [à jouer](qje-19/experience.html) (télécharger le dossier, puis double-cliquer) ; images au § 5 |
| Taille, migration | quatre lots, S à M ; **aucune migration** |
| **Validé** | par le chef, le 31 décembre 2026 |

## 0. La limite, à lire d'abord

Le chef demande « la même expérience que Wooclap », « visuellement etc ». Le plan validé le 26 décembre dit : « On reprend des fonctions, pas une marque. »

| On reprend | On ne reprend pas |
|---|---|
| le déroulé : un code, une question, un vote, les réponses, la bonne réponse | le nom, le logo, les couleurs, les dessins, les icônes, les sons |
| la simplicité : une chose à la fois, en plein écran | les textes de ses écrans |
| le rythme : le prof avance d'un geste, les trois écrans suivent | la disposition de ses écrans et la forme de ses réponses |
| les réponses qui s'animent | |

La raison : un déroulé est une idée, un écran est une création. Planner doit se vendre sans contestation. C'est aussi la règle du chef du 6 décembre : « reprendre une idée, jamais un écran ». Ce plan n'est pas un avis juridique. Aller plus près de l'original est la question 1, et le juriste devrait répondre avant tout code.

## 1. Objet et critère de « terminé »

C'est terminé quand :

1. un étudiant au fond de la salle lit le code, la question et les réponses au tableau ;
2. le prof mène toute la partie avec un seul bouton par étape, depuis son téléphone ou le tableau ;
3. la classe voit d'abord ce qu'elle a répondu, puis la bonne réponse ;
4. l'étudiant répond sans voir le tableau, et retrouve les mêmes lettres sur les deux écrans ;
5. les couleurs de l'école, le clair, le sombre, 320 px et le texte à 200 % tiennent.

## 2. Wooclap et Planner, étape par étape

Relevé le 29 décembre 2026, sans compte, sur les pages publiques et le centre d'aide (adresses au § 11). Les captures de l'aide ne sont pas datées : l'écran d'aujourd'hui peut différer.

| Étape | Wooclap | Planner aujourd'hui | Écart |
|---|---|---|---|
| **Créer** | une liste de questions ; chaque ligne se modifie ou s'affiche tout de suite | l'éditeur sur une page ; on lance le quiz entier | petit ; la question rapide du lot 1b le comble |
| **Ajouter** | des vignettes rangées par but, avec un aperçu au survol | une liste d'un seul tenant | **moyen** |
| **Lancer** | un bouton ouvre l'écran projeté | une fenêtre (classe, durée), puis la page avec le menu du site autour | **grand** : le plein écran demande un clic |
| **Rejoindre** | grand QR, adresse et code ; puis adresse et code en haut de chaque question | QR de 168 px ; « Afficher en grand » ouvre une autre fenêtre ; ensuite, le code seul, en petit | **grand** |
| **Attendre** | un message demande de regarder le tableau | un sablier et une phrase | petit |
| **Répondre** | on choisit, puis on envoie | un choix unique part au toucher ; les autres attendent « Valider » | **moyen** (question 6) |
| **Voir arriver** | les résultats bougent au tableau pendant le vote, sauf réglage contraire | un nombre au tableau ; les résultats sur le téléphone du prof | voulu (question 2) |
| **Fermer** | un cadenas ferme et rouvre ; minuteur facultatif | chrono obligatoire, de 5 à 120 s ; une question fermée ne se rouvre pas | **moyen** (questions 4 et 9) |
| **Corriger** | les réponses de la classe et la bonne réponse sont deux boutons | tout arrive d'un coup, et les réponses sont écrites deux fois : la liste, puis les barres | **grand** (question 3) |
| **Classer** | facultatif ; les dix premiers ; chacun voit son rang sur son téléphone | toujours actif ; les dix premiers, et les groupes de TP | **moyen** (question 5) |
| **Finir** | un podium | un podium, puis **jusqu'à 100 noms au tableau**, du premier au dernier | **grand** (question 7) |
| **Relire** | par question, par participant, en grille ; Excel et PDF | par question, sans nom ; Excel et PDF au lot 6 | prévu |

### Les écarts qui comptent, par effet sur la classe

1. **La bonne réponse arrive trop vite.** Personne n'a le temps de discuter « 17 d'entre vous ont dit B, 7 ont dit D ».
2. **Le tableau n'est pas fait pour une salle.** Menu autour, petit QR, petit code, textes en double.
3. **La fin montre les derniers.** Un étudiant peut lire son nom au bas de la liste, devant tout le monde.
4. **Le chrono et le classement s'imposent**, même pour une question de discussion.
5. **Un doigt qui glisse vaut une réponse**, sans retour possible.
6. **Rien n'est rangé quand on ajoute une question**, et le lot 1b porte la liste à quatorze types.
7. **Un mot déplacé peut arriver au tableau**, par une réponse courte (question 10).

**Un défaut lu dans le code, à reproduire avant de corriger** : en plein écran, la fenêtre « Terminer le quiz ? » s'ouvre hors de la zone affichée (`DirectProjection.jsx`, `requestFullscreen` sur un bloc qui ne la contient pas). Le bouton « Terminer » semblerait alors sans effet. Le lot A l'évite, avec un test.

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Jusqu'où ressembler à Wooclap ? | Reprendre le déroulé et le rythme, avec le dessin de Planner, comme sur les maquettes. Plus près : seulement après l'avis du juriste. | **Oui, selon la proposition** (31 déc.) | tout |
| 2 | Wooclap fait l'inverse sur trois points déjà décidés : résultats visibles pendant le vote, mots libres affichés puis masqués après coup, réponse sans compte. On garde nos décisions ? | **Oui, sans rien changer.** Le tableau montre que les réponses arrivent, une case par réponse, sans dire lesquelles. | **Résultats en direct pour les sondages** (§ 3 bis) ; pour le reste, oui, selon la proposition (31 déc.) | A, B |
| 3 | Montrer d'abord les réponses de la classe, puis la bonne réponse ? | **Oui**, en deux touchers. Sans barres à montrer (réponse courte, nombre, remise en ordre, association, texte à trous, image), on passe directement à la correction. | **Oui, selon la proposition** (31 déc.) | B |
| 4 | Permettre une partie sans chrono ? | **Oui**, « Sans limite de temps » au lancement. 20 s restent le choix de départ. Sans chrono, la rapidité ne compte plus. | **Oui, selon la proposition** (31 déc.) | B |
| 5 | Rendre le classement facultatif ? | **Oui**, un interrupteur au lancement, allumé au départ comme aujourd'hui. Éteint : ni points, ni rang, nulle part, et une fin sans podium (§ 4.3). Juste ou faux reste affiché. | **Oui, selon la proposition** (31 déc.) | B |
| 6 | Choisir, puis « Envoyer », pour tous les types ? | **Oui.** On change d'avis tant qu'on n'a pas envoyé. C'est un toucher de plus pour un choix unique. **Un choix fait mais pas envoyé n'est pas perdu** : il part tout seul quand le vote se ferme, par le chrono ou par le prof. Le tableau attend alors 3 secondes au plus. Un avis sans nom, lui, ne part jamais sans « Envoyer ». Cela remplace, pour le lot 2, la phrase « une réponse non validée est perdue ». | **Oui, selon la proposition** (31 déc.) | B, C |
| 7 | Que montrer à la fin ? | Les trois premiers en grand, puis jusqu'au dixième. Chaque étudiant lit son propre rang sur son téléphone. Le prof garde la liste entière dans ses résultats. | **Oui, selon la proposition** (31 déc.) | A |
| 8 | Garder le QR et le code au tableau pendant toute la partie ? | **Oui**, dans la colonne de gauche. Un retardataire entre sans rien demander. Ils disparaissent à l’écran de fin. La question garde les trois quarts de l'écran. | **Oui, selon la proposition** (31 déc.) | A |
| 9 | Rouvrir un vote, ou revenir à une question passée ? | Pas maintenant. Le lot 6 compare deux votes sur la même question : les deux se feront ensemble. | **Oui, selon la proposition** (31 déc.) | rien |
| 10 | Aujourd'hui, les mots écrits à une **réponse courte** vont au tableau dès la correction, sans votre accord. Vous avez décidé l'inverse pour les mots libres. On corrige ? | **Oui.** Le tableau montre la réponse attendue et le nombre de justes. Le prof relit les mots sur son téléphone, retire ce qu'il veut, puis touche « Montrer à la classe », comme pour un nuage. | **Oui, selon la proposition** (31 déc.) | B |

## 3 bis. Décisions du chef du 31 décembre

**Plan validé par le chef le 31 décembre 2026**, avec les propositions du § 3, le bleu vif et le seuil de cinq réponses. Reste ouverte : la police des questions en arabe.

1. **La police est Nunito**, avec une couleur bien visible. Elle ne sert que **pendant la partie** : le tableau, le téléphone de l'étudiant et la télécommande du prof. La création d'un quiz garde Inter.
2. **Cette couleur est aussi celle des barres** des sondages.
3. **Les résultats bougent en direct** pour les sondages, « comme Wooclap ».

| Point | Ce que montre la maquette | État |
|---|---|---|
| La couleur | bleu vif `#0b63e5` en clair (contraste 4,9 sur le fond), `#62abfb` en sombre ; elle porte la question, les lettres, les barres et le bouton. Une école qui a sa couleur garde la sienne, en version vive. | validé par le chef le 31 décembre |
| Le sondage en direct | les barres se montrent à la 5e réponse, puis avancent toutes les 3 secondes, au tableau et chez le prof ; l'étudiant les voit après avoir voté | validé par le chef le 31 décembre |
| Une question notée | les barres restent cachées pendant le vote, puis s'animent à la fermeture : sinon la classe suit la majorité | validé par le chef le 31 décembre |
| L'arabe | Nunito n'a pas de lettres arabes : une question en arabe s'affiche dans la police du système | police à choisir |

**Ce que cela remplace.** Le 28 décembre, le chef avait décidé que l'enseignant voit seulement le nombre de réponses tant qu'un sondage est ouvert. La décision du 31 passe avant, pour un sondage joué en direct. Le seuil et le rythme par groupes existent pour cela : quand une barre avance d'une seule voix juste après la réponse d'une personne, on devine son vote. Ils réduisent ce risque sans le supprimer dans une très petite classe.

**Règle pour le serveur.** Le seuil et le rythme s'appliquent **sur le serveur** : avant la 5e réponse, aucun compteur par choix ne part vers un écran ; ensuite, la même photo des compteurs est rendue à tous jusqu'au groupe suivant, et un groupe compte au moins deux nouvelles réponses. Une page relue plus vite ne donne donc rien de plus.

## 4. Solution

### 4.1 Le dessin

- **Le panneau d'accès.** Une colonne sombre, à la couleur de l'école, porte le QR, le code, le temps et les réponses reçues. Avant le départ, elle prend la moitié de l'écran.
- **Les volets.** Le code, les lettres des réponses et les rangs s'écrivent dans les volets du tableau des départs, déjà dans l'application et la charte. C'est ce qui fait reconnaître Planner.
- **Les mêmes lettres partout.** A, B, C, D au tableau, chez l'étudiant et chez le prof. On peut dire « regardez la B ».
- **La barre sous le texte**, jamais derrière : le texte garde son contraste, quelle que soit la longueur de la barre.
- **Une réponse n'est écrite qu'une fois.** Les barres se remplissent à la place où la classe a lu les choix. Rien ne saute.
- **Juste ou faux** : une coche ou une croix, un mot, puis la couleur. La bonne réponse garde sa lettre, la coche se met à côté : on peut toujours dire « c'était la B ».
- **Clair ou sombre** : le tableau suit le thème du site, sans nouveau réglage.

### 4.2 Le rythme

```mermaid
stateDiagram-v2
    [*] --> attente
    attente --> question: Commencer
    question --> resultats: vote fermé (prof, temps écoulé, ou tous ont répondu)
    resultats --> correction: Montrer la bonne réponse
    question --> correction: vote fermé, type sans barres
    resultats --> question: avis, question suivante
    correction --> classement: Montrer le classement
    correction --> question: Question suivante
    classement --> question: Question suivante
    correction --> termine: dernière question
    classement --> termine: dernière question
    resultats --> termine: avis, dernière question
```

| Moment | Ce qui bouge | Durée |
|---|---|---|
| Le code s'affiche | les volets tombent l'un après l'autre | 200 ms, 28 ms d'écart |
| Une réponse arrive | une case du panneau se remplit | 200 ms |
| Le vote se ferme | les barres poussent depuis zéro, ensemble | 320 ms |
| La bonne réponse | sa lettre passe au vert, une coche et un mot s'ajoutent, les autres pâlissent | 200 ms |
| Question suivante | le contenu monte de 12 px en fondu | 320 ms |

Ce sont les durées de la charte. Si l'appareil demande moins de mouvement, tout s'affiche d'un coup. Aucun son.

**La fermeture du vote.** Quand le prof ferme, l'étape reste `question` pendant 3 secondes au plus :

1. Le téléphone apprend la fermeture à sa relecture suivante, une seconde plus tard au plus. Il bloque les choix et envoie celui qui est fait.
2. Le serveur accepte cette réponse comme si elle était arrivée à la fermeture. Le tableau montre « Vote fermé », sans barres.
3. Dès que tous ont répondu, ou au bout des 3 secondes, il passe seul aux barres, ou droit à la correction pour un type sans barres.

La règle est donc la même pour tous les types notés, et rien n'est parti à personne pendant l'attente : ni les barres, ni la bonne réponse. Si le chrono arrive à zéro, le téléphone le sait déjà : la marge actuelle d'une seconde et demie suffit. Une remise en ordre que l'étudiant n'a pas touchée ne part pas. Un téléphone éteint ou hors ligne à ce moment perd son choix, et l'écran le dit.

**Au clavier et à la télécommande** : Page suivante, Flèche et Espace lancent le bouton plein de l'étape. Une télécommande de présentation envoie ces touches. Le bouton reste visible, et « ? » liste les raccourcis (RI-11).

### 4.3 Ce que voit chacun

| Étape | Tableau | Étudiant | Prof |
|---|---|---|---|
| Avant le départ | QR, code, adresse, prénoms qui arrivent | « Vous y êtes », le titre, le nombre de questions | QR, code, « Commencer » |
| Vote ouvert | question, choix, temps, une case par réponse | question, choix, temps, « Envoyer » | les réponses qui arrivent, s'il le demande |
| Fermeture, 3 s au plus | « Vote fermé », le nombre de réponses | ses choix bloqués, son choix part | « Vote fermé », le nombre de réponses |
| Vote fermé | les barres, sans la bonne réponse | son choix, « La bonne réponse arrive » | les barres, « Montrer la bonne réponse » |
| Bonne réponse | la bonne ligne, le nombre de justes, l'explication | juste ou faux, ses points, son rang | la même chose, « Question suivante » |
| Classement | les dix premiers, les groupes de TP | son rang et ses points | les premiers |
| Fin | les trois premiers en grand, puis jusqu'au dixième | son rang, ses bonnes réponses | « Voir les résultats » |

**Sans classement** (question 5) :

| Moment | Tableau | Étudiant | Prof |
|---|---|---|---|
| Bonne réponse | comme au-dessus, sans le bouton « Montrer le classement » | juste ou faux, sans points ; « La prochaine question arrive » | sans ce bouton non plus |
| Fin, avec des questions notées | « Bravo à toute la classe », la part de bonnes réponses | « C'est fini », ses bonnes réponses sur le nombre de questions notées | la même part, « Voir les résultats » |
| Fin, avis seulement | « Merci à toute la classe », le nombre de questions, « sans nom » | « C'est fini », merci, « Elles sont sans nom » | « Voir les résultats » |

- La part de bonnes réponses compte les réponses reçues aux questions notées. Sans aucune réponse, la ligne ne s'affiche pas.
- Un quiz d'avis n'a jamais de classement, quel que soit l'interrupteur (plan du lot 1b).
- Une partie mêlée garde son classement, sur ses questions notées.

Les noms abrégés des maquettes sont fictifs ; Planner garde le prénom et le nom, comme aujourd'hui.

### 4.4 Ajouter une activité

Deux groupes, avec les mots du plan du 26 décembre : **Vérifier** (une bonne réponse, des points) et **Demander un avis** (sans nom, sans points). Une icône, un nom, une phrase par ligne. Aucun aperçu au survol : tout se lit au toucher (RI-38). « Animer » n'apparaît qu'au lot 5, avec ses premières activités.

### 4.5 Le serveur

- **Une étape de plus, `resultats`.** `direct_etape` est un texte de 12 caractères : aucune migration.
- **Une route de plus**, `POST /api/quiz-direct/:id/corriger`. Le prof de la partie seulement, depuis `resultats` seulement, corps vide.
- **La bonne réponse ne part à personne avant `correction`**, ni au téléphone de l'étudiant, ni à la page projetée. C'est la règle d'aujourd'hui.
- **Les mots d'une réponse courte** ne partent plus vers le tableau sans l'accord du prof (question 10). La liste des mots retirés suit la règle du lot 1b.
- **L'heure de fermeture** se garde dans `reglages`, écrite avec le changement de version, la partie verrouillée comme au lot 1b. Une réponse arrivée pendant l'attente reçoit cette heure pour le calcul des points. Fermer deux fois ne change rien.
- **Deux réglages au lancement**, dans `reglages` (JSON) : `sans_chrono` et `classement`, vrai ou faux, rien d'autre. Sans chrono, la question ne se ferme jamais seule tant qu'il manque une réponse, et le temps propre à une question ne compte pas. La question rapide du lot 1b reprend ce réglage, posé par le serveur.
- **Une partie commencée avant la mise en ligne** se termine comme avant.

### 4.6 Allumer, éteindre, et les applications déjà installées

**Un seul interrupteur, `QUIZ_DEROULE_ACTIF`**, éteint à la livraison. Il allume ensemble les deux temps, « Envoyer » pour tous, l'attente de 3 secondes, « Sans limite de temps » et le classement facultatif.

- Il suit la forme des autres : une variable du serveur, et la même dans `shared/fonctions.js` pour montrer les deux choix au lancement. **Le chef l'allume**, à une mise en ligne.
- **Chaque partie garde le mode de son lancement**, copié dans ses réglages (`deroule`). Le changer en pleine partie n'y touche pas. Le téléphone et le tableau suivent le mode de la partie, pas l'interrupteur.
- Éteint, les parties suivantes reprennent le déroulé d'aujourd'hui. Demander alors `sans_chrono` ou `classement` rend 400.
- Les avis du lot 1b ont besoin de l'étape `resultats` : ils ne s'allument pas sans lui.
- Restent hors de l'interrupteur : l'aspect du tableau (lot A), le choix d'une activité (lot D), et la règle des mots d'une réponse courte (question 10).

**Ce que reçoit un ancien écran.** Lu dans le code du 29 décembre, à prouver par les tests du § 9.

| Moment | Le serveur envoie | Étudiant, ancienne application ou page déjà ouverte | Prof, ancienne application |
|---|---|---|---|
| Sans chrono, vote ouvert | `debut_ms: null`, `duree_s: null`, `sans_chrono: true` | aucun chrono, **il peut répondre** | « 0 s » affiché à tort ; ses boutons marchent |
| Fermeture, puis `resultats` | `etape: "question"`, `vote_ferme: true`, `debut_ms` à l'heure de fermeture, `duree_s: 0` | « 0 », réponse bloquée | « 0 s », le bouton « Fermer » reste là |
| Correction sans classement | `mon_total: 0`, `mon_rang: null` | juste ou faux, puis une ligne « 0 points » sans rang | « Montrer le classement » reste là, et le serveur refuse |
| Fin sans classement | `classement: []`, `podium: []` | la fin, sans rang ni podium | « Aucun étudiant n'a rejoint ce quiz », à tort |

- `debut_ms` vide est ce qui laisse répondre : l'ancien écran ne bloque que si le temps restant vaut 0. Une durée de 0 avec une heure de début le bloquerait dès l'ouverture.
- **Partie lancée sur le site, pilotée par un ancien téléphone.** Les nouveaux écrans du prof ajoutent `?vue=2` à leurs demandes. Sans cette marque, le serveur présente `resultats` comme une question au temps écoulé, et « Fermer » y montre la bonne réponse. Le prof n'est jamais bloqué, en deux touchers sur le même bouton. Avec la marque, « Fermer » touché deux fois ne saute pas les barres.
- Un ancien téléphone d'étudiant envoie toujours un choix unique au toucher ; pour les autres types, il perd un choix non validé, comme aujourd'hui.
- Les phrases fausses du tableau ne bloquent personne, mais elles gênent : l'interrupteur ne s'allume qu'une fois l'application à jour chez les profs.

## 5. Maquettes

| Images, clair et sombre | Contenu |
|---|---|
| [clair](qje-19/experience-tableau-1-clair.png), [sombre](qje-19/experience-tableau-1-sombre.png) | tableau avant le départ ; question, réponses qui arrivent |
| [clair](qje-19/experience-tableau-2-clair.png), [sombre](qje-19/experience-tableau-2-sombre.png) | vote fermé ; bonne réponse |
| [clair](qje-19/experience-sondage-clair.png), [sombre](qje-19/experience-sondage-sombre.png) | sondage en direct : tableau, prof, étudiant avant et après son vote |
| [clair](qje-19/experience-tableau-3-clair.png), [sombre](qje-19/experience-tableau-3-sombre.png) | classement ; fin |
| [clair](qje-19/experience-tableau-4-clair.png), [sombre](qje-19/experience-tableau-4-sombre.png) | nuage de mots (lot 1b) ; association corrigée (lot 2) |
| [clair](qje-19/experience-tableau-5-clair.png), [sombre](qje-19/experience-tableau-5-sombre.png) | fin sans classement ; fin d'un quiz d'avis ; l'étudiant dans les deux cas |
| [clair](qje-19/experience-etudiant-clair.png), [sombre](qje-19/experience-etudiant-sombre.png) | téléphone de l'étudiant, huit moments |
| [clair](qje-19/experience-prof-clair.png), [sombre](qje-19/experience-prof-sombre.png) | téléphone du prof, cinq moments |
| [clair](qje-19/experience-activites-clair.png), [sombre](qje-19/experience-activites-sombre.png) | choix d'une activité, site et téléphone |
| [clair](qje-19/experience-contextes-clair.png), [sombre](qje-19/experience-contextes-sombre.png) | 320 px, texte à 200 % |
| [couleurs](qje-19/experience-ecole-clair.png) | les couleurs d'une autre école |

## 6. Lots et ordre

| Lot | Contenu | Où | Taille |
|---|---|---|---|
| **A** | Le tableau : pleine page, panneau d'accès, volets, barres sur place, classement, fin, clavier | site | M |
| **B** | Les deux temps, l'attente à la fermeture, sans chrono, classement facultatif, l'interrupteur | partagé, serveur, puis la fenêtre de lancement | M |
| **C** | Les téléphones de l'étudiant et du prof ; l'écran de l'étudiant sur le site | mobile, site | M |
| **D** | Le choix d'une activité, rangé en groupes | site, mobile | S |

**Ce qui change dans l'ordre de QJE-19 :**

| Ordre | Étape | Pourquoi là |
|---|---|---|
| 1 | Lot 2, étape 1 (serveur) | codée, prête, sans écran |
| 2 | **Lot A** | site seul ; se voit tout de suite, sans attendre l'application |
| 3 | **Lot B, serveur** | le lot 1b a besoin de l'étape « vote fermé » |
| 4 | Lot 1b, étape 1 (serveur) | « Montrer à la classe » se pose sur cette étape |
| 5 | **Lot C**, avec les étapes 2 (téléphone) des lots 2 et 1b | un seul passage sur les écrans du téléphone |
| 6 | **Lot D**, avec les étapes 3 (site) des lots 2 et 1b | les groupes arrivent avec les avis |
| 7 | Allumer `QUIZ_DEROULE_ACTIF` et les nouveaux types | quand les téléphones sont à jour (§ 4.6) |

Chaque numéro est au moins une PR. Les lots 3 à 7 de QJE-19 ne bougent pas. Les plans validés des lots 1b et 2 restent valables : ce plan ne change que l'aspect de leurs écrans, et, si la question 6 reçoit un oui, l'envoi au toucher et la réponse perdue à la fermeture (lot 2, § 4.3).

## 7. Fichiers

| Où | Ce qui change |
|---|---|
| `frontend/src/components/studio/direct/` | créés : `PanneauAcces`, `Volet`, `ReponsesProjetees`, `ClassementProjete`, `FinProjetee`, `useTelecommande` ; `Repartition` et `Chrono` retirés s'ils ne servent plus |
| `frontend/src/pages/studio/DirectProjection.jsx` | hors du cadre du site ; ne garde que l'enchaînement des étapes |
| `frontend/src/pages/studio/DirectJoueur.jsx` | choisir puis envoyer, vote fermé, lettres |
| `shared/quiz/studio/direct.js` | étape `resultats`, types avec barres, points sans chrono |
| `backend/services/studio/` : `direct.js`, `directEtat.js`, `directJoueur.js` | étape, action, réglages, vue des anciennes applications |
| `backend/routes/quizDirectRoutes.js` | la route `corriger`, la marque `vue=2` |
| `backend/services/studio/derouleActif.js`, `shared/fonctions.js`, `backend/.env.example` | l'interrupteur |
| `mobile/src/quiz/`, `mobile/src/direct/` | écrans de l'étudiant et du prof |
| `mobile/.../editeur/FeuilleTypes.jsx`, `frontend/.../editeur/EditeurQuestion.jsx`, `ListeQuestions.jsx` | les deux groupes |
| textes du direct | français et anglais, comme aujourd'hui ; l'arabe du direct entier est dans UIX-03 |

Chaque fichier reste sous 300 lignes. Aucune dépendance ajoutée.

## 8. Sécurité, données, contextes

- **Contrôle strict des entrées** : liste fermée des champs ; `sans_chrono` et `classement` doivent être vrai ou faux, sinon 400 ; `vue` ne vaut que 2.
- **Droits inchangés** : la classe visée, avoir rejoint, l'étape en cours, une seule réponse.
- **Données** : rien de nouveau n'est enregistré sur les étudiants. Moins de noms sont affichés à la fin.
- **Les cases du panneau** se remplissent dans l'ordre d'arrivée et ne disent ni qui, ni quoi.
- **Une école voit ses couleurs**, avec les seuils de contraste déjà contrôlés (`shared/couleurs.js`).

| Contexte (EP-18) | Ce que fait la fonction |
|---|---|
| **A. Élève sans téléphone** | un poste de l'école, avec son compte ; à main levée, le prof peut jouer la question au tableau sans chrono |
| **B. Connexion lente** | mêmes échanges qu'aujourd'hui, une relecture par seconde ; le QR est dessiné par la page, aucune image à charger |
| **C1. Projecteur** | question à 46 px et choix à 32 px sur un écran large de 1280 ; à essayer dans une vraie salle, en plein jour |
| **C2. Sans projecteur** | l'étudiant a la question, les choix et la correction ; le prof a les barres |

| Étude | Appliquée ou écartée | Comment |
|---|---|---|
| M5, fuite entre comptes | appliquée | un autre prof reçoit 404, une autre classe 403 |
| M12, N1, site sobre et mesuré | appliquée | aucune dépendance ; poids de la page dans la PR |
| M11, application lente | appliquée | mesure sur l'iPhone, puis sur un Android |

La fonction sert d'abord le supérieur. Rien ne lui est réservé.

## 9. Tests

- **Le secret** : à l'étape `resultats`, ni la vue du tableau, ni celle de l'étudiant ne contient la bonne réponse, l'explication, les points ou le statut.
- **Les étapes** : `corriger` refusé hors de `resultats`, pour un autre prof (404), avec un champ en trop (400) ; deux appuis n'avancent qu'une fois ; un type sans barres va droit à la correction.
- **La fermeture** : un choix fait et non envoyé arrive et compte, pour un type avec barres et un type sans ; refusé après 3 secondes ; ni barres, ni bonne réponse dans aucune vue pendant l'attente ; un avis non envoyé ne part pas ; tous ont répondu, aucune attente.
- **Les anciens écrans**, tels qu'ils sont aujourd'hui, nourris de chaque ligne du tableau du § 4.6 : l'étudiant répond sans chrono, sur le téléphone et sur le site ; il est bloqué à la fermeture ; le prof va jusqu'à la fin de la partie sans `vue=2`.
- **Le sondage en direct** : à 4 réponses, aucun compteur par choix dans aucune vue ; à 5, les compteurs ; une seule réponse de plus ne change rien ; l'étudiant qui n'a pas voté ne reçoit pas les compteurs ; une question notée ne les donne jamais avant la fermeture.
- **La police** : Nunito dans les trois écrans de la partie, Inter dans la création.
- **L'interrupteur** : éteint, une partie se déroule comme aujourd'hui ; changé en pleine partie, elle garde son mode.
- **Sans chrono** : une réponse tardive vaut autant qu'une réponse rapide ; la question se ferme par le prof ou quand tous ont répondu.
- **Sans classement** : aucun point gagné ni rang dans aucune vue ; la fin, avec des questions notées et avec des avis seulement.
- **La fin** : le dernier de la classe n'est jamais au tableau.
- **Le tableau** : « Terminer » se confirme en plein écran ; Page suivante, Flèche et Espace avancent d'une étape ; un appui prolongé n'en saute aucune.
- **Réponse courte** : aucun mot d'étudiant au tableau avant l'accord ; un mot retiré n'y arrive pas.
- **Régression** : les six types, le défi par groupes, l'historique et les résultats ne changent pas.
- **Écrans** : clair et sombre, 320 px, 200 %, sens droite à gauche, mouvement réduit, couleurs d'une autre école, axe-core.
- **À l'essai** : l'iPhone du chef et un projecteur, dans une salle éclairée.

## 10. Risques, retour arrière, hors périmètre

| Risque | Réponse |
|---|---|
| Deux touchers au lieu d'un entre deux questions | le même bouton, à la même place ; la télécommande suffit |
| 3 secondes d'attente à chaque fermeture, si un étudiant ne répond pas | mesurer sur l'essai ; la durée est une seule valeur, facile à baisser |
| « Envoyer » ralentit les parties rapides | mesurer sur l'essai ; le temps par question se règle déjà |
| Un vieux projecteur pâlit les couleurs | texte foncé sur fond clair ; le nombre et la coche se lisent sans la couleur |
| Le prof n'a que l'ordinateur projeté : il ne peut pas relire des mots en cachette | il passe à la suite sans les montrer ; une vraie réponse est à écrire dans l'étape 3 du lot 1b |
| Des énoncés longs | la taille baisse par paliers, puis la page défile |

Retour arrière : le lot A se retire seul. Le nouveau déroulé s'éteint par `QUIZ_DEROULE_ACTIF`, sans toucher aux parties en cours. Une partie jouée reste lisible.

Hors périmètre : sons, thèmes au choix du prof, image de fond, rouvrir un vote (lot 6), « Je n'ai pas compris » et mur de questions (lot 3).

## 11. Sources, et ce que je n'ai pas vu

Pages lues le 29 décembre 2026 :
[présenter et rejoindre](https://docs.wooclap.com/en/articles/674864-how-to-present-an-event-and-participate-in-it),
[l'interface](https://docs.wooclap.com/en/articles/11892150-how-to-navigate-the-wooclap-interface),
[pendant le direct](https://docs.wooclap.com/en/articles/2882383-live-event-features),
[les réglages](https://docs.wooclap.com/en/articles/4615652-how-to-set-up-a-wooclap-event),
[tester](https://docs.wooclap.com/en/articles/4790859-how-to-test-my-event),
[la compétition](https://docs.wooclap.com/en/articles/674966-what-is-the-competition-mode),
[le minuteur](https://docs.wooclap.com/en/articles/674942-can-i-set-a-timer),
[le QCM](https://docs.wooclap.com/en/articles/8513348-mcq),
[le sondage](https://docs.wooclap.com/en/articles/8333007-poll),
[le nuage](https://docs.wooclap.com/en/articles/2824395-word-cloud),
[la question ouverte](https://docs.wooclap.com/en/articles/8336932-open-question),
[l'identification](https://docs.wooclap.com/en/articles/674920-can-i-identify-the-participants),
[les rapports](https://docs.wooclap.com/en/articles/674961-how-to-download-or-export-event-results),
[le quiz en direct](https://www.wooclap.com/en/live-quiz/).

**Pas vu**, faute de compte. Si le chef en a un, ces captures aideraient. Elles restent hors du dépôt, qui est public.

1. Le minuteur au tableau et sur le téléphone, pendant les dernières secondes.
2. Le téléphone de l'étudiant après l'envoi, puis quand la bonne réponse s'affiche.
3. Le podium de fin.
4. Le mouvement des barres et des mots quand les réponses arrivent (une courte vidéo).
5. Ce que le prof voit sur son propre téléphone.

**Passage du skill `juridique`** : aucun texte, dessin, nom, son ou écran repris dans les maquettes ; aucune capture dans le dépôt ; icônes Lucide (licence ISC, déjà au dépôt) ; polices Inter et Nunito (OFL 1.1) ; Nunito est copiée avec sa licence. Wooclap n'est nommé que dans ces documents de travail, comme dans le plan du 26 décembre, jamais dans le produit ni sur le site. Point pour le juriste : jusqu'où la ressemblance d'un parcours est sans risque, au Maroc et dans chaque pays visé.
