# QUA-18 · Mise à jour du cahier des charges au 24 décembre 2026 (version 1.3) : plan court

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · QUA-18, suite du [plan visé le 19 déc.](qua-18-cahier-des-charges.md) |
| Branche | `doc/qua-18-maj-24-dec` (depuis `origin/main`, `f00c7987`) |
| Rédigé par | le coordinateur (Claude, VS Code), le 2026-12-24 |
| Taille | M |
| **Validé** | par le chef le 2026-12-24 à 9 h 57 (outil de questions) |

## 1. Objet et critère de « terminé »

Passer le cahier de la version 1.2 (20 déc.) à la **version 1.3**, datée du 24 déc. 2026. Rien d'autre ne change dans la chaîne (`generer.ps1`, gabarit, règles d'écriture du README).

Il est « terminé » quand les sept points suivants sont vrais :

1. L'**état d'avancement par module** est à la date du 24 déc.
2. Les **décisions depuis le 9 déc.** sont reportées dans les parties qu'elles touchent, et résumées dans une **annexe E** datée.
3. Les **captures d'écran** récentes sont rangées dans `docs/cahier-des-charges/images/`, chacune légendée et appelée dans le texte : le site, le studio et le téléphone.
4. Les **mesures** de la partie 9 sont reprises, avec leur provenance, et complétées par celles de la nuit du 24 déc.
5. Le fichier `00-revisions.md` porte la ligne de la 1.3.
6. `node docs/cahier-des-charges/verifier.mjs` et `node scripts/verifier-neutre.mjs` passent.
7. La PR est ouverte en brouillon. La marque `doc-cdc-V1.3` et le PDF restent au chef.

## 2. Réponses du chef (24 déc., 9 h 35, outil de questions)

| Question | Réponse |
|---|---|
| Version | **1.3**. Le coordinateur la relit, puis le chef pose la marque `doc-cdc-V1.3` et joint le PDF |
| Captures | **PNG légers dans le dépôt** : `docs/cahier-des-charges/images/`, moins de 200 Ko chacune, environ 12 |
| Téléphone | **sur l'émulateur Android** (le chef a corrigé ce choix à 9 h 35 : émulateur plutôt qu'Expo web), avec des données fictives |
| Mesures | **reprendre l'existant**, daté. Ajouter les mesures de la nuit. Aucune commande sur le serveur. Ce qui manque est écrit « à mesurer » |
| Décisions | **dans les parties, et dans une annexe E** |
| État par module | à partir du `suivi.md` de la branche de coordination (`doc/coordination-2026-12-14-soir`), en citant sa date |

## 3. Ce qui change, fichier par fichier

Un commit par fichier, `git add <fichier>`.

