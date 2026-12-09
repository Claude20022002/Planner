# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (3)

| | |
|---|---|
| Fait par | Claude Code (Sonnet 5.5 puis Opus 5.5) |
| Chantier | MOB, bloc D du pilote ; test A/B/C, version C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `0aca922f` ; cette fiche est le commit suivant |

## Objectif de la session

Reprendre la version C après validation du plan : noter ce que le chef voit sur `main`, puis traiter sa demande (connexion plus moderne, logo de l'école, ouverture animée) par un avenant au plan.

## Plan

[docs/conception/application/mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md) : validé le 9 déc. ; **avenant 1 (§ 13) validé par le chef le 9 déc.** ; décision de pile au § 14.

## Fait

| Commit | Contenu |
|---|---|
| `3946b960` | réponses du chef aux questions 9, 10, 12, 13, 14 ; section 0 « état de départ » dans `comparaison-abc.md` |
| `605ea727` | avenant 1 (brief `conception-mobile`) et constat du chef sur la connexion |
| `e2db9650`, `2697d7fb` | questions 17 à 21 tranchées, avenant validé |
| `7e7910c6` | `mobile/` en **SDK Expo 58** (montée trouvée dans le dossier, gardée par le chef) ; ajouts pour Jest : `@react-native/jest-preset`, `expo-modules-core`, `react-test-renderer` |
| `697349d1`, `e180eb8b` | corrections du plan : mesures en SDK 58 ; constat faux retiré (l'espacement des lettres vaut 0 par `espace()`) |
| `0aca922f` | ouverture animée et connexion refaite (détail ci-dessous) |

**Ouverture animée** (`mobile/src/intro/`) : logo Planner à l'horloge redessiné depuis le SVG officiel de la charte (`horloge.js`, `LogoPlanner.jsx`) ; `IntroPlanner.jsx` : les pages se soulèvent, se tournent et rebondissent ; les aiguilles font deux tours, dépassent puis se posent ; « pop » du logo ; fondu vers le logo de l'école servi par le serveur, « avec Planner » dessous. Ressorts demandés par le chef (« naturelle, dynamique, ludique, mémorisable »), réglages dans `sequence.js`. 1,84 s, passable d'un appui, rien sous mouvement réduit, une fois par lancement. `IntroLogo.jsx` (école écrite en dur) supprimé. **Connexion** : logo de l'école en tête (sinon son nom, ou Planner seul), titre « Connexion », « avec Planner » en pied ; bouton en pilule pour tous les écrans d'accès. Fond du démarrage natif `#0F1A2B` (`ecran`).

## Vérifié

- `npm test` (mobile) : **32 suites, 181 tests, tous verts**, dont `ouverture.test.js` (minutage, calcul des ressorts, neutralité) et `introPlanner.test.js` (fin à l'heure, appui qui passe).
- `npx expo lint` : aucun avertissement sur les fichiers touchés (trois anciens dans `i18n.js`).
- `node scripts/verifier-neutre.mjs` : conforme. CRLF gardé, aucune tabulation.
- **Non vérifié** : le rendu réel sur téléphone (aucun appareil de mon côté) ; les rotations 3D des pages (`perspective`, `rotateY`) sont à juger sur iPhone et sur Android. Le fond natif ne change qu'avec un build, pas dans Expo Go.

## Écarts

- La montée en SDK 58 n'était pas prévue (le plan disait « aucune dépendance nouvelle ») : décision du chef, § 14. A et B restent en 57.
- `connexion.jsx` et `Formulaire.jsx` sont aussi des fichiers de la version A (Whissy) : conflit probable.
- MOB-06 (préchargement) et MOB-03 (mesure) ne sont pas commencés ; la section 0 de `comparaison-abc.md` n'a que la ligne « Connexion ».
- Aucune consigne déposée à Cursor : il commite dans le même dossier ; un dépôt attend la reprise de MOB-06.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 8 | Identifiant de la fonction | MOB-12, par le coordinateur | ouverte |
| 11 | Protocole commun A/B/C | le coordinateur valide `comparaison-abc.md` | ouverte |
| 15 | Mesure du poids | APK du profil `preview` et octets du premier Tableau | ouverte, proposition suivie |
| 16 | Index des skills | `docs/plan/skills-mobile.md` tel quel | ouverte, proposition suivie |

## Au coordinateur

- SDK 58 dans la version C (choix du chef) : A et B ne sont plus comparables sur l'ouverture et le poids tant qu'ils restent en 57.
- Conflit à venir avec A sur `mobile/src/app/connexion.jsx` et `mobile/src/auth/Formulaire.jsx`.
- `suivi.md` non modifié ; identifiant de la fonction toujours à donner.

## Reste à faire, dans l'ordre

1. Le chef essaie l'ouverture et la connexion sur son téléphone (Expo Go SDK 58) avec un logo téléversé sur le serveur de test ; réglages dans `sequence.js` selon son avis.
2. Le chef note dans la section 0 de `comparaison-abc.md` ce qu'il voit sur le Tableau, la Semaine, en mode avion et à l'ouverture à froid.
3. Étape 2 : MOB-06 (`mobile/src/semaine/prechargement.js`, 28 jours en une requête, tests Jest).
4. Étape 3 seulement si la mesure dépasse 2 s ; étape 4 : parcours, avis, tableau A/B/C.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
cd "..\travaux-planner\mob-ab-c\mobile"; $env:EXPO_PUBLIC_API_URL="http://<ip-du-PC>:5000"; npx expo start -c
```

## Prompt de reprise

```text
Tu reprends la version C de l'application mobile de Planner (test A/B/C du pilote), compte du chef Claude20022002,
branche feat/mob-ab-c, dossier ..\travaux-planner\mob-ab-c. Tu n'es pas la coordination.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/conception/application/mob-ab-c-version-c.md
(plan validé ; avenant 1 § 13 validé ; § 14 : SDK Expo 58 gardée par le chef) et docs/sessions/2026-12-09-feat-mob-ab-c-3.md.
Fait : ouverture animée (mobile/src/intro/, réglages dans sequence.js) et connexion refaite ; Jest 32 suites, 181 tests verts.
Ensuite : 1) avis du chef sur l'animation, vue sur son téléphone, et réglages ; 2) constats du chef dans la section 0 de
docs/recette/comparaison-abc.md ; 3) MOB-06 : préchargement de 28 jours en une requête (semaine/prechargement.js, tests Jest),
à l'ouverture avec réseau et après 15 min au premier plan, cache en clair (réponses 12 à 14) ; 4) MOB-03 seulement si la mesure l'exige.
Skills : conception-mobile avant un écran, expo-animation sur brief, expo-data-fetching (offline-and-cancellation),
react-native-best-practices ; fin-de-session et relecture-branche en clôture. Questions ouvertes : 8, 11, 15, 16.
Cursor commite aussi dans ce dossier : lire ..\boites\cursor\sortie\ à chaque étape, relire avec relecture-branche.
Ne touche pas MOB-02, MOB-08, MOB-01, ADM-03, backend/tests/**. Rien de réel dans le dépôt ; node scripts/verifier-neutre.mjs doit passer.
Jamais git push ; git add <fichiers> ; fichiers ≤ 300 lignes ; suivi.md non modifié ; fiche de session en fin de session.
Pièges : CRLF (éditer avec Python, newline=""), « \t » dans un chemin Windows (grep -P '\t'), jq absent (gh --jq),
MSYS_NO_PATHCONV=1 pour git show ref:chemin ; le mock officiel de Reanimated ne marche pas sous Jest (worklets natifs) : mock minimal.
```
