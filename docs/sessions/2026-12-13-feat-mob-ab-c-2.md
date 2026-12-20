# Session du 2026-12-13 (2) · MOB-12 · `feat/mob-ab-c` (avenant 5 : 13e et 13f intégrés, trois demandes du chef)

| | |
|---|---|
| Fait par | session Claude |
| Chantier | MOB, bloc D |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `4e3bc8f1` (plan), puis cette fiche |

## Objectif de la session

Intégrer le lot 13e de Codex (bandeau des changements, pastille de la cloche), puis le lot 13f (pastilles de lien). Le lot 12 venait ensuite. Le coordinateur a ajouté trois demandes du chef avant le lot 12, et le lot 12 passe à une nouvelle session (réponse du chef).

## Plan

[Avenant 5](../conception/application/mob-ab-c-avenant-5.md), validé par le chef le 13 déc. ; fiche de mission `docs/plan/missions/mob-12-avenant-5.md` (branche `doc/coordination-2026-12-13-midi`). Les décisions prises pendant cette session sont au § 5 de l'avenant (`900174ba`, `4e3bc8f1`).

## Fait

- `8243b14f` fusion de `feat/mob-ab-c-bandeau` (13e, `c7ba3234`), sans conflit ; `i18n.js` garde toutes les lignes.
- `c0966535` **13e intégré** :
  - Aujourd'hui charge toutes les alertes, lues comprises (`useAccueil`), et le bandeau les reçoit, avec le « maintenant » de `useAccueil` ; la cloche et « Changements récents » ne prennent que les non lues.
  - `BandeauChangements` est en tête d'Aujourd'hui, au-dessus de la séance principale. Il a un fond teinté de la couleur d'état (`fondStatut`), car avec la bordure seule il ressemblait à la carte de la séance. Le coordinateur a accepté ce changement dans le fichier de Codex.
  - La pastille chiffrée de la cloche est cachée à TalkBack, qui lit déjà le nombre dans le nom du bouton. Les alertes sont relues au retour sur l'onglet.
  - « Changements récents » ne répète plus le bandeau (`horsBandeau`, décision du chef).
- `16c98400` fusion de `feat/mob-ab-c-liens` (13f, `5d2f68d9`), sans conflit.
- `900174ba` plan : décisions de l'intégration de 13e.
- `915f101f` **navigateur intégré** : `createTask: false` dans `espaces/ouvrir.js` (périmètre ouvert par le coordinateur). Dans Expo Go, fermer le navigateur ramenait à l'accueil d'Expo Go et non à Planner.
- `bdfded2f` **pastille de l'onglet Compte** : elle prend la largeur de sa colonne moins 6 px de chaque côté, entre 32 et 56 px, et glisse en largeur. À 360 px, la colonne du Compte (54,6 px) était plus étroite que la pastille de 56 px.
- `c522a192` puis `426751ec` **tuile Documents** dans le groupe Études de la feuille Applications : elle ouvre Mes documents, et l'entrée du Compte reste. Icône Lucide `file-badge` : le mobile n'a pas de rendu des fichiers SVG de `shared/icones`, le logo viendra avec 13h. Le retour passe par `revenirVersApplications`. Dans `c522a192`, un test qui fixait l'ordre des rubriques d'Études échouait, et le commit est parti quand même (commande enchaînée) ; il est corrigé dans `426751ec`.
- `4e3bc8f1` plan : ces trois décisions et les réponses du chef pour le lot 12.

## Vérifié

- Mobile à `426751ec` : 120 suites, 908 tests verts (`-w 2`).
- ESLint (`src`, `aides-test`) : 0 erreur, les 4 avertissements connus.
- `node scripts/verifier-neutre.mjs` : propre.
- Contraste du bandeau sur son fond teinté : titre de 12,2 à 15,0:1, détail de 5,1 à 7,0:1, icône de 4,5 à 5,8:1, en clair et en sombre.
- Émulateur `hestim_pixel` :
  - bandeau et pastille en clair et en sombre, sans doublon. La démo n'a aucun changement aujourd'hui ni demain : les captures viennent d'alertes injectées dans l'écran, retirées ensuite, rien de commité ;
  - pastille de lien sur l'annonce iWeek de la démo ;
  - navigateur intégré : retour et croix ramènent à Planner (annonce, Compte › Sur le web › Bibliothèque) ;
  - pastille du Compte à 412 et 360 px, en clair et en sombre, puis texte à 200 % à 360 et 412 px. Largeur et taille du texte rétablies ensuite (1080 px, 100 %) ;
  - tuile Documents, ouverture et retour.
