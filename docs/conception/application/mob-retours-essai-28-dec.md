# MOB · Retours de l'essai sur iPhone du 28 décembre : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · demandes du chef, 28 déc. 2026, essai sur iPhone |
| Branche | `fix/mob-retours-essai-28-dec`, depuis `origin/main` `c003fa528` |
| Rédigé par | session Claude « Recettes du téléphone », le 2026-12-28 |
| **Validé** | visé par la coordination de Cursor le 28 déc. 2026 (`390dad1c3`) pour les étapes 2 et 4. L'étape 3 attendait l'essai du chef : fait le 28 déc., réussi (§ 4.2). Le § 4.3 bis, ajouté à la demande du chef, est visé le même jour, avec ses quatre conditions. Le § 4.4 (heure limite) est visé le même jour (`aa92c6785`), à condition que l'erreur d'heure paraisse sous l'heure : écrit au § 4.4. La coordination a levé l'attente de #724 le même jour : codé sur `feat/mob-heure-limite`, à réunir avec `main` après sa fusion |

Tout ce qui suit est lu dans le code. Rien n'a été lancé : ni test, ni émulateur. Les chemins partent de `mobile/src/`.

## 1. Objet et critère de « terminé »

Cinq retouches demandées après l'essai, et une animation de confirmation pour les envois.

1. **Stage.** Le bouton « Déclarer mon stage » ne touche plus la carte qui le suit.
2. **Listes déroulantes.** Tout filtre s'ouvre en liste déroulante. Dans « Paraître dans l'annuaire », la filière et la situation aussi.
3. **Interrupteurs.** L'interrupteur est au milieu de sa ligne, partout, que le texte tienne sur une ligne ou sur trois.
4. **Compte du prof.** La partie Carrière n'y est plus. L'étudiant la garde.
5. **Langue et apparence.** Une ligne chacune, avec la valeur actuelle. L'appui ouvre la liste.
6. **Envois.** Un envoi reçu par le serveur se voit : une coche apparaît avec sa phrase, le téléphone vibre une fois, le lecteur d'écran lit la phrase une fois.

Hors de ce plan : l'ouverture de la fiche du prof depuis le Flux d'un cours, confiée à la session COU-16, et la collecte de données d'usage, qui aura son propre plan.

## 2. Ce qui existe

| Sujet | Constat |
|---|---|
| Stage | `app/stage/moi/index.jsx` : le bouton a une marge en haut (`mt-4`), aucune en bas |
| Choix en pastilles | `formulaire/Choix.jsx`, et une copie locale (`Rangee`) dans chacun des deux `PanneauFiltres.jsx` (offres de stage, bibliothèque) |
| Liste déroulante | `ui/ChampListe.jsx` (le champ) et `etudes/FeuilleChoix.jsx` (la liste) existent. Il manque au champ `surPlace`, qui sert à remonter à une erreur. La liste ne défile pas : une école qui a vingt filières la verrait coupée |
| Interrupteurs | le `Switch` de React Native se place en haut de sa ligne (`alignSelf: 'flex-start'`), malgré `items-center`. Six interrupteurs sont écrits à la main ou presque : `formulaire/Interrupteur.jsx`, `app/(onglets)/compte.jsx` (deux), `app/compte/fiche-enseignant.jsx`, `compte/GroupeAlertes.jsx`, `classes/FormulaireAnnonce.jsx` |
| Carrière | `compte/GroupeCarriere.jsx` s'affiche pour tous. Son CV et son adresse LinkedIn restent sur le téléphone et ne partent jamais ; la déconnexion les efface (`oublierCarriere`) |
| Fiche du prof | elle a déjà un CV déposé au serveur, l'adresse LinkedIn, le site, la présentation, le bureau et les horaires : la partie Carrière fait donc double emploi |
| Langue et apparence | deux et trois lignes toujours ouvertes dans `compte.jsx` |

**Ce que l'application dit après un envoi, aujourd'hui.** Trois cas :

