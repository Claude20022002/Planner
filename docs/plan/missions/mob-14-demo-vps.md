# Mission · MOB-14 · instance de démonstration de l'application mobile sur le VPS

| | |
|---|---|
| État | **ouverte** le 2026-12-09 : session à ouvrir par le chef |
| Agent | **session Claude neuve** (proposition du coordinateur ; le chef peut en choisir une autre) |
| Modèle recommandé | le plus capable (Fable 5.2, sinon Opus 5.5) : serveur partagé avec n8n, premier conteneur Planner sur le nouveau VPS, secrets |
| Attribuée le | 2026-12-09, par le coordinateur ; accord du chef : oui, le 9 déc. (outil de questions : « instance à part sur le VPS ») |
| Module et chantier | [MOB](../modules/MOB-application.md) et [EXP](../modules/EXP-exploitation.md) · bloc D ([MOB-13](mob-13-finir-application.md)) |
| Fonction | MOB-14 : une instance de démonstration de Planner sur le VPS, à part de la production, que le téléphone joint depuis n'importe quel réseau, pour les démos du chef et les testeurs des tours A/B/C · taille à estimer dans le plan (M attendu) |
| Branche | `doc/mob-14-demo-vps` (plan), depuis `origin/main` (`06dc43a1`, SDK 58 comprise) ; une branche `feat/` ensuite si le plan demande des fichiers |
| Dossier de travail | `..\travaux-planner\mob-14-demo-vps` (créé par le coordinateur) |
| Plan de conception | à écrire : `docs/conception/application/mob-14-demo-vps.md` · validé par **le chef** (serveur) |

## Pourquoi cette mission

