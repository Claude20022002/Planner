# Règles d'interface de Planner (RI)

| | |
|---|---|
| État | **validé par le chef le 5 décembre 2026** (outil de questions, « valider tel quel »), proposé le même jour par Claude Code (agent de recherche) pour le coordinateur. Les règles **[B]** arrêtent une PR dès maintenant |
| S'applique à | toute PR qui touche une interface : site (`frontend/`), application mobile, site vitrine, jeux, Studio quiz |
| Source | [étude 18](../etude-marche/18-regles-interface.md) ; chaque règle renvoie à son § |
| Avec | la charte (`shared/charte/`), qui fixe couleurs, police, rayons et mouvement ; EP-2 à EP-19 du [README](README.md), § 6 |

**Comment s'en servir.** L'auteur d'une PR coche la grille (§ 9) dans sa description. Le coordinateur la vérifie à la relecture. Une règle marquée **[B]** est bloquante ; les autres se signalent et se corrigent dans la PR ou dans une suivante.

## 1. Structure et perception

- **RI-01** Une seule action principale (bouton plein) par écran, par fenêtre ou par panneau. *Vérifier* : compter les boutons pleins par zone. (§ 1.9, 1.18)
- **RI-02** Ce qui va ensemble est groupé : recherche, filtres et nombre de résultats côte à côte ; un objet et ses actions dans la même région. *Vérifier* : relecture sur capture. (§ 1.13)
- **RI-03** [B] Les couleurs d'état (réussite, avertissement, erreur) ne servent qu'à des états, jamais à des catégories ni à décorer. *Vérifier* : chercher `ds.colors.success|warning|danger` et les jetons d'état dans le diff. (§ 12, Conflits)
- **RI-04** Les conventions connues sont suivies : semaine en jours en colonnes et heures en lignes, aujourd'hui marqué, liens distincts du texte. Une forme nouvelle se justifie dans le plan. *Vérifier* : question de relecture. (§ 1.1, 9.1)
- **RI-05** [B] Toute action a un nom accessible ; une icône seule n'est permise que pour rechercher, fermer, imprimer et les flèches de navigation, avec `aria-label` et une infobulle au focus comme au survol. *Vérifier* : axe-core (`button-name`) ; relecture des `IconButton` ajoutés. (§ 4.3)
- **RI-06** Ce qui peut se faire se voit : un objet déplaçable montre un curseur et une poignée au survol et au focus ; un objet verrouillé montre un cadenas. *Vérifier* : relecture. (§ 1.17)

## 2. Dialogue et contrôle

- **RI-07** [B] Annuler plutôt que confirmer. Une action réversible propose « Annuler » dans son message de fin. Une confirmation est réservée à l'irréversible (publier, supprimer, notifier) : elle nomme l'objet et la conséquence, ses boutons sont des verbes. *Vérifier* : aucun `window.confirm` ajouté ; aucun « Êtes-vous sûr ? » ni bouton « Oui / Non ». (§ 5.6)
- **RI-08** Toujours une sortie : Échap ferme une fenêtre ; le retour du navigateur ramène à l'écran précédent ; un brouillon n'est jamais perdu sans avertissement. *Vérifier* : essai au clavier. (§ 2.1)
- **RI-09** Aucun mode caché : l'état qui change le sens des actions (brouillon ou publié, année choisie, version) est affiché en permanence. *Vérifier* : relecture. (§ 2.3, Raskin)
- **RI-10** Reconnaître plutôt que retenir : on choisit dans une liste qui filtre ; on ne retape jamais un identifiant ni une donnée déjà saisie. *Vérifier* : relecture des formulaires. (§ 1.15, 3.10)
- **RI-11** Raccourcis et palette de commandes pour les habitués, jamais seuls : chaque raccourci a une commande visible ; un raccourci d'une seule touche n'agit que sous le focus du composant ; « ? » liste les raccourcis. *Vérifier* : essai ; WCAG 2.1.4. (§ 3.4, 9.12)
- **RI-12** Deux niveaux de divulgation au plus : l'écran, puis « Plus » ou un panneau ; jamais un troisième. *Vérifier* : compter les niveaux. (§ 1.14, 11)
- **RI-13** Une tâche finit par un message net qui dit ce qui a changé (« 12 séances publiées, 4 enseignants prévenus »). *Vérifier* : relecture du dernier écran du parcours. (§ 1.8, 2.2)

