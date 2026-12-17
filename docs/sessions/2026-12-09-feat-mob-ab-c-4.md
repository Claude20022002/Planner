# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (4)

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), avec l'agent de Cursor dans le même dossier |
| Chantier | MOB, bloc D du pilote ; test A/B/C, version C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `98465bd9` ; cette fiche est le commit suivant |

## Objectif de la session

Étudier le parcours complet de l'étudiant demandé par le chef (avenant 2), poser le socle de l'interface, refaire la barre d'onglets, puis la vue Jour du Planning ; confier à Cursor MOB-06 et le lot Études.

## Plan

[mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md) (validé, avenant 1 validé) et **avenant 2** [mob-ab-c-etude-parcours.md](../conception/application/mob-ab-c-etude-parcours.md), **validé par le chef le 9 déc.** (questions 22 à 33 tranchées au § 6).

## Fait

| Commit | Par | Contenu |
|---|---|---|
| `56e9beb3`, `954eba90`, `ab0b2a2a` | Claude | avenant 2 : ce que le serveur sert (§ 2), place de chaque fonction (§ 3), Paper + Tailwind (§ 4), icônes et mouvement (§ 5), réponses du chef, validation |
| `1510634d` | Claude | socle : React Native Paper et NativeWind sur une seule source de jetons (`shared/charte/jetons.json` → `theme.js` → thème Paper et variables Tailwind), Lucide importé icône par icône, haptique coupable dans Compte, `Appui`, `Squelette`, `Icone`, `LigneMenu`, `BoutonCompte` |
| `fd38af3d` | Claude | barre d'onglets Aujourd'hui, Planning, Scanner, Études, Ressources ; Compte par l'avatar en tête d'écran ; rubriques dans `navigation/rubriques.js` |
| `98465bd9` | Claude | **vue Jour du Planning** : bande des six jours de la semaine affichée, détail du jour commun avec la vue Mois (`semaine/DetailJour.jsx`, logique dans `semaine/jour.js`), flèches d'un jour à l'autre sans dimanche ; lit la clé `semaine.<lundi>`, donc marche hors ligne |
| `d6c42366` | Cursor | MOB-06 : préchargement de 28 jours en une requête, heure de mise à jour hors ligne, course à la déconnexion corrigée |
| `7065f709`, `aaa66f34`, `0c55b995` | Cursor | lot Études (logique) : absences bornées par la plus ancienne des 100 présences servies, examens, calendrier de l'année, salle |
| `b287bf49` | Cursor | écrans Absences, Mes examens, Calendrier et `BlocSalle` : **pas encore relus** (aucun rapport dans sa boîte ; il a encore des fichiers `src/etudes/**` modifiés, non commités) |

## Vérifié

- `npx jest` (mobile) : **41 suites, 232 tests, tous verts** (dont `planning-jour.test.js`, `onglets.test.js`, `ui-jetons.test.js`).
- `npx expo lint` : rien sur les fichiers touchés.
- `node scripts/verifier-neutre.mjs` : conforme.
- Export Android : bundle de **6,5 Mo** (9 Mo avant l'import de Lucide icône par icône).
- **Non vérifié** : le rendu sur téléphone de la vue Jour et des onglets (aucun appareil de mon côté).

## Écarts

- Les fonctions sans service côté serveur restent hors de la version C (Q24) : notes, demande de document, messagerie libre, recommandations par IA. L'adresse de l'enseignant n'est pas servie (`monEmploiDuTemps.js`), alors que le chef la veut.
- `i18n.js` dépasse 300 lignes (déjà le cas avant la session).
- `.agents/` et `skills-lock.json` sont dans le dossier, non suivis, d'origine inconnue : non commités.

## Au coordinateur

- SDK 58 dans la version C : A et B (SDK 57) ne sont pas comparables sur l'ouverture et le poids.
- Conflit probable avec A sur `connexion.jsx` et `auth/Formulaire.jsx`.
- Serveur : `GET /api/presences/miennes` rend les 100 dernières présences sans filtre de date ; un filtre éviterait de borner les absences.
- Les convocations ne sont servies qu'à l'administration ; le « bâtiment » d'une salle est le campus.
- Le chef veut le courriel de l'enseignant dans le détail d'un cours : décision de confidentialité et changement du serveur (EDT).
- `suivi.md` non modifié ; identifiant de la fonction toujours à donner (question 8).

## Reste à faire, dans l'ordre

1. Relire le travail de Cursor (`b287bf49` et la suite) avec `relecture-branche` dès son rapport ; fondre `src/etudes/textes.js` dans `i18n.js` ; ajouter Absences, Mes examens, Calendrier à `RUBRIQUES_ETUDES` (et leurs icônes dans `etudes.jsx`).
2. Détail d'un cours (placer `BlocSalle`) ; devoirs à rendre sous 48 h dans Aujourd'hui.
3. Les six icônes animées pour les moments rares (Q23).
4. Constats du chef dans la section 0 de `comparaison-abc.md` ; mesure MOB-03 ; étape 4 (tâches chronométrées, tableau A/B/C).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
cd "..\travaux-planner\mob-ab-c\mobile"; $env:EXPO_PUBLIC_API_URL="http://<ip-du-PC>:5000"; npx expo start -c
```

## Prompt de reprise

```text
Tu reprends la version C de l'application mobile de Planner (test A/B/C du pilote), compte du chef Claude20022002,
branche feat/mob-ab-c, dossier ..\travaux-planner\mob-ab-c. Tu n'es pas la coordination.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, docs/conception/application/mob-ab-c-version-c.md,
docs/conception/application/mob-ab-c-etude-parcours.md (avenant 2 validé : Paper + NativeWind, Lucide, mouvement, onglets)
et docs/sessions/2026-12-09-feat-mob-ab-c-4.md.
Fait : socle de l'interface, onglets Aujourd'hui/Planning/Scanner/Études/Ressources, vue Jour du Planning ; Cursor : MOB-06 et lot Études.
Jest 41 suites, 232 tests verts ; bundle Android 6,5 Mo.
Ensuite : 1) lire ..\boites\cursor\sortie\, relire b287bf49 et la suite avec relecture-branche, fondre src/etudes/textes.js dans i18n.js,
ajouter les rubriques Absences, Mes examens, Calendrier ; 2) détail d'un cours (BlocSalle) et devoirs sous 48 h dans Aujourd'hui ;
3) six icônes animées (Q23) ; 4) section 0 de comparaison-abc.md, MOB-03, étape 4.
Propriété des fichiers : Cursor a src/etudes/**, src/app/etudes/**, __tests__/etudes-* et ses fichiers MOB-06 ; le reste est à toi.
Skills : conception-mobile avant un écran, expo-animation sur brief, expo-data-fetching, react-native-best-practices ;
fin-de-session et relecture-branche en clôture. Questions ouvertes : 8, 11, 15, 16.
Ne touche pas MOB-02, MOB-08, MOB-01, ADM-03, backend/tests/**. Rien de réel dans le dépôt ; node scripts/verifier-neutre.mjs doit passer.
Jamais git push ; git add <fichiers> ; fichiers ≤ 300 lignes ; suivi.md non modifié ; fiche de session en fin de session.
Pièges : CRLF (éditer avec Python, newline=""), « \t » dans un chemin Windows (grep -P '\t'), jq absent (gh --jq),
MSYS_NO_PATHCONV=1 pour git show ref:chemin ; mock minimal de Reanimated sous Jest ; Lucide importé icône par icône (lucide-react-native/icons/<nom>).
```
