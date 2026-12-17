# Session du 13 décembre 2026 · coordination · `doc/coordination-2026-12-13-apres-midi`

| | |
|---|---|
| Fait par | session de coordination (mandat élargi du chef du 10 déc.) |
| Chantiers | A (héberger), B (école seule), D (application mobile) ; C en pause, sauf ce que le chef a relancé (S1) |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-13-midi` |
| Dernier commit | voir `git log -1` (commit de cette fiche) |

## Objectif de la session

Fusionner #513 et #514, faire avancer la version C (avenant 5) avec le rendu en direct sur l'émulateur, lancer le proxy des dépôts et les supports des événements, et traduire en travail les demandes du chef sur l'application.

## Fait

**Fusionnées à CI verte, en un commit chacune** (avec `--admin` depuis la protection de `main`) :

| PR | Contenu | Commit sur `main` |
|---|---|---|
| #513 | coordination du 13 déc. au matin | `e230dc70` |
| #514 | coordination de midi, `CODEOWNERS`, missions de l'avenant 5 et du proxy | `d1c9bdc9` |
| #515 | BIB-07a : les deux Nginx transmettent les dépôts au fil de l'eau (720 s), journaux masqués | `1e0a2bab` |
| #517 | MOB : la filière de l'étudiant dans `GET /api/auth/me` (budget du banc relevé à 6 requêtes) | `a69d8092` |
| #516 | EDT S1 : affiche et pièces jointes d'un événement (migration 0116) | `e2dc78b2` |

**Relu, testé et commité à la place de Codex** :
- proxy : journaux masqués (`c6d2915e`), `nginx -t` des deux fichiers et masquage vérifié sur un Nginx lancé ;
- S1 : deux règles de sécurité (`1d32682b`) ; correctifs du coordinateur : `planification()` transmet `next`, fichiers de démo binaires, PDF de démo permis par `verifier-neutre`, parcours qui lit « Début * » (`723945d0`) ;
- filière du compte : plan validé (S), code (`d2a01b7b`) ;
- charte version 8, jeton `texte-mini` (`776cbc49`, sur `feat/mob-ab-c`) ;
- VSC-15 : plan (Codex) visé par le chef, serveur (`b405319e`) avec un correctif du coordinateur (la clé étrangère visait `Filieres` au lieu de `Filiere`).

**Version C** (sessions Claude de l'avenant 5, puis du lot 12) : 13a à 13f, navigateur intégré, pastille du Compte, tuile Documents, lot 12 : tous relus et acceptés ; tête `9b7525fe`, locale.

**Décisions du chef inscrites** (`decisions.md`) : logos des modules sur les tuiles, pièces jointes sur données mobiles, signature de l'auteur, Documents dans Applications, VSC-15 et VSC-15b (livrables, équipes, encadrant principal dès la V1), plan du lot 12.

**Missions écrites** : [MOB-13](../plan/missions/mob-13-logos-pieces-signature.md) (avenant 6), [VSC-15](../plan/missions/vsc-15-projets-filiere.md) ; logos « Idées » et « Projets » ajoutés à la mission de Fahd.

## État à la fin

- Branches locales, non poussées : `feat/mob-ab-c` (`9b7525fe`, fiche `2026-12-13-feat-mob-ab-c-3.md`), `feat/vsc-15-projets-filiere` (`b405319e`), cette branche.
- Le chef applique la migration **0116** au déploiement ; la recette du proxy précède le chemin natif ; `nginx -v` du VPS reste à relever.
- Le poste tombe à 0,4 Go libre avec l'émulateur, Metro et une suite de tests : Android a redémarré deux fois. Une seule suite lourde à la fois.
- Base MySQL jetable `coord_s1_mysql` arrêtée. Metro tourne dans la session du lot 12 ; le serveur de démo (port 5000) et l'émulateur tournent.

## Reste à faire

1. **VSC-15, lot du site** : formulaire du responsable, fiche imprimable, démo fictive, parcours ; par Codex, quand la mémoire le permet ; puis une PR pour la V1 (migration 0117 à appliquer par le chef).
2. **Version C** : 13g (écran de l'événement, contrat `docs/api/evenements.md` sur `main`), puis l'avenant 6 (MOB-13), puis la recette de Cursor (360 dp à 200 % à revoir).
3. **VSC-15b** : plan des livrables et des équipes, migration à réserver.
4. Compte › Sur le web › Bibliothèque ouvre le serveur de démo en https : à attribuer.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc.). Lis AGENTS.md, CLAUDE.md, docs/plan/README.md, le haut de docs/plan/suivi.md, la fin de docs/plan/decisions.md et docs/sessions/2026-12-13-doc-coordination-2026-12-13-apres-midi.md. Applique les skills coordination et relecture-branche ; clos avec fin-de-session.
D'abord : fusionner la PR de doc/coordination-2026-12-13-apres-midi si sa CI est verte (gh par son chemin complet, --admin, --match-head-commit au SHA complet).
Ensuite : lancer Codex sur le lot du site de VSC-15 (feat/vsc-15-projets-filiere, b405319e ; plan docs/conception/vie-scolaire/vsc-15-projets-filiere.md), une seule suite lourde à la fois sur le poste ; envoyer le contrat de S1 à la session de la version C pour 13g ; suivre l'avenant 6 (mission MOB-13).
Règles : fusion d'une PR relue et à CI verte, en un seul commit au message propre ; migration, droits, dépendance, serveur ou produit sans visa : au chef. Pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ; tu ne pousses que tes branches doc/coordination-*. Codex n'écrit pas dans Git : tu relis, testes et commites à sa place. Vérifie les jonctions node_modules avant de retirer un dossier. Lis l'heure réelle avant d'écrire une heure. Le dépôt est public : rien de réel dedans.
```
