# Session du 13 décembre 2026 · coordination · `doc/coordination-2026-12-13-soir`

| | |
|---|---|
| Fait par | session de coordination (mandat élargi du chef du 10 déc.) |
| Chantiers | A (héberger), B (école seule), D (application mobile) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-13-soir` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Fusionner #518, faire coder le site de VSC-15 par Codex, donner le contrat de S1 à la version C pour 13g, suivre l'avenant 6, avec une seule suite lourde à la fois sur le poste.

## Fait

- **#518 fusionnée** à CI verte, en un commit (`b4e612fd`). Une coupure réseau a interrompu la première attente ; la CI a été relue avant la fusion.
- **VSC-15, lot du site** : Codex a été lancé à 20 h 35. Il s'est arrêté avant de coder, sur un point : la liste des enseignants (`GET /api/enseignants`) est refusée à un compte qui n'a que la planification, jusqu'à R106 (#445). Le coordinateur a tranché un repli : l'encadrant passe en lecture seule, sans changement du serveur. Codex a été relancé à 20 h 42 et a livré à 21 h 03. Relecture, essais et commit par le coordinateur : `6b7424f1` (site) et `8f8760b0` (fiche, avec la relecture).
  - Rejoué : 15 tests Node ; `npm run build` ; `verifier-neutre` ; les parcours `projetsFiliere`, `applications` et `applicationsClavier` sur Chromium, avec un MySQL 8.4.13 jetable (arrêté ensuite) et sans solveur : 13 sur 13.
  - Correctif du parcours : le 403 simulé était consommé par la première lecture, annulée par `StrictMode`.
- **Version C, 13g** : la session avait déjà fusionné `main` et écrit son plan (contrat `docs/api/evenements.md` confirmé). Elle a reçu deux créneaux pour sa suite mobile et un pour l'émulateur. **13g accepté** (`8f97412f`) ; correctif de l'affiche visé puis commité (`35b9f599`) : sur Android, `<Image>` part sans le jeton. Fiche `f8bf6517`.
- **Avenant 6** : remarques ajoutées à la mission MOB-13 : le lot 13k (affiche des annonces, même défaut probable) et l'isolement de la copie gardée par école et par compte, purgée à la déconnexion.
- **Boîte de Codex** : les rapports déjà traités sont rangés dans `sortie\traites\`.
- `suivi.md`, `decisions.md` (trois lignes du coordinateur) et les deux fiches de mission sont à jour.

## État à la fin

- `feat/vsc-15-projets-filiere` (`8f8760b0`, locale) : **prête pour la PR**. Elle contient la **migration 0117**, que le chef appliquera au déploiement. La CI rejouera les parcours.
- `feat/mob-ab-c` (`f8bf6517`, locale) : 13g fini ; la session a clos.
- Metro et le serveur de démo (port 5000) tournent encore, lancés par la session de la version C ; l'émulateur est arrêté.
- La jonction `backend/node_modules` de VSC-15 pointe vers `edt-evenement-fichiers` : ne pas retirer ce dossier avant VSC-15.

## Reste à faire

1. Le chef pousse VSC-15 et ouvre la PR ; le coordinateur remplit la grille du § 9 des règles d'interface (axe-core, RTL, 200 %, réseau lent, poids), puis fusionne à CI verte.
2. Le chef ouvre une **session neuve pour l'avenant 6** (prompt de reprise de `docs/sessions/2026-12-13-feat-mob-ab-c-4.md` sur `feat/mob-ab-c`) ; plan `mob-ab-c-avenant-6.md` visé par le coordinateur (S, sans migration).
3. Après #445 (R106) : recette de VSC-15 avec un compte qui n'a que la planification.
4. Codex : plan de VSC-15b (migration 0118, au chef), puis grille d'interface de VSC-15 ; consignes en boîte, sans lancement.
5. Recette de la version C par Cursor (360 dp à 200 %) ; VSC-15b (plan, migration à réserver) ; Compte › Sur le web › Bibliothèque en https, à attribuer.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et docs/sessions/2026-12-13-doc-coordination-2026-12-13-soir.md (branche doc/coordination-2026-12-13-soir). Applique les skills coordination et relecture-branche ; clos avec fin-de-session.
D'abord : fusionner la PR de doc/coordination-2026-12-13-soir si sa CI est verte (gh par son chemin complet, --admin, --match-head-commit au SHA complet).
Ensuite : Codex a deux consignes dans sa boîte (22 h 18 et 22 h 19) : le plan de VSC-15b (doc/vsc-15b-livrables-equipes, migration 0118, conception seule, au chef), puis la grille d'interface de VSC-15 (seulement si le poste a 2 Go libres) ; lire ses rapports dans boites\codex\sortie, relire, commiter à sa place, porter le plan de VSC-15b au chef. Puis : la PR de VSC-15 (feat/vsc-15-projets-filiere, 8f8760b0, migration 0117), si le chef l'a ouverte : remplir la grille du § 9 des règles d'interface, puis fusionner à CI verte ; viser le plan de l'avenant 6 (MOB-13, avec 13k et l'isolement de la copie gardée) quand la session neuve de la version C le soumet. Une seule suite lourde à la fois sur le poste.
Règles : fusion d'une PR relue et à CI verte, en un seul commit au message propre ; migration, droits, dépendance, serveur ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ; tu ne pousses que tes branches doc/coordination-*. Codex n'écrit pas dans Git : tu relis, testes et commites à sa place. Vérifie les jonctions node_modules avant de retirer un dossier. Lis l'heure réelle avant d'écrire une heure. Le dépôt est public : rien de réel dedans.
```
