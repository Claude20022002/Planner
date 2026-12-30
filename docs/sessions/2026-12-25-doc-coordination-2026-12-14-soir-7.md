# Session du 25 décembre 2026 (1 h 20 à 10 h 36) · coordination de VS Code · `doc/coordination-2026-12-14-soir`

| | |
|---|---|
| Rôle | coordinateur de VS Code (skills `coordination`, `relecture-branche`, `fin-de-session`) |
| Modèle | Claude Opus 5.5 |
| Branche | `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir` |
| Suite | une session coordinatrice neuve, à la demande du chef (session trop longue) |

La session s'est interrompue de 1 h 32 à 9 h 17. Codex a fini son code à 6 h 48 et a attendu jusqu'à la reprise.

## Fait

**Commits d'état** (sur la branche de coordination, poussés) :
- `8949b1cf` (1 h 32) ;
- `6e8da294` (9 h 26) ;
- `cba7495b` (10 h 28) ;
- le commit de cette fiche (10 h 36) : EP-20, modèle de conception, décisions et état.

**Visas et relectures** :

| Quoi | Résultat |
|---|---|
| Plan court de la CI de main (Codex, `dc48f1a6`) | visé à 1 h 24 ; code de Codex (`ab752a29`) ; **#681** ouverte à 9 h 20 ; sur la PR, la première exécution est annulée par le second push |
| IAG-02 étape 4 (#675) | q. 2 à 10 et 13 à 17 visées (`447ceecd`) ; § 9 du plan parent poussé (`44b7e780`) ; 4a en code dans la session « Cache IAG-02 étape 3 » |
| PLA-03b (#446) | plan mis à jour par Codex (`1004cbb6`, `15eeecc0`), poussé ; **au visa du chef** (4 questions) |
| `horlogeEcole.spec.cjs` | plan court de l'agent de Cursor (`de7d9c17`) visé à 10 h 09 ; code en cours (agent de Cursor) |
| #682 (`routes.declarees`, équipe 6) | relue : **prête** (verdict dans `boites\securite\`) ; Test Backend vert à 10 h 27 ; fiche de clôture `239032b8` poussée à 10 h 31, la CI repart |
| #676 (ADM-03) et #677 (MOB-19) | **visées par le chef** vers 10 h 08, inscrites (`5baa9dbd`, `a70380d5`) et poussées |
| E4a du studio | confiée à Codex à 10 h 02 (`feat/edt-09-e4a-clavier`) ; ses trois questions de 10 h 09 ont leur réponse (10 h 34) |
| EP-20 | « chaque module marche seul » ajoutée à `docs/plan/README.md` et au modèle de conception (décision du chef de 10 h 30) |

**Dossiers de travail créés** :
- `pla-03b-plan` ;
- `parcours-horloge-minuit` ;
- `edt-09-e4a` ;
- `mob-19-preparation` (vide : MOB-19 est retiré de la file de Codex).

## Vérifié

- Avant chaque push : `verifier-neutre` et la recherche d'adresses IP.
- **Écart** : pour #446, le push est parti dans la même commande que la recherche d'adresses IP, avant que son résultat soit lu. Vérification faite ensuite, rien de nouveau n'est exposé : la seule adresse absente de main était dans l'ancienne tête `13d067bf`, publique depuis le 7 déc., et la fusion de main l'a retirée. Désormais, la recherche et le push se font en deux commandes.
- Tests de #682 **non relancés** : le poste n'avait que 0,8 Go libre. La CI de la PR fait foi.
- `publier-images` sauté sur la seconde exécution de #681 : **pas encore lu**, car `gh run view` ne répondait pas.

## Écarts

- Fusions hors fenêtre sur main :
  - #674 à 1 h 13 ;
  - #679 à 9 h 26, à la demande du chef ;
  - #655, avant 9 h 59.
- La mémoire du poste est le goulot : environ 0,8 Go libre vers 10 h. Une suite Jest du serveur, lancée à 9 h 25 avec douze workers, n'appartient à aucune session connue de VS Code.

## Questions en attente

1. **Chef** : E8 du studio (noyau) attend MOT-14, en pause. Le studio « fini » s'arrête-t-il à E6 ? Proposition : oui, E8 après la reprise de MOT-14.
2. **Chef** : la migration du verrou d'E5 demande un numéro. Proposition : 0130, si ADM-03 n'en prend pas avant (à réserver dans `suivi.md`).
3. **Chef** : les 4 questions du plan PLA-03b (#446).
4. **Chef** : le courriel des responsables lisible par tout compte connecté (point non bloquant de #682).
5. **Cursor** : qui code ADM-03 (proposé à la frontière de l'administration, message de 10 h 26).

## Reste à faire, dans l'ordre

1. **Fenêtre de 13 h** : relire la CI de chaque PR juste avant, puis donner au chef les commandes une PR à la fois, dans l'ordre :
   - #616 ;
   - #678 ;
   - #672 ;
   - #682 (sécurité : le chef fusionne lui-même) ;
   - #680 ;
   - #621 ;
   - #681 en dernier.

   Pendant ces fusions, relever que la première exécution de main va au bout et publie ses quatre images (preuve de #681). #671 vise 20 h.
2. **Codex** : relire le rapport d'E4a, puis le pousser. La condition (a) du plan est obligatoire : tout commit qui touche `api.js` passe à l'équipe 6 avant la PR. Ensuite, E4b (même plan, § 4), puis E7, E5 (migration : numéro à réserver, visa du chef) et E6. Un lancement à la fois, toujours sur un plan validé.
3. **IAG-02 4a** : relire le rapport de la session « Cache IAG-02 étape 3 » (`feat/iag-02-i4a-report`) et le pousser. 4b suit la fusion d'E4a ; 4c, le banc, est lancé par le chef.
4. **Agent de Cursor** : relire `fix/parcours-horloge-ecole-minuit` et le pousser.
5. **Portails par rôle** : se coordonner avec la session que le chef ouvre (UIX-14). Les fichiers du studio restent à l'équipe du studio.
6. **Coordination de Cursor neuve** : le partage des fichiers du mobile (`mobile/src/semaine/`, `mobile/src/enseignant/`) avant toute mission sur l'application entière.
7. Remettre à jour les tableaux des modules MOB, EDT et ADM, en retard sur main (MOB-20 absente de `MOB-application.md`).
8. Retirer les dossiers de travail des PR fusionnées, après avoir vérifié les jonctions.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Deux coordinateurs : toi (VS Code, avec Codex) et celui de Cursor (session neuve, elle aussi) ; échanges par
C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\co-coordination\ (README, repartition.md, fusions.md,
questions-chef.md ; tu écris dans vscode-vers-cursor\, tu lis cursor-vers-vscode\).
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md.
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/plan-d-action-2026-12-25.md, la fin de docs/plan/decisions.md (depuis « 25 déc., vers 10 h 08 »),
l'état « 10 h 36 » de docs/plan/suivi.md, et docs/sessions/2026-12-25-doc-coordination-2026-12-14-soir-7.md
(« Questions en attente » et « Reste à faire »).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, au format « 15 h 54 ».
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.

CAP DU CHEF (25 déc., vers 10 h 30) : ton équipe FINIT DE CODER TOUT LE STUDIO DE PLANIFICATION (EDT-09 : E4a, E4b, E7, E5, E6 ;
E8 attend MOT-14, question au chef). Ensuite le chef le teste et propose des ajustements, puis le teste avec l'IA branchée (IAG-02).
Le bloc C reste ouvert jusqu'à la fin du studio. Plans : docs/conception/emploi-du-temps/edt-09-studio-planification.md (§ 9,
ordre 1, 2, 9, 3, 4, 7, 5, 6, 8), edt-09-e4-plan-travail.md (validé), edt-09-avenant-nos.md. E7, E5 et E6 n'ont pas encore de
plan de travail : en faire écrire un par étape (validé par toi si M sans migration ; E5 a une migration, donc visa du chef
et numéro à réserver, 0130 proposé). Une session travaille sur les PORTAILS PAR RÔLE (UIX-14) : coordonne-toi avec elle.
L'équipe de Cursor finit toute l'application mobile : sa coordination proposera le partage de mobile/src/semaine et
mobile/src/enseignant. EP-20 (chaque module marche seul) s'applique à tout plan nouveau.
Les essais simples du mobile se font sur l'émulateur.

EN COURS à 10 h 36 :
- Codex : E4a (feat/edt-09-e4a-clavier, dossier edt-09-e4a, lancé à 10 h 02 ; réponses à ses questions déposées à 10 h 34) ;
  ensuite E4b ; MOB-19 est retiré de sa file.
- Session « Cache IAG-02 étape 3 » : IAG-02 4a (feat/iag-02-i4a-report) ; rapport dans coordinateur\entree.
- Agent de Cursor : fix/parcours-horloge-ecole-minuit (plan visé) ; tu relis et tu pousses.

FENÊTRE DE 13 h, une PR à la fois, CI relue juste avant :
#616, #678, #672, #682 (sécurité : le chef fusionne lui-même), #680, #621, puis #681 en dernier.
Relève alors que la première exécution de main va au bout et publie ses images (preuve de #681).
#671 est rouge et vise 20 h.
Au visa du chef : #446 (PLA-03b, 4 questions).

Règles du chef du 25 déc. :
- fusions sur main seulement aux fenêtres de 13 h et de 20 h (correctif urgent hors fenêtre, annoncé dans fusions.md) ;
- une mise en production par jour au plus, après la fenêtre du soir : lire d'abord la version en ligne, puis l'essai
  et la mise en ligne en deux messages séparés, jamais --retour dans une liste ;
- gel de main pendant la CI de mise en production ;
- Strix après la mise en production de #678.

Garde Codex toujours occupé : envoyer.ps1 par pwsh, -Dossier = nom du dossier seul, un lancement à la fois, toujours sur
un plan validé ; un message pour plus tard va dans entree\en-attente\.
Mémoire du poste faible (0,8 Go vers 10 h) : tests lourds et émulateur un par un, sous travaux-planner\verrou-tests.txt ;
intégration un fichier à la fois, --maxWorkers=2 ; cache Jest à soi.
--admin délégué, borné : PR relue et verte, une à la fois, ligne dans fusions.md et decisions.md ;
jamais pour la sécurité, une migration, IAG-02 ni #621.
Jamais de push sur main ni de --force ; pas de co-auteur ; node scripts/verifier-neutre.mjs (lancé dans le bon dossier :
le chemin contient une espace) et une recherche d'IP à la main AVANT chaque push, dans une commande séparée du push ;
ne pousse jamais sauvegarde/qua-19-serveur-avant-neutralisation.
QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans demande du chef.
Pas de code hors d'un plan validé.
```
