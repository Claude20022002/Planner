# Session du 2026-11-30 · VIT-26 · `feat/vit-26-personnages-site`

| | |
|---|---|
| Fait par | Codex |
| Module | VIT |
| Dossier de travail | `..\travaux-planner\vit-26-personnages-site` |
| Clone de livraison | `..\travaux-planner\vit-26-personnages-site-livraison` |
| Base du bundle | `8e1a0f77` |
| Dernier commit | Cette fiche |

## Objectif et plan

Rétablir la marge EP-19 sur Emploi du temps avec les médias VIT-25 et la planche de l’enseignant. Le coordinateur a demandé une cible stricte sous 200 000 octets dans les deux langues, puis a validé à 16 h 36 la régénération du manifeste VIT-25 avec le script existant. [Plan validé](../conception/vitrine/vit-26b-blender.md#poids-demploi-du-temps-avec-vit-25)

## Fait

- `bbab889b` consigne le plan de compression et `a75a9efa` consigne la validation concernant l’empreinte.
- `ec383cb4` réencode depuis les sources la planche de l’enseignant, les huit affiches des quatre boucles VIT-25 et les quatre captures du guide. Les générateurs reproduisent les WebP, avec un plafond de 11 000 octets pour chaque affiche VIT-25 et de 7 500 octets pour une capture du guide. Le manifeste est régénéré car l’empreinte couvre les deux scripts d’encodage.

## Vérifié

| Page avec planche | FR avant | FR après | EN avant | EN après |
|---|---:|---:|---:|---:|
| Accueil | 182 574 | 182 574 | 180 463 | 180 463 |
| Emploi du temps | 227 943 | 198 023 | 226 135 | 197 815 |
| Comparer | 97 441 | 97 441 | 96 959 | 96 959 |

Poids en octets. La planche de l’enseignant passe de 38 758 à 26 932 octets. Emploi du temps garde 6 777 octets de marge en FR et 6 985 en EN sous le plafond EP-19 de 204 800 octets. Le vérificateur statique mesure un maximum de 188 634 octets sur la vitrine.

- Construction Astro, 43 pages. Unitaires, 176 réussis et un ignoré. Rendus, 85 réussis. Parcours des personnages, 14 réussis dans Chrome piloté par Playwright. Neutralité réussie.
- VIT-25, le test d’intégrité échoue avec l’ancien manifeste et passe avec celui régénéré. Les dix MP4 correspondent à la base octet pour octet. Le code du contrôle est identique.
- Captures avant et après à 390 et 1 440 px en FR et EN, avec les affiches, le guide et les huit images du geste. Le vis-à-vis à 1 440 px montre un léger lissage des plus petits caractères dans certaines affiches. L’écart RVB absolu moyen maximal est de 1,805 sur 255. Le geste et les libellés restent lisibles à leur taille d’affichage.
- Les captures, les mesures, les empreintes SHA-256 et les journaux sont dans `..\boites\ressources\vit-26\poids-avec-vit-25\`.

## État laissé

VIT-26 est prêt pour la relecture du coordinateur avec VIT-25. Les commits sont dans le clone de livraison. Le dossier de travail partagé reste sur la base et peut intégrer le bundle par avance rapide. La CI de #317 suit la publication du chef.

## Questions

Aucune question ouverte. La demande sur le manifeste a reçu l’accord du coordinateur.

## Commandes pour le chef

Depuis `..\travaux-planner\vit-26-personnages-site`, sur la branche `feat/vit-26-personnages-site`.

```powershell
$bundle = '..\boites\ressources\vit-26\poids-avec-vit-25\vit-26-poids-avec-vit-25.bundle'
git bundle verify $bundle
git fetch $bundle refs/heads/feat/vit-26-personnages-site
git merge --ff-only FETCH_HEAD
git push origin feat/vit-26-personnages-site
```

La PR #317 existe déjà. Traiter #306 avant #317 ou avec elle, selon la décision du coordinateur.

## Prompt de reprise

```text
Tu reprends VIT-26 sur feat/vit-26-personnages-site dans
..\travaux-planner\vit-26-personnages-site. Lis AGENTS.md,
docs/plan/README.md, docs/plan/suivi.md, cette fiche et
docs/conception/vitrine/vit-26b-blender.md.
Le correctif avec VIT-25 est livré dans le bundle depuis 8e1a0f77.
Vérifie les captures et les journaux dans boites/ressources/vit-26/poids-avec-vit-25.
Le coordinateur relit et met à jour le suivi. Le chef intègre le bundle, publie
#317 et tient compte de #306. L’agent commite en local.
```
