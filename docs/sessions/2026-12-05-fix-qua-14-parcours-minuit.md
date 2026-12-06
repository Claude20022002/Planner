# Session du 2026-12-05 · QUA-14 · `fix/qua-14-parcours-minuit`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | QUA · correctif hors chantier |
| Dossier de travail | `..\travaux-planner\qua-14-parcours-minuit` |
| Dernier commit | `884f3f9d` (le plan ; la fiche suit) |

## Objectif de la session

Écrire le plan court de QUA-14, sans code : relever les parcours qui dépendent du jour, choisir (a) ou (b), décrire la preuve qui mord.

## Plan

[docs/conception/qualite/qua-14-parcours-minuit.md](../conception/qualite/qua-14-parcours-minuit.md).

Cause : les données sont datées une fois, au démarrage. Après minuit, la séance du jour est hier pour le serveur. Deux tests cassent : `appelApresCoup` (2 lignes « à saisir » au lieu d'une) et `appelHorsLigne` (409, séance hors ligne datée en UTC, sans lendemain). Les autres tiennent, par la séance du lendemain déjà créée ou parce qu'ils lisent le jour au moment du test. Choix (a). (b) écarté.

## Fait

- `884f3f9d` — QUA-14 : plan pour que l'appel des parcours tienne au passage de minuit, avant tout code.

Aucun code de test. `docs/plan/suivi.md` et `docs/plan/decisions.md` non modifiés. Pas de push.

## Vérifié

Aucun test lancé : la mission de cette session interdit le code, et la preuve demande MySQL. Le relevé est une lecture des fichiers et du run `47450693962` cité par la fiche.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | `appelApresCoup` vise hier selon le serveur, plus le décompte global | | en attente |
| 2 | Appel hors ligne : deux séances, fuseau de l'école, le test choisit le jour | | en attente |
| 3 | Les autres parcours ne changent pas | | en attente |
| 4 | `entreRoles` garde `seance.id` | | en attente |
| 5 | La preuve ne lance que les deux specs, avec attente, hors CI | | en attente |
| 6 | Pas de date figée dans le serveur | | en attente |

Le détail et la proposition de chaque question sont dans le plan, section 3.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QUA-14 → plan écrit, en attente de visa ; aucun code
- Chantier QUA : correctif hors chantier ; les autres fonctions du fichier de module ne changent pas

## Reste à faire, dans l'ordre

1. Visa du coordinateur sur le plan (questions 1 à 6).
2. Le correctif décrit à la section 4 du plan, puis la preuve : rouge sur les tests d'`origin/main`, vert après.
3. Suite complète des parcours, lint, `verifier-neutre`. Ligne QUA-14 dans le fichier du module. Fiche de session.

## Commandes pour le chef de projet

Le plan n'est pas visé et le correctif n'est pas écrit : pas de PR. Pour publier la branche afin que le coordinateur lise le plan :

```powershell
git -C "..\travaux-planner\qua-14-parcours-minuit" push -u origin fix/qua-14-parcours-minuit
```

## Prompt de reprise

```text
Tu reprends QUA-14 (parcours de l'appel indépendants de minuit), correctif hors chantier,
sur la branche fix/qua-14-parcours-minuit, dans le dossier ..\travaux-planner\qua-14-parcours-minuit.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/qualite/qua-14-parcours-minuit.md
et cette fiche (docs/sessions/2026-12-05-fix-qua-14-parcours-minuit.md).
Fait : le plan est commité (884f3f9d). Aucun code.
Reste : si le coordinateur a visé le plan (questions 1 à 6), coder la section 4,
puis la preuve de la section 8 (rouge sur les tests d'origin/main, vert après),
puis la suite, le lint et verifier-neutre. Sinon, ne pas coder.
Questions en attente : les six du plan, section 3.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
