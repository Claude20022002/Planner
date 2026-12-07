# Étude 18. Les règles d'une interface moderne, et le studio de planification

| | |
|---|---|
| Demande du chef | 5 décembre 2026 : « Cherche les règles, conseils, astuces, lois etc. de l'UX/UI (interface homme-machine) moderne […] Il faut que toutes nos interfaces respectent ces règles. » Et un studio de planification (EDT-09) « mieux que les outils étudiés, en style et en fonctionnalité, sans aligner 1000 fonctionnalités » |
| Rédigé par | Claude Code (agent de recherche), pour le coordinateur, le 5 décembre 2026 |
| Pour qui | le coordinateur, qui applique la grille de [regles-interface.md](../plan/regles-interface.md) aux PR ; le chef, qui valide cette règle et répond au § 14 ; la session de RLufwa, qui conçoit EDT-09 ([mission](../plan/missions/rlufwa.md)) |
| Méthode | lecture en ligne, le 5 décembre 2026, des sources primaires accessibles : NN/g, W3C (WCAG 2.2, APG), lawsofux.com, GOV.UK Design System, Atlassian, aides d'Untis, de Google Agenda, de Linear. Les livres (Norman, Krug, Cooper, Tidwell, Raskin, Wathan et Schoger, Yablonski) sont cités pour leurs idées connues, avec la page de l'auteur ou de l'éditeur, sans relecture intégrale. ISO 9241-110 est payante : seuls son objet et ses intitulés sont repris. Les pages d'Apple et de Material 3 ne s'affichent pas sans JavaScript : leurs chiffres viennent d'une page d'Apple et de l'aide d'accessibilité d'Android. Lecture du code de `frontend/src`, de DESIGN.md, de la charte et des conceptions UIX. **Aucun produit n'a été essayé** |
| Nature | étude, sans code. Les règles ne valent qu'une fois validées par le chef |

## 0. En bref

- Les sources convergent sur six idées : montrer l'état du système, laisser annuler, prévenir l'erreur puis l'expliquer, suivre les conventions, réduire ce qu'il faut retenir, montrer peu à la fois.
- Pour Planner, la loi la plus coûteuse à tenir est WCAG 2.5.7 : tout glisser-déposer doit avoir une autre voie, sans glisser. Aucun outil de planification lu ne la documente. C'est notre meilleure occasion de faire mieux.
- Le studio doit répondre en moins de 400 ms. Sur la connexion lente d'EP-18 (400 ms de latence), un aller-retour au serveur ne le permet pas : le verdict immédiat doit se calculer dans le navigateur (§ 9.4, question 4).
- DESIGN.md décrit encore le thème d'avant la charte (Barlow, capitales, focus orange, cibles de 40 px, nom de l'école pilote). Il contredit la charte d'UIX-10 et le code actuel (§ 12).
- Les règles applicables tiennent en une page : [regles-interface.md](../plan/regles-interface.md), avec une grille de 14 questions pour chaque PR d'interface.

## 1. Lois et perception