- une phrase en texte simple : support et annonce du prof, devoir créé, absence, CV, justificatif, idée, retour de stage ;
- une phrase pour le **seul lecteur d'écran** : la copie d'un devoir (`devoir/DevoirFichier.jsx`). À l'écran, seul le nom du fichier change ;
- **rien** : le rendu d'un projet (`app/projet/[id].jsx`), la fiche d'ancien (`app/stage/anciens/saisie.jsx`), la déclaration de stage (`app/stage/moi/saisie.jsx`).

La vibration de réussite, `reussir()` dans `ui/haptique.js`, a été écrite pour « devoir déposé ». Elle ne sert qu'aux questions de classe.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Quels choix deviennent une liste ? | **Filtres** : toujours une liste, comme demandé. **Formulaires** : une liste dès quatre choix, ou quand les choix viennent de l'école (filière, année, cours). Deux ou trois choix fixes restent visibles : une liste y ajouterait deux appuis | visé par la coordination le 28 déc., comme proposé | étape 3 |
| 2 | Une feuille peut-elle en ouvrir une autre sur iPhone ? | oui d'après le code, à prouver sur l'appareil avant l'étape 3 (§ 4.2) | **oui**, essai du chef le 28 déc. : « le calendrier s'ouvre et se ferme bien » | levé |
| 3 | Que devient le CV qu'un prof aurait gardé dans Carrière ? | on n'y touche pas : il reste sur son téléphone, invisible, et la déconnexion l'efface. Il n'est **jamais** versé dans la fiche, que les étudiants lisent | visé par la coordination le 28 déc., comme proposé. Vérifié : le prof change son adresse LinkedIn et son CV depuis Compte, dans sa fiche (`app/compte/fiche-enseignant.jsx`, `compte/CvCompte.jsx`) | étape 2 |

## 4. Solution

### 4.1 Retouches simples

- **Stage** : `mb-4` sur le bouton.
- **Interrupteurs** : un composant partagé, `ui/Bascule.jsx`. Il pose le `Switch` avec `alignSelf: 'center'`, les couleurs du thème, le nom lu, l'aide lue et l'état désactivé. Les six endroits l'utilisent ; un test interdit le `Switch` de React Native ailleurs.
- **Carrière** : `GroupeCarriere` n'est monté que pour le rôle étudiant.
- **Langue et apparence** : deux lignes « Langue · Français » et « Apparence · Automatique », qui ouvrent `FeuilleChoix`. Les vibrations et les pièces jointes ne bougent pas. `compte.jsx` (206 lignes) maigrit : ce groupe sort dans `compte/GroupeReglages.jsx`.

### 4.2 Listes déroulantes

Un composant, `formulaire/ListeChoix.jsx`, réunit `ChampListe` et `FeuilleChoix`. Il prend les mêmes réglages que `Choix` : passer de l'un à l'autre ne change qu'un nom. `ChampListe` reçoit `surPlace` ; `FeuilleChoix` défile et ne dépasse pas 88 % de la hauteur.

| Endroit | Choix | Devient |
|---|---|---|
| Filtres des offres : ville, niveau, période, tri | 3 ou 4, ou selon l'école | liste |
| Filtres de la bibliothèque : type, filière | 7, ou selon l'école | liste |
| Filtre de l'annuaire : filière | selon l'école | liste |
| Rendus d'un jalon : état | rangée qui défile | liste |
| Paraître dans l'annuaire : filière, situation | selon l'école, 4 | liste |
| Idée de projet : filière | selon l'école | liste |
| Projet du prof : filière, année, cours | selon l'école | liste |
| Fin d'un sondage ; nombre de questions | 4, 4 | liste |
| Heure limite d'un devoir | rangée de 49 heures | heures courantes, puis heure libre (§ 4.4) |
| Thème d'un devoir | selon le cours | liste, après #724 |
| Difficulté, source d'un quiz, règle de retard, rattachement d'un projet, type de disponibilité | 2 ou 3 | inchangé |

**Une feuille dans une feuille.** Les filtres sont déjà dans une feuille, et la liste en ouvre une seconde.

