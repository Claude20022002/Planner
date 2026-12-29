# Session du 2026-12-29 · MOB-14 · `feat/mob-14-demo-testeurs`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-14-demo-testeurs` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Écrire l'installation de démonstration de l'application mobile, puis appliquer la relecture de sécurité.

## Plan

`docs/conception/application/mob-14-demo-testeurs.md`, validé par le chef le 29 décembre.

## Fait

- `deploy/demo-mobile/` : Compose, Caddyfile, image Expo, secrets, seau, fermeture des comptes, remise à zéro, garde du disque, procédure.
- `docs/recette/demo-mobile.md` : parcours étudiant et enseignant pour les testeurs.
- Relecture de sécurité : verdict « à corriger avant l'ouverture », corrections appliquées, écart à relire.

## Skills appliqués

- `unslop` : phrases courtes, un seul mot par chose, commentaires utiles seulement.
- `securite-droits` : refus par défaut, limites par conteneur, secrets propres à la démonstration, relecture avant ouverture.
- `protection-donnees` : données fictives, sessions des testeurs non lisibles, données de référence hors de git.

## Vérifié

- Caddy réel sur le PC, devant un faux serveur : 16 appels refusés (403) sous plusieurs écritures de l'adresse ; connexion, renouvellement et déconnexion passent ; écritures vers Expo et vers les fichiers refusées (405).
- Garde du disque, espace simulé : ouverte à 30 Go, fermée à 10 Go, fermée si la mesure est illisible ; les autres conteneurs restent en marche.
- `mysqld --disable-log-bin` : journal binaire coupé. Quota de 5 Go lu sur le seau.
- Base : aucun rôle ajouté aux deux comptes, 760 autres comptes fermés, aucun administrateur actif.
- Non essayé : installation complète, remise à zéro, garde sous cron, Expo derrière HTTPS. Le PC n'a pas la mémoire pour tout lancer ; ces essais se font sur le serveur, avant l'ouverture.

## Questions

Aucune.

## État laissé

- MOB-14 : codée, non installée, non ouverte. Installation autorisée par le chef ; l'ouverture aux testeurs demande son accord.

## Reste à faire, dans l'ordre

1. Relecture de l'écart par la session de sécurité.
2. Installation sur le serveur sans `demo-caddy`, puis contrôles du `LISEZMOI.md`.
3. APK et Expo du même commit de `main`, essai du chef hors du Wi-Fi.
4. Accord du chef, envoi aux testeurs, retrait après sept jours.

## Prompt de reprise

```text
Tu reprends MOB-14, l'installation de démonstration pour des testeurs à distance,
dans le dossier ..\travaux-planner\mob-14-demo-testeurs, branche feat/mob-14-demo-testeurs.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-14-demo-testeurs.md, deploy/demo-mobile/LISEZMOI.md
et cette fiche (docs/sessions/2026-12-29-feat-mob-14-demo-testeurs.md).
Aucune ouverture aux testeurs sans l'accord exprès du chef et sans relecture de sécurité favorable.
Règles : questions avant toute supposition ; suivi.md non modifié ; jamais de git push.
```
