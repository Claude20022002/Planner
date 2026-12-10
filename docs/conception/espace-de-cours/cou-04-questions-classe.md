# COU-04 · Questions partagées de la classe — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · chantier ouvert par le chef le 5 décembre 2026, d'après `origin/doc/etude-planificateurs` (`4fdb5262`) |
| Branche | `feat/cou-04-questions-classe` |
| Rédigé par | Codex, le 5 décembre 2026 |
| **Validé** | **Par le chef le 5 déc. 2026** (réponse « Viser tel quel », par l’outil de questions) · Q1 à Q12 retenues telles que proposées · migration **0104** réservée, renumérotée **0109** le 7 déc. |
| Références lues | Base `origin/main` à `0d06663a` · COU-12 #380 à `36c70d3b` · plan COU-05 visé à `5b6261dc` · règles RI et étude 18 à `4fdb5262` |

## 1. Objet et critère de « terminé »

Le module classe « Questions partagées de la classe » à l'étape 3, taille M, sous l'ancien identifiant EC-7. L'archive emploie EC-7 pour des questions de quiz entre enseignants. Le lot proposé porte sur les questions pédagogiques des étudiants à leur classe de cours. Le chef tranche cette divergence en Q1.

**Critère proposé.** Pour une classe du supérieur autorisée, un étudiant pose une question, un enseignant affecté répond, et les membres de cette classe retrouvent la réponse sur le site, y compris sur téléphone. Le signalement reste privé et un modérateur habilité peut retirer un contenu de la vue de la classe. Un pair d'un groupe frère, une personne d'une autre école et un responsable hors de son périmètre obtiennent la même réponse qu'en l'absence de ressource. Un parcours avec deux classes et un essai à la coupure prouvent le résultat.

## 2. Ce qui existe

