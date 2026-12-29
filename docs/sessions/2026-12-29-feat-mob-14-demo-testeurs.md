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
- Sur le serveur, sans adresse publique (12 h 19 à 12 h 35) : installation, remise à zéro, connexion, renouvellement et déconnexion des deux comptes, lectures, refus, journal binaire coupé. Expo : manifeste à l'adresse publique, code assemblé en 107 s la première fois, 2 s ensuite, sans jeton dedans.
- Garde sous minuterie systemd, seuil relevé pour l'essai : l'entrée fermée à la minute, les autres conteneurs en marche. cron n'est pas installé sur ce serveur : `minuteries.sh` le remplace.
- Emploi du temps fictif publié pour toutes les classes : l'étudiant ne voit que les mois publiés.
- Non essayé : Expo Go sur un vrai iPhone par l'adresse HTTPS.

## Questions

Aucune.

## État laissé

- MOB-14 : codée, installée sur le serveur, non ouverte. L'ouverture demande l'accord du chef.

## Reste à faire, dans l'ordre

1. Accord du chef, puis `demo-caddy` et les contrôles du `LISEZMOI.md` par l'adresse publique.
2. APK et Expo du même commit de `main`, essai du chef hors du Wi-Fi.
3. Accord du chef, envoi aux testeurs, retrait après sept jours.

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
