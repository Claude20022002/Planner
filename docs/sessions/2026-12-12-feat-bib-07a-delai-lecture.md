# Session du 2026-12-12 · BIB-07a · `feat/bib-07a-delai-lecture`

| | |
|---|---|
| Fait par | Codex |
| Chantier | BIB |
| Dossier de travail | `..\travaux-planner\bib-07a-delai-lecture` |
| Dernier commit | `4be59141` (base du dossier) |

## Objectif et état

Le [plan court](../conception/bibliotheque/bib-07-cours-service-interne.md#13-délai-de-lecture-des-dépôts-natifs-proposition-du-12-déc) propose 120 s sans nouvel octet. Il chiffre le transfert à 400 kbit/s, précise la réponse 408 et décrit les tests de restitution des places. Plan présent dans le dossier de travail et à commiter. Relecture du coordinateur puis visa du chef. Guide Modern Web Guidance : aucun (lecture HTTP côté serveur).

## Vérifié

Sur Node 22.23.4, `http.createServer().requestTimeout` vaut 300 000 ms. À 400 kbit/s, 120 s ne transportent que 6 Mo et 20 Mio prennent environ 419 s. Vérification des points d'intégration dans la branche et du traitement XHR sur le site. Aucun test produit à ce stade de conception.

## Commandes pour le chef de projet

Depuis ce dossier de travail, avec accès Git en écriture, consigner le plan seul puis la fiche.

```powershell
git add -- docs/conception/bibliotheque/bib-07-cours-service-interne.md
git commit -m "BIB-07a : proposer un délai de lecture pour les dépôts"
git add -- docs/sessions/2026-12-12-feat-bib-07a-delai-lecture.md
git commit -m "BIB-07a : consigner la remise du plan de lecture"
```

Après la relecture du coordinateur, le chef peut publier le plan pour validation.

```powershell
git push -u origin feat/bib-07a-delai-lecture
gh pr create --base main --head feat/bib-07a-delai-lecture --title "BIB-07a : délai de lecture des dépôts de supports" --fill
```

## Prompt de reprise

```text
Reprends BIB-07a, délai de lecture, sur feat/bib-07a-delai-lecture dans
..\travaux-planner\bib-07a-delai-lecture. Lis AGENTS.md, la mission, cette fiche
et le § 13 de bib-07-cours-service-interne.md. Vérifie que le plan a été commité
seul, puis attends la relecture du coordinateur et le visa du chef sur les deux
questions du plan. Commence alors le code dans le périmètre validé. Laisse le
chemin natif éteint. Garde suivi.md intact. Ne pousse pas.
```
