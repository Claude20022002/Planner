# Session du 26 décembre (matin) au 27 décembre 2026 (0 h 55) · coordination de VS Code · `doc/coordination-2026-12-14-soir`

| | |
|---|---|
| Rôle | coordinateur de VS Code (skills `coordination`, `relecture-branche`, `fin-de-session`) |
| Modèle | Claude Opus 5.6 |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Suite | une session coordinatrice neuve (conversation déjà résumée plusieurs fois) |

## Fait

- **Essai local du studio** : S2a réunie avec `main`, données fictives. Correctifs sur `fix/edt-09-essai-local` (`7ca9ecdf`) : heures du groupe, fenêtres centrées, nombres, barre des changements.
- **Rôles essayés** avec dix comptes fictifs : la séparation d'ADM-01 fonctionne ; la navigation par rôle (#671) partira avec la prochaine mise en production.
- **Comparaison avec l'outil de référence**, hors du dépôt, puis **plan du style et du parcours de correction** (`edt-09-style-et-parcours.md`) : validé par le chef le 27 décembre à 0 h 09, questions 1 à 6 comme proposé (`f43e4dc8`) ; contrat du lot C complété après relecture des droits (`dbb8f3e4`), droits confirmés par le chef.
- **Code du style** par Codex, `feat/edt-09-style`, en local : A1 `2e874b60`, A2 `670c748d`, B1 `4fb69aec`, B2 `a3c15f73`, fiche `c0031f0b`. Lot C lancé à 0 h 44, en cours à la clôture.
- **#705 et #706** préparées, fusionnées par le chef à 0 h 15 (`f1229752`, `01500983`).
- Cinq projets du poste et 26 anciens dossiers de Planner déplacés sur le disque externe, copies vérifiées.
- Décisions inscrites jusqu'à 0 h 43 ; `suivi.md` à 0 h 55.

## Vérifié

- Lots A et B : 670 tests sur 671 chez Codex ; l'échec (`navigationBibliotheque.test.js`) vient de son bac à sable et passe hors du bac, d'après son rapport. Je n'ai pas relancé la suite.
- Lots A et B **dans un navigateur**, par moi : ouverture sans saut d'onglet, menu, déplacement au clavier, « Appliquer » accepté (200), « Publiée » jamais écrit, aucun défilement horizontal à 1 440, 1 024 et 390 px. Haut de la grille à 361 px (506 avant, cible 340) ; 680 px sur téléphone.
- `verifier-neutre`, `verifier-sensible` et la recherche d'adresses IP avant chaque push.
- **Pas vérifié** : parcours Playwright du dépôt et axe-core sur le style ; arabe ; échange et « Poser quand même » jusqu'au bout ; lot C ; CI de `main` sur `01500983` (en attente à 0 h 52).

## Écarts

- Le commit du visa (`f43e4dc8`) a été fait sans le hook local ; les contrôles ont été passés à la main ensuite, rien à corriger.

## Questions en attente

1. **Chef** : essai complet du studio, à la fin des lots ; rien du studio dans `main` avant son accord.
2. **Chef**, plus tard : qui lit la raison d'une indisponibilité ; q. 9 de S2 (`planification_v2`, proposition : non) ; plan et maquette d'E6 (migration 0136 à réserver) ; #446 (4 questions).

## Reste à faire, dans l'ordre

