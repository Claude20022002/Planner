# Session du 2026-12-09 : MOB-ab-c, parcours d'accès et ouverture, `feat/mob-ab-c-acces`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), pour WhissyMt |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c-acces` (branche issue de `fix/mob-ab-c-bouton-acces`, `5276a975`) |
| Dernier commit | `05df6df3`, cette fiche, puis les propriétés logiques (RI-41) |

## Objectif de la session

Lot de conception demandé par Whissy après la relecture de la PR #460 : ouverture animée mal cadrée, « En cours » en double sur Aujourd'hui, parcours d'accès en « carte sobre », cours d'une classe restylé. Barre d'onglets : inchangée (Whissy : « c'est bon »).

## Plan

Avenant 2 du plan de la version C, § 15 de [mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md), commité seul (`0e278f47`). **À valider par le chef** : le style touche des écrans partagés avec la version A, et un texte nouveau entre en français et en anglais.

## Fait

- `0e278f47` : avenant 2 du plan.
- `afb23118` : **ouverture cadrée**. Deux causes trouvées sur l'émulateur : `Animated.View` passe par NativeWind (`cssInterop`, `ui/FournisseurUi.jsx`), qui perdait le style fixe mêlé au style animé, d'où des calques du logo empilés en colonne ; `StyleSheet.absoluteFillObject` n'existe plus en React Native 0.86, d'où l'école tombée sous le logo et environ 1 s d'écran vide. Trois tests de régression.
- `76c56ef3` : **« En cours » une seule fois** sur la carte du moment ; le délai (« dans 20 min ») ne s'affiche que pour un cours à venir. Test de rendu, qui échoue sans le correctif.
- `05df6df3` : **parcours d'accès en carte sobre** (`auth/Formulaire.jsx`, `app/connexion.jsx`, `app/installation.jsx`) : l'école en grand en tête, le formulaire dans une carte, l'œil dans le champ, des liens discrets ; sous la carte, le domaine et « Changer d'école » (`textesInstallation.js`, français et anglais). Les cinq écrans d'accès suivent par `Formulaire.jsx`. Logique inchangée. Tests de source.

## Vérifié

- `npx jest` : 424 tests sur 424, 58 suites.
- `npm run lint` : 0 erreur (3 avertissements anciens dans `i18n.js`).
- `node scripts/verifier-neutre.mjs` : propre.
- Émulateur Android (Expo Go 58, serveur local, compte fictif du seed) : ouverture centrée, logo puis école au milieu ; connexion à 320 et 411 dp, clair et sombre, texte à 200 % ; connexion réussie et œil qui marche ; confirmation de l'école et connexion avec le logo de l'école pilote. iPhone pas vu. Écrans « mot de passe oublié », « réinitialisation » et « changement » pas vus un par un (même `Formulaire.jsx`).
- Logo : posé sur la **base locale de test** seulement, à partir de `backend/assets/ecole/logo-hestim.png` (même fichier que `demo/ecolePilote.js`) ; rien de changé dans le dépôt. Le compte d'administration du seed exige la double authentification pour `PUT /api/etablissement/logo`. Le nom de la base locale reste « École Exemple ».

## Trouvé, hors de ce lot

