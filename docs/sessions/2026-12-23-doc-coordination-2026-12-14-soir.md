# Session du 22 au 23 décembre 2026 (nuit), coordination, 9ᵉ fiche

| | |
|---|---|
| Branche | `doc/coordination-2026-12-14-soir` (PR #557) |
| Dossier | `travaux-planner\coordination-2026-12-14-soir` |
| Rôle | coordinateur (skills coordination, relecture-branche, equipe) |
| Fiche précédente | [2026-12-22-doc-coordination-2026-12-14-soir-3.md](2026-12-22-doc-coordination-2026-12-14-soir-3.md) |

## Objectif de la session

Relever les rapports de Codex et de l'agent de Cursor sur MOB-21, MOB-22 et MOB-23, les relire, commiter pour Codex, et préparer les applications de l'enseignant pour la présentation de la semaine.

## Fait

- **B3 sans migration** (chef, 22 déc., 23 h 21) : 0127 libéré ; plan corrigé (`af200920`) ; lot de Codex relu et recetté sur MySQL (49 sur 49 ; le test échoue 5 fois sur 6 sans le code), commité (`4f7d9e80`, `fe48c85a`). Écrans du téléphone faits ensuite par un troisième agent (`27122954`, `c5325daf`), PR #606.
- **A4** (aperçu en Wi-Fi) : relu, une correction bloquante (file des vignettes figée pour toute la session), corrigée par Cursor (`79657064`) ; accepté. **Branche jamais poussée.**
- **MOB-22 serveur** (Codex) : relu ; migration 0128 essayée (down, down, up, up, cascade) ; commité pour Codex (`43145ad9`, `51f3e629`). **Non accepté** : `espaceCoursNatifDeuxEcoles` reste bloquée plus de 300 s dans son `beforeAll` avec MOB-22, même seule (3 échecs sur 3), alors que le témoin sans MOB-22 (`mob-21-b3`, même base) passe 3 sur 3. Cause à trouver par Codex (piste : mise en place de la seconde école avec le modèle `FicheEnseignant`, 0128 ou les liens de `models/index.js`). `desactivation` (13 sur 13) et `espaceCoursHistorique` (1 sur 1) passent seules.
- **MOB-23** (applications de l'enseignant) : réponses du chef (deux outils de questions), plan écrit puis **visé** (`3fc78e3f`, `1626d12e`, `etude/mob-23-applications-enseignant`).
- **MOB-23 lot 1** (Cursor, `a4b93f94`) : relu, **à corriger** : l'encodeur de QR écrit à la main est faux (bits de format, 8 textes sur 8 contre `qrcode` 1.5.4) ; remplacé par `qrcode` 1.5.4 ; brouillon dont le masquage échoue à signaler ; choix « Photo » retiré. Correction en cours chez Cursor (lancée à 0 h 48).
- **MOB-23 lot 7** : plan de Codex (documents de l'enseignant) commité pour lui (`51034dc5`, `etude/mob-23-l7-documents-enseignant`), **non relu** ; 10 questions au chef et une migration DOC additive proposée.
- **Prompts donnés au chef** pour trois agents : écrans du téléphone de B1 à B3 (fait), étude d'optimisation du noyau (fait, #603, visée par le chef, `a812ecb4`), options de nOS et banc de scénarios de l'assistant (fait, #604, un commit `a1fe68f7` à pousser).
- Décisions inscrites dans `decisions.md` (`29ad001a`, `65e08952`, `e3469032`).

## Vérifié

- Suite du mobile sur A4 : 1240 sur 1241 (seul `lecture-reessayer` échoue en parallèle ; il passe seul, 4 sur 4, et A4 ne le touche pas).
- Site sur B3 : 395 sur 395.

## Leçons

- Lancer `envoyer.ps1` avec `pwsh`, jamais `powershell` : refait à 23 h 28 (BOM dans `cli.json`, Cursor arrêté sans rien faire). Index de la mémoire mis à jour.
- Un QR « fait main » se vérifie contre une bibliothèque de référence, case par case, avant d'être accepté.

## État laissé

| Agent | Où | État |
|---|---|---|
| Cursor | `mob-23-l1`, `feat/mob-23-l1-classe-direct` | corrections rendues à 1 h 17 (`1826d832`, fiche `58735c91`) : QR tiré de `qrcode` 1.5.4 (`src/direct/modulesQr.js`, dépendance inscrite), brouillon signalé, Photo retiré ; **à relire** (suite du mobile, essai d'un vrai lecteur de QR) ; libre ensuite |
| Codex | — | libre ; suite prévue : avenant CV (`cv_cle`, `cv_depose_le`) et T-25 dans `feat/mob-22-fiche-enseignant`, réduction de la photo au dépôt (site) |
| Conteneur | `planner_jetable_mob22` | arrêté |

## Reste à faire, dans l'ordre

1. Envoyer à Codex, sur `feat/mob-22-fiche-enseignant` : **d'abord** le blocage de `espaceCoursNatifDeuxEcoles` (passe sans MOB-22, bloquée avec), puis l'avenant : CV dans 0128 (`cv_cle`, `cv_depose_le`, PDF de 5 Mo, routes `PUT`/`DELETE /api/moi/fiche-enseignant/cv`, lecture par les étudiants du groupe seulement), T-25 au registre et corriger le plan, photo réduite au dépôt (Q9, chef 0 h 52).
2. Relire les corrections du lot 1 de MOB-23 (`1826d832`) : suite du mobile, lint, QR lu par un vrai téléphone, puis commandes de push au chef.
3. Relire les écrans du téléphone de B1, B2 et B3 (#602, #605, #606), le plan du lot 7 (`51034dc5`) et les deux études du studio (#604).
4. Studio : le chef veut le coder dans l'équipe dès le visa de #604 (RLufwa silencieux). Puis E9 d'EDT-09 (Codex), en attente.
5. Anciennes tâches : fusions de #557 et #598, essai Android de #579, PR de l'image de lancement, plan de MOB-19, D1 du studio ; Alexis (MOB-16, #372, #446, #269).

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-21-a4" push -u origin feat/mob-21-a4-apercu-wifi
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-23-plan" push -u origin etude/mob-23-applications-enseignant
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-23-l7" push -u origin etude/mob-23-l7-documents-enseignant
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\edt-09-options-nos" push origin etude/edt-09-options-nos
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir" push origin doc/coordination-2026-12-14-soir
```

`feat/mob-22-fiche-enseignant` et `feat/mob-23-l1-classe-direct` ne se poussent qu'après leur relecture.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir. Lis AGENTS.md, puis docs/sessions/2026-12-23-doc-coordination-2026-12-14-soir.md (cette fiche) et la fin de docs/plan/decisions.md (22 et 23 déc.). Écris au chef en français. Lance envoyer.ps1 avec pwsh, -Etat avant chaque envoi, un envoi par appel, en arrière-plan ; Codex n'a ni git ni réseau : tu commites pour lui. Jamais de push ; commandes au chef avec des chemins complets. Lis l'heure avant de l'écrire. Reprends « Reste à faire » dans l'ordre : à Codex, le blocage d'espaceCoursNatifDeuxEcoles causé par MOB-22 puis l'avenant CV, T-25 et photo ; relecture du lot 1 de MOB-23 chez Cursor (QR contre qrcode 1.5.4), puis les écrans de B1 à B3, le plan du lot 7 et les études du studio (#604) avant de coder le studio.
```