- *Pour* : React Native présente une fenêtre depuis la vue qui la contient. Placée **dans le contenu** du panneau, la liste part donc du panneau, et non de l'écran. L'application le fait déjà : « Demander un report » ouvre un calendrier depuis la feuille de la séance (`enseignant/seance/ActionsSeance.jsx`, puis `DemanderReport.jsx`).
- *Prouvé* par le chef sur son iPhone, le 28 déc. : compte prof, « Demander un report », la date. Le calendrier s'ouvre et se ferme bien.
- *Repli, non retenu* : la liste prend la place du contenu de la même feuille.

**Glisser pour changer de mois**, visé par la coordination le 28 déc., à coder à l'étape 3. Mots du chef : « on n'arrive pas à changer de mois en glissant d'un côté puis d'un autre ». Dans `formulaire/ChampDate.jsx` :

- glisser vers la gauche montre le mois suivant, vers la droite le précédent ; l'inverse quand l'écran se lit de droite à gauche ;
- le geste ne part que sur un mouvement franchement horizontal : ni la fermeture de la feuille vers le bas, ni le défilement ne sont gênés ;
- on ne glisse pas au-delà du mois minimum ou maximum, quand le champ en a un ;
- les flèches restent, et le lecteur d'écran passe par elles ;
- la flèche s'éteint au premier et au dernier mois permis, là où le doigt s'arrête, et le lecteur d'écran le dit (ajout visé par la coordination le 28 déc.) ; sans borne, rien ne change ; ouvert hors des bornes, le calendrier laisse revenir vers elles ;
- mouvement réduit : le mois change sans glissement animé.

Deux règles d'écriture : la liste est toujours **enfant** du panneau, jamais sa voisine ; et on ne ferme jamais les deux d'un même geste.

### 4.3 Confirmation d'un envoi

Un composant, `ui/EnvoiReussi.jsx` : une coche dans un rond de la couleur d'accent, et la phrase à côté. Il s'affiche dans la page, à la place du texte simple. Ce n'est ni une fenêtre ni un écran : il ne bloque rien et ne demande aucun appui.

```mermaid
sequenceDiagram
    actor P as Étudiant ou prof
    participant E as Écran d'envoi
    participant S as Serveur
    participant C as EnvoiReussi
    P->>E: Envoyer
    E->>S: fichier ou formulaire
    Note over E: progression, « Arrêter » si c'est long
    alt le serveur confirme
        S-->>E: reçu
        E->>C: phrase, ici ou sur l'écran de retour
        C-->>P: coche, une vibration, phrase lue une fois
    else refus, coupure ou réponse perdue
        S--xE: rien de sûr
        E-->>P: message actuel, sans coche
    end
```

- **Mouvement** : le rond passe de 80 à 100 % de sa taille en apparaissant (200 ms) ; la coche suit 120 ms plus tard (200 ms). En tout 320 ms, avec la courbe de la charte. Seules l'échelle et l'opacité bougent, par Reanimated, déjà présent. Aucune dépendance nouvelle.
- **Mouvement réduit** : l'état final, tout de suite. La vibration suit le réglage de Compte.
- **Une seule annonce** : le composant annonce la phrase. Les écrans et `useMessageLaisse` cessent de le faire, sinon elle serait lue deux fois.
- **Quand** : seulement après la réponse du serveur. Une réponse perdue, un envoi arrêté ou une demande déjà en cours n'ont pas de coche.
- **Formulaire qui se ferme** : la phrase passe par `laisserMessage`, et l'écran de retour montre la coche.
- **Sans coche** : supprimer, retirer, changer un réglage, répondre dans un quiz en direct.

| Envoi | Où la coche apparaît |
|---|---|
| Copie d'un devoir, rendu d'un projet | sur place |
| Support, annonce, note, sondage, réponse à une question, devoir et projet du prof | dans la partie où l'on revient |
| Absence, retard, report, disponibilité, réponse à un service | sur place |
| Justificatif, demande de document, idée, retour de stage, fiche d'ancien, déclaration de stage, question de classe | sur l'écran de retour |
| CV et fiche du prof | sur place |
| Remise et message d'un stage encadré | après #714, sur place |

Trois phrases manquent, en français et en anglais : rendu de projet arrivé, fiche d'ancien enregistrée, stage enregistré.

