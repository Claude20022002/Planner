# MOB · Bilan de l'application mobile au 22 décembre 2026

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · feuille de route [MOB-13](../application/mob-finir-application.md) |
| Branche | `etude/mob-bilan`, depuis `origin/main` `71a07faf` (22 déc., après #596) |
| Rédigé par | le coordinateur (session Claude), le 22 déc. 2026, en lecture seule : aucun code |
| Question du chef | l'application mobile est-elle finie ? sinon, que reste-t-il ? |

## 1. Réponse courte

**Non.** La version C est sur `main` depuis le 19 déc. (#457). L'**étudiant** y est presque complet. L'**enseignant** a sa semaine et l'appel en ligne (#544). Ce n'est pas encore une version qu'on peut publier, pour quatre raisons :

1. **Les notifications ne peuvent pas arriver sur une construction autonome.** `mobile/app.json` n'a ni identifiant de projet EAS ni fichier Firebase, et `mobile/src/push.js:46-47` rend `null` faute de `projectId`. Le critère de MOB-01 (« notification reçue ») ne peut donc pas passer.
2. **Aucune preuve sur un vrai téléphone n'est écrite dans la recette.** L'essai du 17 et du 18 déc. a produit deux correctifs (#558), mais la feuille d'essai est restée sur une branche (`feat/mob-01-essai-telephone`, 8 déc.). Le mode avion de MOB-06 et de MOB-09, le scan d'appel et la notification ne sont prouvés nulle part.
3. **EP-3 n'est pas mesuré.** Le téléphone de référence n'est pas choisi, et l'ouverture à froid n'a aucun chiffre : la mesure de MOB-03 a été reportée le 9 déc. jusqu'à ce que l'application soit finie.
4. **L'enseignant n'est pas « complet »** au sens du plan MOB-13 (question 6 : D3 plus l'appel sans réseau). L'appel sans réseau (#579) attend la preuve du chiffrement sur le téléphone du chef et l'essai d'une nuit.

À cela s'ajoute la **distribution**, qui n'a pas de plan : la fonction de publication sur Google Play reste à écrire (§ 6).

## 2. Ce qui a été vérifié sur `origin/main`

Dossier de travail propre `travaux-planner\mob-bilan`, `npm ci` sur le verrou de `main`.

| Contrôle | Résultat |
|---|---|
| Suite Jest de `mobile/` | **158 suites, 1 229 tests** : 1 228 passés au premier passage. Le seul échec, `formulaires-erreurs.test.js` (« idée : toutes les erreurs d'un coup »), dépasse le délai de 30 s sous charge (cache de transformation froid, poste chargé). Relancée seule, la suite passe (12 sur 12). C'est un test **instable**, pas une régression. |
| Lint de la CI (`npx eslint src`) | **0 erreur, 3 avertissements** (`src/i18n.js`, `changeLanguage`). `npx eslint .` signale 5 438 `no-undef` dans `__tests__/`, `jest.config.js`, `outils/` et `scripts/` : ce sont les globales de Jest et de Node, hors du périmètre de la CI. |
| Construction du paquet (`expo export --platform android`) | **réussie** : paquet Hermes de 7,9 Mo, 20 Mo avec les ressources. |
| `expo prebuild --platform android` | **réussi**. Sur SDK 58, le prebuild crée lui-même `drawable/splashscreen_logo.xml` (transparent). La panne de construction notée le 9 déc. (`mob-03-ouverture.md`, § 4) ne se reproduit plus. `fix/mob-03-image-lancement` n'apporte plus que l'image et le fond blanc. |
| Poids de l'APK (relevé du 20 déc., release arm64) | **45,5 Mio** sur `main` (`34c58887`) ; **52,1 Mio** avec #579 (+6,65 Mio, surtout SQLCipher). Aucun budget de poids n'est fixé pour l'application : EP-19 ne vise que le site. |
| Rôles reçus | `etudiant` et `enseignant` (`mobile/src/auth/regles.js:7`). Tous les autres rôles sont refusés. |
| Langues | français et anglais (`src/i18n.js:1535-1584`). **Pas d'arabe** : le lot 11 attend une personne qui lit l'arabe (réponse 7 du chef, 12 déc.). |
| Interrupteurs (`shared/fonctions.js`) | devoirs, devoirs à fichier, justificatifs et quiz dans l'application : **éteints** (choix du chef du 18 déc. : « APK de l'essai tel quel »). |
| Notifications | jeton Expo demandé seulement avec un `projectId` EAS (`src/push.js:46-48`) ; `app.json` n'en a pas, et aucun `googleServicesFile`. |

Le fichier du module, [MOB-application.md](../../plan/modules/MOB-application.md), est **en retard sur `main`**. Sa table dit MOB-07 « codée », MOB-09 « codée », MOB-11 « PR à ouvrir », et « l'application refuse tout rôle autre qu'étudiant ». Les lignes MOB-12 à MOB-17 manquent. `suivi.md` porte aussi des états anciens (MOB-08 « à faire », MOB-09 « PR ouverte »). La correction se fait après la fusion de #579, qui modifie le même fichier du module.

## 3. Fonction par fonction

État : **fait** (critère tenu et prouvé), **partiel** (code sur `main`, preuve ou part manquante), **à faire**, **reporté**.

| ID | Fonction | État | Ce qui est sur `main` | Ce qui manque au critère de « terminé » |
|---|---|---|---|---|
| MOB-01 | Essai sur un vrai téléphone | **partiel** | essai du 17 et du 18 déc. sur l'Android du chef (APK `fr.iplanner.app`, `https://iplanner.fr`) ; correctifs icône et barre fusionnés (#558) | feuille d'essai non fusionnée (`feat/mob-01-essai-telephone`, un commit du 8 déc.) ; aucune capture dans la recette ; scan d'appel et notification non prouvés ; la notification est impossible tant que MOB-18 n'est pas fait |
| MOB-02 | Rôle enseignant (D3) | **partiel, presque fait** | serveur `GET /emplois-du-temps/enseignant/moi` (#523) ; rôle, accueil, semaine et appel en ligne (#544, #545) | recette sur téléphone ; bascule vers la version publiée avec E9 d'EDT-09 (Codex, en cours : l'adaptateur `edtEnseignantMobile` reste) |
| MOB-03 | Thème et ouverture en moins de 2 s (EP-3) | **à faire** | méthode écrite (`feat/mob-03-ouverture`, non fusionnée) ; thème de l'école présent | téléphone de référence à choisir ; mesure avant et après ; `fix/mob-03-image-lancement` (image de lancement, plan visé le 16 déc.) sans PR |
| MOB-04 | Trouver son école | **reporté** | — | dépend de PLA-10 |
| MOB-05 | Espace parents | **à faire** | rien : aucun rôle parent, ni sur le site ni sur le serveur (`Users.role` : admin, enseignant, etudiant, personnel) | dépend d'ADM-05, VSC-03, VSC-04, FIN-01 et COM-01 ; étape 6 |
| MOB-06 | Emploi du temps hors ligne | **partiel** | préchargement de 28 jours (#470), « Hors connexion, mis à jour à … » sur Aujourd'hui et Planning | preuve en mode avion sur un téléphone (avec MOB-01) |
| MOB-07 | Adresse de l'API choisie dans l'application | **fait** | #393 (7 déc.), tests et morsures relus | — |
| MOB-08 | Appel à la main sans réseau | **partiel** | serveur, migration 0089 et pilote web (#308) | téléphone : **#579**, corrections acceptées le 21 déc. ; restent `PRAGMA cipher_version` sur le téléphone du chef, l'essai d'une nuit (veille sans redémarrage, risque `HEURE_INCOHERENTE`), les captures à 320 px et de droite à gauche |
| MOB-09 | pdf.js servi par l'application | **partiel** | #384 (10 déc.), essai en mode avion sur l'émulateur | essai en mode avion sur un vrai téléphone |
| MOB-10 | Scolarité et direction sur le téléphone | **à faire** | rien (rôles refusés) | dépend de MOB-02 et COM-01 ; étape 6 |
| MOB-11 | Premier accès et mot de passe oublié dans l'application | **partiel** | #366 (7 déc.) | parcours avec un vrai e-mail sur le téléphone, noté dans la recette |
| MOB-12 | Version C (test A/B/C, puis la version C retenue le 12 déc.) | **fait** | #457 (19 déc.), lots 1 à 13u, codes de refus (#512) | — |
| MOB-13 | Feuille de route « finir l'application » | **partiel** | plan validé (#469) | lots 5 (étude des rôles), 6 (synchronisation avec Odoo, ADM-03b : plan pas écrit) et 7 (pilote) |
| MOB-14 | Démonstration du mobile sur le VPS | **à décider** | plan jamais écrit ; dans les faits, l'essai tourne sur `iplanner.fr` (Debian, 18 déc.) | clore, ou garder pour une instance de démonstration à part |
| MOB-15, 15b | Audit des écrans et charte du téléphone | **fait** | #493, #494 | — |
| MOB-16 | Espace de cours de l'enseignant (façon Classroom) | **à faire** | plan visé le 18 déc. (#559) | lots 1a à 6 ; attend la réponse d'Alexis sur #508 (fichiers de navigation partagés), sans réponse depuis le 19 déc. |
| MOB-17 | Écrans d'accès illustrés | **fait** | #562 | — |

À côté, et déjà sur `main` : justificatifs d'absence (VSC-03a, éteints), résultats et notes (VSC-08), documents (DOC-03, lot C), projets, stages. **Mon stage** dans l'application (STA-05, lot C) attend MOB-16 et l'accord d'Alexis sur `mobile/src/api/donnees.js`. Le **retour sur une séance** a été remplacé par les questionnaires d'évaluation (chef, 17 déc.).

## 4. Branches et PR mobiles encore ouvertes

| PR ou branche | Constat | Proposition |
|---|---|---|
| **#579** `feat/mob-08-telephone` (Alexis) | 9 commits, à jour de `main`, CI verte ; corrections acceptées le 21 déc. | **à fusionner après l'essai sur le téléphone du chef**, comme décidé le 20 déc. |
| **#471** `feat/mob-version-a` (Whissy) | arrêtée le 12 déc. ; 43 commits, 167 de retard sur `main` | **fermer sans fusion, garder la branche** : le test A/B/C est clos par le choix de C |
| **#383** `etude/mob-style-application` (Whissy) | brouillon du 5 déc., 650 commits de retard ; ses questions (§ 8) portaient sur le choix d'un style, tranché par C | **fermer sans fusion, garder la branche** |
| `feat/mob-01-essai-telephone` | feuille d'essai du 8 déc., absente de `main` | **à reprendre** : la mettre à jour avec T1 à T5 et la fusionner au premier essai complet |
| `feat/mob-03-ouverture` | méthode de mesure, absente de `main` | **à reprendre** avec la mesure de MOB-03 |
| `fix/mob-03-image-lancement` | image de lancement ; son fond d'icône (`#FFFFFF`) contredit `main` (`#17395C`, #558) | **à reprendre** : ne garder que l'image de lancement, en PR courte |
| `feat/mob-02-code`, `feat/mob-02-appel`, `feat/mob-08-socle`, `feat/mob-08-ecrans` (8 déc.) | premiers essais d'Alexis, remplacés par #544 et #579 | **abandonner** (branches gardées tant que #579 n'est pas fusionnée) |
| `etude/mob-renouveau-ui`, `etude/mob-odoo-hestim` | études sans PR | `mob-odoo-hestim` nourrit ADM-03b ; `mob-renouveau-ui` est dépassée par MOB-15 : à archiver |
| les autres `feat/mob-ab-c-*`, `fix/mob-*`, `doc/mob-*` | contenu déjà sur `main` par squash ; les commits paraissent « non fusionnés » à cause du squash | ménage des branches distantes, au chef |

## 5. Le site et le téléphone, rôle par rôle

| Rôle | Sur le site | Sur le téléphone (`main`) | Écart |
|---|---|---|---|
| **Étudiant** | emploi du temps, cours, annonces, absences, résultats, examens, documents, stages, projets, jeux, notifications, sécurité du compte | tout cela, plus le scan d'appel, l'agenda du téléphone et la lecture hors ligne | devoirs et justificatifs éteints des deux côtés ; double authentification à configurer seulement sur le site ; pas d'arabe dans l'application |
| **Enseignant** | appel, Mes classes, Mes cours, espace de classe (annonces, supports, questions, devoirs), demandes de report, disponibilités, saisie des évaluations, studio des quiz, Mes services | journée, semaine, appel en ligne ; appel sans réseau sur #579 | tout l'espace de cours (MOB-16, lots 1a à 6) ; report et absence depuis la séance (MOB-16, lot 1b) ; saisie des notes d'évaluation et disponibilités : hors de MOB-16, restent au site |
| **Parent** | rien | rien | MOB-05 ; il faut d'abord le rôle et le serveur (ADM-05, VSC-03, VSC-04, FIN-01, COM-01) |
| **Scolarité, direction** | administration complète (rôles métier d'ADM-01) | refusés | MOB-10 (valider un report, absences du jour, prévenir une classe) ; dépend de COM-01 |

## 6. Ce qui bloque une version publiable

Par « version publiable », on entend l'application sur le test interne de Google Play (question 13 de MOB-13), avec des données fictives, pour l'étudiant et l'enseignant.

| N° | Blocage | Pour s'en défaire | Fonction |
|---|---|---|---|
| B1 | Pas de notifications sur une construction | projet EAS (`projectId`), identifiants Firebase Cloud Messaging, clé gardée hors du dépôt, envoi sortant inscrit dans la liste d'EP-13 | **MOB-18** proposée, S, au chef (service tiers) |
| B2 | Aucune preuve sur téléphone dans la recette | un essai complet T1 à T5 (étudiant et enseignant), captures sans donnée réelle ni frappe de mot de passe, mode avion compris (MOB-06, MOB-09, MOB-08) | **MOB-01**, S |
| B3 | EP-3 sans chiffre | choisir le téléphone de référence, mesurer avec la méthode de `feat/mob-03-ouverture` | **MOB-03**, M |
| B4 | Appel sans réseau pas fusionné | preuve du chiffrement et essai d'une nuit, puis fusion de #579 | **MOB-08**, pendant B2 |
| B5 | Aucune distribution prête | compte de développeur Google Play ; clé d'envoi hors du dépôt ; AAB du profil `production` ; fiche « Sécurité des données » et politique de confidentialité relues avant l'envoi (décision du 15 nov.) ; `versionCode` tenu par EAS (`appVersionSource: remote`) | **MOB-19** proposée, M, au chef (compte, clés, légal) |
| B6 | Pas de recette d'accessibilité du téléphone | TalkBack sur les parcours T1 à T5, texte à 200 %, 320 dp, contrastes : aucun contrôle automatique n'existe pour le mobile | **MOB-20** proposée, S |

À trancher, sans que ce soit un blocage technique : l'**arabe** (EP-11 le demande à l'étape 4, et le lot 11 attend un relecteur), le **périmètre de l'enseignant** (MOB-16 avant ou pendant le pilote), et l'**iPhone** (compte Apple, TestFlight).

Le **pilote réel** demande en plus le lot 6 (synchronisation avec Odoo, ADM-03b, plan pas écrit) et l'accord écrit du chef avec la convention de l'école (question 11 de MOB-13). Il ne bloque pas la version publiable sur données fictives.

## 7. Exigences du cahier des charges qui touchent le téléphone

| Exigence | État |
|---|---|
| EP-3, ouverture en moins de 2 s | non mesurée (B3) |
| EP-3, emploi du temps hors ligne | codé (MOB-06) ; preuve sur un téléphone à faire (B2) |
| EP-7, notifications par plages et résumés | pas commencé ; il faut d'abord les notifications (B1) et COM-01 |
| EP-11, contraste AA et trois langues | contraste vérifié lot par lot (MOB-15, 13o) ; français et anglais ; arabe absent ; pas de recette d'accessibilité (B6) |
| EP-13, aucun envoi caché | pdf.js local (MOB-09) ; les notifications ajouteront Expo et Firebase à la liste des envois sortants (B1) ; EXP-10 (mesure d'audience par Matomo hébergé) devra y figurer aussi s'il entre dans l'application |
| EP-18, peu ou pas de connexion | lecture hors ligne, reprise des téléchargements, pièces jointes à l'appui sur données mobiles ; appel sans réseau sur #579 |
| Poids | 45,5 Mio (APK arm64) sans budget fixé ; un AAB sur Google Play réduit le téléchargement réel, à mesurer à la première mise en ligne |

## 8. Fonctions proposées

| ID proposé | Fonction | Taille | Qui décide | Remarque |
|---|---|---|---|---|
| MOB-18 | Notifications sur une construction autonome : projet EAS, FCM, envoi sortant listé, test de réception sur un téléphone | S | chef (service tiers, clé) | prérequis de MOB-01 |
| MOB-19 | Publication en test interne de Google Play : compte, clé d'envoi, AAB, fiche « Sécurité des données », politique de confidentialité | M | chef (compte, légal) | après MOB-01 et MOB-18 |
| MOB-20 | Recette d'accessibilité du téléphone (TalkBack, 200 %, 320 dp, contrastes) | S | coordinateur | peut se faire pendant MOB-01 |
| — | Mise à jour de `MOB-application.md` et des lignes MOB de `suivi.md` | S | coordinateur | après la fusion de #579 |
| — | Test instable `formulaires-erreurs.test.js` (délai de 30 s sous charge) | S | coordinateur | correctif court avec son test |

Ordre proposé avant les décisions du § 9 : MOB-18, puis l'essai complet (MOB-01, avec #579 et MOB-20), puis MOB-03, puis MOB-19. MOB-16 avance en parallèle dès qu'Alexis répond sur #508.

## 9. Décisions du chef (22 déc., réponses inscrites à 15 h 29, outil de questions)

1. **Notifications** : la première version publiable part **sans notifications**. MOB-18 est gardée pour plus tard ; le critère de MOB-01 ne compte pas la notification reçue pour cette version, et B1 n'est plus un blocage.
2. **Enseignant** : semaine, journée, appel en ligne et appel sans réseau (#579), comme la question 6 de MOB-13. MOB-16 vient pendant le pilote.
3. **Arabe** : après la première version, quand un relecteur est trouvé, avant la fin du pilote.
4. **#471 et #383** : fermées sans fusion, branches gardées.
5. **Téléphone de référence** : l'Android du chef pour la première mesure de MOB-03 ; un Android d'entrée de gamme devient la référence d'EP-3 avant le pilote.
6. **iPhone** : Android seul d'abord ; iOS après le pilote Android.
7. **MOB-14** : close, couverte par l'installation d'essai.

Ce qui bloque encore la version publiable, dans l'ordre : l'essai complet (MOB-01, avec #579 et MOB-20), la mesure de MOB-03, puis la publication (MOB-19).
