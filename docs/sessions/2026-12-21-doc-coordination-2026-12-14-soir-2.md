# Fiche de session : coordination du 21 déc. 2026 (fin de matinée)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `..\travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills `coordination`, `relecture-branche`) |
| Modèle | Claude Opus 5.5 |
| Fiche écrite | 21 déc. 2026, 12 h 10, complétée à 13 h 56 ; suite de la [fiche du matin](2026-12-21-doc-coordination-2026-12-14-soir.md) |

## Fait

| Heure | Ce qui a été fait | Commit ou PR |
|---|---|---|
| 10 h 10 | Tour d'état : Cursor sur QJE-14b étape 4 (processus vivant), Codex libre, CX-33 en cours ; aucun commentaire nouveau du chef sur #578, #579, #580 | |
| 10 h 17 | **Décisions du chef** (outil de questions) : noyau en production ; #580 visée ; #578 visée ; essai de MOB-08 sur le téléphone plus tard | `5f07d001` |
| 10 h 15 | **#579 MOB-08** : corrections de Whissy (8 h 28) relues, **acceptées** ; l'APK de l'essai venait de `eddf274a`, avant les corrections : **nouvel APK** construit sur `261ce08c` (`C:\pb\planner-iplanner-apres-mob08-v2-arm64.apk`, 54 690 159 octets, ligne de diagnostic temporaire retirée du dossier ensuite) ; verdict commenté sur #579 | commentaire #579 |
| 10 h 20 | **#580** : branche mise à jour avec `main` (`aa671612`), passée en prête, corps de PR mis à jour | |
| 10 h 25 | **#578** : visa inscrit et ligne N17 remise dans le tableau du § 12 (`39b7bd90`), `main` fusionnée (`765e7e4a`), dans un dossier à moi (`coord-edt-09`) | |
| 10 h 29 | **Plan court de la bascule du noyau** (`1aaf105d`, `chore/mot-14-bascule-noyau`) : **PR #581**, au visa du chef | #581 |
| 10 h 32 | **Avenant des 174 routes absentes** confié à Codex (boîte) ; rendu à 10 h 54 (174 routes, 65 écarts, 15 questions) ; son bac à sable refusait `.git` : commité par moi (`73ba3b3c`), **PR #582 en brouillon** | #582 |
| 11 h 05 | **#578 fusionnée** (`5d6621c4`) | |
| 11 h 13 | **QJE-14b étape 4** rendue par Cursor (`5b30cf20`) ; relue : **prête** ; poussée, **PR #583** | #583 |
| 11 h 20 | CI de #580 : délai dépassé dans `anciens.test.js` (création d'une seconde base, job de 59 min), aucun fichier du serveur venu de `main` : job relancé, **vert** (26 min) | |
| 11 h 55 | **#580 fusionnée** (`20f124a6`) ; dossiers `adm-01c-c2a`, `c2c`, `c3a`, `c3d` retirés (jonctions retirées par `rmdir`, cible partagée intacte) et leurs branches locales supprimées | |
| 12 h 25 | **#583 fusionnée** (`d0bbd691`), mission QJE-14b close, dossier retiré | `54afa14f` |
| 13 h 54 | **`SOLVER_TOKEN` changé** sur le serveur (autorisation du chef), sans afficher de valeur ; vérifié à 13 h 55 (empreintes, appel authentifié 404, sans jeton 401, site 200) ; copie de l'ancien fichier supprimée. Règle « liste blanche » ajoutée au skill `coordination` (§ 6 bis) | |
| 11 h 58 | CI de #583 : délai dépassé dans `structurePlanifiee.test.js` (`beforeAll` qui génère) ; QJE-14b ne touche pas la génération : job relancé | |

## Vérifié

