# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (5)

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) ; l'agent de Cursor dans le même dossier |
| Chantier | MOB, bloc D du pilote ; test A/B/C, version C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `e99c7e99` ; cette fiche est le commit suivant |

Suite de la fiche [2026-12-09-feat-mob-ab-c-4.md](2026-12-09-feat-mob-ab-c-4.md).

## Objectif de la session

Le détail d'un cours, après la vue Jour du Planning.

## Plan

Avenant 2, **§ 9 « Détail du cours »** de [mob-ab-c-etude-parcours.md](../conception/application/mob-ab-c-etude-parcours.md), **validé par le chef le 9 déc.** : écran entier (34) ; questions de classe : lire, poser, signaler (35) ; dépôt d'un fichier depuis le téléphone plus tard (36) ; moi le détail, Cursor l'écran des questions (37).

## Fait

| Commit | Par | Contenu |
|---|---|---|
| `d9eedb14`, `29f7b5ab` | Claude | brief du § 9, réponses 34 à 37, validation |
| `d65498a7` | Cursor | écrans Absences, Mes examens, Calendrier, `BlocSalle` (rapport `0255`) : **pas encore relus** |
| `e99c7e99` | Claude | **détail du cours** : route `seance/[id]` (poussée native, retour au glissé) ; en-tête (couleur, statut, report barré), « Cette séance » (date, heures, enseignant, groupe, distanciel, `BlocSalle`, visio en bouton pilule), « À rendre » (quiz et fichier du cours, puce d'échéance, suit `DEVOIRS_ACTIFS` et `DEVOIRS_FICHIER_ACTIFS`), « Supports » (trois derniers, ouverture directe, « Tous les supports »), « Questions de classe » (trois dernières, répondue ou non). Chaque bloc charge seul (squelette, « Réessayer », hors ligne, absent si fonction coupée ou 403/404). Séance retrouvée en mémoire ou dans le cache de sa semaine. `FicheSeance.jsx` retirée ; `ouvrirSupport` partagé avec `cours/[classe].jsx` ; `chargerDevoirsFichier`, `chargerFilsQuestions` |

Messages à Cursor : `0719` (écran des questions, fichiers à lui) et `0727` (appel commité, drapeau `ECRAN_QUESTIONS` à ne pas toucher).

## Vérifié

- `npx jest` : **42 suites, 242 tests verts** (dont `seance-detail.test.js`, 11 tests).
- `npx expo lint` sur les fichiers touchés : rien.
- `node scripts/verifier-neutre.mjs` : conforme. Export Android : 6,5 Mo.
- **Non vérifié** : le rendu sur téléphone (aucun appareil de mon côté) ; la poussée native et le glissé de retour sont à essayer sur iPhone et Android.

## Écarts

- **« À rendre » ne s'affiche pas aujourd'hui** : les deux interrupteurs des devoirs sont éteints (`shared/fonctions.js`, D-1 et COU-02). Pour la même raison, « devoirs sous 48 h » dans Aujourd'hui n'a rien à montrer tant qu'ils restent éteints.
- Les boutons des questions (« Poser », « Toutes ») restent fermés (`ECRAN_QUESTIONS = false`) jusqu'à l'écran de Cursor.
- Devoir « fichier » : affiché avec son échéance et « Dépôt depuis un ordinateur pour l'instant » (réponse 36).

## Au coordinateur

Les points de la fiche 4 restent (SDK 58, conflit avec A sur la connexion, filtre de date des présences, courriel de l'enseignant). En plus : `mobile/_fix_crlf.py` (Cursor) traîne, non suivi ; `mobile/src/etudes/salle.js` a des lignes vides doublées (CRLF abîmé ?) : à voir à la relecture.

## Reste à faire, dans l'ordre

1. Relire Cursor (`b287bf49`, `d65498a7`, puis l'écran des questions) ; ouvrir `ECRAN_QUESTIONS` ; fondre `etudes/textes.js` et `questions/textes.js` dans `i18n.js` ; rubriques Absences, Mes examens, Calendrier.
2. Six icônes animées (Q23).
3. Section 0 de `comparaison-abc.md`, MOB-03, étape 4.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
cd "..\travaux-planner\boites"; .\envoyer.ps1 -Agent cursor -Sujet lis-ta-boite -SansMessage -Dossier mob-ab-c
```

## Prompt de reprise

```text
Tu reprends la version C de l'application mobile de Planner (test A/B/C du pilote), compte du chef Claude20022002,
branche feat/mob-ab-c, dossier ..\travaux-planner\mob-ab-c. Tu n'es pas la coordination.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/conception/application/mob-ab-c-version-c.md,
docs/conception/application/mob-ab-c-etude-parcours.md (avenant 2 validé, § 9 détail du cours validé)
et docs/sessions/2026-12-09-feat-mob-ab-c-5.md.
Fait : socle, onglets, vue Jour, détail du cours (seance/[id]) ; Cursor : MOB-06, lot et écrans Études ; écran des questions de classe en cours chez lui.
Jest 42 suites, 242 tests verts ; bundle Android 6,5 Mo.
Ensuite : 1) lire ..\boites\cursor\sortie\, relire b287bf49, d65498a7 et l'écran des questions avec relecture-branche,
ouvrir ECRAN_QUESTIONS (src/seance/BlocQuestions.jsx), fondre etudes/textes.js et questions/textes.js dans i18n.js,
ajouter les rubriques Absences, Mes examens, Calendrier ; 2) six icônes animées (Q23) ; 3) section 0 de comparaison-abc.md, MOB-03, étape 4.
Propriété : Cursor a src/etudes/**, src/app/etudes/**, src/questions/**, src/app/questions/**, __tests__/etudes-*, __tests__/questions-* ; le reste est à toi.
Skills (.claude/skills) : conception-mobile avant un écran, expo-animation sur brief, expo-data-fetching, react-native-best-practices ;
fin-de-session et relecture-branche en clôture. Questions ouvertes : 8, 11, 15, 16.
Ne touche pas MOB-02, MOB-08, MOB-01, ADM-03, backend/tests/**. Rien de réel dans le dépôt ; node scripts/verifier-neutre.mjs doit passer.
Jamais git push ; git add <fichiers> ; fichiers ≤ 300 lignes ; suivi.md non modifié ; fiche de session en fin de session.
Pièges : CRLF (éditer avec Python, newline=""), « \t » dans un chemin Windows (grep -P '\t'), jq absent (gh --jq),
MSYS_NO_PATHCONV=1 pour git show ref:chemin ; mock minimal de Reanimated sous Jest ; Lucide importé icône par icône ;
chemins absolus pour le dossier temporaire (un chemin relatif a créé un dossier parasite, supprimé).
```
