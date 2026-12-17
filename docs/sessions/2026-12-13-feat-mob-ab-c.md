# Session du 2026-12-13 · MOB-12 · `feat/mob-ab-c` (avenant 5, lots 13a à 13d)

| | |
|---|---|
| Fait par | session Claude |
| Chantier | MOB, bloc D |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `ef0c13a7` (13c et 13d repris), puis cette fiche |

## Objectif de la session

Lots 13a à 13d de l'[avenant 5](../conception/application/mob-ab-c-avenant-5.md) : un commit et une capture par lot, message au coordinateur après 13b. Pas les fichiers de Codex (13e, 13f).

## Plan

[Avenant 5](../conception/application/mob-ab-c-avenant-5.md), validé par le chef le 13 déc. ; fiche de mission `docs/plan/missions/mob-12-avenant-5.md` (branche `doc/coordination-2026-12-13-midi`).

## Fait

- `55ff7330` **13a**, barre Aujourd'hui · Planning · Scanner · Applications · Compte. Le compte devient un onglet (`app/(onglets)/compte.jsx`, même adresse `/compte`), avec la photo ou les initiales en icône (`navigation/IconeCompte.jsx`). `BoutonCompte` est supprimé, et les onglets Études et Ressources aussi. L'onglet Applications, comme le Scanner, ne change pas d'onglet : il ouvre la feuille (`navigation/applications.js`). Les quatre retours sans pile vont vers Aujourd'hui, feuille ouverte.
- `bf4c4535` **13b**, feuille Applications (`navigation/FeuilleApplications.jsx`) : croix à gauche du titre (nouvelle option `croix` de `verre/Feuille.jsx`, acceptée par le coordinateur), Études puis Ressources en tuiles de trois par ligne, noms courts (`navigation/textes.js`). Absences est masquée quand l'école les ferme.
- `430859bc` plan : lots 13f et 13g au § 5, décisions du chef prises pendant le code (demande du coordinateur).
- `2197e350` **13c**, un élément principal par écran : la vedette d'Aujourd'hui à la couleur de l'école, avec l'heure et la salle en grand. Sans séance, une carte de même forme (`board/SpotlightVide.jsx`). Titres de section en graisse moyenne, teinte des séances groupées allégée. Compte : photo de 88 px, nom en grand, filière et niveau. Planning inchangé.
- `05f74d00` **13d**, le décor du site (horloge de la marque convertie en PNG, feuilles en WebP, dans `mobile/assets/`), après le contenu d'Aujourd'hui et de la feuille (`navigation/DecorFond.jsx`).

- `ef0c13a7` **13c et 13d repris** après l'essai du chef : carte de la séance redevenue claire, avec la disposition des textes de son téléphone et les feuilles en fond (`board/FeuillesCarte.jsx`, 0,16 en clair, 0,18 en sombre). Décor sans le logo de Planner. Nuages du site fixes derrière Aujourd'hui et la feuille (`navigation/Nuages.jsx`, 0,11 en clair au lieu de 0,22, pour garder 4,5:1 au texte gris). 885 tests verts.

### Décisions du chef pendant le code (outil de questions, 13 déc.)

1. « Applications » est gardé dans la barre : colonnes égales dès 412 px (au lieu de 390), marge de la pilule de 8 px sous 340 px.
2. Noms courts sous les tuiles ; TalkBack lit le titre complet et l'aide.
3. Compte : la filière avec le niveau, photo et nom plus grands.
4. Planning : laissé tel quel (le jour courant était déjà marqué).
5. Autres blocs d'Aujourd'hui : allégés. Les titres gardent leur taille, déjà au minimum de 12 px de l'audit (G1-1) ; ils passent en graisse moyenne.

### Défauts trouvés sur l'émulateur, corrigés

- La pastille de la barre ne suivait plus les colonnes : la première estimation de la rangée ne comptait pas le liseré du verre (`55ff7330`).
- Toucher une tuile fermait la feuille sans ouvrir l'écran : on pousse l'écran d'abord, avec un test de régression (`bf4c4535`).
- « Compte » était coupé à 200 % : la largeur des libellés est maintenant calculée avec les chasses réelles d'Inter demi-gras, relevées dans le fichier de la police (`2197e350`).
- La classe `h-[88px]` n'était pas produite par NativeWind : la taille de la photo passe en style.

### Hors de ma liste de fichiers (§ 5), touchés avec l'accord du chef ou du coordinateur