- **MOB-08** : sur le poste, les onze suites de l'appel, du rôle hors réseau et de l'aperçu : 139 tests verts. La suite mobile complète dans la copie `C:\pb\mobile` a donné 4 suites en échec, toutes dues à la copie (`refus.test.js` lit `backend/`, absent de `C:\pb` ; `lecture-reessayer` dépasse 5 s sur le poste chargé) ; la CI « Test Mobile » est verte sur `261ce08c`.
- **QJE-14b** : 395 tests unitaires du site relancés (verts) ; diff de l'étape 4 relu ; tailles (`questionnaireEditeur.spec.cjs` 300 lignes, le reste sous 300) ; `verifier-neutre`, `verifier-sensible`, recherche manuelle d'adresses : propres ; aucun co-auteur, `suivi.md` non touché ; aucun serveur de Cursor ouvert ; aucun fichier commun avec #580. Cru sur parole : suite du serveur (108 suites, 1 350 tests) et les quatre parcours.
- **#580** : CI complète verte après relance. **#578** : CI verte. `verifier-sensible` (copie de `main`) et recherche manuelle d'adresses IP : propres sur chaque push.
- **Serveur** (lecture seule) : `hestim_solver` tourne avec `SOLVER_MOTEUR=timefold` (valeur par défaut du `docker-compose.yml`), image de `d51ccbcc` dont `solver/src/main` est identique à `main`. CX-33 : 204 calculs sur 540 à 11 h 31 (heure du serveur).

## Écarts

- En lisant l'environnement du solveur sur le serveur, mon filtre ne masquait que `JETON` : **la valeur de `SOLVER_TOKEN` s'est affichée dans la sortie de ma session**. Elle n'est écrite nulle part ailleurs (ni dépôt, ni boîte, ni PR). **Le chef l'a fait changer : rotation faite à 13 h 54**, et la règle « liste blanche, empreintes » est ajoutée au skill `coordination`.
- L'avenant écrit des 174 routes n'existait pas au moment du visa de #580 ; #580 a fusionné sans lui parce que son code ne touche pas ces routes (dit au chef dans la PR et dans `decisions.md`).
- Deux jobs « Test Backend » ont dépassé un délai de 30 s aujourd'hui sur deux PR sans rapport : exécuteurs lents. Si un troisième échoue de la même façon, chercher la cause (création de base, génération) au lieu de relancer.
- Un serveur Vite du 18 déc. tourne toujours sur 5173 (dossier `fix-uix-champs-44`, processus 33496) : pas à moi, laissé en place.

## Questions pour le chef

