# Cahier des charges d'ingénieur de Planner

Fonction QUA-18 ([plan visé le 19 déc. 2026](../conception/qualite/qua-18-cahier-des-charges.md)). Ce dossier est la **source** du cahier : des fichiers Markdown, un par partie, que `generer.ps1` transforme en PDF. Le PDF n'est pas dans le dépôt.

## Les fichiers

| Fichier | Contenu |
|---|---|
| `00-revisions.md` | version courante et tableau des révisions |
| `01-contexte.md` à `14-glossaire.md`, `A-annexes.md` | les quatorze parties et les annexes |
| `etat-modules.md` | état des fonctions par module, **produit** par `etat-modules.mjs` à partir de `docs/plan/suivi.md` |
| `routes-api.md` | annexe E, routes de l'API par fichier, **produite** par `routes-api.mjs` à partir de `backend/routes/` |
| `generer.ps1` | la chaîne complète, jusqu'au PDF |
| `verifier.mjs` | contrôles : liens, neutralité, somme des limites mémoire, provenance des chiffres |
| `figures.mjs`, `gabarit/` | extraction des diagrammes, filtre pandoc, préambule LaTeX |

## Produire le PDF

Prérequis du poste : Docker, Node 22 et MiKTeX (`xelatex`). Rien d'autre n'est installé : pandoc et Mermaid tournent dans deux images Docker épinglées par empreinte.

```powershell
powershell -File docs\cahier-des-charges\generer.ps1
# sortie : docs\cahier-des-charges\build\cahier-des-charges-V<version>.pdf
# état des modules tiré d'un autre suivi.md (celui de la branche de coordination) :
# powershell -File docs\cahier-des-charges\generer.ps1 -Suivi ..\coordination-2026-12-14-soir\docs\plan\suivi.md
```

La première génération télécharge les deux images (environ 1,5 Go) et peut demander à MiKTeX d'installer des paquets LaTeX. Les figures déjà rendues ne sont pas refaites (un rendu par empreinte du texte du diagramme).

## Corriger le cahier

1. Modifier le fichier de la partie. Les diagrammes sont des blocs ` ```mermaid ` suivis d'une ligne `*Figure N.M — légende.*` ; GitHub les affiche tels quels. Un tableau porte sa légende sur la ligne qui le suit, `Table: légende.` : sans elle, il n'entre pas dans la liste des tableaux du PDF.
2. Mettre à jour les deux tableaux produits : `node docs/cahier-des-charges/etat-modules.mjs` et `node docs/cahier-des-charges/routes-api.mjs` (`generer.ps1` les lance aussi).
3. `node docs/cahier-des-charges/verifier.mjs`. Il refuse une adresse IP, un nom d'école, un lien cassé, une somme de mémoire qui ne suit pas `deploy/vps/docker-compose.vps.yml`, une cellule « Provenance » vide.
4. Ajouter une ligne au tableau de `00-revisions.md`. Pour une version publiée : nouveau numéro dans « Version courante », puis le chef pose la marque `doc-cdc-V<numéro>` et joint le PDF.

## Règles d'écriture

- Le cahier **renvoie** aux fichiers du dépôt, il ne les recopie pas. Il cite la date de sa source.
- Tout chiffre de la partie 9 dit sa **provenance** : *mesuré* (banc, date, machine), *réel agrégé* (cas réel, chiffres agrégés seulement), *configuré* (lu dans un fichier du dépôt), *calculé* (déduit d'autres lignes, avec la règle écrite), *décidé* (choix daté du chef), *à mesurer* (aucun chiffre).
- Dépôt public : aucune adresse IP, aucun nom d'hôte, aucun nom de personne ni d'école, aucun fichier de `donnees-terrain`. La machine est « le serveur de référence ».
- « Planner » partout. Le Maroc n'apparaît que comme premier marché, daté de la décision.
