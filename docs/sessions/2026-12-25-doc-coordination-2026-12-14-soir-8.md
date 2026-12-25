# Session du 25 décembre 2026 (10 h 40 à 15 h 25) · coordination de VS Code · `doc/coordination-2026-12-14-soir`

| | |
|---|---|
| Rôle | coordinateur de VS Code (skills `coordination`, `relecture-branche`, `fin-de-session`) |
| Modèle | Claude Opus 5.5 |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Suite | une session coordinatrice neuve ou `/compact`, au choix du chef (conversation déjà résumée une fois) |

## Fait

- **Vidéos du studio** : relevé hors du dépôt (`etudes-hors-depot\nos-studio\videos-2026-12-25\`). L'archive est sortie de `docs/` à la demande du chef. Réponses V1 à V10 (`9c97c815`).
- **Avenant 2 d'EDT-09** (`etude/edt-09-avenant-videos`, `44398d58`, puis visa `1a40bc31`) : les quatre temps, le cadre commun, l'assistant, les lots S, P1 à P6, T1 à T8 et N-f. **Visé par le chef à 11 h 51**, q. 1 à 7 comme proposé. Migrations 0130 à 0133 réservées (`9794163d`).
- **Lignes de Cursor de 9 h 26 à 11 h 51** reportées. Partage du mobile ; réponses sur T6 et #579 (`c601512a`).
- **Cursor en pause jusqu'au 27** : #616 et #680 reprises pour 13 h. **E4a relue** (verdict : à corriger avant la PR) **et poussée** (`e1d76a4f`).
- **Visas** :
  - P2, à 12 h 36 ;
  - P6, à 12 h 43 (#690) ;
  - plan d'E7, à 12 h 53 (branche des compléments, `05f690a7`) ;
  - écart d'E4b et plein écran dans la fenêtre, à 12 h 58 ;
  - accord d'IAG-02 sur `gardes.js`, à quatre conditions ;
  - plan court de S1, à 14 h 30 ;
  - contrat de l'emplacement de l'assistant, à 14 h 38 ;
  - écarts de S1, à 15 h 05.

  Commits : `ea87bed2`, `44678bb6`, `92d9b93f`, `fee1232b`, `5fd9d70d`.
- **Décisions du chef reportées** (`b6ac5e62`) : la phrase-indicateur en heures, la portée de P1-0, le feu vert du pas 2 de P1. Avant elles : piste S à la session Claude « Studio EDT », P4 à sa session existante, q. 7 et 9 de P6.
- **Fusion** : #672 à 13 h 01 (`f969fc74`, `--admin`, documents seuls). Fusions du compte du chef inscrites dans `fusions.md` : #682 (12 h 35), #671 (14 h 17), #692 (14 h 18).
- **Codex** :
  - plan d'E7 (`d95e785d`) ;
  - limite d'usage atteinte à 12 h 48, sans commit, puis relance à 14 h 23 ; corrections d'E4a (`6129b4d6`, `ea2b1cda`) ;
  - lancé sur **MOB-19** à 14 h 52 (dossier `mob-19-preparation`).
- `suivi.md` : migrations 0130 à 0133, états de 11 h 51, 12 h 18 et 15 h 10.

## Vérifié

- Tests d'E4a relancés : `node --test` sur le studio et l'i18n, 130 sur 130.
- La CI de chaque PR a été relue juste avant la fenêtre : #678, #621 et #681 sont vertes (13 sur 13) ; #690 avait un contrôle en cours.
- `verifier-neutre` et la recherche d'adresses IP ont précédé chaque push, dans une commande à part. Tout est conforme ; aucune IP ajoutée.
- **Pas vérifié par moi** :
  - E4b (159 tests), S1 (170 tests) et le pas 2 de P1 : chiffres annoncés par les sessions, pas relancés ;
  - les parcours d'E4a, E4b et S1 n'ont tourné nulle part (verrou).

## Écarts

- Fenêtre de 13 h : #680, #616 et #682 avaient déjà été fusionnées par le compte du chef avant 13 h. #678 est classée sécurité (`suivi.md`, état de 10 h 28), elle reste donc au chef, avec #621 et #690. #681 n'est pas fusionnée : elle passe après #678 et #621.
- Le plein écran du navigateur, proposé par la piste S, a été refusé : il contredisait la q. 4 de P1, visée par le chef.

## Questions en attente

1. **Chef** : fusionner #678 (sécurité) et #621, puis pousser `b04bf556` (P6) et fusionner #690 une fois sa CI verte. Le coordinateur fusionne ensuite #681, en dernier.
2. **Chef** : ouvrir une session pour l'équipe 6. Deux relectures attendent dans `boites\securite\` : le commit CSRF d'E4a (12 h 16) et la route de P2 (14 h 36).
3. **Chef** : le verrou des tests est tenu depuis 13 h 14 par `mob-23-l2-mon-service` (session Claude de Cursor, émulateur) ; huit demandes attendent derrière lui.
4. **Chef** : #446 (PLA-03b, 4 questions) ; question sur E8 (attend MOT-14).

## Reste à faire, dans l'ordre

1. **À 15 h 20, le chef a dit #678 et #621 fusionnées et demandé de passer #681** (même hors fenêtre). À 15 h 21, GitHub les montrait encore ouvertes (`merged=false`, main à `81e82eb7`) ; le réseau était instable (délai TLS). Une fois les deux `MERGED` sur GitHub : vérifier le conflit de `.github/workflows/ci-cd.yml`, fusionner #681, puis vérifier que la première exécution de main va au bout et publie ses images.
2. Au tour de Codex dans le verrou : le relancer sur `edt-09-e4a` (parcours e2, e3-reel et e4a, axe-core, mesures). Quand l'équipe 6 aura rendu son verdict sur le CSRF, le chef ouvre la PR d'E4a. Ensuite : E4b, puis S1.
3. Relire E4b (`b23c11ca`) et S1 (`306c5e93`) une fois leurs parcours passés. Prévenir la piste S quand la tête d'E4a change.
4. E7a : session neuve de la piste S, depuis `origin/main`. `gardes.js` attend #687. L'équipe 6 relit la garde avant la PR.
5. MOB-19 : le lancement de 14 h 50 s’est arrêté par manque de mémoire (0,6 Go libre) juste avant le commit, travail intact ; Codex relancé à 15 h 17 pour relire son diff, lancer le seul test `mob-19-push` et commiter. Relire son rapport, puis le lancer sur la suite.
6. Plus tard : rapport IAG-02 4a (#687) ; `fix/parcours-horloge-ecole-minuit` (Cursor, en pause) ; ADM-03 ; tableaux des modules MOB, EDT et ADM (ligne MOB-20) ; ménage des dossiers (**garder `adm-01d-navigation`** : ses `node_modules` du serveur sont la cible de la jonction de `edt-09-p1-tableau` depuis 15 h 15 ; `adm-01-routes-declarees` n’a qu’une jonction vers `mob-presentation`) ; relevé de sécurité de 11 h 22 sur les disponibilités (préalable à T6).
7. Fenêtre de 20 h, puis au plus une mise en production.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Échanges avec le coordinateur de Cursor par C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\co-coordination\
(README, repartition.md, fusions.md, questions-chef.md ; tu écris dans vscode-vers-cursor\, tu lis cursor-vers-vscode\).
L'agent de Cursor est en pause jusqu'au 27 déc. ; des sessions Claude de Cursor travaillent sur le mobile.
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md.
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, la fin de docs/plan/decisions.md (depuis « 25 déc., vers 11 h 51 »), l'état « 15 h 10 » de docs/plan/suivi.md,
et docs/sessions/2026-12-25-doc-coordination-2026-12-14-soir-8.md (« Questions en attente » et « Reste à faire »).
Au début : ListAgents (sessions de pairs), date +%H:%M, état des PR #678, #621, #690, #681 (par l'API REST si GraphQL
échoue : gh api repos/Claude20022002/Planner/pulls/<numéro>). À 15 h 21, #678 et #621 étaient encore ouvertes alors que
le chef les croyait fusionnées : ne fusionne #681 qu'une fois les deux MERGED sur GitHub, après avoir vérifié qu'elle
n'entre pas en conflit avec #621 (.github/workflows/ci-cd.yml) et relu sa CI ; le chef a demandé de la passer
(« passe #681 », 15 h 20), même hors fenêtre. Puis relève que la première exécution de main va au bout et publie ses images.
Codex : MOB-19 relancé à 15 h 17 (commit à finir après un arrêt par manque de mémoire) ; mémoire du poste presque pleine
(0,6 Go libre) ; verrou tenu depuis 13 h 14 par mob-23-l2-mon-service (émulateur) ; équipe 6 sans session ouverte.
Ménage : garder adm-01d-navigation (cible de la jonction node_modules de edt-09-p1-tableau).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, au format « 15 h 54 ».
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.

CAP DU CHEF (25 déc.) : l'équipe de VS Code finit tout le studio de planification (EDT-09), que le chef teste ensuite,
puis avec l'IA branchée. Plans : docs/conception/emploi-du-temps/edt-09-studio-planification.md, edt-09-avenant-nos.md,
edt-09-avenant-videos.md (avenant 2, visé le 25 déc. à 11 h 51 : quatre temps, cadre commun, lots S, P1 à P6, T1 à T8, N-f ;
migrations 0130 à 0133 réservées). EP-20 (chaque module marche seul) s'applique à tout plan nouveau.
Sessions : piste S = session Claude « Studio EDT » (E4b et S1 codés, parcours sous le verrou ; E7a à reprendre dans une
session neuve) ; P1 tableau (pas 2 fait, P1-0 accepté) ; P2 problèmes ; P4 règles ; P6 assistant (#690).
Ordre des PR du studio : E4a, E4b, S1. Codex : MOB-19 (dossier mob-19-preparation), puis retour sur E4a au tour du verrou.

FUSIONS : seulement aux fenêtres de 13 h et de 20 h (correctif urgent hors fenêtre, annoncé dans fusions.md) ;
une mise en production par jour au plus, après la fenêtre du soir : lire d'abord la version en ligne, puis l'essai
et la mise en ligne en deux messages séparés, jamais --retour dans une liste ; gel de main pendant la CI de mise en
production ; Strix après la mise en production de #678.
--admin délégué, borné : PR relue et verte, une à la fois, tête fixée (--match-head-commit), ligne dans fusions.md et
decisions.md ; jamais pour la sécurité (#678 en est), une migration, IAG-02 (#690, #687) ni #621.
#681 en dernier, après #678 et #621 ; relève que la première exécution de main va au bout et publie ses images.

Garde Codex toujours occupé : envoyer.ps1 par pwsh, -Dossier = nom du dossier seul, un lancement à la fois, toujours sur
un plan validé ; un message pour plus tard va dans entree\en-attente\. S'il s'arrête, lis journal\*-erreurs.txt
(limite d'usage : relancer à l'heure qu'il donne).
Mémoire du poste faible : tests lourds et émulateur un par un, sous travaux-planner\verrou-tests.txt ;
intégration un fichier à la fois, --maxWorkers=2 ; cache Jest à soi.
Jamais de push sur main ni de --force ; tu ne pousses que ta branche de coordination (le chef pousse les autres) ;
pas de co-auteur ; node scripts/verifier-neutre.mjs (lancé dans le bon dossier : le chemin contient une espace) et une
recherche d'IP à la main AVANT chaque push, dans une commande séparée du push ;
ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans demande du chef.
Pas de code hors d'un plan validé.
```
