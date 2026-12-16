# MOB · Nombres de notifications non lues — conception

<!-- Plan seul. Aucune ligne de code avant que la ligne « Validé » soit remplie par le chef de projet. -->

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C, hors chantier (demande du chef, 16 déc. 2026) |
| Branche | `doc/mob-ab-c-pastilles` (ce plan). Le code viendra sur deux autres branches, § 5. |
| Rédigé par | agent de Cursor, le 2026-12-16 |
| **Validé** | par le coordinateur le 2026-12-16 vers 7 h 50 (fonction M sans migration ; question 1 répondue par le chef) |

## 1. Objet et critère de « terminé »

L'étudiant voit combien de notifications ne sont pas lues, sans ouvrir le fil.

À la fin de ce lot, les quatre points décidés par le chef le 16 déc. à 7 h 30 sont vrais :

1. Le nombre de notifications non lues du compte s'affiche sur l'icône de l'application, y compris quand elle est fermée. Chaque notification envoyée par le serveur porte ce nombre. L'application le recale à chaque ouverture et à chaque lecture. Le serveur change un peu, sans migration. Sur Android, l'affichage dépend du lanceur (§ 4).
2. Le nombre de non lues de chaque module s'affiche sur sa tuile, dans la feuille Applications (l'accueil des modules, groupes Études et Ressources), en plus de la cloche, qui reste le total. Le module d'une alerte vient de `mobile/src/alertes/apparence.js`, d'après le lien.
3. Ouvrir un module marque lues les alertes de ce module. La tuile et l'icône baissent d'autant. Les lire dans le fil des Alertes fait de même.
4. Le site web ne change pas.

Vérification : les tests du § 8 ; sur un téléphone, l'icône iOS montre le nombre application fermée, et une tuile baisse quand on ouvre son module. Le lanceur Android est noté tel qu'il se comporte, sans le présenter comme un défaut de l'application si le nombre n'y paraît pas.

## 2. Ce qui existe

Lu le 16 déc. Le serveur est celui de `main` (`738b2d2c`, ce dossier). L'application est celle de `feat/mob-ab-c`, lue dans `..\travaux-planner\mob-ab-c-resultats\mobile`, sans y écrire.

### La cloche et le compte des non lues

L'onglet Aujourd'hui pose une cloche (`mobile/src/app/(onglets)/index.jsx`, lignes 35 à 36 et 66 à 74). Le chiffre affiché passe à « 99+ » au-delà de 99. Ce chiffre est caché au lecteur d'écran (`importantForAccessibility="no-hide-descendants"`) : le bouton dit le nombre en toutes lettres, par `libelleCloche` (`mobile/src/alertes/liste.js`, lignes 11 à 21). « Alertes, 2 non lues », ou « Alertes » seul quand tout est lu.

`useAccueil` charge l'historique des alertes, lues comprises, et ne compte que celles dont `lue` est faux (`mobile/src/accueil/useAccueil.js`, lignes 15 à 19 et 119 à 123). Au retour sur Aujourd'hui, il relit les alertes : la cloche revient à zéro sans attendre la minute si le fil les a marquées.

Cette lecture passe par `GET /notifications/user/:id`, plafonnée aux 200 plus récentes (`backend/controllers/notificationController.js`, lignes 46 à 57). Les non lues plus anciennes que ces 200 n'entrent donc pas dans la cloche, alors que `GET /notifications/user/:id/non-lues` les renvoie toutes (lignes 60 à 66 ; le commentaire des lignes 46 à 48 dit que le badge les compte). Ce lot aligne la cloche, les tuiles et l'icône sur cette liste complète (§ 4).

### Le module d'une alerte

`apparenceDe` (`mobile/src/alertes/apparence.js`, lignes 4 à 15) déduit le module du lien. Le premier motif l'emporte. Le titre ne sert qu'en repli, pour le changement de téléphone, qui n'a pas de lien.