### 4.3 bis Chargement d'un fichier : lent, puis d'un coup

Demande du chef, 28 déc. : « une animation pour le chargement d'un support téléversé avec un rythme lent puis accélérer d'un coup ». Elle vaut pour tout envoi de fichier : support, énoncé, copie, rendu de projet, CV, justificatif. Un seul composant pour tous, `ui/ProgressionEnvoi.jsx`.

| Moment | Ce que montre la barre | Texte |
|---|---|---|
| Le fichier part | elle avance doucement (320 ms, courbe de la charte) vers 85 % de la part vraiment partie | le pourcentage réel, comme aujourd'hui |
| Tout est parti, le serveur vérifie | elle attend à 85 % | « Fichier envoyé, vérification en cours. » |
| Le serveur confirme | elle file jusqu'au bout en 200 ms, en accélérant | aucun |
| Aussitôt après | la coche du § 4.3 prend sa place | la phrase de réussite |
| Refus, arrêt, réponse perdue | elle disparaît, sans jamais filer vers le bout | le message actuel |

- **Rien d'inventé** : la barre ne dépasse jamais ce qui est parti, et elle n'arrive au bout qu'avec la réponse du serveur. La suite n'est jamais retardée de plus d'une demi-seconde après la réponse : la barre file en 200 ms, puis la coche, l'annonce et la vibration viennent ensemble. L'écran, lui, se relit sans attendre.
- **Envoi de moins d'une seconde** : la barre ne paraît pas pendant l'envoi (règle actuelle). Elle part de zéro à la réponse et file, puis la coche paraît.
- **Mouvement réduit** : la barre suit simplement l'envoi, sans glisser ; à la réponse, la coche seule.
- **Lecteur d'écran** : il lit toujours le pourcentage réel, jamais celui du dessin.
- **Code** : l'écran donne à `ProgressionEnvoi` le pourcentage, puis `recu`, la phrase de réussite, après la réponse. Le composant fait filer la barre et montre `EnvoiReussi`. Le justificatif change d'écran à la réussite : la coche paraît sur l'écran de retour.

### 4.4 Heure limite d'un devoir

Demande du chef, 28 déc. : « il faut un moyen simple et efficace de mettre leurs de dépots ». À la question « quelques heures courantes, puis une heure libre ? », sa réponse du même jour : « oui pour l'heure limite ». Il n'a pas fixé les heures : celles-ci sont une **proposition**.

**Aujourd'hui** : 49 pastilles sur une rangée qui défile, de 23:59 à 07:30. Pour 18 h, il faut faire défiler plus de vingt pastilles ; 14 h 20 est impossible depuis le téléphone.

**Proposé**, dans `enseignant/devoirs/ChoixEcheance.jsx` : cinq pastilles visibles d'un coup, sans défiler.

| Pastille | Pourquoi |
|---|---|
| 23 h 59 | déjà l'heure par défaut : jusqu'au bout de la journée. Elle reste cochée d'office |
| 8 h | avant les cours du matin |
| 12 h | à la fin de la matinée |
| 18 h | à la fin de la journée de cours |
| Autre heure | ouvre un champ sous les pastilles |

**L'heure libre** : un champ « Autre heure », clavier de chiffres, quatre chiffres suffisent ; « 1420 » s'écrit « 14:20 » tout seul. Sans dépendance nouvelle : le sélecteur d'heure du système en demanderait une. Une liste de demi-heures ne serait pas une heure libre.

- Heure impossible (« 25:00 ») ou incomplète : « Écrivez une heure entre 00:00 et 23:59. », sous le champ, et rien ne part. **Aujourd'hui `verifierEcheance` remplace en silence une heure illisible par 23:59** ; avec un champ libre, ce serait une date limite que le prof n'a pas choisie. Elle rendra l'erreur `heureInvalide`.
- **L'erreur se place dans `ChoixEcheance`**, sans changer les trois appelants. Ils lui donnent une seule phrase, déjà traduite. `verifierEcheance` contrôle le jour d'abord : si le jour est rempli et l'heure illisible, la phrase est celle de l'heure et paraît sous le champ d'heure ; dans tous les autres cas, elle reste sous la date. `choixDate.js` donne `heureLisible`, utilisée par les deux : une seule règle.
- Une heure déjà posée hors des quatre (14:20 depuis le site) ouvre « Autre heure » avec sa valeur.
- Choisir une pastille referme le champ. Les pastilles sont des boutons radio ; elles passent à la ligne à 320 px et à 200 %.

