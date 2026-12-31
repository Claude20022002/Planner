# Session du 2026-12-31 · QUA-19, lot 14 · `fix/depots-places-et-portee`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\lot-14-depots` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Demande du chef, le 31 décembre : corriger les points de l'audit et suivre l'OWASP Top 10. Ce lot : les dépôts de fichiers et les quotas.

## Plan

Correctif, plan court.

- **Portée d'abord** : copie, énoncé, pièce jointe d'annonce et photo d'avis vérifient le droit avant de lire le fichier.
- **Places** (`utils/placesDepot.js`) : un dépôt à la fois par compte ; quatre par école et six par serveur pour les copies, rendus, remises, pièces jointes et photos. Sans place libre, la demande attend vingt secondes au plus sans charger la mémoire. Les supports de cours gardent leur limite de deux (décision du 12 décembre).
- **Débit minimal** : un envoi sous 5 Ko/s de moyenne après une minute est coupé.
- **Devoirs** : trente dépôts par heure et par compte, comme la Bibliothèque. L'attente d'une place ne met personne en retard.
- **Quotas** de l'IA et de l'espace des médias : comptés et écrits sous un verrou du compte (`services/verrouCompte.js`).
- **En-têtes** : une réponse qui porte un lien signé n'est gardée par aucun cache ; l'hôte des fichiers envoie `nosniff`.
- **Formats d'une copie** : les anciens `.doc` et `.ppt` sont refusés, au serveur, sur le site et sur le téléphone, avec une phrase qui dit quoi envoyer. L'énoncé du prof et la Bibliothèque les acceptent encore.
- Aucune migration.

## Décisions

- Le 31 décembre, le chef a répondu sur les formats : un rapport en PDF ou .docx, une présentation en .pptx ou PDF. Les `.doc` et `.ppt` sortent donc des copies. Choisir les formats selon la nature du travail : plan COU-19.
- Pas fait : refuser les PDF à contenu actif. Le contrôle des PDF utilisé pour les justificatifs refuserait aussi des rapports ordinaires : beaucoup de PDF faits avec LaTeX portent une action à l'ouverture.
- Un prof qui dépose dans deux sections en même temps voit son second envoi refusé avec un message clair. Une même zone de dépôt envoie déjà ses fichiers l'un après l'autre.

## Skills appliqués

- `securite-droits` : le refus se prononce avant la lecture du corps ; 404 hors de la classe ; une demande réveillée par une autre école garde son contexte (test).
- `unslop` : un seul module de places au lieu de deux copies du même code ; messages courts.
- `relecture-branche` : à faire par une autre lecture que la mienne.

## Vérifié

- 152 tests ciblés sans base verts ; ESLint sans erreur.
- Avec une base MySQL jetable : 128 tests verts sur 129 au second passage. L'échec venait du test lui-même (il envoyait 20 Mo à une route qui répond sans les lire) ; réécrit, le fichier passe, 13 sur 13.
- Suite complète sans base : 2 682 tests verts sur 2 683. L'échec demandait de déclarer l'en-tête sans cache des devoirs dans la liste des montages ; fait (`194ab7858`), le fichier passe, 9 sur 9.

- Formats d'une copie, le 31 au matin : 24 tests avec base, 15 sans base, 18 du site et 57 du téléphone verts ; ESLint sans erreur.

## État laissé

- État, pour `suivi.md` : QUA-19, lot 14 → codé, relecture à faire

## Reste à faire, dans l'ordre

1. Relecture.
2. Envoi dans la fenêtre choisie par le chef.

## Prompt de reprise

> Reprends QUA-19, lot 14, sur `fix/depots-places-et-portee`. Lis AGENTS.md et cette fiche. Fais la relecture avec `relecture-branche`, corrige. Ne pousse pas.