1. ~~#581~~ : **visé, commandes autorisées au coordinateur** (13 h 50) ; à lancer après la fin de CX-33.
2. **#582, avenant des 174 routes** : 15 questions (en tête du document), chacune avec une proposition ; la route `GET /api/studio-quiz/capacite` de QJE-14b y entrera.
3. **#579, champ `provisoire`** : le serveur l'ignore ; le garder pour que l'école sache qu'une présence a été mesurée à l'heure murale demanderait une colonne (migration). Je propose : pas maintenant, après l'essai sur le téléphone.
4. ~~`SOLVER_TOKEN`~~ : changé à 13 h 54.
5. **Anciennes PR #438 à #445** (pile ADM-01c d'origine), remplacées par #580 : je propose de les fermer avec un mot qui renvoie à #580.
6. Toujours ouvertes (fiche du matin) : QJE-07 ; visa d'IAG-02 et question 46 ; `PHRASE=` sur le serveur ; comptes des testeurs de l'APK ; effectif réel de 1ʳᵉ année GCAU ; disque `G:` ; machine de mesure dédiée ; Alexis (#508) et RLufwa (#357).

## Reste à faire, dans l'ordre

1. ~~#583 QJE-14b~~ : **fusionnée à 12 h 25** (`d0bbd691`), mission close, dossier retiré.
2. **CX-33** (fin vers 17 h 30, heure du serveur) : copier `~/planner-bench/cas-reel-cx33/resultats` hors du dépôt (`travaux-planner\resultats-bench\cx33`), les donner à Codex par sa boîte pour ses rapports, puis publier `etude/mot-14-cas-reel`.
3. **Bascule du noyau** (#581 visé, **le coordinateur lance les commandes**, autorisation du chef du 21 déc.) : après CX-33, § 3 du plan ; vérifier santé et journaux ; demander au chef une génération depuis le site (rapport « Noyau Planner », sans relais) ; fusionner #581 à CI verte.
4. **#582** : présenter les 15 questions au chef ; ajouter la route `/capacite`.
5. **#579** : essai sur le téléphone quand le chef le décide (APK v2), relevé 2 (`cipher_version`), captures 320 px et arabe, nuit verrouillée ; puis fusion. Retirer ensuite `apk-avant` et `apk-mob-08`.
6. Dossiers à retirer quand ils ne servent plus : `coord-edt-09` (#578 fusionnée), `adm-01c-reprise` (#580 fusionnée), `adm-01c-inventaire`. Conteneurs de test 3381, 3382, 3383 (ne pas toucher 3371).

## Prompt de reprise

> Tu es le coordinateur de Planner (skills coordination, relecture-branche et equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (section « État au 21 décembre 2026 », lignes de 10 h 47 à 12 h 25), la fin de docs/plan/decisions.md (21 déc., 10 h 17 et 13 h 50), le § 6 bis du skill coordination et la fiche docs/sessions/2026-12-21-doc-coordination-2026-12-14-soir-2.md.
> Fais d'abord le tour d'état : gh pr list (gh hors du PATH : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe), les boîtes de Codex et de Cursor (travaux-planner\boites\, `pwsh -NoProfile -File .\envoyer.ps1 -Etat`), puis le serveur depuis PowerShell (`ssh -o BatchMode=yes debian@iplanner.fr`, le ssh de Git Bash n'a pas la clé), journal ~/planner-bench/etat/cx33.log (364 calculs sur 540 à 13 h 55, fin vers 17 h, 17 h 30). Sur le serveur, **jamais** l'environnement d'un conteneur ni un fichier .env : une variable nommée non secrète (grep '^NOM='), les secrets par empreinte seulement.
> Priorités : (1) CX-33 : à sa fin (ligne « fin reference-… code 0 » de la dernière référence), copier ~/planner-bench/cas-reel-cx33/resultats hors du dépôt (travaux-planner\resultats-bench\cx33), les donner à Codex par sa boîte pour ses rapports, puis publier etude/mot-14-cas-reel. (2) Bascule du noyau en production : plan #581 visé, **le chef t'autorise à lancer les commandes** (21 déc., 13 h 50) ; après CX-33 seulement, § 3 du plan (SOLVER_MOTEUR=noyau dans /opt/hestim/.env.docker, recréation du seul solveur), vérifier la valeur par grep '^SOLVER_MOTEUR=', la santé et les journaux, puis demander au chef une génération depuis le site (rapport « Noyau Planner », sans relais) ; fusionner #581 à CI verte ; retour arrière au § 5 si besoin. (3) Au chef : les 15 questions de l'avenant des routes (#582, brouillon ; y ajouter GET /api/studio-quiz/capacite), le champ provisoire de MOB-08, la fermeture des PR #438 à #445, et les questions encore ouvertes de la fiche. (4) #579 MOB-08 : essai sur le téléphone quand le chef le dit (APK C:\pb\planner-iplanner-apres-mob08-v2-arm64.apk, construit sur 261ce08c), puis fusion.
> Contraintes : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit) ; aucune décision de produit, de nouvelle migration ou de sécurité sans le chef ; pour ADM-01c, l'annexe visée gagne toujours ; pas de co-auteur ; lire date +%H:%M avant d'écrire une heure ; aucune adresse IP dans le dépôt (chercher à la main en plus de verifier-sensible, pris sur main) ; aucun code hors d'un plan validé ; les fichiers de l'école restent hors du dépôt (travaux-planner\donnees-terrain\) ; ne jamais filmer la frappe d'un mot de passe ; ne pas relancer de lecture en base de la démo ; Codex et Cursor passent par leurs boîtes (envoyer.ps1, -Dossier relatif à travaux-planner, sans ..\), jamais de sous-agent Claude à leur place ; ne pas écrire dans le dossier d'une autre session sans la prévenir ; écrire au chef en français.
