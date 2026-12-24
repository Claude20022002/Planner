# VIT-30 · La page du module Planification, dans l'ordre du modèle — conception (plan court)

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · chantier ouvert le 2026-12-05 |
| Branche | `feat/vit-30-page-planification`, depuis `origin/feat/vit-29c-captures-pages` (`c9706ac0`) |
| Rédigé par | Whissy, avec Claude Code (Opus 5.5), le 2026-12-06 |
| Mission | `docs/plan/missions/vit-30.md` et issue #396 ; comparaison `docs/conception/vitrine/comparaison-vitrine-planification.md` (branche `doc/etude-planificateurs`) |
| **Validé** | par le coordinateur le 2026-12-06 (`ee6b4cda`, #396), fonction M sans migration ni sécurité ; réponses au § 3 |

## 1. Objet et critère de « terminé »

La page « Emploi du temps » devient « Planification ». Elle suit l'ordre du modèle : le problème, la démonstration, les preuves. Les textes, la charte et les règles restent les nôtres, et rien n'est copié. Elle traite les écarts P1, P2, P4, P6 et P8 de la comparaison, et l'ancienne adresse est redirigée.

**Terminé quand :**
- la page se lit dans l'ordre du § 4.1, en français et en anglais ;
- chaque phrase de P1 et de P4 a sa preuve au § 4.3 ;
- `npm run test:unit`, le test des liens, `npm run test:poids` et `node scripts/verifier-neutre.mjs` passent, ainsi que le parcours axe-core à 390 px et à 1 440 px ;
- les captures de la page entière, à 1 440 px et à 390 px, sont jointes à la PR.

## 2. Ce qui existe

Mesuré sur `c9706ac0`, après `astro build`.

- **Page** : `vitrine/src/pages/[lang]/applications/emploi-du-temps.astro`. Elle a 14 sections (comparaison, § 2) et pèse **201 210 octets** transférés (`fr`), pour un seuil de **204 800 octets**.
- **Poids, par ressource** :

  | Ressource | Octets |
  |---|---:|
  | Police Inter (latin) | 48 256 |
  | `captures/semaine-groupe/fr-1440.webp` | 30 606 |
  | Les 5 images d'attente des boucles (`videos/boucles/emploi-du-temps/*.webp`) | 57 134 |
  | HTML | 18 761 |
  | Logo `planning.webp` | 14 400 |
  | `captures/report-valide/fr-720.webp` (section Report de l'accueil) | 9 698 |
  | Images du guide qui ne servent qu'au guide : `guide-grille-fr.webp` et `guide-mois-fr.webp` | 14 200 |
  | Scripts et CSS | environ 8 000 |

- **Le calcul du poids** (`scripts/verifier-poids-ep19.mjs`) compte toute image présente dans le HTML, avec le candidat le plus lourd de son `srcset`, même si elle est cachée. Il ne compte pas une image qu'un script insère.
- **Gabarit** : `components/applications/PageModule.astro`. L'ordre est le suivant : actions (`<slot>`), `guide`, Fonctionnalités, Équipement, « Pour qui », Autres modules, puis `faq`. **Seule cette page remplit les emplacements `guide` et `faq`.**
- **Onglets** : `components/accueil/ComparatifInteractif.astro` sert déjà de modèle. Il rend le balisage au build, et un petit script fait les onglets. Les flèches du clavier marchent, le mouvement réduit est respecté et la page reste lisible sans JavaScript.
- **Nom et adresse** :
  - le segment `emploi-du-temps` vient de `src/donnees/modules.js` (ligne 15) ;
  - le nom affiché vient de `modules.json` (`noms.emploiDuTemps`) et de `commun.json` (menu) ;
  - `astro.config.mjs` (`RENVOIS`) renvoie déjà `/<langue>/emploi-du-temps/` vers `/<langue>/applications/emploi-du-temps/`, par une page de renvoi sans script.
- **Captures du supérieur** (VIT-29b) : le script `vitrine/scripts/captures/prendre-superieur.mjs` prend sept écrans. Aucun ne montre les campus ni les vacataires. Le frontend a les écrans `/gestion/campus` (`ListeCampus`, `TempsTrajet`) et `/disponibilites` (vacataires).
- **FAQ** : trois questions, dans `presentation-emploi-du-temps.json`.

## 3. Questions et propositions

| N° | Question | Proposition | Réponse du coordinateur (6 déc.) | Bloque |
|---|---|---|---|---|
| 1 | **Le nom en anglais** | « Scheduling » : c'est l'action, comme « Planification ». « Planning » prête à confusion avec le logo `planning` et avec le sens de « prévoir » | oui | oui |
| 2 | **La nouvelle adresse** | `/fr/applications/planification/` et `/en/applications/planification/` : un seul segment pour toutes les langues, comme aujourd'hui. Les deux anciennes adresses (`/<langue>/applications/emploi-du-temps/` et `/<langue>/emploi-du-temps/`) mènent **directement** à la nouvelle, sans renvoi en chaîne | oui, par `redirects` d'`astro.config.mjs` ; `nginx.conf` ne change pas (un vrai 301 reste au chef) | oui |
| 3 | **La clé interne** `emploiDuTemps` et les noms de fichiers (`emploi-du-temps.json`, `presentation-emploi-du-temps.json`, `videos/boucles/emploi-du-temps/`, `captures/emploi-du-temps/`) | **On les garde.** Seuls le nom affiché et le segment changent. Renommer la clé toucherait les boucles, leur empreinte, les captures et d'autres modules (`comparatif.js`, `DemonstrationModule.astro`) pour aucun gain visible. Un commentaire dans `modules.js` dit pourquoi la clé reste | oui | non |
| 4 | **Où le nom change** | Partout où il nomme le module : `modules.json`, `commun.json` (menu), le titre et le surtitre de la page, `accueil.json` (`emploi.surtitre`), la carte de `direction.json` et de `enseignants.json` qui mène à la page. **Le nom ne change pas** là où il désigne l'application dans Planner (`accueil.json` · `illustrations.applications`, `fonctionnalites.json` · `applications.planning`) : ces écrans montrent le Planner d'aujourd'hui, et ils changeront quand ADM-01 renommera l'application. Le mot « emploi du temps » reste quand il désigne la grille des séances | oui ; le nom de l'application dans Planner changera avec ADM-01 | oui |
| 5 | **Le chiffre de P1** | **Pas de chiffre dans la section du problème.** Le seul chiffre mesuré est une durée de calcul : de 86 à 100 s pour 84 séances, sur deux campus, avec des données fictives, sur un poste et non sur le serveur (`mesures.md`, série du 21 nov.). Il décrit le calcul, pas le coût du travail à la main. Proposition : le citer dans « Comment le calcul fonctionne », sous la forme « Sur une semaine fictive de 84 séances et deux campus, le calcul a pris moins de deux minutes », avec un lien vers `mesures.md` ; ou ne pas le citer du tout, au choix du coordinateur | **aucun chiffre**, ni dans le problème ni dans « Comment le calcul fonctionne » : mesure faite sur un poste et sur 84 séances, elle ne dit pas ce qu'un établissement verrait. Les chiffres viendront avec P3 | oui |
| 6 | **Les onglets de P6 et le seuil EP-19** | Le premier onglet (« CM, TD et TP ») reprend la capture `semaine-groupe`, déjà sur la page : il ne coûte rien. Les captures des onglets 2 et 3 ne sont **pas dans le HTML**. Le script des onglets insère leur `<img srcset>` à la première ouverture de l'onglet, ce qui en fait un média lancé à la demande (EP-19 l'exclut, comme les vidéos). Sans JavaScript, les trois onglets s'affichent l'un sous l'autre, et seul le premier a sa capture | oui. La PR donne le poids au premier chargement **et** celui des deux captures chargées à l'ouverture ; l'insertion passe sous la CSP construite (`nginx/generer-csp.py`), sans `data:` ni script en ligne | oui |
| 7 | **De nouvelles captures pour P6** | Deux écrans de plus pour le script de VIT-29b : **la liste des campus et leurs temps de trajet** (`/gestion/campus`), et **les disponibilités d'un vacataire** (`/disponibilites`), avec des données fictives, en FR et en EN, à 1 440 px et à 720 px. Cela demande de modifier `vitrine/scripts/captures/` (`ecrans-attendus.mjs`, `donnees-superieur.mjs`, `prendre-superieur.mjs`), **hors du périmètre** de la fiche de mission : je demande l'accord | accord : périmètre étendu à `vitrine/scripts/captures/` pour ces deux écrans seulement, données fictives | oui |
| 8 | **La section « Report »** (reprise de l'accueil) et les six cartes « Après le calcul », absentes de l'ordre de P2 | **Retirer « Report »** de la page : la quatrième boucle, « Demander le report d'une séance », montre déjà le même geste. Cela libère 9 698 octets. **Garder les six cartes**, en version courte, après les refus : elles disent ce qui est vrai aujourd'hui (versions, publication, PDF, agenda). La correction après le calcul (P5) attend EDT-09 | oui ; « Report » reste sur l'accueil | oui |
| 9 | **Le guide fusionné avec les boucles** (P2) | Chaque étape du guide devient une ligne du texte de la boucle qu'elle décrit : les étapes 1 et 2 vont au calcul, l'étape 3 au rapport, les étapes 4 et 5 à la publication, l'étape 6 sous la publication. Les deux images propres au guide (`guide-grille`, `guide-mois`, 14 200 octets) sortent de la page. Le lien « Voir le guide » de l'en-tête mène aux boucles. Les fichiers d'images restent dans `public/` et ne sont plus liés | oui ; `guide-grille` et `guide-mois` sont **supprimées du dépôt** si aucune autre page ne les lie (le test des liens le dit) | oui |
| 10 | **Le gabarit** `PageModule` | L'emplacement `faq` passe **avant** les blocs communs (Fonctionnalités, Équipement, « Pour qui », Autres modules), et l'emplacement `guide` est retiré. Seule cette page les utilise : les autres pages de module **ne changent pas**, et un test le vérifie (même HTML avant et après pour la page Présences) | oui ; le test qui prouve que les autres pages gardent leur rendu fait partie de la PR | non |
| 11 | **Les cinq questions** (P8) | On garde « Les étudiants voient-ils l'emploi du temps dès la fin du calcul ? » et « Que se passe-t-il si certains enseignements restent incomplets ? », qui devient « Toutes les séances seront-elles placées ? ». On ajoute « Peut-on modifier après le calcul ? » (réponse : versions, report, nouveau calcul ; rien sur le studio EDT-09) et « Les données sont-elles protégées ? » (lien vers la page Sécurité). « Un enseignant peut-il déplacer une séance ? » rejoint la réponse sur la modification. Cela fait quatre questions, sous le plafond de cinq. Rien sur le prix (VEN-02) | oui ; la réponse sur la modification ne dit rien d'EDT-09 | non |
| 12 | **L'onglet « Plusieurs campus »** : que montrer à côté de la capture ? | Le temps de trajet entre campus est une règle stricte (`ContraintesEmploiDuTemps.java`, « Temps de trajet entre campus »), et « une journée sur un seul campus » est une règle souple (`PreferencesEmploiDuTemps.java`, `UN_SEUL_CAMPUS`). Deux phrases, chacune avec cette preuve | oui, en mots simples (« règle stricte », « préférence »), sans les noms du code | non |

## 4. Solution

### 4.1 L'ordre de la page

```mermaid
flowchart TD
  A["En-tête : Planification, la promesse « Votre semestre, calculé. » en titre, deux boutons"] --> B["1. Le problème (P1)"]
  B --> C["2. La démonstration : la fiche de séance, puis les quatre boucles avec les étapes du guide (P2)"]
  C --> D["3. Pour le supérieur, en onglets : CM, TD et TP · Plusieurs campus · Vacataires (P6)"]
  D --> E["4. Les règles tenues (section « Le calcul »)"]
  E --> F["5. Les refus expliqués, puis les six cartes « Après le calcul »"]
  F --> G["6. Comment le calcul fonctionne : quatre phrases (P4)"]
  G --> H["7. Questions : quatre (P8)"]
  H --> I["Blocs communs : Fonctionnalités · Selon votre équipement · Pour qui · Un besoin, une application"]
  I --> J["Appel : fin de page"]
```

Les onglets sont placés juste après la démonstration, comme les sections par type d'établissement du modèle. Ils montrent tôt que la page parle d'abord au supérieur.

### 4.2 P1 · Le problème

Trois phrases courtes, sans chiffre (question 5). Elles disent ce que coûte un emploi du temps fait à la main :
- les conflits qu'on ne voit qu'à la rentrée (une salle, un enseignant ou un groupe pris deux fois) ;
- tout à refaire quand une seule disponibilité change ;
- des refus sans raison écrite.

Chacune renvoie à une section de la page qui y répond. Le texte exact sera écrit à l'étape 2 et relu avec le garde des superlatifs.

### 4.3 P4 · Comment le calcul fonctionne, et ses preuves

| Phrase (à écrire) | Ce qu'elle dit | Preuve dans le code |
|---|---|---|
| 1 | Avant le calcul, Planner vérifie vos réglages et la place disponible. Une combinaison impossible est refusée, et le message nomme la règle | `backend/services/generation/timefold/generation.js`, lignes 40 à 43 (`exigerValeursCoherentes`, MOT-03 ; `preparerContraintes`, MOT-13) ; `backend/services/moteur/valeurs/validation.js` |
| 2 | Les règles strictes sont toujours tenues, et les règles souples l'emportent selon leurs poids | `solver/…/contraintes/ContraintesEmploiDuTemps.java` (`ONE_HARD`) ; `PreferencesEmploiDuTemps.java` (`ofSoft`, `POIDS_PAR_DEFAUT`) |
| 3 | Un CM occupe aussi ses TD et ses TP, et le temps de trajet entre campus est compté | `solver/…/domain/Lecon.java`, lignes 20 à 23 (groupes hiérarchiques) et 115 à 120 (`partageGroupe`) ; `ContraintesEmploiDuTemps.java`, ligne 201 (`trajetEntreCampus`) |
| 4 | Chaque séance non placée vient avec sa raison | `backend/services/generation/timefold/rapport.js`, lignes 20 à 27 (`RAISONS`) et 96 à 100 |

Aucun chiffre (question 5) : pas de cinquième phrase. Les phrases disent « règle stricte » et « préférence », sans les noms du code.

### 4.4 P6 · Les onglets

Le nouveau composant `components/presentation/OngletsCas.astro` (environ 120 lignes) reprend le modèle de `ComparatifInteractif` :
- `role="tablist"`, avec les flèches, Début et Fin ;
- un seul onglet ouvert, et le focus visible ;
- un fondu avec `animate` de Motion, coupé si le mouvement réduit est demandé.

Chaque onglet a un titre, deux phrases avec leur preuve et une capture.

| Onglet | Capture | Preuve des phrases |
|---|---|---|
| CM, TD et TP | `semaine-groupe` (déjà publiée) | `Lecon.java` (groupes hiérarchiques) |
| Plusieurs campus | `campus-trajets` (nouvelle, question 7) | `ContraintesEmploiDuTemps.java` (`trajetEntreCampus`) ; `PreferencesEmploiDuTemps.java` (`UN_SEUL_CAMPUS`) |
| Vacataires | `disponibilites-vacataire` (nouvelle, question 7) | `ContraintesEmploiDuTemps.java` (`enseignantIndisponible`) |

Les captures des onglets 2 et 3 sont rangées dans des attributs `data-srcset` et `data-src` du panneau, puis insérées à la première ouverture (question 6). Le script est un fichier servi par le site (pas de script en ligne), et l'insertion n'utilise pas `data:` : elle doit passer sous la CSP construite par `nginx/generer-csp.py`.

### 4.5 Poids prévu (`fr`)

| Changement | Octets |
|---|---:|
| Aujourd'hui | 201 210 |
| Guide fusionné : deux images en moins | −14 200 |
| Section « Report » retirée (capture) | −9 698 |
| Textes ajoutés (P1, P4, onglets, questions), HTML compressé | environ +4 000 |
| Onglets 2 et 3 (chargés à l'ouverture) | 0 |
| **Prévu** | **environ 181 000** |

La valeur réelle est mesurée à chaque étape. La PR donne le poids au premier chargement et celui des deux captures chargées à l'ouverture (question 6).

## 5. Fichiers créés ou modifiés

| Fichier | Créé ou modifié | Rôle |
|---|---|---|
| `vitrine/src/pages/[lang]/applications/emploi-du-temps.astro` → `planification.astro` | renommé et modifié | la page, dans l'ordre du § 4.1 |
| `vitrine/src/components/presentation/OngletsCas.astro` | créé | les onglets de P6 |
| `vitrine/src/components/presentation/SectionActions.astro` | modifié si besoin | les étapes du guide sous chaque boucle |
| `vitrine/src/components/applications/PageModule.astro` | modifié | `faq` avant les blocs communs, sans `guide` |
| `vitrine/src/donnees/modules.js` | modifié | segment `planification` |
| `vitrine/astro.config.mjs` | modifié | les deux anciennes adresses renvoyées |
| `vitrine/src/i18n/{fr,en}/emploi-du-temps.json`, `presentation-emploi-du-temps.json`, `modules.json`, `commun.json`, `accueil.json`, `direction.json`, `enseignants.json` | modifiés | textes et nom (question 4) |
| `vitrine/scripts/captures/ecrans-attendus.mjs`, `donnees-superieur.mjs`, `prendre-superieur.mjs` | modifiés (question 7 acceptée) | les deux écrans nouveaux, rien d'autre |
| `vitrine/public/captures/campus-trajets/`, `vitrine/public/captures/disponibilites-vacataire/` | créés | FR et EN, 1 440 et 720 px |
| `vitrine/public/captures/emploi-du-temps/guide-grille-*.webp`, `guide-mois-*.webp` | supprimés si aucune page ne les lie (question 9) | images du guide, qui ne sert plus |
| `vitrine/tests/planification.test.js` | créé | ordre des sections, nom, renvois, au plus cinq questions, onglets sans image dans le HTML |
| `vitrine/tests/*` (applications, navigation, presentation-emploi, axe) | modifiés | la nouvelle adresse |
| `docs/plan/modules/VIT-site-vitrine.md` | modifié | la ligne VIT-30 |

## 6. Données et migration

Aucune.

## 7. Sécurité, isolation et exigences produit

- Aucune donnée réelle : les captures utilisent les données fictives du script de VIT-29b, qui s'arrête s'il voit une adresse de messagerie publique, une adresse IP ou le nom de l'école pilote.
- **EP-16** : un JSON français et un JSON anglais, mêmes clés (`traductions.test.js`).
- **EP-19** : mesuré au § 4.5.
- **VIT-18b** : garde des superlatifs (`contenu.test.js`).
- **Rien ne vient du site modèle** : ni texte, ni image, ni fichier. On n'en reprend que l'ordre des sections.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| C2 | 12-expertise-site-vitrine, § C2 (une ouverture qui vend) | appliquée | la promesse devient le titre de l'en-tête, et le problème suit |
| C3 | 12-expertise-site-vitrine, § C3 (des preuves visuelles) | appliquée en partie | une capture par cas du supérieur. Le bilan des contraintes attend une capture publiée (P3) |
| C10 | 12-expertise-site-vitrine, § C10 (étoffer les pages minces) | appliquée | P4 et P6 ajoutent du fond sans ajouter de poids au chargement |
| N1, EP-19 | 14-reprendre-et-depasser | appliquée | § 4.5 |

La page parle d'abord au **supérieur** (onglets). Les textes restent neutres pour le collège et le lycée, qui arriveront plus tard.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans appareil | sans objet : la page s'adresse à l'école, pas à l'élève | — |
| B. Connexion lente | environ 181 000 octets au chargement. Les captures des onglets 2 et 3 ne se chargent qu'à leur ouverture, et la page se lit sans elles | `npm run test:poids` |
| C. Projecteur ou impression | la page se projette telle quelle. Sans JavaScript ou à l'impression, les onglets s'affichent l'un sous l'autre | parcours sans JavaScript |

## 7 quater. Règles d'interface (grille du § 9 de `regles-interface.md`)

| N° | Réponse |
|---|---|
| 1 | Une action principale : « Demander une démonstration » |
| 2 | Les onglets au clavier (flèches, Début, Fin), avec le focus visible |
| 3 | axe-core à 390 px et à 1 440 px, onglets ouverts |
| 4 | Captures avec un `alt` qui décrit l'écran ; onglet actif marqué par `aria-selected` et le soulignement, pas seulement par la couleur |
| 5 | Onglets de 44 px de haut |
| 6 | Aucun glisser |
| 7 | Sans objet : rien à annuler |
| 8 | Une capture d'onglet qui ne se charge pas laisse le texte lisible, avec son `alt` |
| 9 | Sans objet |
| 10 | Textes FR et EN, garde des superlatifs |
| 11 | Sans objet |
| 12 | Essai à 390 px et à 200 % de zoom |
| 13 | Propriétés `inline-start` et `inline-end` seulement |
| 14 | Poids mesuré (§ 4.5), dans la PR |

## 8. Tests

- `tests/planification.test.js` (nouveau), sur `dist/` :
  - l'ordre des sections du § 4.1 ;
  - le `h1` et le titre « Planification » (« Scheduling » en anglais) ;
  - les deux anciennes adresses renvoient vers la nouvelle ;
  - au plus cinq questions ;
  - les captures des onglets 2 et 3 sont absentes du HTML, mais présentes dans `data-srcset` ;
  - la page Présences rend le même ordre de blocs qu'avant.
- Les tests existants sont mis à jour pour la nouvelle adresse : test des liens, `applications`, `presentation-emploi`, `navigation`.
- `npm run test:poids`, `node scripts/verifier-neutre.mjs`, et le parcours axe-core (`axe.parcours.cjs`) avec un onglet ouvert.

## 9. Étapes de livraison

1. Ce plan, validé par le coordinateur le 6 déc., commité seul.
2. Le nom et l'adresse : segment, renvois, textes du nom (question 4), tests des liens.
3. L'ordre : gabarit, guide fusionné, « Report » retiré, sections P1 et P4, questions P8, avec leurs tests.
4. Les onglets P6 : les deux captures nouvelles (question 7), puis le composant, avec le contrôle de la CSP.
5. Mesures, captures de la page entière à 1 440 px et à 390 px, fiche de session, ligne VIT-30 du fichier du module. La PR part vers `feat/vit-29c-captures-pages`, ou vers `main` si #374 est fusionnée.

Un commit par étape.

## 10. Risques et retour arrière

- **Des liens extérieurs vers l'ancienne adresse** : les deux renvois les gardent valides.
- **Le site n'est pas en ligne** (VIT-06) : aucun lien public n'est cassé.
- **Retour arrière** : annuler les commits. La clé interne ne change pas (question 3), ce qui limite le diff.

## 11. Hors périmètre

- P3 (preuves chiffrées) et P7 (film du module) : ils attendent une mesure publiée.
- P5 (corriger après le calcul) : il attend EDT-09.
- La rubrique Solveur : VIT-28.
- Renommer l'application dans Planner : ADM-01.
