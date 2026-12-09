# Session du 2026-12-10 · MOB-12a · `feat/mob-version-a`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session Claude Code de Whissy (session de code de la version A) |
| Chantier | MOB (lot 4 du plan [mob-finir-application.md](../conception/application/mob-finir-application.md)) |
| Dossier de travail | `..\travaux-planner\mob-version-a` |
| Dernier commit | `1b4a11c8` (code) ; cette fiche dans le commit suivant |

## Objectif de la session

Commencer le code de la version A selon le plan validé, dans l'ordre du § 9 : d'abord ce qui n'attend pas le socle (style, composants, règles pures `moment.js` et `jours.js` et leurs tests), puis l'écran Maintenant côté étudiant sur les données qui existent. Montrer le rendu sur l'émulateur à chaque écran.

## Plan

[docs/conception/application/mob-version-a.md](../conception/application/mob-version-a.md), **validé le 9 déc.** (commentaire du compte Claude20022002 sur #471, vérifié ce jour). Visa et réponses déjà reportés dans le plan par `b977b3d1` : rien à recommiter.

## Fait

- `d320808c` : règles pures `mobile/src/a/moment.js` (carte du moment de l'étudiant, question 4 : en cours, prochain cours sous 60 min, devoir à 48 h si les devoirs sont ouverts, nouveautés, prochain jour de cours) et `mobile/src/a/jours.js` (bande des sept jours, semaine précédente et suivante), avec leurs tests.
- `db75806c` : `style.js` (échelle de texte, espaces, rayons et durées tirés de la charte ; accent unique de la question 3 : couleur de l'école si elle tient 4,5:1 sur les deux fonds, sinon `bleu` / `bleu-clair`), `textes.js` (espace « a », français et anglais), composants `Appui`, `Carte`, `Pilule`, `GrandChiffre`, `Etats` (squelette, échec, vide, fraîcheur), `CarteSeance`, `BandeJours`, `FilJour`, `CarteMoment`, avec les tests de style (contrastes) et de rendu.
- `1b4a11c8` : écran **Maintenant** côté étudiant (`src/app/(onglets)/index.jsx`, à la place du Tableau) et sa lecture des données `src/a/useMaintenant.js` : copie du téléphone d'abord, puis le réseau ; semaine affichée, prolongée jusqu'à l'horizon du tableau sur la semaine en cours ; nouveautés = annonces non lues puis alertes ; devoirs lus seulement s'ils sont ouverts.

Aucun fichier du socle touché (`api/donnees.js`, `cache.js`, `auth/regles.js`, `appel/*`, `i18n.js`, `backend/`, `shared/`) : seulement leurs lectures.

## Vérifié

- `npm test` dans `mobile/` : **35 suites, 197 tests, tous verts** (dont 5 suites de A : `moment`, `jours`, `style`, `etats`, `maintenant`).
- `npx expo lint` : **0 erreur**, 3 avertissements, tous dans `i18n.js` et déjà présents sur `main`.
- `node scripts/verifier-neutre.mjs` : passe.
- `npx expo export --platform android` (sortie hors du dépôt) : le bundle se construit (5,6 Mo de bytecode Hermes).
- **Pas lancé : le rendu sur l'émulateur.** `mobile/` est encore en **SDK 57** (sur `main` comme sur A) et Expo Go installé est le 58.0.6, qui n'ouvre qu'un projet en SDK 58. La PR #472 (SDK 58) est **encore ouverte**. Je n'ai pas monté la SDK (question 1, décision du chef). Aucune capture ; clair, sombre, 200 % et 320 dp **non vérifiés à l'écran** (seulement par les tests : contrastes des deux thèmes, mise en page qui passe à la ligne).

## Écarts avec le plan

| Écart | Raison |
|---|---|
| `lucide-react-native` pas encore installé (question 2) | l'installer en SDK 57 puis rebaser sur #472 ferait un conflit de `package-lock.json` ; il viendra juste après le rebase, avec le poids de l'APK avant et après. Les composants n'ont pas encore d'icônes |
| Séance passée : tons atténués au lieu d'une opacité réduite (§ 4.2) | une opacité réduite fait tomber le texte sous 4,5:1 ; le mot « terminé » reste |
| Toucher une séance ouvre la page de son cours (`/module/[code]`) | `src/app/seance/[id].jsx` n'est pas encore écrit |
| « Nouveautés » ouvre la page existante `/alertes` (annonces puis alertes) | `src/app/nouveautes.jsx` n'est pas encore écrit |
| Glissé latéral de la bande des jours pas fait (question 6) | les boutons suffisent pour l'instant (le glissé n'est jamais seul) ; il viendra avec `PanResponder` de React Native, sans dépendance |
| Marge sous le contenu lue de `verre/Verre.jsx` | la barre à trois onglets (`_layout.jsx`) n'est pas encore faite : `#472` modifie aussi ce fichier, elle se fera après le rebase |
| Fichier en plus du § 5 : `src/a/useMaintenant.js` (et son test) | garde `index.jsx` sous 200 lignes |
| Textes de A ajoutés par `i18n.addResourceBundle` dans `textes.js` | aucune ligne de branchement dans `i18n.js` n'a été nécessaire (question 16) |
| Carte du moment de l'enseignant (question 5) pas écrite | attend la route et le rôle du lot 2 |

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Pour voir le rendu avant la fusion de #472 : faut-il attendre la fusion, ou Whissy accepte-t-il un **essai local seulement** (un dossier de travail jetable, hors du dépôt, qui fusionne #472 et A, jamais commité) pour lancer Expo Go 58 sur l'émulateur ? | proposition : attendre #472 si elle est fusionnée sous un jour ; sinon l'essai local | à Whissy (et au chef si l'essai local lui paraît toucher la question 1) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-12a → en cours sur `feat/mob-version-a` (PR brouillon #471) ; style, composants et Maintenant étudiant codés ; rendu non vu (SDK 57)
- Chantier MOB : lot 4 ; A attend #472 (SDK 58) pour le rebase et le rendu, puis le lot 1 (absences) et le lot 2 (enseignant)

## Reste à faire, dans l'ordre

1. Après la fusion de #472 : rebaser A sur `main`, `npm install`, `npx expo install lucide-react-native` (poids de l'APK avant et après).
2. Rendu de Maintenant sur l'émulateur `essai_planner` (captures dans le scratchpad, jamais dans le dépôt) : clair, sombre, 200 %, 320 dp ; corriger.
3. Barre à trois onglets (`_layout.jsx`, question 17), puis Mes cours, Moi, pages de la pile (`seance/[id]`, `nouveautes`, réglages, « À l'école »), écrans d'accès (question 15), avec un rendu à chaque écran.
4. Glissé latéral de la bande des jours.
5. Absences après la PR du socle (lot 1) ; enseignant après le lot 2 ; mesures T1 à T5.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-version-a" push origin feat/mob-version-a
```

La PR brouillon #471 existe déjà. La branche attend la relecture de la session de coordination de la version A.

## Prompt de reprise

```text
Tu reprends MOB-12a, la version A de l'application mobile de Planner (test A/B/C, A = Whissy),
chantier MOB, sur la branche feat/mob-version-a, dans le dossier ..\travaux-planner\mob-version-a
(PR brouillon #471). Une autre session Claude coordonne la version A et relit tes commits ; tu ne pousses jamais.
Lis d'abord AGENTS.md, CLAUDE.md, mobile/AGENTS.md (lire la doc de la SDK installée),
le plan validé docs/conception/application/mob-version-a.md, docs/plan/regles-interface.md,
le skill conception-mobile, et cette fiche (docs/sessions/2026-12-10-feat-mob-version-a.md).
Fait : règles pures moment.js et jours.js, style.js, textes.js, composants de mobile/src/a/,
écran Maintenant côté étudiant (index.jsx et useMaintenant.js), tests verts (197), lint sans erreur.
Rien n'a été vu sur l'émulateur : mobile/ est en SDK 57 et Expo Go installé est le 58.
Reste : vérifier si #472 (SDK 58) est fusionnée ; si oui, rebaser A sur main, npm install,
npx expo install lucide-react-native (poids de l'APK avant et après), puis rendu de Maintenant
sur l'émulateur essai_planner (ANDROID_HOME = C:\Users\Z_THINKBOOK\tools\android-sdk ;
npx expo start --android ; serveur local de démonstration joint par 10.0.2.2), en clair, en sombre,
à 200 % et à 320 dp ; captures dans le scratchpad, jamais dans le dépôt. Ensuite, dans l'ordre :
barre à trois onglets, Mes cours, Moi, pages de la pile, écrans d'accès, un rendu à chaque écran.
Si #472 n'est pas fusionnée : ne monte pas la SDK toi-même ; voir la question 1 de cette fiche.
Absences, enseignant et mesures attendent le socle (lots 1 et 2).
Règles : ne pas copier les écrans de la version C ; ne pas toucher au socle (api/donnees.js, cache.js,
auth/regles.js, appel/*, backend/, shared/) ; pas de code hors du plan validé ; fichiers de moins de
300 lignes avec commentaire de rôle, noms en français ; npm test et npx expo lint avant chaque commit ;
git add <fichiers>, jamais git add . ; jamais de git push ; suivi.md non modifié ;
fiche de session en fin de session (skill fin-de-session).
```
