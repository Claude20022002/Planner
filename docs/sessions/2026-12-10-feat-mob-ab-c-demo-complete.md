# Session du 2026-12-10 (midi) · MOB-ab-c : démo complète et avenant 4 · `feat/mob-ab-c`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session intégratrice de la version C (désignée par le chef le 9 déc., confirmée le 10 déc.) |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor |
| Dernier commit | cette fiche ; avant elle `721491b3` |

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

## Décisions du chef (10 déc.)

- Rester en local ; Debian abandonnée pour la démo.
- Compte Hamza = le 763 renommé. Novembre ajouté.
- Démo : questions 1 à 7 du plan selon les propositions ; ni quiz ni jeu (QR code de l'enseignant).
- Avenant 4 : questions 1 à 11 selon les propositions ; notes fictives saisies dans Planner pour la démo, récupérées d'Odoo au pilote ; projets : sujet, équipe, encadrant, jalons, livrables, séances d'encadrement ; signet des offres sur le téléphone ; liens de l'école gérés par l'administration ; justificatifs : parcours proposé ; affiche et pièces jointes des événements.
- Retirer les bandes de couleur ; relire les textes avec `unslop`, en gardant « » et ’.

## État laissé

- Le chef a poussé `feat/mob-ab-c` jusqu'à `569cd3bd` pendant la session ; ce qui suit est local (rien poussé par cette session).
- Cursor travaille dans le dossier (M0 à M2, non commités à l'écriture de cette fiche).
- `.agents/` et `skills-lock.json` non suivis : pas de cette session.
- `suivi.md` non modifié. Pour le coordinateur : MOB-ab-c en cours ; #468 intégrée dans C ; démo complète chargée ; avenant 4 validé ; lots serveur S1 à S6 à ouvrir (migrations : numéros à réserver, accord du chef) ; #464 (DOC-03 lot 1) à fusionner pour M4.

## Reste à faire, dans l'ordre

1. Relever les rapports de Cursor (M0, M1, M2) dans `boites\cursor\sortie\` ; relire chaque commit (périmètre, Jest, `eslint src`, `verifier-neutre`, test qui mord) ; puis relancer son agent pour M9, M10, M8 (`.\envoyer.ps1 -Agent cursor -Sujet lis-ta-boite -SansMessage -Dossier mob-ab-c`).
2. Voir chaque écran sur l'iPhone du chef avec Hamza ; un test par défaut signalé.
3. Démo, suite (D) : énoncés et copies en PDF fictifs pour les devoirs (aperçu de M8).
4. Plans courts puis code des lots serveur : S6 (contrôle de tous les dépôts), S3 (liens de l'école), S1 (fichiers des événements), plan complet VSC-03a (S2, justificatifs), S5 (projets), S4 (notes). Chaque migration : numéro au coordinateur, accord du chef.
5. Rappels au chef : #464 à fusionner (M4) ; lots serveur S1 et S6 de la relecture de #468 (`id_document` dans `versSupport`) ; filtre de `GET /evenements` ; écran de lancement qui casse la build de production (fiche MOB-03) ; jalons de la frise.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

Relance de la démo (serveur et relais ; le Metro reste) :

```powershell
Start-Process powershell -WorkingDirectory "C:\Users\clusa\Desktop\Github Project\travaux-planner\prive\demo-mobile" -ArgumentList '-NoExit','-Command','node relais-minio.mjs 192.168.11.106'
Start-Process powershell -WorkingDirectory "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-ab-c\backend" -ArgumentList '-NoExit','-Command','node server.js'
```

## Prompt de reprise

> Tu reprends l'intégration de la version C de l'application mobile (MOB-12), en tant qu'intégratrice unique de C. Branche `feat/mob-ab-c`, dossier `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor.
>
> Lis AGENTS.md, CLAUDE.md, `docs/plan/README.md`, `docs/plan/suivi.md`, puis `docs/sessions/2026-12-10-feat-mob-ab-c-demo-complete.md` (cette fiche), `docs/conception/application/mob-ab-c-avenant-4.md` (lots M1 à M10, S1 à S6, D) et `docs/conception/application/mob-ab-c-demo-complete.md`.
>
> Fait : #468 et le cache de Cursor intégrés ; démo complète chargée pour Hamza (`hamza.benali@exemple.org`, mot de passe dans `prive\demo-mobile\compte-demo.md`) ; avenant 4 validé ; Cursor sur M0 à M2, puis M9, M10, M8 dans sa boîte.
>
> Reste, dans l'ordre : relire les commits de Cursor et le relancer pour M9, M10, M8 ; suivre les écrans sur l'iPhone du chef ; démo D (copies de devoirs en PDF) ; plans courts et code des lots serveur S6, S3, S1, puis VSC-03a (S2), S5, S4 ; rappels au chef (fiche, § « Reste à faire », point 5).
>
> Règles : pas de code hors d'un plan validé ; questions avant toute supposition ; jamais de `git push` ; aucun co-auteur ni mention d'IA dans les commits ; commiter seulement ses propres fichiers ; fiche de session en fin de session ; `suivi.md` non modifié.
