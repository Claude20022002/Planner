# Fiche de session : coordination du 20 déc. 2026 (après-midi)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`, `equipe`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 20 déc. 2026, 16 h 30 |

## Fait

- **Tour d'état** (16 h 23) : aucune réponse sur #571 (visa du chef), #508 (Alexis) ni #357 (RLufwa) depuis le 19 déc. ; boîtes de Codex et de l'agent de Cursor vides en entrée, aucun rapport depuis le 19 déc. à 11 h 37, aucun lancement en cours ; aucune PR nouvelle.
- **Résultats d'E6b rapatriés hors du dépôt** : `travaux-planner\resultats-bench\e6b-cx29.tgz` (SHA-256 `0ecc204f…`, identique sur le serveur et le poste), décompressé à côté. La copie du serveur (`~/planner-bench/etat/e6b-cx29`) est gardée ; l'archive temporaire du serveur est supprimée.
- **Verdict d'E6b** écrit dans `decisions.md` (20 déc., 16 h 26) et `suivi.md` (nouvel état en tête, ligne E6a/E6b et ligne de MOT-16a). Seuils figés inchangés.

## Vérifié

- Contrôles d'« exécution invalide » du protocole sur les 720 lignes : une image, un hôte, révision `e2a37cba` sans modification locale (`git_dirty: false`), budget 60 s demandé et accepté, provenance conforme, 0 doublon, 360 paires complètes, 0 arrêt externe, 0 OOM, 0 erreur.
- Les sept critères, calculés par un script hors du dépôt, sur `passages.jsonl` : tous tenus par le noyau (chiffres dans `decisions.md`).
- Cause des « invalide » de Timefold, lue dans les données brutes et dans le code de l'adaptateur (`bench/adapters/planner_noyau/__init__.py`, verdict `invalide` dès qu'il y a une faute dure nouvelle) : plannings complets mais infaisables à 60 s ; le score dur annoncé par Timefold égale les fautes recomptées par le vérificateur dans les 132 cas.
- Aucune adresse IP dans le diff (recherche à la main).

## Écarts

- Le banc n'a pas d'outil de rapport E6 : le calcul des critères est un script du coordinateur, hors du dépôt. Les définitions suivent le protocole mot à mot (paire = empreinte, profil, répétition ; PAR10 = `t_total` si `resolu`, 600 s sinon ; niveau moyen = somme des pénalités moyennes ; épinglée déplacée comptée dans `c02` par le vérificateur). Si le chef veut un rapport rejouable, c'est une petite tâche du banc à confier à Codex.

## Questions pour le chef

1. **QJE-14b** (#571) : neuf questions, chacune avec sa proposition. Proposition : viser comme proposé.
2. **Ouvrir les sessions Claude** de l'intégratrice d'ADM-01c, d'UIX-14 et de QUA-18. Codex attend R0 pour ADM-01c.
3. **MOB-16** : lever le « pas encore » quand Alexis aura répondu sur #508. Cela libère aussi le lot C de STA-05.
4. **Écrire `PHRASE=` dans `/root/hestim-sauvegarde.conf` sur le Debian**, pour que `deployer.sh` remarche.
5. Relire `rapport-ecole.md` (hors du dépôt), puis viser les plans d'IAG-02 et d'EDT-09 et trancher la question 46 d'IAG-02.
6. **Adresse IP du serveur dans l'historique public** : réécrire l'historique ou non, ajouter ou non une règle d'adresse IP à `verifier-sensible`. Proposition : ne pas réécrire, ajouter la règle.
7. **Nouveau : passage du noyau en production** (`SOLVER_MOTEUR=noyau` par défaut) après E6b. Proposition : d'abord ouvrir les graines scellées (301 à 303) pour une contre-mesure courte, puis basculer la démo, Timefold gardé en relais.

## Reste à faire, dans l'ordre

1. Attendre les réponses (#571, #508, #357) et les décisions du chef ; dès qu'un lot se libère (R0 d'ADM-01c, MOB-16, STA-05 lot C), le donner à Codex par sa boîte.
2. Selon la réponse à la question 7 : préparer la contre-mesure sur les graines scellées, ou la bascule.
3. MOT-16a, étape 5 : libre depuis le verdict ; à remettre à une session Claude (boîte `claude-2`) quand le chef le dit.

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 20 décembre 2026 »), les dernières lignes de docs/plan/decisions.md (verdict d'E6b du 20 déc., 16 h 26 ; mandat du chef du 19 déc., 8 h 36, et ses limites), puis docs/sessions/2026-12-20-doc-coordination-2026-12-14-soir.md. Fais le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), boîtes de Codex et de Cursor (travaux-planner\boites\, `.\envoyer.ps1 -Etat` depuis PowerShell 7), issues #508 et #357, PR #571.
> Priorités : (1) suis #571 (visa du chef), #508 (Alexis) et #357 (RLufwa) ; donne à Codex le lot suivant qui se libère (R0 d'ADM-01c, MOB-16, STA-05 lot C). (2) Rappelle au chef les décisions en attente (questions 1 à 7 de la fiche), dont la nouvelle : passage du noyau en production après E6b. (3) Si le chef le demande, prépare la contre-mesure sur les graines scellées ou la bascule ; les résultats d'E6b sont hors du dépôt dans travaux-planner\resultats-bench\e6b-cx29.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (verifier-sensible ne la voit pas : chercher à la main avant de pousser) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\), la correspondance ne quitte jamais le poste ; ne jamais filmer la frappe d'un mot de passe ; Codex et Cursor passent par leurs boîtes (envoyer.ps1), jamais de sous-agent Claude à leur place ; écrire au chef en français.