| Fichier | Changement |
|---|---|
| `etat-modules.mjs` | une option `--suivi <chemin>`, pour lire un autre `suivi.md` que celui du dépôt ; sans l'option, rien ne change |
| `etat-modules.md` | refait avec `--suivi` sur le `suivi.md` de la coordination ; l'en-tête dit la source et sa date (« état au 24 déc. 2026 ») |
| `routes-api.md` | refait par `routes-api.mjs` sur `main` |
| `04-perimetre.md` | le cap du 12 déc. (version C = l'application mobile ; B en pause), le studio façon nOS (avenant visé le 21 déc.), et la planification avec l'IA ensuite |
| `06-besoins-fonctionnels.md` | les fonctions faites depuis la 1.2 : mobile (MOB-16, MOB-21 à MOB-23), studio (E2, E3, E9), recherche des comptes, EDT-11 ; une capture par grand écran |
| `07-non-fonctionnel.md` | l'accessibilité (UIX-03 : audits axe-core des pages 4 à 10, contraste des puces du thème sombre) ; la sécurité (QUA-19), seulement **ce qui est fusionné** et sans détail d'une faille ouverte |
| `08-architecture.md` | l'assistant de planification (IAG-02, étape 1 : liste fermée d'intentions, pseudonymisation, client simulé) ; le studio (verdict partagé, lots) |
| `09-infrastructure.md` | les mesures de la nuit, chacune avec sa provenance : P3 de MOT-14 (non retenue), banc des lots d'E3a, débit d'une classe en quiz (QUA-19), délai du geste d'E3b (à mesurer sur le build) ; les lignes « à mesurer » gardées (P2, M0, P1, charge, contre-mesure d'E6) |
| `11-planning.md` | l'ordre en cours : mobile, studio (étapes restantes), sécurité, solveur (P2, M0, P1) ; les dates écrites seulement si elles sont décidées |
| `12-risques.md` | les risques nouveaux : sécurité (sans détail d'une faille ouverte), dépendances indirectes, tests liés à l'heure |
| `13-recette.md` | les suites et leurs comptes du 24 déc. (serveur, site, mobile, parcours), avec leur source |
| `A-annexes.md` | **annexe E**, décisions du 9 au 24 déc. : une ligne par décision, avec sa date, son auteur (chef ou coordinateur) et le renvoi à `decisions.md` |
| `images/*.png` | les captures (§ 4) |
| `00-revisions.md` | la ligne de la 1.3, et « Version courante : **1.3** » |

Les parties 01 à 03, 05, 10 et 14 changent seulement si une décision les touche, et le glossaire prend les mots nouveaux (lot, verdict, intention).

## 4. Les captures

Elles sont prises sur une **installation locale jetable**, avec les données fictives des parcours (`frontend/tests/parcours/serveur.mjs`, `donneesStudio.mjs`). Elles ne montrent aucune donnée réelle, aucune adresse IP ni aucun nom d'hôte. La barre d'adresse et la barre d'état de l'émulateur n'entrent pas dans l'image. Chaque PNG est recadré et compressé à moins de 200 Ko.

| Groupe | Captures | Comment |
|---|---|---|
| Site (3) | connexion ; grille des applications ; tableau de bord de l'administrateur | Playwright, 1 440 × 900, base jetable |
| Studio (5) | la semaine ; le verdict des cases pendant le glisser ; une carte dans le lot ; la liste à 1 280 px ; le thème sombre | Playwright sur la tête d'E3b (`318c9797`) : c'est l'état **à venir**, la légende le dit |
| Téléphone (4) | accueil ; semaine et carte de séance ; actions de la séance (enseignant) ; documents | émulateur Android (`hestim_pixel`, x86_64), APK construit depuis `main`, serveur local de l'émulateur |

Les 8 captures du site et du studio sont **déjà prises** (24 déc., entre 9 h 41 et 9 h 45). Il reste celles du téléphone.

## 5. Ce qui n'est pas fait ici

- Aucune mesure nouvelle sur le serveur.
- Aucun détail de la faille n° 1 ni d'un constat ouvert de QUA-19.
- Pas de PDF dans le dépôt. Pas de marque : c'est au chef.
- `suivi.md` n'est pas modifié sur cette branche.

## 6. Questions

Aucune : les six réponses du § 2 couvrent le plan.

## 7. Avenant du soir (24 déc. 2026) : version 1.4

**Demande du chef** (24 déc., vers 22 h 45, transmise par le coordinateur de Cursor) : le cahier suit **tous** les travaux, puis il est produit en PDF. La 1.3 s'arrête au 24 déc. à 11 h 36 ; elle n'est ni publiée ni marquée.

**Réponses du chef** (24 déc., vers 23 h 10, outil de questions de la session du cahier) :

| Question | Réponse |
|---|---|
| Version | **1.4** : d'abord les faits du soir, ensuite la passe de style et de forme, puis un seul PDF, `cahier-des-charges-V1.4.pdf` |
| Style | le chef installe le skill « humanizer » ; la passe de style attend qu'il soit installé |
| Forme | style **et** forme, sur l'exemple d'un livrable de rapport : une introduction générale, quelques lignes d'introduction et de conclusion par partie, la liste des figures et la liste des tableaux dans le PDF. Les tableaux de mesures restent, avec leur provenance. Aucun nom d'école ni de personne de l'exemple n'entre dans le dépôt |

**Étape 1, les faits du soir.** Chaque fait est lu sur `main` (`d4ee86f0`, fusionnée dans la branche), dans le fichier du module, dans `decisions.md` de la branche de coordination ou dans la fiche de session. Un commit par partie.

| Partie | Ajout |
|---|---|
| 6 | fusionnés depuis 10 h : E2 (#608), E3a (#653), E3b (#654), plan de travail d'E4 (#656) et réponses du chef (#660) ; MOB-16 lots 1a, 1b et 2 (#650, #637, #659), MOB-23 lot 7a (#625), MOB-21 A4 et A5 (#611, #601) ; IAG-02 étape 2 (#666) ; UIX-03 en rtl (#662), UIX-14 (#652) ; VIT-25 (#669). Restent en PR : MOB-22 (#615, #616), ADM-01 lot d (#671, en relecture de sécurité) |
| 7 | UIX-03 : Mes notifications en rtl (#662). QUA-19 : seulement les titres publics des correctifs fusionnés (#663, #664) et l'exclusion CodeQL (#657), **sans détail** ; #665 et #642 restent « en PR ». Dépendances : #667 en PR |
| 8 | IAG-02 étape 2 (propositions de séance par le lot du studio, client simulé, interrupteur fermé) ; étude des modèles ouverts (#649) : le fournisseur visé ne change pas, les modèles ouverts sont une réserve choisie au banc |
| 9 | MOT-14 : P2 non retenue (débit non tenu), M0 (meilleur de 2 graines : médiane 0,985 ; profil), P1 mesurée et non retenue (médiane 1,000, première solution ×1,23, charge tenue). Sources : comptes rendus des branches `etude/mot-14-p2-mesure` et `etude/mot-14-p1-mesure`, et le rapport de M0 hors du dépôt |
| 11, 13 | l'ordre de travail et la recette de MOT-14 |
| Annexe E | les décisions du 24 déc. après 10 h 20 |
| 00 | la ligne de la 1.4 |

Les deux tableaux produits sont refaits (`etat-modules.mjs --suivi`, `routes-api.mjs`).

**Étape 2, style et forme.** Une fois le skill installé, un commit par partie. La chaîne change sur un seul point : la liste des figures et des tableaux dans le préambule du PDF (`gabarit/`). Aucun fait, aucun chiffre ni aucune provenance ne change dans cette étape.

**Étape 3, le PDF.** `generer.ps1`, puis relecture des pages de tableaux, de schémas Mermaid et de captures. Le PDF reste hors du dépôt ; la marque `doc-cdc-V1.4` est au chef.

**Ce qui ne change pas.** Pas de capture du téléphone dans cette version : l'écart de la 1.3 reste ouvert. Aucune mesure nouvelle. `suivi.md` n'est pas modifié.

### Réponses du chef du 24 déc., vers 23 h 35 (outil de questions de la session du cahier)

Le skill « humanizer » est la copie du dépôt (`.claude/skills/humanizer/`, version 4.0.0) ; accord du chef vers 23 h 25. La passe de style et de forme est faite (un commit par partie). Pendant cette passe, quatre points sont sortis du plan ; le chef les a tranchés :

| Question | Réponse |
|---|---|
| Faits fusionnés après 22 h 40 (#670, #665, #667, #642, de 23 h 16 à 23 h 26) | intégrés : `main` à `aeb497e1` fusionnée dans la branche ; parties 6, 7, 11 et 12 (R16) ; pour la sécurité (#665, #642), le titre public seulement |
| Deux défauts de fait trouvés pendant la passe | corrigés : R7 (partie 12) suit la partie 9 (P1, P2, P3 non retenues, M0 mesurée) ; le prénom de l'annexe E est remplacé par « un membre de l'équipe » |
| Le tableau des routes tombe après l'annexe E dans le PDF (depuis la 1.3) | les lettres s'échangent : les décisions deviennent l'annexe D, les routes l'annexe E, en dernier ; les lignes d'historique 1.1 à 1.3 gardent leur texte |
| `generer.ps1` refait l'état des modules depuis le `suivi.md` de `main` | un paramètre `-Suivi <chemin>`, transmis à `etat-modules.mjs --suivi`, sans effet quand il manque. C'est le second changement de la chaîne, après les listes |

**Point d'arrêt** (chef, 24 déc., vers 23 h 45) : #615 (MOB-22, serveur de la fiche de l'enseignant, migration 0128) a été fusionnée à 23 h 35, après la réponse précédente ; la 1.4 s'arrête à `main` en `32700bd0` (23 h 35). Ce qui est fusionné ensuite va dans la version suivante.
