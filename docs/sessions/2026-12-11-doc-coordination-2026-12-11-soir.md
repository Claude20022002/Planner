# Session du 2026-12-11 (18 h 22 à 23 h 40) · coordination · `doc/coordination-2026-12-11-soir`

| | |
|---|---|
| Fait par | session de coordination désignée par le chef (Opus 5.5), suite de la fiche [2026-12-11-doc-coordination-2026-12-11-matin-2.md](2026-12-11-doc-coordination-2026-12-11-matin-2.md) |
| Chantier | tous : bloc D (mobile) puis bloc B (ADM-01), mandat élargi du chef du 10 déc. ; travail du prompt de clôture du chantier QUA |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-11-soir`, branche créée depuis `origin/main` à `acd5f91b` (fusion de #484) |
| Dernier commit | voir `git log -1` (cette fiche) |

## Fait

- **Fusions**, chacune en un seul commit au message propre, `--match-head-commit`, CI verte lue contrôle par contrôle :
  - #490 (S6, type refusé = 400, Codex) : `d6a3aaa6` ;
  - #489 (avenant SQLCipher de MOB-08, visé en principe par le chef) : `6a11b200` ;
  - #491 (clôture de QUA-17d) : `7c644550` ;
  - #484 (coordination du matin) : `acd5f91b` ;
  - #493 (audit de design MOB-15) : `4edd3fd0` ;
  - #494 (MOB-15b, charte du téléphone) : `8b1173e4` ;
  - #492 (arabe hors du sélecteur, tests unitaires du site en CI, favicon) : `5254f096` ;
  - #496 (recette de VSC-03a) : `b79b7aca`.
- **#483 fermée** sans fusion : ses plans sont sur `main` dans leur version validée.
- **Prompt QUA du chef** : QUA-16 et QUA-17 à « fait » dans le module, mission close ; règle C-5 dans les fiches de mission VSC-03a, ADM-03b, MOB-13, dans le modèle de mission et dans le skill `coordination` ; contrôle 14 de `relecture-branche` (`protection-donnees`, `juridique`) ; renvoi de `securite-droits`, § 3 ; README renvoie à `LICENSE` ; dossiers de travail QUA retirés (4 dossiers, 4 branches locales, sans rien de non commité ni de jonction).
- **Décisions du chef** (outil de questions) inscrites : BIB-07a (questions 1, 5, 6, 7) ; SQLCipher en principe ; audit MOB-15 (réponses 1 à 4, 6 à 9) ; MOB-15b (3 réponses) ; licence et ménage ; BIB-07a suite (reprise par le site, `docker-compose.yml`, étape 3) ; OPTIONS dans les Caddyfile ; décision 9 de VSC-03a précisée.
- **Décisions et visas du coordinateur** : plan court du favicon (#492) ; question 5 de l'audit (composants de C dans `mobile/src/etudes/`) ; charte confiée à une session MOB-15b ; plan de MOB-15b visé puis branche relue ; mission UIX-15 écrite (`missions/uix-15-accueil-applications.md`) ; étapes 1 et 2 de BIB-07a relues, avenant de la question 7 visé ; D-1 et D-2 de la recette visés ; section 14 de C (liens de l'école) visée.
- **Boîtes** : Codex (visa de BIB-07a, 18 h 27) ; Cursor (lots de MOB-15 18 h 39, relais 19 h 11, charte 19 h 41, liens de l'école 23 h 35 et sa correction d'heure).
- **Commits de Codex faits par le coordinateur** sur `feat/bib-07-cours-interne` (son bac à sable sans éditeur n'écrit pas dans `.git`) : `06b5db42` (visa), `2c575ba9` (fiche).
- Commits de cette branche : `d6af29fe`, `36bcc166`, `e59b3e84`, `b441ef23`, `36b75214`, `d9d6d9fd`, puis l'état de clôture et cette fiche.

## Vérifié

- Chaque fusion : tête de la PR égale à la tête relue ; contrôles verts (7 ou 8 selon la PR ; publication des images sautée en PR).
- #492 : l'échec de « Build Frontend » venait de `choixMarque.test.js` (empreintes calculées en CRLF) ; les cinq nouvelles empreintes recalculées depuis `main` : ce sont celles des mêmes fichiers en LF.
- #494 : aucun lecteur de la charte ne suppose deux listes de paires ou une liste fermée de familles.
- Rapprochement de C (`9b762f1c`) : `api.js`, `depot.js`, `regles.js`, `textes.js` identiques à `main`.
- `node scripts/verifier-neutre.mjs` passe sur cette branche.
- **Non relu** : #495 (UIX-15).

## Écarts et incidents

- **Heures fausses, quatre fois**, corrigées aussitôt : visa de MOB-15b (« 19 h » pour 18 h 54, corrigé par message) ; deux lignes de `decisions.md` (« 19 h 50 » pour 19 h 45 et 19 h 47, `d9d6d9fd`) ; « vers 19 h 08 » pour 19 h 06 (corrigé avant commit) ; visa des liens de l'école (« 23 h 38 » pour 23 h 35, message de correction déposé). Règle : lire `date +%H:%M` **juste avant** d'écrire une heure, jamais l'estimer.
- **Poussée d'une branche d'agent refusée** au coordinateur (`fix/uix-arabe-hors-selecteur`) : commande donnée au chef.
- **Codex sans éditeur** ne peut ni commiter ni joindre la base de test : BIB-07a confiée par le chef à une session Claude ; UIX-15 à Codex dans VS Code.
- **UIX-15** : le chef a validé le plan et suivi le code directement avec Codex ; la mission n'a pas eu de relecture du coordinateur.

## Questions au chef

1. **#495 (UIX-15)** : 548 Ko transférés à froid pour l'accueil avec les logos de VIT-09e, soit 343 Ko au-dessus du repère de 200 Ko : à trancher après la relecture.
2. Encore ouvertes : Modern Web Guidance sur le site ; règle de permission pour que le coordinateur pousse les branches des agents ; D-03 (`identite()` par école), plus tard.

## État laissé

| PR ou branche | Agent | État | Suite |
|---|---|---|---|
| #495 UIX-15 | Codex (VS Code) | plan validé par le chef, codé | relire (`relecture-branche`, grille d'interface, poids), puis fusion à CI verte |
| `feat/bib-07-cours-interne` | session Claude (Opus 5.5) | étapes 1 et 2 relues ; avenant de la question 7 visé ; étape 3 en cours ; Caddyfile modifiés, non commités au moment de la clôture | relire le commit des Caddyfile (OPTIONS sur la seule règle de lecture), l'étape 3 et la reprise ; puis PR |
| `fix/vsc-03a-lecture-fichier` | ami du chef | D-1 et D-2 visés | relire ; puis `fix/vsc-03a-textes` (§ 11.2 de l'audit) |
| #457 version C | Cursor | rapprochement fait, composants déplacés, section 14 visée | liens de l'école, puis lots 1 à 11 de l'audit, puis lots 2 (G11-7) et 12 |
| VIT-09e, VIT-32 | Fahd | à faire | plan court ; nettoyer les commentaires d'éditeur de ses SVG, dessiner les `-petit` |
| #437 et pile ADM-01, MOB-02 lot 2, MOB-08 natif | Alexis | bloquante | **12 déc. à midi** ; sinon Codex (VS Code) reprend ses branches sans réécriture |
| `doc/coordination-2026-12-11-soir` | coordinateur | poussée | PR à ouvrir, fusion à CI verte |

## Reste à faire, dans l'ordre

1. Fusionner la PR de cette coordination à CI verte.
2. Relire #495 (UIX-15) ; porter la question du poids au chef.
3. **12 déc. à midi** : si Alexis n'a rien poussé, remettre la reprise de ses branches à Codex dans VS Code (correctifs de #437, puis MOB-02 lot 2 et MOB-08 natif), sans réécriture.
4. Relire BIB-07a (Caddyfile, étape 3, reprise du site), puis sa PR.
5. Relire `fix/vsc-03a-lecture-fichier`, puis `fix/vsc-03a-textes`.
6. Suivre Cursor (liens de l'école, lots de l'audit) ; relire chaque rapport de `sortie/`.
7. Fahd : son plan court de VIT-09e ; Whissy : rien depuis le 10 déc.

## Commandes pour le chef de projet

Aucune : la branche de coordination est poussée par le coordinateur, qui ouvre la PR.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. : tout le projet ; ordre D mobile, puis B ADM-01 ; C en pause ;
A plus tard ; tu fusionnes une PR relue « prête » à CI verte, en un seul commit au message propre ; migration, droits, dépendance,
serveur ou produit sans visa : au chef). Skills : coordination, relecture-branche, securite-droits, protection-donnees, juridique,
fin-de-session.
Lis AGENTS.md, puis docs/plan/suivi.md (« État au 11 décembre 2026, 23 h 35 ») et la fin de docs/plan/decisions.md (11 déc.),
sur la branche doc/coordination-2026-12-11-soir si sa PR n'est pas encore fusionnée, et la fiche
docs/sessions/2026-12-11-doc-coordination-2026-12-11-soir.md (« État laissé », « Questions au chef », « Reste à faire »).
Relève les boîtes (..\travaux-planner\boites\codex et \cursor : sortie, et entree non rangée) et gh pr list
(gh : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe).
Où on en est : fusionnées le 11 déc. au soir : #490, #489, #491, #484, #493 (audit MOB-15), #494 (MOB-15b), #492 (arabe), #496 (recette VSC-03a).
Ouverte : #495 (UIX-15, accueil des applications du site, Codex, plan validé par le chef) à relire, avec la question du poids (548 Ko à froid).
En cours : BIB-07a (session Claude, VS Code) : étape 3, reprise du téléchargement par le site (avenant visé), OPTIONS dans les deux
Caddyfile (accepté par le chef, à relire). Ami du chef : fix/vsc-03a-lecture-fichier (D-1, D-2 visés), puis fix/vsc-03a-textes.
Cursor (#457) : liens de l'école (section 14 visée), puis lots 1 à 11 de l'audit MOB-15, puis lots 2 (G11-7) et 12.
Fahd : VIT-09e puis VIT-32. Alexis : date limite le 12 déc. à midi, puis Codex (dans VS Code : sans éditeur il ne peut pas commiter)
reprend ses branches sans réécriture. Whissy : rien depuis le 10 déc.
Lis l'heure réelle (date +%H:%M) juste avant d'écrire une heure dans decisions.md, suivi.md, un visa ou un nom de message :
quatre heures fausses ont encore dû être corrigées le 11 déc. au soir.
Surveiller la CI : un seul appel « gh pr checks <n> --json name,bucket --jq '.[] | .bucket+"|"+.name' » par PR, rien conclure si l'appel
échoue ; un moniteur dure 30 min au plus.
Règles : pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ;
vérifier les jonctions node_modules avant de retirer un dossier ; si une poussée t'est refusée, donne la commande au chef.
```