- Captures hors du dépôt : `..\travaux-planner\captures\mob-12-avenant-5\` (`13e-*`, `13f-*`, `navigateur-*`, `compte-*`, `applications-documents.png`).
- **Pas fait** : TalkBack à l'oreille (à la recette) ; téléphone du chef.

## Limites connues

- **Bibliothèque de l'application** : la démo n'y a aucun lien de l'école. Le navigateur a donc été essayé par Compte › Sur le web › Bibliothèque. La page y échoue (`ERR_SSL_PROTOCOL_ERROR`) : l'adresse est ouverte en https vers le serveur de démo, qui sert en http. Ce n'est pas lié aux lots, c'est à signaler au coordinateur.
- **Barre après un changement de largeur** : sans rechargement, elle garde ses anciennes colonnes, avec des libellés coupés et une pastille de 56 px (limite déjà notée le matin). Le rendu est juste après un rechargement, et c'est le cas d'un téléphone, dont la largeur ne change pas.
- **Barre à 200 %** : les libellés des deux bouts frôlent toujours l'arrondi de la pilule. C'est à traiter au lot 12.
- **Alertes** : la liste complète du serveur est plafonnée aux 200 dernières. Une non lue plus ancienne ne serait pas comptée.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Filière dans `/auth/me` pour l'en-tête du Compte (fiche du matin) | | en attente (chef) |
| 2 | Ligne de `mobile/AGENTS.md` sur NativeWind (fiche du 12 déc.) | | en attente (chef) |
| 3 | Qui ajoute le jeton « texte-mini » (0.75rem) à `shared/charte/jetons.json`, avant le lot 12 ? | | en attente (coordinateur) |

## État laissé

- MOB-12 → en cours, branche `feat/mob-ab-c`, PR #457 (brouillon), rien de poussé. Les lots 13a à 13f sont intégrés, ainsi que les trois demandes du chef.
- Non commités, pas à moi, à laisser : `.agents/`, `backend/.expo/`, `skills-lock.json`.

## Reste à faire, dans l'ordre

1. Jeton « texte-mini » à la charte, par la personne que désigne le coordinateur (question 3).
2. **Lot 12**, dans une nouvelle session : écrire un plan court avec la table complète, d'après les réponses du chef (§ 5 de l'avenant, « Lot 12, réponses du chef »), le faire viser, puis coder. D'abord la correction du rem (14 px → 16 px, `inlineRem` de NativeWind) dans un commit à part, avec des captures avant et après à 360, 390 et 412 px. Ensuite `tailwind.config.js` lit `typographie` et `espaces`, les classes sont ramenées à l'échelle, et un test refuse une classe hors échelle.
3. 13g (affiche et pièces d'un événement) après la fusion de S1 (#516) : le coordinateur envoie le contrat `docs/api/evenements.md`.
4. Plus tard : la mission MOB-13 (avenant 6 : 13h logos des modules sur les tuiles, 13i pièces jointes et données mobiles, 13j signature de l'auteur).

## Commandes pour le chef de projet

La branche attend la relecture du coordinateur. Après son accord :

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-12, avenant 5 (bloc D), sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c. Cette session fait le lot 12 (échelle).
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, la mission
docs/plan/missions/mob-12-avenant-5.md (branche doc/coordination-2026-12-13-midi
tant qu'elle n'est pas sur main), l'avenant docs/conception/application/mob-ab-c-avenant-5.md
(§ 3.6 et § 5, « Lot 12, réponses du chef »), le § 9 et le lot 12 du § 13 de
docs/conception/application/mob-15-audit-ecrans.md, docs/conception/application/mob-15b-charte-telephone.md,
et la fiche docs/sessions/2026-12-13-feat-mob-ab-c-2.md.
Fait : lots 13a à 13f intégrés, navigateur intégré (915f101f), pastille du Compte (bdfded2f),
tuile Documents (c522a192, 426751ec) ; plan à jour en 4e3bc8f1.
Lot 12 : d'abord un plan court (table complète des tailles et des pas, d'après les réponses du chef),
visé par le chef ou le coordinateur, puis le code. Aujourd'hui 1 rem = 14 px sur le téléphone :
la correction du rem va dans un commit à part, avec captures avant et après à 360, 390 et 412 px.
Le jeton « texte-mini » (12 px) doit être dans shared/charte avant : demander au coordinateur où il en est ;
ne pas écrire shared/charte toi-même.
L'émulateur hestim_pixel, le serveur de démo (5000) et Metro (8081) tournent : ne pas les relancer ;
ne pas changer deux fois de suite la taille du texte de l'émulateur ; après un changement de largeur
(wm size), recharger le paquet par le menu de développement pour que la barre recalcule ses colonnes,
puis rétablir la largeur (wm size reset).
Captures hors du dépôt, dans ..\travaux-planner\captures\mob-12-avenant-5\.
13g attend la fusion de S1 (#516) et le contrat du coordinateur.
Règles : pas de code hors du plan ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; aucune mention de Claude ou d'IA dans les commits ;
jest à 2 processus (-w 2), et ne commiter qu'après une suite verte ; suivi.md et decisions.md non modifiés ;
jamais de git push.
```