| Sujet | Lecture et conséquence |
|---|---|
| Classe de cours | L'API identifie une classe par `idCours` et `idGroupe`. Les supports et les sections se chargent dans leur espace, avec filtrage des dates pour les étudiants. [espaceCoursRoutes.js, l. 12 et 29–36](../../../backend/routes/espaceCoursRoutes.js#L12), [sections.js, l. 41–56](../../../backend/services/cours/sections.js#L41). |
| Droits actuels des supports | `peutGererClasse` autorise l'administration et appelle `peutViserClasse` pour les enseignants. Ce dernier admet les classes affectées, leurs sous-groupes et le responsable de filière. Un étudiant peut lire pour son groupe et ses ancêtres par `Appartenir`. Le garde direct ne vérifie ni l'année du groupe ni l'existence du couple pédagogique pour un étudiant, alors que l'entrée « Mes cours » passe par le filtre d'année et dépend de sections publiées. Réutiliser la résolution du périmètre et vérifier ces deux conditions explicitement pour COU-04. [droits.js, l. 20–51](../../../backend/services/cours/droits.js#L20), [mesClasses.js, l. 152–168](../../../backend/services/planning/mesClasses.js#L152), [annees.js, l. 44–66](../../../backend/services/annees/annees.js#L44), [supports.js, l. 141–151](../../../backend/services/cours/supports.js#L141). |
| Annonces COU-12, PR #380 | Sur `origin/feat/cou-12-annonces-enseignants` à `36c70d3b`, `backend/services/annonces/annonces.js` l. 28–34, 49–80 et 213–235 distinguent l'administration, le responsable (sa filière, ses niveaux ou groupes) et l'enseignant (ses groupes enseignés). Les destinataires sont figés à l'envoi. L. 304–313 et 344–379, accusé et rappel. `backend/services/annonces/interrupteur.js` l. 2–18 et `backend/services/annonces/plafondEmail.js` l. 7–13 documentent la bascule serveur et le plafond de courriels. La [fiche #380 à ce commit](https://github.com/Claude20022002/Planner/blob/36c70d3bd41e97f0158235596bc9e7b98fc95ce8/docs/sessions/2026-12-05-feat-cou-12-annonces-enseignants.md) laisse l'activation au chef. Pour les questions, les droits restent recalculés à chaque consultation et l'interface s'appuie sur le périmètre du cours. |
| Notifications | Les notifications actuelles portent un destinataire, un texte et un lien. L'administration peut consulter celles d'un compte et le modèle déclenche aussi du push. Le signal de COU-04 reste dans l'espace de la classe et se calcule depuis ses états. [Notification.js, l. 4–44](../../../backend/models/Notification.js#L4), [notificationRoutes.js, l. 18–27](../../../backend/routes/notificationRoutes.js#L18), [definitions.js, l. 622 et suiv.](../../../backend/models/definitions.js#L622), [push.js, l. 5–10](../../../backend/services/push.js#L5). |
| Modération et activation | COU a des sondages avec activation par école et droits propres. La Bibliothèque met des dépôts étudiants en attente et les signalements de présence servent à la vérification d'appel. Aucun mécanisme de modération de questions n'a été trouvé dans les routes et services COU. [sondageRoutes.js, l. 9–29](../../../backend/routes/sondageRoutes.js#L9), [sondages.js, l. 30–45](../../../backend/services/cours/sondages.js#L30), [documents.js, l. 19–32](../../../backend/services/bibliotheque/documents.js#L19), [presenceRoutes.js, l. 106–110](../../../backend/routes/presenceRoutes.js#L106). |
| Web et mobile | Le web ouvre le même `EspaceClasse` via « Mes classes » ou « Mes cours ». Les onglets de gestion sont réservés au profil `gere`. L'étudiant sur Expo ouvre le cours depuis la Bibliothèque et y voit les sondages et supports. Le lot proposé réutilise le web responsive et ajoute un accès à cet écran depuis le cours mobile. FR et EN sont branchés dans les deux clients. RI-28 impose aussi AR pour les surfaces nouvelles. [App.jsx, l. 310–326](../../../frontend/src/App.jsx#L310), [EspaceClasse.jsx, l. 50–70 et 124–141](../../../frontend/src/pages/EspaceClasse.jsx#L50), [MesCours.jsx, l. 21–31 et 45–55](../../../frontend/src/pages/MesCours.jsx#L45), [bibliotheque.jsx, l. 135–145](../../../mobile/src/app/%28onglets%29/bibliotheque.jsx#L135), [cours/[classe].jsx, l. 23–47 et 72–80](../../../mobile/src/app/cours/%5Bclasse%5D.jsx#L23), [i18n web, l. 64 et suiv.](../../../frontend/src/i18n/index.js#L64), [i18n mobile, l. 832–854](../../../mobile/src/i18n.js#L832). |

## 3. Questions et réponses

Toutes les réponses ci-dessous sont des propositions soumises au chef.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Que recouvre COU-04, compte tenu de l'écart avec l'ancien EC-7 ? | Retenir le libellé actuel du module, échange pédagogique d'une classe de cours. Laisser au module QUI tout partage de questions de quiz entre enseignants et demander au coordinateur de faire préciser le renvoi historique dans le suivi. | Retenue (chef, 5 déc.) | Plan |
| 2 | Qui pose et qui répond ? | Un étudiant actif du groupe autorisé pose une question. Un enseignant effectivement affecté au cours et au périmètre du groupe publie une réponse pédagogique par question. Le binôme d'enseignants se coordonne dans le même fil. Le premier envoi validé l'emporte et le second garde sa saisie. L'enseignant peut aussi poster une question recueillie en classe, en son nom. | Retenue (chef, 5 déc.) | Droits |
| 3 | Quel public pour un groupe parent, un sous-groupe ou un responsable ? | Une question de promotion est visible à ses descendants. Celle d'un TD reste dans ce TD et ses descendants, avec les enseignants affectés qui couvrent ce TD. Chaque question a une seule portée. Le responsable de la filière voit et modère les fils signalés de sa filière, et participe comme enseignant s'il est affecté. L'administration instruit les demandes de droits par procédure d'école et ne dispose d'aucune lecture ordinaire dans COU-04. | Retenue (chef, 5 déc.) | Droits |
| 4 | Quelle identité montrer ? | Les membres habilités voient « Étudiant » pour une question étudiante et le nom professionnel pour une publication d'enseignant. L'étudiant voit « Votre question » sur la sienne. Le responsable habilité peut voir l'identité de l'auteur du contenu signalé en instruisant le cas. L'identité du signalant reste hors des vues du fil et de modération. Informer avant envoi de cette pseudonymisation et du risque d'identification par le texte. | Retenue (chef, 5 déc.) | Vie privée |
| 5 | Comment signaler, traiter et retirer ? | Un membre habilité signale la question ou sa réponse par motif prédéfini (contenu personnel, comportement, autre). Le responsable habilité peut écarter un signalement ou masquer le contenu visé, puis le rétablir. Le masquage du fil coupe aussi l'accès à sa réponse. L'étudiant retire sa propre question, et l'enseignant sa réponse. Informer que le retrait est définitif et qu'en retirant la question, la réponse disparaît aussi. Avant l'ouverture, l'école désigne un responsable de filière et fournit un contact de recours. | Retenue (chef, 5 déc.) | Produit et sécurité |
| 6 | Quel signal donner à la classe ? | Dans COU, afficher « Votre question a reçu une réponse » à son auteur, « À répondre » aux enseignants et le nombre de signalements ouverts au responsable de la filière concernée. Ces repères se lisent à la prochaine ouverture et reflètent l'état actuel. Aucun rappel, compteur de lecture, push, courriel, SMS ni envoi à la classe entière. | Retenue (chef, 5 déc.) | Notifications |
| 7 | Quand effacer les contenus, y compris les signalements ? | Proposer une conservation des fils jusqu'à 90 jours après la fin de l'année du groupe, avec fermeture de leur consultation ordinaire à la fin de l'année, et des signalements clos 30 jours à compter de la résolution, dans la limite de vie du fil. Fil ou réponse retirés et demandes recevables sont effacés physiquement selon le § 6. Toute conservation exceptionnelle au titre d'un incident est décidée par l'école dans sa procédure hors COU-04. | Retenue (chef, 5 déc.) | Conservation |
| 8 | Quelles conditions au regard de la loi 09-08 ? | École et conseil confirment finalité, base, accès réservés, rôles contractuels, information et formalités CNDP avant activation. L'école reçoit et instruit les demandes d'accès, de rectification, d'opposition et d'effacement selon leur champ. Toute activation ailleurs suit une validation locale. | Retenue (chef, 5 déc.) | Activation |
| 9 | Quand inclure des mineurs ? | Premier lot dans le supérieur, sur des classes que l'école a explicitement déclarées éligibles après vérification interne. École et classe éteintes par défaut. Classe mixte ou situation incertaine éteinte, y compris dans le supérieur. Visa distinct du chef et avis sur information adaptée à l'âge et représentants avant tout élargissement. Aucune date de naissance ni copie de justificatif dans COU-04. | Retenue (chef, 5 déc.) | Activation |
| 10 | Qu'est-ce qui reste hors de toute IA ? | Exclure questions, réponses, brouillons, signalements, identités, destinataires, groupes, événements et métadonnées du lot. Aucune modération automatique, résumé, indexation ou entraînement IA, quel que soit le fournisseur ou le réglage de l'école. | Retenue (chef, 5 déc.) | Vie privée |
| 11 | Quel parcours sur téléphone et sans appareil ? | Même site responsive pour poser, répondre et signaler, accessible depuis l'application sans nouveau moteur natif. L'enseignant reprend les questions orales ou papier en son nom, reformule sans donnée perso et restitue la réponse en cours. Pas de cache persistant des échanges, et la saisie ouverte est gardée pour réessayer au retour du réseau. | Retenue (chef, 5 déc.) | Livraison |
| 12 | Quelles bornes, quels formats et quels filtres ? | Texte brut seulement, 120 caractères pour le titre, 2 000 pour le corps et la réponse, 20 fils par page, ordre stable du plus récent avec curseur, filtres « Sans réponse » et « Avec réponse ». Proposer un plafond de 5 publications de question par compte toutes les 10 minutes, isolé par école. Pas de pièce jointe, de lien actif, de mention ni de recherche plein texte. | Retenue (chef, 5 déc.) | API et écrans |

## 4. Solution

### 4.1 Accès et publication

L'espace ajoute « Questions » là où l'utilisateur voit un couple cours–groupe autorisé. « Mes cours » doit proposer le couple même quand il n'a aucun support, à partir des cours et groupes réellement enseignés de l'année courante dans le référentiel, avec le même périmètre que l'API. Si la classe est fermée, les entrées actuelles des supports suivent leur règle habituelle. Les fils d'une promotion et d'un TD se consultent dans leurs espaces respectifs. Aucun résultat ne se déplace vers un groupe frère ou l'espace parent.

L'écriture est une action explicite. Le serveur récupère le rôle et l'auteur de la session. Pour une réponse, il vérifie l'affectation avant d'insérer la ligne unique. Pour une modération, il charge uniquement les fils signalés de la filière. Le même garde s'applique à la liste, au détail, à la publication, au retrait, au signalement, à la modération et à tout accès direct. L'identifiant du fil est recherché dans son couple cours–groupe et son école. Une opération que le rôle ne permet pas dans un espace qu'il peut déjà lire reçoit un refus explicable. Les objets hors périmètre, fermés ou masqués ont la même réponse neutre qu'un objet absent.

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant A as API de l'école
    participant B as Base de l'école
    participant P as Enseignant affecté
    E->>A: Publier dans le couple cours et groupe
    A->>B: Vérifier année, classe, activation et appartenance
    A->>B: Enregistrer la question
    P->>A: Ouvrir les questions et publier une réponse
    A->>B: Vérifier l'affectation et insérer la réponse unique
    E->>A: Relire le fil
    A-->>E: Votre question a reçu une réponse
```

### 4.2 Écrans proposés

Les éléments nouveaux reprennent les jetons de [la charte](../../../shared/charte/README.md), les contrôles de formulaire et le vocabulaire du profil. Un étudiant qui consulte la réponse entre deux cours doit retrouver l'action et le résultat d'un coup d'œil sur son téléphone. Une seule colonne en faible largeur, liste simple, états écrits et commandes visibles au toucher et au clavier.

| Écran ou panneau | Esquisse et action principale |
|---|---|
| **A · Liste dans le cours (web)** | « Cours › Groupe › Questions » → « Poser une question » → filtres et liste paginée. Chaque ligne ouvre un fil avec « Sans réponse », « Avec réponse » ou « Votre question a reçu une réponse ». Pour un enseignant, « Poser une question » permet aussi de reprendre une question de la séance. Le responsable voit l'entrée « Signalements » depuis « Mes classes », même sans affectation dans le groupe signalé. L'entrée n'ouvre que sa file de modération. |
| **B · Nouvelle question (web)** | Formulaire dans le même espace avec le groupe visible, « Titre », « Question », une mention courte sur la visibilité et « Relire la question ». La relecture montre le groupe et la publication à ses membres. Elle propose « Publier la question » et « Revenir au brouillon ». |
| **C · Fil et réponse (web)** | Question → réponse si disponible ou « En attente d'une réponse ». L'enseignant affecté dispose de « Relire la réponse », puis « Publier la réponse » après relecture. Les commandes secondaires « Signaler » et « Retirer ma question / réponse » sont placées près du contenu visé. Le retrait demande une confirmation nommant ce qui disparaît. Le retour restaure le filtre et le focus de la liste. |
| **D · Signalement (web)** | Panneau dans le fil, avec la cible nommée, un choix de motif et « Envoyer le signalement ». La relecture avant transmission nomme la cible et indique qui traite le signalement. « Signalement transmis » est annoncé à la personne qui l'a envoyé. |
| **E · Modération (web)** | Dans le périmètre de la filière, liste « À traiter / Traités », puis détail du contenu signalé avec motif et action principale « Masquer le contenu » lorsque le contenu est visible. « Écarter le signalement » est secondaire. Les deux actions réversibles proposent « Annuler ». Le détail traité affiche le statut et, si pertinent, « Rétablir le contenu ». Aucun nom de signalant. |
| **F · Accès depuis le cours dans l'application** | Ligne « Questions » dans le cours, comme lien visible vers le même écran web sur l'origine de l'école. Utiliser l'ouverture authentifiée du site si elle accepte une destination sûre du même hôte. À défaut, ouverture du site et connexion normale dans le navigateur. Les parcours de modération restent sur le site. |

### 4.3 Grille du § 9 des règles d'interface

[RI, § 9](https://github.com/Claude20022002/Planner/blob/4fdb5262bbc743ed768a519a1f35719a921af6d5/docs/plan/regles-interface.md#9-grille-de-relecture-dun-écran) et [étude 18](https://github.com/Claude20022002/Planner/blob/4fdb5262bbc743ed768a519a1f35719a921af6d5/docs/etude-marche/18-regles-interface.md). « Oui » désigne une exigence prévue au plan. Les preuves d'exécution attendues au § 8 déterminent le verdict de la PR de réalisation.

| Contrôle de la grille | A · Liste | B · Nouvelle | C · Fil | D · Signalement | E · Modération | F · Accès app |
|---|---|---|---|---|---|---|
| 1. Une action principale, comprise sans aide | Oui, poser. | Oui, relire puis publier. | Oui, consulter ou répondre selon le droit. | Oui, envoyer. | Oui, masquer ou rétablir selon l'état. | Oui, entrée « Questions » explicite. |
| 2. Clavier et focus visible | Oui, onglets aux flèches, liste de liens ordinaire. | Oui, champs puis actions, focus sur la relecture. | Oui, retour au lien d'origine. | Oui, Échap et restitution du focus. | Oui, filtres et liste, puis détail. | Oui, focus externe et lecteur d'écran natifs. |
| 3. axe-core sans violation | Non, parce que le parcours liste reste à jouer. | Non, parce que le parcours formulaire reste à jouer. | Non, parce que le parcours fil reste à jouer. | Non, parce que le parcours panneau reste à jouer. | Non, parce que le parcours modération reste à jouer. | Non, parce qu'axe-core couvre la destination web, et l'entrée native se teste avec TalkBack et clavier. |
| 4. Noms accessibles, état lisible sans couleur | Oui, liens nommés et états écrits. | Oui, champs et actions nommés. | Oui, états et actions au texte. | Oui, motif et cible explicites. | Oui, états visibles en texte. | Oui, libellé visible et annoncé. |
| 5. Cibles de 24 px, 44 px au tactile et pour l'action principale | Oui, commandes et liens mesurés. | Oui, champs et boutons mesurés. | Oui, y compris actions secondaires. | Oui, motifs et boutons mesurés. | Oui, y compris les filtres. | Oui, ligne tactile de 44 unités au moins selon la charte native. |
| 6. Alternative au glisser | Non, parce qu'il n'y a aucun glisser. | Non, parce qu'il n'y a aucun glisser. | Non, parce qu'il n'y a aucun glisser. | Non, parce qu'il n'y a aucun glisser. | Non, parce qu'il n'y a aucun glisser. | Non, parce que l'entrée se touche. |
| 7. Annuler et confirmation réservée à l'irréversible | Non, parce que consulter et filtrer n'écrivent rien. | Oui, confirmation nommée à la publication, retour au brouillon. | Oui, confirmation nommée à la publication ou au retrait définitif. | Oui, retour possible avant l'envoi irréversible. | Oui, « Annuler » remet l'état précédent si aucun changement plus récent. | Non, parce que l'entrée navigue simplement. |
| 8. Chargement, échec, vide, filtre sans résultat | Oui, avec « Réessayer », invitation à poser et « Effacer le filtre ». | Non, parce qu'il n'y a pas de liste ni de filtre. Saisie ouverte, envoi et échec sont distincts. | Non, parce qu'il n'y a pas de filtre. Chargement, échec et absence de réponse sont distincts. | Non, parce que les motifs sont fixes et sans filtre. Prêt, envoi et échec sont distincts. | Oui, « Aucun signalement » se distingue de l'absence de résultat du filtre. | Non, parce qu'il n'y a pas de liste filtrée dans cette entrée. Disponibilité en cours, accès fermé et échec de vérification sont distincts autour du cours. |
| 9. Erreur utile et saisie préservée | Oui, nouvelle tentative et filtre conservé. | Oui, erreur près du champ, brouillon gardé. | Oui, réponse gardée après concurrence, refus ou coupure. | Oui, motif gardé, recours indiqué en cas de refus. | Oui, sélection gardée, actualisation proposée si le cas a changé. | Oui, retour au cours ou « Réessayer ». Aucune saisie dans cette entrée. |
| 10. Mots de l'école, FR/EN/AR | Oui, libellés selon le profil. | Oui, portée et verbes traduits. | Oui, états et textes de refus traduits. | Oui, motifs et effets traduits. | Oui, actions et états traduits. | Oui, libellé et erreur traduits. |
| 11. Retour pendant l'attente | Oui, RI-35 sur liste et filtre. | Oui, envoi et état incertain explicités. | Oui, RI-35 sur lecture et réponse. | Oui, RI-35 sur transmission. | Oui, RI-35 sur liste et décision. | Oui, retour pendant la vérification et l'ouverture du site. |
| 12. 700 px, zoom 200 %, sans survol | Oui, liste en colonne. | Oui, champs en colonne. | Oui, contenu et réponse se replient. | Oui, panneau dans le flux étroit. | Oui, détail en colonne. | Oui, sur téléphone avec police agrandie et ouverture au toucher. |
| 13. Propriétés logiques et RTL | Oui, la liste se relit en arabe. | Oui, titre et question avec direction automatique. | Oui, texte mixte isolé, flèche adaptée. | Oui, l'ordre des choix suit le sens. | Oui, liste et détail avec direction logique. | Oui, sens de la navigation et disposition native vérifiés. |
| 14. Mesures écrites dans la PR | Non, parce que temps et poids de la liste restent à mesurer. | Non, parce que l'ouverture et l'envoi restent à mesurer. | Non, parce que lecture et réponse restent à mesurer. | Non, parce que l'envoi reste à mesurer. | Non, parce que liste et décision restent à mesurer. | Non, parce que le coût de l'ouverture site depuis l'app reste à mesurer. |

**Règles [B] par écran.** A et E tiennent RI-05, RI-07 pour les actions applicables en E, RI-17, RI-18, RI-24, RI-27, RI-28, RI-31 et RI-32 pour les filtres ou sélections à conserver, et RI-41. B, C et D tiennent RI-05, RI-07, RI-17, RI-18, RI-24, RI-27 sur les états applicables, RI-28, RI-31, RI-32 et RI-41. F tient RI-05, RI-17, RI-18, RI-24, RI-27 sur l'entrée, RI-28 et RI-41. RI-07, RI-31 et RI-32 s'y appliquent pour les commandes, erreurs et saisies qui existent, avec les limites des lignes 7 à 9. Les contrôles [B] RI-03, RI-14 à RI-16, RI-19, RI-20, RI-34 et RI-38 sont inclus partout où ils s'appliquent. RI-50 à RI-59 portent sur le Studio EDT-09. Pour RI-35, une lecture peut être interrompue au-delà de 10 s. Une écriture interrompue côté client est ensuite vérifiée par sa référence de demande avant toute nouvelle tentative.

## 5. Fichiers créés ou modifiés

Cibles de réalisation à confirmer après le visa. Le lot arabe utilise le socle UIX s'il est prêt. Si une prise en charge locale FR/EN/AR dans ces surfaces suffit, elle reste bornée à COU-04. Une dépendance UIX hors périmètre se règle avant l'ouverture.

| Fichier ou point d'intégration | Action | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0109-questions-classe.js`, modèles de question, réponse et signalement | Créer | Schéma et associations COU, configuration d'activation | Fichiers sous 300 lignes |
| Registre de modèles, configuration d'école et montage des routes | Modifier | Brancher les nouveaux modèles, droits et routes | Modifications localisées |
| `backend/routes/questionsClasseRoutes.js`, `backend/services/cours/questions/` | Créer | Garde, lecture, écriture, modération et purge | Services courts, routes minces |
| `backend/services/cours/supports.js`, point d'entrée de purge existant | Modifier | Découverte des classes éligibles et purge en contexte de l'école | Changements ciblés |
| `frontend/src/pages/EspaceClasse.jsx`, `frontend/src/components/espaceCours/questions/`, service, catalogues | Modifier / créer | Liste, fil, actions, états et libellés | Composants courts |
| `mobile/src/app/cours/[classe].jsx`, client et catalogues mobiles | Modifier | Lien de l'espace et retours d'état | Changements ciblés |
| Tests COU et parcours web/mobile, fichier du module | Créer / modifier | Recette et critère de « terminé » après réalisation | Par règle |

## 6. Données et migration

**0109** (réservée 0104 le 5 déc. après le visa du chef ; renumérotée le 7 déc. par le coordinateur, sur demande du chef : 0104 à 0106 sont prises sur `main` par STA, 0107 est proposée par FOR-01, 0108 est ADM-01). Migration additive par base d'école. COU possède les nouvelles tables. La configuration suit le modèle de `sondages_actifs` pour l'école et une éligibilité explicite sur le groupe. L'éligibilité d'un parent doit couvrir tous les descendants qui recevront ses fils. Un périmètre dont l'école ne peut garantir l'éligibilité reste fermé. Avant un changement d'effectif qui rend le public incertain, l'école ferme l'accès et revérifie l'éligibilité de la classe et de sa portée. Voir [0059-sondages.js, l. 4–15](../../../backend/migrations/0059-sondages.js#L4).

| Donnée proposée | Champs, contraintes et durée |
|---|---|
| `QuestionsClasse` | Cours, groupe, auteur, titre et texte brut, date serveur UTC, date limite calculée à partir de l'année du groupe, visibilité, référence de demande. Index liste sur cours, groupe, visibilité et ordre stable, index de purge. Référence idempotente liée à l'auteur et au couple cours–groupe. |
| `ReponsesQuestionClasse` | FK de question unique, auteur, texte, date serveur UTC, visibilité, référence de demande. La réponse appartient au fil et suit sa durée de vie. |
| `SignalementsQuestionClasse` | FK de question, cible question ou réponse, signalant, motif fermé, état, date, décision et responsable qui l'a prise. Un signalement par personne et cible active dans un fil. Index des ouverts et expirés. La suppression de la réponse efface aussi les signalements qui la ciblent, dans la même transaction. |
| Activation | Valeurs initiales fermées pour les écoles et les groupes existants. Pas de reprise de données. Le réglage ne collecte ni âge ni justificatif. |

Les écritures qui partagent le même fil, y compris le masquage, le signalement et le retrait, vérifient sous transaction que la cible est encore valide. La répétition d'une demande dont le résultat existe retrouve ce résultat par sa référence. Après un envoi incertain, le client consulte d'abord l'état de la demande et, en l'absence de résultat accessible, attend une nouvelle action explicite. Aucun renvoi automatique ne peut recréer un contenu retiré. Après une coupure, l'écran revalide l'accès et retrouve le résultat de l'envoi s'il a abouti. Une annulation de modération vérifie l'état attendu avant d'écrire.

À la clôture de l'année du groupe, les échanges ne sont plus accessibles par le parcours ordinaire. La file de modération reste limitée aux cas signalés non purgés, pour le responsable en fonction. La purge par école retire les lignes arrivées à échéance. Effacer un fil supprime réponse et signalements en cascade. Effacer un compte ou honorer une demande suit le périmètre approuvé par l'école et traite ses questions, ses réponses et ses signalements. Le retrait d'un fil supprime également les contributions qui en dépendent, selon Q5 et Q7. Pour une sauvegarde restaurée, la procédure de l'école rejoue les effacements recevables et les purges avant exposition de la base. La durée de rotation des sauvegardes relève de l'école et d'EXP.

## 7. Sécurité, isolation et exigences produit

- **I-1, I-4, I-7, I-10, I-11, I-12, I-13, I-14 et I-16.** Requêtes, transactions et purge exécutées dans le contexte authentifié de l'école. Limitation des écritures par école et compte. Hôte et session de l'école à l'ouverture depuis le mobile, liens internes avec droit recalculé, aucun contenu ni corps de requête COU-04 dans les journaux. Aucune persistance locale des échanges côté navigateur ou application, aucune mise en cache réutilisable. Réglages distincts par école et traitement par base, y compris en restauration. I-2, I-8 et I-15 restent sans envoi pour cette fonction. Voir [l'audit d'isolation](../plateforme/18-audit-isolation.md) et [PLA-02](../../plan/modules/PLA-plateforme.md).
- **Réduction des abus.** Texte brut échappé à l'affichage, bornes serveur, session et protection des écritures du site existantes, motif fermé et identité du signalant absente des réponses usuelles. Un contenu masqué ne paraît ni dans les listes, ni dans un compteur étudiant, ni en accès direct. L'identité de l'auteur signalé est visible seulement au responsable qui instruit le cas. Le journal technique se limite à des données strictement nécessaires, avec accès et durée propres.
- **Vie privée.** Les art. 3 à 5 de la loi 09-08 encadrent la finalité, la minimisation, la conservation, la base du traitement et l'information. Les art. 7 à 9 couvrent l'accès, la rectification et l'opposition, avec effacement dans les conditions de l'art. 8. L'école et son conseil déterminent les formalités de l'art. 12 et le traitement des demandes. Avant envoi, l'écran explique le public du message, l'usage de l'identité, la conservation et le contact de l'école. Les modalités pour mineurs et l'ouverture éventuelle du scolaire demandent une décision distincte. [Loi 09-08 publiée par la CNDP](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf), [formalités CNDP](https://www.cndp.ma/formalites/).
- **IA et tiers.** Le module IAG exclut l'envoi de données d'élèves. COU-04 maintient tous ses contenus et métadonnées hors des fournisseurs d'IA, de l'analytique tierce et des services de notification externes. [IAG](../../plan/modules/IAG-ia.md).
- **Exigences produit.** EP-3, EP-4, EP-6, EP-7, EP-10, EP-11, EP-16, EP-18 et EP-19. Mesurer le temps enseignant avant et après le parcours, la lisibilité clavier et tactile, FR/EN/AR, les temps et octets transférés en connexion lente et normale. Publier le poids selon EP-19 et les temps selon RI-37. [Exigences du plan](../../plan/README.md#6-exigences-produit-ep).

## 7 bis. Ce que disent les études

La recherche d'EC-7 dans `docs/etude-marche/` et `docs/plan/` retrouve le libellé actuel du module, mais aucun détail sur la conversation de classe dans l'étude de synthèse. L'archive de parité rattache explicitement EC-7 à la banque de questions entre enseignants. Le supérieur est la première cible. Libellés, années, groupes, configuration et information restent adaptables aux autres profils.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| EC-7, EC-6 et EC-10 | [Ancienne parité Classroom/Moodle, § 14.2–14.4](../../archives/plans/planner-multi-etablissements/14-parite-moodle-classroom.md) | EC-7 historique écarté du lot, sous réserve du chef | Partage de questions de quiz dans QUI. EC-6 correspond à COU-03, lié à un support. Les choix de messagerie EC-10 / COU-08 restent soumis à Q-17. Voir aussi [le module actuel](../../plan/modules/COU-espace-de-cours.md). |
| G2, G3, M7, T2, T5 | [Parité du 4 décembre, « Communication »](https://github.com/Claude20022002/Planner/blob/78dda754f6e5ec87c76a89d97bb0aa5bcb6ad3a6/docs/etude-marche/parite-classroom-moodle.md#communication) | Appliqués en partie | Reprendre le fil contextualisé de Classroom, les contributions par cours de Moodle et les réponses dans un canal de Teams. Les abonnements aux forums, le chat, les messages privés et la diffusion large dépassent le lot. |
| N1, R9/N2, R10/N3, R16 | [Étude 14, § 2 et 5](../../etude-marche/14-reprendre-et-depasser.md) | N1 appliqué. N2, N3 et R16 hors périmètre | Mesurer les transferts. N2 porte sur l'appel hors ligne et inspire le cas de coupure d'EP-18. Aucun document à télécharger pour COU-04 (N3). L'interrupteur IA par école (R16) ne donne aucun accès au contenu du lot. |
| A, B1, B2, C1, C2 | [Étude EP-18, § 2](../qualite/etude-ep18-faible-equipement.md) | Appliqués au § 7 ter | Reprise de questions orales ou sur papier. Mesure en réseau lent et essai après coupure. |
| § 2 à 8 | [Étude 18](https://github.com/Claude20022002/Planner/blob/4fdb5262bbc743ed768a519a1f35719a921af6d5/docs/etude-marche/18-regles-interface.md) | Appliqués au § 4 | Visibilité des états, action nommée, erreur corrigible, clavier, RTL et mesure. |

## 7 ter. EP-18 · Tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Sans téléphone ni ordinateur personnel** | Question orale ou papier, reformulée par l'enseignant en son nom. La réponse est rendue au cours à tous les intéressés. | Jouer une séance avec un élève sans appareil et vérifier le texte publié et la restitution. |
| **B1. Connexion lente** | Texte paginé seul avec poids mesuré. Les actions longues signalent leur état selon RI-35. | Slow 3G à 400 kbit/s et 400 ms, chiffres dans la PR. |
| **B2. Réseau coupé** | La page déjà affichée reste lisible tant qu'elle reste ouverte. Pas d'accès à de nouveaux fils ni d'envoi en arrière-plan. La saisie reste dans l'écran ouvert, l'état d'envoi incertain est indiqué. Sur papier pendant une coupure complète, l'enseignant saisit après la séance. | Couper la connexion avant et après la réception serveur, reprendre sans doublon ni fausse confirmation. Jouer la reprise papier. |
| **C1. Ordinateur et projecteur** | L'enseignant recopie et relit le seul texte pédagogique à projeter sur son support de séance, sans utiliser les écrans d'identité, de signalement ou de brouillon. | Contrôler ce qui apparaît sur l'écran partagé. |
| **C2. Salle sans équipement** | Question et réponse reprises oralement ou sur papier. Un texte pédagogique sans identité peut être imprimé par l'enseignant depuis son support de séance, puis repris dans COU à son retour. | Simuler une séance sans matériel et vérifier la reprise dans le bon groupe. |

Les années, heures et libellés suivent la configuration de l'école. Aucun pays ni équipement personnel n'est présupposé.

## 8. Tests

| Règle | Test proposé |
|---|---|
| Q1 · Voisinage des modules | Ouvrir une classe sans support depuis le site et l'app. Vérifier que le fil se crée dans le couple réel, indépendamment de QUI, COU-03, COU-05 et COU-12. |
| Q2 · Auteurs et concurrence | Un étudiant actif pose, un étudiant ne répond pas, un enseignant affecté publie une réponse, un enseignant saisit en son nom. Deux réponses concurrentes donnent une seule réponse et la seconde saisie est conservée. |
| Q3 · Groupes, rôle, année et école | Deux écoles avec les mêmes identifiants. Promotion et descendants, frère exclu, faux couple, ancienne année, retrait d'une affectation ou inscription, responsable hors filière et administration ordinaire. Comparer l'absence d'objet à la réponse pour toute route hors périmètre, y compris par identifiant direct. |
| Q4 · Identité | Contrôler les champs et le rendu pour l'auteur, un pair, l'enseignant et le responsable sur fil signalé. Aucun champ d'identité du signalant dans les réponses, exports ou compteurs de COU-04. |
| Q5 · Signalement, retrait et modération | Déduplication de signalement, masquage d'une réponse puis d'un fil entier, restauration, annulation concurrente, disparition de toutes les vues ordinaires et retrait définitif. Vérifier le refus de modération par mauvais rôle et l'retour au signalant après envoi. |
| Q6 · Signaux internes | Le bon auteur voit l'état de sa réponse, seul le bon responsable voit les signalements ouverts et aucun signal ne subsiste après retrait ou perte de droit. Compter zéro écriture dans `Notifications` et zéro envoi hors application. |
| Q7 · Conservation et restauration | Horloge fictive aux bornes de clôture, d'expiration des fils et des signalements. Rejouer deux fois la purge et une restauration de deux écoles, vérifier cascades, reprise après erreur et effacement d'une demande recevable. |
| Q8 · Information et activation | Avis visible avant publication, canal de demande de droit testé avec l'école et activation par école fermée tant que la procédure d'ouverture n'est pas validée. |
| Q9 · Éligibilité | Classe fermée, éligible, mixte ou incertaine, parent avec descendant inéligible, désactivation entre lecture et publication. Vérifier le refus et l'absence de champ lié à l'âge. |
| Q10 · Zéro IA | Espionner le client IAG et les adaptateurs sortants pendant lecture, publication, modération et purge. Vérifier zéro appel. |
| Q11 · Appareil, réseau et interface | Jouer A/B1/B2/C1/C2. Vérifier les six surfaces et les états applicables, axe-core sur web, TalkBack sur l'entrée native, clavier, tactile, RTL, zoom 200 %, 320 px, contrastes, reprise de saisie et chiffres RI-37. |
| Q12 · Texte et limites | Vérifier les deux bornes de texte, l'échappement, la pagination, les filtres, le plafond d'écriture et son isolation entre écoles. |
| **Parcours de bout en bout** | Étudiant du TD A sur téléphone → lien Questions → publication après coupure → enseignant sur web répond → retour étudiant → signalement → responsable masque et rétablit → étudiant du TD B garde la même réponse que pour un fil absent. |

## 9. Étapes de livraison

1. **Conception.** Le coordinateur relit le bundle. Le chef tranche Q1 à Q12 et vise le plan, puis le coordinateur réserve la migration. Le coordinateur reporte l'état dans `suivi.md`.
2. **Socle et règles (S).** Schéma additif, garde, configuration fermée, opérations, purge et tests d'intégration dans deux écoles.
3. **Écrans et recette (M au plus).** Entrées web et mobile, signalement et modération dans le cours, français/anglais/arabe, grille RI et parcours complet. L'école vérifie les conditions du pilote. Le chef décide de l'activation.

## 10. Risques et retour arrière

L'accès aux données pédagogiques suit la classe réelle et les droits du jour. Le texte peut identifier une personne même avec un auteur masqué. L'information, le signalement, la suppression et la désactivation doivent donc exister dès l'ouverture du pilote. Un écart de RI-28 ou d'éligibilité bloque l'ouverture des surfaces concernées. Les preuves d'EP-18 et EP-19 s'ajoutent à la recette.

Pour revenir en arrière, le chef ferme la fonction pour l'école. Lecture et écriture COU-04 s'arrêtent, et l'abandon d'une ancienne version conserve le schéma additif. La procédure de purge et les demandes d'effacement continuent pendant le retrait. La suppression du schéma relève d'une décision et d'une migration distinctes.

## 11. Hors périmètre

Banque de quiz, forum général, chat, messages privés, commentaires sous un support, pièces jointes, avis aux familles, IA, application native complète, cache persistant ou file de publications hors ligne et accès de mineurs sans visa distinct.