| N° | Règle en une phrase | Source | Ce que cela veut dire pour Planner |
|---|---|---|---|
| 1.1 | **Jakob** : les gens passent l'essentiel de leur temps sur d'autres sites ; ils attendent que le nôtre marche pareil. | [lawsofux.com/jakobs-law](https://lawsofux.com/jakobs-law/) | La semaine du studio se lit comme Google Agenda : jours en colonnes, heures en lignes, aujourd'hui marqué. Une invention de forme se paie en apprentissage. |
| 1.2 | **Fitts** : le temps pour atteindre une cible dépend de sa distance et de sa taille. | [lawsofux.com/fittss-law](https://lawsofux.com/fittss-law/) | Les actions sur une séance s'ouvrent sur la séance (menu contextuel), pas dans une barre lointaine. Les créneaux de dépôt sont larges. |
| 1.3 | **Hick-Hyman** : le temps de décision croît avec le nombre et la complexité des choix ; sans simplifier au point de l'abstraction. | [lawsofux.com/hicks-law](https://lawsofux.com/hicks-law/) | Le menu d'une séance propose quelques actions, la recommandée en tête. La grille d'applications (UIX-09) n'affiche que les modules actifs (EP-2). |
| 1.4 | **Miller, juste portée** : la mémoire de travail est limitée ; le chiffre « 7 » ne justifie aucune limite de conception. Cowan l'estime plutôt à 4 éléments. | [lawsofux.com/millers-law](https://lawsofux.com/millers-law/) ; [Cowan, 2001](https://doi.org/10.1017/S0140525X01003922) | Découper en blocs (les douze raisons de P-90 rangées en trois ou quatre familles), sans compter les boutons au nom de Miller. |
| 1.5 | **Tesler** : une part de complexité ne se supprime pas ; elle passe au système ou à l'utilisateur. | [lawsofux.com/teslers-law](https://lawsofux.com/teslers-law/) | Le moteur porte la complexité des contraintes (CM, TD, TP, groupes emboîtés). L'administrateur ne calcule jamais une capacité ou une charge à la main. |
| 1.6 | **Doherty** : la productivité monte quand le système répond en moins de 400 ms. | [lawsofux.com/doherty-threshold](https://lawsofux.com/doherty-threshold/) | Seuil du verdict de conflit pendant un déplacement (§ 6 et § 9.4). |
| 1.7 | **Postel** : être tolérant dans ce qu'on accepte, strict dans ce qu'on renvoie. | [lawsofux.com/postels-law](https://lawsofux.com/postels-law/) | Le champ d'heure des Créneaux accepte « 8h30 », « 08:30 » et « 8.30 », et affiche toujours « 08:30 ». |
| 1.8 | **Pic-fin** : on juge une expérience sur son moment le plus fort et sur sa fin. | [lawsofux.com/peak-end-rule](https://lawsofux.com/peak-end-rule/) | La fin d'une session du studio est la publication : un résumé clair (« 12 séances changées, 4 enseignants prévenus ») plutôt qu'un simple « Enregistré ». |
| 1.9 | **Von Restorff** : ce qui diffère se remarque et se retient. | [lawsofux.com/von-restorff-effect](https://lawsofux.com/von-restorff-effect/) | Un seul bouton plein par zone. Une séance en conflit est la seule à porter le signal d'erreur. |
| 1.10 | **Zeigarnik** : on retient mieux une tâche inachevée. | [lawsofux.com/zeigarnik-effect](https://lawsofux.com/zeigarnik-effect/) | Le studio garde visible « 3 séances à placer » tant qu'il en reste. |
| 1.11 | **Gradient d'objectif** : on accélère à l'approche du but. | [lawsofux.com/goal-gradient-effect](https://lawsofux.com/goal-gradient-effect/) | Afficher « 118 séances placées sur 121 » ; avec P-91, l'écart au meilleur possible. |
| 1.12 | **Esthétique-utilisabilité** : une interface belle paraît plus facile, et masque des défauts en test. | [lawsofux.com/aesthetic-usability-effect](https://lawsofux.com/aesthetic-usability-effect/) | Le style compte pour la vente (VIT), mais un test se juge sur des tâches réussies et chronométrées (EP-17), pas sur l'avis. |
| 1.13 | **Gestalt** : proximité, région commune, similarité et connexion font percevoir des groupes. | [proximité](https://lawsofux.com/law-of-proximity/), [région commune](https://lawsofux.com/law-of-common-region/), [similarité](https://lawsofux.com/law-of-similarity/) | Recherche, filtres et nombre de résultats côte à côte (déjà dans UIX-06a). Les séances d'un même module partagent leur liseré, et rien d'autre ne le porte. |
| 1.14 | **Divulgation progressive** : d'abord les options courantes, le reste sur demande ; deux niveaux au plus. | [NN/g](https://www.nngroup.com/articles/progressive-disclosure/) | Les règles de génération avancées de la Configuration (ADM-02) restent derrière « Plus de réglages » ; jamais un troisième niveau. |
| 1.15 | **Reconnaissance plutôt que rappel** : montrer les choix plutôt que les faire retenir. | [NN/g, heuristique 6](https://www.nngroup.com/articles/ten-usability-heuristics/) | Choisir un enseignant dans une liste qui filtre, jamais taper un identifiant. |
| 1.16 | **Pareto** : environ 80 % des effets viennent de 20 % des causes. | [lawsofux.com/pareto-principle](https://lawsofux.com/pareto-principle/) | Quelques commandes font l'essentiel du travail du studio : ce sont elles qu'on rend visibles (§ 11). |
| 1.17 | **Signifiants** : un indice perçu dit ce qu'on peut faire ; Norman le préfère à la notion d'affordance. | [Norman, jnd.org](https://jnd.org/signifiers-not-affordances/) ; *The Design of Everyday Things* | Une séance déplaçable montre un curseur de saisie et une poignée au survol et au focus ; une séance verrouillée montre un cadenas. |
| 1.18 | **Hiérarchie** : tout n'a pas le même poids ; on met en avant en atténuant le reste. | [Refactoring UI](https://www.refactoringui.com/) | Sur une carte de séance : le cours d'abord, puis l'heure et la salle en gris, le reste dans la fiche. |

## 2. Heuristiques et dialogue

### 2.1 Les dix heuristiques de Nielsen (NN/g, revues le 30 janvier 2024)

Source : [nngroup.com/articles/ten-usability-heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/).

| Heuristique | Pour Planner |
|---|---|
| 1. Visibilité de l'état du système | La génération affiche son avancement (`AttenteGeneration`) ; le studio affiche en permanence brouillon ou publié. |
| 2. Correspondance avec le monde réel | Les mots de l'école : « séance », « salle », « groupe de TD ». Jamais « affectation 409 » ni « contrainte dure ». |
| 3. Contrôle et liberté | Une « sortie de secours » visible : Échap, Annuler, retour du navigateur sans perte. |
| 4. Cohérence et standards | Un même mot pour une même chose dans tous les écrans (« Publier » partout, jamais « Diffuser » ailleurs). |
| 5. Prévention des erreurs | Le studio refuse de déposer une séance sur une salle trop petite avant le dépôt, pas après. |
| 6. Reconnaissance plutôt que rappel | Voir 1.15. |
| 7. Souplesse et efficacité | Raccourcis et palette de commandes pour les habitués, jamais nécessaires au débutant. |
| 8. Design minimaliste | Retirer ce qui sert rarement de l'écran principal ; le garder accessible. |
| 9. Reconnaître, diagnostiquer, réparer une erreur | Langage courant, sans code, avec une solution (EP-4). |
| 10. Aide et documentation | Aide courte, dans l'écran, tournée vers la tâche (le guide de VIT-25 en est un modèle). |

### 2.2 Shneiderman, Bastien et Scapin, ISO 9241-110

- **Huit règles d'or** de Shneiderman ([cs.umd.edu](https://www.cs.umd.edu/users/ben/goldenrules.html)). Trois ajoutent à Nielsen. *Des dialogues qui se closent* : une tâche finit par un message de fin net (la publication, § 1.8). *L'utilisabilité universelle* : novices et experts, toutes capacités, toutes connexions (EP-18). *Le retour proportionné* : petit retour pour une petite action, plus marqué pour une grande.
- **Critères ergonomiques** de Bastien et Scapin (INRIA, rapport RT-0156, 1993, [HAL inria-00070012](https://inria.hal.science/inria-00070012)), la référence française : guidage, charge de travail, contrôle explicite, adaptabilité, gestion des erreurs, homogénéité, signifiance des codes et dénominations, compatibilité. Deux sont précieux pour la relecture. *Le contrôle explicite* : rien ne part sans action de l'utilisateur, et il peut interrompre (le bouton Arrêter de la génération). *La signifiance* : un libellé dit ce qu'il fait (« Placer la séance » plutôt que « Valider »).
- **ISO 9241-110:2020**, principes d'interaction, confirmée en 2025 ([iso.org](https://www.iso.org/standard/75258.html)). Ses principes, dans les résumés publics : adaptation à la tâche, autodescription, conformité aux attentes, facilité d'apprentissage, contrôlabilité, robustesse aux erreurs d'usage, engagement de l'utilisateur. Ils recoupent Nielsen. Texte non lu : la norme est payante.

### 2.3 Les livres

| Auteur | Idée retenue | Pour Planner |
|---|---|---|
| Krug, *Don't Make Me Think* ([sensible.com](https://sensible.com/dont-make-me-think/)) | Une page doit aller de soi ; on parcourt, on ne lit pas ; supprimer la moitié des mots, puis encore la moitié de ce qui reste. | Les textes d'aide de la Configuration se lisent en un coup d'œil. |
| Cooper, *About Face* ([Wiley](https://www.wiley.com/en-us/About+Face%3A+The+Essentials+of+Interaction+Design%2C+4th+Edition-p-9781118766576)) | La plupart des gens restent des « intermédiaires perpétuels » : concevoir pour eux d'abord. Réduire les tâches de servitude, celles qui ne servent pas le but. | Le planificateur revient chaque semaine : il n'a besoin ni d'un assistant pas à pas à chaque fois, ni de raccourcis seuls. |
| Raskin, *The Humane Interface* ([éditeur](https://www.pearson.com/en-us/subject-catalog/p/humane-interface-the-new-directions-for-designing-interactive-systems/P200000009426)) | Les modes cachés causent des erreurs ; l'habitude fait cliquer « Oui » sans lire. | Le mode « brouillon » du studio se voit en permanence ; les confirmations restent rares (§ 5.6). |
| Tidwell, *Designing Interfaces* ([O'Reilly](https://www.oreilly.com/library/view/designing-interfaces-3rd/9781492051954/)) | Un répertoire de motifs : annuler à plusieurs niveaux, historique des commandes, aperçu, valeurs par défaut utiles. | Les motifs du § 9 en viennent pour une bonne part. |
| Wathan et Schoger, *Refactoring UI* ([refactoringui.com](https://www.refactoringui.com/)) | Hiérarchie, espacement systématique, limiter ses choix, ne pas compter sur la couleur seule, soigner les états vides. | La charte (UIX-10) applique déjà l'échelle d'espaces et de rayons. |
| Yablonski, *Laws of UX* ([lawsofux.com](https://lawsofux.com/)) | Les lois du § 1, chacune avec ses limites. | Source du § 1. |

## 3. Accessibilité

WCAG 2.2, niveau AA ([w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)). EP-11 exige le contraste AA ; UIX-03 vise axe-core sans violation dans les parcours. axe-core ne voit qu'une partie des critères : 2.5.7, 2.4.11, 4.1.3 et l'ordre du focus demandent une relecture à la main.

| N° | Critère | Ce qu'il exige | Pour Planner |
|---|---|---|---|
| 3.1 | 1.4.3 Contraste (AA) | texte à 4,5:1, grand texte à 3:1 | Déjà vérifié par `generer.mjs --verifier` pour les paires déclarées ; reste à vérifier sur les cartes teintées des modules. |
| 3.2 | 1.4.11 Contraste non textuel (AA) ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)) | 3:1 pour ce qui identifie un composant et son état, et pour le focus | `trait-fort` borde les champs (3,51:1) ; les zones de dépôt et le verdict du studio devront aussi tenir 3:1. |
| 3.3 | 1.4.1 Couleur | la couleur ne porte jamais seule une information | Un créneau interdit porte une icône et un texte, pas seulement du rouge. Untis permet de régler ses couleurs pour qui distingue mal rouge et vert. |
| 3.4 | 2.1.1 Clavier et 2.1.4 Raccourcis d'une touche (A) | tout se fait au clavier ; un raccourci d'une seule touche se désactive, se change, ou n'agit que sous le focus | Des raccourcis à la Google Agenda (« z » pour annuler) sont permis s'ils ne marchent que quand la grille a le focus. |
| 3.5 | 2.4.7 Focus visible (AA) | le focus clavier se voit | Charte : contour de 3 px décalé de 3 px (`composantsCharte.js`). |
| 3.6 | 2.4.11 Focus non masqué (AA) ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)) | l'élément qui a le focus n'est jamais entièrement caché par un contenu de l'auteur | Les en-têtes collants (barre du haut, en-tête des jours du studio) demandent un `scroll-padding`. |
| 3.7 | 2.5.7 Mouvements de glissement (AA) ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)) | toute fonction faite en glissant se fait aussi avec un seul pointeur, sans glisser | Le studio : sélectionner la séance, puis « Déplacer vers… » ou toucher le créneau cible. Aussi pour l'éditeur du Studio quiz (`ChampsInteractifs.jsx` glisse). |
| 3.8 | 2.5.8 Taille des cibles (AA) ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) | 24 × 24 px au moins, ou un espacement suffisant ; 44 × 44 px au niveau AAA (2.5.5) | La charte vise 44 px ; les cellules denses du studio peuvent descendre à 24 px, jamais en dessous. |
| 3.9 | 3.3.1, 3.3.3 Erreurs (A, AA) | l'erreur est signalée en texte, avec une suggestion | Voir § 5. |
| 3.10 | 3.3.7 Saisie redondante (A) | ne pas redemander ce qui a déjà été saisi dans le même parcours | Rejoint EP-5. |
| 3.11 | 4.1.3 Messages d'état (AA) ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)) | un message d'état est annoncé sans prendre le focus ; `role="alert"` seulement pour l'urgent | « Séance déplacée au mardi 10 h, salle B12 » est annoncé en `role="status"`. |
| 3.12 | 1.4.4 et 1.4.10 Agrandissement et redisposition (AA) | texte à 200 % sans perte ; 320 px de large sans défilement horizontal | La liste du jour remplace la grille sur téléphone (déjà le cas pour l'emploi du temps). Le studio sur téléphone : § 7. |
| 3.13 | 2.3.3 Animation (AAA) et `prefers-reduced-motion` | pouvoir couper le mouvement non essentiel | La charte met les durées à 0 s si le mouvement réduit est demandé. À garder pour l'éclair qui suit un dépôt. |
| 3.14 | Grille composite ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/grid/)) | un seul arrêt de tabulation ; flèches, Début, Fin, Page préc./suiv. | Le studio se parcourt aux flèches de case en case, sans 200 arrêts de tabulation. |

**RGAA 4.1.2** ([accessibilite.numerique.gouv.fr](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/)) : la méthode française, en 13 thèmes, appuyée sur WCAG 2.1 et EN 301 549. Elle ne nous oblige pas au Maroc. Ses tests pas à pas, en français, servent de mode d'emploi pour la relecture à la main. Une version 5 est annoncée pour fin 2026.

## 4. Contenu et microcopie

| N° | Règle | Source | Pour Planner |
|---|---|---|---|
| 4.1 | Le langage de l'utilisateur, jamais celui du système. | [NN/g, heuristique 2](https://www.nngroup.com/articles/ten-usability-heuristics/) | « Aucune salle de 60 places n'est libre le mardi à 10 h » plutôt que « Contrainte dure violée : capaciteSalle ». |
| 4.2 | Un bouton dit ce qu'il fait : un verbe et son objet. | [NN/g, dialogues de confirmation](https://www.nngroup.com/articles/confirmation-dialog/) | « Publier l'emploi du temps », « Garder le brouillon » ; jamais « OK » ni « Oui ». |
| 4.3 | Les icônes ont un libellé visible ; le survol n'en tient pas lieu. Seules quelques icônes sont universelles (accueil, imprimer, rechercher). | [NN/g, icônes](https://www.nngroup.com/articles/icon-usability/) | Le site compte 110 `IconButton` ; ceux sans libellé visible sont à relever (§ 12). |
| 4.4 | Pas de capitales pour du texte : elles se lisent moins bien et « crient ». | [GOV.UK](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) ; [NHS](https://service-manual.nhs.uk/content/formatting-and-punctuation) | La charte est passée en casse normale ; DESIGN.md impose encore les capitales condensées (§ 12). L'arabe n'a pas de capitales. |
| 4.5 | Mettre l'essentiel en tête, phrases courtes. | [GOV.UK, écriture](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) ; Krug | « 3 séances à placer » d'abord, l'explication ensuite. |
| 4.6 | Un état vide dit pourquoi il est vide et propose l'action ; il ne s'affiche jamais pendant le chargement. | [NN/g, états vides](https://www.nngroup.com/articles/empty-state-interface-design/) ; Refactoring UI | « Aucune salle pour ce campus. Ajouter une salle » ; `EtatsGestion` distingue déjà chargement, échec, vide et filtre sans résultat. |
| 4.7 | Les nombres s'accordent (« 1 séance », « 3 séances »). | [UIX-05](../conception/interface/uix-05-ton-messages.md) | Déjà tenu côté serveur par `verifier-ton.mjs`. |
| 4.8 | Le vocabulaire suit le profil de l'école. | UIX-02 | « Classe » au collège, « groupe » au supérieur, sans texte écrit pour un seul profil. |

## 5. Formulaires et erreurs

| N° | Règle | Source | Pour Planner |
|---|---|---|---|
| 5.1 | Un message d'erreur dit ce qui s'est passé et comment corriger, en langage courant. Pas de « invalide », « une erreur est survenue », « oups », ni d'excuses inutiles. | [GOV.UK, messages d'erreur](https://design-system.service.gov.uk/components/error-message/) ; [NN/g](https://www.nngroup.com/articles/error-message-guidelines/) | « Saisissez une heure de fin après l'heure de début (10:00) ». Le français ajoute « Veuillez » par politesse ; GOV.UK déconseille « please », qui laisse croire à un choix. Proposition : pas de « Veuillez » dans une erreur, une consigne directe. |
| 5.2 | L'erreur s'affiche près du champ ; un long formulaire la résume aussi en tête, avec les mêmes mots. | GOV.UK | Le formulaire d'un enseignant (UIX-06a). |
| 5.3 | La saisie est gardée après une erreur. | GOV.UK ; NN/g | ADM-02b garde déjà le brouillon après un 409 : c'est le modèle. |
| 5.4 | Valider à la sortie du champ ; effacer l'erreur dès qu'elle est corrigée ; jamais d'erreur sur un champ qu'on vient d'ouvrir. | [Baymard, validation en ligne](https://baymard.com/blog/inline-form-validation) | Les champs de capacité des Salles. |
| 5.5 | Le libellé est visible au-dessus du champ ; l'exemple va dans l'aide, pas dans le texte grisé du champ. | GOV.UK ; [question pages](https://design-system.service.gov.uk/patterns/question-pages/) | Le texte grisé disparaît à la frappe ; il ne porte jamais seul l'information. |
| 5.6 | Annuler vaut mieux que confirmer. La confirmation est réservée à l'irréversible ; elle nomme l'objet et la conséquence. | [NN/g, confirmation](https://www.nngroup.com/articles/confirmation-dialog/) ; Shneiderman, règle 6 ; Raskin | Déplacer une séance en brouillon : pas de confirmation, un « Annuler ». Publier, ce qui prévient des personnes : une confirmation qui dit qui sera prévenu. Il reste trois `window.confirm` dans le code (§ 12). |
| 5.7 | Prévenir plutôt que guérir : contraintes et valeurs par défaut empêchent l'erreur. | Nielsen 5 ; Bastien et Scapin | Le sélecteur de salle du studio grise les salles trop petites et dit pourquoi. |
| 5.8 | Un refus nomme la règle, le groupe ou la ressource, et propose au moins une solution. | EP-4 ; P-90 ; [étude 16](16-planificateurs-nos-prime-qb365.md) | `ViolationsDialog` liste les règles enfreintes et permet de forcer avec justification (EP-14) ; il lui manque la solution proposée. |

## 6. Performance perçue

| N° | Règle | Source | Pour Planner |
|---|---|---|---|
| 6.1 | 0,1 s paraît instantané ; 1 s garde le fil de la pensée ; 10 s garde l'attention. | [NN/g, temps de réponse](https://www.nngroup.com/articles/response-times-3-important-limits/) | La séance suit le pointeur sans retard perceptible : c'est un calcul local. |
| 6.2 | Sous 400 ms, ni l'homme ni la machine n'attendent. | [Doherty](https://lawsofux.com/doherty-threshold/) | Le verdict « tient ou ne tient pas » arrive en moins de 400 ms. |
| 6.3 | Moins de 1 s : aucun indicateur. 2 à 10 s : indicateur d'activité, ou squelette pour une page entière. Plus de 10 s : barre de progression et moyen d'arrêter. | [NN/g, squelettes](https://www.nngroup.com/articles/skeleton-screens/) ; NN/g, temps de réponse | La réoptimisation locale, si elle dépasse 1 s, montre un indicateur ; la génération complète montre sa progression et un bouton Arrêter. |
| 6.4 | Mise à jour optimiste : afficher le résultat tout de suite, enregistrer ensuite, revenir en arrière visiblement en cas de refus. | [Atlassian, glisser-déposer](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines) | La séance se pose ; si le serveur refuse, elle revient à sa place avec la raison. |
| 6.5 | Les budgets sont mesurés, pas promis. | EP-10 (pages en moins de 1 s), EP-19 (200 Ko par page du site), EP-3 (application en moins de 2 s) | Le studio annonce dans sa PR son poids ajouté et son temps de verdict, mesurés sur le profil lent d'EP-18 (B1 : 400 kbit/s, 400 ms). |

## 7. Mobile et tactile

| N° | Règle | Source | Pour Planner |
|---|---|---|---|
| 7.1 | Cibles de 44 × 44 points (Apple) ou 48 × 48 dp séparées de 8 dp (Android). | [Apple](https://developer.apple.com/design/tips/) ; [aide d'accessibilité Android](https://support.google.com/accessibility/android/answer/7101858) | La charte retient 44 px pour le web ; l'application mobile suit 44 à 48. |
| 7.2 | Rien ne dépend du survol, qui n'existe pas au doigt. | [NN/g, icônes](https://www.nngroup.com/articles/icon-usability/) | Une infobulle n'est jamais le seul porteur d'une raison de refus. |
| 7.3 | Le glisser au doigt seulement si les tests montrent qu'on l'attend ; un menu le remplace souvent avec moins d'erreurs ; prévoir un espace libre autour des objets saisissables. | [NN/g, glisser-déposer](https://www.nngroup.com/articles/drag-drop/) | Sur téléphone, « toucher la séance, puis toucher le créneau ». Le glisser au doigt reste pour la tablette, après test (question 7). |
| 7.4 | Une colonne sur petit écran, sans perdre de champ ni d'action. | UIX-06a ; WCAG 1.4.10 | Déjà la règle des pages de gestion (fiches sous 700 px). |
| 7.5 | Hors ligne et connexion lente sont des cas normaux. | EP-18 | Le studio dit clairement quand une modification n'est pas encore enregistrée. |

## 8. Droite à gauche

| N° | Règle | Source | Pour Planner |
|---|---|---|---|
| 8.1 | Le sens se déclare une fois (`dir="rtl"` sur la page) ; la mise en page utilise des propriétés logiques (début, fin) et non gauche, droite. | [W3C i18n](https://www.w3.org/International/questions/qa-html-dir) | 133 styles dépendent du sens dans 81 fichiers (module UIX). Le code nouveau n'en ajoute pas. |
| 8.2 | Les flèches de navigation et ce qui indique un sens de lecture s'inversent. | [Material, bidirectionnalité](https://m1.material.io/usability/bidirectionality.html) | « Semaine suivante » pointe à gauche en arabe. |
| 8.3 | Ce qui représente le temps qui passe (horloge), la lecture d'un média et les objets physiques ne s'inversent pas. | Material ; [Adobe Spectrum](https://spectrum.adobe.com/page/bi-directionality/) | L'icône d'horloge des créneaux reste telle quelle. |
| 8.4 | Les nombres restent de gauche à droite à l'intérieur d'un texte de droite à gauche. | Material | « 08:30–10:00 » s'écrit dans le même ordre en arabe. Chiffres occidentaux ou arabes orientaux : question 10. |
| 8.5 | Un texte d'un autre sens inséré dans une phrase s'isole (`<bdi>`, `dir="auto"`). | [W3C i18n](https://www.w3.org/International/questions/qa-html-dir) | Un nom de cours en français dans une phrase arabe ne mélange pas la ponctuation. |
| 8.6 | Une grille horaire s'inverse : le premier jour à droite, la colonne des heures à droite ; l'axe du temps reste vertical. | déduit de 8.1 et 8.2 ; à vérifier sur un calendrier arabe réel | Le studio et l'emploi du temps (FullCalendar a une option `direction: 'rtl'`, à éprouver). |
| 8.7 | L'écriture arabe est liée : pas d'espacement des lettres, une police qui a les glyphes arabes. | [W3C, exigences de mise en page de l'arabe](https://www.w3.org/TR/alreq/) | Inter n'a pas de glyphes arabes : la pile de la charte doit ajouter une police arabe. L'espacement de 0,14 em des étiquettes de DESIGN.md casserait la liaison. |

## 9. Les motifs des outils de planification

| N° | Motif | Source | Ce que le studio doit faire |
|---|---|---|---|
| 9.1 | **Grille conventionnelle** | Jakob ; Google Agenda | Jours en colonnes, heures en lignes, échelle fixe d'une semaine à l'autre (DESIGN.md, Grille hebdomadaire), aujourd'hui et l'heure courante marqués. Vues par groupe, enseignant et salle. |
| 9.2 | **Glisser-déposer lisible** | [NN/g](https://www.nngroup.com/articles/drag-drop/) ; [Atlassian](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines) | Curseur de saisie ; fantôme de la séance ; créneau cible surligné et aimanté ; Échap annule le geste ; la séance posée s'éclaire brièvement (Atlassian : 700 ms) ; tout est annoncé au lecteur d'écran. |
| 9.3 | **Autre voie que le glisser** | WCAG 2.5.7 ; Atlassian (« les mêmes résultats par des commandes compatibles ») ; NN/g (Espace pour saisir, flèches pour déplacer) ; [APG grille](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | Sélectionner une séance, puis : flèches pour la déplacer de créneau en créneau avec le verdict à chaque pas, Entrée pour poser, Échap pour renoncer ; ou « Déplacer vers… » qui ouvre jour, heure et salle avec les créneaux possibles en tête. |
| 9.4 | **Verdict en direct** | Untis (créneaux verts au glisser, [aide](https://webhelp.untis.at/HTML/WebHelp/uk/untis/stunden_verplanenke.htm)) ; aSc (carte posée même interdite, marquée d'une bande rouge, [aide](https://help.edupage.org/?p=u1/u3)) ; Doherty | Pendant le geste, chaque créneau montre l'un de trois états : possible, possible avec une préférence non tenue, impossible. Chaque état a une icône et un texte, pas seulement une couleur. Calcul dans le navigateur sur les données chargées ; le serveur a le dernier mot à l'enregistrement (EP-14). |
| 9.5 | **Raison de chaque refus** | Index Education EDT, « Comprendre ce qui empêche le placement d'un cours » ([guide pratique 2022](https://tele3.index-education.com/telechargement/edt/v2022.0/pdf/Guide-Pratique-EDT-FR-2022.pdf), non lu en entier) ; nOS, douze raisons ([étude 16](16-planificateurs-nos-prime-qb365.md)) ; P-90 ; EP-4 | Au focus ou au survol d'un créneau impossible, et après un refus : la raison prise dans la liste fixe de P-90, la ressource en cause, et une solution (« la salle B14 est libre »). |
| 9.6 | **Annuler et refaire à plusieurs niveaux, historique** | Shneiderman 6 ; Tidwell ; Untis (« Annuler les modifications ») ; Prime (annuler, rétablir, historique) ; [Google Agenda](https://support.google.com/calendar/answer/37034) (« z ») | Ctrl+Z et Ctrl+Maj+Z (Cmd sur Mac) ; un bouton Annuler visible ; l'historique de la session lisible. |
| 9.7 | **Aperçu avant d'appliquer** | Tidwell ; P-93 ; nOS (cartes à confirmer) | « Réarranger autour » montre d'abord la liste des séances qui bougeraient, avant et après, puis « Appliquer » ou « Garder tel quel ». Rien ne bouge seul. |
| 9.8 | **Verrouiller** | Untis (verrou, astérisque) ; aSc (carte verrouillée) | Une séance verrouillée ne bouge plus par le moteur ; un cadenas visible. |
| 9.9 | **Bac des séances à placer** | aSc (panneau des cartes non placées) ; Untis (piles avec leur nombre) | Une liste « À placer » avec son compte (Zeigarnik, gradient d'objectif), d'où l'on tire une séance vers la grille, ou d'où l'on choisit « Placer… ». |
| 9.10 | **Brouillon, puis publication avec résumé** | QB365 (résumé de validation avant publication, [étude 16](16-planificateurs-nos-prime-qb365.md)) ; NN/g, confirmation | Les changements restent dans un brouillon. « Publier » montre le résumé (séances changées, personnes prévenues, conflits restants), puis publie. |
| 9.11 | **Densité réglée par la vue, pas par l'écran** | Refactoring UI (hiérarchie) ; Nielsen 8 | Une carte de séance montre cours, heure, salle ; le reste dans la fiche (`FicheSeance`). Les filtres réduisent ce qu'on voit, pas la taille du texte. |
| 9.12 | **Commandes pour les habitués** | [Linear](https://linear.app/enablement/guide/navigating-linear) (Cmd ou Ctrl+K, « ? ») ; [Notion Calendar](https://www.notion.com/help/notion-calendar-keyboard-shortcuts) (« ? ») ; Google Agenda ; WCAG 2.1.4 | Une palette de commandes (Ctrl+K) et la liste des raccourcis sous « ? ». Les raccourcis d'une lettre n'agissent que quand le studio a le focus. |

### 9 bis. Ce que ces motifs donnent, en esquisse

Esquisse proposée à la conception d'EDT-09, pour fixer les idées. Elle ne remplace pas le plan de RLufwa.

```text
┌ Barre : [Vue : Groupe TD2 ▾] [‹ Semaine ›]  Brouillon · 4 changements   [Annuler] [Refaire]  [Publier]  [Plus ▾] ┐
├ À placer (3) ─────┬ Grille de la semaine (lundi → samedi) ───────────────────────────────────────────────────────┤
│ CM Analyse  1 h 30│  08:30  │ séance │        │ séance │ ...                                                       │
│ TD Réseaux  1 h 30│  10:15  │        │ ✓ libre │ ✕ salle│ ← pendant le geste : verdict sur chaque créneau          │
│ TP Java     3 h   │  ...    │        │ ! préf. │        │                                                          │
├───────────────────┴──────────────────────────────────────────────────────────────────────────────────────────────┤
│ Ligne d'état (role="status") : « Mardi 10:15 impossible : la salle B12 a 30 places, le groupe 42. B14 est libre. » │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Les états d'une séance**, chacun avec un signe qui ne repose pas sur la couleur seule :

| État | Signe proposé |
|---|---|
| au repos | carte claire, liseré du module (DESIGN.md, Grille hebdomadaire) |
| sélectionnée | contour de focus de la charte, annoncée « sélectionnée » |
| saisie (pendant le geste) | fantôme à sa place d'origine, carte qui suit le pointeur |
| modifiée, non publiée | petit point et mention « modifiée » dans la fiche |
| en conflit | icône d'alerte, texte court, couleur d'erreur |
| verrouillée | cadenas ; le geste est refusé avec sa raison |

**Le clavier dans le studio** (proposition, à rapprocher des conventions de l'APG) :

| Touche | Effet |
|---|---|
| Tab | entre dans la grille (un seul arrêt), puis passe à la barre |
| Flèches | va de créneau en créneau ; sur une séance saisie, la déplace et annonce le verdict |
| Espace ou Entrée | saisit la séance sélectionnée ; Entrée la pose |
| Échap | renonce au geste, la séance revient |
| Ctrl+Z, Ctrl+Maj+Z | annule, refait (Cmd sur Mac) |
| Ctrl+K | palette de commandes |
| ? | liste des raccourcis |

## 10. Ce que font les meilleurs outils de planification, et ce que nous ferons mieux

| Outil | Ce qu'il fait bien | Sa limite, d'après ce qui est lu | Ce que Planner fera mieux |
|---|---|---|---|
| Google Agenda | Grille que tout le monde connaît ; raccourcis ; « z » annule ; « ? » liste les raccourcis | Ne connaît ni salle, ni groupe, ni règle d'école | La même grille, avec le verdict des règles de l'école |
| Notion Calendar, Linear | Tout au clavier, palette de commandes, raccourcis cherchables | Pas d'emploi du temps scolaire | Reprendre la palette et « ? », sans les rendre nécessaires |
| aSc TimeTables | Générateur puissant ; carte posée même interdite, marquée en rouge ; salles occupées marquées dans le menu ; verrou ; bac des cartes non placées | Interface jugée « datée » ([étude 01](01-concurrents.md)) ; aucune voie sans glisser documentée | Les mêmes gestes, plus sobres, avec une raison écrite pour chaque marque rouge |
| Untis | Créneaux favorables en vert pendant le glisser ; couleurs réglables ; annuler ; verrou ; piles comptées | Le vert dit « moins de conflits », pas pourquoi ; annulation globale | Trois états lisibles, une raison par créneau, annuler pas à pas |
| Index Education EDT | Diagnostic de ce qui empêche un placement ; peut ignorer une ressource pendant le diagnostic | Diagnostic dans une fenêtre à part (d'après les intitulés lus) | La raison au focus du créneau, sans quitter la grille |
| Prime Timetable | Glisser-déposer, annuler, rétablir, historique ; régénérer en gardant les cartes épinglées | Français et arabe par la traduction du navigateur ([étude 16](16-planificateurs-nos-prime-qb365.md)) | Français, anglais, arabe de droite à gauche, natifs |
| nOS | Déplacer avec alerte ; douze raisons ; scénarios comparés ; changements de l'IA en cartes à confirmer | Anglais seul ; pas de rôles ; secondaire américain | Le supérieur (CM, TD, TP, groupes emboîtés, plusieurs campus), les raisons de P-90, les rôles |

**Ce que nous ferons mieux, en sept points** (propositions pour la conception d'EDT-09) :

1. **Une autre voie que le glisser, au clavier et au toucher.** Aucune aide lue ne la décrit. C'est une obligation de WCAG 2.2 AA, et un gain pour le planificateur pressé.
2. **Un verdict à trois états, lisible sans la couleur**, sur chaque créneau, pendant le geste, en moins de 400 ms.
3. **Une raison écrite par refus**, prise dans la liste fixe de P-90, avec une solution (EP-4).
4. **Un aperçu avant toute réoptimisation**, comme les cartes de nOS : rien ne bouge sans « Appliquer ».
5. **Annuler pas à pas** et un historique de la session, plutôt qu'un retour global.
6. **Un brouillon, puis une publication avec résumé** : la fin de la tâche est nette (pic-fin).
7. **Peu de commandes visibles** (§ 11), les autres à un niveau, au clavier pour les habitués.

## 11. Moins de fonctions, mieux faites

Le chef demande un studio qui ne perde pas l'utilisateur. La méthode proposée choisit ce qui se voit d'après des données, et non d'après l'envie d'ajouter.

1. **Lister les tâches**, pas les fonctions : ce que fait un planificateur du supérieur dans sa semaine (déplacer une séance, trouver une salle, remplacer un enseignant absent, placer ce qui reste, publier). La liste se vérifie en entretien avec deux ou trois planificateurs, sur données fictives.
2. **Noter chaque tâche** sur deux axes. Fréquence : chaque jour, chaque semaine, chaque semestre, chaque année. Importance : sans elle le travail s'arrête, il ralentit, ou c'est du confort. Source : NN/g recommande de fonder ce partage sur l'analyse des tâches et la fréquence d'usage ([divulgation progressive](https://www.nngroup.com/articles/progressive-disclosure/)).
3. **Trois places, deux niveaux** :
   - fréquente et importante : visible dans le studio (niveau 1) ;
   - rare ou de confort : dans « Plus », au clic droit et dans la palette (niveau 2) ;
   - réglage de l'année : hors du studio (Configuration, Règles).
   Jamais un troisième niveau.
4. **Un plafond de commandes visibles**, fixé par le chef (question 6). Une fonction n'entre au niveau 1 qu'en remplaçant une autre, ou si un test le justifie.
5. **Des valeurs par défaut utiles** : le studio s'ouvre sur la dernière vue regardée (même groupe, même semaine) ; « Déplacer vers… » propose d'abord les créneaux possibles ; rien n'est demandé que le système sait déjà (WCAG 3.3.7, EP-5).
6. **Tester par vagues de cinq personnes**, sur des tâches chronométrées (EP-17), avant d'ajouter une fonction ([NN/g, cinq utilisateurs](https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/)).

Classement proposé pour EDT-09, **à vérifier par l'étape 1 de la méthode** :

| Niveau | Commandes |
|---|---|
| 1, visible | changer de vue (groupe, enseignant, salle) ; semaine précédente et suivante ; déplacer une séance (glisser ou « Déplacer vers… ») ; annuler et refaire ; « À placer » avec son compte ; publier |
| 2, à un geste | verrouiller ; réarranger autour ; échanger deux séances ; changer de salle ; historique ; imprimer et exporter ; comparer à la version publiée |
| Hors studio | règles et préférences ; créneaux ; salles ; données des enseignants et des groupes ; génération complète |

## 12. Écarts avec ce qui existe

| Où | Ce qui existe | Ce que disent les sources | Proposition |
|---|---|---|---|
| DESIGN.md | Thème d'avant la charte : Barlow Condensed, capitales espacées, focus orange, cibles de 40 px, rayons de 2 à 6 px, aucune ombre, photos et couleurs de l'école pilote | UIX-10b (fusionnée le 21 nov.) a retiré Barlow et posé un seul thème tiré de la charte : Inter, casse normale, 44 px, focus bleu de 3 px, rayons de 8 à 32 px, ombres. Le dépôt public ne nomme aucune école (UIX-01) | Réécrire DESIGN.md d'après la charte, ou le réduire à un renvoi (question 2) |
| DESIGN.md, règle des capitales | « Condensed Caps Rule » pour en-têtes, boutons, onglets, statuts | GOV.UK, NHS : capitales moins lisibles ; l'arabe n'en a pas | Casse normale, ce que fait déjà `composantsCharte.js` |
| DESIGN.md, « Don't » | Pas de tableau de bord de cartes de chiffres | UIX-11 (validée) en a fait un, chaque chiffre avec sa période | Retirer la règle ; celle d'UIX-11 prime |
| Conflits (`pages/gestion/Conflits.jsx`) | Camembert dont les catégories prennent les couleurs d'état (salle en rouge, enseignant en orange) | Les couleurs d'état ne servent qu'aux états (DESIGN.md lui-même) ; la couleur ne porte pas seule l'information (1.4.1) | À reprendre avec UIX-06d : barres étiquetées, couleurs neutres |
| Confirmations | Trois `window.confirm` (appel hors ligne, déconnexion) malgré `ConfirmationContext` | NN/g : une confirmation nomme l'objet et la conséquence, avec des boutons-verbes | Passer par la fenêtre commune |
| Boutons-icônes | 110 `IconButton`, des infobulles dans 18 fichiers | Libellé visible ; le survol ne suffit pas | Relevé à faire (UIX-03) ; règle RI-05 pour le code nouveau |
| Sens de lecture | 133 styles physiques dans 81 fichiers (module UIX) | Propriétés logiques | Aucun ajout ; reprise avec UIX-04 |
| Police | Inter seule dans la charte | Inter n'a pas les glyphes arabes | Une police arabe dans la pile, avant UIX-04 (question 9) |
| Emploi du temps | FullCalendar en lecture seule (`EnhancedTimetable.jsx`, aucun `editable`) | 2.5.7 dès qu'on y ajoute le glisser | EDT-09 conçoit l'autre voie avec le glisser, pas après |
| Brouillon de la Configuration | La garde avant de quitter ne couvre que la fermeture de l'onglet (ADM-02b) | Nielsen 3 : sortie sans perte | Le studio aura des brouillons : la question du routeur de données revient (question 5) |
| `ViolationsDialog` | Liste les règles enfreintes, forçage justifié | EP-4 : au moins une solution proposée | La solution vient avec P-90 et l'évaluateur de MOT-13 |

## 13. Où les sources se contredisent, et ce que je propose

| Sujet | Les positions | Proposition |
|---|---|---|
| Taille des cibles | WCAG 2.5.8 : 24 px (AA) ; WCAG 2.5.5 : 44 px (AAA) ; Apple : 44 points ; Android : 48 dp | 44 px pour toute action principale et tout le tactile ; 24 px au moins, avec espacement, pour les cellules denses du studio à la souris |
| Temps de réponse | NN/g : 0,1 s pour la manipulation directe ; Doherty : 400 ms | Les deux : le geste suit en moins de 0,1 s (local) ; le verdict arrive en moins de 400 ms ; au-delà, un indicateur |
| Confirmer ou annuler | Confirmer protège ; l'habitude rend la confirmation inutile (NN/g, Raskin) | Annuler par défaut ; confirmer seulement l'irréversible : publier, supprimer une version, envoyer des notifications |
| Combien de choix | Miller (7), Cowan (4), lawsofux : ne pas s'en servir comme limite | Aucun chiffre magique ; un plafond fixé par le chef et vérifié en test (question 6) |
| Densité | Refactoring UI : beaucoup d'espace ; un planificateur veut voir sa semaine entière | Densité fixe par surface : serrée dans le studio, aérée côté étudiant ; pas de réglage de densité au départ |
| Glisser au doigt | Le chef veut déplacer « au doigt » ; NN/g : seulement si les tests le montrent | Toucher puis toucher sur téléphone ; glisser sur tablette et ordinateur, après test |
| Icônes en droite à gauche | Wikimedia inverse les icônes de lecture et les coches ; Adobe et Microsoft non | Ne pas inverser horloge, lecture, coches ; inverser les flèches de navigation |
| Ombres | DESIGN.md : aucune ombre ; Refactoring UI et la charte : ombres pour l'élévation | La charte prime (validée par le chef le 18 nov.) |

## 14. Questions au chef

1. **Valider `docs/plan/regles-interface.md`** comme règle de toute PR d'interface (site, mobile, vitrine, jeux, Studio quiz) ? *Proposition* : oui ; les règles marquées « bloquante » arrêtent une PR, les autres se signalent.
2. **DESIGN.md** : le réécrire d'après la charte ou le réduire à un renvoi vers `shared/charte/README.md` et ces règles ? *Proposition* : le réduire à un renvoi, et retirer le nom et les photos de l'école pilote (S, fonction UIX).
3. **Cibles** : 44 px partout, et 24 px au moins pour les cellules denses du studio à la souris ? *Proposition* : oui.
4. **Verdict dans le navigateur** : le studio calcule le verdict immédiat sur les données chargées, et le serveur confirme à l'enregistrement ? *Proposition* : oui ; c'est la seule façon de tenir 400 ms sur la connexion lente d'EP-18. Le serveur garde le dernier mot (EP-14).
5. **Brouillon et publication** : les déplacements du studio vont dans un brouillon, publié d'un coup avec un résumé ? *Proposition* : oui ; une seule notification par personne à la publication.
6. **Plafond de commandes visibles** dans la barre du studio ? *Proposition* : 5 au départ, chiffre remis en cause par le premier test ; le reste dans « Plus », au clic droit et dans la palette.
7. **Glisser au doigt** : seulement sur tablette et ordinateur, toucher puis toucher sur téléphone ? *Proposition* : oui, jusqu'à un test.
8. **Mesurer l'usage des commandes** pour la méthode du § 11 : compter, dans la base de l'école et sans aucun envoi au dehors (EP-13), combien de fois chaque commande sert ? *Proposition* : non au départ ; les tests de cinq personnes suffisent. À reprendre si le chef veut des chiffres réels.
9. **Police arabe** : laquelle ajouter à la pile de la charte ? *Proposition* : une police libre de la famille Noto ou IBM Plex en arabe, choisie et mesurée (poids, EP-19) dans UIX-04.
10. **Chiffres en arabe** : chiffres occidentaux (0-9) ou arabes orientaux ? *Proposition* : occidentaux, d'usage courant au Maroc ; à confirmer par le chef.
11. **Tests utilisateurs** : qui recrute les cinq planificateurs d'une vague ? *Proposition* : le chef, parmi les écoles contactées, sur données fictives.

## 15. Sources (lues le 5 décembre 2026, sauf mention)

- Heuristiques : [NN/g, 10 heuristiques](https://www.nngroup.com/articles/ten-usability-heuristics/) ; [Shneiderman, 8 règles d'or](https://www.cs.umd.edu/users/ben/goldenrules.html) ; [Bastien et Scapin, RT-0156, HAL](https://inria.hal.science/inria-00070012) (critères vérifiés par des supports de cours, rapport non relu en entier) ; [ISO 9241-110:2020](https://www.iso.org/standard/75258.html) (page de la norme seulement).
- Lois : [lawsofux.com](https://lawsofux.com/) et ses pages citées au § 1 ; [Cowan, 2001](https://doi.org/10.1017/S0140525X01003922) (non lu, référence connue) ; [Norman, signifiants](https://jnd.org/signifiers-not-affordances/).
- Livres (non relus en entier) : Norman, *The Design of Everyday Things* ; Krug, [*Don't Make Me Think*](https://sensible.com/dont-make-me-think/) ; Yablonski, *Laws of UX* ; Wathan et Schoger, [*Refactoring UI*](https://www.refactoringui.com/) ; Cooper, [*About Face*](https://www.wiley.com/en-us/About+Face%3A+The+Essentials+of+Interaction+Design%2C+4th+Edition-p-9781118766576) (« intermédiaires perpétuels » vérifié par des résumés secondaires) ; Tidwell, [*Designing Interfaces*](https://www.oreilly.com/library/view/designing-interfaces-3rd/9781492051954/) ; Raskin, *The Humane Interface*.
- Accessibilité : [WCAG 2.2](https://www.w3.org/TR/WCAG22/) ; compréhension de [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), [2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) ; [APG, grille](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) ; [RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/).
- Contenu, formulaires : [GOV.UK, messages d'erreur](https://design-system.service.gov.uk/components/error-message/) ; [GOV.UK, pages de question](https://design-system.service.gov.uk/patterns/question-pages/) ; [GOV.UK, écrire pour GOV.UK](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) (capitales, via résumé de recherche) ; [NHS, mise en forme](https://service-manual.nhs.uk/content/formatting-and-punctuation) ; [NN/g, messages d'erreur](https://www.nngroup.com/articles/error-message-guidelines/) ; [NN/g, confirmations](https://www.nngroup.com/articles/confirmation-dialog/) ; [NN/g, icônes](https://www.nngroup.com/articles/icon-usability/) ; [NN/g, états vides](https://www.nngroup.com/articles/empty-state-interface-design/) ; [Baymard, validation en ligne](https://baymard.com/blog/inline-form-validation).
- Performance : [NN/g, trois limites](https://www.nngroup.com/articles/response-times-3-important-limits/) ; [NN/g, squelettes](https://www.nngroup.com/articles/skeleton-screens/) ; [Doherty](https://lawsofux.com/doherty-threshold/).
- Tactile et droite à gauche : [Apple, conseils](https://developer.apple.com/design/tips/) ; [Android, taille des cibles](https://support.google.com/accessibility/android/answer/7101858) ; [Material, bidirectionnalité](https://m1.material.io/usability/bidirectionality.html) ; [Adobe Spectrum](https://spectrum.adobe.com/page/bi-directionality/) ; [W3C i18n, dir](https://www.w3.org/International/questions/qa-html-dir) ; [W3C, mise en page de l'arabe](https://www.w3.org/TR/alreq/). Les pages d'Apple HIG et de Material 3 n'ont pas pu être lues (JavaScript).
- Planification : [NN/g, glisser-déposer](https://www.nngroup.com/articles/drag-drop/) ; [Atlassian, glisser-déposer](https://atlassian.design/components/pragmatic-drag-and-drop/design-guidelines) ; [Untis, placer des heures](https://webhelp.untis.at/HTML/WebHelp/uk/untis/stunden_verplanenke.htm) ; [aide d'aSc](https://help.edupage.org/?p=u1/u3) (intitulés ; le contenu des articles vient de résumés de recherche) ; [Index Education EDT, guide pratique 2022](https://tele3.index-education.com/telechargement/edt/v2022.0/pdf/Guide-Pratique-EDT-FR-2022.pdf) (table des matières seulement ; le site d'aide a refusé la connexion) ; [Google Agenda, raccourcis](https://support.google.com/calendar/answer/37034) ; [Linear, navigation](https://linear.app/enablement/guide/navigating-linear) ; [Notion Calendar, raccourcis](https://www.notion.com/help/notion-calendar-keyboard-shortcuts) ; [étude 16](16-planificateurs-nos-prime-qb365.md) pour nOS, Prime et QB365.
- Planner : DESIGN.md ; [shared/charte/README.md](../../shared/charte/README.md) ; [UIX-10](../conception/interface/uix-10-charte-commune.md) ; [UIX-05](../conception/interface/uix-05-ton-messages.md) ; [module UIX](../plan/modules/UIX-interface.md) ; exigences EP-2 à EP-19 ([README du plan](../plan/README.md), § 6) ; `frontend/src` lu le 5 décembre.
