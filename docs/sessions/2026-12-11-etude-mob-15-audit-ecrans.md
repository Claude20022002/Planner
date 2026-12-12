# Session du 2026-12-11 · MOB-15 · `etude/mob-15-audit-ecrans`

| | |
|---|---|
| Fait par | session Claude (étude de design, sans code) |
| Chantier | MOB (bloc D, l'application mobile) |
| Dossier de travail | `..\travaux-planner\mob-15-audit-ecrans` |
| Dernier commit | voir `git log -1` (commit de cette fiche) ; audit en `193b54d0` |

## Objectif de la session

Auditer le design des 52 routes de l'application mobile, version C (`origin/feat/mob-ab-c`), en lecture seule, et en tirer des lots de correction pour l'agent de Cursor, des leçons communes aux versions A, B et C, et des questions au chef. Aucun code.

## Plan

[docs/conception/application/mob-15-audit-ecrans.md](../conception/application/mob-15-audit-ecrans.md), § 1 à 8 : plan court visé par le coordinateur le 11 déc. à 13 h 05, avec quatre ajouts (§ 8). L'audit suit dans le même fichier (§ 9 à 15).

## Fait

- `cbd41dc5` : plan court de l'audit (plan à valider).
- `34c90378` : plan visé par le coordinateur, avec ses quatre ajouts.
- `2ab2f238` : audit. Mesures sur toute l'application (§ 9 : jetons, 20 défauts de `native-slop`, contrastes) ; fiches des groupes G1 à G11 (§ 10) ; textes FR et EN (§ 11, dont § 11.2 pour la session VSC-03a) ; 13 leçons communes (§ 12) ; 12 lots pour Cursor (§ 13) ; 9 questions (§ 14). 136 constats : 39 bloquants, 49 importants, 48 de finition ; 102 pour C seule (dont 5 après #488), 34 pour les trois versions.
- `193b54d0` : réponses du chef aux questions 1 à 4 et 6 à 9 (§ 15).

## Vérifié

- `node scripts/verifier-neutre.mjs` : « Aucun nom d'école écrit en dur … 7 exceptions justifiées ».
- `node scripts/verifier-ton.mjs` : « Ton des messages du serveur : rien à signaler ».
- Chaque constat est dans un lot et un seul (script de contrôle, 136 sur 136).
- `origin/feat/mob-ab-c` est à `5719c840` à la fin de l'audit ; `mobile/src` y est identique à `34152830`, la version lue.
- **Pas fait** : captures. L'émulateur du poste servait une autre session et la mémoire libre était de 0,7 Go ; l'audit est fait sur le code (§ 9).
- **Pas fait** : relecture avec les références du chef ; le dossier `references-design` ne contenait que sa note.

## Écarts avec le plan

- Captures remplacées par la lecture du code et des descriptions en mots (prévu par la réponse 4 du chef, § 7).
- Un lot 12 (échelle de texte et d'espaces) ajouté aux lots prévus : la dérive des tailles et des espaces est systémique (§ 9) et touche tous les fichiers ; il passe en dernier.
- Le test `textes-unslop.test.js` lit déjà tout fichier nommé `textes.js`, donc `justificatifs/textes.js` après le rapprochement avec #488 : il échouera sur la clé `erreur` de `main` tant que la correction du § 11.2 n'est pas faite (question 5).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | NativeWind contre la note du skill `expo-design-system` | C reste en NativeWind, exception ; note inchangée | répondue (chef) |
| 2 | Pas de 4 et 12 px, texte à 17 px dans la charte | oui ; qui change `jetons.json` : au coordinateur de le dire | répondue (chef) |
| 3 | Mot de passe après un échec de connexion | gardé, sauf refus des identifiants | répondue (chef) |
| 4 | Format des heures | « 8 h » en français, réglage du téléphone en anglais | répondue (chef) |
| 5 | Où ranger `LigneAbsence.jsx` et `Diagrammes.jsx`, et ordre avec la correction du § 11.2 | proposition : `mobile/src/etudes/` au rapprochement avec #488 | en attente (coordinateur) |
| 6 | Stage ou convention | « stage » pour la déclaration, « convention » pour le document | répondue (chef) |
| 7 | Arabe | après les lots 3 et 7, relu par une personne qui le parle | répondue (chef) |
| 8 | Masculin générique | tournures neutres, sans point médian | répondue (chef) |
| 9 | Couleurs des scènes de personnage | dans `jetons.json`, avec leurs paires de contraste | répondue (chef) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-15 → audit fait et commité, réponses du chef inscrites ; branche à pousser et à relire.
- Les réponses du chef (§ 15) sont à reporter dans `docs/plan/decisions.md` par le coordinateur.
- Les corrections du § 11.2 sont à transmettre à la session VSC-03a.

## Reste à faire, dans l'ordre

1. Relecture de la branche par le coordinateur (skill `relecture-branche`), puis push et PR par le chef.
2. Coordinateur : répondre à la question 5 ; dire qui change la charte (réponses 2 et 9) ; transmettre le § 11.2 à VSC-03a ; reporter le § 15 dans `decisions.md`.
3. Coordinateur : fiches de mission des lots 1 à 12 du § 13 pour l'agent de Cursor, dans l'ordre.
4. Si le chef dépose des références dans `references-design`, relire les fiches avec elles.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-15-audit-ecrans" push -u origin etude/mob-15-audit-ecrans
gh pr create --base main --head etude/mob-15-audit-ecrans --title "MOB-15 : audit de design des écrans de la version C" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-15 (audit de design des écrans de l'application mobile, version C) du chantier MOB,
sur la branche etude/mob-15-audit-ecrans, dans le dossier ..\travaux-planner\mob-15-audit-ecrans.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-15-audit-ecrans.md (plan § 1 à 8, audit § 9 à 15)
et cette fiche (docs/sessions/2026-12-11-etude-mob-15-audit-ecrans.md).
Fait : audit complet de la version C (origin/feat/mob-ab-c, mobile/src identique à 34152830) :
136 constats, 13 leçons communes, 12 lots pour l'agent de Cursor, 9 questions ;
réponses du chef aux questions 1 à 4 et 6 à 9 au § 15.
Reste : relecture par le coordinateur, push et PR par le chef ; question 5 (coordinateur) ;
qui change la charte (réponses 2 et 9) ; § 11.2 à transmettre à la session VSC-03a ;
fiches de mission des lots. Relire les fiches si des références arrivent dans references-design.
Questions en attente : 5 (rangement de LigneAbsence.jsx et Diagrammes.jsx, ordre avec le § 11.2).
Règles : aucun code dans mobile/ ni sur la branche de Cursor ; pas de code hors du plan validé ;
questions avant toute supposition ; fiche de session à jour en fin de session ;
suivi.md non modifié ; jamais de git push ; aucune mention de Claude ni d'IA dans les commits.
```
