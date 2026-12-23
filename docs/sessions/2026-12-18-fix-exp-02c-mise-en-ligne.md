# Session du 2026-12-18 · EXP-02c · `fix/exp-02c-mise-en-ligne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | EXP |
| Dossier de travail | `..\travaux-planner\exp-02c-correctifs` |

## Objectif de la session

Corriger les trois défauts relevés lors de la première mise en ligne de la pile Planner sur le Debian partagé avec n8n.

## Plan

Plan court de la mission transmise par le coordinateur le 18 décembre à 9 h 49. Le chef a validé les propositions du coordinateur le 18 décembre (« je valide tes propositions »).

1. Générer la clé `DOCUMENTS_CLE_HMAC` au format `v1:` suivi de 64 chiffres hexadécimaux. Préparer `secrets/google` avant d'écrire `.env.docker` et conseiller `sudo` en cas d'échec. Conserver le refus d'écraser le fichier existant. Vérifier ces trois cas dans une arborescence temporaire.
2. Faire résoudre StudyLib par le DNS Docker à la requête. Retirer `/biblio/` du chemin transmis et conserver `X-Forwarded-Prefix`. Vérifier par un test statique la résolution dynamique de tous les proxys du site et les directives de `/biblio/`.
3. Reprendre le runbook Debian et actualiser la section Debian de `DEPLOIEMENT.md`. Séparer la connexion SSH des commandes Debian. Générer l'environnement avec `sudo`, vérifier et réétiqueter les images GHCR d'un commit à 7 caractères, tirer MySQL et Caddy puis démarrer la pile Planner seule avec `--pull never`. Documenter les demandes de certificat des deux sous-domaines sans DNS.

## Fait

- `generer-env.sh` prépare les secrets avant la génération. Le dossier Google et le chemin déclaré dans `.env.docker` partent de la même racine de déploiement. Le script refuse aussi l'écrasement si un fichier est créé entre son contrôle initial et l'écriture.
- Nginx résout StudyLib à la requête et retire `/biblio/` du chemin transmis. Une directive explicite préserve la réécriture des redirections absolues de StudyLib. [Documentation Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_redirect)
- Le runbook reprend la version `b2a5aaf6` de la branche de coordination. Les deux guides utilisent un bloc identique pour vérifier les images du commit et démarrer les cinq services Planner. Les commandes Compose du serveur utilisent `sudo` pour accéder à `.env.docker` créé par root.
- Les modifications sont présentes dans le dossier, à partir de `bf700917`. Le bac à sable interdit la création d'`index.lock` dans le worktree et la demande d'autorisation n'a pas abouti. Le rapport de boîte contient les commandes pour commiter le plan, les correctifs et cette fiche séparément.

## Vérifié

- `bash deploy/vps/tests/tester-generer-env.sh` : 3 cas sur 3. Clé HMAC et dossier Google, dossier bloqué avant écriture, fichier existant conservé.
- `node --test scripts/tests/nginx-bibliotheque.test.mjs scripts/tests/proxy-depots-supports.test.mjs` : 8 tests sur 8. La configuration d'origine échoue aux deux nouveaux tests.
- `bash deploy/vps/tests/tester-deployer.sh` : 45 contrôles réussis.
- `docker compose config` avec environnement temporaire : cinq images attendues, backend alimenté avec la clé HMAC au format attendu, URL publique correcte, réseau n8n externe et aucun port d'hôte sur Caddy. Les deux blocs documentés sont identiques, leur syntaxe est valide et une exécution avec Docker simulé vérifie le démarrage nominal et l'arrêt après un échec de `--essai`.
- `git diff --check` réussi. Le garde-fou a vérifié 4 737 fichiers suivis et les 7 fichiers du lot ont passé ses règles. Le contrôle indexé reste à jouer au commit.
- Le moteur Docker local est indisponible. La vérification `nginx -t` et la recette HTTP avec et sans StudyLib restent à faire sur une installation de recette.

## Questions

1. Ouvrir un suivi pour les routeurs Traefik `fichiers` et `quiz` ? Proposition : prévoir une surcharge dédiée à leur activation lorsque les services correspondants sont déployés.

## État laissé

- EXP-02c → correctifs et documentation prêts à relire. Commits, CI et recette HTTP en attente.
- Le coordinateur reporte EXP-02c dans le suivi et dans le module EXP. La mission réserve les modifications à ses sept fichiers.

## Reste à faire, dans l'ordre

1. Le coordinateur relit et crée les trois commits locaux en suivant le rapport de boîte.
2. Le chef publie et ouvre la PR. Après CI verte, vérifier Nginx avec une pile de recette. Sans StudyLib, vérifier `/` à 200 et `/biblio/` à 502. Avec StudyLib, vérifier `/biblio/` et un chemin avec paramètres, ainsi que les redirections.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\exp-02c-correctifs" push -u origin fix/exp-02c-mise-en-ligne
gh pr create --base main --head fix/exp-02c-mise-en-ligne --title "EXP-02c : corriger la première mise en ligne Debian" --fill
```

## Prompt de reprise

```text
Tu reprends EXP-02c sur fix/exp-02c-mise-en-ligne dans ..\travaux-planner\exp-02c-correctifs.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md et
docs/sessions/2026-12-18-fix-exp-02c-mise-en-ligne.md, puis le rapport EXP-02c dans la boîte Codex.
Le chef a validé le plan le 18 décembre. Le générateur, Nginx, les tests et les deux guides sont prêts dans le dossier.
Commiter localement le plan, les correctifs et la fiche selon le rapport. Refaire les tests ciblés et la recette HTTP.
Le chef publie, ouvre la PR et lance les commandes Debian. Le coordinateur reporte l'état dans le suivi et le module.
Question en attente : activation des routeurs fichiers et quiz uniquement avec leurs services.
```
