# Session du 2026-12-24 · IAG-02 (étape 2, avenant) · `etude/iag-02-etape-2`

| | |
|---|---|
| Fait par | Claude Code (Claude Opus 5.5), équipe « études et IA » de VS Code, mission du coordinateur de VS Code (#557) |
| Chantier | IAG (avec EDT, bloc C) |
| Dossier de travail | `travaux-planner\iag-02-etape-2` (depuis `origin/main`, `5dc6e475`) |
| Dernier commit | celui de cette fiche ; plan `63dd234c`, visa `b901f52d`, plan parent `dfd635a3` |

## Objectif de la session

Écrire le plan de l'étape 2 d'IAG-02 : client d'IA simulé (aucun fournisseur réel), intentions branchées sur le lot du studio, rien d'écrit en base avant « Appliquer ». Plan à enjeu de données : au chef, aucun code avant son visa.

## Plan

[Avenant de l'étape 2](../conception/ia/iag-02-etape-2-propositions-lot.md), qui change l'ordre du § 9 du [plan parent d'IAG-02](../conception/ia/iag-02-assistant-planification.md) (visé le 21 déc.).

## Fait

- `63dd234c` : plan de l'étape 2 (avenant), **à viser par le chef**. Serveur seul, taille M, sans migration : `POST /api/assistant-planification/apercu` (texte exact et empreinte, aucun appel au fournisseur) et `/message` (envoi hors transaction sur le client simulé, intentions `deplacer_seance`, `changer_salle`, `changer_enseignant` devenues propositions au format des cartes du lot, verdict en mémoire par `evaluerPose`) ; séances désignées par repère `SEA-n` ; route éteinte par défaut (`ASSISTANT_PLANIFICATION_ACTIF=non`) ; « Appliquer » reste la route du lot d'E3a, inchangée.

- `a9fe54d0` : première version de cette fiche.
- `b901f52d` : **visa du chef** (24 déc., vers 15 h 07, « je valide tes propositions ») inscrit dans l'avenant : questions 0 à 12 comme proposé.
- `dfd635a3` : plan parent corrigé : ligne « Avenant du 24 déc. » dans l'en-tête, question 6 (carte de séance non signée), § 9 renuméroté (2 propositions par le lot, 3 cache, … 11 propositions avec réajustement et verrou).

## Écart avec la consigne et le plan parent

- La consigne de la mission décrivait l'étape 2 autrement que le plan visé : le § 9 du plan parent fait de l'étape 2 « cache et lecture d'un périmètre », ce que le coordinateur a confirmé le 23 déc. à 1 h 56.
- Le coordinateur a d'abord répondu A, le cache (24 déc., 14 h 32), en renvoyant B, la nouvelle étape, au chef.
- Le chef a tranché dans la session : « va pour la nouvelle étape 2, écris le plan » (24 déc., vers 14 h 33). Le plan est donc écrit en avenant, avec le nouvel ordre en question 0. L'ancien ordre glisse d'un cran, et le cache devient l'étape 3.
- Le § 9 du plan parent n'est pas touché : il se corrige après le visa, dans un commit à part.

## Vérifié

- `verifier-sensible` sur le fichier et sur l'index : aucun secret ni donnée réelle. `verifier-neutre` : aucun nom d'école. Aucune adresse IP ni courriel dans le plan (recherche à la main).
- Aucun test lancé : la session n'a écrit aucun code.
- Références de code relues sur `5dc6e475` : `lots.js:24`, `:48`, `:112`, `:191` ; `jeuComplet.js:52` ; `contexte.js:114` ; `portee.js:69` ; `client.js:115` ; `compilation.js:15` ; `appel.js:119` ; `demandeReportController.js:21`. `lotStudio.js:53` a été lu sur `feat/edt-09-e3b-ecrans` (#654, pas encore sur `main`).

## Questions

Questions du § 3 du plan : **toutes visées par le chef le 24 déc. vers 15 h 07, comme proposé**.

| N° | Question | Proposition | État |
|---|---|---|---|
| 0 | Ordre du plan parent | nouvelle étape 2 ; cache en 3, report et panneau minimal en 4, … ; propositions avec réajustement et verrou en 11 | visé |
| 1 | Désigner une séance | séances choisies dans le studio (5 au plus), repères `SEA-n`, rien d'autre de la séance ne part | visé |
| 2 | Semaine de « jeudi » | envoyer la semaine affichée (deux dates ISO), champ nouveau déclaré | visé |
| 3 | Nombre et ordre des propositions | 3 au plus ; même salle, puis écart d'heure ; `changer_enseignant` seulement avec un repère cité | visé |
| 4 | Signature des cartes de séance | aucune (le lot revalide tout) ; gardée pour disponibilités et effectifs | visé |
| 5 | Matin et après-midi | règle `APRES_MIDI` existante (12 h 30), importée | visé |
| 6 | Origine « assistant » dans l'historique | pas dans cette étape ; avenant d'EDT-09 plus tard | visé |
| 7 | Interrupteur sans QJE-16 | `ASSISTANT_PLANIFICATION_ACTIF=non` par défaut, 403 éteint, 503 sans fournisseur | visé |
| 8 | Essai DeepSeek | aucun dans cette étape ; à l'étape 4, données fictives, après relecture de l'équipe 6 | visé |
| 9 | Droit | `planning.ecrire` et portée par séance ; 404 hors portée | visé |
| 10 | Quota | nature `assistant`, `IA_ASSISTANT_PAR_JOUR=20`, `/apercu` gratuit | visé |
| 11 | Aperçu puis envoi | empreinte recalculée, 409 si elle diffère ; aucun état gardé | visé |
| 12 | Position qui dérange | écartée ; raisons comptées par code d'EDT-03 | visé |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : IAG-02 → étape 1 sur `main` (#590) ; **étape 2 (avenant) : plan visé le 24 déc.**, `etude/iag-02-etape-2`, non poussé, aucune PR ; code pas commencé.
- **Clé d'API** (chef, 24 déc., vers 15 h 10) : quand le studio sera prêt, le chef fournira la clé pour essayer la gestion avec un modèle. Elle va dans les variables du serveur du poste d'essai (`IA_CLE`, avec `IA_FOURNISSEUR`, `IA_URL`, `IA_MODELE`), jamais dans le dépôt, une fiche ou un message ; essai sur l'école de démonstration fictive seule (décision du 21 déc.), à l'étape 4 de l'ordre visé.

## Reste à faire, dans l'ordre

1. Code sur `feat/iag-02-i2-propositions-lot`, depuis `main`, en trois commits (§ 9 de l'avenant) ; relecture de l'équipe 6 avant la PR.
2. Ligne IAG-02 de `docs/plan/modules/IAG-ia.md`, avec la PR de code (§ 5 de l'avenant).
3. Essai avec un vrai modèle : à l'étape 4, avec la clé que le chef fournira.

## Commandes pour le chef de projet

Le coordinateur de VS Code pousse lui-même les branches de son équipe (sa consigne du 24 déc.). Sinon :

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-etape-2" push -u origin etude/iag-02-etape-2
gh pr create --base main --head etude/iag-02-etape-2 --title "IAG-02 étape 2 (avenant) : propositions de séance par le lot, plan visé" --fill
```

## Prompt de reprise

```text
Tu reprends IAG-02, étape 2 (avenant : propositions de séance par le lot du studio, sur le client simulé),
chantier IAG (bloc C), sur la branche etude/iag-02-etape-2, dans le dossier
C:\Users\clusa\Desktop\Github Project\travaux-planner\iag-02-etape-2.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, le plan parent
docs/conception/ia/iag-02-assistant-planification.md (§ 4, § 9), l'avenant
docs/conception/ia/iag-02-etape-2-propositions-lot.md et cette fiche
(docs/sessions/2026-12-24-etude-iag-02-etape-2.md) ; les décisions récentes sont sur la branche du
coordinateur (git show origin/doc/coordination-2026-12-14-soir:docs/plan/decisions.md).
Fait : l'avenant (63dd234c), visé par le chef le 24 déc. vers 15 h 07 (b901f52d, questions 0 à 12
comme proposé) ; plan parent corrigé (dfd635a3 : § 9 renuméroté, le cache devient l'étape 3).
Reste : coder l'étape 2 sur une branche neuve feat/iag-02-i2-propositions-lot depuis origin/main
(serveur seul, trois commits du § 9 de l'avenant), relecture de l'équipe 6 avant la PR.
Questions en attente : aucune. Clé d'API : le chef la fournira quand le studio sera prêt ; elle va
dans les variables du poste d'essai, jamais dans le dépôt ; essai sur données fictives, à l'étape 4.
Règles : rien hors du plan visé ; aucun fournisseur réel (client simulé seul) ; aucun fichier du
studio modifié ; un commit par fichier, git add <fichier>, aucun co-auteur, aucune donnée réelle ;
suivi.md non modifié ; jamais de git push (le coordinateur pousse) ; questions au coordinateur
de VS Code par SendMessage.
```
