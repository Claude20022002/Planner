# Session du 2026-12-13 · BIB-07a · `fix/bib-07a-proxy-depots`

| | |
|---|---|
| Fait par | Codex |
| Chantier | Bloc A · héberger une école seule |
| Dossier de travail | `..\travaux-planner\bib-07a-proxy-depots` |
| Commit de départ | `e230dc70` |
| Dernier commit | `e472966d` · visa du chef |

## Fait

Les trois propositions du [plan court](../conception/bibliotheque/bib-07a-proxy-depots.md) ont été
visées par le chef le 13 décembre. Les deux Nginx aiguillent les POST de dépôt vers
`@depot_support` avec transmission au fil de l’eau en HTTP/1.1, trois délais à 720 s et le plafond
de corps à 25 Mio. Le VPS filtre aussi l’hôte Planner. Le 418 sert au renvoi interne et l’emplacement
nommé transmet les erreurs de l’amont, dont le 408 applicatif.
[Renvoi interne nommé](https://nginx.org/en/docs/http/ngx_http_core_module.html#error_page).

Le [déploiement](../../DEPLOIEMENT.md#proxy-des-dépôts-de-supports-bib-07a) et le
[contrat](../api/espace-cours.md#2-déposer-un-fichier) décrivent le réglage, la vérification,
le rechargement et le retour arrière. Les modifications sont prêtes à relire dans ce dossier de
travail. Le coordinateur fait les commits locaux selon la fiche de mission. StudyLib reste le
chemin en service.

## Vérifié

- `node --test scripts/tests/proxy-depots-supports.test.mjs` donne 4 tests réussis, dont 30 cas
  d’aiguillage répartis entre les deux fichiers. Les tests lisent les expressions et comparent les
  directives du proxy dédié à celles du proxy existant.
- `node --test scripts/tests/*.test.mjs` donne 17 tests réussis, 0 échec, 0 saut.
- `git diff --check` passe.
- `docker ps` échoue sur l’accès au moteur (`permission denied` sur `docker_engine`).
  `nginx -t` aux versions en service, la transmission des premiers octets et le 408 JSON sur le trajet
  complet restent à vérifier.

## Reste à faire

1. Le coordinateur relit et commite les changements. Le fichier du module est hors du périmètre
   d’écriture de la mission.
2. Vérifier les deux versions de Nginx et la configuration effective du trajet. Jouer la recette
   avec supports fictifs sur les deux routes, y compris sous StudyLib, selon le § 4 du plan.
3. Le chef publie, déploie et décide de l’activation après la recette. Aucune question de conception
   ouverte.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\bib-07a-proxy-depots" push -u origin fix/bib-07a-proxy-depots
gh pr create --base main --head fix/bib-07a-proxy-depots --title "BIB-07a · Proxy des dépôts de supports" --fill
```

## Prompt de reprise

```text
Reprends BIB-07a sur fix/bib-07a-proxy-depots dans le dossier bib-07a-proxy-depots.
Lis AGENTS.md, la fiche de mission bib-07a-proxy-depots, le plan visé et cette fiche.
Les deux configurations, les deux documents et le test statique sont prêts à relire.
Relis, relance node --test scripts/tests/proxy-depots-supports.test.mjs et commite en local.
Vérifie nginx -t aux versions en service, puis joue la recette du § 4 sur le trajet complet.
Le chef publie, déploie et décide de l’activation du chemin natif après la recette.
```

## Suite du 13 décembre · noms de fichiers dans les journaux

Le chef a validé le masquage du paramètre `nom=` dans les deux Nginx. Les journaux remplacent la chaîne de requête par `?***` dès qu’elle contient un nom, un code ou un jeton. Le VPS applique le format à son bloc HESTIM. Le masque des liens ICS couvre aussi les liens avec paramètres. Cette livraison est dans le dossier de travail au-dessus de `741d3d41`, pour relecture et commit par le coordinateur.

Les 19 tests de `node --test scripts/tests/*.test.mjs` passent, dont les deux tests du journal qui vérifient chacun 11 lignes de requête. `git diff --check` passe. Rejouer `nginx -t` puis vérifier les deux journaux en recette avec un nom fictif, selon le [guide de déploiement](../../DEPLOIEMENT.md#proxy-des-dépôts-de-supports-bib-07a).
