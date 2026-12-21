# Session du 2026-12-10 · VSC-03a · `doc/vsc-03a-justificatifs`

| | |
|---|---|
| Fait par | Claude (Sonnet 5.5, Claude Code) ; la fiche de mission recommandait Fable 5.2 ou Opus 5.5 |
| Chantier | VSC (lot 1b de MOB-13) |
| Dossier de travail | `..\travaux-planner\vsc-03a-justificatifs` |
| Dernier commit | voir `git log -1` de la branche (le sha s'écrit après le commit de cette fiche) |

## Objectif de la session

Écrire le **plan de conception** de VSC-03a (justificatifs d'absence) : l'étudiant voit ses absences et dépose un justificatif, la scolarité l'accepte ou le refuse avec un motif, l'absence devient justifiée. **Aucun code.**

## Plan

[docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md](../conception/vie-scolaire/vsc-03a-justificatifs-absence.md), **en attente du visa du chef**. Taille estimée : L en trois lots M (serveur, téléphone, site).

## Fait

- Lu : AGENTS.md, README du plan, fiche de mission, plan MOB-13 (questions 7 et 20, avenant 1), fin de `decisions.md`, règles d'interface, et le code de l'appel (`presenceRoutes.js`, `services/presences/*`), du stockage MinIO (`bibliotheque/stockage.js`, `devoirs/*`), des droits (`habilitations/*`), des notifications (`push.js`), du journal d'accès et de l'application mobile.
- Plan écrit (11 sections, deux diagrammes, 17 questions avec proposition).
- Ligne VSC-03 de `docs/plan/modules/VSC-vie-scolaire.md` mise à jour.

## Constats qui changent le plan (à lire avant les questions)

1. **L'absence n'a pas de ligne** (`Presences` ne porte que présent et en retard ; pas de statut « excusé », décision du 15 oct.). Le justificatif s'attache à un couple (séance, étudiant) ; « justifiée » est un **état lu** par un seul service, jamais un statut ajouté à l'appel.
2. **Aucune route ne rend à l'étudiant ses absences** ; `GET /presences/miennes` ne rend que ses présences, 100 au plus. La version C les recalcule sur le téléphone et dit elle-même que « justifiée » attend un lot serveur. Le plan propose la route serveur (question 16, au coordinateur).
3. **Le lien signé de 5 minutes** des autres fichiers passe par l'adresse publique de MinIO. Pour un certificat médical, le plan propose une lecture par le serveur, sans lien (question 10), ce qui ajoute une fonction à `stockage.js` (propriétaire BIB).
4. **Les envois de fichiers passent le nom en paramètre d'adresse** et le journal d'accès ne le masque pas. Le plan ne reçoit ni ne garde aucun nom de fichier.
5. **Les comptes `admin` d'avant ADM-01 portent les six rôles, dont `scolarite`** : tant que l'école n'a pas réparti ses rôles, tout administrateur lirait les justificatifs. Prérequis d'activation (question 11) et test qui le documente.
6. **`expo-document-picker` n'est pas dans le mobile** : joindre un PDF depuis le téléphone est une dépendance, donc au chef (question 13).

## Vérifié

Rien n'a été exécuté : plan seul. Les références de code (fichiers et lignes) sont lues sur `eb89b5ed`, la tête de `origin/main` au 10 déc. Les lignes citées sont approximatives à ± 3 lignes près pour `devoirFichierRoutes.js` et `historique.js`.

## Questions

Les 17 questions du § 3 du plan, avec leurs propositions. Celles de la mission : 1 (formats), 2 (taille), 3 (durée de garde), 4 (écran de la scolarité), 5 (notification).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 15 | produit, fichiers, sécurité, activation (§ 3 du plan) | | **au chef** |
| 16 | qui écrit la liste des absences (serveur, ce plan, ou « socle » de la session C) | | **au coordinateur** |
| 17 | numéro de migration (rien n'est pris) | | **au coordinateur** |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VSC-03a → **plan écrit, en attente du visa du chef** ; migration à réserver ; taille estimée L (trois lots M) au lieu de M.
- Chantier VSC : VSC-03a ouvert par la mission du 9 déc. ; les autres fonctions de VSC ne changent pas.
- **Fichiers que les lots de code toucheront et que d'autres missions peuvent tenir** (à contrôler par le coordinateur) : `backend/services/habilitations/matrice.js` (pile ADM-01), `backend/services/bibliotheque/stockage.js` (BIB), `mobile/src/i18n.js` (ligne d'import), `mobile/src/alertes/liens.js`, le menu du site (UIX-14).

## Reste à faire, dans l'ordre

1. Le chef répond aux questions 1 à 15 et vise le plan ; le coordinateur répond aux questions 16 et 17.
2. Lot 1 (serveur), puis lots 2 et 3 en parallèle (§ 9 du plan), chacun avec son plan court ou son avenant si le plan change.

## Commandes pour le chef de projet

Aucun `git push` n'a été fait (AGENTS.md : le chef seul pousse).

```powershell
git -C "..\travaux-planner\vsc-03a-justificatifs" push -u origin doc/vsc-03a-justificatifs
gh pr create --base main --head doc/vsc-03a-justificatifs --title "VSC-03a : plan des justificatifs d'absence" --fill
```

Sans accès au dépôt distant : `git bundle create vsc-03a.bundle origin/main..doc/vsc-03a-justificatifs`.

## Prompt de reprise

```text
Tu reprends VSC-03a (justificatifs d'absence), lot 1b de MOB-13, chantier VSC,
sur la branche doc/vsc-03a-justificatifs, dans le dossier ..\travaux-planner\vsc-03a-justificatifs.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md
et cette fiche (docs/sessions/2026-12-10-doc-vsc-03a-justificatifs.md).
Fait : le plan est écrit (17 questions avec proposition), la ligne VSC-03 du module est à jour.
Reste : enregistrer les réponses du chef dans le § 3 du plan, corriger le plan en conséquence,
remplir la ligne « Validé » seulement après son accord, puis seulement commencer le lot 1 (serveur)
sur une branche feat/vsc-03a-serveur, avec le numéro de migration réservé par le coordinateur.
Questions en attente : 1 à 15 (chef), 16 et 17 (coordinateur).
Règles : pas de code avant le visa ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md et decisions.md non modifiés ; jamais de git push ;
aucune ligne de co-auteur ni mention d'IA dans les commits.
```
