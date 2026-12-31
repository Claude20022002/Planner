# Session du 2026-12-31 · MOB-29 · `feat/mob-29-medias-question`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination de Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-29-medias` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Étape 1 : un prof ajoute, change, retire et décrit l'image d'une question depuis son téléphone.

## Plan

[mob-29-medias-question.md](../conception/mobile/mob-29-medias-question.md), validé par le chef le 31 décembre : « Oui je valide ».

## Fait

- **Ajouter une image** dans la carte d'une question : prendre une photo, choisir une photo, ou « Mes images ». La photo est réduite en JPEG de 1 600 px sur le téléphone.
- **Pendant l'envoi**, le prof continue d'écrire. La carte attend l'image avant de s'enregistrer ; fermer l'écran arrête l'envoi.
- **Changer, Retirer**, et une description lue aux étudiants qui ne voient pas l'image.
- **La carte fermée** dit « Avec une image », « Avec un son » ou « Avec une vidéo ». Un son ou une vidéo du site gardent leur extrait tant qu'on ne les change pas.
- Serveur inchangé, aucune migration, aucun module natif.

## Skills appliqués

- `conception-mobile` : choix dans la carte et non dans une feuille ; boutons de 48 points ; dix images à la fois dans « Mes images ».
- `impeccable` : une action par ligne, états d'attente, de refus et de liste vide écrits ; aucune couleur hors de la charte.
- `react-native-best-practices` : les médias se lisent une seule fois par quiz ; la copie locale est effacée après chaque envoi.
- `securite-droits` : le serveur garde ses contrôles (prof connecté, type, signature, taille, quota, propriétaire du média) ; le téléphone n'envoie que du JPEG.
- `unslop` : phrases courtes, un refus dit quoi faire.

## Vérifié

- Toute la suite du téléphone : 2 132 tests verts, dont 19 nouveaux sur l'image d'une question ; ESLint sans erreur.
- Tests avec un serveur simulé seulement. **Pas encore vu sur un téléphone** : ni l'appareil photo, ni la galerie, ni le lecteur d'écran, ni le thème sombre.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` : MOB-29 → étape 1 codée, à relire ; étapes 2 et 3 à faire

## Reste à faire, dans l'ordre

1. Relecture, puis essai sur un iPhone : appareil photo, galerie, image dans une partie en direct.
2. Pendant cet essai, regarder le format que rend la galerie pour une vidéo : le serveur refuse `.mov`.
3. Étape 2 : vidéo et son, et la suppression d'un média.
4. Étape 3 : le temps d'une question avec un son ou une vidéo.

## Prompt de reprise

```text
Tu reprends MOB-29 (image, son ou vidéo dans une question, depuis le téléphone), sur feat/mob-29-medias-question,
dans ..\travaux-planner\mob-29-medias.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan et cette fiche.
L'étape 1 (image) est codée et testée. Reste : relecture, essai sur iPhone, puis étapes 2 et 3.
```
