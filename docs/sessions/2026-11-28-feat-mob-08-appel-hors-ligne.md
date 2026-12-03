# Session du 2026-11-28 · MOB-08 · `feat/mob-08-appel-hors-ligne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, conception demandée par le coordinateur le 28 novembre |
| Dossier de travail | `..\travaux-planner\mob-08-appel-hors-ligne` |
| Base examinée | `3daf2771` (`origin/main` local) |
| Dernier commit de travail | `805b5686`, suivi du commit de cette fiche |

## Objectif de la session

Préparer la conception de l’appel à la main hors ligne sur le web et le mobile, pour arbitrage par le chef.

## Plan

[MOB-08 · Appel à la main hors ligne](../conception/application/mob-08-appel-hors-ligne.md), en attente de validation.

## Fait

- `805b5686` livre le plan seul. Il précise la préparation, la conservation locale, l’heure déclarée et les contrôles serveur, l’envoi, les conflits avec les autres écritures, la correction et l’équivalent papier M-1.
- Cette fiche accompagne le plan dans le bundle incrémental de la branche. Le bac à sable a refusé la création de l’index dans les métadonnées Git du dossier principal. Les deux commits sont préparés dans le dépôt auxiliaire sous `..\mob-08-livraison\metadonnees`.

## Vérifié

- Relu les chemins d’appel manuel, de scan, de clôture, les sessions web et mobile ainsi que le plan M-1 sur `origin/feat/edt-feuille-appel`. M-10 est présent dans la base examinée.
- Plan de 175 lignes, 13 sections, 8 questions et 19 liens locaux contrôlés, 0 lien invalide. `git diff --cached --check` réussi pour le plan.
- 0 test applicatif exécuté, livraison de conception.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 3 | Ordre web et natif, rôles et appareils, préparation et données | Propositions dans le § 3 du plan | Chef |
| 4 à 6 | Critères d’acceptation de l’heure, conflits et visa après réception tardive | Propositions dans le § 3 du plan | Chef |
| 7 à 8 | Protection et rétention des brouillons, correction après coup | Propositions dans le § 3 du plan | Chef |

## État laissé

- MOB-08 → plan rédigé, à faire valider. Le choix de construire MOB-08 est transmis par le coordinateur. La modalité de réalisation sur un chantier ouvert ou par exception reste à confirmer.
- Le lot natif dépend de MOB-02. M-1 fournit le repli papier et le parcours après coup. La base examinée précède son intégration.
- La conception propose une migration additive. Le numéro sera demandé au coordinateur après accord du chef sur le schéma.

## Reste à faire, dans l’ordre

1. Importer le bundle et relire le plan.
2. Faire trancher les huit questions et valider le plan par le chef. Consigner le chantier ou l’exception, l’ordre avec M-1 et MOB-02, puis réserver la migration si le schéma est approuvé.
3. Commiter la validation seule, puis réaliser la fonction dans le périmètre approuvé.

## Import local et publication

Depuis le dossier de travail MOB-08, vérifier que `HEAD` est `3daf2771`, que l’index est vide et que les deux Markdown sont les seuls fichiers livrés présents. Le bundle est incrémental et requiert ce commit de base.

```powershell
$bundle = '..\mob-08-livraison\mob-08-plan.bundle'
git bundle verify $bundle
git fetch $bundle refs/heads/feat/mob-08-appel-hors-ligne
git log --oneline HEAD..FETCH_HEAD
git merge-base --is-ancestor HEAD FETCH_HEAD
```

Si la vérification aboutit et que les deux commits affichés sont ceux du rapport, reprendre leurs métadonnées avec `git reset --mixed FETCH_HEAD`, puis vérifier `git status --short --branch`. Cette commande reprend l’index sans remplacer les fichiers de travail.

Le chef peut ensuite publier avec `git push -u origin feat/mob-08-appel-hors-ligne` depuis ce dossier, puis ouvrir sur GitHub la PR « MOB-08 : conception de l’appel hors ligne » vers `main`.

## Prompt de reprise

```text
Tu reprends MOB-08 sur feat/mob-08-appel-hors-ligne dans
..\travaux-planner\mob-08-appel-hors-ligne.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-08-appel-hors-ligne.md et cette fiche.
Le plan seul est livré. Vérifie l’import du bundle et l’accord du chef
sur le plan et ses huit questions, le chantier, M-1 et MOB-02 avant le code.
Si la migration est approuvée, demande le numéro au coordinateur.
Suis le périmètre validé et mets à jour la fiche de session en fin de travail.
```