| Lien | Module |
|---|---|
| `/annonces/<nombre>` | annonces |
| `/emploi-du-temps…` | planning |
| `/mes-examens…` | evaluations |
| `/mes-cours/…` | cours |
| `/jeux…` ou `/quiz…` | activites |
| `/absences` | presences |
| `/demandes/<nombre>` | documents |

Le serveur n'a pas de colonne module. `Notification` porte `titre`, `message`, `type_notification`, `lue`, `lien`, `date_envoi`, `id_user` (`backend/models/Notification.js`).

### Les tuiles

La seule grille de tuiles est la feuille Applications (`mobile/src/navigation/FeuilleApplications.jsx`, lignes 46 à 61), groupes Études et Ressources (`mobile/src/navigation/rubriques.js`). Aujourd'hui n'a pas de tuile de module : il a la cloche. La feuille est l'accueil des modules, et ses tuiles sont les rubriques. Le nombre se pose là, pas sur un second écran.

Correspondance avec les modules ci-dessus : Cours, Examens, Absences, Documents ont une tuile. Planning est un onglet, pas une tuile (Calendrier est l'année, pas l'emploi du temps). Annonces et Activités n'ont pas de tuile : une annonce est dans le fil, un jeu s'ouvre par le scan (`rubriques.js`, lignes 24 à 26). La question 1 dit où poser ces trois nombres.

Le nom lu de la tuile est le titre complet et l'aide (`FeuilleApplications.jsx`, ligne 54). Le logo fait 56 px et ne porte pas encore de nombre.

### Le push

`mobile/src/push.js`, ligne 15 : le gestionnaire affiche la notification, joue le son, et `shouldSetBadge` est faux. Rien n'appelle le nombre sur l'icône. Toucher une notification ouvre l'écran du lien (`mobile/src/app/_layout.jsx`, lignes 61 à 68 ; `mobile/src/alertes/liens.js`).

Côté serveur, chaque notification créée part en push après la transaction (`backend/models/definitions.js`, lignes 634 à 640). Les envois du même dixième de seconde sont groupés par contenu identique, puis un seul message est bâti pour tous les jetons de ces comptes (`backend/services/push.js`, lignes 55 à 66 et 104 à 123). Ce message a un titre, un texte, le lien et le canal `planning`. Il n'a pas de champ `badge`. Par défaut le texte est générique (QUA-10) : Expo ne reçoit le titre et le message complets que si `PUSH_CONTENU=complet`. La liste publique est `docs/envois-sortants.md`, lignes 57 à 67.

### Marquer lu

| Geste | Route | Effet |
|---|---|---|
| Toucher une ligne du fil | `PATCH /notifications/:id/lire` | cette notification, si elle est au compte (sinon 404, `accessControl.test.js`) |
| « Tout marquer comme lu » | `PATCH /notifications/user/:id/tout-lire` | toutes les non lues du compte |
| Ouvrir une annonce | `POST /annonces/:id/lue` | l'annonce, et la notification qui pointe vers elle |

Le fil marque tout de suite, et remet la ligne non lue si l'envoi échoue (`mobile/src/app/alertes.jsx`, lignes 97 à 110). Hors réseau, sur la copie gardée, il n'envoie rien. Aucune de ces routes ne reçoit une liste d'identifiants, et aucune ne connaît le module.