1. **Le Compte ne s'ouvre pas** (bloquant pour la démo : la déconnexion y est). Tout onglet caché (`href: null` dans `(onglets)/_layout.jsx`) ramène à Aujourd'hui : Compte par l'avatar, Bibliothèque depuis Ressources. Ce n'est pas l'animation `shift` (essayé sans). À confier à l'intégrateur de `feat/mob-ab-c`.
2. Sur l'émulateur, la bulle « Tools » d'Expo Go recouvre le bouton Compte : à déplacer avant tout essai.
3. `verre/Feuille.jsx` mêle aussi un style de `StyleSheet.create` et un style animé sur `Animated.View` : même risque que l'ouverture. À vérifier sur téléphone.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Valider l'avenant 2 (§ 15) | oui, tel qu'écrit | **validé par le chef** le 9 déc. vers 13 h 19, **sans le point 4** (reporté à une PR à part) |
| 2 | `connexion.jsx` et `Formulaire.jsx` sont aussi ceux de la version A | le coordinateur arbitre l'ordre des fusions | à signaler |
| 3 | Plan court du point 4 (cours d'une classe), posté dans #459 | « validé » du coordinateur | en attente du coordinateur |
| 4 | `verre/Feuille.jsx` : même mélange de styles que l'ancienne ouverture | correctif sur une PR à part | signalé dans #459, non corrigé |

## Reprise du 9 déc. (après 13 h 19)

- **Rappel de règle du coordinateur** : #463 a été codée avant la validation de son plan, et le plan n'a pas été posté dans l'issue #459. Pour la suite : plan court posté dans #459, puis code après le « validé » du coordinateur.
- `f9d7ca41` : détail du point 4 (§ 15.1) ; `5d334532` : § 15 mis à jour (validé sans le point 4, point 4 reporté, deux fichiers retirés de la liste). Le § 15.1 a ensuite été retiré de #463 à la demande de Whissy : le plan du point 4 est dans #459, et sa PR l'écrira dans le plan de conception.
- Plan court du point 4 posté dans #459 (https://github.com/Claude20022002/Planner/issues/459#issuecomment-7552387468), avec la note sur `verre/Feuille.jsx` : lignes 36 et 41, styles fixes mêlés au style animé sur l'`Animated.View` de Reanimated, que `ui/FournisseurUi.jsx` fait passer par NativeWind (`cssInterop`) ; utilisée par `alertes/PropositionAlertes.jsx` et `jeux/ChoixPersonnage.jsx`. Lu dans le code seulement, pas vu sur l'émulateur.
- Aucun code dans cette reprise.

## État laissé

- PR #463 vers `feat/mob-ab-c`, à pousser (`5d334532` et cette fiche). Le chef la fusionne seule après un essai de la connexion sur son téléphone, et ferme #462, qu'elle contient.
- Point 4 (restyle du cours d'une classe) : **hors de #463**. Après le « validé » du coordinateur dans #459 **et** la fusion de #463 : branche `feat/mob-ab-c-cours-classe` depuis `feat/mob-ab-c` à jour, PR vers `feat/mob-ab-c`.
- Plus tôt dans l'après-midi, une reprise s'était arrêtée sans code : l'avenant 2 n'était pas encore validé.
- Ne pas toucher (d'autres agents) : `mobile/src/navigation/`, `(onglets)/_layout.jsx`, `compte.jsx`, `bibliotheque.jsx`, `jeux.jsx`, écrans Études et Ressources, bloc salle de la séance.
- Services encore lancés sur le PC : Metro (depuis ce dossier), serveur local (`backend`), émulateur `essai_planner`, Docker `planner_mysql`.

## Commandes

```powershell
git -C "..\travaux-planner\mob-ab-c-acces" push origin feat/mob-ab-c-acces
```

Après le « validé » dans #459 et la fusion de #463 (par la session de reprise, en local) :

```powershell
git -C "..\travaux-planner\mob-ab-c-acces" fetch origin
git -C "..\travaux-planner\mob-ab-c-acces" worktree add "..\mob-ab-c-cours-classe" -b feat/mob-ab-c-cours-classe origin/feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-ab-c, point 4 de l'avenant 2 : restyle du « Cours d'une classe ».
Lis AGENTS.md, CLAUDE.md, cette fiche (docs/sessions/2026-12-09-feat-mob-ab-c-acces.md), le § 15
de docs/conception/application/mob-ab-c-version-c.md, et ton plan court dans l'issue #459
(gh issue view 459 --comments).
Ne commence le code que si le coordinateur a répondu « validé » dans #459 ET que #463 est fusionnée.
Alors : branche feat/mob-ab-c-cours-classe depuis origin/feat/mob-ab-c à jour, dossier
..\travaux-planner\mob-ab-c-cours-classe, PR vers feat/mob-ab-c.
Lot : app/cours/[classe].jsx et cours/SondagesOuverts.jsx au style UIX-10h (bg-cellule rounded-carte, font-gras,
rounded-pilule, Lucide, ui/Appui), logique et appels au serveur inchangés ; écrire le plan validé (#459) en § 15.1 du plan de conception ;
un test de source et un test de rendu ; npx jest, npx eslint src, node scripts/verifier-neutre.mjs ; émulateur
à 320 dp, clair et sombre, texte à 200 % (sondage ouvert sur la base locale seulement).
Pièges : Animated.View perd le style fixe mêlé au style animé (NativeWind) ; absoluteFillObject n'existe plus (RN 0.86) ;
pas de style-fonction de Pressable. Signalé, non corrigé : verre/Feuille.jsx (même mélange de styles).
Ne pas toucher : mobile/src/navigation/, (onglets)/_layout.jsx, compte.jsx, bibliotheque.jsx, jeux.jsx, écrans Études
et Ressources, bloc salle de la séance.
Règles : suivi.md non modifié ; git add <fichiers> ; jamais de git push.
```