Le 9 déc., la démo de la version C a tourné sur le PC du chef (`backend/server.js` de la branche `feat/mob-ab-c`, base d'aperçu locale, port 5000, téléphone sur le même Wi-Fi). La session de la version C l'a choisi seule (fiche `2026-12-09-feat-mob-ab-c-12.md`, point 1) parce que le VPS ne déploie que `main`. Le chef avait demandé un serveur pour le mobile sur le VPS : il confirme le 9 déc. au soir, « instance à part sur le VPS ».

## Critère de « terminé »

1. Un téléphone sur un réseau mobile (pas le Wi-Fi du PC) ouvre l'application de démonstration, se connecte avec un compte du jeu d'essai et lit l'emploi du temps, les annonces et les stages de démo.
2. L'instance est **à part** : ses conteneurs, sa base, ses volumes et ses secrets sont séparés de tout ce qui servira la production (EXP-02b), et un nom de projet Compose qui lui est propre.
3. **n8n est identique avant et après** (mêmes conteneurs, même réseau, Docker ni réinstallé ni mis à jour) ; aucun port public autre que ce que Traefik sert déjà.
4. **Données** : le jeu d'essai fictif (`backend/demo/`) ; les données apportées par le chef (`prive/demo-mobile/`, hors du dépôt) seulement s'il le décide au visa du plan (point 7). Rien de réel n'entre dans le dépôt.
5. Une procédure écrite que le chef suit seul : installer, recharger les données, mettre à jour la version, arrêter et tout retirer (retour à l'état d'avant). Chaque commande du serveur est lancée **par le chef**.
6. L'adresse se donne à l'application par `EXPO_PUBLIC_API_URL` (ou le choix d'installation de MOB-07), en HTTPS ; rien de l'adresse ni des accès du VPS n'est écrit dans le dépôt (il est public).

## Points que le plan tranche ou pose au chef

1. **Quel code tourne** : la branche de la version C (ses données de démo et l'écran Événement y sont) ou `main` ; et comment l'instance suit A et B pendant les tours, si leurs serveurs diffèrent.
2. **Comment l'image se construit** : la CI ne publie que `main` ; construction sur le serveur (comme le contournement du 22 oct.), ou image publiée sous une étiquette de démo.
3. **Ordre avec EXP-02b** : aucun conteneur Planner ne tourne encore sur le nouveau VPS (EXP-01, 15 nov.). Le plan dit ce que l'instance de démo reprend d'EXP-02a (surcharge VPS, labels Traefik, réseau `n8n_default` pour Caddy seul) et ce qu'elle ne doit pas préempter.
4. **Nom public** (sous-domaine) et certificat : au chef ; le DNS est EXP-02b.
5. **Mémoire du VPS** : ce que l'instance coûte à côté de n8n, ClassQuiz et StudyLib ; ce qui peut être éteint (quiz, bibliothèque, solveur) pour la démo.
6. **Application** : Expo Go et Metro sur le PC suffisent-ils pour les testeurs, ou faut-il une construction installable (APK de démonstration) ? Proposition attendue, sans lancer de construction.
7. **Données du chef sur le VPS** : le 10 déc., le chef veut finir la version C avec des données fictives **et des données à lui** (`prive/demo-mobile/`). Sur le PC, elles restent hors du dépôt. Sur une adresse joignable d'Internet, proposition : le jeu fictif seul, ou ses données derrière des comptes de démo non publiés ; au chef.

## Périmètre d'écriture

Pendant le plan :

- `docs/conception/application/mob-14-demo-vps.md`
- la ligne de MOB-14 dans `docs/plan/modules/MOB-application.md`
- sa fiche de session dans `docs/sessions/`

L'agent ne touche pas :

- `docs/plan/suivi.md`, `docs/plan/decisions.md` (le coordinateur les tient) ;
- le code et `deploy/`, avant le visa du chef ; ensuite, les fichiers nommés dans le plan, sous un dossier à part (proposition : `deploy/demo-mobile/`), sans modifier `deploy/vps/docker-compose.vps.yml` ni les fichiers d'EXP-02a ;
- le serveur : **aucune connexion au VPS**, aucune commande du serveur ; le chef les lance.

## Ce qui est déjà décidé

- Le chef veut la démo mobile sur le VPS, dans une instance à part (9 déc.).
- Contraintes du nouveau serveur ([EXP](../modules/EXP-exploitation.md), « Contraintes du nouveau serveur ») : n8n jamais touché, branchement par Traefik, Caddy sans port public, scripts avec `sudo` (compte `debian`).
- Données fictives jusqu'à la condition légale (plan C, test A/B/C) ; le chef ajoute des données à lui pour la version C (10 déc.) : leur place sur le VPS est le point 7.
- Hors développement, l'application n'accepte que HTTPS (`mobile/src/config.js`, `configurationSure`).
- Aucune donnée réelle dans le dépôt ; aucune ligne de co-auteur ni « généré par » dans les commits et les PR.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Points 1 à 6 ci-dessus | dans le plan, chacun avec une proposition | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-14 (instance de démonstration de l'application mobile sur le VPS), bloc D.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission (git show origin/doc/coordination-2026-12-09:docs/plan/missions/mob-14-demo-vps.md),
docs/plan/modules/EXP-exploitation.md (contraintes du nouveau serveur, EXP-02a et 02b), DEPLOIEMENT.md,
deploy/vps/ et la fiche de la version C qui a monté la démo sur le PC
(git show origin/feat/mob-ab-c:docs/sessions/2026-12-09-feat-mob-ab-c-12.md).
Branche : doc/mob-14-demo-vps, dans le dossier ..\travaux-planner\mob-14-demo-vps.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : pose tes questions numérotées avec tes propositions (outil de questions),
écris le plan avec le modèle docs/plan/modeles/conception.md, commite-le seul ; le chef le valide (serveur).
Tu ne te connectes jamais au VPS et tu ne lances aucune commande du serveur : tu les écris pour le chef.
Règles : pas de code avant le plan validé ; questions avant toute supposition ; rien de l'adresse ni des accès du VPS dans le dépôt ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ;
aucune ligne de co-auteur ni « généré par » dans les commits.
Quand tu as fini, dis-le : le coordinateur relit ta branche.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-09 | fiche écrite après la réponse du chef ; dossier créé depuis `06dc43a1` | ouverte |
