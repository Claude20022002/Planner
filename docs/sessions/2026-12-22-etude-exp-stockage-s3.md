# Session du 2026-12-22 · EXP (étude) · `etude/exp-stockage-s3`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), session d'étude demandée par le chef le 21 déc. à 23 h 26 |
| Chantier | EXP (étude hors chantier, demandée par le chef) |
| Dossier de travail | `..\travaux-planner\exp-stockage-s3` |
| Dernier commit | celui de cette fiche ; avant elle `7509ba20` |

Session commune avec `etude/exp-revue-dependances` (fiche à part sur cette branche-là).

## Objectif de la session

Vérifier si `pgsty/minio` (image de production) reçoit encore des correctifs, puis tester Garage et SeaweedFS en local sur la recette de BIB-05 à BIB-07a, et rendre une recommandation.

## Plan

Étude, sans code de production : [etude-exp-stockage-s3.md](../conception/exploitation/etude-exp-stockage-s3.md), banc dans [etude-exp-stockage-s3/](../conception/exploitation/etude-exp-stockage-s3/).

## Fait

- `3e9b3858` : l'étude et son banc (compose, Caddyfile, recette, charge, phases, expiration ; modèles sans clé).
- `7509ba20` : les réponses du chef (§ 9).

## Vérifié

- `pgsty/minio` : dernière image `RELEASE.2026-08-04` (la nôtre) ; le projet continue sous `pgsty/silo` (10 versions, dernière `2026-12-16`), d'après Docker Hub et l'API GitHub.
- Recette `recette.mjs` (SDK 3.1164.0) : MinIO 27/32, Silo 28/32, Garage 23/32 (25 avec la règle CORS en minuscules), SeaweedFS 31/33. Les échecs restants viennent de la réécriture du Host par Caddy, plus le CORS de MinIO et le 400 de Garage à l'expiration.
- **Constat** : la règle actuelle de Caddy (`header_up Host minio:9000`) donne 403 à tous les liens signés de Planner, MinIO compris ; elle ne sert que la façon de signer de StudyLib.
- Mémoire à 256 Mo : aucun incident sous charge. À 128 Mo, seul Garage passe les phases en série ; tous tombent sous 48 flux à la fois. SeaweedFS a été tué à 256 Mo pendant la copie.
- Migration rclone 1.76.1 (`planner` 410 objets, 650 Mo, et `studylib` 40 objets) : 0 différence vers Garage et SeaweedFS, 2e passe vide. Silo relit tel quel le dossier `/data` de MinIO (450 objets).
- Pas lancé : le trajet complet derrière Traefik et TLS ; aucune mesure sur le serveur.
- `scripts/verifier-sensible.mjs` : aucun secret ; banc Docker arrêté et retiré.

## Reprise du 22 déc. (même jour)

- Plans courts écrits, sans code : [exp-silo-passage-image.md](../conception/exploitation/exp-silo-passage-image.md) et [exp-caddy-hote-fichiers.md](../conception/exploitation/exp-caddy-hote-fichiers.md). Identifiants non attribués (c'est au coordinateur) ; **validation du chef en attente** (serveur et sécurité). Leurs questions numérotées sont dans chaque plan (Silo : 1 à 5 ; Caddy : 1 à 4).
- Aucune branche de code créée avant le « validé ».

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Borne mémoire pour un petit serveur | 256 puis 128 Mo (chef, 21 déc.) | répondue |
| 2 | Migration des deux seaux avec rclone | oui (chef, 21 déc.) | répondue |
| 3 | Passer à `pgsty/silo` maintenant | oui, fonction EXP courte (chef, 22 déc.) | répondue |
| 4 | Correctif de Caddy : où | fonction EXP (chef, 22 déc.) | répondue |
| 5 | Garage au plan après le retrait de StudyLib | — | ouverte, au chef |

## État laissé

- Étude du stockage → **faite**, à relire par le coordinateur ; branche locale, pas poussée.
- Deux fonctions EXP à inscrire par le coordinateur : passage à `pgsty/silo` ; règle de Caddy de l'hôte des fichiers.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
1 bis. Le chef vise les deux plans courts (réponses à leurs questions).
2. Le coordinateur inscrit les décisions du 22 déc. dans `decisions.md` et les deux fonctions EXP dans `suivi.md`.
3. Fonction EXP « Silo » (dans l'ordre accepté : après #591 et le correctif Vite et nginx).
4. Fonction EXP « règle de Caddy », avant toute activation du chemin natif de BIB-07a.

## Commandes pour le chef de projet

Depuis le dépôt principal :

```powershell
git push -u origin etude/exp-stockage-s3
gh pr create --base main --head etude/exp-stockage-s3 --title "EXP : étude du stockage S3 (Silo, Garage, SeaweedFS)" --fill
```

## Prompt de reprise

```text
Tu reprends l'étude du stockage S3 (EXP), branche etude/exp-stockage-s3,
dossier ..\travaux-planner\exp-stockage-s3.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/exploitation/etude-exp-stockage-s3.md et cette fiche
(docs/sessions/2026-12-22-etude-exp-stockage-s3.md).
Fait : étude complète et banc local, réponses du chef au § 9 (Silo maintenant, correctif de Caddy en fonction EXP).
Reste : relecture par le coordinateur ; les deux fonctions EXP sont à concevoir (plan court, visa) avant tout code.
Question en attente : Garage au plan après le retrait de StudyLib (chef).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
