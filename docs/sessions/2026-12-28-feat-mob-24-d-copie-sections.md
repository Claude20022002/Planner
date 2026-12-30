# Session du 2026-12-28, reprise le 29 · MOB-24, copie des sections · `feat/mob-24-d-copie-sections`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | MOB, avec COU |
| Dossier de travail | `..\travaux-planner\mob-24-b-titre` (le même que les lots B et C) |
| Point de départ | `68e01fbaa` (lot C) |

## Objectif de la session

Le prof copie les sections d'une classe vers ses autres groupes du même module, sur le site et sur le téléphone. Le mot « Section » remplace « Thème » partout.

## Plan

[MOB-24, avenant du 28 déc.](../conception/application/mob-24-page-du-cours.md), questions 8 à 11.

## Fait

- Serveur : `POST /api/classes/:idCours/:idGroupe/sections/copie`, corps `{ groupes: [id] }`, dix groupes au plus. Le compte gère la classe de départ et chaque groupe, sinon 404 et rien n'est écrit. Un champ inconnu ou un mauvais type est refusé (400).
- Règles : une section absente est créée à la fin, avec titre, nature, objectif, état masqué et dates ; une section du même titre reçoit seulement la nature et l'objectif qui lui manquent. Copier deux fois, même en même temps, ne double rien.
- 29 déc., question 11 : une section que les étudiants ne voient pas ici (masquée, pas encore ouverte ou déjà fermée) ne complète pas une section du même titre qu'ils voient dans l'autre groupe. Elle reste telle quelle ; la réponse la compte dans `laissees`, et la phrase de fin le dit sur le site et le téléphone. La phrase est écrite une fois, `phraseCopie`, dans `shared/cours/section.js`. Une section à qui rien ne manquait n'est pas comptée.
- Site : « Copier vers d'autres groupes », à côté de « Nouvelle section ». Téléphone : le même bouton sous les sections, et une feuille. Rien ne s'affiche sans autre groupe dans le module.
- « Thème » devient « Section » dans le formulaire du devoir, l'aide de l'étudiant et deux messages du serveur.

## Vérifié

- Serveur : 110 tests verts, sans base (règles et refus de la copie, architecture, droits des routes). ESLint : 0 erreur, 16 avertissements.
- Site : 20 tests verts (champs, liste des groupes, imports, traductions). ESLint sur `src` : 0 erreur, 16 avertissements.
- Téléphone : 70 tests verts sur 11 suites, dont la feuille de copie. ESLint sur `src` : 0 erreur, 5 avertissements.
- `verifier-neutre` : vert.

**29 déc., avec la réponse 11**, avant de réunir `main` : 56 tests du serveur sur 56 (copie, architecture, routes déclarées), dont un par cas de la question 11 ; tout le site sans navigateur, 642 sur 642 ; 61 du téléphone sur 61 (copie, sections, supports, textes). ESLint : 0 erreur sur `backend` et `frontend/src`. `verifier-neutre` : vert.

**29 déc., `main` (7d37e6733, #744 comprise) réunie**, sans conflit : les mêmes 56 tests du serveur ; tout le site sans navigateur, 642 sur 642 ; tout le téléphone, 2008 sur 2008 ; ESLint, 0 erreur sur `backend`, `frontend/src` et `mobile/src` ; `verifier-neutre` vert.

**29 déc., après les skills**, tests ciblés : serveur, 37 sur 37 ; site, 27 sur 27 ; téléphone, 36 sur 36. ESLint : 0 erreur sur le serveur, le site et `mobile/src`. `verifier-neutre` : vert.

**29 déc., après la relecture de la coordination** : la copie lisait les sections du groupe visé sans verrou, et pouvait écraser un objectif enregistré par un prof au même moment. Elle les verrouille maintenant jusqu'à la fin de la copie. Un test sur la base le prouve : sans la correction, il échoue ; avec elle, `integration/copieSections.test.js` passe en entier, 8 sur 8, sur une base MySQL jetable. Règles de la copie et architecture, sans base : 47 sur 47. ESLint, 0 erreur sur les deux fichiers changés ; `verifier-neutre`, vert.

## Skills appliqués

Le 29 déc., sur les seuls fichiers de cette branche.

- `unslop` : les textes de la copie sont des phrases entières, sans deux-points au milieu, en français et en anglais, les mêmes sur le site et le téléphone. L'aide dit exactement ce qui se remplit dans une section du même titre : la nature et l'objectif. La phrase des sections laissées telles quelles convient aussi pour une seule. Quatre commentaires sont réécrits.
- `impeccable` (site et téléphone) : pendant l'envoi, le bouton du site dit « Copie en cours… » ; le message de fin reste 12 secondes quand il parle de sections laissées telles quelles. Son détecteur automatique n'a pas pu servir : son module est absent du poste. Les écrans ont été relus à la main.
- `modern-web-guidance` (site) : guides des formulaires, des fenêtres et des erreurs annoncées. La fenêtre les suivait déjà ; rien à changer.
- `conception-mobile` (téléphone) : cibles de 48 px, attente dans le bouton, fin annoncée au lecteur d'écran. Rien à changer hors des textes.
- Grille du § 9 de `regles-interface.md` : boutons et cases du site à 44 px de haut au moins.

## Non vérifié

- Parcours `espaceCours` : étape de la copie écrite, jamais jouée. La CI la joue.
- Écran réel : 320 px, texte à 200 %, sombre, VoiceOver, TalkBack.
- Arabe : l'espace d'une classe n'existe qu'en français et en anglais, comme avant.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 8, 9, 10 | Règles de la copie, mot « Section » | propositions du plan | validées par le chef, transmis par la coordination le 28 déc. |
| 11 | Section masquée ou à venir ici, du même titre qu'une section que les étudiants de l'autre groupe voient déjà : remplir son objectif ? | proposition : non, la laisser telle quelle et le dire dans la phrase de fin | oui, comme proposé (« Oui à tout », 28 déc. au soir, transmis par la coordination) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-24, lot B → #740, fusionnée ; lot C → #744, fusionnée ; copie → codée, réponse 11 comprise, à relire.
- Trois jonctions `node_modules` dans le dossier de travail : backend et frontend vers `uix-03-vague-2`, mobile vers `mob-03-image-lancement-court`. Les enlever seules, en premier. Ne rien installer au travers.
- `mobile/src/enseignant/devoirs/textes.js` est aussi modifié par COU-17 : le second des deux à partir réunit `main`.

## Reste à faire, dans l'ordre

1. Relecture, puis envoi et PR par la coordination.
2. Corriger ce que la CI refuserait.
3. Recette sur le site et sur un appareil.

## Commandes pour le chef de projet

Rien à lancer maintenant : la coordination relit, puis pousse.

```powershell
git -C "..\travaux-planner\mob-24-b-titre" push -u origin feat/mob-24-d-copie-sections
```

## Prompt de reprise

```text
Tu reprends MOB-24, copie des sections vers les autres groupes, sur la branche feat/mob-24-d-copie-sections,
dans le dossier ..\travaux-planner\mob-24-b-titre.
Lis d'abord ..\travaux-planner\hors-depot\reprises-2026-12-28\regles-communes.md, AGENTS.md,
l'avenant du 28 déc. de docs/conception/application/mob-24-page-du-cours.md et cette fiche
(docs/sessions/2026-12-28-feat-mob-24-d-copie-sections.md).
Fait : copie des sections (serveur, site, téléphone), réponse 11 comprise, et mot « Section », testés sans base.
main (7d37e6733) réunie le 29 déc.
Reste : les corrections de relecture et de CI ; la recette.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; tests un processus à la fois, avec le verrou ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
