# Session du 2026-12-29 · MOB-14 · `doc/mob-14-demo-testeurs`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-14-demo-testeurs` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Permettre à des membres de l'école pilote d'essayer toute l'application mobile à distance.

## Plan

`docs/conception/application/mob-14-demo-testeurs.md`, en attente du « validé » du chef.

## Fait

- Plan écrit. Aucun code, une seule lecture sur le serveur, rien d'ouvert sur Internet.

## Skills appliqués

- `unslop` : phrases courtes, un seul mot par chose.
- `securite-droits` : autres comptes fermés avant l'envoi de la base, actions du compte partagé refusées, fichiers en lecture seule, relecture de sécurité avant l'ouverture.
- `protection-donnees` : durée de garde des dépôts et des journaux, envois à des tiers nommés, données fictives seulement.

## Vérifié

- Lu dans le code : limites de débit, choix de l'installation, jeu fictif, Compose de production.
- Mesuré sur le serveur, à la demande du chef, par une commande de lecture : 5,9 Go de mémoire disponible, 53 Go de disque libre.
- Non essayé : Expo derrière une adresse HTTPS avec un compte de test.

## Questions

Question 5 du plan : répondue, le site reste fermé. Les quatre autres sont au chef.

## État laissé

- MOB-14 : plan à valider.

## Reste à faire, dans l'ordre

1. « Validé » du chef.
2. Étapes 2 à 7 du plan.

## Prompt de reprise

```text
Tu reprends MOB-14, l'installation de démonstration pour des testeurs à distance,
dans le dossier ..\travaux-planner\mob-14-demo-testeurs.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-14-demo-testeurs.md
et cette fiche (docs/sessions/2026-12-29-doc-mob-14-demo-testeurs.md).
Aucun fichier de déploiement avant le « validé » du chef, aucune ouverture sur Internet sans son accord exprès.
Tu ne te connectes jamais au serveur : tu écris les commandes pour le chef.
Règles : questions avant toute supposition ; suivi.md non modifié ; jamais de git push.
```