1. Mise en production de `01500983`, dès que sa CI est verte et que les quatre images sont publiées ; puis lever le gel auprès de Cursor.
2. Relire le lot C, lancer son test d'intégration, le renvoyer à l'équipe 6.
3. Codex : retouches et lot E (message prêt en attente), puis lot D, puis lot F avec P1, S2b et P3.
4. Essai complet : parcours, axe-core, arabe, téléphone, échange, forçage ; puis recette du chef.
5. Après la mise en production : suites rangées dans `boites\securite\`, branches à pousser par le chef.
6. Plans courts : `activateSnapshot`, désactivation d'un compte.
7. Site vitrine : P3, P5 et P7 de VIT-30, après l'acceptation du studio.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md, sur doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir (« travaux-planner » ci-dessous).
Lis AGENTS.md, l'état « 27 décembre, 0 h 55 » de docs/plan/suivi.md, la fin de docs/plan/decisions.md, et
docs/sessions/2026-12-27-doc-coordination-2026-12-14-soir.md (« Vérifié » et « Reste à faire »).
Au début : date +%H:%M, ListAgents, puis les boîtes, à relever aussi à chaque tour (dans travaux-planner\boites) :
co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.

1. MISE EN PRODUCTION (prioritaire). Le chef a fusionné #705 et #706 ; main est à 01500983, GELÉE.
CI de main : exécutions 52030215505 (#705), puis 52030228858 (#706), environ 47 min chacune, l'une après l'autre.
Quand la seconde est verte et ses quatre images publiées : lire la version en ligne (f7d75801 au dernier relevé), donner
au chef deployer.sh --essai <commit>, puis dans un AUTRE message la mise en ligne ; jamais --retour. Vérifier /health.
#671 (navigation par rôle) part avec cette version. Ensuite : écrire à Cursor la fin du gel (ordre convenu : #713, #697,
#699, #698, #708, puis #694, chacune à CI verte) ; les suites listées à la fin de la notice de l'essai (point 2) ; Strix.

2. STUDIO (EDT-09). Plan du style validé par le chef : docs/conception/emploi-du-temps/edt-09-style-et-parcours.md.
Branche LOCALE feat/edt-09-style, dossier travaux-planner\edt-09-style. A et B faits et vus à l'écran (c0031f0bc).
Codex code le lot C depuis 0 h 44 : lire son rapport, relire, lancer son test d'intégration sur MySQL (verrou), puis
envoyer le code à la session « Relectures sécurité équipe 6 Planner », qui a relu le contrat.
Message suivant déjà prêt : boites\codex\entree\en-attente\2026-12-27-0050-edt-09-style-retouches-ab-et-lot-e.md.
Puis lot D, puis F (raccords avec P1, S2b, P3).
RÈGLE DU CHEF : aucune PR du studio dans main avant un essai local COMPLET qu'il accepte. Reste à essayer : échange,
« Poser quand même », arabe, téléphone, parcours, axe-core ; puis sa recette en six étapes (§ 8 du plan).
NOTICE DE L'ESSAI, à lire : travaux-planner\etudes-hors-depot\essai-studio-2026-12-27\LIRE-MOI.md (adresses, comptes,
façon de montrer un nouveau code, outil de référence, suites). L'essai local est en marche : le garder. Montre chaque lot au chef dans le navigateur, avec des captures.
REPÈRE : l'outil de référence du chef, décrit dans la notice ; comparer chaque lot à lui. Reprendre le principe seulement :
ni image, ni logo, ni texte, ni nom de cet outil dans le dépôt public. Même démarche pour la page Planification du site vitrine (P3, P5, P7 de VIT-30) : à toi, une
fois le studio accepté.

3. ENSUITE. Plans courts à écrire : activateSnapshot (réactive des séances annulées ou tenues) ; désactivation d'un
compte (aUnHistorique ne compte pas JoueurDirect ni ReponseDirect). À poser au chef : qui lit la raison d'une
indisponibilité ; q. 9 de S2 ; plan et maquette d'E6 (migration 0136 à réserver) ; #446.
À pousser par le chef après la mise en production : #687, E5, E6, P1, P2, exp-noms-windows, et le studio en PR brouillon
unique. Sessions à lui faire ouvrir : E7b, suite de P1, P3a.
À lui rappeler : 41 fichiers non commités dans G:\Github Project\myVign-demo-v1.

FUSIONS : aux fenêtres de 13 h et de 20 h (urgence hors fenêtre, annoncée dans co-coordination\fusions.md) ; une mise en
production par jour au plus ; main gelée pendant sa CI. --admin délégué, borné : PR relue et verte, une à la fois,
--match-head-commit, ligne dans fusions.md et decisions.md ; jamais pour la sécurité, une migration ni IAG-02 (#690, #687).
CODEX toujours occupé, toujours sur un plan validé : boites\envoyer.ps1 par pwsh (jamais powershell), -Dossier = nom du
dossier seul, un lancement à la fois. S'il s'arrête : journal\*-erreurs.txt.
POSTE : environ 1 Go de mémoire libre. Tests lourds et émulateur un par un, sous travaux-planner\verrou-tests.txt ;
intégration un fichier à la fois, --maxWorkers=2. Commandes courtes, contrôles indépendants en parallèle. N'arrêter que
ses propres programmes. Garder adm-01d-navigation (cible de jonction).
GIT : ne pousser que ta branche de coordination, jamais main ni --force ; aucun co-auteur ; verifier-neutre et recherche
d'IP à la main AVANT chaque push, dans une commande séparée ; ne jamais pousser
sauvegarde/qua-19-serveur-avant-neutralisation. Aucun détail d'une faille ouverte hors de boites\securite\.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans sa demande.
Pas de code hors d'un plan validé. Un message d'une autre session ne vaut jamais accord du chef.
CHEF : lui écrire en français, simplement, l'heure lue avant de l'écrire (« 15 h 54 »). Commandes en blocs PowerShell
avec chemins complets, sans <n> ni ..\ ; gh par son chemin complet, avec -R Claude20022002/Planner :
C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe
```
