# Mission · IAG-02 et EDT-09 · la planification assistée (compléter les deux conceptions)

| | |
|---|---|
| État | **ouverte** le 2026-12-12 |
| Agent | **RLufwa** (compte `rluf01`) et sa session Claude Code |
| Modèle recommandé | le plus capable, effort élevé : données envoyées à un fournisseur d'IA, droits, et une règle du plan qui s'inverse (réajustement automatique) |
| Attribuée le | 2026-12-12, par le coordinateur ; demande du chef du 12 déc. : après l'application mobile, la planification et l'intégration de l'IA |
| Module et chantier | [IAG](../modules/IAG-ia.md) et [EDT](../modules/EDT-emploi-du-temps.md) · bloc C (la planification et son studio) ; **conception seule**, le mobile reste la priorité de l'équipe |
| Fonction | IAG-02 (assistant de planification en langage naturel, L) et EDT-09 (studio de planification) : RLufwa en a écrit les premières conceptions (#381, #382) |
| Branches | lot 1 : `etude/iag-02-reajustement-cache` · lot 2 : `etude/edt-09-studio-inspire`. Les deux partent de `origin/main`, qui porte les corrections de **#467** (fusionnée le 12 déc., `30af516d`) |
| Plans de conception | [iag-02-assistant-planification.md](../../conception/ia/iag-02-assistant-planification.md), [edt-09-studio-planification.md](../../conception/emploi-du-temps/edt-09-studio-planification.md), [studio-planification.md](../../conception/emploi-du-temps/studio-planification.md) · corrections de #467 **visées par le chef le 12 déc.** ; IAG-02 et le nouvel écran du studio restent à viser, par **le chef seul** |

Cette mission remplace, pour l'agent, la mission [iag-02-reajustement-cache](iag-02-reajustement-cache.md) de Codex, qui n'a jamais été lancée. Son contenu (« Ce qu'il faut faire », « Ce qui est déjà décidé ») reste la consigne du lot 1.

## Lot 1 : IAG-02, à faire en premier

Les quatre points de [iag-02-reajustement-cache.md](iag-02-reajustement-cache.md), sans changement :

1. le **réajustement automatique** : l'assistant réajuste dans le lot non publié du studio, signale chaque modification, et le planificateur l'ajuste, la confirme ou l'annule, d'un coup ou une par une ; dire aussi ce qu'il ne touche jamais seul ;
2. le **cache des emplois du temps** : ce qui est gardé, où, combien de temps, ce qui l'invalide ; ce qui part chez le fournisseur, champ par champ ; la phrase proposée pour le contrat d'utilisation ;
3. les **consignes du studio** : séance saisie au curseur et déplacée, dialogue en langage naturel, ajustements proposés, demande au planificateur quand une contrainte ne tient pas, clavier et raccourcis, fournisseur d'IA à proposer au chef ;
4. la **cohérence** du reste du plan (composants, tests, étapes, risques, questions).

Ajouter, dans le plan, deux points demandés par le chef le 12 déc. :

5. **Plusieurs emplois du temps à la fois** : les filières, niveaux et groupes traités ensemble d'abord ; comparer plusieurs versions d'un même emploi du temps vient dans une étape suivante.
6. **L'assistant travaille comme un membre de la planification.** Il ne se limite pas à répondre à une demande : il suit une situation du début à la fin. Le plan décrit au moins ces cas, chacun avec le déroulé, ce que l'assistant lit, ce qu'il propose, le geste du planificateur et les services existants réutilisés :
   - **report d'une séance** : la demande arrive, il cherche les créneaux possibles et les compare, le planificateur choisit, l'enseignant confirme ;
   - **ajustement après un report** : ce que le déplacement dérange (salle, groupe, enseignant, volume d'heures), et le réajustement proposé autour ;
   - **disponibilités des enseignants** : les lire, repérer celles qui bloquent, dire lesquelles demander et à qui, réajuster quand elles changent ;
   - **emploi du temps** : repérer les trous, surcharges, séances à placer et retards de volume, et proposer un correctif ;
   - **conseil** : expliquer pourquoi une solution est meilleure qu'une autre, signaler un problème avant qu'on le lui demande, dire ce qu'il ne peut pas résoudre.

   Le « etc. » du chef est volontaire : relever dans le code les autres gestes de la planification (imprévus, absence d'un enseignant, salle indisponible, examens, rattrapages) et proposer un ordre. Point de départ : `backend/services/planning/` (`reports.js`, `reportDecision.js`, `reportPlusTard.js`, `imprevus.js`, `assistant.js`, `preparation.js`, `suivi.js`) et les disponibilités (`backend/controllers/disponibiliteController.js`).

   Les limites déjà décidées tiennent : il agit avec les droits du compte connecté, ses changements vivent dans le lot non publié, rien n'est publié ni notifié sans le geste du planificateur.

## Lot 2 : EDT-09, l'écran du studio

La maquette tirée de la vision **ne convient pas** au chef (9 déc.). Reprendre l'écran, dans les documents d'EDT-09 :

- l'analyse à lire est celle de **#447** (`docs/etude-marche/20-analyse-ux-nos.md`, branche `etude/analyse-ux-nos`, pas encore sur `main`) ; les captures et vidéos du chef ne sont pas dans le dépôt : lui demander ce qui manque ;
- **inspiration seulement** : ni phrase, ni image, ni mise en page reconnaissable d'un autre produit dans le dépôt, qui est public ;
- livrer les zones de l'écran, le déplacement d'une séance pas à pas (prise, survol d'un créneau, conflit, dépose, réajustement signalé), l'équivalent de chaque geste **au clavier**, et les états vide, chargement et erreur ;
- garder les décisions A et B du 7 déc. et l'ordre des étapes 1, 2, 9, 3, 4, 7, 5, 6, 8 (chef, 12 déc.) ;
- finir par **la plus petite première étape que l'on pourrait coder** après le visa, avec ses fichiers et ses tests.

## Ce que le chef veut voir (12 déc., décrit d'après ses captures)

Réponse à la **question 31** : le studio suit l'organisation de celui de nOS, **dans le style de Planner** (charte, composants, vocabulaire). Les captures restent hors du dépôt : cette liste les remplace, avec nos mots. Elle dit les besoins, jamais une mise en page à recopier. La maquette écartée manquait surtout de ce fil conducteur.

1. **Un fil en quatre temps** : recueillir, construire, regarder les résultats, retoucher. L'accueil dit où en est chacun et reprend là où on s'est arrêté.
2. **Une barre haute qui ne bouge pas** : temps du fil, assistant, notes, changements en attente avec leur nombre, recherche, export.
3. **Avant de construire** : partir de l'année passée, d'un import ou d'une saisie ; chaque lot de données a son état ; un contrôle sépare ce qui **bloque** de ce qui est **à savoir**, avec l'action sur la ligne même.
4. **Les règles en phrases** : chaque règle en vigueur se lit en français courant, se modifie, se suspend, et montre ce qu'elle coûte.
5. **Après le calcul** : quatre indicateurs au plus, puis pourquoi certaines séances n'ont pas trouvé de place, groupées par cause, chacune avec une action. Le même emploi du temps se lit par groupe, par enseignant et par salle.
6. **Retoucher** : la grille occupe l'écran ; un volet à droite porte Lot, Problèmes et Assistant ; les indicateurs se mettent à jour pendant le geste.
7. **Le suivi des ajustements** : une barre flottante compte les changements (annuler, tout vider, appliquer). Le détail donne, pour chacun, l'avant, l'après, l'origine (une personne ou l'assistant) et l'effet mesuré. On garde ou on écarte un par un, ou tout.
8. **L'assistant annonce avant d'agir**, et ses propositions arrivent dans le même lot que les gestes à la main.
9. **Le confort** : notes attachées à une séance, plein écran, recherche au clavier, thème clair et sombre, réduction des animations.

### Le glisser : fluide, dynamique, agréable

- La séance suit le pointeur **sans attendre le serveur** ; les créneaux possibles, possibles avec réserve et impossibles se distinguent par une icône et un mot, pas seulement par la couleur (RI-51, RI-52).
- À la dépose, la séance se place tout de suite ; un refus la ramène à sa place, visiblement, avec sa raison et une solution (RI-36).
- Le mouvement explique : ce qui se décale glisse vers sa nouvelle place (repère : 150 à 250 ms) ; rien ne bouge si la personne a réduit les animations.
- Le focus est toujours bien visible, et chaque geste a son équivalent au clavier (RI-16, RI-17, RI-19).
- Une seule action pleine par zone : « Appliquer » dans le lot, « Publier » ailleurs. Le rouge ne sert qu'à retirer (RI-01, RI-03).
- Guides à lire avant d'écrire cette partie : [code moderne](../code-moderne.md).

### Deux décisions à porter dans le plan

- **Question 35 : oui.** Le réajustement (E7) passe **avant** « À placer » et le verrou (E5). Ordre des étapes : 1, 2, 9, 3, 4, **7**, 5, 6, 8. E7 ne peut donc s'appuyer ni sur le verrou, ni sur la liste « À placer » : dire ce qu'elle fait à leur place.
- **Un report s'accompagne toujours d'une autre disponibilité.** Reporter propose aussitôt des créneaux **sans conflit** pour le groupe, l'enseignant et la salle, classés du moins au plus dérangeant, avec ce que chacun déplace. Le planificateur en choisit un ; la séance quitte son créneau et prend le nouveau **dans le même geste**. Question à poser au chef dans le plan, avec cette proposition : le report « plus tard » ne reste permis que si aucun créneau sans conflit n'existe ; la séance garde alors une date limite et remonte dans Problèmes jusqu'à ce qu'elle soit placée.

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
| 1 | « Les différents emplois du temps » : lesquels ? | **tranché** (chef, 12 déc.) : filières, niveaux et groupes ensemble d'abord ; versions à comparer ensuite | chef |
| 2 | Visa de #467 (questions 29, 30, G6, G7, G8) | **tranché** (chef, 12 déc.) : les propositions de la PR. Reste ouverte : la durée de garde d'un résultat non appliqué ; proposition : 30 jours | chef |
| 3 | Fournisseur d'IA et clé d'API | le client d'IA existant (QJE-07) ; le plan compare et propose | chef |
| 4 | Dans quel ordre livrer les cas du point 6 ? | report et ajustement après report, puis disponibilités, puis emploi du temps et conseil | chef |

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

Lot 1 : branche etude/iag-02-reajustement-cache, depuis origin/main (#467 y est fusionnée). Lot 2 ensuite, branche etude/edt-09-studio-inspire, depuis origin/main.

Le chef veut un assistant qui travaille comme un membre de la planification : reports de séances, ajustement après un report, conseil, emploi du temps, disponibilités des enseignants (point 6 du lot 1).

Commence par poser tes questions, numérotées, chacune avec ta proposition. Ne suppose rien.
Tu n'écris que dans le périmètre de la mission. Le dépôt est public : rien de réel dedans, rien de copié d'un autre produit.
Commits en français, git add fichier par fichier, aucune ligne de co-auteur ni « généré par ». Jamais de --force, jamais de poussée sur main.
À la fin de chaque lot : fiche de session avec prompt de reprise, puis une PR vers main. Le coordinateur relit, le chef vise.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12 | fiche écrite ; prompt remis au chef | ouverte |
| 2026-12-12, 11 h 07 | réponses du chef : périmètre élargi (point 6), #467 visée et fusionnée ; prompt mis à jour | ouverte |
| 2026-12-12, 13 h 25 | #504 (`60e1454f`) et #505 (`08582e29`) relues : six points du lot 1 et lot 2 traités, périmètre tenu, références de code vérifiées sur `main`, aucun conflit. Huit points à reprendre dans #504, cinq dans #505 (commentaires des PR) | **à corriger**, puis au chef |
| 2026-12-12, après-midi | réponses du chef : question 31 (section « Ce que le chef veut voir »), question 35 (E7 avant E5), report avec une autre disponibilité ; suite par la [mission continue](rlufwa-contribution-continue.md) | à corriger |
