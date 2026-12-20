# Mission · UIX-14 · Écrans de chaque rôle (conception seule)

| | |
|---|---|
| État | plan visé par le chef le 20 déc. ; relu le 20 déc. : quatre retouches avant la PR |
| Agent | une session Claude à ouvrir (VS Code) |
| Modèle recommandé | Opus 5.5 (ou Fable 5.2) : conception large, douze rôles, et elle conditionne les portails |
| Attribuée le | 18 déc. 2026, par le coordinateur ; **décision du chef** : 18 déc., 23 h 54 (« Concevoir UIX-14 maintenant »), [decisions.md](../decisions.md) |
| Module et chantier | [UIX](../modules/UIX-interface.md) · bloc **B** (portails par rôle, mandat du 10 déc.) |
| Fonction | UIX-14 : l'accueil, la grille et les rubriques de chaque rôle d'ADM-01, avec un tableau de bord court par application · M ou L |
| Branche | `doc/uix-14-ecrans-roles`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\uix-14-plan` |
| Plan de conception | à écrire, dans `docs/conception/interface/uix-14-ecrans-roles.md`, au **visa du chef** |

## Ce qui déclenche la mission

Le chef, le 18 déc., d'après une capture du tableau de bord de l'administration : il est **trop chargé**, c'est **le premier écran** après la mise en route du compte, et il montre **des éléments de la planification** et d'autres, qui ne sont pas les tâches de l'administration. On y trouve aujourd'hui : le mois de suivi et le campus, « Planifier une séance », « À traiter », le panneau « Prochains départs », « Cette semaine » (occupation des salles, séances planifiées, enseignants qui ont cours) et « Suivi ». Le menu de l'application « Emploi du temps » montre aussi les offres et conventions de stage, les paramètres des notes et la préparation, parce que la navigation par application (ADM-01, lot d) n'est pas codée.

L'arrivée sur la grille des applications est traitée à part (`fix/uix-arrivee-grille`, plan court visé).

## Méthode imposée : partir du rôle (chef, 19 déc.)

> « Il faut une déstructuration des tâches selon les rôles. Mets-toi toujours dans le rôle et demande-toi ce qu'il faut pour occuper ce rôle avec ces outils. »

Pour **chaque rôle**, avant tout écran :

1. **Se mettre à sa place** : qui est cette personne dans une école, sa journée, sa semaine, ses pics (rentrée, examens, fin de semestre).
2. **Lister ses tâches**, de la plus fréquente à la plus rare, chacune avec sa fréquence et ce qui la déclenche (une demande, une échéance, une alerte).
3. **Pour chaque tâche, dire ce qu'il lui faut dans Planner** : l'outil qui existe déjà (écran, route), ou ce qui manque. Un manque se nomme, sans s'inventer de solution hors du plan.
4. **Seulement ensuite**, en déduire son accueil, son tableau de bord et ses rubriques. Un bloc qui ne sert aucune tâche du rôle n'y figure pas.

Le plan contient, par rôle, le tableau « tâche → fréquence → outil dans Planner → manque ». Les questions au chef portent sur les tâches dont on n'est pas sûr. On ne suppose aucune tâche : on demande.

## Critère de « terminé » (de la conception)

- Le tableau des tâches de chacun des **douze rôles**, fait par la méthode ci-dessus.
- Pour chacune des **douze applications du § 4.5** d'ADM-01 : son rôle propriétaire, ses rubriques, son écran d'accueil et **ce que son tableau de bord montre**, avec pour chaque bloc la question à laquelle il répond pour ce rôle. Rien d'un autre rôle.
- Le tableau de la **direction** ne garde que ce qui sert à la direction. « Prochains départs » et « Planifier une séance » vont à l'application **Planification** (rôle 9). Chaque bloc déplacé ou retiré est nommé.
- Un compte qui cumule plusieurs rôles : ce qu'il voit en arrivant et comment il passe d'une application à l'autre.
- Les règles d'interface RI-01 à RI-59 et la charte appliquées ; une maquette par écran dans le dépôt (images neutres, aucune donnée réelle).
- La liste des fichiers du site touchés, et ce qui attend le lot d d'ADM-01 (le code d'UIX-14 vient après lui, plan d'ADM-01, § 9).
- Questions au chef numérotées, chacune avec sa proposition.

## Périmètre d'écriture

- `docs/conception/interface/uix-14-ecrans-roles.md` et ses maquettes, sous `docs/conception/interface/uix-14/`
- `docs/plan/modules/UIX-interface.md` (ligne UIX-14) et sa fiche de session
- Aucun code. Pas `docs/plan/suivi.md`.

## Ce qui est déjà décidé

- ADM-01 § 4.5 : une application, un rôle propriétaire ; les autres rôles y entrent avec leurs droits de l'annexe.
- Orientations du 9 déc. : interface par rôle façon Odoo ; IA par rôle.
- Un compte arrive toujours sur la grille des applications (chef, 18 déc.).

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : UIX-14 (écrans de chaque rôle), conception seule, bloc B.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/uix-14-plan.md (branche doc/coordination-2026-12-14-soir tant qu'elle n'est pas sur main),
le § 4.5 de docs/conception/administration/adm-01-roles-habilitations.md, docs/plan/regles-interface.md et la charte (shared/charte/).
Lis aussi le tableau de bord actuel (frontend/src/pages/dashboard/AdminDashboard.jsx, frontend/src/components/dashboard/) et la navigation (frontend/src/components/layouts/navigation.jsx).
Branche : doc/uix-14-ecrans-roles, depuis origin/main, dans le dossier ..\travaux-planner\uix-14-plan.
Pose d'abord tes questions au chef (numérotées, chacune avec sa proposition), puis écris le plan ; aucun code.
Règles : questions avant toute supposition ; fiche de session en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
Quand le plan est écrit, dis-le : le coordinateur le relit, puis le chef le vise.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 18 déc., 23 h 58 | fiche écrite | — |
| 20 déc., 18 h 05 | relecture de `2160c3b0` par le coordinateur | **à corriger** (texte seul) : (1) fichier de module, ligne UIX-14 : état « visé par le chef le 20 déc. », plus « à relire puis à viser » ; (2) § 3.2 : titre « Validées au visa du 20 déc. » ; (3) § 12, ligne 00 : la grille montre **huit** tuiles (quatre en propre, quatre en lecture seule), pas quatre ; (4) ligne « Remplace » : lien vers l'étiquette `archive/uix-14-modules-applications` du dépôt `Claude20022002/Planner`. Fond conforme : périmètre, douze rôles, quatre blocs au plus, tout élément du tableau actuel placé (§ 4.4, § 4.6), aucune migration, routes de lecture renvoyées à leurs modules (§ 6), neutralité et contrôle des secrets verts. Modèle : Sonnet 5.5 au lieu d'Opus 5.5 ou Fable 5.2, sans effet visible |
