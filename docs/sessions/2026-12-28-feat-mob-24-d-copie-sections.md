# Session du 2026-12-28 · MOB-24, copie des sections · `feat/mob-24-d-copie-sections`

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
- Site : « Copier vers d'autres groupes », à côté de « Nouvelle section ». Téléphone : le même bouton sous les sections, et une feuille. Rien ne s'affiche sans autre groupe dans le module.
- « Thème » devient « Section » dans le formulaire du devoir, l'aide de l'étudiant et deux messages du serveur.

## Vérifié

- Serveur : 110 tests verts, sans base (règles et refus de la copie, architecture, droits des routes). ESLint : 0 erreur, 16 avertissements.
- Site : 20 tests verts (champs, liste des groupes, imports, traductions). ESLint sur `src` : 0 erreur, 16 avertissements.
- Téléphone : 70 tests verts sur 11 suites, dont la feuille de copie. ESLint sur `src` : 0 erreur, 5 avertissements.
- `verifier-neutre` : vert.

## Non vérifié

- `backend/tests/integration/copieSections.test.js` (6 tests sur la base) : écrits, jamais joués. Aucune base ouverte ici ; la CI les joue.
- Parcours `espaceCours` : étape de la copie écrite, jamais jouée. La CI la joue.
- Suites entières du site et du téléphone : la CI.
- Écran réel : 320 px, texte à 200 %, sombre, VoiceOver, TalkBack.
- Arabe : l'espace d'une classe n'existe qu'en français et en anglais, comme avant.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 8, 9, 10 | Règles de la copie, mot « Section » | propositions du plan | validées par le chef, transmis par la coordination le 28 déc. |
| 11 | Section masquée ou à venir ici, du même titre qu'une section que les étudiants de l'autre groupe voient déjà : remplir son objectif ? | proposition : non, la laisser telle quelle et le dire dans la phrase de fin | **en attente du chef** |

En attendant la réponse 11, la règle 8 s'applique sans exception. Elle tient dans une fonction : `champsACompleter`, `backend/services/cours/copieSections.js`.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-24, lot B → #740 ; lot C → relu, PR après #740 ; copie → codée, pas de PR avant la réponse 11.
- Trois jonctions `node_modules` dans le dossier de travail : backend et frontend vers `uix-03-vague-2`, mobile vers `mob-03-image-lancement-court`. Les enlever seules, en premier. Ne rien installer au travers.
- `mobile/src/enseignant/devoirs/textes.js` est aussi modifié par COU-17 : le second des deux à partir réunit `main`.

## Reste à faire, dans l'ordre

1. Réponse 11 : adapter `champsACompleter`, le bilan et ses phrases si le chef retient la proposition, avec un test par cas.
2. Relecture, puis PR après celle du lot C.
3. Corriger ce que la CI refuserait.
4. Recette sur le site et sur un appareil.

## Commandes pour le chef de projet

Rien à pousser avant la réponse 11. Ensuite, la coordination relit et pousse.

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
Fait : copie des sections (serveur, site, téléphone) et mot « Section », testés sans base.
Reste : la question 11, au chef ; les corrections de relecture et de CI.
Première action : te présenter à « Coordination Cursor pour Planner » et demander la réponse 11.
Règles : pas de code hors du plan validé ; tests un processus à la fois, avec le verrou ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
