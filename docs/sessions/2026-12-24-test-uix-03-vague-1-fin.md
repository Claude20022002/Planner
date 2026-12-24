# Session du 2026-12-24 · UIX-03 · `test/uix-03-vague-1-fin`

| | |
|---|---|
| Fait par | Équipe 7, Interface (Claude, session de Cursor) |
| Chantier | UIX |
| Dossier de travail | `..\travaux-planner\uix-03-vague-1-fin` |
| Dernier commit avant la fiche | `06b49104` (PR #662, ouverte par la coordination de Cursor) |

## Objectif de la session

Finir la vague 1 d'UIX-03 après #633, avec le feu vert de la coordination de Cursor (13 h 19). Trois étapes : (d) Mes notifications en rtl, le § 11 du plan, puis le relevé de la vague 2 pour visa. En plus : le relevé des `secondaryAction` qui cassent en rtl.

## Plan

[docs/conception/interface/uix-03-axe-parcours.md](../conception/interface/uix-03-axe-parcours.md) : § 4 (vagues), § 11 (écart `verifierAxe` accepté), § 12 (règle de propriété de la nuit), § 13 (relevé de la vague 2, visé).

## Fait

- `42dd6e9a` : (d) Mes notifications. La ligne est extraite dans `components/notifications/LigneNotification.jsx` : liseré `border-inline-start`, alignement `start` (RI-41), noms des boutons « Ouvrir : <titre> » et « Marquer comme lu : <titre> » (WCAG 2.4.6). Clés en fr et en en, et `i18n/notifs.ar.js` (la page n'avait pas d'arabe). Écart accepté par la coordination : les actions ne passent plus par `secondaryAction`, que MUI place par `right`. Test `ligneNotification.test.js`, rendu en arabe sous `dir="rtl"`.
- `dd67f34f` : le § 11 accepte la fonction commune `verifierAxe`.
- `1d54d719` : le § 13, relevé de la vague 2 sur `bcc2ce20`.
- `d5602bc7` : le visa de la coordination de Cursor inscrit en tête du § 13.
- `052f15e6` : fusion d'`origin/main`, sans conflit.
- `06b49104` : [uix-03-secondaryaction-rtl.md](../conception/interface/uix-03-secondaryaction-rtl.md), relevé sans code des quatre autres `secondaryAction` (appel ; espace de la classe).

## Vérifié

- `ligneNotification.test.js` : 3/3 passent sous le verrou (14 h 23, puis 14 h 29 après la fusion). Un premier essai avait échoué (1 test sur 3) : le test interdisait des valeurs physiques que MUI écrit dans ses styles de base. Je l'ai corrigé pour vérifier que le `sx` les remplace.
- `node scripts/verifier-neutre.mjs` et le contrôle des secrets passent à chaque commit.
- Pas lancés : les parcours Playwright (`entreRoles`) et le build. La CI de #662 les passe.
- Le relevé du § 13 lit les parcours. Il ne mesure aucune page.
- Pas de base jetable : 6,1 Go libres à 13 h 19, en attente du feu vert.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Greffon rtl pour Emotion (corrigerait tous les `secondaryAction` d'un coup) ? | Non (chef, 24 déc. après-midi) : pas de greffon, un correctif par ligne, chacun avec son test rendu sous `dir="rtl"`. | tranchée |
| 2 | Propriétaires de `VerificationSurprise.jsx`, `BibliothequeDialog.jsx`, `LigneSupport.jsx`, `OngletAppel.jsx` pour le correctif rtl | à confirmer par la coordination | ouverte |
| Q-U2 | Reprendre les maquettes de #632 sur le plan UIX-14 (E1 à E6) | oui (chef, vers 10 h 20), après la fusion de #652 | en attente de #652 |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : UIX-03 → vague 1 finie sauf pages 1 à 3 (après E3, #653 et #654), PR #662 ouverte ; vague 2 visée, pas commencée.
- Dossier `uix-03-vague-1-fin` : `frontend/node_modules` est une jonction vers le dépôt principal. La retirer avant `git worktree remove`.

## Reste à faire, dans l'ordre

1. Fusionner #662 une fois verte (le chef ou la coordination de Cursor, par délégation).
2. Vague 2 sur une branche neuve depuis `origin/main`, après la fusion, dans l'ordre du § 13 (1 à 12, puis les compléments des audits partiels). Base jetable `DB_PORT=3314` seulement au feu vert de la coordination, et jamais sous 3 Go libres. Une page par commit, `verifierAxe`, le verrou de tests pour chaque parcours.
3. Pages 1 à 3 et EDT mensuel : après la remise d'E3, avec la règle du § 12.
4. Q-U2 : maquettes de #632 sur le plan UIX-14, une par commit, après la fusion de #652.
5. Correctifs rtl des quatre `secondaryAction`, un par ligne avec son test rtl (décision du chef : pas de greffon), chez leurs propriétaires une fois la question 2 réglée.

## Prompt de reprise

> Tu es l'équipe 7, Interface (UI/UX) de Planner. Lis AGENTS.md, puis docs/plan/modules/UIX-interface.md, la charte (docs/plan/missions/uix-10-charte-commune.md), le plan docs/conception/interface/uix-03-axe-parcours.md (§ 11 à 13) et docs/conception/interface/uix-03-secondaryaction-rtl.md. La vague 1 d'UIX-03 est finie, sauf les pages 1 à 3 (emploi du temps), qui attendent la remise d'E3 (#653, #654). PR #662 (`test/uix-03-vague-1-fin`) : vérifie qu'elle est fusionnée. Sinon, attends. Ensuite, la vague 2 se fait sur une branche neuve depuis origin/main, dans l'ordre du § 13, visé par la coordination de Cursor : une page par commit, un appel à `verifierAxe` d'outils.cjs, le correctif dans le même commit. Une page qui appartient à une autre équipe reçoit un `test.fixme`, et le constat part au coordinateur. La base jetable DB_PORT=3314 ne se crée qu'au feu vert de la coordination, et jamais sous 3 Go libres (relève la place avant). Prends le verrou de tests (`..\travaux-planner\verrou-tests.txt`, heure lue par `date +%H:%M`) avant tout parcours, et retire-le après. Q-U2 (accepté par le chef) : reprendre les maquettes de #632 sur le plan UIX-14 (E1 à E6), une par commit, seulement après la fusion de #652. Le chef a refusé le greffon rtl pour Emotion : on corrige chaque secondaryAction séparément, avec un test rendu sous dir="rtl" sur le modèle de ligneNotification.test.js, une fois son propriétaire confirmé. Pas de code hors du plan validé. Commits locaux, aucun co-auteur, `git add <fichier>`, rien de réel dans le dépôt (`node scripts/verifier-neutre.mjs` avant de remettre). Les SHA vont à la coordination de Cursor.
