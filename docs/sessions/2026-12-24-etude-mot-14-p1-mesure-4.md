# Session du 2026-12-24 (soir, suite) · MOT-14 P1, mesure sur le serveur · `etude/mot-14-p1-mesure`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), équipe 3 « Solveur », avec « Coordination Cursor » |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-p1-mesure` |
| Départ | `26ee719f` (fiche -3) |
| Derniers commits | `65e0acda` (compte rendu et synthèse), puis cette fiche |

## Objectif

Avec l'accord du chef (« lance la recette courte puis la mesure de P1 ») : recette courte de la charge, puis mesure de P1 (développement et charge), puis compte rendu et verdict.

## Fait

- La recette courte a été faite par « Coordination Cursor » (accord du chef reçu de son côté aussi), à 18 h 50 UTC : cinq critères tenus, pic d'environ 202 Mio.
- Son premier lancement de `mesure-p1.sh` n'a rien fait : le script était vide. Je l'ai vu en lecture seule et signalé ; elle a relancé à 18 h 53 UTC, avec le script de la fiche -3 (contenu vérifié identique).
- J'avais copié un bundle de la branche sur le serveur avant de voir que la préparation était faite. Il n'a pas servi, et je l'ai supprimé.
- Surveillance du journal en lecture seule ; fin à 20 h 15 UTC, tous les codes à 0 sauf `rapport code 1` (verdict NON FAVORABLE, pas une panne).
- Sorties copiées dans `travaux-planner\resultats-bench\p1\` (empreintes identiques au serveur).
- **`65e0acda`** : compte rendu `docs/conception/moteur-planification/mot-14-p1-mesure.md` et synthèse `rapport-developpement.json`.

## Résultat

- **Développement NON FAVORABLE** : médiane 1,000 pour 0,97 ; première solution 1,23 × pour 1,10. Le Wilcoxon (p 0,0091) est significatif **dans le mauvais sens** : 28 paires perdues, 11 gagnées, 21 égales.
- **Charge tenue** : 10 paires sur 10, pic cumulé 279,9 Mio (remarque R1).
- Prédiction de M0 confirmée. Pas de confirmation 501 à 503 ; seuils inchangés.

## Vérifié

- `verifier-sensible` : rien signalé au commit.
- SHA-256 des copies identiques au serveur : `rapport-developpement.json` `2b657271…`, `charge/charge.json` `3adb69b1…`, `p1.log` `e5e6281…`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Sort de P1 | Non retenue ; `SOLVER_RECHERCHES` reste à 1 ; `feat/mot-14-portefeuille` gardée en brouillon, comme P2 | **tranchée** par le chef (24 déc., vers 21 h 25) : non retenue, `SOLVER_RECHERCHES` reste à 1, #618 en brouillon |
| 2 | Ligne du module | « P1 mesurée, non retenue » dans `MOT-moteur.md`, une fois la décision prise | **faite** (commit qui suit cette fiche) |
| 3 | Dossiers du serveur | Garder `~/planner-bench/mesure-p1` et `etat/p1` jusqu'à la décision, puis retirer le dossier de travail | **tranchée** : « Coordination Cursor » a retiré `mesure-p1` et l'image `planner-solver:p1` ; `etat/p1` reste comme trace |

## Piste pour le prochain banc

Le critère de Wilcoxon de `p1_rapport` est bilatéral : il a marqué « tenu » un écart significatif **dans le mauvais sens** (p 0,0091, 28 paires perdues pour 11 gagnées). C'est un défaut de l'outil. Pour le prochain banc, proposer un test unilatéral (amélioration seulement) dans la tâche, sans toucher au code de P1 : son verdict reste rejouable tel quel.

## Reste à faire

1. Pousser `etude/mot-14-p1-mesure` (`d2575b1c` déjà poussé ; la ligne du module et cette fiche à jour).
2. P1, P2 et P3 sont non retenues : les trois pistes de MOT-14 sont closes. La suite du chantier revient au chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mot-14-p1-mesure" push origin etude/mot-14-p1-mesure
```

## Prompt de reprise

```text
Tu reprends MOT-14, chantier MOT, équipe 3 Solveur, après la mesure de P1.
Lis AGENTS.md, docs/plan/suivi.md, puis sur etude/mot-14-p1-mesure (..\travaux-planner\mot-14-p1-mesure) :
docs/conception/moteur-planification/mot-14-p1-mesure.md et docs/sessions/2026-12-24-etude-mot-14-p1-mesure-4.md.
État : P1 mesurée le 24 déc. (89aa5608) : développement NON FAVORABLE (médiane 1,000 pour 0,97, première
solution 1,23 ×, Wilcoxon p 0,009 dans le mauvais sens), charge tenue (pic cumulé 279,9 Mio). Compte rendu
65e0acda. P2 et P3 non retenues. Sorties dans travaux-planner\resultats-bench\p1\.
Décision du chef (24 déc., vers 21 h 25) : P1 non retenue, SOLVER_RECHERCHES reste à 1, #618 en brouillon ;
ligne écrite dans MOT-moteur.md. P1, P2 et P3 toutes non retenues : la suite de MOT-14 revient au chef.
Piste : test de Wilcoxon unilatéral pour le prochain banc (celui de p1_rapport est bilatéral).
Règles : aucun seuil changé après une mesure ; rien de réel dans le dépôt ; serveur en ssh -o BatchMode=yes
depuis PowerShell, lecture seule sauf délégation ; git add <fichiers> ; pas de push ; pas de co-auteur ;
suivi.md non modifié.
```
