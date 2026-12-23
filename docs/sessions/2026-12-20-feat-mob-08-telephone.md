# Session du 2026-12-20 · MOB-08 · `feat/mob-08-telephone`

| | |
|---|---|
| Fait par | agent Qoder (assistant de code) |
| Chantier | MOB · application mobile, version C |
| Dossier de travail | `.travaux\mob-08-telephone` |
| Dernier commit | `d0c58420` |

## Objectif de la session

Développer la partie restante de l'issue #508 : étape 4, **MOB-08 « l'appel à la main sans réseau » sur l'application mobile (version C)**, branche `feat/mob-08-telephone` créée depuis `origin/main` (`cd74fbb0`), PR vers `main`. Reprendre sans les réécrire le socle de `origin/feat/mob-08-socle` (`c91d1213` : coffre chiffré, horloge, file de l'appel) et les écrans de `origin/feat/mob-08-ecrans` (`9106e964`), les adapter à la charte et aux composants de la version C, puis ouvrir vers le hors-ligne depuis la fiche de séance sans toucher aux fichiers de navigation partagés réservés à Alexis.

## Plan

- [Conception MOB-08](../conception/application/mob-08-appel-hors-ligne.md), § 4 et § 12 (avenant SQLCipher : `expo-sqlite` avec `useSQLCipher`, clé dans le trousseau, protocole des deux preuves § 12.4).
- Mission [mob-02-mob-08-enseignant.md](../plan/missions/mob-02-mob-08-enseignant.md), étape 4 et périmètre d'écriture.
- Issue GitHub #508 et ses commentaires.
- Relecture indépendante par un sous-agent n'ayant pas écrit le code, avec les skills `relecture-branche` et `securite-droits`.

## Fait

- `2120c842` — socle hors ligne repris (coffre SQLCipher, horloge, règle du lot, identifiants, file), écrans version C (liste et saisie), entrée dans `AccesAppel`, `peutPreparerHorsLigne` sur sept jours, textes FR/EN, `expo-sqlite ~58.0.19` et greffon `useSQLCipher` dans `app.json`, tests des écrans et de l'horloge.
- `d0c58420` — corrections de la relecture : ancrage client du verrou gardé dans le coffre (`ancre_mur`, `ancre_monotone`) et reprise sur l'écart mural après redémarrage ; purge du lot et de la fin au reçu, garde `etat = 'attente'` contre un envoi concurrent, `conclure` hors du `try` réseau ; préparation échue vidée dès la lecture ; relecture après `rafraichir` pour effacer les noms d'un droit retiré ; états d'échec avec « Réessayer » ; refus qui disent quoi faire, retrait de droit sans action de reprise ; plus d'alea `Math.random` ; commentaires de rôle en tête ; tests de `file.js` et du coffre ajoutés.
- Fiche de session et ligne MOB-08 du fichier de module mises à jour (ce commit).

Écarts assumés : `api.js` et les textes hors ligne restent dans `mobile/src/appel/horsLigne/` et `mobile/src/enseignant/textes.js` au lieu de `api/donnees.js` et `i18n.js` (fichiers partagés non touchés) ; les fichiers de navigation `(onglets)/index.jsx`, `semaine.jsx` et `seance/[id].jsx` ne sont pas modifiés (question 1) ; `docs/plan/suivi.md` n'est pas modifié.

## Vérifié

- `npm test` dans `mobile/` : **163 suites / 163 passées, 1296 tests / 1296 passés** (25,1 s).
- `npm test -- appel` : **8 suites, 91 tests passés** (dont `appelHorsLigne.test.js`, `appel-horsLigne-file.test.js`, `appel-horsLigne-coffre.test.js`, `appel-horsLigne-liste.test.js`, `appel-horsLigne-ecran.test.js`, et les tests en ligne `appel.test.js`, `appel-ecran.test.js`, `appel-routes.test.js`).
- `npx expo lint` : **0 erreur, 3 avertissements** (les trois avertissements préexistants de `src/i18n.js`, lignes 1534, 1584, 1591).
- `node scripts/verifier-neutre.mjs` : aucun constat (7 exceptions justifiées).
- `node scripts/verifier-ton.mjs` : aucun constat.
- `node scripts/verifier-sensible.mjs` : aucun constat (5034 fichiers suivis, 8 exceptions justifiées).
- `npm run export:android` : export réussi, bundle Android HBC de 7,8 Mo (8,1 Mo annoncés par Expo) dans `dist-verif` (ignoré par Git) ; ce n'est pas le poids de l'APK.
- `tsc --noEmit` : non applicable, le projet mobile n'a pas de `tsconfig.json`.
- **Preuves téléphone non faites** : aucun appareil branché (`adb devices` vide), aucun émulateur ni AVD configuré (`emulator -list-avds` vide, pas de `~/.android/avd`), pas de dossier `mobile/android` ni d'APK. La sortie de `PRAGMA cipher_version` sur un vrai téléphone et le poids de l'application avant/après restent à mesurer selon le protocole § 12.4.
- **Captures 320 px et droite à gauche non faites** (même cause : pas d'appareil ni d'émulateur) ; les tests de garde couvrent les classes logiques et les libellés accessibles.

