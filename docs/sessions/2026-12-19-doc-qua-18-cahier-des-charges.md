# Session du 2026-12-19 · QUA-18 · `doc/qua-18-cahier-des-charges`

| | |
|---|---|
| Fait par | Claude (session de rédaction, VS Code) |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\qua-18-cahier` |
| Dernier commit | voir `git log -1` de la branche (la fiche est commitée avec le dernier lot) |

## Objectif de la session

Un cahier des charges d'ingénieur de Planner, tenu à jour : quatorze parties et des annexes, avec diagrammes et images, besoins matériels mesurés, source en Markdown, PDF par une chaîne reproductible. Fiche de mission : `docs/plan/missions/qua-18-cahier-des-charges.md` (sur la branche de coordination).

## Plan

[qua-18-cahier-des-charges.md](../conception/qualite/qua-18-cahier-des-charges.md), **visé par le chef le 19 déc.** (propositions 6, 7 et 8 acceptées). Section « Écarts constatés à la réalisation » à la fin du plan.

## Fait

- Plan commité seul, puis visa noté.
- Chaîne : `docs/cahier-des-charges/generer.ps1` (pandoc 3.1.13 et mermaid-cli 11.4.2 en Docker, épinglés par empreinte ; XeTeX de MiKTeX), `verifier.mjs`, `etat-modules.mjs`, `figures.mjs`, `gabarit/cdc.latex` et `cdc.lua`.
- Parties 1 à 14 et annexes A à C ; 10 figures (7 diagrammes Mermaid, 1 image du dépôt réutilisée, 2 autres Mermaid), tableau d'état des 31 modules tiré du suivi.
- Ligne QUA-18 dans `docs/plan/modules/QUA-qualite-docs.md`.

## Vérifié

- `generer.ps1` produit `build\cahier-des-charges-V1.0.pdf` (environ 43 pages, 2 Mo) de bout en bout, plusieurs fois ; pages relues à l'image.
- `verifier.mjs` : 16 fichiers, aucun écart (liens, adresses IP, noms d'école, dossier de terrain, somme des limites mémoire 4 224 Mio refaite depuis le compose, colonnes « Provenance » remplies).
- Le contrôle de secrets du dépôt a passé à chaque commit.
- **Non fait** : relecture par un tiers ; impression en niveaux de gris (EP-18 C) ; test sur un autre poste.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Chaîne de production | Pandoc en Docker + XeTeX de MiKTeX du poste | tranchée |
| 2 | PDF commité ? | non | tranchée |
| 3 | Plan type | 14 parties, tel quel | tranchée |
| 4 | Versions | numéro, révisions, marque `doc-cdc-V<n>` posée par le chef | tranchée |
| 5 | Essai de charge | cité « à mesurer », plan à part | tranchée |
| 6 à 8 | profil du serveur, cas réel, nom du projet | acceptées au visa | tranchées |

## État laissé

- État de la fonction, pour `suivi.md` : QUA-18 → V1 écrite, relecture du coordinateur à faire.
- Chantier QUA : QUA-13, QUA-15 restent.

## À savoir pour le coordinateur

1. **MiKTeX du poste** : son miroir de paquets (`mirror.marwan.ma`) est injoignable, donc aucun paquet ne s'installe. Le gabarit maison évite `footnote`, `bookmark` et autres. Le chef peut changer de miroir dans la console MiKTeX s'il veut le gabarit pandoc par défaut.
2. **Chiffres du 19 déc.** : le cas réel et les relevés de tests viennent de `decisions.md` de la branche de coordination (pas encore sur `main`). Les liens du cahier visent des fichiers de `main` ; aucun ne vise `decisions.md` par ligne.
3. **E6b** : résultats non disponibles à l'écriture ; partie 9 les dit « à mesurer », V1.1.
4. **Hors périmètre, relevé** : `docs/SERVER_PROFILE.md` cité par la fiche n'existe pas (remplacé par `docs/recette/serveur-2026-11.md`). Les anciens fichiers de recette ont eu une adresse IP (retirée de l'arbre par #572) ; ce cahier n'en contient aucune.
5. **Mon environnement** : une partie du cahier (états, tests) se périme vite ; `etat-modules.mjs` régénère le tableau d'état.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur (périmètre, chiffres, provenance).
2. Le chef pousse, ouvre la PR, pose la marque `doc-cdc-V1.0` et joint le PDF à la version.
3. V1.1 : résultats d'E6b, table des routes en annexe, essai de charge quand son plan existera.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-18-cahier" push -u origin doc/qua-18-cahier-des-charges
gh pr create --base main --head doc/qua-18-cahier-des-charges --title "QUA-18 : cahier des charges d'ingénieur (V1)" --fill
# Produire le PDF (Docker, Node et MiKTeX requis) :
powershell -File "..\travaux-planner\qua-18-cahier\docs\cahier-des-charges\generer.ps1"
```

## Prompt de reprise

```text
Tu reprends QUA-18 (cahier des charges d'ingénieur) du chantier QUA, sur la branche doc/qua-18-cahier-des-charges,
dans le dossier ..\travaux-planner\qua-18-cahier.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
le plan docs/conception/qualite/qua-18-cahier-des-charges.md, docs/cahier-des-charges/README.md et cette fiche.
Fait : V1 complète (14 parties, annexes, 10 figures, chaîne de génération).
Reste : intégrer les résultats d'E6b (partie 9, V1.1), la table des routes (annexe), l'essai de charge quand son plan existera ; corriger après la relecture du coordinateur.
Règles : dépôt public (aucune IP, aucun nom d'école, rien de donnees-terrain) ; tout chiffre avec sa provenance ;
node docs/cahier-des-charges/verifier.mjs avant chaque génération ; suivi.md non modifié ; jamais de git push ; aucun co-auteur dans les commits.
```
