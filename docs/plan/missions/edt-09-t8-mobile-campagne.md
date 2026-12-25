# Mission · EDT-09 avenant 2, lot T8 mobile · « Mes disponibilités · <campagne> » dans l'application

| | |
|---|---|
| État | ouverte : plan court seulement ; le code attend T6 (serveur) et T8 web |
| Agent | Claude (Cursor), session neuve |
| Modèle recommandé | Opus : écran d'écriture sur un contrat de serveur qui n'existe pas encore, à tenir aligné avec le web |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; demande du chef du 25 déc. vers 11 h 45 (« plan court au visa de la coordination de Cursor ; le partage de `mobile/src/enseignant/` d'abord ») |
| Module et chantier | [EDT](../modules/EDT-emploi-du-temps.md) · EDT-09, avenant 2 ([edt-09-avenant-videos.md](../../conception/emploi-du-temps/edt-09-avenant-videos.md), branche `etude/edt-09-avenant-videos`, `44398d58`), § 5.4 et § 12 (lot T8) ; partie mobile de l'équipe de Cursor |
| Fonction | T8 mobile : l'enseignant reçoit une campagne de disponibilités et y répond depuis le téléphone, sur le même service que le web · taille M |
| Branche | `etude/edt-09-t8-mobile-plan` (plan), puis `feat/edt-09-t8-mobile` (code), depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\edt-09-t8-mobile` |
| Plan de conception | à écrire : `docs/conception/emploi-du-temps/edt-09-t8-mobile.md` · visé par la coordination de Cursor (taille M, sans migration côté mobile). Ce qui touche au serveur reste à T6 |

## Dépendances

- **T6** (serveur : migration `CampagnesDisponibilites`, `ReponsesCampagne`, colonne `id_campagne`, routes, droits, rappels) : à faire, plan visé par le chef, relu par l'équipe 6. **Aucun code mobile avant que les routes de T6 soient sur `main`.**
- **T8 web** (§ 5.4 sur le site) : le mobile reprend ses textes, ses états et ses refus. Le plan mobile se recale sur le plan de T8 web dès qu'il existe.
- **MOB-23 lot 2** (L1, Mon service, `feat/mob-23-l2-mon-service`) : son onglet Disponibilités est l'entrée naturelle de l'écran de campagne.

## Critère de « terminé » (à préciser dans le plan)

Sur le compte enseignant de la démo, à l'émulateur, avec une campagne lancée sur le serveur de test : la notification ou l'onglet Disponibilités ouvre « Mes disponibilités · <campagne> ». La semaine type s'affiche, et un toucher fait passer un créneau de disponible à indisponible, puis à préféré. Le motif est facultatif, la date limite est visible, et le bouton dit « Envoyer » ou « Mettre à jour » selon le réglage. Après la date limite, ou en mode « une seule réponse », l'écran est en lecture seule et propose « Demander une modification ». Hors réseau, l'écran le dit et rien ne part. Textes en français et en anglais ; tests Jest ; captures à 320 dp et à 200 %, et TalkBack sur la grille de créneaux.

## Partage de `mobile/src/enseignant/` (décision du chef, 25 déc. vers 10 h 40 ; à confirmer avec VS Code)

| Dossier | Lot | Propriétaire |
|---|---|---|
| `seance/` | MOB-16 1b et lot 2 (sur `main`) | fermé : un changement passe par la coordination |
| `service/` | L1, MOB-23 lot 2 | session « MOB-23 mon service enseignant » |
| `supports/`, `questions/` | L2, MOB-16 lots 3 et 4 | session « MOB-16 lots 3 et 4 » |
| `devoirs/`, `projets/` | L4 | session « MOB-16 devoirs et projets » |
| `quiz/`, `formulaires/` | L5 | session « MOB-16 lot 6 quiz mobile » |
| `stages/` | L3 | agent de Cursor (plan) |
| **`campagnes/`** | **T8 mobile** | **cette mission** |

Cette mission peut aussi écrire `mobile/src/app/campagne/` (créé), ses clés de `mobile/src/i18n.js` et ses tests. Elle **ne touche pas** `enseignant/service/` : le lien depuis l'onglet Disponibilités, une ligne environ, sera demandé à L1 ou ajouté après la fusion de L1, par accord. Elle ne touche pas non plus `mobile/src/semaine/` ni `backend/`.

## Ce qui est déjà décidé

- § 2 de l'avenant 2 (réponses V1 à V10 du chef, 25 déc.) et § 5.4 : web d'abord, puis le mobile, sur le même service.
- Les trois états d'un créneau : disponible, indisponible, préféré. Le motif est facultatif et ne contient pas de nom d'étudiant.
- Rien ne s'écrit hors ligne (MOB-16, réponse 5).
- Une campagne d'essai (V10) se voit seulement chez le planificateur : l'enseignant ne la reçoit pas.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : EDT-09 avenant 2, lot T8 mobile (« Mes disponibilités · <campagne> » dans
l'application), PLAN COURT SEULEMENT.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, puis ta fiche docs/plan/missions/edt-09-t8-mobile-campagne.md
(branche doc/coordination-cursor-2026-12-24) et l'avenant docs/conception/emploi-du-temps/edt-09-avenant-videos.md
(branche origin/etude/edt-09-avenant-videos), § 2, § 5 et § 12.
Lis aussi l'écran Disponibilités du mobile en cours (branche locale feat/mob-23-l2-mon-service, lecture seule)
et mobile/src/enseignant/seance/ pour les conventions.
Crée la branche etude/edt-09-t8-mobile-plan depuis origin/main, dans ..\travaux-planner\edt-09-t8-mobile.
Écris docs/conception/emploi-du-temps/edt-09-t8-mobile.md : écrans, états, contrat attendu de T6 (routes, réponses,
refus), fichiers dans mobile/src/enseignant/campagnes/ et mobile/src/app/campagne/, entrée depuis la notification
et depuis l'onglet Disponibilités, tests, captures, questions (chacune avec sa proposition).
Commite-le seul et envoie son SHA à « Coordination Cursor pour Planner » (SendMessage) pour visa.
Aucun code : T6 (serveur) n'existe pas encore. Pas de Jest ni d'émulateur.
Règles : fiche de session à jour, suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte (plan seul) | — |