Les notifications de devoirs (« Nouveau devoir », « Devoir corrigé ») sont retirées des deux listes tant que les devoirs sont fermés (`sansNotificationsDeDevoirs`, `backend/services/quiz/devoirsActifs.js`). Elles restent en base.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Planning, Annonces et Activités n'ont pas de tuile. Où va leur nombre ? | Planning : pastille sur l'onglet Planning de la barre. Annonces : pas de pastille, la cloche les compte déjà ; ouvrir une annonce marque déjà l'alerte liée. Activités : pas de pastille (le scan ouvre le jeu) ; ouvrir la partie ou les résultats marque le module lu. Les tuiles Cours, Examens, Absences et Documents portent leur nombre. Pas de nouvelle grille sur Aujourd'hui. | Comme proposé (chef, 16 déc., 7 h 50). | levée |
| 2 | La cloche reste-t-elle à « 99+ », alors que les pastilles nouvelles passent à « 9+ » ? | Oui. « 9+ » est pour la pastille petite, sur un logo de 56 px. La cloche, déjà livrée, reste à « 99+ ». Le lecteur d'écran dit le nombre entier partout, jamais « 9+ ». | Oui (*coordinateur*). | levée |
| 3 | Hors réseau, ouvrir un module marque-t-il les alertes ? | Non. Comme le fil aujourd'hui : rien n'est envoyé, la pastille reste. Pas de file d'attente dans ce lot. Au retour du réseau, la prochaine lecture recale. | Non, rien n'est marqué hors réseau (*coordinateur*). | levée |
| 4 | Une lecture faite seulement sur le site laisse l'icône en retard. Faut-il un envoi silencieux pour la recaler ? | Non. L'ouverture de l'application recale, comme le chef l'a dit. Un envoi sans texte ferait une notification de plus, ou un second canal. | Non (*coordinateur*). | levée |
| 5 | Combien d'identifiants la route qui marque un module accepte-t-elle en une fois ? | 100. Au-delà, la demande est refusée (400) et l'application renvoie le reste. Un module ouvert d'un geste en a rarement autant ; 100 tient dans une seule requête. | 100 (*coordinateur*). | levée |

Le serveur (champ `badge`, route des identifiants) ne dépend pas de la question 1. L'application attend sa réponse pour poser les pastilles de Planning, des annonces et des activités.

## 4. Solution

Trois nombres, une seule liste. La cloche, les tuiles et l'icône comptent les notifications non lues renvoyées par `GET /notifications/user/:id/non-lues`, filtre des devoirs compris. Leur somme par module, plus les alertes sans module, égale le total de la cloche et le nombre de l'icône. L'historique plafonné à 200 reste celui du bandeau et du fil : il sert à afficher, pas à compter.

Le module d'une alerte est `apparenceDe({ lien, titre, type }).module`. L'application groupe cette liste par module. Une alerte sans module (lien inconnu) ne va sur aucune tuile : elle reste dans la cloche.

### Le nombre sur l'icône

Au moment d'envoyer, le serveur compte les non lues de chaque destinataire, avec le même filtre que la liste. Le message Expo reçoit `badge` égal à ce nombre entier. C'est un total, pas un ajout : deux notifications parties ensemble portent le même total, celui d'après les deux écritures. Le groupement par texte ne change pas ; chaque jeton reçoit le nombre de son compte, qui peut différer de celui du voisin.

iOS applique `badge` même si l'application est fermée. Android ne le fait pas de façon uniforme : le nombre sur l'icône dépend du lanceur. L'application appelle quand même la mise à jour du nombre quand elle tourne (ouverture, lecture, notification reçue au premier plan). Un lanceur qui l'ignore montre un point, ou rien. Les pastilles dans l'application, elles, ne dépendent pas du lanceur.

`shouldSetBadge` reste faux. Au premier plan, l'application pose elle-même le total reçu dans la notification, ou le total qu'elle vient de relire. Elle le fait aussi à chaque passage au premier plan, à chaque lecture réussie, et à la déconnexion (zéro). Une lecture sur le site, ou sur un autre téléphone du même compte, se voit à la prochaine ouverture (question 4).

Le texte générique et le lien ne changent pas. `badge` s'ajoute aux données déjà envoyées à Expo (§ 7, EP-13).

### Le nombre sur la tuile

