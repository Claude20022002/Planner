# Mission · IAG-02 et EDT-09 · la planification assistée (compléter les deux conceptions)

| | |
|---|---|
| État | **ouverte** le 2026-12-12 |
| Agent | **RLufwa** (compte `rluf01`) et sa session Claude Code |
| Modèle recommandé | le plus capable, effort élevé : données envoyées à un fournisseur d'IA, droits, et une règle du plan qui s'inverse (réajustement automatique) |
| Attribuée le | 2026-12-12, par le coordinateur ; demande du chef du 12 déc. : après l'application mobile, la planification et l'intégration de l'IA |
| Module et chantier | [IAG](../modules/IAG-ia.md) et [EDT](../modules/EDT-emploi-du-temps.md) · bloc C (la planification et son studio) ; **conception seule**, le mobile reste la priorité de l'équipe |
| Fonction | IAG-02 (assistant de planification en langage naturel, L) et EDT-09 (studio de planification) : RLufwa en a écrit les premières conceptions (#381, #382) |
| Branches | lot 1 : `etude/iag-02-reajustement-cache` · lot 2 : `etude/edt-09-studio-inspire`. Les deux partent de `origin/etude/edt-09-corrections-relecture-7-dec` (tête de **#467**, `6d44cd86`), qui corrige déjà ces documents |
| Plans de conception | [iag-02-assistant-planification.md](../../conception/ia/iag-02-assistant-planification.md), [edt-09-studio-planification.md](../../conception/emploi-du-temps/edt-09-studio-planification.md), [studio-planification.md](../../conception/emploi-du-temps/studio-planification.md) · **non visés** ; visa : **le chef seul** |

Cette mission remplace, pour l'agent, la mission [iag-02-reajustement-cache](iag-02-reajustement-cache.md) de Codex, qui n'a jamais été lancée. Son contenu (« Ce qu'il faut faire », « Ce qui est déjà décidé ») reste la consigne du lot 1.

## Lot 1 : IAG-02, à faire en premier

Les quatre points de [iag-02-reajustement-cache.md](iag-02-reajustement-cache.md), sans changement :

1. le **réajustement automatique** : l'assistant réajuste dans le lot non publié du studio, signale chaque modification, et le planificateur l'ajuste, la confirme ou l'annule, d'un coup ou une par une ; dire aussi ce qu'il ne touche jamais seul ;
2. le **cache des emplois du temps** : ce qui est gardé, où, combien de temps, ce qui l'invalide ; ce qui part chez le fournisseur, champ par champ ; la phrase proposée pour le contrat d'utilisation ;
3. les **consignes du studio** : séance saisie au curseur et déplacée, dialogue en langage naturel, ajustements proposés, demande au planificateur quand une contrainte ne tient pas, clavier et raccourcis, fournisseur d'IA à proposer au chef ;
4. la **cohérence** du reste du plan (composants, tests, étapes, risques, questions).

Ajouter, dans le plan, un cinquième point : **plusieurs emplois du temps à la fois** (demande du chef du 12 déc. : « la gestion efficace des différents emplois du temps »). Le sens exact n'est pas tranché : c'est la question 1 ci-dessous, à poser avant d'écrire ce point.

## Lot 2 : EDT-09, l'écran du studio

La maquette tirée de la vision **ne convient pas** au chef (9 déc.). Reprendre l'écran, dans les documents d'EDT-09 :

- l'analyse à lire est celle de **#447** (`docs/etude-marche/20-analyse-ux-nos.md`, branche `etude/analyse-ux-nos`, pas encore sur `main`) ; les captures et vidéos du chef ne sont pas dans le dépôt : lui demander ce qui manque ;
- **inspiration seulement** : ni phrase, ni image, ni mise en page reconnaissable d'un autre produit dans le dépôt, qui est public ;
- livrer les zones de l'écran, le déplacement d'une séance pas à pas (prise, survol d'un créneau, conflit, dépose, réajustement signalé), l'équivalent de chaque geste **au clavier**, et les états vide, chargement et erreur ;
- garder les décisions A et B du 7 déc. et l'ordre des étapes 1, 2, 9, 3 ;
- finir par **la plus petite première étape que l'on pourrait coder** après le visa, avec ses fichiers et ses tests.

## Critère de « terminé »

1. Chaque point ci-dessus est dans le plan, avec ses références de code vérifiées (fichier et ligne).
2. Les questions au chef sont numérotées, chacune avec sa proposition.
3. Une fiche de session par lot, avec son prompt de reprise.
4. Une PR par lot, sans code. Le coordinateur relit, puis porte le plan au chef.

## Périmètre d'écriture

Lot 1 : `docs/conception/ia/iag-02-assistant-planification.md`, la ligne d'IAG-02 dans `docs/plan/modules/IAG-ia.md`, la fiche de session.

Lot 2 : `docs/conception/emploi-du-temps/edt-09-studio-planification.md` et `studio-planification.md`, la ligne d'EDT-09 dans `docs/plan/modules/EDT-emploi-du-temps.md`, la fiche de session.

À ne pas toucher : `docs/plan/suivi.md` et `docs/plan/decisions.md` (tenus par le coordinateur), tout le code (`backend/`, `frontend/`, `mobile/`, `solveur/`), tout le reste sans le demander.

## Ce qui est déjà décidé

- Rien n'est publié ni notifié avant le geste du planificateur ; hors du studio, rien ne change (décisions A et B, 7 déc.).
- Le cache qui lit tous les emplois du temps est permis, et il est mentionné au contrat d'utilisation (chef, 9 déc.).
- Le réajustement automatique remplace « cartes à confirmer, jamais appliquées seules » (chef, 9 déc.).
- Aucune ligne de co-auteur ni « généré par » dans les commits et les PR.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | « Les différents emplois du temps » : ceux de plusieurs filières, niveaux et groupes traités ensemble, ou aussi plusieurs versions d'un même emploi du temps à comparer ? | les filières, niveaux et groupes d'abord ; les versions à comparer dans une étape suivante | chef |
| 2 | Visa de #467 (questions 29, 30, G6, G7, G8 ; durée de garde d'un résultat non appliqué) | les propositions de la PR | chef |
| 3 | Fournisseur d'IA et clé d'API | le client d'IA existant (QJE-07) ; le plan compare et propose | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : IAG-02 puis EDT-09 (la planification assistée), conception seule, aucun code.

Avant tout : git config user.email doit être une adresse reliée au compte GitHub rluf01. Sinon, demande à ton utilisateur de la corriger avant le premier commit.

Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, puis :
- docs/plan/missions/iag-02-edt-09-planification-assistee.md (ta mission) ;
- docs/plan/missions/iag-02-reajustement-cache.md (le détail du lot 1) ;
- la fin de docs/plan/decisions.md (7, 9 et 12 déc.) ;
- les trois plans cités dans la mission.
Si les deux fiches ne sont pas encore sur main, lis-les avec git show origin/doc/coordination-2026-12-12:<chemin>.

Lot 1 : branche etude/iag-02-reajustement-cache, créée depuis origin/etude/edt-09-corrections-relecture-7-dec (PR #467). Lot 2 ensuite, branche etude/edt-09-studio-inspire, même départ. N'attends pas que #467 soit fusionnée ; si elle change, fusionne-la dans ta branche, sans réécrire l'historique.

Commence par poser tes questions, numérotées, chacune avec ta proposition ; la question 1 de la mission d'abord. Ne suppose rien.
Tu n'écris que dans le périmètre de la mission. Le dépôt est public : rien de réel dedans, rien de copié d'un autre produit.
Commits en français, git add fichier par fichier, aucune ligne de co-auteur ni « généré par ». Jamais de --force, jamais de poussée sur main.
À la fin de chaque lot : fiche de session avec prompt de reprise, puis une PR vers main. Le coordinateur relit, le chef vise.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | fiche écrite ; prompt remis au chef | ouverte |
