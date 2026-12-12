# Session du 2026-12-12 · BIB-07a · `feat/bib-07a-delai-lecture`

| | |
|---|---|
| Fait par | Codex |
| Chantier | BIB |
| Dossier de travail | `..\travaux-planner\bib-07a-delai-lecture` |
| Dernier commit | `aa7eee5b`, base de cette livraison locale |

## Objectif et plan

Le chef a visé le [§ 13 de la conception](../conception/bibliotheque/bib-07-cours-service-interne.md#13-délai-de-lecture-des-dépôts-natifs) le 12 décembre. La lecture native dispose de 120 s sans nouvel octet et de 600 s au total. À la première échéance, l'API répond 408 avec le code `DELAI_LECTURE_DEPOT` et le message validé.

## Fait

Seul le dépôt natif active les deux minuteurs. Chaque arrivée d'octets réarme le délai d'inactivité. À l'échéance, le serveur suspend la lecture, envoie le 408 JSON puis ferme la connexion. Le corps partiel n'atteint pas le décodeur. La fin de lecture et la fermeture neutralisent les minuteurs. La place revient une fois, à la fin de la réponse ou à la coupure du client. Une connexion déjà fermée pendant le contrôle du droit ne prend pas de place.

Le `requestTimeout` de Node passe de 300 à 660 s pour toute requête, y compris le chemin StudyLib et les autres routes. Les 60 s supplémentaires au-delà du plafond de lecture donnent une marge pour les en-têtes et les contrôles qui précèdent la lecture. Le délai propre aux en-têtes reste à 60 s. Node règle `requestTimeout` sur le serveur HTTP. Une limite propre au dépôt se place dans le lecteur, comme ici. Donner une valeur de `requestTimeout` distincte au dépôt nécessiterait un serveur HTTP distinct. `req.setTimeout` règle le délai d'inactivité de la socket. [Documentation HTTP de Node 22](https://nodejs.org/download/release/latest-jod/docs/api/http.html#serverrequesttimeout)

Contrat, guide de déploiement et état du module mis à jour. StudyLib reste le réglage par défaut.

Le coordinateur crée les commits locaux selon la consigne du 12 décembre à 14 h 51. Le visa de la conception peut être commité seul avant le code, puis la fiche.

## Vérifié

- Tests HTTP de `depotFichier` sur Node 22.23.4, huit scénarios réussis. Deux tests de silence échouent quand la surveillance est retirée. Le scénario de plafond échoue quand ce plafond est repoussé. Dans chaque mutation, le client atteint sa limite de test de 2 s faute du 408 attendu.
- Suite unitaire complète du serveur, 88 suites et 1 196 tests réussis en 101,6 s.
- Sur une route HTTP locale assemblée avec les vrais maillons de dépôt et une cible simulée, quatre scénarios réussis. Le 408 libère la place, le dépôt suivant reçoit 201 avec le fichier intact, le chemin historique transmet le corps malgré les échéances simulées, et la coupure pendant le contrôle de droit ne réserve aucune place.
- ESLint ciblé et collecte de `espaceCoursNatif.test.js` réussis. Le coordinateur exécute la suite sur MySQL.
- Contrôle de la configuration en dépôt. Le bloc `/api/` dans `frontend/nginx.conf` utilise la mise en tampon des requêtes et le délai de lecture par défaut de 60 s. Avec cette configuration, Nginx attend le corps complet avant de le remettre à Node et peut répondre 408 lui-même en cas de silence. Le trajet de recette reste à tester après réglage du proxy. [Mise en tampon des requêtes](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_request_buffering), [délai de lecture du corps](https://nginx.org/en/docs/http/ngx_http_core_module.html#client_body_timeout).

## Questions et état

BIB-07a est codé localement. Le coordinateur relit, exécute MySQL et crée les commits. Question à transmettre au chef avant activation. Peut-on ouvrir un correctif de recette pour transmettre le corps en flux et aligner les délais sur les seuls POST de dépôt de supports, sur chaque proxy du trajet ? Après ce réglage, la recette doit confirmer un transfert à 400 kbit/s et le message du 408 dans la zone de dépôt du site.

## Commandes pour le chef de projet

Depuis le dossier de travail, après la relecture et les commits locaux du coordinateur.

```powershell
git push -u origin feat/bib-07a-delai-lecture
gh pr create --base main --head feat/bib-07a-delai-lecture --title "BIB-07a : borner la lecture des dépôts natifs" --fill
```

## Prompt de reprise

```text
Reprends BIB-07a sur feat/bib-07a-delai-lecture dans le dossier de travail
bib-07a-delai-lecture. Lis AGENTS.md, cette fiche et le § 13 de la conception.
Relis le passage du délai HTTP de 300 à 660 s. Rejoue les tests de depotFichier
et la suite espaceCoursNatif avec MySQL. Consigne le visa seul, puis le code et
la fiche dans les commits locaux. Le chef publie la branche et décide de
l'activation après le réglage du trajet et la recette à 400 kbit/s avec vérification
du 408 sur le site.
```
