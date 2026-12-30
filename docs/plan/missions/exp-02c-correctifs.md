> Fiche de mission, tenue par le coordinateur. Agent : Codex, après DOC-03 lot B. Dossier : `..\travaux-planner\exp-02c-correctifs`. Inscrite le 18 déc. 2026 (9 h 39). Propositions du coordinateur **validées par le chef** le 18 déc. (« je valide tes propositions »).

# EXP-02c · Les défauts trouvés à la première mise en ligne sur le Debian

Première mise en ligne (EXP-02b), le 18 déc. au matin, sur `iplanner.fr`, avec la pile Planner seule (MySQL, serveur, solveur, site, Caddy) derrière le Traefik de n8n. Trois défauts du dépôt ont été contournés sur le serveur, à la main :

1. **`deploy/vps/generer-env.sh` ne crée pas `DOCUMENTS_CLE_HMAC`.** Le serveur refuse de démarrer en production sans elle (`backend/services/documents/empreinte.js`, format `version:64 hexadécimaux`). Contournement : `DOCUMENTS_CLE_HMAC=v1:<openssl rand -hex 32>` ajouté à la main. Le script échoue aussi quand `secrets/` existe et appartient à root (sa dernière étape, `mkdir`), après avoir écrit le fichier.
2. **Le nginx du site exige l'hôte `studylib`** (`frontend/nginx.conf`, bloc `location ^~ /biblio/`, `proxy_pass http://studylib:8080/`). Sans StudyLib, nginx s'arrête (`host not found in upstream "studylib"`) et le site répond 502. Contournement : l'alias réseau `studylib` posé sur Caddy, dans `/opt/hestim-essai/sans-studylib.yml`, hors du dépôt.
3. **Le runbook (`docs/recette/mise-en-ligne-debian-demo.md`) et `DEPLOIEMENT.md` démarrent les images `:latest` de Docker Hub, qui datent de mai 2026.** Ce qui a marché : `deployer.sh --essai <commit de 7 caractères>` tire et vérifie les images GHCR du commit, puis `docker tag ghcr.io/claude20022002/hestim-<s>:<commit> claude20022002/hestim-<s>:latest`, puis `up -d --pull never`, après `docker pull mysql:8.4.13 caddy:2-alpine`. Autres pièges vus : `deployer.sh` refuse un commit de 8 caractères ; le bloc du runbook mettait `ssh` et les commandes du serveur dans le même collage (PowerShell exécute alors la suite sur le PC à la sortie de ssh).

## Où

Branche `fix/exp-02c-mise-en-ligne`, partie de `origin/main`. Dossier `exp-02c-correctifs`.

## Ce qui est attendu

1. `generer-env.sh` : il ajoute `DOCUMENTS_CLE_HMAC=v1:$(hex 32)`. Il vérifie **avant d'écrire** qu'il peut créer `secrets/google`, sinon il s'arrête avec le conseil de le lancer avec `sudo`. Il garde son refus d'écraser un fichier existant. Il faut un test (script shell ou test Node qui lance le script dans un dossier temporaire) qui vérifie la présence et le format de la clé.
2. `frontend/nginx.conf` : `/biblio/` résout `studylib` **à la requête**, comme le bloc `/api/` le fait pour `backend` (`resolver 127.0.0.11` et une variable). Garder le retrait du préfixe : avec une variable, `proxy_pass` ne retire plus `/biblio/` ; utiliser `rewrite ^/biblio/(.*)$ /$1 break;`, et garder `X-Forwarded-Prefix`. Sans StudyLib, `/biblio/` répond 502 et le site démarre. Il faut un test : `nginx -t` dans le parcours de la CI, ou un test qui lit la configuration et refuse tout `proxy_pass` vers un nom fixe hors `backend`.
3. **Le runbook et `DEPLOIEMENT.md`, § « Nouveau serveur Debian »** : le premier démarrage par les images GHCR du commit (les commandes du point 3 ci-dessus), le commit en 7 caractères, `sudo` pour `generer-env.sh`, les commandes du serveur dans un bloc à part, à lancer **une fois connecté en ssh**, et une note sur les deux sous-domaines sans DNS : Traefik tente leurs certificats et Let's Encrypt les bloque, sans effet sur `iplanner.fr` ni sur n8n.
4. Ne pas toucher à `deploy/vps/docker-compose.vps.yml` sans le dire : si une option y est utile (par exemple, ne poser les routeurs `fichiers` et `quiz` que si leurs services tournent), la proposer en question.

## Rendre

Fichiers permis : `deploy/vps/generer-env.sh`, `frontend/nginx.conf`, les tests, `docs/recette/mise-en-ligne-debian-demo.md`, `DEPLOIEMENT.md` (le § Debian seulement), ta fiche `docs/sessions/2026-12-18-fix-exp-02c-mise-en-ligne.md`. Commits sans push et sans co-auteur. Rapport dans `sortie/`.

Modèle : moyen, effort élevé.
