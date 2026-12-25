# Session du 13 décembre 2026 · VSC-15b · `doc/vsc-15b-livrables-equipes`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VSC, pilote du supérieur |
| Dossier de travail | `..\travaux-planner\vsc-15b-livrables-equipes` |
| Dernier commit | `8f8760b0` |

## Objectif de la session

Écrire le plan des livrables et équipes des projets de filière pour le visa du chef. La migration 0118 est réservée par le coordinateur.

## Plan et travail réalisé

[Conception VSC-15b](../conception/vie-scolaire/vsc-15b-livrables-equipes.md), avec schéma additif, stabilisation des identifiants de jalons, droits sur les équipes et rendus, conservation et mise à jour prévue du registre T-22, écrans, contrat mobile et recette EP-18. Estimation L. Les deux documents sont remis au coordinateur pour relecture et commit.

## Vérifié

Le plan et la fiche ont été confrontés au contrat de VSC-15, aux services et à la migration 0117, au contrat des pièces S1, aux limites documentaires de BIB-07 et au registre T-22. Aucun code, aucun test logiciel. La validation MySQL et les recettes sont prévues après le visa.

## Questions et état

Les neuf questions et leur proposition figurent au § 3 du plan. Le visa du chef est requis pour le schéma, les droits, les choix de produit et la conservation. État à reporter par le coordinateur dans le suivi, **VSC-15b, conception prête à relire, en attente du chef**.

## Relecture du coordinateur (14 déc., 1 h 15)

Plan conforme à la mission et aux décisions du chef du 13 déc. (VSC-15, § 10 bis et 11 bis) ; neuf liens vérifiés ; 0118 bien réservée ; taille L, migration, droits et conservation : **visa du chef**. Une remarque pour Q4 : la clôture des dépôts tombe le jour même de la purge (90 jours après le dernier jalon) ; une clôture plus tôt laisserait à l'encadrant le temps de lire les derniers rendus avant l'effacement. Commité par le coordinateur, Codex n'écrivant pas dans Git.

## Reste à faire

1. Le coordinateur relit et commite la conception et cette fiche.
2. Le chef rend ses réponses et vise le plan. Le coordinateur intègre les décisions au plan avant le code.
3. Après intégration de VSC-15, reprendre la réalisation sur une branche de fonction et tester 0118, l’API et le site. Transmettre le contrat à la version C après fusion.

## Commandes pour le chef de projet

Après le commit du coordinateur, si le chef souhaite publier le plan sur GitHub, ouvrir une PR de conception avec VSC-15 comme base tant que cette branche est publiée et non fusionnée. Après fusion de VSC-15, utiliser `main` comme base.

```powershell
git -C "..\travaux-planner\vsc-15b-livrables-equipes" push -u origin doc/vsc-15b-livrables-equipes
gh pr create --base feat/vsc-15-projets-filiere --head doc/vsc-15b-livrables-equipes --title "VSC-15b · Plan des livrables et équipes" --fill
```

## Prompt de reprise

```text
Reprends la conception VSC-15b dans ..\travaux-planner\vsc-15b-livrables-equipes
sur doc/vsc-15b-livrables-equipes. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, docs/conception/vie-scolaire/vsc-15b-livrables-equipes.md,
cette fiche et la mission sur doc/coordination-2026-12-13-soir.
Le plan et la fiche reposent sur 8f8760b0. Le coordinateur relit et commite.
Présente les neuf questions du § 3 à Claude20022002 pour visa. Après visa,
consigne les réponses, vérifie l’intégration de VSC-15 et traite 0118 sur
une branche de fonction. Attends la fusion du lot pour le rendre à la version C.
Le coordinateur tient suivi.md. Le chef pousse et ouvre les PR.
```

