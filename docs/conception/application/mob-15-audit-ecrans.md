# MOB-15 · Audit de design des écrans de l'application mobile (version C) : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · bloc D (l'application mobile), ouvert par le chef le 9 déc. |
| Mission | [mob-15-audit-ecrans](../../plan/missions/mob-15-audit-ecrans.md) (branche de coordination du 11 déc. au matin) |
| Décision | chef, 11 déc. : « Refonte des écrans de l'application mobile, MOB-15 » ([decisions.md](../../plan/decisions.md)) |
| Branche | `etude/mob-15-audit-ecrans`, depuis `origin/main` `5331dd22` |
| Taille | M ; **aucun code** |
| Source lue | `origin/feat/mob-ab-c` `34152830` (11 déc., 11 h 05), en lecture seule |
| **Validé** | coordinateur, 11 déc., 13 h 05 (avec ajouts 1 à 4, § 8) |

## 1. Objet et critère de « terminé »

Repasser chaque écran de la version C de l'application mobile en designer et en expert UI/UX, puis chaque texte affiché avec **unslop**. Le livrable est ce fichier : une fiche par écran, le tableau des textes, les leçons communes aux versions A, B et C, les lots pour l'agent de Cursor et les questions au chef. L'agent de Cursor applique ensuite, par lots, après M5, le rapprochement avec #488 et les liens de l'école.

**Terminé quand** (fiche de mission) :

1. chaque écran de la version C (§ 2) a sa fiche ;
2. chaque texte affiché est passé par unslop, et le tableau des changements est complet en français et en anglais ;
3. les lots pour Cursor sont prêts à viser, et les questions au chef sont écrites ;
4. `node scripts/verifier-neutre.mjs` et `node scripts/verifier-ton.mjs` passent ; aucune donnée réelle, aucune image de référence dans le dépôt.

## 2. Les écrans de la version C

Relevés dans `mobile/src/app/` de `feat/mob-ab-c` (52 routes) et dans les composants posés par-dessus (introduction, proposition d'alertes, barre d'onglets). Les fiches suivent cet ordre.

| # | Groupe | Écrans (route ou composant) |
|---|---|---|
| G1 | Coque | barre d'onglets en pilule de verre (`navigation/BarreOnglets.jsx`), transitions entre onglets, pile racine (`_layout.jsx`), introduction animée (`intro/IntroPlanner.jsx`) |
| G2 | Entrée | `installation` (adresse de l'école), `connexion`, `mot-de-passe-oublie`, `reinitialiser-mot-de-passe`, `changer-mot-de-passe`, `telephone` (déclarer un téléphone pour l'appel), proposition des alertes au premier lancement (`alertes/PropositionAlertes.jsx`) |
| G3 | Aujourd'hui | onglet `(onglets)/index`, `seance/[id]`, `annonce/[id]`, `evenement/[id]`, `alertes` |
| G4 | Planning | onglet `(onglets)/semaine` : vue semaine, vue mois, détail d'un jour, barre des vues |
| G5 | Études | onglet `(onglets)/etudes`, `cours/index`, `cours/[classe]`, `devoir/[id]`, `questions/[classe]/index`, `questions/[classe]/[fil]`, `questions/[classe]/poser` |
| G6 | Absences et dépôt | `etudes/absences` (frise, diagrammes), `etudes/deposer` (justificatif, M5), `etudes/examens`, `etudes/calendrier` |
| G7 | Documents | `documents/index` (M4 « Mes documents »), `documents/demander`, `demandes/[id]`, `document/[id]` (renvoi), `apercu` (lecteur commun) |
| G8 | Ressources et Bibliothèque | onglet `(onglets)/ressources`, `bibliotheque` (étagères, filtres), `idees/index`, `idee` |
| G9 | Stage | `stage/index`, `stage/offres/index`, `stage/offres/[id]`, `stage/moi/index`, `stage/moi/[id]`, `stage/moi/saisie`, `stage/anciens/index`, `stage/anciens/saisie`, `stage/partager` |
| G10 | Compte | `compte` (photo, carrière, « sur le web », groupe scolarité) |
| G11 | Quiz et jeux (en dernier, chef, 11 déc.) | onglet `(onglets)/scan` et `scanner`, `quiz`, `quiz-direct/[id]`, `jeux`, `jeu-direct/[id]`, `partie/[id]`, `resultats/[id]`, `terminal`, `simulation` |

Un écran que l'agent de Cursor ajoute ou change sur `feat/mob-ab-c` pendant l'audit (M4 en cours, M5 à venir) est relu sur la tête du moment, et la fiche dit laquelle.

## 3. Méthode

Les règles de Planner priment sur chaque skill : là où un skill les contredit, la fiche suit la règle de Planner et le dit.

**Pour chaque écran**, dans cet ordre :

