# Fiche de session : coordination de la nuit du 24 au 25 décembre (VS Code, avec Codex)

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Agent | Claude (Opus 5.5), coordinateur de VS Code |
| Début et fin | 24 déc., 22 h 52 ; 25 déc., 1 h 20 |
| Session précédente | [2026-12-24-doc-coordination-2026-12-14-soir-5.md](2026-12-24-doc-coordination-2026-12-14-soir-5.md) |

## Fait

**Mise en production de `f7d7580`** (25 déc., 1 h 09), en deux étapes séparées :
- version en ligne lue avant chaque liste : `61fde397` à 23 h 03 et à 1 h 08 ;
- essai (1 h 08) : les quatre images portent le bon commit, rien n'est changé ;
- mise en ligne : sauvegarde `hestim-20261225-010908`, contrôles 404, 400 et 200, `/health` à `f7d75801` ;
- en ligne : #658, #657, #666, #663, #664, #665, #670, #667, #642, #615, #668 et #673 ;
- migrations 0125, 0126, 0128 et 0129 ; l'assistant reste éteint ;
- aucun `--retour` dans les listes.

**Fusions du chef** de 22 h 39 à 23 h 55 : #663, #664, #670, #665, #667, #642, #615, #668 et #673. Chacune a annulé la CI de la précédente. J'ai demandé un gel de main à 23 h 17, levé à 0 h 40 quand les images ont été publiées.

**Plan d'action du 25 déc.** ([plan-d-action-2026-12-25.md](../plan/plan-d-action-2026-12-25.md)), mis en place après les décisions du chef :
- P1 : deux fenêtres de fusion, à 13 h et à 20 h ;
- P2 : une mise en production par jour au plus ;
- P3 : le bloc C borné à E4 et à l'étape 4 d'IAG-02 ;
- P4 : Strix après la limite des corps JSON.

**Relectures**
- #673 (IAG-02 étape 3, cache) : prête. Fusionnée ensuite par le chef.
- #678 (limite des corps JSON, équipe 6) : prête ; poussée et ouverte.

**Codex : trois missions**
- ADM-03, plan de l'import : #676, 31 questions, au visa du chef.
- MOB-19, plan de Google Play : #677, 18 questions, au visa du chef.
- `chore/exp-ci-main-sans-annulation`, plan court : rapport de 0 h 44, pas encore relu (`dc48f1a6`, `7e88b37a`, local).

**Missions et réponses**
- `routes.declarees` confié à l'équipe 6, puis à une session neuve ouverte par le chef.
- Relecture de #671 confiée explicitement à l'équipe 6 : conforme (23 h 53), avec la recommandation R1.
- État du projet en pourcentage : 22,6 % des fonctions faites, et 26,4 % hors fonctions reportées.
- Ce qui reste pour MOB, EDT et ADM ; séparation des portails par rôle.

**Commits de la session** : `3fa3b952`, `48109211`, `c186e60e`, `d5e8be1b`, `3885fda3`, puis celui de cette fiche.

## Vérifié

- Avant chaque poussée de cette branche : `verifier-neutre` et recherche d'adresses IP, toutes deux sans rien trouver. Aucun co-auteur.
- #676, #677 et #678 : `verifier-neutre`, recherche d'adresses IP, aucun co-auteur. Leurs tests sont crus sur la fiche de l'agent.
- CI de main sur `f7d75801` : entièrement verte, publication des quatre images comprise (run 51689885351).
- Je n'ai lancé aucun test lourd. Aucune commande sur le serveur : c'est le chef qui les a lancées.

## Écarts

- **#678** : j'ai poussé avant d'avoir lancé `verifier-neutre`, parce que le chemin du dossier, qui contient une espace, a fait échouer la commande. Je l'ai lancée juste après, sur la même tête, et elle était propre.
- **Heures** : « 23 h 18 » écrit puis corrigé en 23 h 17 ; « 1 h 12 » corrigé en 1 h 10, avant la poussée.
- **#670** : son auteur était noté « Cursor » dans `fusions.md`, sans preuve. Corrigé en « compte du chef (auteur à confirmer) ».

## Questions en attente (chef)

- Visa de #676 (ADM-03, 31 questions) et de #677 (MOB-19, 18 questions).
- #675, l'avenant de l'étape 4 d'IAG-02 : le coordinateur traite les q. 2 à 10 et 13 à 17, en commençant par la q. 8.
- E14 d'UIX-14a (#632, menu de l'application).
- Les questions 5 à 13 de `questions-chef.md` restent ouvertes, ainsi que la fermeture du chantier C à la fin d'E4.

## Reste à faire, dans l'ordre