## 3. Accessibilité (WCAG 2.2 AA)

- **RI-14** [B] axe-core ne trouve aucune violation dans les parcours qui couvrent l'écran (UIX-03). *Vérifier* : CI. (§ 3)
- **RI-15** [B] Contraste : texte 4,5:1 (grand texte 3:1) ; bords des champs, états et focus 3:1. Une couleur nouvelle passe par la charte. *Vérifier* : `node shared/charte/generer.mjs --verifier` ; axe-core. (§ 3.1, 3.2)
- **RI-16** [B] Focus visible (contour de la charte) et jamais entièrement caché par un en-tête ou une barre collante. *Vérifier* : parcours au clavier sur toute la page ; `scroll-padding` si un en-tête colle. (§ 3.5, 3.6)
- **RI-17** [B] Tout se fait au clavier, dans un ordre logique. Une grille ou une liste composite n'a qu'un arrêt de tabulation et se parcourt aux flèches. *Vérifier* : essai sans souris. (§ 3.4, 3.14)
- **RI-18** [B] Cibles de 24 × 24 px au moins partout ; 44 × 44 px pour les actions principales et pour tout écran tactile. *Vérifier* : outils du navigateur ; règle `target-size` d'axe-core. (§ 3.8, 7.1, 13)
- **RI-19** [B] Tout glisser-déposer a une autre voie : un seul pointeur sans glisser, et le clavier. *Vérifier* : faire la même tâche sans glisser. (§ 3.7, 9.3)
- **RI-20** [B] La couleur ne porte jamais seule une information : une icône, un texte ou un motif l'accompagne. *Vérifier* : capture en niveaux de gris. (§ 3.3)
- **RI-21** Un message d'état (enregistré, déplacé, refusé) est annoncé sans prendre le focus : `role="status"` ; `role="alert"` seulement pour l'urgent. *Vérifier* : lecteur d'écran (NVDA) ou inspection du DOM. (§ 3.11)
- **RI-22** Le mouvement s'arrête sous `prefers-reduced-motion` ; aucune animation hors des durées de la charte. *Vérifier* : émulation dans le navigateur. (§ 3.13)
- **RI-23** Texte agrandi à 200 % et largeur de 320 px sans perte de contenu ni défilement horizontal (sauf une grille de données). *Vérifier* : zoom et vue mobile. (§ 3.12)

## 4. Textes

