# Session du 2026-12-11 (0 h 45 à 10 h 30) · coordination · `doc/coordination-2026-12-11-matin`

| | |
|---|---|
| Fait par | session de coordination désignée par le chef (Opus 5.5), suite de `doc/coordination-2026-12-11` (#481) |
| Chantier | tous : bloc D (mobile) puis bloc B (ADM-01), mandat élargi du chef du 10 déc. |
| Dossier de travail | `..\travaux-planner\coordination-2026-12-11-matin` |
| Dernier commit | voir `git log -1` (cette fiche) |

Le poste du chef a redémarré vers 8 h 50 pour une mise à jour : l'émulateur, Metro, le serveur de démo (port 5000) et les conteneurs ne tournent plus.

## Fait

- **Fusions**, chacune en un seul commit, CI verte, tête vérifiée :
  - **#481** (coordination de la nuit, `8a781382`) ;
  - **#478** (VSC-03a lot 1, serveur des justificatifs, migration 0115 visée, `79e1be90`).
- **Décision du chef** (outil de questions) : PRD par rôle, app flow, design brief, feuille de route, plan de conformité. Référentiel : loi 09-08, RGPD, OWASP ASVS niveau 2 ; ISO 27001 plus tard. Session Claude neuve. Fiche `missions/qua-16-17-prd-conformite.md` (sur `main` avec #481).
- **Relectures** :
  - M4 de la version C (`24c487f6`) : prêt, écart « Ouvrir » sans fichier accepté (DOC-03 ne partage pas l'archive) ;
  - correctif de #480 par Codex (`5b288b89`) : juste ;
  - section M5 de Cursor (`ea7d3a0c`) : visée avec sept ajouts (`decisions.md`, 11 déc., 10 h 15) ;
  - plan de BIB-07 (Codex, `eae68772`, non poussé) : solide, au chef, avec la proposition de le couper en 07a (chemin natif, école neuve) et 07b (reprise avec BIB-08) ;
  - #482 (QUA-16) : périmètre respecté, documentation seule. Le contenu n'est pas encore relu.
- **Diagnostic de #480** : la lecture de l'interrupteur par école était juste ; le test ne passait que par le cache `identite()`, unique pour le processus.
- **Décisions du coordinateur** (`decisions.md`, 11 déc.) :
  - `text/plain` répond 415, comme S6 ;
  - entrée de menu du lot 3 : « Planification », après « Signalements de présence », avec `justificatifs.traiter` ;
  - lot 2 de VSC-03a confirmé à Cursor (M5) ;
  - `requiredDroit` : avis favorable, visa du chef.
- **Commentaire sur #483** (réponses du coordinateur aux questions de la session de l'ami du chef).
- **Boîtes** : à Codex, le diagnostic de #480 et le rappel de sa priorité ; à Cursor, la relance de Metro, la consigne M5 puis son visa.
- Commits de cette branche : `69c29949` (état de 3 h 30) ; celui de cette fiche.

## Vérifié

- CI de chaque PR fusionnée, lue objet par objet (`gh pr checks --json name,bucket`), juste avant la fusion, avec `--match-head-commit`.
- Le moniteur de CI a annoncé une fois « verte » pour #480 alors que « Test Backend » était rouge : un appel à `gh` avait expiré et le filtre a pris l'absence de réponse pour une CI verte. Le moniteur a été réécrit : un seul appel par PR, et rien n'est annoncé quand l'appel échoue. Aucune fusion n'en a dépendu.
- Suites d'intégration locales **non probantes** cette nuit : 115 Mo de mémoire libre sur le poste, échecs par délai dépassé seulement, chez l'ami du chef comme chez Codex. La CI fait foi.

## Écarts et incidents

- **Poussée refusée** au coordinateur par le contrôle des permissions (branche de Codex `feat/bib-liens-ecole`) : le chef l'a poussée. Pour que le coordinateur pousse lui-même les branches des agents sans réseau, il faut une règle de permission.
- **Codex** a écrit le plan de BIB-07 avant le correctif de #480, qui était prioritaire ; il a corrigé #480 après le rappel.
- **Metro** : le paquet en échec sur pdf.js venait d'un Metro lancé avant la fusion de `main`. Un Metro neuf n'a pas pu démarrer : le surveillant a expiré au bout de 240 s sur le poste surchargé (Watchman absent). À refaire après le redémarrage.
- **#483** : la session de l'ami du chef (Sonnet 5.5, pas le modèle demandé) a aussi planifié le lot 2, déjà confié à Cursor. Résolu : Cursor garde le lot 2, et le plan de #483 sert de référence.

## Questions au chef

1. **BIB-07** : viser le plan tel quel, ou le couper en 07a et 07b (proposition du coordinateur : couper) ? Ses sept questions : proposition, suivre celles de Codex.
2. **Lot 3 de VSC-03a** (#483) : dépôt au guichet par la file, ou accepté d'office ; `requiredDroit` sur `PrivateRoute` (avis favorable du coordinateur) ; les autres questions du plan.
3. **Modern Web Guidance** (plugin de l'équipe Chrome) : l'essayer sur le lot 3 de VSC-03a (proposition : oui, les règles d'interface priment) ?
4. **Poussée par le coordinateur** des branches des agents sans réseau : ajouter une règle de permission, ou le chef pousse à chaque fois ?
5. **D-03, plus tard** : `identite()` n'est pas rangé par école (sans effet tant qu'une installation sert une école).

## État laissé

| PR ou branche | Agent | État | Suite |
|---|---|---|---|
| #480 S3 (0114) | Codex | poussée `50c603f5`, CI en cours à 10 h 30 | fusion en un seul commit à CI verte (plan et 0114 visés) ; puis Cursor branche les liens de l'école |
| #457 version C | Cursor | M4 prêt ; M5 visé | M5 à coder ; puis les liens de l'école ; fusion en un seul commit à la fin |
| #483 plans des lots 2 et 3 | ami du chef | au chef | visa du lot 3, puis code du lot 3 (`feat/vsc-03a-site`) |
| #482 QUA-16 | session QUA | CI en cours | relecture du contenu (PRD, app flow), questions au chef, fusion |
| `doc/qua-17-conformite` | session QUA | plan validé (`360b89e6`, `63c592bd`) | documents à écrire |
| `feat/bib-07-cours-interne` | Codex | plan local, non poussé | visa du chef (question 1) |
| #437 et pile ADM-01 | Alexis | bloquante (sécurité) | **date limite le 12 déc. à midi** ; ensuite Codex reprend ses branches, sans réécriture |

## Reste à faire, dans l'ordre

1. **#480** : fusionner à CI verte ; dire à Cursor de brancher les liens de l'école (`GET /api/bibliotheque/liens`).
2. **Cursor** : relire le code de M5 contre la section 13 et les sept ajouts ; Metro et captures sur l'émulateur.
3. **#482** : relire le PRD et l'app flow (sources, aucune invention), porter les questions au chef, fusionner.
4. **Chef** : questions 1 à 4 ci-dessus ; visa du lot 3 (#483).
5. **12 déc. à midi** : si Alexis n'a rien poussé, déposer chez Codex la reprise de ses branches (correctifs de #437, puis MOB-02 lot 2 et MOB-08 natif), sans réécriture.
6. Après le visa : lot 3 de VSC-03a (ami du chef), BIB-07 (Codex).
7. Whissy : essai de MOB-09 sur un vrai téléphone.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-11-matin" push -u origin doc/coordination-2026-12-11-matin
```

## Prompt de reprise

```text
Tu es le coordinateur de Planner (mandat élargi du chef du 10 déc. : tout le projet ; ordre D mobile, puis B ADM-01 ; C en pause ;
A plus tard ; tu fusionnes une PR relue « prête » à CI verte, en un seul commit au message propre ; migration, droits ou produit sans visa : au chef).
Skills : coordination, relecture-branche, securite-droits, fin-de-session.
Lis AGENTS.md, puis docs/plan/suivi.md (« 11 déc., 10 h 15 ») et la fin de docs/plan/decisions.md (11 déc.), sur la branche
doc/coordination-2026-12-11-matin si elle n'est pas encore fusionnée, et la fiche docs/sessions/2026-12-11-doc-coordination-2026-12-11-matin.md
(« État laissé », « Questions au chef », « Reste à faire »).
Relève les boîtes (..\travaux-planner\boites\codex et \cursor : sortie, et entree non rangée) et gh pr list
(gh : C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe).
Où on en est : #480 (S3, Codex) poussée, à fusionner à CI verte, puis Cursor branche les liens de l'école ; #457 (version C, Cursor) :
M4 prêt, M5 visé avec sept ajouts, à relire quand il est codé ; #483 (plans des lots 2 et 3 de VSC-03a) : lot 2 à Cursor, lot 3 au visa du chef ;
#482 (QUA-16) : contenu à relire ; QUA-17 : plan validé, documents en cours ; BIB-07 : plan de Codex au chef (07a/07b proposé) ;
Alexis : date limite le 12 déc. à midi, puis Codex reprend ses branches sans réécriture.
Le poste a redémarré : l'émulateur, Metro et le serveur de démo sont arrêtés ; peu de mémoire libre quand tout tourne, les suites locales
ne sont pas probantes, la CI fait foi.
Surveiller la CI : un seul appel « gh pr checks <n> --json name,bucket --jq '.[] | .bucket+"|"+.name' » par PR, rien conclure si l'appel échoue ;
un moniteur dure 30 min au plus.
Règles : pas de code hors d'un plan validé ; jamais de --force ; aucune mention de Claude ou d'IA dans les commits et les PR ;
vérifier les jonctions node_modules avant de retirer un dossier ; si une poussée t'est refusée, donne la commande au chef.
```