**Ce qui change à chacun des trois endroits**

| Endroit | Ce que voit le prof | Code |
|---|---|---|
| `FormulaireDevoir` : date limite d'un nouveau devoir | les cinq pastilles, 23 h 59 cochée | rien dans le fichier : il affiche déjà toute clé d'erreur |
| `ChoixRegle` : fin des dépôts en retard, dans le formulaire et dans « Donner plus de temps » | les mêmes, sous « Heure de fin » | rien dans le fichier |
| `PlusDeTemps` : toute la classe | l'heure actuelle du devoir déjà cochée, ou écrite dans « Autre heure » | rien dans le fichier |
| `PlusDeTemps` : un étudiant | les cinq pastilles, 23 h 59 cochée | rien dans le fichier |

**Fichiers** : `enseignant/devoirs/ChoixEcheance.jsx` (moins de 80 lignes), `enseignant/choixDate.js` (`HEURES_COURANTES` remplace `HEURES`, `heureInvalide`), `enseignant/devoirs/textes.js` (deux textes, français et anglais). #724 touche `FormulaireDevoir.jsx` et ses textes : ce lot ne modifie pas le premier, et réunit `main` après sa fusion.

**Tests** : une pastille règle l'heure en un appui ; « 1420 » part à 14:20, à l'heure de l'école ; « 2500 », « 14 » et un champ vide refusés, sans envoi ; **date bonne et heure « 2500 » : la phrase est sous l'heure, pas sous la date** ; date absente et heure « 2500 » : « Choisissez une date limite. » sous la date ; heure du site gardée si rien n'est touché ; « Donner plus de temps » compare toujours la bonne heure ; les règles de date (passée, à plus d'un an) inchangées. À adapter : `devoirs-enseignant.test.js`.

**À revoir par le chef sur son iPhone** : créer un devoir pour 18 h, puis un autre pour 14 h 20.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `ui/Bascule.jsx` | créé | l'interrupteur partagé | 30 |
| `formulaire/ListeChoix.jsx` | créé | champ et liste réunis | 50 |
| `ui/EnvoiReussi.jsx` | créé | la coche et sa phrase | 70 |
| `compte/GroupeReglages.jsx`, `compte/LigneBascule.jsx` | créés | langue, apparence, vibrations, pièces ; la ligne d'un réglage | 70 et 20 |
| `app/(onglets)/compte.jsx`, `app/stage/moi/index.jsx` | modifiés | § 4.1 | moins de 206 |
| `ui/ChampListe.jsx`, `etudes/FeuilleChoix.jsx`, `ui/messageLaisse.js` | modifiés | `surPlace`, défilement, annonce unique | — |
| les écrans des tableaux des § 2 et § 4 | modifiés | remplacement d'un composant | — |

**Fichiers partagés avec des PR ouvertes**

| PR | Fichiers communs | Ordre |
|---|---|---|
| #724 (COU-16, téléphone) | `enseignant/devoirs/FormulaireDevoir.jsx`, `PartieDevoirs.jsx` ; test `cibles-roles.test.js` | le devoir du prof attend sa fusion |
| #714 (stages encadrés) | `i18n.js` ; les écrans `enseignant/stages/` | les trois phrases vont dans les fichiers de textes des modules ; la partie stages encadrés attend sa fusion |
| #711 | `shared/i18n/fr.js` et `en.js` | évités |

## 6. Données et migration

Aucune table, aucune route, aucune migration.

## 7. Sécurité, isolation et exigences produit

