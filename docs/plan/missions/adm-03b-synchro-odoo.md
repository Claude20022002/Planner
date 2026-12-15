# Mission · ADM-03b · données de l'école suivies depuis Odoo en continu (lot 6 de MOB-13)

| | |
|---|---|
| État | **ouverte** le 2026-12-09 : session à ouvrir par le chef |
| Agent | **session Claude neuve** (chef, 9 déc.) |
| Modèle recommandé | le plus capable (Fable 5.2, sinon Opus 5.5) : accès entrant depuis un système tiers, clé d'API, migration probable, données d'étudiants |
| Attribuée le | 2026-12-09, par le coordinateur ; accord du chef : oui, le 9 déc. (outil de questions) |
| Module et chantier | [ADM](../modules/ADM-administration.md) · lot 6 de [MOB-13](mob-13-finir-application.md), bloc D (priorité du chef : le mobile) ; s'appuie sur ADM-03 (import, bloc B) |
| Fonction | ADM-03b : pendant le pilote, les séances, groupes, cours, salles, étudiants et enseignants suivent Odoo en moins d'une minute ; Odoo seule source ; chaque changement de séance est publié et notifié aussitôt · taille à estimer (L attendu) |
| Branche | `doc/adm-03b-synchro-odoo` (plan), depuis `origin/doc/mob-finir-application` (`f133aeb1`) |
| Dossier de travail | `..\travaux-planner\adm-03b-synchro-odoo` (créé par le coordinateur) |
| Plan de conception | à écrire : `docs/conception/administration/adm-03b-synchro-odoo.md` · validé par **le chef** (sécurité, accès entrant, migration, données réelles) |

## Critère de « terminé »

Les tests attendus de l'avenant 1 (plan MOB-13, § 12) :

1. Un changement d'Odoo apparaît dans l'application en moins d'une minute, mesuré sur l'installation de l'école.
2. Un avis non signé est refusé.
3. Un avis perdu est rattrapé par la relecture de filet.
4. Une donnée venue d'Odoo ne se modifie pas dans Planner (message qui renvoie à Odoo).
5. Une rafale de changements ne donne qu'une notification par personne.

Et : aucune donnée réelle avant l'accord écrit du chef et la convention avec l'école (question 11) ; une alerte prévient l'équipe si la synchronisation est arrêtée depuis plus de 15 min.

## Périmètre d'écriture

Pendant le plan :

- `docs/conception/administration/adm-03b-synchro-odoo.md`
- les lignes d'ADM-03 et d'ADM-03b dans `docs/plan/modules/ADM-administration.md`
- sa fiche de session dans `docs/sessions/`
- `docs/conformite/registre-traitements.md`, la ligne du traitement que la fonction ajoute ou change (règle C-5 de [conformite.md](../conformite.md) ; coordinateur, 11 déc.)

L'agent ne touche pas :

- `docs/plan/suivi.md`, `docs/plan/decisions.md` (le coordinateur les tient) ;
- le code, avant le visa du chef ;
- l'étude `etude/mob-odoo-hestim` : il la lit (contrat de données, schémas JSON), il ne la réécrit pas ;
- ensuite, pendant le code : les fichiers des lots 1, 2 et 3 (voir la fiche de MOB-13) et `monEmploiDuTemps.js`, sauf s'il le dit dans son plan.

**Aucun nom d'école ni donnée réelle dans le dépôt** (`scripts/verifier-neutre.mjs`) ; la clé d'API d'Odoo reste hors du dépôt.

## Ce qui est déjà décidé

- Avenant 1 de MOB-13 (chef, 9 déc.) : moins d'une minute ; Odoo seule source pendant le pilote, données venues d'Odoo en lecture seule dans Planner ; un changement de séance est publié et notifié aussitôt, une notification par personne. L'appel et les justificatifs restent à Planner.
- Questions 11 et 12 de MOB-13 : aucune donnée réelle avant l'accord écrit du chef et la convention avec l'école ; installation dédiée sur le serveur Debian, déployée par le chef.
- Publication automatique : même logique que la décision B d'EDT-09 (7 déc.).
- Une migration (identifiant externe, origine) se réserve auprès du coordinateur, avec le visa du chef.
- L'écriture de Planner vers Odoo est hors périmètre.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| A1 à A6 | § 12 du plan MOB-13 (version d'Odoo, avis ou interrogation, filet, compte d'accès, regroupement, ce qui suit Odoo) | celles du plan | chef, puis l'école |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : ADM-03b (données de l'école suivies depuis Odoo en continu pendant le pilote),
lot 6 du plan MOB-13 « Finir l'application mobile ».
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission (docs/plan/missions/adm-03b-synchro-odoo.md, sur origin/main),
le plan docs/conception/application/mob-finir-application.md (questions 10 à 12, avenant 1 au § 12),
l'étude docs/conception/application/mob-odoo-hestim.md (git show origin/etude/mob-odoo-hestim:...),
la ligne d'ADM-03 et la fin de docs/plan/decisions.md (9 déc.).
Branche : doc/adm-03b-synchro-odoo, dans le dossier ..\travaux-planner\adm-03b-synchro-odoo.
La branche date du 9 déc. : fusionne d'abord origin/main dedans (fusion simple, sans rebase), puis lis la règle C-5
(docs/plan/conformite.md) et le skill protection-donnees : le registre des traitements est dans ton périmètre.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : commence par les questions A1 à A6 et les tiennes, numérotées avec tes propositions ;
écris le plan avec le modèle docs/plan/modeles/conception.md, commite-le seul ; le chef le valide.
Règles : pas de code avant le plan validé ; questions avant toute supposition ; aucune donnée réelle ni nom d'école ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ;
aucune ligne de co-auteur ni « généré par » dans les commits.
Quand tu as fini, dis-le : le coordinateur relit ta branche.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-09 | fiche écrite ; agent choisi par le chef ; dossier créé depuis `f133aeb1` | ouverte |
| 2026-12-12, 0 h 29 | jamais commencée ; prompt mis à jour (fiche sur `main`, fusion de `origin/main`, règle C-5) et redonné au chef | ouverte |
