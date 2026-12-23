# Mission · BIB-07a · le proxy laisse passer les dépôts de supports au fil de l'eau

| | |
|---|---|
| État | **ouverte** le 2026-12-13 |
| Agent | Codex (canal direct, sans réseau) ; le coordinateur relit, teste et commite à sa place |
| Modèle recommandé | le plus fort de Codex, effort élevé : configuration du serveur, une erreur coupe tous les envois |
| Attribuée le | 2026-12-13, par le coordinateur ; accord du chef : oui, le 2026-12-13 (« Codex, plan court d'abord ») |
| Module et chantier | [BIB](../modules/BIB-bibliotheque.md) · chantier A (héberger) |
| Fonction | BIB-07a, suite : régler Nginx pour que le délai de lecture de Node (#511) s'applique aux deux dépôts de supports · taille S |
| Branche | `fix/bib-07a-proxy-depots`, depuis `origin/main` (`e230dc70`) |
| Dossier de travail | `..\travaux-planner\bib-07a-proxy-depots` |
| Plan de conception | **à écrire** (plan court), validé par **le chef** (serveur) |

## Le problème

#511 coupe un dépôt bloqué dans Node : 408 `DELAI_LECTURE_DEPOT` après 120 s sans nouvel octet, ou 600 s au total. Mais deux Nginx sont devant Node, et tous deux, par défaut, **gardent le corps entier** avant de le transmettre (`proxy_request_buffering on`) et **coupent après 60 s** de silence en lisant le corps (`client_body_timeout`). Node ne voit donc jamais un envoi lent : Nginx répond 408 lui-même, ou transmet tout d'un coup. `DEPLOIEMENT.md` le dit déjà.

Les deux routes :

- `POST /api/classes/:idCours/:idGroupe/fichiers`
- `POST /api/sections-cours/:id/fichiers`

(`backend/routes/espaceCoursRoutes.js`, `depot(...)` ; lecture dans `backend/utils/depotFichier.js`.)

Les deux Nginx :

- celui du VPS, devant le conteneur : `deploy/vps/nginx-hestim.conf` (`location /`, `proxy_read_timeout 120s`, `client_max_body_size 25m`) ;
- celui du conteneur du site : `frontend/nginx.conf` (`location /api/`, `client_max_body_size 25m`).

## Critère de « terminé »

- Pour ces deux routes seulement : le corps passe à Node au fil de l'eau sur les deux proxys, et aucun délai de Nginx ne coupe avant celui de Node (120 s sans progrès, 600 s au total).
- Les autres routes de `/api/` gardent leur comportement d'aujourd'hui.
- `DEPLOIEMENT.md` et `docs/api/espace-cours.md` disent le réglage et la commande de rechargement de Nginx sur le VPS.
- La configuration est vérifiée (`nginx -t` dans une image `nginx` du même numéro que celle du conteneur, si l'outil est là ; sinon, le dire) ; un test ou un script prouve la correspondance des deux emplacements (`location`) avec les deux routes.
- Le chemin natif **reste éteint** : l'allumer est au chef, après le déploiement.

## Périmètre d'écriture

- `deploy/vps/nginx-hestim.conf`, `frontend/nginx.conf`
- `DEPLOIEMENT.md`, `docs/api/espace-cours.md`
- le plan court : `docs/conception/bibliotheque/bib-07a-proxy-depots.md` (nouveau)
- un test ou un script de vérification sous `scripts/` ou `frontend/` s'il en faut un
- la fiche de session `docs/sessions/2026-12-13-fix-bib-07a-proxy-depots.md`

Ne pas toucher : le code de Node (#511 est fusionnée), `docs/plan/suivi.md`, `docs/plan/decisions.md`. Rien sur le serveur : Codex n'a pas de réseau, et le déploiement est au chef.

## Ce qui est déjà décidé

- Délai de lecture des dépôts (chef, 12 déc.) : 120 s sans progrès, 10 minutes au plus au total, réponse 408.
- Corriger le proxy avant d'activer le chemin natif (chef, 13 déc.), par Codex, plan court d'abord.

## Étapes

1. **Plan court** seul : ce qui change dans chaque fichier (emplacement dédié aux deux routes par une expression régulière, ou autre, et pourquoi), les délais choisis et leur raison, ce qui reste identique, comment le vérifier, comment revenir en arrière. Questions numérotées avec propositions. **S'arrêter** et rendre le plan dans `sortie\`.
2. Après le visa du chef : la configuration, la documentation, la vérification. Rapport dans `sortie\`.

## Prompt à donner à l'agent

Envoyé par `boites\envoyer.ps1 -Agent codex -Sujet bib-07a-proxy -Dossier bib-07a-proxy-depots`.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-13 | fiche écrite ; dossier créé (`e230dc70`) ; mission envoyée à Codex | ouverte |