## Questions

| N° | Question | Réponse (proposition) | État |
|---|---|---|---|
| 1 | L'entrée vers les appels hors ligne n'existe que dans `AccesAppel`, rendu par `seance/[id].jsx` seulement le jour de la séance (`peutFaireLAppel`). Un enseignant sans séance aujourd'hui ne peut donc ni atteindre la liste ni préparer une séance future. | Accord pour toucher le fichier partagé `seance/[id].jsx` (ou l'accueil/semaine) et afficher l'entrée dès que `peutPreparerHorsLigne(seance)` est vrai, même hors du jour ; en attendant, la liste « À préparer » existe dès qu'un appel du jour est ouvert. | ouverte |
| 2 | Le cycle de vie du compte hors ligne demande `AuthContext` (hors périmètre) : `file.quitter(compte)` / `coffre.purgerCompte` existent mais ne sont pas appelés à la déconnexion, et un démarrage hors ligne sans compte restauré affiche « Reconnectez-vous » et ne lit pas le coffre. | Accord pour modifier `AuthContext` : appeler `quitter(compte)` à la déconnexion volontaire et garder le dernier compte (identifiant et état) pour rouvrir le coffre hors ligne. | ouverte |
| 3 | Preuves téléphone : sortie de `PRAGMA cipher_version` et poids de l'application avant/après non mesurés (aucun appareil, AVD ni APK). | Le chef ou le coordinateur construit un APK prebuild avec `useSQLCipher`, exécute le protocole § 12.4 sur un vrai téléphone et joint les sorties à la PR avant fusion. | ouverte |
| 4 | Captures 320 px et droite à gauche non produites, faute d'appareil ou d'émulateur. | Les faire sur le même essai téléphone que la question 3, ou accepter la couverture par les tests de garde en attendant. | ouverte |
| 5 | L'avenant § 12 nomme `expo-sqlite ~57.0.7`, mais le mobile est sur Expo SDK 58 : `npx expo install` a posé `~58.0.19`. | Garder la version alignée sur le SDK 58 et mettre à jour la note de l'avenant. | ouverte |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-08 → partie téléphone (version C) écrite en local sur `feat/mob-08-telephone` (socle et écrans repris, corrections de relecture faites, 1296 tests verts) ; preuves téléphone, captures et entrée de navigation en attente (questions 1 à 5).
- Chantier MOB : MOB-08 étape 4 prête à relire ; `suivi.md` non modifié ; le reste du chantier inchangé.

## Reste à faire, dans l'ordre

1. Trancher les questions 1 à 5, en priorité l'accès à la liste hors ligne pour préparer une séance future et le cycle du compte hors ligne.
2. Construire un APK prebuild avec SQLCipher, mesurer `PRAGMA cipher_version` et le poids avant/après sur un vrai téléphone, faire les captures 320 px et droite à gauche.
3. Relecture du coordinateur, puis fusion par le chef (jamais par l'agent).
4. Après accord, brancher l'entrée partagée et la purge à la déconnexion dans les fichiers réservés.

## Commandes pour le chef de projet

La branche est poussée et la PR vers `main` est ouverte par l'agent, comme demandé par la mission. Pour rejouer localement :

```powershell
git -C ".travaux\mob-08-telephone" status
git -C ".travaux\mob-08-telephone" push -u origin feat/mob-08-telephone
gh pr view --repo Claude20022002/Planner --head feat/mob-08-telephone
```

## Prompt de reprise

```text
Tu reprends MOB-08 (appel à la main sans réseau, partie téléphone version C) du chantier MOB, sur la branche feat/mob-08-telephone, dans le dossier .travaux\mob-08-telephone.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception docs/conception/application/mob-08-appel-hors-ligne.md (§ 12), la mission docs/plan/missions/mob-02-mob-08-enseignant.md et cette fiche (docs/sessions/2026-12-20-feat-mob-08-telephone.md).
Fait : socle hors ligne (coffre SQLCipher, horloge ancrée, file), écrans liste et saisie version C, entrée AccesAppel, tests ; corrections de relecture (ancrage client, purge, refus, réessai).
Reste : trancher les questions 1 à 5 ; build prebuild/APK avec useSQLCipher et preuves téléphone (PRAGMA cipher_version, poids avant/après) ; captures 320 px et droite à gauche ; relecture du coordinateur ; fusion par le chef.
Questions en attente : 1 entrée de navigation partagée pour préparer sept jours à l'avance ; 2 restauration hors ligne du compte et purge à la déconnexion (AuthContext) ; 3 preuves téléphone non faites ; 4 captures non faites ; 5 version expo-sqlite alignée SDK 58.
Règles : pas de code hors du plan validé ; questions avant toute supposition ; fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push sur main, jamais de --force, jamais de fusion.
```
