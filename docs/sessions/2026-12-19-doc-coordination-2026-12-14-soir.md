# Fiche de session : coordination du 19 déc. 2026 (nuit et matin)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Mandat | du chef, 19 déc., 8 h 36 : pousser, commiter, fusionner, relire, lancer les commandes du serveur pendant son déplacement |
| Fiche écrite | 19 déc. 2026, 10 h 57 ; complétée et close le 20 déc., 16 h 20 |

## Fait

- **Cas réel du solveur mesuré** (0 h 25 à 1 h 57) : 108 calculs, tous résolus. Les rapports restent hors du dépôt, dans `travaux-planner\donnees-terrain\cas-reel-s1\` : le rapport interne, et `rapport-ecole.md`, à relire par le chef avant tout envoi.
- **Démo redéployée** sur `d51ccbc` (6 h 53, autorisation du chef) : images changées à la main, Caddy sans `sans-studylib.yml`, sauvegarde SQL prise avant.
- **E6b lancé** sur le serveur à 7 h 23 (autorisation du chef) : 720 calculs, sortie dans `~/planner-bench/etat/e6b-cx29`. 141 calculs faits à 9 h 48, tous résolus.
- **Fusions sur `main`** : #566, #567, #568, #559, #560, #561, #563, #504, #505, #457 (version C de l'application), #549, #555 (QJE-14a), #570 (STA-05 lot A).
- **Après 10 h 57** : #572 (adresse IP retirée de deux recettes) et #573 (STA-05 lot B, site et liste du référent, `bb2164d0`). Les lots A et B de STA-05 sont sur `main` ; le lot C (mobile) attend MOB-16 et l'accord d'Alexis sur `mobile/src/api/donnees.js`.
- **E6b terminé** le 19 déc. à 20 h 19 (heure du serveur, UTC) : 720 calculs sur 720. Le noyau en résout 360 sur 360. Timefold en résout 228 et rend « invalide » pour 132 : S3-tight graines 202 et 203, S5-tight graines 201 à 203, dans les deux profils (`core` et `full`). Le protocole figé (ligne 38) compte « invalide » comme un résultat mesuré, imputé à 600 s ; ce n'est pas une exécution invalide. **Le verdict n'est pas encore écrit.**
- **Fusion dans `feat/mob-ab-c`** : #569.
- **Toutes les fusions** : CI verte, relecture faite, message relu, sans aucune ligne `Co-authored-by`.
- **Relectures avec tests rejoués sur une base jetable** (MySQL `planner_recette_vsc15b_reprise`, port 3371) :
  - VSC-15b ;
  - QJE-14a : unitaires 1 346, Studio et quiz 95/95 ;
  - STA-05 lot A : unitaires 1 350, intégration 78/78 après une retouche du test des deux écoles.
- **Missions** :
  - QUA-18 (cahier des charges) : fiche écrite pour une nouvelle session Claude ;
  - inventaire de R0 d'ADM-01c par Codex : 152 routes absentes de l'annexe ;
  - plan court de QJE-14b par Codex (PR #571, au visa du chef) ;
  - STA-05 lot B (site) confié à l'agent de Cursor.
- **Migration 0124** réservée pour STA-05, puis fusionnée (#570).
- **Messages** : Alexis sur #508 (deux commentaires), RLufwa sur #357.

## Vérifié

- `verifier-sensible.mjs` sur chaque arbre fusionné avant fusion : aucun constat.
- La fusion de #457 et de #549 sur `main` : aucune ligne de co-auteur dans les deux commits.
- Les jonctions `node_modules` sont retirées avant chaque `git worktree remove`. Les modules du dépôt principal et ceux de `qje-14a-modele` sont intacts.

## Écarts

- **Les `node_modules` du dépôt principal sont anciens** : il y manque `@aws-sdk/client-s3`. Pour le serveur, j'ai pointé les jonctions vers `travaux-planner\qje-14a-modele\backend\node_modules` ; pour le site, vers `fix-uix-champs-44\frontend\node_modules` (même verrou que `main`).
- **Sur ce poste, `resetDatabase` dépasse les 30 s du crochet Jest.** Les tests d'intégration se lancent donc avec `--runInBand --testTimeout=300000`. Le code n'y est pour rien : deux suites anciennes échouent de la même façon avec le délai par défaut.
- **La CI ne vérifie pas une PR qui ne touche que la documentation** (#549 : « aucun contrôle »). Ces PR se fusionnent après relecture seule.
- **`suivi.md` donnait EDT-01 en attente** alors qu'elle est fusionnée depuis le 7 déc. (#425). La ligne est retirée.

## Questions pour le chef

1. **QJE-14b** (#571) : neuf questions, chacune avec sa proposition. Proposition : viser comme proposé.
2. **Ouvrir les sessions Claude** de l'intégratrice d'ADM-01c, d'UIX-14 et de QUA-18. Codex attend R0 pour ADM-01c.
3. **MOB-16** : lever le « pas encore » quand Alexis aura répondu sur #508. Cela libère aussi le lot C de STA-05.
4. **Écrire `PHRASE=` dans `/root/hestim-sauvegarde.conf` sur le Debian**, pour que `deployer.sh` remarche.
5. Relire `rapport-ecole.md` (hors du dépôt), puis viser les plans d'IAG-02 et d'EDT-09 et trancher la question 46 d'IAG-02.
6. **Adresse IP du serveur dans l'historique public** (retirée de l'arbre par #572) : réécrire l'historique ou non, et ajouter ou non une règle d'adresse IP à `verifier-sensible` (plan court). Proposition : ne pas réécrire (le nom `iplanner.fr` donne déjà l'adresse), ajouter la règle.

## Reste à faire, dans l'ordre

1. **Verdict d'E6b** : lire `~/planner-bench/etat/e6b-cx29` contre les seuils figés (`bench/tasks/E6-PROTOCOLE.md`, `e2a37cba`). Chercher dans les données brutes pourquoi Timefold rend « invalide » sur les cas serrés S3 et S5, et l'écrire. Inscrire ensuite le verdict dans `decisions.md` et `suivi.md`. Rapatrier les résultats compressés hors du dépôt.
2. **Réponses** : #571 (visa du chef), #508 (Alexis), #357 (RLufwa). Aucune n'était arrivée le 20 déc. à 16 h 20.
3. **Codex** : lui donner le lot suivant dès qu'un lot se libère (R0 d'ADM-01c, MOB-16, STA-05 lot C). Rien de libre pour Cursor non plus.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 19 décembre 2026 »), les dernières lignes de docs/plan/decisions.md (mandat du chef du 19 déc., 8 h 36, et ses limites), puis docs/sessions/2026-12-19-doc-coordination-2026-12-14-soir.md. Fais le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), boîtes de Codex et de Cursor (travaux-planner\boites\, `.\envoyer.ps1 -Etat` depuis PowerShell 7), issues #508 et #357, PR #571.
> Priorités :
> (1) Verdict d'E6b : la campagne est finie (720/720 ; noyau 360 résolus ; Timefold 228 résolus et 132 « invalide » sur S3-tight 202-203 et S5-tight 201-203, profils core et full). Lis ~/planner-bench/etat/e6b-cx29 sur le serveur (ssh -o BatchMode=yes vers le compte debian, depuis PowerShell et pas Git Bash ; adresse hors du dépôt) contre les seuils figés de bench/tasks/E6-PROTOCOLE.md (e2a37cba ; ligne 38 : « invalide » est un résultat mesuré, imputé à 600 s). Cherche la cause des « invalide » dans les données brutes, puis inscris le verdict dans decisions.md et suivi.md sans changer les seuils. Les résultats rapatriés restent hors du dépôt.
> (2) Suis #571 (visa du chef), #508 (Alexis) et #357 (RLufwa) ; donne à Codex le lot suivant qui se libère (R0 d'ADM-01c, MOB-16, STA-05 lot C).
> (3) Rappelle au chef les décisions en attente (questions 1 à 6 de la fiche).
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (verifier-sensible ne la voit pas : chercher à la main avant de pousser) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\), la correspondance ne quitte jamais le poste ; ne jamais filmer la frappe d'un mot de passe ; Codex et Cursor passent par leurs boîtes (envoyer.ps1), jamais de sous-agent Claude à leur place ; écrire au chef en français.
