# Session du 2026-12-09 · MOB, version A · `feat/mob-version-a`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session Claude Code de Whissy |
| Chantier | MOB (lot 4 du plan [mob-finir-application.md](../conception/application/mob-finir-application.md)) |
| Dossier de travail | `..\travaux-planner\mob-version-a` |
| Dernier commit | `628b0e43` (plan) ; cette fiche dans le commit suivant |

## Objectif de la session

Poser les questions et écrire le plan court de la version A de l'application mobile (test A/B/C, A = Whissy) : écrans, navigation et style seulement, direction « Maintenant » choisie par Whissy. Aucun code avant le visa du chef.

## Plan

[docs/conception/application/mob-version-a.md](../conception/application/mob-version-a.md), en attente du visa du chef. Trois onglets (Maintenant, Mes cours, Moi) ; carte du moment puis fil du jour ; une couleur d'accent, grands chiffres, cartes sans bordure, mouvements de la charte ; style UIX-10h sans Tailwind.

Lu avant d'écrire : AGENTS.md, CLAUDE.md, le plan du chef (validé depuis par le chef, le 9 déc.), `regles-interface.md`, le modèle de conception, les plans et l'arborescence de la version C (`origin/feat/mob-ab-c`), `mobile/` sur `main`.

## Fait

- `628b0e43` : plan de la version A, commité seul, avec dix-sept questions au chef.

## Vérifié

Aucun code, donc aucun test. Faits vérifiés dans le code et cités dans le § 2 du plan : SDK 57 sur `main` et 58 sur C ; aucune route de notes ni de documents délivrés pour l'étudiant ; calcul des absences présent sur C seulement ; `DEVOIRS_ACTIFS = false`.

## Questions

Les dix-sept questions du § 3 du plan, toutes en attente du chef. Celles qui touchent le socle (et donc aussi B et C) : 1 (SDK commune), 9 (route des notes), 10 (route des documents), 11 (calcul des absences au socle).

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 17 | voir le § 3 du plan | — | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB, version A → plan écrit, en attente du visa
- Chantier MOB : lot 4 ; A attend aussi le socle (lots 1 et 2) pour coder

## Reste à faire, dans l'ordre

1. Visa du chef sur le plan, avec ses réponses aux questions 1 à 17.
2. Demandes au socle, en PR à part, selon les réponses (SDK, calcul des absences).
3. Code de l'étudiant (§ 9, étape 3), puis de l'enseignant après le lot 2.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-version-a" push -u origin feat/mob-version-a
gh pr create --base main --head feat/mob-version-a --draft --title "MOB : version A de l'application mobile (plan)" --fill
```

## Prompt de reprise

```text
Tu reprends la version A de l'application mobile (test A/B/C, A = Whissy) du chantier MOB,
sur la branche feat/mob-version-a, dans le dossier ..\travaux-planner\mob-version-a.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-version-a.md, le plan du chef
docs/conception/application/mob-finir-application.md (origin/doc/mob-finir-application)
et cette fiche (docs/sessions/2026-12-09-feat-mob-version-a.md).
Fait : plan court de la version A (628b0e43), dix-sept questions au chef.
Reste : reporter le visa et les réponses du chef dans le plan ; demander au socle ce qui manque
(SDK commune, calcul des absences) en PR à part ; puis coder l'étudiant, et l'enseignant après le lot 2.
Questions en attente : 1 à 17 du § 3 du plan.
Règles : ne pas copier la version C ; pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; git add <fichiers> ; jamais de git push.
```