- **RI-24** [B] Les mots de l'école, jamais ceux du code : pas de code HTTP, de nom de classe, de « contrainte dure », de nom de bibliothèque. Le vocabulaire suit le profil de l'école (UIX-02). *Vérifier* : lire chaque texte ajouté. (§ 4.1, 4.8)
- **RI-25** Un bouton dit ce qu'il fait : un verbe et son objet. Un même mot désigne une même chose dans tous les écrans. *Vérifier* : relecture des clés de `fr.js` ajoutées. (§ 4.2, 2.1)
- **RI-26** L'essentiel en tête, phrases courtes, casse normale (pas de texte en capitales), nombres accordés. *Vérifier* : relecture ; `verifier-ton.mjs` côté serveur. (§ 4.4, 4.5, 4.7)
- **RI-27** [B] Chargement, échec (avec nouvelle tentative), liste vide (avec l'action utile) et filtre sans résultat sont quatre états distincts. *Vérifier* : parcours ou test de rendu de chacun. (§ 4.6)
- **RI-28** [B] Tout texte montré passe par la traduction, en français, anglais et arabe (EP-16). *Vérifier* : CI (UIX-08 quand elle existe) ; aucune chaîne en dur dans le diff.
- **RI-60** [B] Tout texte montré qu'une PR ajoute ou change, en français, anglais et arabe, suit les règles du skill **unslop** (`%USERPROFILE%\.agents\skills\unslop\SKILL.md`, sur le poste, hors du dépôt), avec le ton de Planner ([README](README.md), § 5). Exemples : ni tiret ni flèche à la place d'un mot (« du 3 au 7 déc. », pas « 3 – 7 déc. »), des phrases entières, le mot simple, un seul nom par chose, pas de formule de robot. En français, les guillemets « » restent ; la règle 19 (guillemets droits) vaut pour l'anglais. Le texte déjà en place se corrige quand un écran est repris. *Vérifier* : relire chaque clé ajoutée ou changée contre les règles d'unslop, et citer le numéro de la règle dans un retour de relecture. (Chef, 21 déc. 2026)

## 5. Formulaires et erreurs

- **RI-29** Libellé visible au-dessus du champ ; l'exemple va dans l'aide, jamais seul dans le texte grisé. *Vérifier* : relecture. (§ 5.5)
- **RI-30** Validation à la sortie du champ ; l'erreur s'efface dès la correction ; aucune erreur sur un champ qu'on vient d'ouvrir. *Vérifier* : essai. (§ 5.4)
- **RI-31** [B] Un message d'erreur dit ce qui ne va pas et comment corriger, près du champ ; un long formulaire le résume aussi en tête. Jamais « invalide », « une erreur est survenue », « oups ». *Vérifier* : relecture des messages ajoutés. (§ 5.1, 5.2)
- **RI-32** [B] La saisie est gardée après une erreur ou un refus du serveur. *Vérifier* : provoquer l'erreur dans un parcours. (§ 5.3)
- **RI-33** Les formats courants sont acceptés (« 8h30 », « 08:30 ») et affichés d'une seule façon. *Vérifier* : test unitaire du champ. (§ 1.7)
- **RI-34** [B] Un refus nomme la règle et la ressource en cause, et propose au moins une solution (EP-4, P-90). *Vérifier* : test du refus et de son texte. (§ 5.8)

## 6. Performance perçue

- **RI-35** Moins de 1 s : aucun indicateur ; 1 à 10 s : indicateur, ou squelette pour une page entière ; plus de 10 s : progression et bouton « Arrêter ». *Vérifier* : parcours sur le profil lent d'EP-18. (§ 6.3)
- **RI-36** Une action courante s'affiche tout de suite et s'enregistre ensuite ; un refus la défait visiblement, avec sa raison. *Vérifier* : parcours avec un refus simulé. (§ 6.4)
- **RI-37** Les budgets sont mesurés et écrits dans la PR : EP-10 (page de gestion en moins de 1 s), EP-19 (200 Ko par page du site), EP-3 (application en moins de 2 s). *Vérifier* : chiffres dans la description de la PR. (§ 6.5)

## 7. Mobile et tactile

- **RI-38** [B] Rien ne dépend du survol : une information ou une action montrée au survol l'est aussi au toucher et au focus. *Vérifier* : essai en émulation tactile. (§ 7.2)
- **RI-39** Sous 700 px, une colonne, sans perdre de champ ni d'action (règle d'UIX-06a). *Vérifier* : parcours mobile. (§ 7.4)
- **RI-40** Sur téléphone, le glisser n'est jamais le seul geste ; « toucher, puis toucher la cible » le remplace. *Vérifier* : essai. (§ 7.3)

## 8. Droite à gauche

- **RI-41** [B] Le code nouveau n'utilise que des propriétés logiques (début, fin), jamais gauche ou droite pour la mise en page. *Vérifier* : chercher `marginLeft`, `paddingRight`, `left:`, `ml:`, `textAlign: 'left'` dans le diff. (§ 8.1)
- **RI-42** Les flèches de navigation s'inversent ; horloges, lecture de média, coches et nombres ne s'inversent pas ; un texte de l'autre sens est isolé (`<bdi>` ou `dir="auto"`). *Vérifier* : capture en `dir="rtl"`. (§ 8.2 à 8.5)
- **RI-43** Aucun espacement des lettres sur un texte qui peut être arabe. *Vérifier* : chercher `letterSpacing` dans le diff. (§ 8.7)

## 9. Grille de relecture d'un écran

À coller dans la description de toute PR qui touche une interface. Chaque « non » s'explique.