`verre/Feuille.jsx` (option `croix`), `compte/PhotoProfil.jsx` (question 3), `accueil/BlocAVenir.jsx`, `accueil/BlocChangements.jsx` et `semaine/CarteSeance.jsx` (question 5 : le chef a choisi d'alléger ; `CarteSeance` en mode « groupée » ne sert qu'à Aujourd'hui).

## Vérifié

- Mobile, à `05f74d00` : 117 suites, 882 tests passés (858 à 13a).
- ESLint (`src`, `aides-test`) : 0 erreur, 4 avertissements connus.
- `node scripts/verifier-neutre.mjs` : rien.
- Émulateur `hestim_pixel` : barre, onglet Compte, feuille (ouverture, tuile → Mes examens → retour → Aujourd'hui, retour d'Android qui ferme), vedette en clair, en sombre et à 200 %, Compte en clair et en sombre, décor en clair et en sombre.
- Contraste du décor mesuré (script sur les pixels de l'image, opacités du site) : posé sous le texte, gris 1,26:1 et texte courant 3,52:1 en clair, d'où sa place après le contenu.
- **Pas fait** : TalkBack à l'oreille (il est installé sur l'émulateur, mais je ne l'ai pas allumé devant le chef ; à faire à la recette, accord du coordinateur) ; téléphone du chef.
- Captures **hors du dépôt** (logo de l'école et noms d'enseignants de la démo) : `..\travaux-planner\captures\mob-12-avenant-5\`.

## Limites connues

- **Filière** : `/auth/me` ne l'envoie pas (seule l'identité de la connexion unique la porte, `identiteSso`). Le Compte la montrera quand le serveur l'enverra ; en attendant, le niveau seul. C'est un changement du serveur, hors de l'avenant : à décider par le chef. J'avais dit à tort au chef, dans la question 3, que le serveur l'envoyait déjà.
- Barre à 200 % : les libellés tiennent en entier, mais ceux des deux bouts frôlent les coins arrondis de la pilule (déjà presque le cas avant). Proposition pour le lot 12 : écarter les libellés des bouts quand le texte est agrandi.
- Barre : sur l'émulateur, un changement de `flexBasis` après le premier rendu n'a pas toujours été appliqué. Depuis la correction de l'estimation, le premier rendu a déjà les bonnes colonnes. À surveiller si les colonnes changent sans rechargement (rotation, réglage du texte).
- L'icône du Compte relit la photo quand l'onglet change d'état : une photo changée paraît dans la barre en quittant le Compte.
- Changer la taille du texte deux fois de suite sur l'émulateur a interrompu le chargement du paquet (écran d'erreur, puis rechargement). Aucun lien avec le code.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Faire envoyer la filière (et le groupe) par `/auth/me`, pour l'en-tête du Compte ? Proposition : oui, une ligne dans `infosDuProfil` (même calcul qu'`identiteSso`), par la personne qui tient l'authentification. | | en attente (chef) |
| 2 | Ligne de `mobile/AGENTS.md` sur NativeWind (fiche du 12 déc., question 1) | | en attente (chef) |

## État laissé

- MOB-12 → en cours, branche `feat/mob-ab-c`, PR #457 (brouillon), rien de poussé. Lots 13a à 13d faits ; relus et acceptés par le coordinateur, reprise `ef0c13a7` comprise.
- Non commités, pas à moi, à laisser : `.agents/`, `backend/.expo/`, `skills-lock.json`.

## Reste à faire, dans l'ordre (consigne du coordinateur)

1. Fusionner `feat/mob-ab-c-bandeau` (13e, `c7ba3234`), puis placer le bandeau en tête d'Aujourd'hui, au-dessus de la vedette, et la pastille avec le nombre sur la cloche. Garder toutes les lignes de `i18n.js`. Message au coordinateur après 13e et 13f intégrés.
2. Fusionner `feat/mob-ab-c-liens` (13f, `5d2f68d9`), en gardant toutes les lignes de `i18n.js`.
3. Lot 12 (échelle), dans un commit à part ; voir la limite de la barre à 200 %.
4. 13g (affiche et pièces d'un événement) attend la fusion du serveur S1 : le coordinateur donne le contrat.

Rien n'est poussé.

## Commandes pour le chef de projet

Le coordinateur a relu et accepté la branche jusqu'à `29634dc0`.

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

```text
Tu reprends MOB-12, avenant 5 (bloc D), sur la branche feat/mob-ab-c,
dans le dossier ..\travaux-planner\mob-ab-c.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, la mission
docs/plan/missions/mob-12-avenant-5.md (branche doc/coordination-2026-12-13-midi
tant qu'elle n'est pas sur main), l'avenant docs/conception/application/mob-ab-c-avenant-5.md
et la fiche docs/sessions/2026-12-13-feat-mob-ab-c.md.
Fait : lots 13a à 13d (55ff7330, bf4c4535, 2197e350, 05f74d00), repris en ef0c13a7 (carte claire au fond de feuilles, nuages, sans logo).
Reste, dans l'ordre : fusionner feat/mob-ab-c-bandeau (13e, c7ba3234) puis placer le bandeau
en tête d'Aujourd'hui et la pastille sur la cloche ; fusionner feat/mob-ab-c-liens (13f, 5d2f68d9) ;
puis le lot 12 (échelle) dans un commit à part ; 13g attend la fusion de S1.
Message au coordinateur après 13e et 13f intégrés. Rien n'est poussé.
L'émulateur hestim_pixel, le serveur de démo (5000) et Metro (8081) tournent : ne pas les relancer ;
ne pas changer deux fois de suite la taille du texte de l'émulateur.
Captures hors du dépôt, dans ..\travaux-planner\captures\mob-12-avenant-5\.
Règles : pas de code hors du plan ; questions avant toute supposition ; git add <fichiers> ;
i18n.js reçoit des clés de Codex : garder toutes les lignes à la fusion ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; aucune mention de Claude ou d'IA dans les commits ;
jest à 2 processus (-w 2) ; suivi.md et decisions.md non modifiés ; jamais de git push.
```
