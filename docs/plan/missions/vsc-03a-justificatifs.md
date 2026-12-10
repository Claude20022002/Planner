# Mission · VSC-03a · justificatifs d'absence (lot 1b de MOB-13)

| | |
|---|---|
| État | **ouverte** le 2026-12-09 : session à ouvrir par le chef |
| Agent | **session Claude neuve** (chef, 9 déc.) |
| Modèle recommandé | le plus capable (Fable 5.2, sinon Opus 5.5) : pièces jointes parfois médicales, droits de la scolarité, migration probable |
| Attribuée le | 2026-12-09, par le coordinateur ; accord du chef : oui, le 9 déc. (outil de questions) |
| Module et chantier | [VSC](../modules/VSC-vie-scolaire.md) · lot 1b de [MOB-13](mob-13-finir-application.md), bloc D (priorité du chef : le mobile) |
| Fonction | VSC-03a : l'étudiant voit ses absences et dépose un justificatif ; la scolarité l'accepte ou le refuse avec un motif ; accepté, l'absence devient justifiée · taille à estimer dans le plan (M attendu) |
| Branche | `doc/vsc-03a-justificatifs` (plan), depuis `origin/doc/mob-finir-application` (`f133aeb1`) ; une branche `feat/` par lot de code ensuite |
| Dossier de travail | `..\travaux-planner\vsc-03a-justificatifs` (créé par le coordinateur) |
| Plan de conception | à écrire : `docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md` · validé par **le chef** (données personnelles, fichiers, migration) |

## Critère de « terminé »

Tiré du plan MOB-13 (§ 1, critère 1, questions 7 et 20) :

1. Sur le téléphone, l'étudiant voit ses absences et **dépose un justificatif** (photo ou fichier) pour une absence.
2. La **scolarité** (rôle métier d'ADM-01) voit la file des justificatifs, les **accepte ou les refuse avec un motif** ; l'étudiant et l'enseignant sont prévenus.
3. Accepté, l'absence devient **justifiée** partout où elle se lit (appel, relevés, exports). Refusé, elle reste injustifiée, et l'étudiant voit le motif.
4. Le fichier ne quitte jamais l'installation de l'école ; il n'est lisible que par l'étudiant et la scolarité ; sa durée de garde est fixée par le chef.
5. Tests de régression et de droits (un autre étudiant, un enseignant, un compte sans le droit ne lisent pas le fichier).

**Hors périmètre** : la part des parents de VSC-03 (prévenir les parents, saisie déléguée), qui attend VSC-02 et COM-01.

## Périmètre d'écriture

Pendant le plan :

- `docs/conception/vie-scolaire/vsc-03a-justificatifs-absence.md`
- la ligne de VSC-03 dans `docs/plan/modules/VSC-vie-scolaire.md`
- sa fiche de session dans `docs/sessions/`

L'agent ne touche pas :

- `docs/plan/suivi.md`, `docs/plan/decisions.md` (le coordinateur les tient) ;
- le code, avant le visa du chef ;
- ensuite, pendant le code : `mobile/src/appel/**`, `mobile/src/auth/regles.js`, `backend/services/planning/edtEnseignant.js` et `emploiDuTempsRoutes.js` (lots 2 et 3, Alexis), `mobile/src/cache.js` (lot 1). Les fichiers qu'il écrira sont nommés dans son plan, et le coordinateur vérifie qu'aucune autre mission ouverte ne les tient.

## Ce qui est déjà décidé

- Questions 7 et 20 du plan MOB-13 (chef, 9 déc.) : l'étudiant dépose, l'école vérifie, la **scolarité** accepte ou refuse avec un motif ; accepté, l'absence est justifiée.
- Avenant 1 de MOB-13 : pendant le pilote, **l'appel et les justificatifs restent à Planner** (pas à Odoo).
- Le dépôt de fichiers suit ce qui existe (MinIO, COU-02, BIB-06) : le plan dit lequel il réutilise, sans nouvelle dépendance.
- Une migration se réserve auprès du coordinateur, avec le visa du chef.
- Règles d'interface (`docs/plan/regles-interface.md`), skill `conception-mobile` pour l'écran de l'étudiant.
- Aucune donnée réelle dans le dépôt ; aucune ligne de co-auteur ni « généré par » dans les commits.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Formats et taille des fichiers, durée de garde | dans le plan, avec proposition | chef |
| 2 | Écran de la scolarité : site seul, ou aussi téléphone ? | site seul (MOB-10 viendra plus tard) | chef |

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : VSC-03a (justificatifs d'absence), lot 1b du plan MOB-13 « Finir l'application mobile ».
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission (git show doc/coordination-2026-12-09:docs/plan/missions/vsc-03a-justificatifs.md),
le plan docs/conception/application/mob-finir-application.md (questions 7 et 20, avenant 1)
et la fin de docs/plan/decisions.md (9 déc.).
Branche : doc/vsc-03a-justificatifs, dans le dossier ..\travaux-planner\vsc-03a-justificatifs.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan : lis le code de l'appel et des absences (backend/services, presenceRoutes.js, mobile/src),
pose tes questions numérotées avec tes propositions, écris le plan avec le modèle docs/plan/modeles/conception.md,
commite-le seul ; le chef le valide (données personnelles, fichiers, migration).
Règles : pas de code avant le plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ;
aucune ligne de co-auteur ni « généré par » dans les commits.
Quand tu as fini, dis-le : le coordinateur relit ta branche.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-09 | fiche écrite ; agent choisi par le chef ; dossier créé depuis `f133aeb1` | ouverte |
