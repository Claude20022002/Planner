# Session du 6 décembre 2026 · COU-04 · Écrans web

| | |
|---|---|
| Fait par | Codex |
| Chantier | COU |
| Branche | `feat/cou-04-questions-classe` |
| Copie de livraison | `..\travaux-planner\cou-04-web-codex` |
| Base | `5353e314`, serveur de l’étape 2 publié dans #392 |
| Écrans web | `c5525337` |
| Focus et tests navigateur | `ff268e90` |

## Objectif

Réaliser la partie web de l’étape 3 [visée par le chef](../conception/espace-de-cours/cou-04-questions-classe.md#9-étapes-de-livraison). La [fiche du serveur](2026-12-06-feat-cou-04-questions-classe.md#contrat-pour-létape-3) fixe le contrat. Le coordinateur a prévu l’entrée mobile après la reprise N3 par Cursor.

## Fait

- Le cours vérifie le même garde que le catalogue étudiant qui renseigne `questions_actives`. Quand la classe est autorisée, il ouvre la liste de 20 fils, ses filtres et son curseur. Le retour au fil passe par `?onglet=questions&fil=…` et le retour à la liste conserve le filtre.
- Une relecture précède chaque publication. Le navigateur crée la référence au geste de publication. Après une coupure, il garde le brouillon dans l’écran ouvert, revérifie l’accès puis lit le reçu. Un reçu absent rend la publication de nouveau possible après relecture, avec une autre référence. Un 409 pendant la réponse conserve le texte et actualise le fil.
- Les actions de retrait et de signalement sont à côté de la question ou de la réponse concernée. La modération utilise le couple de chaque signalement et la version fournie par le serveur, y compris `null` pour la première décision. L’interface expose « Annuler » quand le serveur autorise l’annulation.
- Les avis et libellés COU-04 sont en français, anglais et arabe. Le panneau arabe est en RTL, avec les textes libres isolés du sens de lecture. L’avis indique le public, l’identité, la durée de conservation et le recours auprès de l’établissement. Les textes des autres surfaces restent soumis à leurs dictionnaires actuels.

## Vérifications

- `npm run test:unit` réussit avec **240/240 tests**. La régression compare les clés et les paramètres des trois dictionnaires.
- ESLint ciblé passe avec le seul avertissement de longueur déjà présent dans `services/api.js`. Tous les nouveaux fichiers font au plus 300 lignes. Le contrôle du diff ne rapporte aucune propriété CSS physique gauche/droite.
- `npm run build` et mesures de poids. Le build final réussit en 2 min 08 s. Fichiers chargés à la demande, tailles brutes puis gzip. `QuestionsClasse` 8 733 / 3 218 octets, `ModerationQuestions` 4 644 / 1 994 octets et `ListeQuestions` partagé 2 274 / 1 121 octets. Total gzip de 6 333 octets. Le morceau existant `EspaceClasse` qui porte l’entrée pèse 12 305 octets gzip.
- Playwright avec Chromium, sur le build de production et un contrat HTTP fictif. **9/9 tests** en 1,1 min. Ils couvrent les coupures avant et après réception, le reçu de réponse, le 409, la pagination et le retour du focus, le RTL à 320 px, le groupe frère et la modération. Le panneau s’ouvre en **1 058 ms** depuis le cours déjà chargé, sur un essai à 400 kbit/s et 400 ms de latence simulés. Cette mesure utilise le vrai chargement des fichiers statiques et une API interceptée.

Depuis `frontend`, après le build, utiliser Chromium de Playwright ou poser `COU_04_NAVIGATEUR=chrome` pour Chrome installé. Poser `COU_04_RESEAU_LENT=1` pour jouer la mesure. Commande PowerShell pour Chrome installé.

```powershell
npm run build
$env:COU_04_NAVIGATEUR = 'chrome'
$env:COU_04_RESEAU_LENT = '1'
node node_modules/@playwright/test/cli.js test --config tests/questionsClasse/playwright.config.cjs
```

## Grille d’interface

| N° | Contrôle et preuve |
|---|---|
| 1 | Action principale « Poser une question » dans la liste, « Relire » puis « Publier » dans le formulaire, et décision de visibilité dans le détail du signalement. |
| 2 | Boutons et champs natifs MUI, filtres radio commandables par les flèches. Focus vers le panneau à l’ouverture, retour au bouton d’origine après fermeture du fil, retour au déclencheur après fermeture d’un signalement. Les actions secondaires restent accessibles au clavier. |
| 3 | Cinq vérifications axe-core sans violation WCAG A ou AA relevée sur le périmètre du panneau. Liste, relecture, fil arabe, signalement et détail de modération. Recette jouée avec l’API simulée. |
| 4 | Les actions sont libellées. Chaque statut et décision a un texte visible. Les annonces de publication, de retrait et de signalement utilisent un statut lisible par le lecteur d’écran. |
| 5 | Les boutons et options COU-04 ont une hauteur minimale de 44 px. |
| 6 | Toutes les actions sont accessibles par bouton, lien ou formulaire. |
| 7 | La relecture précède un envoi. Le retrait irréversible est confirmé avec sa conséquence. Les décisions de modération réversibles offrent « Annuler » quand leur version le permet. |
| 8 | Indicateur de chargement, erreur avec action, classe vide et filtre sans résultat ont des états distincts. |
| 9 | Le brouillon reste dans l’écran après une coupure ou un 409. L’écran indique comment vérifier l’envoi, réessayer après un refus récupérable ou revenir à la liste. |
| 10 | Dictionnaires FR/EN/AR propres à COU-04, tournures de l’école et vérification automatisée des clés. |
| 11 | Les lectures et écritures présentent une progression indéterminée et un bouton « Arrêter ». L’arrêt d’une publication dont le résultat peut être arrivé mène à une vérification de reçu. |
| 12 | Les panneaux empilent le contenu et renvoient les actions à la ligne. Le rendu à 320 px est testé. La vérification à 200 % et l’essai tactile sur un appareil réel restent à faire. |
| 13 | Propriétés logiques, `dir="auto"` sur les textes saisis, `bdi` sur les noms et le groupe. Le test ouvre et consulte le panneau sous `dir="rtl"` en arabe. |
| 14 | Poids gzip des morceaux et temps de la recette figurent dans « Vérifications ». |

## Questions et état laissé

1. **Coordinateur.** Autoriser un ajout d’entrée dans `MesClasses.jsx` pour le responsable sans affectation, comme le prévoit le plan. Proposition. Y relier la file existante après succès du garde de modération. Le périmètre reçu autorisait l’entrée dans l’écran du cours.
2. **Coordinateur et chef.** Confirmer où le pilote fournit le contact de recours de l’établissement. Proposition. L’école fournit le contact validé et son emplacement est confirmé avant ouverture. Le serveur 0104 ne le renvoie pas avec les capacités et le texte actuel oriente vers l’établissement.
3. **Coordinateur.** Rejouer le parcours sur l’API MySQL réelle, joindre l’entrée mobile et compléter TalkBack, zoom 200 %, tactile sur appareil, reprise papier et projection. Les affectations et la séparation entre groupes ont déjà été vérifiées côté serveur à l’étape 2.
4. **Chef.** Publier la suite web après arbitrage de la file de modération et vérification des prérequis, en respectant l’ordre #390 puis #392. Décider de l’activation après la recette et la validation d’ouverture par l’école.

## Import local et publication

Depuis le dépôt principal, le coordinateur vérifie et importe la référence.

```powershell
$paquetCou04 = (Resolve-Path '..\travaux-planner\boites\codex\sortie\2026-12-06-cou-04-etape-3-web.bundle').Path
git bundle verify $paquetCou04
git fetch --no-tags $paquetCou04 refs/codex/cou-04-etape-3:refs/codex/cou-04-etape-3
```

Commande de publication réservée au chef, depuis le dépôt où la référence a été importée, après vérification de la branche cible.

```powershell
git push origin refs/codex/cou-04-etape-3:refs/heads/feat/cou-04-questions-classe
```

## Prompt de reprise

```text
Tu reprends COU-04, étape 3, branche feat/cou-04-questions-classe.
Lis AGENTS.md, docs/plan/suivi.md, la conception COU-04, la boîte Codex
et cette fiche. La partie web est dans refs/codex/cou-04-etape-3 sur
5353e314. Importe le bundle puis rejoue les tests navigateur et MySQL.
Le lien web du cours utilise ?onglet=questions. Le coordinateur doit
trancher l’entrée Signalements dans Mes classes pour un responsable
sans affectation. Valide le contact de recours du pilote et reprends
l’entrée mobile après N3, puis termine le parcours et la recette.
Le chef publie et décide de l’activation. Le coordinateur tient suivi.md.
```
