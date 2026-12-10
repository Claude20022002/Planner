# Session du 2026-12-10 (midi et après-midi) · MOB-ab-c : démo complète, avenant 4, supports de cours · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session intégratrice de la version C (désignée par le chef le 9 déc., confirmée le 10 déc.) |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor |
| Dernier commit | cette fiche (mise à jour de l'après-midi) ; avant elle `be09307c` |

## Objectif de la session

Montrer C sur l'iPhone du chef avec tout ce qui a été fait, puis suivre ses retours.

## Fait

1. **Lancement local de C** pour l'iPhone : serveur (port 5000), Metro (8081), commandes données au chef. La Debian (`debian@51…`) a été regardée en lecture seule, avec l'accord du chef : elle n'héberge ni Planner ni base ; le chef a décidé de **rester en local**.
2. **Compte de démo** : le n° 763 devient **Hamza BENALI, `hamza.benali@exemple.org`** (décision du chef), mêmes données et même mot de passe (`prive\demo-mobile\compte-demo.md`).
3. **Novembre** : emploi du temps du 2 au 27 nov. transcrit du PDF (`prive\demo-mobile\edt-4a-cyb-novembre-2026.json`), chargé par `edtDemo.js` : 50 séances, 4 jours particuliers ; la plateforme robotique rattachée au campus Stendhal. Sauvegardes de la base avant chaque écriture : `prive\demo-mobile\sauvegardes\`.
4. **Intégration** (en local) : correctif du cache des semaines de Cursor (`db283edf`) accepté (le test mord : 3 échecs sans lui) ; **#468 fusionnée** dans C (`713e0c03`) ; retouches d'intégration (`708b8f04`). Jest 79 suites, 577 tests ; `eslint src` 0 erreur ; `verifier-neutre` propre.
5. **Plan de la démo complète** (`docs/conception/application/mob-ab-c-demo-complete.md`), **validé par le chef**, et son script (`454599b1`) : `backend/demo/demoComplete.js`, `demoCompleteCours.js`, `demoCompleteFichier.js`, test `backend/tests/demo/demoCompleteFichier.test.js` (10 tests). Fichier privé : `prive\demo-mobile\demo-complete.json` (calendrier 2026-2027 transcrit du PDF de la 4A). Lancé deux fois sans doublon : 73 séances terminées (66 présences, 7 absences), 12 camarades, 13 périodes, semestres alignés, 4 examens et convocations, 3 devoirs (2 rendus, 1 noté), 2 questions avec réponse, 1 sondage, 7 sections et 18 supports (6 plans de cours en PDF de portée classe), 14 alertes. Questions de classe et sondages allumés dans la configuration de la base de démo.
6. **Avenant 4** (`docs/conception/application/mob-ab-c-avenant-4.md`), **validé par le chef**, puis § 12 et § 13 sur ses demandes suivantes : lots M1 à M10 pour Cursor, S1 à S6 et D pour Claude.
7. **Cursor** : consigne M0, M1, M2 envoyée à 12 h 16 (agent lancé, pid 35964) ; consigne M9, M10, M8 déposée à 12 h 33 et réponses du chef à 12 h 45, **sans relancer** l'agent.
8. **Liens des supports sur le téléphone** : le serveur signait avec `127.0.0.1`. `backend/.env` (non suivi) a maintenant `S3_ADRESSE_PUBLIQUE=http://192.168.11.106:9000`, l'ancienne valeur en commentaire ; relais `prive\demo-mobile\relais-minio.mjs`. Le chef doit relancer le serveur et le relais.

### Après-midi

9. **Supports de « Mes cours »** : ils ne s'ouvraient pas (le serveur demandait le lien à StudyLib, arrêté). Plan court `docs/conception/application/mob-ab-c-supports-planner.md` (tranche « lecture » de BIB-07), **validé par le chef** puis **amendé et revalidé** (`39f52a4c`, `d5db4d54`, `64ffb31b`). Code `64a25f47` puis `be09307c` : `backend/services/cours/fichierSupport.js` signe par Planner un document de la Bibliothèque de Planner (même cours, ou publié pour toute l'école ; jamais refusé), StudyLib pour un document inconnu ; `ouvrirSupport` l'appelle ; la taille vient de la ligne du document. Test `backend/tests/utils/fichierSupport.test.js` (8 tests ; 4 échouaient avant le code, puis 1 avant l'amendement). Essai réel avec Hamza : **13 documents sur 13** s'ouvrent, PDF entiers.
10. **Ton des messages** (`443c3e2b`) : les bilans des quatre scripts de démo écrivaient « (s) » ; ils passent par `accorder` (`shared/accords.js`) ; `tonMessages.test.js` repasse. Suite serveur : **86 suites, 1 077 tests verts**.
11. **Cursor** : M0 `73759a05`, M1 `e0d226ef`, M2 `971a26a4`, M9 `e0119923`, M10 `77d721ac` et `7ddc1126`, relus et **acceptés** (Jest 82 suites et 587 tests selon ses rapports, puis le test de M10 ; `eslint src` 0 erreur ; `verifier-neutre` OK ; rien hors de `mobile/`). Ses 3 questions de M1 et M2 : oui aux propositions (couleurs de statut du thème, bande bleu nuit du semestre gardée, filière retirée des filtres), transmises à 13 h 42. Son agent (pid 45904) fait M8, puis Q11 (message du coordinateur de 12 h 49).
12. **Réseau de l'école** : le PC est passé à `172.16.23.1` (Wi-Fi de l'école). `backend/.env` (non suivi) : `S3_ADRESSE_PUBLIQUE=http://172.16.23.1:9000`, les deux anciennes valeurs en commentaire. Relais et serveur relancés sur cette adresse ; Metro à relancer par le chef.

