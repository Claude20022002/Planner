# MOB-ab-c · Lot 13r : le PDF d'un projet suit la règle réseau de l'affiche (13i) — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | constat à l'émulateur du 14 déc. (écart 3 : sur Wi-Fi, le PDF d'un projet attend un appui) ; décision du chef, relayée par le coordinateur le même jour |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance |
| Rédigé | le 2026-12-14, session Claude, sur `5f42fbb0` |
| **Validé** | coordinateur, 14 déc. : les quatre propositions du § 5 retenues, avec la condition du § 6 |

## 1. Objet et critère de « terminé »

Quand l'étudiant ouvre la pièce d'un projet, l'écran Document applique la règle réseau du 13i : **Wi-Fi (ou câble) : le téléchargement part tout seul** ; **données mobiles : le bouton « Télécharger (poids) » reste**, sauf si « Toujours télécharger les pièces jointes » est coché dans le Compte ; **hors réseau : le bouton reste** (le téléchargement échouerait).

**Terminé quand :**
- sur Wi-Fi, ouvrir une pièce de projet lance le téléchargement, avec sa barre et « Annuler », puis ouvre la lecture comme le bouton le fait ;
- sur données mobiles, réglage éteint : rien ne part, le bouton est là ;
- sur données mobiles, réglage allumé : le téléchargement part ;
- une annulation ou un échec laisse le bouton et ne relance rien tout seul (la reprise se fait à l'appui, par le `.part` gardé) ;
- une pièce déjà sur le téléphone ne se retélécharge pas ;
- les autres sources de l'écran (annonce, événement, support, devoir, bibliothèque, local) sont inchangées ;
- tests des suites touchées (`-w 2`) et lint verts ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 14 déc.)

**`apercu/reseau.js`** (13i) : `modeTelechargement(etat, toujours)` rend `'auto'` ou `'appui'` ; `useModeTelechargement()` le lit une fois à l'ouverture (`null` tant que le réseau n'est pas lu). Aucun réseau (`NONE`) : `'appui'`. Réglage allumé : `'auto'`. Sinon `WIFI` et `ETHERNET` : `'auto'`, tout le reste (cellulaire, inconnu) : `'appui'`. Il sert déjà à `AfficheGardee` (affiche d'événement et d'annonce) et à l'écran d'une annonce.

**`app/apercu.jsx`** (217 lignes) : l'écran Document. Pour `source === 'projet'` : `copieFichierProjet` (copie déjà là), `telechargerFichierProjet` (moteur de reprise, `.part`, barre, `annuler`, `interrompre`). Le téléchargement ne part qu'à l'appui du bouton (`ouvrir` → `telecharger`), qui ouvre ensuite la lecture (`montrer`).

**Constat à l'émulateur** : sur Wi-Fi, le PDF de 4,0 Mo n'est pas parti tout seul ; sur coupure, la reprise à l'octet 1 405 755 a fonctionné.

## 3. Ce qui change

### 3.1 `app/apercu.jsx` seul (une quinzaine de lignes)
- `const mode = useModeTelechargement();`
- un effet : si `source === 'projet'`, `mode === 'auto'`, pas de copie (`fichier` nul), taille connue, pas d'erreur et pas encore tenté pour cette pièce (`useRef` sur `source:id:rang`), alors `telecharger()`. Il se tente une fois par ouverture de l'écran : annuler ou échouer laisse le bouton.
- `mode` encore `null` : le bouton s'affiche comme aujourd'hui ; si la lecture du réseau rend `'auto'` un instant après, le téléchargement part.
- Aucun changement pour les autres sources : la condition porte sur `source === 'projet'` (question 1).
- L'écran passe d'environ 217 à 232 lignes : il reste sous les 300 lignes d'un fichier ; le contrôleur de 200 lignes ne s'applique pas à un écran de présentation, mais la logique de téléchargement pourra sortir dans un hook au prochain lot qui touche cet écran.

### 3.2 Textes
Aucun texte neuf : le bouton, la barre et « Annuler » existent.

### 3.3 Tests
**`apercu-projet-reseau.test.js`** (neuf, écran monté avec `telechargerFichierProjet` et `useModeTelechargement` doublés, comme `projets-ecrans.test.js`) :
- Wi-Fi (`'auto'`) : le téléchargement part à l'ouverture, une fois, et la lecture s'ouvre ;
- données mobiles (`'appui'`) : rien ne part, le bouton « Télécharger (4,0 Mo) » est là, un appui lance le téléchargement ;
- mode d'abord `null`, puis `'auto'` : le téléchargement part à ce moment ;
- annulation : le bouton revient, aucun nouveau départ tout seul ;
- échec : message d'erreur et bouton, aucun nouveau départ ;
- copie déjà là : pas de téléchargement ;
- une autre source (bibliothèque) avec `'auto'` : rien ne part tout seul.

La règle réseau elle-même (`'auto'` pour Wi-Fi, réglage, hors réseau) est déjà couverte par les tests de `reseau.js` (13i).

## 4. Hors périmètre
Serveur ; la fiche du projet (elle ne télécharge rien au chargement : seul l'écran Document le fait) ; les autres sources de l'écran Document ; la reprise elle-même (déjà vérifiée à l'émulateur).

## 5. Questions, avec ma proposition

| N° | Question | Proposition |
|---|---|---|
| 1 | Seulement les pièces de projet, ou aussi les supports de cours, devoirs, pièces d'événement ? | Seulement les projets, comme demandé. Les autres sources se décident dans un lot à part si le chef le veut. |
| 2 | Où part le téléchargement : à l'ouverture de l'écran Document (après le toucher de la pièce), ou dès l'ouverture de la fiche du projet pour toutes les pièces ? | À l'ouverture de l'écran Document : l'étudiant a déjà choisi la pièce, et la fiche ne télécharge pas des PDF qu'il n'ouvrira peut-être pas. |
| 3 | Une fois téléchargé sur Wi-Fi, la lecture s'ouvre-t-elle toute seule ? | Oui, comme après l'appui du bouton : l'étudiant a touché la pièce pour la lire. |
| 4 | Annulation ou échec : relancer tout seul ? | Non : le bouton reste, la reprise se fait à l'appui (le `.part` est gardé). |

## 6. Condition du coordinateur : plafond de taille

Le coordinateur demande que le PDF de projet suive aussi un éventuel plafond de taille de la règle du 13i. Lu le 14 déc. dans `apercu/reseau.js`, `ui/AfficheGardee.jsx` et l'écran d'une annonce : **la règle du 13i n'a aucun plafond de taille** (seuls comptent le réseau et le réglage « Toujours télécharger »). Le PDF de projet n'en reçoit donc pas non plus, quel que soit son poids (4,0 Mo à l'émulateur). Point à reporter dans la fiche de session ; si le chef veut un plafond, il vaudrait pour toutes les pièces, dans un lot à part.