Aucun canal d'isolation touché, aucun droit changé : la fiche du prof garde ses contrôles côté serveur. Le CV local d'un prof n'est ni envoyé ni recopié (question 3). La coche ne dit jamais « reçu » sans réponse du serveur. EP-2 et EP-11 : contraste, 320 px, texte à 200 %, clair et sombre, cibles d'au moins 48 px.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur. Rien n'est propre à un pays ou à une école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M11 | application lente ou qui plante | appliquée | animation courte, sur le fil de l'interface, sans dépendance ; la feuille dans la feuille est prouvée avant d'être codée |
| M14 | contraste, formulaire inaccessible | appliquée | rôles et noms lus gardés ; erreurs toujours reliées à leur champ |
| M6 | données envoyées en cachette | appliquée | aucun envoi nouveau ; le CV local ne part pas |
| R10 | poids affiché, reprise après coupure | sans changement | le plan ne télécharge rien ; la progression des envois reste |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet : retouches d'écrans existants. Les voies sans appareil ne changent pas | — |
| **B. Connexion lente ou coupée** | la coche attend la réponse ; coupure ou réponse perdue : message actuel, sans coche | test « réponse perdue : pas de coche » |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet : écrans personnels | — |

## 8. Tests

- `Bascule` : centrée, nom, état et aide lus ; garde contre un `Switch` direct ailleurs.
- `ListeChoix` : ouvre, choisit, ferme ; longue liste qui défile ; erreur reliée ; valeur lue.
- Compte : un étudiant voit Carrière, un prof non ; langue et apparence changent depuis leur ligne.
- `EnvoiReussi` : une vibration, une annonce, état final sous mouvement réduit.
- Pour la copie, le rendu et le support : coche après la réponse ; aucune après un refus, un arrêt ou une réponse perdue.
- `ProgressionEnvoi` : le pourcentage lu reste le vrai ; la barre ne dépasse pas ce qui est parti et n'est pleine qu'après la réponse ; « vérification en cours » quand tout est parti ; rien ne file après un refus ou un arrêt.
- Stage : la marge du bouton.
- Calendrier : glisser change de mois ; un petit mouvement ou un mouvement vertical ne change rien ; arrêt au mois minimum et maximum ; sens inversé de droite à gauche.
- À adapter : `cibles-roles`, `carriere`, `ancien`, `convention`, `bibliotheque-liste`, `bibliotheque-liens`, `offres-postuler-ecrans`, `formulaires-enseignant`, `quiz-enseignant-ecrans`, `projets-depot`, `justificatifsDeposerEcran`, `classe-enseignant-actions`, `mise-en-page`, `reprise-visuelle`, `textes-ecrans`.

**À revoir par le chef sur son iPhone** : la marge du stage ; les filtres des offres et de la bibliothèque ; « Paraître dans l'annuaire » ; l'interrupteur « Afficher mon nom complet » ; Compte en prof et en étudiant ; le dépôt d'une copie, d'un rendu et d'un support.

## 9. Étapes de livraison

1. Ce plan, visé. L'essai du calendrier sur iPhone (§ 4.2) : fait.
2. Retouches simples (§ 4.1) : une PR, branche `fix/mob-retours-essai-28-dec`.
3. Listes déroulantes et glissement des mois (§ 4.2), sauf le thème d'un devoir : une PR, **codée après l'étape 4**.
4. Confirmation des envois (§ 4.3) : une PR, branche `feat/mob-confirmation-envois`, à partir de l'étape 2. D'abord la copie d'un devoir et le rendu d'un projet.
5. Après #724 : l'heure limite d'un devoir (§ 4.4), branche `feat/mob-heure-limite`. Après #724 et #714 : la confirmation d'envoi du devoir du prof et les stages encadrés.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| la seconde feuille ne s'ouvre pas, ou bloque l'écran | essai réussi sur iPhone le 28 déc. ; repli écrit au § 4.2 |
| phrase lue deux fois | une seule annonce, dans le composant ; test |
| un choix devient moins visible dans une liste | la valeur choisie reste écrite dans le champ |
| conflits avec les PR ouvertes | étape 5 à part |

Chaque étape est une PR sans donnée ni migration : l'annuler suffit à revenir en arrière.

## 11. Hors périmètre

Collecte de données d'usage ; application web ; fiche du prof depuis le Flux (COU-16) ; nouvelle dépendance ; son ; animation plein écran.