1. **Le besoin** (`conception-mobile`, § 1) : rôle, lieu, réseau, la tâche en un verbe et son objet, l'action principale.
2. **Les règles de Planner** : la grille de relecture d'un écran ([regles-interface.md](../../plan/regles-interface.md), § 9, 14 questions), les règles [B] d'abord ; la charte (`shared/charte/jetons.json`, `mobile/src/theme.js`) ; le [design brief](../../plan/design-brief.md) ; les décisions du chef sur la version C (avenants de `mob-ab-c-version-c.md`).
3. **`conception-mobile`**, § 6 : mouvement et retours, typographie et espace, système, notés de 0 à 3, avec fichier et ligne.
4. **`expo-design-system`** : `references/audit.md` (valeurs en dur, échelle d'espacement, rayons, ombres, composants et leurs états) et les 20 défauts de `references/native-slop.md`. Les recherches se lancent une fois pour toute l'application, puis chaque résultat va à la fiche de son écran ; le score par catégorie (écarts pour 100 lignes) est donné une fois, en tête de l'audit. Le système de la version C est mesuré contre lui-même (la charte, et NativeWind là où l'avenant 2 l'a retenu).
5. **`impeccable`**, sous-commandes `audit` (accessibilité, performance, thème, tailles d'écran, défauts) et `critique` (les dix heuristiques de Nielsen, notées, et les personas), avec `PRODUCT.md` et `DESIGN.md` du dépôt comme contexte.
6. **Les références du chef** (`..\travaux-planner\references-design\`, hors du dépôt) : au 11 déc. le dossier ne contient que sa note. L'audit se fait sans ; si des images arrivent avant la fin, chaque fiche concernée est relue et l'idée reprise est décrite en mots, jamais l'écran (chef, 11 déc.).

**Chaque fiche** donne : ce qui va ; ce qui gêne, avec la règle ou le skill qui le dit ; la proposition (avant et après, en mots ou en schéma texte) ; la gravité (bloquant pour une règle [B], important, finition) ; l'effort (S, M).

**Les textes.** Toutes les chaînes affichées sont lues dans leurs sources : `src/i18n.js`, les `textes.js` des dossiers, `textesInstallation.js`, `justificatifs/textes.fr.js` et `textes.en.js`, et les chaînes qui seraient restées en dur dans les écrans (relevées à part, RI-28). Chacune passe par les règles d'**unslop**, par le ton de Planner ([README](../../plan/README.md), § 5 : « vous », phrases courtes, ni « (s) » ni « pts », le même mot partout) et par RI-24 à RI-26 et RI-31. Le tableau ne liste que les chaînes à changer : clé, ancienne et nouvelle, en français et en anglais. L'arabe n'existe pas dans l'application : son absence devient une leçon commune et une question au chef, sans traduction proposée (chef, 11 déc.).

**Les captures.** Une tentative sur l'émulateur Android du poste, avec les données fictives de la version C ; WebP, poids raisonnable, dans `captures-mob-15/`. Si l'émulateur rame ou échoue, l'audit se fait sur le code, avec des schémas texte, et la fiche le dit (chef, 11 déc.).

## 4. Ordre de travail

1. Ce plan, commité seul, au visa du coordinateur.
2. Les recherches mécaniques sur toute l'application (valeurs en dur, défauts repérables, textes) et la tentative de captures.
3. Les fiches, dans l'ordre du § 2 : G1 et G2 d'abord (la coque et l'entrée se voient sur tous les parcours), G11 en dernier.
4. Le tableau des textes, groupe par groupe.
5. Les leçons communes aux trois versions (textes, couleurs, états vides, erreurs, chargement, mouvement, arabe).
6. Les lots pour Cursor, chacun avec ses fichiers, dans l'ordre ; les questions au chef, numérotées, chacune avec sa proposition.
7. Les deux vérifications (`verifier-neutre.mjs`, `verifier-ton.mjs`), le commit, la fiche de session.

## 5. Fichiers écrits

- `docs/conception/application/mob-15-audit-ecrans.md` (ce fichier, puis l'audit) ;
- `docs/conception/application/captures-mob-15/` (captures fictives, si le poste le permet) ;
- `docs/sessions/2026-12-11-etude-mob-15-audit-ecrans.md` (fiche de session).

Aucun fichier de `mobile/`, ni de `feat/mob-ab-c`, ni `docs/plan/suivi.md`.

## 6. Hors périmètre

- Le code des corrections : l'agent de Cursor l'écrit, par lots, après le choix du chef.
- Les versions A et B, sauf par les leçons communes.
- Les écrans d'enseignant (MOB-02, version B) et le site web.

## 7. Réponses du chef (11 déc., outil de questions)

1. Les écrans de quiz et de jeux sont audités, **en dernier** (G11), avec des fiches plus courtes.
2. Les références manquent : audit sans, relecture des fiches si le chef en dépose avant la fin.
3. Textes en français et en anglais ; l'absence de l'arabe est notée, sans traduction proposée.
4. Captures : une tentative sur l'émulateur, sinon des schémas texte.

## 8. Ajouts du coordinateur au visa (11 déc., 13 h 05)

1. **G6, absences et dépôt** : le socle du lot 2 de VSC-03a arrive sur `main` par #488 (`feat/vsc-03a-mobile`). Après sa fusion, l'agent de Cursor garde la version de `main` pour `mobile/src/justificatifs/**` (`api.js`, `depot.js`, `regles.js`, `textes.js`) et y branche ses écrans. Les textes et la logique de G6 sont donc audités sur `origin/feat/vsc-03a-mobile` (`textes.js`), et non sur `justificatifs/textes.fr.js` et `textes.en.js` de C, appelés à disparaître ; la mise en page de `etudes/absences.jsx` et `etudes/deposer.jsx` est auditée sur C. La fiche dit ce qui dépend de ce rapprochement.
2. **NativeWind** : C est audité contre son propre système ; la contradiction avec la note de Planner du skill `expo-design-system` va en question au chef, avec une proposition, et non en constat bloquant.
3. **Le test `textes-unslop.test.js`**, qui ne lit pas tous les fichiers de textes, entre dans un lot pour Cursor : étendre la liste des fichiers lus, y compris `textes.js` de `mobile/src/justificatifs/`.
4. **Chaque proposition dit si elle vaut pour C seulement ou pour les trois versions** (leçon commune). Les lots pour Cursor ne touchent que des fichiers de `feat/mob-ab-c`, jamais `mobile/src/justificatifs/**` (propriété de la session VSC-03a, sur `main`).