1. L'écran a-t-il une seule action principale, et se comprend-il sans aide ? (RI-01, RI-04)
2. Peut-on tout faire au clavier, avec un focus toujours visible et jamais caché ? (RI-16, RI-17)
3. axe-core passe-t-il sans violation dans un parcours qui ouvre cet écran ? (RI-14)
4. Chaque bouton-icône a-t-il un nom accessible, et chaque information se lit-elle sans la couleur ? (RI-05, RI-20)
5. Les cibles font-elles 24 px au moins, et 44 px pour les actions principales et le tactile ? (RI-18)
6. Tout glisser a-t-il une autre voie, sans glisser ? (RI-19, RI-40)
7. Une action réversible propose-t-elle « Annuler », et seule une action irréversible est-elle confirmée, avec des boutons-verbes ? (RI-07)
8. Les quatre états (chargement, échec, vide, aucun résultat) sont-ils distincts et utiles ? (RI-27)
9. Chaque message d'erreur ou de refus dit-il quoi faire, garde-t-il la saisie, et propose-t-il une solution ? (RI-31, RI-32, RI-34)
10. Les textes sont-ils dans les mots de l'école, traduits, sans capitales ni jargon, et chaque texte ajouté ou changé tient-il les règles d'unslop ? (RI-24, RI-26, RI-28, RI-60)
11. Une attente de plus de 1 s montre-t-elle un indicateur, et de plus de 10 s une progression et « Arrêter » ? (RI-35)
12. L'écran marche-t-il sous 700 px et à 200 % de zoom, sans rien qui dépende du survol ? (RI-23, RI-38, RI-39)
13. Le diff est-il sans propriété gauche ou droite, et l'écran tient-il en `dir="rtl"` ? (RI-41, RI-42)
14. Les mesures de temps et de poids sont-elles écrites dans la PR ? (RI-37)

## 10. Studio de planification (EDT-09)

Règles propres à l'espace de conception des emplois du temps, en plus des précédentes. Elles commencent à RI-50 pour laisser la place à de nouvelles règles générales.

- **RI-50** [B] Une séance se déplace en glissant, et aussi sans glisser : sélection, flèches avec le verdict à chaque pas, Entrée pour poser, Échap pour renoncer ; ou « Déplacer vers… » avec les créneaux possibles en tête. *Vérifier* : la même tâche faite au clavier, à la souris sans glisser, au toucher. (§ 9.2, 9.3)
- **RI-51** [B] Pendant le geste, la séance suit le pointeur sans délai perceptible et chaque créneau montre son verdict en moins de 400 ms : possible, possible avec une préférence non tenue, impossible, chacun avec icône et texte. Au-delà de 400 ms, un indicateur « vérification… ». *Vérifier* : temps mesuré au 95e centile sur le profil lent d'EP-18, écrit dans la PR. (§ 6.1, 6.2, 9.4)
- **RI-52** [B] Chaque créneau impossible et chaque refus donnent leur raison, prise dans la liste fixe de P-90, avec la ressource en cause et une solution ; la raison se lit au focus comme au survol, et s'annonce en `role="status"`. *Vérifier* : un test par raison. (§ 9.5)
- **RI-53** [B] Annuler et refaire pas à pas (Ctrl+Z, Ctrl+Maj+Z, et des boutons visibles) pour tout ce qui s'est fait dans la session ; l'historique de la session se lit. *Vérifier* : parcours qui annule trois gestes. (§ 9.6)
- **RI-54** [B] Rien ne bouge seul : une réoptimisation locale ou une proposition de l'IA montre d'abord les séances qui bougeraient, avant et après, puis attend « Appliquer » (P-93). *Vérifier* : parcours qui refuse un aperçu et constate que rien n'a changé. (§ 9.7)
- **RI-55** Les changements vont dans un brouillon visible en permanence ; « Publier » montre un résumé (séances changées, personnes prévenues, conflits restants) avant de publier. *Vérifier* : parcours de publication. (§ 9.10 ; question 5 de l'étude)
- **RI-56** Peu de commandes visibles : au plus le plafond fixé par le chef dans la barre (5 proposé) ; le reste dans « Plus », au clic droit et dans la palette (Ctrl+K) ; deux niveaux au plus. *Vérifier* : compter. (§ 11 ; question 6)
- **RI-57** « À placer » reste visible avec son compte tant qu'il reste une séance à placer. *Vérifier* : relecture. (§ 9.9)
- **RI-58** Une séance verrouillée montre un cadenas ; un geste sur elle est refusé avec sa raison. *Vérifier* : test. (§ 9.8)
- **RI-59** En arabe, la semaine s'inverse (premier jour à droite, heures à droite) et les flèches de semaine aussi ; les heures s'écrivent dans le même ordre. *Vérifier* : capture en `dir="rtl"`. (§ 8.6)
