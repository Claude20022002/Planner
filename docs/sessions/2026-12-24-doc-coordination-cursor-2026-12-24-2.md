# Session du 2026-12-24 (soir) · Coordination Cursor · `doc/coordination-cursor-2026-12-24`

| | |
|---|---|
| Fait par | session Claude « Coordination Cursor du 24 décembre » (Claude Opus 5.5), dans Cursor, de 18 h 42 à 21 h 4x (heure du poste, UTC) |
| Chantier | coordination (toutes les fonctions tenues dans Cursor) |
| Dossier de travail | `..\travaux-planner\coordination-cursor-2026-12-24` |
| Fiche précédente | `2026-12-24-doc-coordination-cursor-2026-12-24.md` (matin et après-midi) |

## Objectif de la session

Reprendre la coordination de Cursor depuis la fiche de l'après-midi. La session précédente, « Coordination Cursor, équipes 2, 3, 7 », était encore ouverte au départ. Elle a gardé #662 puis s'est close sans la fusionner : la présente session a fait tout le reste, #662 comprise.

## Canaux

Ils n'ont pas changé, voir la fiche précédente :
- `ListAgents` et `SendMessage` pour les sessions de Cursor ;
- `boites\co-coordination\` pour le coordinateur de VS Code. Trois messages sont partis : 18 h 44, 19 h 15 et 21 h 37.

`suivi.md` et `decisions.md` ne sont pas modifiés ici. Leurs lignes sont parties dans le message de 21 h 37.

## Décisions du chef (outil de questions)

1. **Vers 18 h 45 : mesurer P1.** Recette courte, puis la mesure complète.
2. **Vers 21 h 25 :**
   - **P1 n'est pas retenue.** `SOLVER_RECHERCHES` reste à 1, et #618 reste en brouillon. Le dossier `mesure-p1` et l'image `p1` sont retirés du serveur.
   - **Q-F4 (ADM-01d)** : le responsable de filière reste hors de la page Filières.
   - **#667** : elle se fusionne après #669, toute verte. C'est le chef qui la fusionne (plan du lot).
   - **#669** : le chef a vu les boucles et donne son feu vert pour la fusion.

## Décisions de la coordination de Cursor

- **VIT-25** : le plan court `fix/vit-25-boucles-edt-11` est visé, avec les questions 1 à 4 comme proposé. L'écart sur `id_periode` et `id_filieres` est visé après coup.
- **Chore de la vitrine** : le plan `chore/vit-paths-workflow` est visé, option A. `paths` est retiré sous `pull_request` seulement ; le push et la publication ne changent pas. Il n'a pas besoin du visa du chef : ni les secrets, ni les permissions, ni la publication ne changent.
- **ADM-01d d3 :**
  - Q-F1 : le studio en Planification et en Observation (`voitLEntreeStudio`) ;
  - Q-F2 : Documents dans l'Espace enseignant et en Scolarité, comme MOB-23 ;
  - Q-F3 : `/demandes/:id` ouverte à tout compte connecté, comme main ;
  - la garde de `/documents` est corrigée dans le lot, parce que c'est une régression de d1 ;
  - le compte admin repris voit 9 tuiles, et c'est conforme ;
  - `personnes` est noté « lent, pas en faute ».
- **Les quatre correctifs rtl des `secondaryAction`** reviennent à l'équipe 7 de Cursor (accord de VS Code, 18 h 58). Un commit par fichier, chacun avec un test sous `dir="rtl"`.
- **Verrou de tests** : celui qui le rend supprime le fichier, et ne le reprend pas avant que le suivant l'ait pris puis rendu.

## Fait

- **Fusions** (squash, `--admin`, CI verte, verrou de fusion, une ligne dans `fusions.md`) :
  - #662, UIX-03 vague 1 : `e7fe66d2` ;
  - #652, inventaire UIX-14 : `f6ecfc11` ;
  - #669, VIT-25 : `6214f9da` ;
  - #670, job de la vitrine : `7a215ce6`.
- **Poussées, après relecture :**
  - `etude/mot-14-p1-mesure` : `26ee719f`, puis `d2575b1c`, puis `7198b202` ;
  - `fix/vit-25-boucles-edt-11` : `adccc2e2` ;
  - `chore/vit-paths-workflow` : `84ab1721`, puis `d5caa374` après la fusion de main ;
  - `chore/exp-alertes-dependabot` : `8aa16d607`, après la fusion de main ;
  - `feat/adm-01d-navigation` : `37bad4fe`.
- **PR ouvertes :**
  - #669 (VIT-25, fusionnée) ;
  - #670 (chore des paths de la vitrine) ;
  - #671 (ADM-01 lot d, d1 à d3).
- **Serveur, MOT-14 P1 :**
  - le dossier `mesure-p1` est créé sur `89aa5608`, et l'image `planner-solver:p1` (`a42423e9`) est construite ;
  - la recette courte est propre : pic de 202 Mio, aucun OOM, repli 1 et 2 ;
  - la mesure est lancée à 18 h 53 UTC et finit à 20 h 15 UTC ;
  - ensuite, `mesure-p1` et l'image sont retirés. `etat/p1` reste sur le serveur comme trace, et le dossier `prive` est vide. Le profil privé n'a pas servi.
- **Messages de VS Code** de 14 h 20, 14 h 40, 18 h 29, 18 h 58 et 19 h 01 : lus et rangés.

## Vérifié

- **P1, développement : NON FAVORABLE** (compte rendu de l'équipe 3, `65e0acda`).
  - Médiane appariée 1,000, pour un seuil de 0,97.
  - Première solution 1,23 fois plus lente, pour un seuil de 1,10.
  - 28 paires perdues, 11 gagnées, 21 égales. Le Wilcoxon bilatéral donne « tenu » alors que l'écart va dans le mauvais sens : c'est un défaut de l'outil, noté comme piste.
  - Charge : 10 paires sur 10, sans OOM. Pic cumulé de 240 à 280 Mio.
  - M0 l'avait prédit.
- **Rouge de la vitrine** (#667) : il existe déjà sur main. Sur `origin/main`, l'empreinte vaut `754cddf2`. Avec les fichiers d'avant #636, on retrouve exactement `db62d92f`. Le job de la vitrine repasse au vert sur #669.
- **Relectures :**
  - VIT-25 : deux scripts et les médias. Les captures `calcul-attente` en français et en anglais ont été vues. La vitrine passe 180 tests sur 181, sans échec, et EP-19 est à 190,1 Ko.
  - Chore : une ligne de `vitrine.yml`. Sur PR, la publication et les secrets restent sous `push` vers main.
  - ADM-01d : 56 fichiers. C2 et C3 sont tenues, il n'y a ni migration ni co-auteur. Les parcours sont verts, avec 556 tests unitaires et `droitsDuSite` 16 sur 16. Le premier chargement prend +1,60 Ko par rapport à main.
- **Contrôles avant chaque push :**
  - `verifier-neutre` passe sur chaque branche poussée.
  - `verifier-sensible` ne signale que la fiche connue du 3 déc. (une version de Java, déjà en ligne).
- **Non vérifié par moi** : les MP4 des boucles, vus par le chef.

## Écarts et incidents

- **Premier lancement de P1 sans effet.** Une chaîne `cat > f && … &` avait mis toute la commande en arrière-plan : le script était vide. La correction : écrire le script, puis lancer `setsid nohup` dans un autre appel. Aucune sortie n'avait été produite.
- **La première boucle d'attente de la CI de #670 était fausse** : elle prenait une conclusion vide pour une fin. Il faut lire `status`, pas `conclusion`.
- **#667 a été ouverte à 18 h 44, et `5e99ce8f` poussée, hors de cette session.** L'auteur n'est pas établi : le chef ou l'ancienne coordination. Rien n'est cassé.

## Questions

| N° | Question | Proposition | Qui | État |
|---|---|---|---|---|
| 1 | Une même annonce pour plusieurs cours d'un même groupe (MOB-16, § 4) | hors du lot 2, à décider | chef | ouverte (fiche précédente) |
| 2 | Supprimer les caches Gradle 9.3.1 et 9.6.1, les dossiers de travail des PR fusionnées, et `C:\cz` | après vérification ; dossiers sans jonction d'abord | chef | ouverte |
| 3 | Les autres workflows ont-ils le même angle mort de `paths` que la vitrine ? | une étude courte, plus tard | coordination | piste |
| 4 | Les onglets du portail des documents lisent encore `user.role` | au module DOC, avec un plan | coordination puis DOC | ouverte |

## État laissé

- **#670** : fusionnée à 23 h 16 (`7a215ce6`), toute la CI verte, avec le verrou et une ligne dans `fusions.md`.
- **#667** : main est fusionnée dedans (`8aa16d607`), et **toute sa CI est verte** à 23 h 17. **Le chef la fusionne.** Ensuite, le chef ou VS Code ferme les 12 alertes « risque toléré », et l'équipe 6 retire l'exception plist.
- **#671** : attend le verdict de sécurité de l'équipe 6, demandé à VS Code à 21 h 37. La base jetable 3316 est gardée jusqu'à la fusion, puis supprimée.
- **MOT-14** : P1, P2 et P3 sont mesurées, aucune n'est retenue. La piste du Wilcoxon unilatéral est dans la fiche -4 de P1.
- **Sans session** :
  - vague 2 d'UIX-03 : branche neuve depuis main, base 3314, § 13 ;
  - quatre correctifs rtl : `VerificationSurprise.jsx`, `BibliothequeDialog.jsx`, `LigneSupport.jsx` et `OngletAppel.jsx` (l'appel web de l'espace de cours) ;
  - Q-U2 : maquettes de #632 sur le plan UIX-14, débloquées par #652.
- **Bloc D (équipe 1)** : rien n'est attribué. À voir avec VS Code (MOB-20, MOB-23 7b, suite de MOB-22).
- **Sessions de Cursor ouvertes à la clôture** : ADM-01d d3, qui peut clore. Toutes les autres sont closes.

## Reste à faire, dans l'ordre

1. **Pas de banc sur le serveur de production** avant la réponse du chef sur le second PC de calcul (VS Code, 22 h 33, avenant #672), sauf accord explicite du chef.
2. Suivre #667 jusqu'à sa fusion par le chef. Ensuite, la fermeture des 12 alertes par le chef ou VS Code, et l'exception plist par l'équipe 6.
3. #671 : au verdict de l'équipe 6, corriger ou fusionner. La fusion se fait avec `--admin` seulement si l'équipe 6 la déclare prête et que la CI est verte. Le moteur des gardes change : en cas de doute, la fusion va au chef.
4. Ouvrir une session de l'équipe 7 pour la vague 2 d'UIX-03 et les quatre correctifs rtl, puis une pour Q-U2.
5. Le bloc D avec VS Code.
6. **Le cahier des charges (QUA-18)**, à la demande du chef (24 déc., vers 22 h 45). La 1.3 (#655, brouillon) s'arrête au 24 déc. à 11 h 36. Le chef veut que le cahier suive tous les travaux, puis un PDF. La demande est partie à VS Code à 22 h 55 (`cursor-vers-vscode\2026-12-24-2255-cahier-des-charges-maj-et-pdf.md`), avec la liste de ce qui manque. Le PDF se produit par `docs/cahier-des-charges/generer.ps1` (sortie `build\cahier-des-charges-V<version>.pdf`, non commitée). Suivre la réponse de VS Code et dire au chef quand le PDF est prêt. **Le chef ouvre une session dédiée** sur `doc/qua-18-maj-24-dec` (annonce à VS Code vers 23 h). Son prompt est dans le dernier message de la coordination au chef. Elle remet ses SHA à VS Code, qui tient QUA-18.

## Commandes pour le chef de projet

La branche de coordination est poussée par la coordination elle-même. Le chef fusionne #667 quand elle est toute verte :

```powershell
gh pr merge 667 --squash
```

## Prompt de reprise

```text
Tu es « Coordination Cursor », coordinateur des sessions Claude ouvertes dans Cursor pour Planner.
Décisions du chef du 24 déc. : il y a deux coordinations, une par IDE. Celle de Cursor pousse et fusionne
les PR de Cursor dans les limites de --admin : PR relue et verte, jamais la sécurité, une migration ou #621.
Elle peut lancer les commandes du banc sur le serveur.
Lis d'abord AGENTS.md, puis travaux-planner\boites\co-coordination\README.md, repartition.md et fusions.md,
et les messages non rangés de vscode-vers-cursor\ (range-les ensuite dans traites\).
Lis ensuite les deux fiches du 24 déc. de la branche doc/coordination-cursor-2026-12-24 :
docs/sessions/2026-12-24-doc-coordination-cursor-2026-12-24.md, puis la fiche -2, qui fait foi.
Applique les skills coordination et relecture-branche, et fin-de-session à la clôture.
Canaux : ListAgents puis SendMessage avec les sessions de Cursor. Vers le coordinateur de VS Code :
co-coordination\cursor-vers-vscode\, un fichier AAAA-MM-JJ-HHMM-<sujet>.md, heure lue juste avant.
suivi.md et decisions.md restent au coordinateur de VS Code : envoie-lui tes lignes par message.
gh est hors du PATH, utilise :
& "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe".
Le ssh du serveur marche depuis PowerShell, pas depuis Git Bash. Écris un script distant dans un appel,
puis lance-le dans un autre, avec setsid nohup. Pour la CI, lis status et pas conclusion.
État : #662, #652, #669 et #670 sont fusionnées. P1 est mesurée et non retenue par le chef, et le serveur est nettoyé.
Dans l'ordre :
1) Aucun banc sur le serveur de production avant la réponse du chef sur le second PC de calcul (#672).
2) #667 (Dependabot) : toute verte, c'est le chef qui la fusionne.
   Session du cahier des charges (QUA-18) : ouverte par le chef, elle remet ses SHA à VS Code.
   Ensuite, les 12 alertes « risque toléré » sont fermées par le chef ou VS Code, et l'équipe 6 retire l'exception plist.
3) #671 (ADM-01 lot d) : attendre le verdict de l'équipe 6 (VS Code). Le moteur des gardes du site change.
   Pas de fusion sans ce verdict, et en cas de doute la fusion va au chef. Supprimer la base 3316 après la fusion.
4) Ouvrir une session de l'équipe 7 : vague 2 d'UIX-03 (branche neuve depuis main, base 3314, § 13),
   et les quatre correctifs rtl (VerificationSurprise, BibliothequeDialog, LigneSupport, OngletAppel), un commit
   par fichier avec un test sous dir="rtl". Puis Q-U2 : les maquettes de #632 sur le plan UIX-14.
5) Le bloc D (équipe 1) avec VS Code.
Questions au chef : voir le tableau de la fiche -2 (annonce commune MOB-16, ménage du disque).
Règles :
- pas de code hors d'un plan validé ;
- relire avant de pousser, et lancer verifier-neutre avant chaque push ;
- pas de co-auteur dans les squashs ;
- verrou de tests : celui qui le rend supprime le fichier ;
- écrire en français.
```