## Décisions du chef (10 déc.)

- Rester en local ; Debian abandonnée pour la démo.
- Compte Hamza = le 763 renommé. Novembre ajouté.
- Démo : questions 1 à 7 du plan selon les propositions ; ni quiz ni jeu (QR code de l'enseignant).
- Avenant 4 : questions 1 à 11 selon les propositions ; notes fictives saisies dans Planner pour la démo, récupérées d'Odoo au pilote ; projets : sujet, équipe, encadrant, jalons, livrables, séances d'encadrement ; signet des offres sur le téléphone ; liens de l'école gérés par l'administration ; justificatifs : parcours proposé ; affiche et pièces jointes des événements.
- Retirer les bandes de couleur ; relire les textes avec `unslop`, en gardant « » et ’.
- Supports : un support s'ouvre par Planner si son document est du même cours ou publié pour toute l'école ; une ouverture depuis un cours n'entre pas dans les téléchargements de la Bibliothèque.
- Questions de Cursor sur M1 et M2 : oui aux trois propositions. Démo sur le réseau de l'école.

## État laissé

- `origin/feat/mob-ab-c` est à `569cd3bd` dans le dépôt local (dernière lecture) ; ce qui suit est local, rien poussé par cette session.
- Cursor travaille dans le dossier (M8 en cours, puis Q11).
- `.agents/`, `skills-lock.json` et `backend/.expo/` non suivis : pas de cette session (`backend/.expo/` vient d'un Expo lancé depuis `backend/`).
- `suivi.md` non modifié. Pour le coordinateur : MOB-ab-c en cours ; #468 intégrée dans C ; démo complète chargée ; avenant 4 validé ; M0 à M2, M9, M10 de Cursor acceptés ; **tranche « lecture » de BIB-07 faite sur `feat/mob-ab-c`** (le reste de BIB-07 à la session « BIB ») ; lots serveur S1 à S6 à ouvrir (migrations : numéros à réserver, accord du chef) ; #464 (DOC-03 lot 1) à fusionner pour M4.

## Reste à faire, dans l'ordre

1. Relever les rapports de Cursor sur M8 et Q11 dans `boites\cursor\sortie\` ; relire chaque commit (périmètre, Jest, `eslint src`, `verifier-neutre`, test qui mord).
2. Voir chaque écran sur l'iPhone du chef avec Hamza ; un test par défaut signalé.
3. Démo, suite (D) : énoncés et copies en PDF fictifs pour les devoirs (aperçu de M8).
4. Plans courts puis code des lots serveur : S6 (contrôle de tous les dépôts), S3 (liens de l'école), S1 (fichiers des événements), plan complet VSC-03a (S2, justificatifs), S5 (projets), S4 (notes). Chaque migration : numéro au coordinateur, accord du chef.
5. Rappels au chef : #464 à fusionner (M4) ; lots serveur S1 et S6 de la relecture de #468 (`id_document` dans `versSupport`) ; filtre de `GET /evenements` ; écran de lancement qui casse la build de production (fiche MOB-03) ; jalons de la frise.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

Relance de la démo sur le réseau de l'école (`172.16.23.1`) ; à la maison, remettre `192.168.11.106` ici et dans `backend/.env` :

```powershell
Start-Process powershell -WorkingDirectory "C:\Users\clusa\Desktop\Github Project\travaux-planner\prive\demo-mobile" -ArgumentList '-NoExit','-Command','node relais-minio.mjs 172.16.23.1'
Start-Process powershell -WorkingDirectory "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-ab-c\backend" -ArgumentList '-NoExit','-Command','node server.js'
cd "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-ab-c\mobile"; $env:EXPO_PUBLIC_API_URL="http://172.16.23.1:5000"; $env:REACT_NATIVE_PACKAGER_HOSTNAME="172.16.23.1"; npx expo start --lan -c
```

## Prompt de reprise

> Tu reprends l'intégration de la version C de l'application mobile (MOB-12), en tant qu'intégratrice unique de C. Branche `feat/mob-ab-c`, dossier `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor.
>
> Lis AGENTS.md, CLAUDE.md, `docs/plan/README.md`, `docs/plan/suivi.md`, puis `docs/sessions/2026-12-10-feat-mob-ab-c-demo-complete.md` (cette fiche), `docs/conception/application/mob-ab-c-avenant-4.md` (lots M1 à M10, S1 à S6, D), `docs/conception/application/mob-ab-c-demo-complete.md` et `docs/conception/application/mob-ab-c-supports-planner.md`.
>
> Fait : #468 et le cache de Cursor intégrés ; démo complète chargée pour Hamza (`hamza.benali@exemple.org`, mot de passe dans `prive\demo-mobile\compte-demo.md`) ; avenant 4 validé ; supports de « Mes cours » ouverts par Planner (13 sur 13) ; M0 à M2, M9, M10 de Cursor acceptés ; Cursor sur M8 puis Q11 ; démo sur le réseau de l'école (`172.16.23.1`).
>
> Reste, dans l'ordre : relire M8 et Q11 de Cursor ; suivre les écrans sur l'iPhone du chef ; démo D (copies de devoirs en PDF) ; plans courts et code des lots serveur S6, S3, S1, puis VSC-03a (S2), S5, S4 ; rappels au chef (fiche, § « Reste à faire », point 5).
>
> Règles : pas de code hors d'un plan validé ; questions avant toute supposition ; jamais de `git push` ; aucun co-auteur ni mention d'IA dans les commits ; commiter seulement ses propres fichiers ; fiche de session en fin de session ; `suivi.md` non modifié.