1. **Relire le plan court de la CI de Codex** (rapport `codex\sortie\2026-12-25-0044-…`). C'est une fonction S : le coordinateur vise, puis Codex code. Ensuite, PLA-03b (mise à jour du plan) pour Codex.
2. **Fenêtre de 13 h** : pousser la marche de #616 (`c147e302`, dossier `mob-22-ecrans`), puis l'ordre proposé : #616, #671 (après R1), #678 (CI verte), #672, #621. La sécurité passe par le chef seul.
3. **Boîtes à traiter** :
   - `coordinateur\entree` : `routes.declarees`, E1 faite (`ee4035fa`, local) avec le visa du chef vers 1 h ; QUA-18 1.4 (`dfb68904`, à relire et pousser, #655) ; IAG-02 étape 4 (#675) ;
   - `cursor-vers-vscode` :
     - instabilité de `horlogeEcole.spec.cjs` autour de minuit UTC, à confier au propriétaire du parcours ;
     - mémoire du poste à 1,1 Go : la base 3313 (`planner_jetable_7a`) est notée à moi, à libérer si plus personne ne s'en sert, avec l'accord du chef ;
     - réponse au plan d'action (équipe 2 de Cursor pour MOB-01, MOB-03 et MOB-20, plans ou branches de départ à lui donner).
4. **Équipe 6** : CI de #678 ; puis, une fois #678 en production, Strix (P4).
5. Remettre à jour les tableaux des modules MOB, EDT et ADM (en retard sur main).
6. Retirer les dossiers de travail des PR fusionnées, jonctions vérifiées d'abord : `iag-02-i3-cache`, `iag-02-etape-3-cache`, `iag-02-i2-propositions-lot`, `iag-02-etape-2`, `iag-modeles-ouverts`, `edt-09-e3b-suite`, et ceux de #658, #657, #663, #664, #665, #667 et #642.

## Prompt de reprise

```text
Tu es le coordinateur de VS Code de Planner (skills coordination, relecture-branche ; fin-de-session à la clôture).
Deux coordinateurs : toi (VS Code, avec Codex) et celui de Cursor ; échanges par
C:\Users\clusa\Desktop\Github Project\travaux-planner\boites\co-coordination\ (README, repartition.md, fusions.md,
questions-chef.md ; tu écris dans vscode-vers-cursor\, tu lis cursor-vers-vscode\).
Tu tiens seul docs/plan/suivi.md et docs/plan/decisions.md.
Branche doc/coordination-2026-12-14-soir (PR #557), dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/plan-d-action-2026-12-25.md, la fin de docs/plan/decisions.md (depuis « 22 h 39 et 22 h 40 »),
l'état « 1 h 10 » de docs/plan/suivi.md et docs/sessions/2026-12-24-doc-coordination-2026-12-14-soir-6.md (« Reste à faire »).
Écris au chef en français ; lis l'heure (date +%H:%M) avant chaque heure écrite, au format « 15 h 54 ».
Relève les boîtes à chaque tour : co-coordination\cursor-vers-vscode, codex\sortie, coordinateur\entree, claude-2\sortie, securite.
État au 25 déc., 1 h 20 : production et main à f7d75801 (mise en ligne à 1 h 09). Règles du chef du 25 déc. :
fusions sur main seulement aux fenêtres de 13 h et de 20 h (correctif urgent hors fenêtre, annoncé dans fusions.md) ;
une mise en production par jour au plus, après la fenêtre du soir : lire d'abord la version en ligne, puis l'essai et
la mise en ligne en deux messages séparés, jamais --retour dans une liste ; gel de main pendant la CI de mise en production.
Bloc C limité à E4 et à l'étape 4 d'IAG-02. Strix après la mise en production de #678.
Premier travail : relire le plan court de Codex chore/exp-ci-main-sans-annulation (dc48f1a6, rapport de 0 h 44) et le viser
(fonction S) ; puis donner à Codex la suite : son code, puis la mise à jour du plan de PLA-03b. Garder Codex toujours occupé
(envoyer.ps1 par pwsh, un lancement à la fois, toujours sur un plan validé).
Fenêtre de 13 h : pousser la marche de #616 (c147e302, dossier mob-22-ecrans), puis proposer au chef #616, #671 (après R1),
#678 (CI verte), #672 et #621.
Au visa du chef : #676 (ADM-03), #677 (MOB-19), #675 (IAG-02 étape 4 ; q. 2 à 10 et 13 à 17 pour toi, en commençant par la q. 8).
routes.declarees : E1 faite dans la session de l'équipe 6 (ee4035fa, local) ; relire à son rendu.
QUA-18 1.4 : relire et pousser dfb68904 (#655).
--admin délégué, borné : PR relue et verte, une à la fois, ligne dans fusions.md et decisions.md ; jamais pour la
sécurité, une migration, IAG-02 ni #621.
Tests lourds sous travaux-planner\verrou-tests.txt ; intégration un fichier à la fois, DB_PORT=3313 ; cache Jest à soi.
Jamais de push sur main ni de --force ; pas de co-auteur ; node scripts/verifier-neutre.mjs (lancé dans le bon dossier :
le chemin contient une espace) et une recherche d'IP à la main AVANT chaque push ; ne pousse jamais
sauvegarde/qua-19-serveur-avant-neutralisation. QUA-19 : aucun détail d'une faille ouverte hors de boites\securite\.
Serveur et second PC : seulement ce que le chef autorise. Rien en ligne (artefacts claude.ai) sans demande du chef.
Pas de code hors d'un plan validé.
```