Pastille sur le coin de fin du logo (haut, côté fin : elle suit l'écriture, elle ne reste pas à droite en arabe). Fond accent, texte sur accent, comme la cloche. Visible seulement si le nombre est au moins 1. De 1 à 9, le chiffre. Au-delà, « 9+ ». Le chiffre ne suit pas le texte agrandi au-delà de 1,2 fois, comme la cloche (`maxFontSizeMultiplier`), pour rester sur le logo à 200 %. Le nom sous la tuile, lui, suit le texte et passe sur deux lignes, comme aujourd'hui.

Le lecteur d'écran ne lit pas la pastille. Il lit le bouton : titre, aide, puis « 12 non lues » (le nombre entier, accordé). À zéro, le libellé reste celui d'aujourd'hui, sans « 0 non lue ».

Même pastille sur l'onglet Planning si la question 1 est retenue. Les autres onglets n'en ont pas.

La feuille Applications n'est pas l'écran Aujourd'hui : elle ne passe pas par `useAccueil`. Un seul compte en mémoire, rempli par la liste des non lues, est lu par la cloche, la feuille et l'icône. Il est relu au premier plan, au chargement d'Aujourd'hui, et après chaque marquage. Hors réseau, il reprend la dernière copie déjà gardée avec le tableau ; les pastilles peuvent être en retard, et elles le disent par la phrase hors ligne déjà affichée sur Aujourd'hui.

### Marquer les alertes d'un module

Ouvrir l'écran du module envoie les identifiants des alertes non lues de ce module. Pas le nom du module : le serveur ne le stocke pas, et le recopier à côté de `apparence.js` ferait deux listes qui divergent. Une route neuve reçoit ces identifiants et ne met à jour que les lignes du compte connecté.

`PATCH /api/notifications/lire`, corps `{ ids: [ … ] }`, compte connecté. Chaque valeur est un entier. La mise à jour est : ces identifiants, ce compte, encore non lues. La réponse est le nombre de lignes passées à lues, sans dire quels identifiants étaient inconnus ou à quelqu'un d'autre : les révéler dirait qu'une notification existe. Un identifiant d'un autre compte ne change rien (le test d'aujourd'hui sur une seule notification répond 404 ; ici le lot entier ne liste pas les étrangers). Un administrateur marque les siennes par cette route, pas celles d'un étudiant : l'application ne sert que l'étudiant, et « tout lire » existe déjà pour un compte nommé.

La route est déclarée avant `/:id`, sinon « lire » serait pris pour un identifiant.

Pourquoi pas un appel par alerte à la route qui existe : un module peut en avoir plusieurs, un échec au milieu laisserait une partie lue et l'autre non, et l'application devrait défaire le geste en plusieurs fois. Un seul envoi se défait d'un bloc, comme le fil le fait déjà.

L'application envoie cette demande quand le chemin ouvert appartient au module, une fois par arrivée sur ce module :

| Chemin | Module |
|---|---|
| `/cours…` | cours |
| `/etudes/examens` | evaluations |
| `/etudes/absences` | presences |
| `/documents…`, `/demandes…` | documents |
| `/semaine…` | planning |
| `/partie…`, `/resultats…`, `/jeux…`, `/quiz…` | activites |
| `/annonce…` | annonces (la route des annonces marque déjà la notification liée ; l'icône et la cloche se recalent ensuite) |

Voir la tuile ne marque rien. Ouvrir le fil des Alertes ne marque pas tout le compte : le toucher d'une ligne et « Tout marquer comme lu » restent les seuls gestes du fil. Après un succès, le compte en mémoire retire ces alertes, les tuiles et la cloche baissent, et l'icône prend le nouveau total. Si l'envoi échoue, les alertes redeviennent non lues à l'écran, comme dans le fil.

Hors réseau : pas d'envoi, pas de baisse (question 3).

```mermaid
sequenceDiagram
    participant S as Serveur
    participant E as Expo
    participant A as Application
    participant I as Icône
    S->>S: compte les non lues du destinataire
    S->>E: notification, badge égal à ce nombre
    E->>I: iOS pose le nombre, application fermée
    A->>S: ouverture, liste des non lues
    A->>I: recale le nombre
    A->>A: groupe par module, pastilles des tuiles
    A->>S: ouverture du module, identifiants de ce compte
    S-->>A: nombre de lignes marquées
    A->>I: baisse d'autant
```

## 5. Fichiers créés ou modifiés

Deux branches de code, après le visa. Ce document reste sur `doc/mob-ab-c-pastilles`. Aucun des fichiers ci-dessous n'est modifié dans cette session.

**Serveur, depuis `main`.** Branche à créer au moment du code, préfixe `feat/`, identifiant de ce lot.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/push.js` | modifié | `badge` par compte, compté à l'envoi | + 40 lignes (fichier à 137) |
| `backend/controllers/notificationController.js` | modifié | marquer une liste d'identifiants du compte | + 35 lignes (fichier à 85) |
| `backend/routes/notificationRoutes.js` | modifié | `PATCH /lire` avant `/:id` | + 5 lignes |
| `backend/tests/integration/push.test.js` | modifié | le faux client Expo reçoit `badge`, différent par compte | + 40 lignes |
| `backend/tests/integration/notifications.test.js` | modifié | la liste, le refus au-delà de 100, l'autre compte intact | + 50 lignes |
| `docs/envois-sortants.md` | modifié | le nombre de non lues part avec le push | + 5 lignes |

**Application, depuis `feat/mob-ab-c`.** Autre branche, autre dossier. Le serveur de cette branche n'est pas celui qui reçoit le `badge` : le contrat est ce plan.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/alertes/pastilles.js` | créé | grouper par module, « 9+ », libellé lu | < 80 lignes |
| `mobile/src/alertes/compteNonLues.js` | créé | la liste partagée, relue au premier plan et après un marquage | < 120 lignes |
| `mobile/src/ui/PastilleNombre.jsx` | créé | la pastille, cachée au lecteur d'écran | < 40 lignes |
| `mobile/src/api/donnees.js` | modifié | `PATCH /notifications/lire` | + 10 lignes |
| `mobile/src/push.js` | modifié | poser et effacer le nombre de l'icône | + 25 lignes |
| `mobile/src/navigation/FeuilleApplications.jsx` | modifié | la pastille sur la tuile | + 15 lignes |
| `mobile/src/navigation/BarreOnglets.jsx` | modifié | la pastille de Planning, si la question 1 est retenue | + 15 lignes |
| `mobile/src/app/(onglets)/index.jsx` | modifié | la cloche lit le compte partagé | + 10 lignes |
| `mobile/src/app/alertes.jsx` | modifié | après un marquage, recaler tuiles et icône | + 15 lignes |
| `mobile/src/app/annonce/[id].jsx` | modifié | après l'accusé, recaler | + 5 lignes |
| `mobile/src/app/_layout.jsx` | modifié | au chemin du module, envoyer les identifiants ; au premier plan, recaler l'icône | + 20 lignes |
| `mobile/__tests__/pastilles-notifications.test.js` | créé | groupement, « 9+ », libellé, identifiants du seul module | < 150 lignes |

`apparence.js` n'est pas recopié. `pastilles.js` appelle `apparenceDe`.

## 6. Données et migration

Aucune. Pas de colonne, pas de table, pas de numéro à réserver. `lue` existe. Le nombre est calculé à la lecture et à l'envoi.

Une base déjà remplie : les non lues d'aujourd'hui deviennent le premier `badge` au prochain envoi, et le premier recalage à la prochaine ouverture. Rien n'est réécrit d'un coup.

## 7. Sécurité, isolation et exigences produit

Aucun canal I-1 à I-16 n'est ouvert. Les notifications restent celles du compte. La route neuve est authentifiée, comme les autres de `notificationRoutes.js`. Le corps est une liste d'entiers : un objet n'est pas transmis à la requête (le même refus que pour un jeton de push mal formé). La clause limite au compte connecté.

Droits : l'étudiant marque ses notifications, comme aujourd'hui. Pas de droit nouveau.

| Exigence | Ce que ce lot en fait |
|---|---|
| EP-3 | Pas de dépendance nouvelle. Une lecture de plus (la liste des non lues) au premier plan, la même forme que la liste déjà chargée. Le temps d'ouverture est noté dans la PR. |
| EP-11 | Contraste de la pastille : les jetons accent et sur-accent de la cloche. Le nombre est aussi un texte lu. « 9+ » ne remplace pas ce texte. |
| EP-12 | Un test : les identifiants d'un autre compte restent non lus, et la réponse ne les nomme pas. |
| EP-13 | `badge` s'ajoute au push déjà déclaré. `docs/envois-sortants.md` le dit : un entier, le nombre de non lues du compte, pas un nom ni un motif. Pas de nouveau destinataire. Le texte générique reste le défaut. |
| EP-16 | Le chiffre ne se traduit pas. La phrase lue reprend les mots déjà là (`non lue` / `non lues`, titres des rubriques), en français et en anglais, les deux langues de l'application (`mobile/src/i18n.js` n'a pas l'arabe). Aucune chaîne nouvelle en dur dans un écran. |
| EP-18 | § 7 ter. |
| EP-19 | Le site ne change pas : le plafond de 200 Ko ne s'applique pas. La PR de l'application écrit le poids de la liste des non lues. |

## 7 bis. Ce que disent les études

Registre : `docs/etude-marche/14-reprendre-et-depasser.md`. La fonction sert d'abord l'étudiant du supérieur, sur son téléphone (l'application refuse aujourd'hui tout autre rôle). Rien n'est propre à un pays ni à un type d'école : le même compte de non lues vaudra pour la suite.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M9 | Textes traduisibles | appliquée | phrase lue en français et en anglais, par les clés déjà là. L'arabe de l'application n'existe pas encore : ce lot ne crée pas le paquet, et la pastille utilise le côté fin, pas la droite. |
| M10 | Menus qui submergent | appliquée | aucune entrée nouvelle. Le nombre se pose sur les tuiles et la cloche qui existent. |
| M11 | Application lente | appliquée | pas de dépendance ; une liste déjà servie ; le temps est noté (EP-3). |
| M14 | Contraste | appliquée | mêmes couleurs que la pastille de la cloche, déjà dans la charte. |
| M6 | Envoi caché | appliquée | le nombre est ajouté à la ligne Expo de `docs/envois-sortants.md`, pas à un destinataire nouveau. |
| R12 | Canal de l'école, accusé de lecture | appliquée en partie | ouvrir le module accuse les alertes de ce module. L'accusé d'une annonce existe et ne change pas. |
| N1 | Poids des pages | écartée pour le site | le site ne change pas. Le poids de la lecture mobile est écrit dans la PR (EP-19). |
| N3 | Poids avant téléchargement | sans objet | rien n'est téléchargé. |
| M18 | Le supérieur | appliquée | l'étudiant du supérieur est le public de l'application. Le mécanisme (lien, liste, icône) ne suppose pas le supérieur. |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | Les pastilles et l'icône sont celles de l'application. L'élève sans téléphone lit ses alertes sur le site, dont la cloche ne change pas dans ce lot. Rien n'est à imprimer : un nombre sur une icône n'a pas de version papier. | Le site n'a pas de diff. |
| **B. Connexion lente (Slow 3G : 400 kbit/s, 400 ms) ou coupée** | Au premier plan, une lecture de la liste des non lues (la même forme qu'aujourd'hui). Coupée : les pastilles reprennent la copie du tableau, l'icône ne bouge pas, ouvrir un module ne marque rien. Au retour, la lecture suivante recale. Pas de téléchargement. | Test : hors réseau, aucun `PATCH /lire`. La PR note le poids de la liste. |
| **C. Ce qu'a l'école : ordinateur et projecteur (C1), ou rien dans la salle (C2)** | Rien à projeter ni à imprimer. Le nombre est sur le téléphone de l'étudiant. | Sans objet : pas d'écran de salle. |

Aucun pays supposé : pas de devise, de fuseau, de férié, de format de téléphone ni d'outil de l'État.

## 8. Tests

Serveur :

- deux comptes reçoivent la même notification : chaque message Expo a le `badge` de son compte, pas celui de l'autre ;
- une non lue déjà là est comptée avec la nouvelle ;
- « Nouveau devoir » et « Devoir corrigé » ne comptent pas tant que les devoirs sont fermés, et comptent dès qu'ils rouvrent ;
- le texte générique et le lien sont inchangés ;
- `PATCH /lire` avec ses identifiants les passe à lues et répond le nombre ;
- les identifiants d'un autre compte restent non lus, et ne sont pas cités dans la réponse ;
- une liste vide, une valeur qui n'est pas un entier, ou plus de 100 identifiants : 400, rien n'est modifié.

Application :

- quatre alertes de trois modules donnent trois nombres, et la cloche en donne la somme, y compris une alerte sans module ;
- 10 s'écrit « 9+ », et le libellé lu dit « 10 non lues » ;
- 0 ne montre pas de pastille et n'ajoute rien au libellé ;
- le chemin `/etudes/absences` retient les identifiants `presences`, pas ceux de `cours` ;
- un échec d'envoi remet les alertes non lues dans le compte en mémoire ;
- hors réseau, la liste d'identifiants n'est pas envoyée.

Pas de parcours navigateur : le site ne change pas. L'icône iOS et le lanceur Android se vérifient sur un téléphone (MOB-01), pas seulement par le test du message Expo.

## 9. Étapes de livraison

1. Ce document, sur `doc/mob-ab-c-pastilles`. Le chef le vise : le nombre sur l'icône, le marquage à l'ouverture d'un module et le champ envoyé à Expo sont un choix de produit et un envoi sortant. `suivi.md` n'est pas modifié ici.
2. Après le visa et la question 1 : branche serveur depuis `main`, fichiers du § 5, tests du § 8.
3. Branche application depuis `feat/mob-ab-c`, dans un autre dossier. Elle consomme le contrat du § 4. Elle ne modifie pas le serveur.
4. Recette sur téléphone : icône fermée (iOS), tuile qui baisse, cloche égale à la somme, lanceur Android décrit tel quel.

## 10. Risques et retour arrière

- Un push plus ancien, livré après un plus récent, peut poser un `badge` dépassé. La prochaine ouverture recale. Retour : retirer `badge` du message.
- Le groupement actuel envoie le même message à plusieurs comptes. Avec un nombre par compte, les messages d'un même envoi ne sont plus identiques. Ils partent toujours ensemble. Le test « un seul appel » reste vrai tant que le lot tient dans un envoi Expo.
- Deux téléphones du même compte : celui qui n'a pas ouvert l'application garde l'ancien nombre jusqu'à sa prochaine ouverture ou sa prochaine notification.
- Ouvrir un module marque des alertes que l'étudiant n'a pas lues une à une. C'est la décision du chef (point 3). Retour : ne plus appeler la route à l'ouverture ; le fil suffit.
- Android : un lanceur sans nombre n'est pas un échec du lot. Le plan le dit pour que la recette ne le redemande pas.

Retour arrière : revenir les deux branches. Aucune migration à défaire. Les notifications déjà marquées lues le restent, comme après « Tout marquer comme lu ».

## 11. Hors périmètre

- Le site web : cloche, pages, aucune route du frontend.
- Une colonne module, une migration, un type métier côté serveur.
- Une file de lectures hors réseau.
- Un push silencieux pour recaler l'icône sans notification nouvelle.
- Le paquet arabe de l'application.
- Le compteur `non_lues` des annonces, distinct des notifications : il n'est pas additionné (une annonce a déjà sa notification).
- Un code par lanceur Android.
