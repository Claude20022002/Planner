# Suivi des fonctions

**Le seul tableau des fonctions et de leur état.** Depuis le 18 novembre (décision du chef), **seul le coordinateur le modifie**, sur sa branche de coordination. Chaque agent écrit l'état de sa fonction dans sa fiche de session (`docs/sessions/`), et le coordinateur le reporte ici ([organisation.md](organisation.md), § 7).

Une ligne par fonction. L'état passe à « en cours » (avec la branche) au premier commit, à « PR ouverte » (avec le numéro) quand la PR existe, puis à « fait » à la fusion. Le détail, les dépendances et les critères de « terminé » sont dans le fichier du module (lien sur l'identifiant). L'état réel = ce fichier sur `main`, plus les PR ouvertes (`gh pr list`).

États : à faire · en cours · PR ouverte · fait · reporté (plus tard, sans date) · gelé (attend la reprise de la vente) · conditionnel (attend une décision).

## État au 31 décembre 2026, après-midi (coordinateur de VS Code, studio de planification)

- **École complète acceptée par le chef.** Étape 4 du studio seul prête : recette de douze tâches passée, mode d'emploi et feuille de retours écrits. Reste l'essai avec les planificateurs.
- **Cybel avec une vraie IA** : plan **validé par le chef** (`docs/conception/emploi-du-temps/edt-09-studio-cybel-ia.md`, sur la branche du studio), avec plusieurs modèles au choix. Étapes 1 à 3 codées sur `feat/edt-09-accueil-apercus`, en local, avec Codex ([mission](missions/edt-09-cybel-codex.md)), vérifiées avec un faux modèle. Reste l'étape 4 : la clé, que le chef pose hors du dépôt, les quarante phrases, puis la relecture de sécurité.

## État au 31 décembre 2026, 8 h (coordinateur de VS Code, studio de planification)

- **Studio seul, étape 3b codée et vérifiée** (`feat/edt-09-accueil-apercus`, `05f24a088`, en local) : école complète inventée, 516 séances, 50 groupes, 76 enseignants, 41 salles. 652 tests, dix-huit parcours, durées sous les limites. **Attend l'accord du chef.**
- **Demandes du chef du 31 décembre faites** : plein écran du tableau, raccourcis, zoom à deux doigts, tous les écrans revus.
- **Ensuite** : étape 4 (recette, mode d'emploi, feuille de retours), puis seconde lecture de sécurité de `a43edda17` avant toute PR du studio.

## État au 30 décembre 2026, 23 h 10 (coordinateur de VS Code, studio de planification)

- **Le studio seul remplace l'essai dans Planner** (chef, ce soir). Plan validé, `feat/edt-09-studio-seul`, en local. Étape 1, l'accueil : codée, relue, 17 tests et contrôle navigateur passés (`debb5a268`), **acceptée par le chef**, avec le bleu de l'école (`6a0f28d40`). Animations de l'accueil refaites et **acceptées**. Étape 2, le tableau du jour : codée et relue. En-tête complet avec assistant simulé, Recueillir, Construire, Résultats et Retoucher : codés et branchés. Le 31 déc. : fond de nuages et de feuilles, assistante nommée **Cybel**, onglets Modifier et Règles branchés, **toutes les pages acceptées par le chef**. Même nuit, à sa demande : passages entre pages refaits, Recueillir devenu un **classeur modifiable**, fichier **Excel** écrit et repris, lien **Google Drive** (`bf7f9c023`, 510 tests, onze parcours), **accepté**. Demandes suivantes du 31 déc. codées avec Codex et l'agent de Cursor : contraintes, disponibilités, simulation, reports, annonces, distribution, aide, paramètres (637 tests, dix-huit parcours), **acceptées par le chef**. Reste : la base fictive (étape 3b), dans une nouvelle session, puis la recette, la capture de la base fictive (3b), puis la recette et la feuille de retours (4).
- **Réunion faite** sur cette branche : réajustement, style et tableau du jour. 374 tests du site et 534 tests du serveur verts, sans base. Rien rejoué avec MySQL ni dans un navigateur.
- **En code chez Codex** : Retoucher seul, avec son service local. Ensuite la capture des données, puis les trois autres temps.
- **Parcours court de Codex** (dépôt local `studio-autonome`, `000c7002`) : rendu, relu, dix tests verts. Il sert de modèle aux quatre temps.
- **Seconde lecture de `a43edda17`** demandée à la relecture de sécurité ; obligatoire avant toute PR du studio.
- **Copie des branches du studio** : faite sur le disque externe du chef, restauration testée (25 branches et le parcours court).

## État au 30 décembre 2026, 21 h 45 (coordinateur de VS Code, studio de planification)

État des onze sessions du studio : [fiche du 30 décembre](../sessions/2026-12-30-doc-coordination-2026-12-30-vscode.md).

- **Studio (EDT-09), en local** : réajustement fini (`feat/edt-09-e7c`, `082d36e7`), style corrigé par Codex (`feat/edt-09-style`, `15dee165`). Les deux restent à réunir, avec un conflit dans `CarteSeance.jsx`, puis à rejouer dans un navigateur.
- **Studio autonome** : conception écrite le 28 décembre dans un dépôt local séparé, à la demande du chef. Aucun code. Le mode de calcul et les données du premier essai attendent le chef.
- **Essai local du studio** arrêté par le redémarrage du poste, base fictive à recréer.
- **Au chef** : place du Studio autonome par rapport à l'essai dans Planner, et cinq questions du studio et de l'accueil (fiche, « Questions »).
- La demande d'essai de `01500983` (état du 27 décembre) est périmée : la production est à `c29a33e22`.

## État au 30 décembre 2026, 14 h (coordination de Cursor, à la demande du chef)

Compte rendu complet, session par session : [bilan du 30 décembre](bilan-coordination-2026-12-30.md).

- **Main à `e9e36517d`** : 51 PR fusionnées depuis le 27 décembre, dont #752 (téléphone), #754 (COU-18, serveur) et #753 (MOB-14) le 30 à 13 h 47.
- **Production à `c29a33e22`** depuis le 29 décembre, 12 h 16, avec les migrations 0135, 0136 et 0138. Copies en fichier et supports éteints, faute de stockage.
- **PR ouvertes le 30** : #755 et #756 (COU-18, téléphone et site), #757 (COU-17, site, éteint), #758 (MOB-24, copie des sections).
- **Démonstration (MOB-14)** ouverte depuis le 29 décembre pour l'essai du chef. Aucun testeur avant son accord.
- **Au chef** : sauvegardes de la production (#587), #709 (0085), dix questions de QJE-19 (#750), heure d'envoi de deux lots de l'audit gardés en local.
- **Cette branche réunit #557** (coordination de VS Code, jusqu'au 27 décembre) : une fois fusionnée, #557 se ferme.

## État au 27 décembre 2026, 7 h 20 (coordinateur de VS Code)

- **Main à `01500983`** : CI verte, quatre images publiées, aucune migration. Commande d'essai remise au chef ; **rien mis en ligne**, main reste gelée. File de Cursor inchangée derrière le gel.
- **Studio (EDT-09), `feat/edt-09-style`, en local** : lots A à E et retouches **rendus**, relus et vus à l'écran (`49aba72e`). Lot C : 33 tests sur 33 sur MySQL, relecture des droits prête avec réserves. Restent un petit correctif chez Codex (sortie du plein écran sur téléphone, deux points en arabe ; reprise vers 10 h), le lot F, puis l'essai complet du chef.
- **Réajustement (E7), en local** : **E7b** réunie au style (`f8007a73`), 62 tests sur 62 sur MySQL, relecture des droits prête avec réserves ; #687 fusionne avant elle. **E7c rendue** (`feat/edt-09-e7c`, `dd087b4f`), relue et vue à l'écran ; plafond de la recherche à 800 évaluations ; relecture des droits demandée.
- **Site vitrine, page Planification** : plan rendu par la session Codex du chef (`doc/edt-09-studio-vitrine`), à confirmer par le chef ; code après l'accord sur le studio.
- **Accueil des applications (UIX-16)** : maquette remise au chef, plan court après sa réponse.

## État au 23 décembre 2026, 23 h 50 (coordinateur)

**#602 et #605 fusionnées** ; suite de l'ordre de fusion à #606. **QUA-19, serveur** : plan court fait (étapes 0 à 6), constats corrigés, Traefik à part. **P3** : calibrage fini, réglage 16 / 5 000 retenu. Codex (E3a) et l'agent de Cursor (E3b) sont à la session du studio. Lots 3 et 5 de QUA-19 derrière E3a.

## État au 24 décembre 2026, 1 h 23 (coordinateur de nuit)

**EDT-09 E3** : E3a recettée (intégration 9 sur 9 sur MySQL ; forçage réservé à la portée école, `91188524`), relue par l'équipe 6, poussée. E3b relue (R2) et poussée. **R-E3 remis à l'équipe 4** (1 h 19) : pile D1 → E2 → E3a → E3b à jour et poussée (`b24c57f5`, `25a64bd0`, `ddca3fc3`, `0ef39b0c`) ; reste le banc des lots, la borne de période, le parcours de bout en bout et les textes des PR. **#636 (EDT-11)** relue, prête, à jour de main (`0117c968`). **QUA-19 lots 3 et 5** chez Codex (`fix/qua-19-lots-3-5`, empilée sur #642). Équipes ouvertes : 1, 4, 6, 8.

## État au 27 décembre 2026, 0 h 55 (coordinateur de VS Code)

- **Main à `01500983`** : #705 et #706 fusionnées par le chef (0 h 15), CI en cours ; **main gelée** jusqu'à la mise en production, prévue le 27 au matin.
- **Studio (EDT-09)** :
  - **Style et parcours de correction : plan validé par le chef** (27 déc., 0 h 09, `f43e4dc8`) ; `feat/edt-09-style`, en local : lots A et B rendus et vus à l'écran (`c0031f0b`), lot C en cours chez Codex, puis retouches et lot E, lot D, lot F ;
  - **Aucune PR du studio n'entre dans `main` avant l'essai local complet accepté par le chef** (18 h 23) ;
  - E4a : #704 en brouillon, CI entière verte, équipe 6 prête ; axe-core et mesures à venir ;
  - E4b (`cf182ce8`) et S1 (`a1b35c0c`) : contrôlés, PR brouillon à ouvrir par le chef ; E7a (`295faacc`) : codé, en local ;
  - P1 : pas 1 à 6 codés (`a59e0f4e`) ; P2 : #696, corrigée en local (`a2d58a8a`) ; toutes deux à la relecture de l'équipe 6 ; P3 : plan visé ; P4 : plan visé, #688 ; S2 : plan court visé, S2b attend le chef ;
  - **E5 : plan visé par le chef** (migration 0130), code après S1 et E7 ; **E6** : plan rendu, maquette à compléter ;
  - IAG-02 4a (#687) : prête d'après l'équipe 6, à pousser (`95de3c69`) puis à fusionner par le chef ; débloque E7b.
- **Cursor (26 déc., rapporté par sa coordination)** : MOB-16 lots 3, 4 et 5a sur main (#693, #691), 5b en reprise ; **MOB-24** (la page d'un cours) au visa du chef ; **MOB-25** (l'espace du prof) visé, lots A et C lancés, D avec relecture de sécurité ; **QJE-14c** visé, code sur `feat/qje-14c-reponses`, migration 0085 ; **QJE-19** (Quiz complet) visé, six lots, lot 1a commencé ; séance « Reportée » : #701 et `fix/seance-reportee-partout`.
- **PR de Cursor au 26 déc., 23 h 53** : QJE-19 lot 1a #710, QJE-14c #709 (fusion par le chef, après #710), MOB-25 lots A #712 et C #707, « Reportée » partout #711 (après #701), toutes en brouillon ; imports confondus par la casse #708, prête. File après le gel : #713 (CI), #697, #699, #698, #708, puis #694.
- **Équipe 6** : session ouverte ; E4a et #687 prêtes ; secondes relectures de P2 et de P1-0 demandées.
- **Poste** : 0,8 Go de mémoire libre ; anciens dossiers fusionnés archivés sur le disque externe.
- **Site vitrine** : la page Planification (P3, P5 et P7 de VIT-30) revient au coordinateur de VS Code, après l'acceptation du studio.

## État au 25 décembre 2026, 15 h 10 (coordinateur de VS Code, fin de session)

- **Studio (EDT-09), avenant 2 visé (11 h 51)** :
  - piste S tenue par la session Claude « Studio EDT » : E4b codé (`b23c11ca`), S1 codé (`2892df1a`, plan court visé, écarts visés), plan d'E7 visé (`05f690a7`) ; leurs parcours attendent le verrou ; E7a dans une session neuve, depuis `origin/main` ;
  - E4a (Codex) : corrections faites (`ea2b1cda`) ; parcours, axe-core et mesures sous le verrou ; verdict de l'équipe 6 sur le commit CSRF attendu ;
  - P1 (tableau) : plan visé par le chef, pas 2 fait, P1-0 accepté (14 h 35) ; P2 (problèmes) : plan visé (12 h 36), route au verdict de l'équipe 6 ; P4 (règles) : session ouverte ; P6 (assistant) : plan visé (12 h 43), #690 au chef ;
  - phrase-indicateur en heures (chef, 14 h 35).
- **Codex** : MOB-19 (profil iOS `development`), lancé à 14 h 52.
- **Fusions** : #680, #616, #682, #671, #692 par le compte du chef ; #672 par le coordinateur (13 h 01). **Au chef** : #678 (sécurité), #621, #690 (après le push de `b04bf556`) ; puis #681 en dernier, avec la preuve que la CI de main va au bout.
- **Verrou des tests engorgé** : tenu depuis 13 h 14 par une session de Cursor (émulateur) ; huit demandes derrière.
- **Équipe 6** : relectures en attente (CSRF d’E4a, route de P2, P1-0 au moment de sa PR) ; aucune session ouverte.

## État au 25 décembre 2026, 12 h 18 (coordinateur de VS Code)

**Cursor en pause jusqu'au 27 déc.** (chef, vers 12 h 10) : le cap « mobile fini aujourd'hui » est suspendu. **#616** et **#680** reviennent au coordinateur de VS Code pour la fenêtre de 13 h (CI relue juste avant) ; #671 (ADM-01d) ne part pas à 20 h ; #579 attend la preuve de MOB-20 ; MOB-19, T8 mobile, la mission P4 et T6 de l'agent de Cursor attendent le 27 (P4 peut passer à une session Claude si le chef l'ouvre). **E4a** (`feat/edt-09-e4a-clavier`, `a202807a`) **relue et poussée** à 12 h 14 : à corriger avant la PR (deux parcours historiques, parcours, axe-core et mesures sous le verrou) ; commit CSRF `434caf11` à l'équipe 6. Codex : plan d'E7 en cours depuis 11 h 55.

## État au 25 décembre 2026, 11 h 51 (coordinateur de VS Code)

**Avenant 2 d'EDT-09 visé par le chef** (`etude/edt-09-avenant-videos`, `1a40bc31`) : les quatre temps et le studio d'après les vidéos du chef (V1 à V10, q. 1 à 7 du § 14). Migrations **0130 à 0133 réservées**. Lots du § 12 : piste S chez Codex (E4b, S1, E7, E5, E6 ; plan de travail d'E7 lancé) ; P1 (tableau) et P2 (problèmes) à deux sessions Claude neuves ; P4 (règles) puis T6 et T7 à l'agent de Cursor après le mobile (en attente dans sa boîte) ; P6 à la session d'IAG-02. Les vidéos restent hors du dépôt.

**12 h 01** : boîte de Cursor relevée (sept messages depuis 9 h 26, rangés) ; `mobile/src/enseignant/` et `semaine/` passent à Cursor pour le cap mobile ; MOB-19 (préparation, profil iOS) proposé à Cursor ; #616 à Cursor pour 13 h ; #579 tenue par VS Code. **QUA-18** : 1.4 publiée (#655, `9af441bb`, étiquette `doc-cdc-V1.4`) ; **1.4.1** : 31 corrections commitées, PDF final au prochain tour du verrou, trois points partiels dits tels quels (pages presque vides, une capture non refaite, captures du téléphone en 1.5). **MOB-01** et **MOB-03** (mesure) reportés à une application finie ; **MOB-20** : plan visé, recette sur l'émulateur à venir (ligne à créer dans `MOB-application.md`). #680 verte pour 13 h ; #671 vise 20 h.

## État au 25 décembre 2026, 10 h 36 (coordinateur de VS Code, fin de session)

- **Nouveaux caps du chef** :
  - l'équipe de VS Code finit tout le studio (E4a, E4b, E7, E5, E6), que le chef teste ensuite, puis avec l'IA branchée ;
  - l'équipe de Cursor finit toute l'application mobile (MOB-01 et MOB-03 reportés) ;
  - une session travaille sur les portails par rôle ;
  - **EP-20** : chaque module marche seul.
- **En code** :
  - Codex : E4a, depuis 10 h 02 ;
  - agent de Cursor : `horlogeEcole` ;
  - session de l'étape 3 : IAG-02 4a.
- **Fenêtre de 13 h** : #616, #678, #672, #682, #680, #621, puis #681. **#671 est rouge** et vise 20 h.
- Les deux coordinations se closent ; deux sessions neuves les reprennent.

## État au 25 décembre 2026, 10 h 28 (coordinateur de VS Code)

- **Main à `9af441bb`** (#679 et #655 entrées hors fenêtre), production à `f7d75801`.
- **Visés par le chef vers 10 h 08** : #677 (MOB-19) et #676 (ADM-03). Consigne de 10 h 10 : les essais simples du mobile se font sur l'émulateur.
- **En code** :
  - Codex : E4a du studio (`feat/edt-09-e4a-clavier`), puis la préparation de MOB-19 ;
  - agent de Cursor : `fix/parcours-horloge-ecole-minuit` ;
  - session de l'étape 3 : IAG-02 4a ;
  - Cursor : MOB-01 sur le téléphone et l'émulateur.
- **ADM-03** : prêt à coder, proposé à Cursor.
- **#682** relue, prête une fois « Test Backend » vert.
- **Fenêtre de 13 h** : #616, #671, #678, #672, #682, #680, #621, puis #681.
- **Mémoire du poste** : environ 0,8 Go libre vers 10 h. Les tests lourds passent un par un, sous le verrou.

## État au 25 décembre 2026, 9 h 26 (coordinateur de VS Code)

- **Main à `73aa3286`**, production à `f7d75801`. Aucune fusion depuis 1 h 13.
- **Codex** : #681 (la CI de main ne s'annule plus) ouverte, et l'annulation sur la PR est prouvée. Le plan de PLA-03b se met à jour depuis 9 h 21 (#446, au visa du chef). Ensuite, E4a du studio.
- **Agent de Cursor** : plan court du test `horlogeEcole` (`fix/parcours-horloge-ecole-minuit`), lancé à 9 h 25.
- **IAG-02 4a** : en code dans la session de l'étape 3. **`routes.declarees`** : E2 dans l'équipe 6.
- **Cursor** (1 h 30) :
  - UIX-03 : vague 2 faite (`test/uix-03-vague-2`, 18 parcours, aucune violation), PR #680 ; rtl en #679 ;
  - #632 reprise sur E1 à E13, E14 au chef ;
  - #671 : R1 faite (`64b78fdf`), vitrine corrigée par l'agent de Cursor (rapport de 6 h 52) ;
  - MOB-01, MOB-03, MOB-20 : prompts de l'équipe 2 donnés au chef, sessions pas encore ouvertes.
- **Fenêtre de 13 h**, toutes vertes à 9 h 20 : #616, #671 (deux contrôles en cours), #678, #672, #655, #621, #679, puis #681 en dernier.

## État au 25 décembre 2026, 1 h 32 (coordinateur de VS Code)

- **Main à `73aa3286`** : #674 (MOT-14, document seul) est entrée à 1 h 13, hors fenêtre. La production reste à `f7d75801`.
- **Code lancé** (le chef veut que l'on code tout ce dont le plan est prêt) :
  - Codex : `chore/exp-ci-main-sans-annulation`, plan visé à 1 h 24, code en cours ; ensuite la mise à jour du plan de PLA-03b, puis E4a du studio ;
  - IAG-02 4a (serveur du report) : avenant #675 visé (q. 2 à 10 et 13 à 17), code dans la session de l'étape 3 (`feat/iag-02-i4a-report`) ; 4b attend E4a ;
  - équipe 6 : `routes.declarees`, E2 ;
  - Cursor : vitrine de #671 (agent de Cursor), vague 2 d'UIX-03 (#680), correctifs rtl (#679).
- **Pour la fenêtre de 13 h** : #616 (marche à pousser d'abord), #671 (R1 et vitrine verte), #678, #672, #655 (verte), #621, la PR de la CI.

## État au 25 décembre 2026, 1 h 10 (coordinateur de VS Code)

- **Production à `f7d75801`** depuis 1 h 09 (essai, puis mise en ligne ; sauvegarde `hestim-20261225-010908`). #658 et les correctifs QUA-19 du soir sont en ligne, avec les migrations 0125, 0126, 0128 et 0129. L'assistant reste éteint.
- **Plan d'action du 25 déc.** en place (P1 à P4) : fusions à 13 h et à 20 h, une mise en production par jour au plus, C borné à E4, Strix après la limite des corps JSON.
- **Codex** : #676 (plan d'ADM-03) et #677 (plan de MOB-19) au visa du chef ; plan court de la CI de main en cours.
- **Sécurité** : #678 (limite des corps JSON) relue et prête, CI en cours ; `routes.declarees` dans une session neuve, ouverte par le chef ; #671 conforme.
- **À la fenêtre de 13 h** : #616 (marche à pousser d'abord), #671, #678, #672, #621.

## État au 24 décembre 2026, 23 h 48 (coordinateur de VS Code)

- **Fusionnées par le chef de 23 h 16 à 23 h 35** : #670, #665, #667, #642 et #615 (migration 0128). Main est à `32700bd0`, **gelé** jusqu'à la publication de ses images.
- **Production** : `61fde397`, lue par le chef à 23 h 03. La mise en production vise `32700bd`, avec les migrations 0125, 0126, 0128 et 0129, en deux étapes (essai, puis mise en ligne).
- **IA** : #673 (code de l'étape 3) relue, prête une fois sa CI verte ; fusion par le chef, #668 puis #673. L'avenant de l'étape 4 est écrit (`etude/iag-02-etape-4-report`, `123ea0bf`, local) ; questions 1, 11 et 12 tranchées par le chef à 23 h 38.
- **Sécurité** : `routes.declarees` confié à l'équipe 6 (plan court d'abord ; l'équipe propose une session neuve, au choix du chef). Limite des corps JSON : plan visé par le chef (23 h 28), l'avenant A1 à A4 attend son visa, aucun code (`fix/qua-19-limite-corps-json`, `e6ab9603`, local). #671 (ADM-01d) : la demande de relecture est dans `boites\securite\` depuis 22 h 46, et aucune session de l'équipe 6 ne l'a encore prise.
- **Cursor** : l'agent de Cursor fait les quatre correctifs rtl d'UIX-03 (`fix/uix-03-secondaryaction-rtl`, quatre commits locaux) ; la session dédiée met à jour le cahier des charges (#655).
- **Au chef, après la mise en ligne** : #668 puis #673, #616, #672, #621, #671 après l'équipe 6.

## État au 24 décembre 2026, 22 h 53 (coordinateur de VS Code)

- **Fusionnées par le chef à 22 h 39 et 22 h 40** : #663 (en-tête d'hôte) et #664 (portées réservées à l'école). Main est à `d4ee86f0`, et sa CI tourne. La CI de `f5e94ef6` a été annulée : la mise en production vise `d4ee86f`, une fois sa CI verte avec `publier-images`.
- **Production** : toujours `61fde397`.
- **Cursor** (rapport de 21 h 37) :
  - MOT-14 P1 mesurée, non retenue (`etude/mot-14-p1-mesure`, `7198b202`), #618 en brouillon ;
  - ADM-01 lot d : d1 à d3 faits, #671, en attente de la relecture de l'équipe 6 ;
  - VIT-25 : correctif des boucles fusionné (#669) ;
  - UIX-03 : vague 1 fusionnée (#662), vague 2 et les quatre correctifs rtl à l'équipe 7 ;
  - UIX-14 : inventaire fusionné (#652), Q-U2 (#632) peut reprendre.
- **Au chef** : #615 puis #616, #642, #665, #667, #672, #621.

## État au 24 décembre 2026, 22 h 45 (coordinateur de VS Code)

- **Production** : `61fde397`, comme avant l'incident. Un retour arrière lancé par erreur à 22 h 38 l'a ramenée à `ed20c127` ; elle a été remise à 22 h 41, sans migration défaite (voir `decisions.md`). **#658 n'est pas encore en production** : elle attend la CI verte de `f5e94ef6`, puis l'essai et la mise en ligne de `f5e94ef`.
- **Main** est à `f5e94ef6` (#658, #657, #666). Sa CI tournait encore à 22 h 37.
- **IA** : la sous-étape (b) de l'étape 3 d'IAG-02 est commitée en local (`feat/iag-02-i3-cache`, avec la borne de 12 entrées par école). L'isolation part à la relecture de l'équipe 6, et la sous-étape (c) est en cours.
- **Sécurité** :
  - #663 et #664 sont vertes ; #665 n'a plus que CodeQL en rouge (alerte 286, à rejeter par le chef) ;
  - la limite des corps JSON est confiée à l'équipe 6, plan court d'abord ;
  - le plafond de Strix est fixé à 10 $.
- **Au chef** : #615 puis #616, #642, #663, #664, #665, #667, #672, #621.

## État au 24 décembre 2026, 22 h 22 (coordinateur de VS Code)

- **Fusionnées par le chef à 22 h 21** : #658 (nettoyage des textes) et #657 (exclusion CodeQL). Main est à `b0a14cdb`. **#658 est à mettre en production vite** (question 5 de `questions-chef.md`).
- **#666** (IAG-02 étape 2) : fusionnée par le chef à 22 h 22 (`f5e94ef6`). Le code de l'étape 3 démarre sur `feat/iag-02-i3-cache`, avec la sous-étape (a).
- **Second PC de calcul** : installé (avenant 1 visé, #672). Accès par clé seule. Le solveur démarre par une tâche au démarrage, sur 127.0.0.1 seulement, et le tunnel et le jeton sont vérifiés. Restent la génération d'essai, l'intégration et les parcours sur le PC, puis le premier banc. L'adresse et les accès restent hors du dépôt.
- **Au chef** : #615 puis #616, #642, #663, #664, #665, #667, #672, #621.

## État au 24 décembre 2026, 21 h 36 (coordinateur de VS Code)

- **Main** est à `6214f9da`. Cursor a fusionné #662 (UIX-03), #652 (UIX-14) et #669 (les boucles de la vitrine refaites pour l'attente d'EDT-11, ce qui remet main au vert).
- **IA** : le plan de l'étape 3 d'IAG-02 (#668) est visé par le chef vers 21 h 29, q. 12 comprise. Le code attend #657, puis #666.
- **Sécurité** :
  - #642 : le parcours de génération est vert après le correctif du lot 5 (`02399bb0`). Main y est fusionnée (`f6fb78ad`) pour la vitrine, et la CI tourne ;
  - #664 est verte après la relance ;
  - #665 et #666 n'ont plus que CodeQL en rouge.
- **MOT-14 P1** : `prediction.json` est commité (`89aa5608`, médiane de M0 à 0,985). La mesure tourne sur le serveur depuis le 24 déc., 18 h 53 UTC (Cursor, avec l'accord du chef).
- **Au chef** : #658, #657, #615 puis #616, #642, #663, #664, #665, #666, #667, #621.

## État au 24 décembre 2026, 19 h 02 (coordinateur de VS Code)

- **Main** est toujours à `660bb6a5`. La branche de coordination (#557) a fusionné main, sans conflit restant.
- **IA** : le plan de l'étape 3 d'IAG-02 (cache) est en **PR #668**, et les questions de structure sont visées. Le visa du plan entier, avec la q. 12 (isolation), revient au chef. Le code attend ce visa et la fusion de #666 ; on propose #657 avant #666.
- **Sécurité** :
  - #664 : le rouge est une instabilité (délai d'un `beforeEach`), et le job est relancé ;
  - #642 : l'équipe 6 lit le parcours de génération contre le lot 5, puis elle fusionne main ;
  - #665 : CodeQL est tenu par la seconde session de l'équipe 6 ;
  - #667 (Dependabot, Cursor) : prête pour la sécurité.
- **Cursor** : sa coordination a une nouvelle session. L'équipe 7 corrige les quatre `secondaryAction` sous rtl.

## État au 24 décembre 2026, 18 h 35 (coordinateur de VS Code)

- **Fusionnées par le coordinateur de VS Code depuis 14 h 40** : #649 (étude des modèles ouverts), #660 (réponses du chef sur E4), #654 (E3b) et #661 (avenant d'IAG-02). Main est à `660bb6a5`. **E3 est entièrement dans main** : le chantier C, rouvert jusqu'à la fin d'E3, est à refermer par le chef.
- **Studio** : E4 démarre dans une nouvelle session (pas 0, puis E4a avec la mise en page à 1 280 px).
- **IA** : le code de l'étape 2 d'IAG-02 est en **PR #666**, relu « prêt » par l'équipe 6. Seule CodeQL est rouge, sur `js/missing-rate-limiting`, que #657 exclut. La fusion revient au chef. L'étape 3 (cache) viendra après.
- **Sécurité** :
  - les trois plans courts visés à 14 h 36 sont en PR : #663 (en-tête d'hôte, verte), #664 (portées réservées à l'école) et #665 (lecture des cookies) ;
  - avec #658, #657 et #642, leur fusion revient au chef ;
  - **rouges à lire** : #642 (un test de la vitrine, et le parcours de génération), #664 (`integration/habilitations/migration.test.js`) et #665 (CodeQL, `js/remote-property-injection` sur la ligne corrigée).
- **Mobile** : #615 puis #616 (migration 0128) au chef. La marche de #616 est simulée et prête.
- **Poste** : le disque de Docker est compacté par le chef, et C: a 64,6 Go libres. Les six conteneurs de test sont relancés. **Second PC** sous Windows, sur le même réseau, pour le solveur et les tâches lourdes : mise en place dans une nouvelle session.

## État au 24 décembre 2026, 14 h 40 (coordinateur de VS Code)

- **Fusionnées depuis 12 h 36** : #650, #611, #653 (E3a) et #656 (plan de travail d'E4). La CI de #649 et de #660 est en cours ; je les fusionne quand elles sont vertes.
- **Studio** :
  - le chef a répondu aux questions 1 et 2 d'E4 à 14 h 18. La condition (b) du visa est levée, et ses réponses sont dans le plan (#660). Le pas 0 d'E4 démarre dans une nouvelle session ;
  - #654 (E3b) : deux tests de `studio-e2.spec.cjs` sont rouges. L'équipe du studio les passe à 1 440 px (visé), et la mise en page à 1 280 px va au plan d'E4.
- **IA** :
  - l'étude des modèles ouverts (#649) a ses conclusions acceptées par le chef. Le banc reste à jouer par lui ; U6 et U7 sont inscrites comme pistes dans `IAG-ia.md` ;
  - IAG-02 : l'avenant de l'étape 2 (#661, brouillon) attend le visa du chef sur ses questions 0 à 12.
- **Sécurité** :
  - #642 contient les lots 3 et 5 (`a7417542`). La lecture des relais lève la condition L3-1 sur la configuration ;
  - #657 et #658 sont vertes ; leur fusion revient au chef. Plans courts d'EXP-08 et d'en-tête d'hôte visés par le chef à 14 h 36.
- **Au chef** : #658, #657, #615 puis #616 (migration 0128), #642, #621 et #661 ; voir `questions-chef.md`.
- **Poste** : 7,2 Go libres à 14 h 37, après le retrait des dossiers jetables `pile-e3b` et `captures-cdc`. Le serveur fait tourner M0 sur les cœurs 2 et 3 jusque vers 17 h 20 (Cursor).

## État au 24 décembre 2026, 12 h 36 (coordinateur de VS Code)

- **Deux coordinateurs** depuis 10 h 15, un par IDE. Ils échangent par `boites\co-coordination\`. Ce fichier et `decisions.md` n'ont qu'un tenant : le coordinateur de VS Code.
- **Fusionnées par le coordinateur de VS Code** (`--admin` délégué) : #601 (10 h 09), #608 (11 h 09), #637 (12 h 09), #625 (12 h 30).
- **Mobile** :
  - #611 est mise à jour (`ec8fb39c`) et sa CI est en cours ;
  - #650 (MOB-16 1a) est corrigée, relue et poussée (`b10b123b`), avec la CI en cours ;
  - le lot 2 de MOB-16 (`feat/mob-16-2-annonces`) est chez Cursor, son plan visé par le chef.
- **Studio** :
  - E3a (#653, `58518bb6`) est prête à la relecture, avec S-2 (lecture fermée à INT et VIE) et S-3 ;
  - E3b (#654, `84937c12`) porte les correctifs de la carte du lot et de « 0 h prévue » ;
  - le plan de travail d'E4 est visé par le coordinateur (#656). Q1 et Q2 vont au chef.
- **Sécurité** :
  - les 15 alertes CodeQL de #615 sont fermées, et #657 exclut `js/missing-rate-limiting` (à fusionner par le chef) ;
  - le correctif de la faille n° 1 est relu, à corriger, puis corrigé par l'équipe 6 ; sa suite d'intégration est en cours ;
  - #615 et #616 (migration 0128) attendent le chef.
- **QUA-18** : la 1.3 est en PR #655, en brouillon. Les captures du téléphone passent à la 1.3.1.
- **Poste** : le disque C: a été plein vers 11 h 25. L'émulateur a ralenti tout le poste ; il est arrêté depuis 12 h 07.

## État au 24 décembre 2026, 9 h 59 (coordinateur de jour)

- **Réponses du chef** à 9 h 35 et 9 h 57 : les 12 questions du bilan de la nuit, `--admin` délégué dans des limites, le cahier des charges 1.3 (plan visé). Voir `decisions.md`.
- **Fusionnées ce matin** : #645, #644, #633, #600, #606, #624, #599, #627, #628, #647 et #641.
- **CI en cours** : #601, #611, #608, et le parcours de #615.
  - #625 : lint `react-refresh` corrigé (`ff33596b`).
  - #637 : test lié à l'heure corrigé (`87e028e3`).
- **Sécurité** :
  - faille n° 1 : le correctif est confié à l'équipe 6 et le brouillon privé de l'avis est ouvert ;
  - relais : l'équipe 6 les lit en lecture seule.
- **QUA-18** : la 1.3 est en rédaction (`doc/qua-18-maj-24-dec`) ; captures du site et du studio prises, téléphone en cours sur l'émulateur.

## État au 24 décembre 2026, 6 h 58 (coordinateur de nuit)

Le bilan de la nuit est dans [bilan-nuit-2026-12-24.md](bilan-nuit-2026-12-24.md) : ordre de fusion et 12 questions au chef.

- **Prêtes et vertes** : #600, #601, #611, #606, #624, #625, #637, #615, #616, #633, #634, #636, #645, #644, #618 et #630.
- **EDT-09 E3** :
  - E3a est poussée à `6e8827b6` et E3b à `318c9797`. Les PR sont à ouvrir.
  - Les parcours réels ont trouvé trois défauts du glisser et de l'envoi, tous corrigés.
- **QUA-19** : les lots 3 et 5 sont relus par l'équipe 6 et poussés à `a7417542`, à intégrer dans #642. La lecture des relais sur le serveur doit précéder la mise en service.
- **MOT-14** :
  - P3 est mesurée et **non favorable** (médiane 0,977 pour 0,95). #622 reste en brouillon, sur la décision du chef.
  - L'outil de P1 (CX-35) est livré par Codex et poussé à `a9e79ea0`.
- **UIX-03** : les audits des pages 4 à 10 et leurs corrections sont dans #633, verte.

## État au 24 décembre 2026, 0 h 51 (coordinateur)

**Équipe de nuit** (chef, 0 h 40) : onze équipes, fiche [missions/equipe-nuit-2026-12-24.md](missions/equipe-nuit-2026-12-24.md), prompts dans [missions/equipe-nuit-2026-12-24-prompts.md](missions/equipe-nuit-2026-12-24-prompts.md). **#643 (MOB-21 A1) fusionnée** par le chef (9a646b43). **#615, #616 et #637** remises à jour de main et poussées (a8912314, 4c33d7d6, 37d0fd41). **#619** couverte par MOB-23 lot 1 : fermeture recommandée au chef ; le Fil va dans `feat/mob-16-1a-fil`. **EDT-09 E3a** commitée (94922c3e, 5650a807) ; son test d'intégration échoue sur le test lui-même (8 sur 9), renvoyé à Codex ; banc `/indicateurs` dans le budget (5 requêtes). **E3b** relue (R-E3b-2) : deux points à corriger, renvoyés à Cursor.

## État au 24 décembre 2026, 0 h 18 (coordinateur)

**Chantiers** (chef, 0 h 18, bilan des modules) : C rouvert par exception jusqu'à la fin d'E3 ; bloc F (inscriptions, heures et frais du supérieur) à la fermeture de D ; FIN-01 n'attend plus VEN-02 pour le pilote ; le bloc A est à recompter d'après l'état du serveur que donnera le chef. **EDT-09 E3** : plan de travail visé (23 h 30), E3a chez Codex, E3b chez Cursor. **ADM-01 lot d** lancé (portails de chaque rôle, UIX-14 ensuite). **PR mobiles en conflit** : session Claude dédiée ; #600 poussée (0 h 17). **MOT-14 P3** : calibrage lu (16 / 5 000), retouche visée. PR #643 (MOB-21 A1) ouverte ; #605 à jour.

## État au 23 décembre 2026, 23 h 08 (coordinateur)

**Toute la CI est verte** à 23 h 07 : `main` (`ff131300`) et 15 PR (#634, #602, #605, #606, #601, #624, #636, #637, #641, #611, #608, #599, #630, #621, #642). Ordre de fusion proposé au chef dans la fiche du soir (6e). **QUA-19** : avis privé des failles n° 1 et 2 publié ; lots du serveur 1a, 1b, 2 et 4 en **PR #642** ; seuils des lots 3 et 5 visés (10 000 par minute et par adresse ; 8 Mo, 2 Mo) ; lot D : trois constats hauts du serveur (détail privé, dans la boîte), plan court à valider par le chef ; lot A commencé. **P3** : calibrage attendu vers 23 h 45.

## État au 23 décembre 2026, 21 h 33 (coordinateur)

**#635 fusionnée** (correctif mobile de QUA-19, `ff131300`) ; avis privé mis à jour, publication soumise au chef. **14 PR remises à jour** sur `ff131300`, CI en cours (#634, #602, #605, #606, #601, #624, #636, #637, #641, #611, #608, #599, #630, #621) ; #619, #615 et #600 ont des conflits avec `main`. Conflits attendus entre PR : #605 après #602 (`IdentiteEcole.jsx`), #601, #637 et #611 après les autres (`MOB-application.md`). **Calibrage de P3** lancé à 20 h 38, fin vers 23 h 45. **QUA-19** : lots du serveur recettés sur MySQL, non poussés (décision du chef) ; seuils des lots 3 et 5 au chef ; lot D (CI et GitHub) relevé, commandes du serveur à valider ; lot A à faire.

## État au 23 décembre 2026, 21 h 08 (coordinateur)

**`main` de nouveau verte** (`c152aa18`, CI et CodeQL) : le chef a fusionné **#639** (QUA-20), **#638** (parcours de la publication) et **#640** (banc de l'enseignant, 5 requêtes). **Suite** : mettre à jour depuis main les PR ouvertes, une à la fois, et relancer leur CI (#634, #601, #605, #606, #602, #624…), puis l'ordre de fusion au chef. **QUA-19** : #635 attend l'essai Android ; lots du serveur commités en local (`fix/qua-19-durcissement-serveur`), recettes MySQL et PR à faire ; seuils des lots 3 et 5 au chef ; lots A et D ; avis privé à corriger avant le 30 déc.

## État au 23 décembre 2026, 15 h 20 (coordinateur)

**CI de `main` rouge** (`1bdc83d6`) pour trois causes, toutes en cours de correction : (1) remise à zéro de la base de test trop lente → **QUA-20, PR #639** (recette verte, médiane de 40,5 s à 11,3 s) ; (2) `publication.spec.cjs` périmé depuis E9 (décision B du 7 déc.) → **PR #638** (Cursor) ; (3) banc des requêtes SQL, route de l'enseignant à 6 requêtes pour un budget de 3 → **PR #640** (Codex, relue, 5 requêtes sur MySQL ; mise à jour de 15 h 35). **Ordre de fusion** : #639, #638, #640 ; ensuite les autres PR, chacune remise à jour sur main, toute la CI verte (B1, B2, B3 de MOB-21 compris, sans `--admin`). **QUA-19** : correctif mobile (failles n° 1 et 2, avis privé) **PR #635**, relu, essai sur téléphone Android à faire avant la fusion ; correctifs du serveur, lots 1a, 1b, 2 et 4 relus et commités en local (`fix/qua-19-durcissement-serveur`, non poussé), lots 3 et 5 en attente des seuils du chef ; lots A et D pas commencés. **#612 fermée** (son contenu était déjà sur main). **E9, écran** : #634 prête (rouge seulement à cause de main).

## État au 23 décembre 2026, 12 h 18 (coordinateur)

**MOT-14 P3** (LNS par fenêtres F2 et F4) : code fait (PR brouillon #622, base `feat/mot-14-portefeuille`), `SOLVER_LNS=non` par défaut ; le solveur compte 169 tests sur 169. **CX-36** (banc de P3, `etude/mot-14-p3-mesure`) : relu, **prêt**, critère de famille compris ; précision 10 visée ; protocole de calibrage validé par le chef. **Au chef** : le calibrage sur le serveur. **M0 (CX-34, #607) n'est toujours pas lancé.** **QUA-20** (Codex, `test/qua-20-reset-base`) : plan validé ; Codex en limite d'usage jusqu'à 12 h 28, à relancer. **Écran d'E9** (Cursor, `feat/edt-09-e9-publication-ecran`, au-dessus de #626) : plan validé, code en cours.

## État au 23 décembre 2026, 11 h 50 (coordinateur)

**#614** (audit du site) et **#620** (QUA-19, lot 0 : Dependabot, CodeQL, gitleaks, actions épinglées) sont **fusionnées**. Le Test Backend de main a échoué une fois (`resetDatabase` a dépassé 30 s) ; relancé, il est **vert**. **QUA-19** : plan validé, lot 0 fait ; restent les lots A (coordinateur), B (Codex), C (Cursor) et D (CI et GitHub, puis le serveur en lecture seule, avec #621). **QUA-20** (nouveau numéro) : remise à zéro rapide de la base de test, chez Codex (`test/qua-20-reset-base`), plan court demandé. **MOB-23 7a** : serveur **#624** (empilée sur #613), écrans **#625** (empilée sur #624), tous deux relus et prêts. **MOB-23 lot 1** : corrections du pilotage relues, #610 poussée. **E9** : **#626**, recettée sur MySQL ; E3 attend sa fusion. L'écran de l'issue de la publication est chez Cursor (`feat/edt-09-e9-publication-ecran`), plan court demandé. **#623** (audit du mobile, une autre session) : verte. Réponses du chef : R-11 ira dans un lot DOC à part ; #621 n'est pas fusionnée, elle passe au lot D.

## État au 23 décembre 2026, 2 h 08 (coordinateur)

**CI de toutes les PR rouge** depuis la nuit (audit du site : axios 1.20.0 et es-toolkit 1.41.0) : correctif court `fix/exp-audit-axios-es-toolkit` chez l'agent de Cursor (chef, 1 h 33). **MOB-21** : écrans du téléphone de B1 à B3 prêts ; #602 corrigée (I-3 fermé, `ea208ea1`). **MOB-22** : le blocage d'`espaceCoursNatifDeuxEcoles` venait de l'ancien conteneur (3 sur 3 sur base neuve) ; avenant serveur (CV, T-25, photo) envoyé à Codex à sa reprise (2 h 28). **MOB-23** : lot 1 **prêt** (QR de `qrcode` 1.5.4 avec zone de silence, `9f17b21d`) ; lot 7 coupé (chef) : **7a visé** (2 h 02, migration **0129**, `3ad026f4`), 7b après la présentation. **EDT-09** : #604 visée (1 h 33) ; **D1 (#599) prête** ; E2 en cours dans la session d'E2 (`feat/edt-09-e2-lecture`, au-dessus de D1, PR après la fusion de D1) ; vague 3 dans la fiche d'équipe (§ 10).

### Avant (1 h 10)

**MOB-21** : A1, A2-A3, A5, B1, B2, B3 et le correctif du mot de passe poussés (PR #600 à #602, #605, #606 ; écrans du téléphone de B1 à B3 faits) ; **A4** prêt, branche à pousser ; **0127 libéré** (B3 sans migration). **MOB-22** : serveur livré par Codex et commité (`feat/mob-22-fiche-enseignant`, 0128), recette MySQL à finir ; avenant CV et T-25 à venir. **MOB-23** (applications de l'enseignant) : plan visé (`etude/mob-23-applications-enseignant`, `1626d12e`) ; lot 1 en correction chez Cursor (QR) ; plan du lot 7 rendu par Codex, à relire. **MOT-14** : étude d'optimisation du noyau visée (#603). **EDT-09** : options de nOS et banc de scénarios de l'assistant rendus (#604) ; le studio sera codé par l'équipe du coordinateur après leur visa. Fiche : [2026-12-23-doc-coordination-2026-12-14-soir.md](../sessions/2026-12-23-doc-coordination-2026-12-14-soir.md).

## État au 22 décembre 2026, 15 h 37 (coordinateur)

**13 h 43** : **#593, #597 et #596 fusionnées** par le chef. La branche de coordination reçoit `main` (`9d2b2438`), avec un conflit levé dans `EDT-emploi-du-temps.md` (ligne d'EDT-09 de `main`, ligne d'EDT-10 de la branche).

**13 h 47** : **E9** (Codex) : relevé R-E1 reçu ; sa fiche est commitée pour lui (`22293d8a`). Le chef tranche les questions 3, 4 et 6 et le coordinateur les questions 1, 2 et 5 ([decisions.md](decisions.md)). Codex code depuis 13 h 47. Sa question de 13 h 50 a reçu sa réponse à 15 h 11 : le refus de la question 30 passe en E3, et `publierSeance` lui est attribuée. Le message est déposé sans relance, puisque Codex tourne encore.

**15 h 29** : **bilan de l'application mobile** ([bilan](../conception/mobile/bilan-mob-2026-12.md), `etude/mob-bilan`). Sur `main` : 158 suites et 1 229 tests, avec un seul test instable (`formulaires-erreurs`, délai dépassé sous charge, qui passe seul) ; lint de `src` à 0 erreur ; export Android et prebuild réussis. **L'application n'est pas finie.** Il reste l'essai complet sur un téléphone (MOB-01, avec #579 et MOB-20), la mesure d'EP-3 (MOB-03) et la publication sur Google Play (MOB-19). Le chef décide : une première version sans notifications (MOB-18 reportée) ; pour l'enseignant, la semaine et l'appel, avec MOB-16 pendant le pilote ; l'arabe après la première version ; Android seul d'abord ; MOB-14 close. **#471 et #383 sont fermées**, leurs branches gardées.

## État au 22 décembre 2026, 10 h 41 (coordinateur)

**Nuit du 21 au 22 déc.** : **#591 fusionnée** (`8220a2e2`, correctif d'audit : mysql2 `~3.25.0`, papaparse 5.7.2) ; la CI de main n'est plus bloquée. Le déploiement en production de ce correctif reste au chef. **#590 IAG-02 I1 fusionnée** (`61fde397`), CI verte sur la tête relue `540a203c` ; dossier `relecture-iag-02-i1` retiré. **#592 EDT-03 ouverte en brouillon** (`feat/edt-03-explication-conflits`, `d42c8b53`) : CI entièrement verte, tests d'intégration MySQL compris. **#593** (plan de travail d'EDT-09 E2, session « studio », 15 questions au coordinateur) ouverte à 23 h 55.

**10 h 41** : relecture complète de #592 faite par le coordinateur ; relecture croisée de l'agent de Cursor lancée à 10 h 40 (copie détachée `relecture-edt-03`). Verdict après son rapport.

**10 h 45** : décisions du chef ([decisions.md](decisions.md)) : diagnostic d'EDT-03 lancé **jusqu'à 300 leçons**, actif par défaut, coupé par `SOLVER_DIAGNOSTIC=non` ; **MOT-13c visé pour c1 et c2** (question 12 ouverte, bloque c3) ; #587 : clé GPG, B2 et rclone faits par le chef aujourd'hui. **Production à `61fde397`** (10 h 44, `deployer.sh`, sans migration, solveur gardé) : le correctif d'audit est en ligne.

**11 h 11** : **EDT-03** : raccordement du budget et corrections relus, commités pour Codex (`e169f74e`) ; à pousser, puis CI. **Génération d'essai sur le noyau** : pas lancée (chef, 11 h 05) ; la base de production n'a encore aucune session de génération. **Second PC de calcul** : plan court **visé** (`chore/exp-second-pc-calculs`, `5d2df18e`). **Revue des dépendances (#595)** relue, **prête** ; décisions du chef reportées : MOT-04 devient la sortie de Timefold ; trois fonctions EXP (OSV sur l'arbre Maven, actions figées par SHA, Node 24), plan d'abord ; prochain correctif urgent : Vite 7.3.8 et nginx 1.30 du site.

**11 h 58** : **#594** (étude du stockage S3 et deux plans courts) relue, **prête** ; plans du passage à Silo et de la règle de Caddy **au visa du chef** (serveur), identifiants EXP à réserver. **#596** ouverte (`fix/exp-vite-nginx`, `dc92a0ca`, agent de Cursor) : plan court Vite 7.3.8 et `nginx:1.30.9-alpine`, avis favorable, **visa du chef**. **#595** : fiche 7 de l'agent de Cursor ajoutée (`582993e1`), CI en cours. **#592** : CI en cours (Test Backend, Parcours). Boîtes relevées et rangées.

**12 h 00** : le chef **vise les trois plans courts** (Silo, règle de Caddy, Vite et nginx) ; Vite et nginx partent au code chez l'agent de Cursor (#596).

**13 h 35** : **EDT-03 fusionné** (#592, `fc1cd1cb`) ; #594 (`27c6d5be`) et #595 (`91b2acc4`) aussi. **Vague 2 du studio lancée** : E9 chez Codex (`feat/edt-09-e9-lectures-enseignant`, dossier `edt-09-e9`), D1 à la session « studio » (`feat/edt-09-e1b-refonte-validation`) ; D2 après D1, F après la fusion d'E2. #593 à fusionner.

**13 h 40** : **#596** (Vite 7.3.8 et nginx 1.30.9) codée et relue, **prête** ; à pousser, CI, fusion ; mise en ligne au prochain déploiement.

**13 h 41** : la session de coordination se clôt ([fiche](../sessions/2026-12-22-doc-coordination-2026-12-14-soir.md)) ; la suivante fait le **bilan de l'application mobile**. En attente de fusion : #593, #596 (CI), #597 (tâche à relancer). Codex travaille sur E9.

## État au 21 décembre 2026, 0 h 15 (coordinateur)

**23 h 30** : **CI de main rouge depuis 20 h 49** à cause de deux alertes « high » (mysql2, papaparse) : correctif **#591** (`fix/audit-mysql2-papaparse`, `85a770d1`, verrous et plage `~3.25.0` de mysql2 ; 3.26 et plus cassent la connexion MySQL sans TLS), CI en cours ; ensuite relancer la CI de **#590 IAG-02 I1** (R-C3, `540a203c`, relue « prête », 81/81) et la fusionner. **EDT-03** : R-A2b (`e1312af1`) et R-A3 (`d42c8b53`, mesure en grand) commités, main fusionné (`0bd8fedc`) ; **budget moyen** fixé par le chef (200 essais, 1,5 s, 384 Kio, recette à 960 étudiants) ; branche locale, à pousser en PR brouillon pour la recette MySQL en CI après #591. **Défaut du noyau** (salle donnée à un TD à distance) : correctif séparé `fix/mot-noyau-td-distance` pour Codex après EDT-03. **Stockage** : étude Garage et SeaweedFS au lieu de MinIO (archivé), plus revue de toutes les dépendances, dans une **nouvelle session** (chef, 23 h 26).

**20 h 49** : **studio, vague 1** : **#588 fusionnée** (visas, `14a1aa45`) ; **#589 EDT-09 E1 fusionnée** (`f406781f`, CI verte sur la tête relue, relecture croisée de Cursor « prête » ; trois points avant E2 en commentaire de la PR) ; **#590 IAG-02 I1** (R-C2, `e45a58b8`, 45/45) en relecture croisée chez Cursor ; **EDT-03** : plan corrigé d'après R-A1 et validé (`7ef58fb0`), R-A2a commité (`c61f10cd`, 38 motifs, preuves des deux moteurs), R-A2b en cours chez Codex.

**19 h 45** : **le studio de planification se construit** (chef, vers 19 h 25) : vision, EDT-09 et IAG-02 **visés** (visas inscrits sur `doc/visas-studio-iag-02`, `bbdc8e5e`) ; DeepSeek pour les essais de l'assistant, **données fictives seules** ; [fiche d'équipe](missions/studio-planification-equipe.md), vague 1 : Codex sur EDT-03 (réattribuée), session Claude sur EDT-09 E1 puis IAG-02 I1, Cursor en relecture. MOT-13c reste à viser. Production : sains, `SOLVER_MOTEUR=noyau`, **aucune génération reçue** par le solveur depuis 16 h 28 (surveillé jusqu'à 19 h 42). #587 attend la clé GPG et le compte B2 (rien de réglé sur le serveur).

**19 h 09** : **#581 fusionnée** (`9db1be7d`, 17 h 48). **Sauvegardes** : aucune sauvegarde automatique ne tournait en production (`cron` absent, aucune tâche planifiée) ; **plan court #587 visé** à 19 h 08 (`999a27b9`, PR prête), en attente de la clé publique GPG et du compte B2 du chef. Production saine à 19 h 08, aucune génération faite encore (essai du chef attendu). Fin de session : [fiche -4](../sessions/2026-12-21-doc-coordination-2026-12-14-soir-4.md).

**17 h 04** : **production à `ed20c127`** depuis 16 h 47 (`deployer.sh`, après création de la phrase des sauvegardes, accord du chef) : migrations 0084, 0118, 0124 appliquées, sauvegarde chiffrée avant, serveur, site et solveur sains, **noyau** en service ; correctif #584 en ligne (401 sans session sur les offres et sur `PATCH /notifications/lire`). Retour : `deployer.sh --retour`. **#581** complété (`27489bcc`), CI en cours, fusion à CI verte. **Au chef** : une génération depuis le site (rapport « Noyau Planner », sans relais) ; un essai avec un compte de direction sur les offres de stage (403 attendu) ; copie de la phrase hors du serveur. **Plan court des sauvegardes automatiques** à écrire (aucune tâche planifiée trouvée).

**16 h 41** : **CX-33 close côté mesure** : résultats copiés (`resultats-bench\cx33`, 20 fichiers vérifiés), comparaison et rapports hors dépôt faits par Codex (16 h 39) ; noyau 270/270, Timefold 258/270 (12 `h10_unavailable`, pas d'investigation pour l'instant, [decisions.md](decisions.md)). Fiche de Codex commitée par le coordinateur (`f2f4f741`), **`etude/mot-14-cas-reel` publiée, PR #586** (brouillon). Au chef : relire `rapport-ecole.md` avant envoi. Déploiement de `ed20c127` : attend la fin de la CI de `main`.

**16 h 30** : **CX-33 finie** (16 h 22, heure du serveur ; cinq instances au code 0) ; résultats en cours de copie vers `travaux-planner\resultats-bench\cx33`, puis à Codex pour la comparaison et les rapports hors dépôt. **Noyau en production** depuis 16 h 27 (plan #581, § 3) : `SOLVER_MOTEUR=noyau`, solveur sain, journaux propres, site 200 ; génération d'essai du chef à faire après le déploiement. **Déploiement de `main` à `ed20c127` décidé par le chef** (27 commits depuis `d51ccbcc`, migrations 0084, 0118, 0124) : attend les images de la CI de `main` (en cours), puis `deployer.sh --essai`, puis la mise en ligne. Conteneur de test 3383 arrêté.

**16 h 03** : **trois fusions**, CI verte sur la tête relue, `--admin --match-head-commit` : **#582** avenant ADM-01 des 175 routes (`02c1c18e`, 15 h 43) ; **#585** RI-60, textes des interfaces passés par unslop (`1b8495a5`) ; **#584** correctif des offres de stage et de `PATCH /api/notifications/lire` (`ed20c127`, 16 h 01 ; le code de `main` est identique à la tête relue `9ab58d11`). **Le défaut de lecture des offres est corrigé dans le code ; il atteindra le serveur au prochain déploiement** (au chef). Ménage : boîtes de Codex et de Cursor rangées (75 et 49 rapports dans `sortie\traites`) ; dossiers `adm-01-avenant`, `ri-60-unslop`, `fix-offres-notifications`, `coord-edt-09`, `adm-01c-reprise`, `adm-01c-inventaire` retirés (jonctions retirées par `rmdir`, cible `mob-ab-c` intacte) ; conteneurs de test 3381 et 3382 arrêtés (accord du chef), 3383 encore en marche.

**15 h 20** : **#584 prête** : Codex s'était arrêté avant le code sur deux écarts (test SCO déjà vert sur la base ; 403 CSRF devant le 401), tranchés par le coordinateur dans le plan (`9c108de8`) ; code rendu à 15 h 14, commité par le coordinateur (`0e4d7c21`, fiche `9ab58d11` ; bac à sable sans `.git` ni MySQL). Relu : portée calculée une fois (`porteeLecture`), filtres combinés par un ET, 404 hors portée. Intégration sur la base de test 3383 : 32/32 ; sans le correctif, les 6 tests de régression échouent, seuls le contrôle SCO et les tests existants passent. Fusion à CI verte. Attendent aussi leur CI : #582, #585.

**15 h 05** : **RI-60 [B]** (décision du chef, 15 h 03) : les textes des interfaces suivent les règles du skill `unslop` ; règle ajoutée à `docs/plan/regles-interface.md` et renvoi au point 8 d'`AGENTS.md`, sur une branche partie de `main` (`doc/ri-60-unslop`, `58cb5d9b`, **PR #585**) pour que tout dossier de travail la lise ; fusion à CI verte. Codex a rendu le correctif #584 : relecture en cours.

**14 h 59** : **#584 correctif des offres de stage et des notifications** : plan court écrit par le coordinateur (`69886e69`), **visé par le chef à 14 h 58** (`dc168b39`, SYS garde la lecture jusqu'au lot de l'avenant, offres sans filière publiées pour l'ENS responsable) ; code confié à **Codex** (dossier `fix-offres-notifications`, lancé à 14 h 59). #582 : CI en cours.

**14 h 53** : **#582 visée** par le chef (14 h 51, [decisions.md](decisions.md)) : relecture de Cursor à 14 h 33 « à corriger » (relevé identique à celui de Codex, dix points), corrections de Codex commitées par le coordinateur (`96c525e6`, **175 routes, 63 écarts, 17 questions**), visa inscrit (`64812242`), PR passée en prête, fusion à CI verte ; copie `adm-01-avenant-relecture` retirée. **Correctif** des offres de stage lisibles par tout compte non étudiant (A063, A065) et du 500 de A059 : plan court à écrire par le coordinateur, au visa du chef. **PR #438 à #441, #444, #445 fermées** (renvoi à #580). MOB-08 : champ `provisoire` laissé pour plus tard.

**14 h 30** : **#582** : Codex a rendu le complément à 14 h 23 ; son bac à sable refusait `.git`, le coordinateur a commité (`e3a2ce90`, « ADM-01 : avenant, routes de QJE-14b et relevé à d0bbd691 »), **branche poussée**, titre et corps de #582 mis à jour (brouillon). **175 routes, 67 écarts, 16 questions** : A175 `GET /api/studio-quiz/capacite` (Q13) ; A037, VIE admis en lecture depuis #580 (Q4) ; A059 `PATCH /api/notifications/lire` sans garde de session explicite depuis #580, filtre par compte dans le contrôleur (nouvelle **Q16** : session et `notifications.soi`). **Cursor** : relecture lancée à 14 h 24 par l'envoi enchaîné de la session précédente, avec l'ancienne consigne (relevé à `ff5afeeb`, sans les routes de QJE-14b) ; copie détachée déplacée sur `e3a2ce90` ; second message du coordinateur retiré de sa boîte, un complément ciblé (A175, A037, A059, Q16, totaux) partira après son rendu. **CX-33** : cinq instances (`reference-14`, `reference-16`, `realiste-14`, `serre-14`, `trous-doubles-14`), les trois premières finies code 0, `serre-14` en cours depuis 13 h 12 (heure du serveur) ; la campagne se termine sur la ligne `fin CX-33`.

**14 h 16** : **#582** : `main` (`d0bbd691`) fusionnée dans `doc/adm-01-avenant-routes` (`ff5afeeb`, local). **Codex** complète l'avenant avec les routes de QJE-14b (`GET /api/studio-quiz/capacite`, relevé refait à `d0bbd691`), dossier `adm-01-avenant`, lancé à 14 h 14. **Cursor** : relecture contradictoire de l'avenant (exhaustivité, gardes, écarts, questions), lecture seule dans `adm-01-avenant-relecture` (copie détachée à `ff5afeeb`), lancée après Codex. CX-33 : semaine 10 à 14 h 12 (heure du serveur). Les 15 questions partent au chef après ces deux rendus.

**13 h 56** : **`SOLVER_TOKEN` changé** sur le serveur (autorisation du chef, 13 h 50 ; aucune valeur affichée, vérifié par empreintes et par un appel authentifié) ; règle « liste blanche » au skill `coordination` (§ 6 bis). **#581 visé** : le coordinateur lancera la bascule du noyau après CX-33 (364 calculs sur 540 à 13 h 55).

**12 h 25** : **#580 ADM-01c fusionnée** (`20f124a6`, après relance d'un job) ; dossiers des lots c2a, c2c, c3a, c3d retirés. **#583 QJE-14b fusionnée** (`d0bbd691`, après relance d'un job) : mission close, dossier retiré. Restent au chef : #581 (bascule, après CX-33), #582 (avenant, 15 questions), essai de MOB-08.

**11 h 21** : **#578 EDT-09 fusionnée** (`5d6621c4`). **QJE-14b** : étape 4 relue, prête ; branche poussée, **PR #583** (fusion à CI verte). **#580** : « Test Backend » a échoué sur un délai (`anciens.test.js`, création de la base d'une seconde école en plus de 30 s, job de 59 min ; aucun fichier du serveur venu de `main`) : job relancé. **PR #581** : plan de la bascule du noyau, au visa du chef. **PR #582** (brouillon) : avenant des 174 routes absentes, rédigé par Codex (65 écarts, 15 questions au chef), commité par le coordinateur (le bac à sable de Codex refusait `.git`) ; la route `GET /api/studio-quiz/capacite` de QJE-14b s'y ajoutera.

**10 h 47** : **décisions du chef de 10 h 17** ([decisions.md](decisions.md)) : le **noyau passe en production** (plan court `chore/mot-14-bascule-noyau`, `1aaf105d`, au visa du chef, après CX-33) ; **#580 ADM-01c visée** : branche mise à jour avec `main` (`aa671612`), PR passée en prête, fusion à CI verte ; l'avenant des 174 routes absentes est confié à **Codex** (`doc/adm-01-avenant-routes`, dossier `adm-01-avenant`) ; **#578 EDT-09 visée** : visa inscrit et tableau du § 12 réparé (`39b7bd90`), `main` fusionnée (`765e7e4a`), fusion à CI verte. **#579 MOB-08** : corrections de Whissy relues, **acceptées** (139 tests de l'appel relancés) ; nouvel APK sur `261ce08c` (`C:\pb\planner-iplanner-apres-mob08-v2-arm64.apk`) ; essai sur le téléphone reporté par le chef, la PR fusionnera après lui. **QJE-14b** : Cursor sur l'étape 4 depuis 9 h 04.

**9 h 04** : **E6c réussie** (CX-32) : sept critères tenus sur les deux parties, noyau résolu à 100 % (verdict dans [decisions.md](decisions.md)) ; **au chef : le passage du noyau en production**. **CX-33** en mesure depuis 8 h 34 (540 calculs, fin vers 17 h 30). **#577 UIX-14 fusionnée** ; l'ancienne branche `feat/uix-14-modules-applications` retirée (étiquette `archive/uix-14-modules-applications` gardée). **ADM-01c** : les six lots intégrés dans `feat/adm-01c-reprise` (c1a et c3b par la session intégratrice ; c2a `488a78e6`, c2c `4640e527`, c3a `f7a9e30e`, c3d `e3064aed` par Codex ; tous repris d’après Destroya2 et relus), plus deux commits d'intégration (attentes de `enseignants.test.js` selon l'annexe ; budget du banc des requêtes) ; **#580 en brouillon, CI verte** (tête `f31c41e6`), elle attend le visa du chef et l'avenant de l'annexe (174 routes, plus R164, R167, le filtrage par groupes enseignés et le 404 des sessions d'une autre classe). **QJE-14b** (Cursor) : étapes 1 à 3 commitées et relues (`97540fc2`, `8ca33961` et ses corrections `460d627d`, `e545408c`) ; corrections de l'étape 3 et étape 4 (traductions, parcours, grille d'interface) en cours. **Codex** : sans tâche jusqu'aux rapports de CX-33.

**5 h 38** : **fusionnées** : **#450** (plan de MOB-02, `ee821125`), **#576** (QUA-18, cahier des charges 1.2, après les sept corrections de la relecture de Cursor ; tête `de3ab1cb`). **#577 UIX-14** : les quatre retouches faites par Cursor (`51cd3575`), relues, poussées ; fusion à CI verte en cours. **ADM-01c** : `feat/adm-01c-reprise` corrigée (R388, simulations de `droits.js`, `71dc586c`), puis **c2a intégré** par le coordinateur (`488a78e6`, fusion `33c864d7`) ; branche intégrée verte (108 suites unitaires, 1 352 tests ; 12 suites d'intégration des habilitations) et poussée, sans PR (la PR unique attend l'avenant). **c2c** : rapport R2 de Codex (19 routes, aucune hors annexe, quatre écarts) ; le chef tranche (**l'annexe gagne toujours** ; R155 : un groupe dans la portée suffit), Codex relancé sur la suite. **Cursor** : QJE-14b, étape 1 (lots F et A). **E6c** : 676 calculs sur 840 à 5 h 37 (heure du serveur), fin vers 8 h 20.

**Fait cette nuit.** **Cursor** : sa relecture de QUA-18 avait échoué le 20 déc. (connexion perdue), relancée à 0 h 04, rendue à 0 h 12 : **à corriger**, sept points (chiffres des migrations, mesures de MOT-02 avant et après #182, durées et mémoire du banc sans source du chef, liste de provenance, critère « terminé » du module, PDF de la 1.2) envoyés à la session QUA-18. **Codex, c2a** : bloqué par R118, tranché par le chef (on garde l'annexe, droit `enseignements.lire`) ; R30 et portées filière et niveau acceptées par le coordinateur ; relancé à 0 h 06 avec une base de test dédiée (port 3381). **`feat/adm-01c-reprise` relue** (R0, c1a, c3b) : **à corriger**, deux points (R388 gardé par `comptes.lire` au lieu de `comptes.ecrire` ; deux suites unitaires, `poidsSupport` et `fichierSupport`, ne se lancent plus depuis c3b, simulation de `droits.js` sans `modereClasse`) ; quatre suites d'intégration de la reprise vertes (79 tests) ; corrections chez Cursor depuis 0 h 15. **#578 EDT-09 relue** : complet, CI verte, aucun nom réel ni adresse ; **au visa du chef** (un défaut de forme au § 12). **#450** : fusion automatique à CI verte en attente.

**Décisions du chef (0 h 06 et 0 h 12)** : R118 selon l'annexe ; **QJE-14b passe à Cursor** (Codex garde ADM-01c) ; **le coordinateur intègre** les lots d'ADM-01c (session intégratrice fermée). Mission [QJE-14b](missions/qje-14b-code.md) ouverte, dossier `qje-14b-editeur` sur `34c58887`. **File de Cursor** : corrections de la reprise, retouches d'UIX-14 (#577), QJE-14b étape 1. **File de Codex** : c2a, puis c2c, c3a, c3d. **Demain matin** : preuve du chiffrement de MOB-08 avec le téléphone du chef ; verdict d'E6c (fin vers 8 h, heure du serveur), puis CX-33.

## État au 20 décembre 2026, 17 h 21 (coordinateur)

**23 h 47** : **#450** (plan de MOB-02) est mise à jour sur `main`, avec une fusion automatique à CI verte. Message à **Alexis** sur #508 (#579, #450, #372 à remettre à jour, #446 à confirmer, #269 gelée, pile ADM-01 reprise). **Cursor** relit QUA-18 (`0efa5a77`) ; la branche est gelée à `8e9cfd3b`, avec le glossaire relu. **Codex** est sur c2a. APK d'avant MOB-08 : 47 707 142 octets ; celui d'après fait 54 678 099 octets (+6,65 Mio, +14,6 %), relevé déposé sur #579 ; la preuve du chiffrement attend le téléphone du chef. La fiche de session est à jour, avec son prompt de reprise.

**22 h 54** : le chef suit les recommandations du coordinateur (`decisions.md`). **Codex** reçoit le lot c2a d'ADM-01c (`adm-01c-c2a`). Les **APK avant et après MOB-08** se construisent sur le poste. La relecture de #579 est déposée sur la PR. **Cursor** n'a aucune mission en cours.

**22 h 02** : **#579 MOB-08 (téléphone) relue : pas prête à fusionner** (`eddf274a`, CI verte, « Test Mobile » compris). Bon : périmètre tenu, les quatre routes appelées existent sur `main`, coffre SQLCipher qui vérifie `cipher_version` avant d'ouvrir, clé de 32 octets tirée par la source cryptographique et gardée dans le trousseau, noms purgés au reçu, envoi concurrent gardé. Bloquant : (1) les deux preuves sur un vrai téléphone (`PRAGMA cipher_version`, poids avant et après), condition de fusion fixée par la fiche ; (2) sans réseau au démarrage, le compte n'est pas retrouvé et le coffre n'est pas lu (question 2 de l'agent) : le cas principal ne marche pas encore ; (3) après un redémarrage, les coches passent sur l'écart d'heure du téléphone sans être marquées « provisoires », contre le § 4 du plan (l'heure du téléphone redevient seule juge) ; (4) la purge à la déconnexion n'est pas branchée ; (5) l'envoi automatique ne part que depuis l'écran de la liste. À essayer sur le téléphone : préparer la veille, téléphone en veille la nuit, cocher sans réseau le lendemain (l'horloge monotone peut s'arrêter pendant la veille). Robustesse : si la clé du trousseau est perdue mais la base restaurée, le coffre reste fermé sans moyen de repartir. Question 5 tranchée par le coordinateur : `expo-sqlite ~58.0.19`, aligné sur Expo 58. Questions 1, 2 et (3) au chef : elles touchent l'authentification et des fichiers partagés.

**21 h 28, tour d’état** : **E6c** à 231 calculs sur 840 (fin vers 8 h, heure du serveur), CX-33 en attente derrière elle. **Quatre PR du jour à relire**, CI vertes, sans `suivi.md` ni co-auteur ni adresse : **#579 MOB-08** (appel hors ligne sur le téléphone, agent Qoder ; code, chiffrement SQLCipher, nouvelle dépendance `expo-sqlite` ; preuves sur téléphone non faites) ; **#578 EDT-09** (avenant d'après nOS et maquettes ; une troisième migration acceptée par le chef, N16) ; **#576 QUA-18** (cahier des charges V1.1) ; **#577 UIX-14** (les quatre retouches de 18 h 05 ne sont pas encore faites). Boîtes de Codex et de Cursor vides, aucun lancement.

**18 h 21** : **CX-33 relue et acceptée** (`etude/mot-14-cas-reel`, `dd12bd91`, avancée sur le poste) : suite complète du banc 897 tests et 1 916 sous-tests ; vérificateur d'E6 inchangé quand le crochet des surveillances n'est pas passé. **Calibration ITC** (impaires comp01 à comp21, 814 cours) : médiane **0,20** des périodes interdites, 90ᵉ centile **0,48**, recoupées. Codex a préparé les cinq variantes (90 paires validées, aucune séance rendue impossible). **18 h 32** : **CX-33 programmée sur le serveur** (demande du chef) : le script `~/planner-bench/mesure-cx33.sh` attend la fin d'E6c, vérifie qu'elle s'est terminée normalement, puis mesure les cinq variantes (`reference-14`, `reference-16`, `realiste-14`, `serre-14`, `trous-doubles-14` ; 540 calculs, environ 9 h) sur les cœurs 2 et 3, image `cx27`, révision `995e832f` dans un dossier à part (`~/planner-bench/mesure-cx33`) ; journal `etat/cx33.log`, résultats dans `~/planner-bench/cas-reel-cx33/resultats/`.

**18 h 05** : **UIX-14 relue** (`doc/uix-14-ecrans-roles`, `2160c3b0`, plan visé par le chef le 20 déc.) : le fond tient ; **quatre retouches de texte** demandées avant la PR. L'ancien plan du 8 déc. est **archivé** (étiquette `archive/uix-14-modules-applications`). **La mission UIX-14a de l'agent de Cursor est close, remplacée** : elle refaisait les maquettes qu'UIX-14 contient déjà, et ses propositions 3, 4 et 5 contredisent le plan visé (Q7, Q12) ; sa branche reste locale, non poussée.

**18 h 00** : **#574 fusionnée** (`cd74fbb0`, règle d'adresse IP du contrôle des secrets). **QJE-07 relue** (#575) : **à corriger** (Haiku ≈ 2,4 $ par école et non 2,7 $, seuil du GPU ≈ 88 écoles, pire cas des quotas ≈ 177 $ au-dessus du plafond, option Claude par Vertex ou Bedrock en Europe à ajouter) ; la méthode tient, la recommandation ne change pas. **18 h 23**, deuxième relecture (`2101f46d`) : presque prête, deux retouches. **19 h 06 : #575 fusionnée** (`34c58887`, CI verte) ; **le choix du fournisseur d'IA, le plafond par école et les questions au juriste sont au chef**.

**Priorités du chef (17 h 05)** : pages d'accueil de chaque rôle d'abord ; le studio de planification d'après nOS, déployé seul pour les planificateurs, après l'étude du modèle d'IA ; l'application mobile pour l'école. **En cours** : **E6c en mesure sur le serveur** (CX-32 relue ; depuis 17 h 27, environ 14 h), puis [CX-33](missions/cx-33-cas-reel-avenant-3.md) (cas réel, avenant 3). **À ouvrir par le chef** (agent supplémentaire) : [studio d'après nOS](missions/edt-09-studio-nos.md) (brancher `G:`), puis ADM-01c, QUA-18.

## État au 20 décembre 2026, 16 h 55 (coordinateur)

**Le chef a validé les sept propositions** ([decisions.md](decisions.md), 20 déc.). **#571 fusionnée** (QJE-14b visé ; code à attribuer). **En cours** : **CX-32, E6c** chez Codex ([fiche](missions/cx-32-e6c-contre-mesure.md) ; graines 301 à 303 et ITC-2007 paires, puis 840 calculs sur le serveur, environ 14 h) ; **règle d'adresse IP** chez l'agent de Cursor ([fiche](missions/fix-verifier-sensible-ip.md)). **Sessions à ouvrir par le chef** (agent supplémentaire) : intégratrice d'ADM-01c, UIX-14, QUA-18, étude QJE-07 du modèle d'IA ([fiche](missions/qje-07-etude-modele-ia.md)). **À confirmer par le chef** : la cause du blocage des comptes de l'essai de l'APK (mot de passe provisoire, requête en lecture donnée).

## État au 20 décembre 2026, 16 h 26 (coordinateur)

**MOT-14, E6b fait et jugé** ([decisions.md](decisions.md), 20 déc., 16 h 26) : 720 passages, aucune exécution invalide, **les sept critères figés sont tenus par le noyau** (360/360 résolus, 0 faute nouvelle, 0 relais, pic de 211,5 Mio, PAR10 0,97 et 0,99 de Timefold, coût médian apparié 0,55). Les 132 « invalide » de Timefold sont des plannings complets mais encore infaisables à 60 s (S3-tight avec épinglées, tout S5-tight), comptés 600 s comme le veut le protocole. **Au chef** : le passage du noyau en production. L'étape 5 de MOT-16a, qui attendait ce verdict, est libre.

**Sans réponse au 20 déc., 16 h 26** : #571 (visa du chef), Alexis (#508), RLufwa (#357). **Codex et l'agent de Cursor sans mission** : R0 d'ADM-01c attend la session de l'intégratrice, MOB-16 l'accord du chef, STA-05 lot C MOB-16 et l'accord d'Alexis. Le reste de l'état du 19 déc. tient.

## État au 19 décembre 2026, 10 h 57 (coordinateur, mandat du chef du 19 déc., 8 h 36)

**Fusionnées sur `main` ce matin** (CI verte et relecture, sans aucune ligne de co-auteur) : #566 arrivée sur la grille (`0f8d8803`), #567 VSC-15b (`bf2d689a`), #568 (`e973f0a2`), #559 MOB-16 plan (`58e99340`), #560 STA-05 plan (`299de0c1`), #561 MOB-17 plan (`890e198d`), #563 recettes (`46bac778`), #504 et #505 plans de RLufwa (à valider par le chef), **#457 version C de l'application mobile** (`367dc39b`), #549 IAG-02 questions 48 à 51 (`f487d364`), **#555 QJE-14a** (`a59e5beb`, migration 0084), **#570 STA-05 lot A** (`a7549827`, migration 0124).

**En cours** : **STA-05 lot B** (site) chez l'agent de Cursor (`feat/sta-05-site`, depuis 10 h 55) ; **E6b** sur le serveur (720 calculs depuis 7 h 23, environ un par minute, fin vers 19 h 30 ; rien ne change sur le serveur d'ici là).

**Au visa du chef** : #571 plan court de **QJE-14b** (Codex, neuf questions) ; plans d'IAG-02 et d'EDT-09 ; question 46 d'IAG-02 ; `rapport-ecole.md` du cas réel (hors du dépôt).

**Sessions Claude à ouvrir par le chef** : intégratrice d'ADM-01c ([fiche](missions/adm-01c-reprise-equipe.md), inventaire de R0 prêt), UIX-14 ([fiche](missions/uix-14-plan.md)), QUA-18 ([fiche](missions/qua-18-cahier-des-charges.md)).

**En attente d'une réponse** : Alexis (#508 : accord sur les fichiers de navigation partagés avec MOB-16, départ de MOB-02 et MOB-08 depuis `main`) ; RLufwa (#357). **Codex sans mission** une fois le plan de QJE-14b rendu : ADM-01c attend R0, MOB-16 l'accord du chef, STA-05 lot C (application) MOB-16 et le fichier `mobile/src/api/donnees.js` d'Alexis, EXP-10 le juriste.

## État au 19 décembre 2026, 0 h 30 (coordinateur)

**Fusionnées sur `main`** (0 h 12 à 0 h 14, un seul commit chacune, contrôles verts) : **#565** RI-18 (`8f04b44b`), **#556** EXP-02c (`ebb88688`), **#564** DOC-03 lot B (`d51ccbcc`). DOC-03 lot B et RI-18 : **faits**.

**Prêtes pour la PR, à pousser par le chef** : `feat/vsc-15b-livrables-equipes` (VSC-15b, Codex, `6a49f004`, recette refaite sur MySQL : parcours vert sur base neuve, démo complète), vers `main` ; `fix/mob-ab-c-avant-main` (agent de Cursor, `6822ccf4` : `alertes-ecran` qui dépendait de l'heure, œil du mot de passe à 320 px), vers `feat/mob-ab-c`.

**En cours** : **mesure du solveur sur le cas réel** (lancée à 0 h 25, 108 calculs de 60 s au plus, aucun agent lancé pendant ce temps). **En file chez l'agent de Cursor** : `fix/uix-arrivee-grille` (un compte arrive toujours sur la grille des applications, plan visé `9ea3cdb6`), après la mesure.

**Décisions du chef de la nuit** ([decisions.md](decisions.md)) : arrivée sur la grille dans tous les cas ; **UIX-14 se conçoit maintenant**, en partant des tâches de chaque rôle ([fiche](missions/uix-14-plan.md)) ; **la pile ADM-01 (lot c) passe à une nouvelle session Claude avec Codex** ([fiche d'équipe](missions/adm-01c-reprise-equipe.md), une seule PR, reprise par le diff de chaque lot). Les deux sessions sont à ouvrir par le chef.

**Fait le 19 déc. (6 h 53)** : démo redéployée sur `d51ccbc`, sans `sans-studylib.yml`, images changées à la main (phrase de sauvegarde absente du Debian, à régler par le chef). Cas réel du solveur mesuré (108 calculs, tous résolus), rapports hors du dépôt. **E6b en cours** sur le serveur depuis 7 h 23 (720 calculs, fin vers 19 h 45) : aucun changement de la démo ni de n8n d'ici là. **En attente** : STA-05 (numéro de migration après la fusion de VSC-15b) ; MOB-16 (accord d'Alexis, pas encore obtenu le 19 déc.). **Demandé par le chef (7 h 32)** : QUA-18, cahier des charges d'ingénieur tenu à jour (présentation, problématique, diagrammes, images, besoins matériels mesurés), questions puis plan au visa.

## État au 18 décembre 2026, 22 h 52 (coordinateur)

**Fusionnées dans `feat/mob-ab-c`** (20 h 56, commit de fusion, ordre vérifié) : #552, #558, #553, #554, #562 ; tête `acfd19ae`. Avant #457 (`feat/mob-ab-c` vers `main`) : corriger `alertes-ecran`.

**Prêtes pour la PR, à pousser par le chef** : `feat/doc-03-avenant-1-site` (DOC-03 lot B, Codex, `882f6cff`, 6 commits locaux) et `fix/uix-champs-44-tactile` (RI-18 global, agent de Cursor, `7ff9a126`), vers `main`.

**En attente** : reprise de **VSC-15b** chez Codex (consigne en file) ; **mesure du solveur sur le cas réel** (`etude/mot-14-cas-reel`, CX-31 intégrée, 108 calculs, quand aucun agent ne tourne), puis le rapport interne et la version courte pour l'école ; redéploiement sans `sans-studylib.yml` après #556 ; STA-05 (migration à réserver après VSC-15b) ; MOB-16 (accord d'Alexis) ; l'œil du mot de passe à 320 px (correctif du mobile à planifier).

## État au 18 décembre 2026, 16 h 44 (coordinateur)

**Démo en ligne sur `iplanner.fr`** (serveur Debian, commit `bf70091`, derrière le Traefik de n8n avec l'accord de son propriétaire, rien de n8n touché) : premier admin, comptes `prof.essai` et `etudiant.essai`, **référentiel de l'école chargé** (3 campus, 43 salles, 3 classes ; fichiers hors du dépôt), 23 séances d'essai publiées en décembre. Fichier provisoire `/opt/hestim-essai/sans-studylib.yml` à retirer au redéploiement qui suivra la fusion d'EXP-02c (#556). APK d'essai : `C:\pb\planner-iplanner-essai02-mob17-arm64.apk` (#558 et #562 réunies, hors Git).

**PR ouvertes du jour** : #552 `fix/mob-adresse-iplanner`, puis #558 `fix/mob-essai-01` empilée dessus (fusionner #552 par commit de fusion, pas en squash) ; #553 VSC-08 av. 2 mobile, #554 DOC-03 lot C, #562 **MOB-17** code (relu, conforme), toutes vers `feat/mob-ab-c` ; #555 QJE-14a, #556 **EXP-02c** (correctifs de mise en ligne), #559 plan **MOB-16** (visé), #560 plan **STA-05** (visé), #561 plan **MOB-17** (visé, piste A), #557 coordination, vers `main`.

**En cours** : **DOC-03 lot B** (`feat/doc-03-avenant-1-site`, Codex ; 4 commits locaux à pousser, `2f271468` à `23a61b30`) en recette par une session Claude d'appoint (`test/recettes-18-dec`, avec VSC-15b). **En attente** : code de STA-05 après la fusion de VSC-15b (numéro de migration à réserver) ; lots de MOB-16 après l'accord d'Alexis sur les fichiers de navigation partagés. Sur Android, le retour reste le geste du système (chef, 15 h 03).

## État au 17 décembre 2026, 23 h 10 (coordinateur)

**Fusionnées le 17 déc.** : #539, #540, #541, #542, #543, #545, #546 (commit de fusion), puis **#530** (DOC-03 avenant 1, lot A, 23 h 03). **PR ouvertes à suivre** : #547 (garde-fou du dépôt public), #548 (étude Odoo), #550 (plan visé de QJE-14f), **#551** (plan visé de QJE-14a), CI en cours ; #549 (IAG-02, sur #504) ; #544 (MOB-02, après l'essai d'Alexis), puis #457.

**QJE-14a** : plan visé par le chef (23 h 08), code confié à l'agent de Cursor (`feat/qje-14a-modele`, 23 h 09). **Étude Odoo** : les six questions tranchées (suite dans ADM-03b et MOT-14, banc local hors du dépôt, pas d'accord écrit demandé). **DOC-03 avenant 1, lot C** (application) : confié à Codex par le chef (`feat/doc-03-avenant-1-application`, 23 h 39). **#544 (MOB-02, version prof) relue le 18 déc. : prête à fusionner** (commit de fusion dans `feat/mob-ab-c`, aucune régression ; défaut préexistant `alertes-ecran` à corriger avant `main`). **Serveur pilote** : runbook de mise en ligne sur le Debian prêt (`iplanner.fr`, base vide, pile Planner seule). **18 déc., 1 h 44** : #544 fusionnée par le chef ; adresse de l'APK mise à `https://iplanner.fr` (`fix/mob-adresse-iplanner`), APK en construction locale. **Agents** : l'agent de Cursor, VSC-08 avenant 2 côté mobile (`feat/vsc-08-avenant-2-mobile`) ; Codex, DOC-03 lot B, le site (`feat/doc-03-avenant-1-site`). **Au coordinateur** : relecture et recette de VSC-15b (livrables d'équipes), puis la PR. **Restent** : l'essai MOB-01 sur l'Android du chef ; à l'agent de Cursor après QJE-14a, DOC-03 lot B (site) puis les notes par unité dans l'application (VSC-08). **18 déc., 2 h 10.** **VSC-08 avenant 2, mobile** (Cursor, `feat/vsc-08-avenant-2-mobile`, `65eb3737` et `7cfbda4d`, locaux) : relu, **à reprendre sur un point** : hors réseau, les deux écrans gardaient la copie affichée, contraire au § 7 ter B2 visé (aucun chiffre après perte du réseau) ; l'erreur venait de la consigne du coordinateur ; correctif renvoyé à Cursor. Le reste est accepté (1193 tests verts ; `alertes-ecran.test.js` passe). **APK de l'essai** : prebuild hors ligne (défaut d'Expo sous Windows contourné hors du dépôt), build Gradle en cours, aucun interrupteur allumé. **MOB-16** (prof sur mobile, façon Classroom et Moodle) et **STA-05** (« Mon stage » : déclaration, suivi avec l'encadrant, rapport et livrable pptx) : plans courts à écrire, conception seule, visa du chef ; fiches [mob-16-plan](missions/mob-16-plan.md) (Codex, après DOC-03 lot B) et [sta-05-plan](missions/sta-05-plan.md) (Cursor, après le correctif B2) ; dossiers `mob-16-plan` et `sta-05-plan` prêts, depuis `origin/main`. **8 h 50.** **VSC-08 avenant 2, mobile** : correctif B2 fait par Cursor (`8f952f66`, `9d95dd1d`), **accepté**, 1194 tests verts ; PR à ouvrir (base `feat/mob-ab-c`). **APK de l'essai prêt** : `C:\pb\planner-iplanner-1.0.0-arm64.apk` (`fr.iplanner.app`, `https://iplanner.fr`, interrupteurs éteints). **DOC-03 lot B suspendu** (Codex, aucun code) : quatre écarts plan / code (accès de la scolarité à `/documents`, route `/demandes/:id`, i18n arabe, source des semestres pour `BULLETIN_CONTEXTE_REQUIS`), fiche commitée à sa place (`6ae74208`) ; décisions à prendre. MOB-16 et STA-05 pas encore remises.

## État au 17 décembre 2026, 1 h 45 (coordinateur)

**Vidéo du parcours étudiant montée** (`mkt/vid-parcours-application`, `2e307556`, locale, **à pousser**) : 13 prises de l'application d'après la refonte, 87,1 s, 16:9 et 9:16, rendues dans `docs/presentation/video/out/` (hors Git), pour l'envoi du chef ce matin. La saisie du mot de passe de démonstration est coupée (Android montre chaque caractère tapé).

**Whissy indisponible : sa mission passe aux agents** (chef, 16 déc.). MOB-03 accepté côté code (`fix/mob-03-image-lancement`, agent de Cursor, locale, **à pousser**, PR vers `feat/mob-ab-c`) ; APK et ouvertures à froid pendant l'essai MOB-01, sur l'Android du chef, le 17 déc. Plan du retour sur une séance (Codex, `doc/mob-retour-seance`) **visé par le chef le 17 déc. à 8 h 03**, les huit propositions retenues (`2ccfa651`, à pousser) ; lot serveur, fonction fermée, à Codex (`feat/mob-retour-seance-serveur`, 8 h 04) : **arrêté à 8 h 09**, la garde contre la réouverture demande de stocker la fin initialement publiée (migration), question au chef. Vidéo de présentation HESTIM (2 min, 16:9) montée le 17 déc. au matin (`mkt/vid-parcours-application`, à pousser).

**bcrypt natif accepté** (`refactor/exp-08-bcrypt-natif`, agent de Cursor, locale, **à pousser**, PR vers `main`) : 203 ms contre 272 ms par comparaison au coût 12, image Alpine construite.

**Version enseignant** : Alexis la garde (MOB-02 écrans, puis MOB-08).

**À corriger** : la tuile Absences de l'application apparaît pendant le chargement puis disparaît.

**Poste de démonstration remis en état** : émulateur, serveur (5000), Metro (8081) et conteneurs `planner_mobabc_*` arrêtés (gardés) ; `fix-carte-offre`, `pastilles-app` et `refonte-*` retirés après leurs jonctions ; `demo-video-app` est sorti de Git mais un reste du dossier est tenu par un autre processus. Identité de la base de démonstration : Campus Nova (choix HESTIM ou Nova au chef).

## État au 16 décembre 2026, 16 h (coordinateur)

**Refonte de l'interface de l'application (MOB-AB-C), relue et vérifiée à l'émulateur** (thème sombre, école de démonstration fictive) : suite mobile 1 138 / 1 138 sur les quatre lots fusionnés ensemble (un test à délai dépassé sous charge passe seul). #531 (pastilles) et #532 (signet « Garder ») **fusionnées par le chef**. **#534** (lot 1 : boutons à l'arrondi continu, filtres en pastilles et feuille), **#533** (lot 2 : Bibliothèque façon Livres, Cours), **#535** (lot 3 : tuiles Notes et Finance, écran « Mes frais de scolarité », Compte, diagrammes des absences rétablis, textes de la navigation) et **#536** (lot 4 : textes des stages, séances, devoirs, idées, projets, quiz, jeux, 189 chaînes) : poussées par le chef, fusion en cours d'après lui. À confirmer avec `gh pr list`. Vocabulaire commun aux écoles : `docs/conception/application/vocabulaire-ecoles.md` (« Résultats » devient « Notes »). **Logo `resultats`** demandé à Fahd (27e logo, VIT-09e) ; la tuile Notes garde l'icône de secours jusque-là.

**Vidéo du parcours** (`mkt/vid-parcours-application`, locale, `dac9ea17`) : compositions, manifeste et bannière commités. Deux écoles, HESTIM puis Campus Nova (choix du chef, pour cette vidéo seulement). **Prises à refaire** après la refonte : les anciennes sont dans `public/parcours-avant-refonte/` (hors Git). Rendu à corriger (erreur de lecture d'une prise, message caché par un filtre). Noms d'enseignants de la base de démonstration remplacés par des noms fictifs.

**Registre** : P-97 (veille des offres de stage avec recommandation k-NN) et P-98 (assistant de l'étudiant) notées, pour plus tard.

**Reste local, à remettre en état** : base de démonstration (identité Nova, notifications, résultats ajoutés ; sauvegardes dans `hors-depot\identite-demo\`), Metro (8081), serveur (5000), conteneurs `planner_mobabc_*`, émulateur, dossiers `demo-video-app`, `fix-carte-offre`, `refonte-*`, `pastilles-app` (jonctions `node_modules` d'abord).

## État au 15 décembre 2026, 23 h 29 (coordinateur)

**Poussées par le chef** : `feat/vsc-08-evaluations-releves` (#522), `doc/vsc-08-etape-4-mobile`, la coordination ; PR **#524** (`test/qua-compteur-comptes`) et **#525** (`doc/qua-roles-routes`) ouvertes, CI en cours.

**#522 (VSC-08) : CI rouge sur le lint**, une seule erreur : `models/evaluations/definitions.js` importe `./attributs.js`, refusé par la règle « un modèle n'importe pas un autre modèle ». Le fichier tient le rôle de `models/definitions.js` : il rejoint ses exceptions dans `backend/eslint.config.js` (`37bfe8ee`, locale, **à pousser**). ESLint : 0 erreur, 16 avertissements anciens.

**#523 (MOB-02, serveur, Alexis) relue : prête** (étape 2 de la mission) : six fichiers, tous dans le périmètre ; `GET /emplois-du-temps/enseignant/moi` réservée au rôle enseignant, déclarée avant `/enseignant/:id` ; `peut_appeler` tiré de `peutFaireAppel` (exportée, règle inchangée) ; nom de l'enseignant seul ; 8 cas d'intégration ; CI verte (8 contrôles). Pas de migration. Fusion au chef.

## État au 15 décembre 2026, 23 h 15 (coordinateur)

**VSC-08 3b acceptée** (`cdf419c2`, commitée par le coordinateur à la place de Codex, locale) : relevé académique délivré par la scolarité (`notes.releve.delivrer`, § 7 du plan), scellé par DOC-01, révoqué à la republication ; sans migration. Unitaires 2/2, 74/74, 16/16 ; MySQL 33/33 et 25/25 ; parcours Playwright vert. **À pousser par le chef** ; la PR de `feat/vsc-08-evaluations-releves` couvre 2a à 3b (migration 0119 : visa du chef à la fusion). **Plan de l'étape 4 visé** par le coordinateur (`doc/vsc-08-etape-4-mobile`, `0ba77861`, locale, à pousser) ; le code attend la fusion du serveur et du site. 181 libellés arabes provisoires (169 + 12).

## État au 15 décembre 2026, 9 h 56 (coordinateur)

**Poussées par le chef** : `doc/coordination-2026-12-14-soir`, `doc/exp-10-mesure-audience`, `feat/vsc-15b-livrables-equipes`, `doc/vsc-08-evaluations-releves`, `feat/mob-ab-c` (avec 13u). Émulateurs déjà arrêtés ; serveur de démo du port 5000 arrêté avec l'accord du chef.

**VSC-08 2b acceptée** (`ec61991d`, commitée par le coordinateur à la place de Codex) : unitaires et matrice 64/64, MySQL `evaluations*` 11/11 après un correctif de l'aide aux essais (comptes créés en parallèle, même `numero_etudiant`), `accessControl` et `habilitations` 49/49. **À pousser par le chef** ; la PR couvre 2a et 2b (migration 0119 : visa du chef à la fusion).

**Copilot de VS Code** entre dans l'équipe pour les petites tâches (chef, 9 h 40) : `.github/copilot-instructions.md`, boîte `boites\copilot\`.

**Whissy** : sa mission du 12 déc. (MOB-03, MOB-01, plan du retour sur une séance) n'a pas démarré ; rappel déposé à 9 h 19. Le défaut de MOB-03 est toujours là (écran de lancement sans image dans `mobile/app.json`).

**Cursor** : visa d'EXP-10 (`2026-12-15-0128`) pas encore lu.

## État au 14 décembre 2026, 20 h 29 (coordinateur, soir)

**Fusionnée** : **#521** (coordination du 14 déc., `afbc3ab2`), CI verte.

**VSC-08, notes par semestre** (Codex) : plan visé (`bd2b59e9`). **Étape 2a acceptée** sur `feat/vsc-08-evaluations-releves` (`..\travaux-planner\vsc-08-code`, `cd091e76`, locale) : migration 0119, modèles, moteur de calcul ; 41 tests unitaires, essai MySQL de 0119 6 sur 6, non-régression 40 sur 40. **Étape 2b à confier à Codex** : saisie, mandats, jury, publication par semestre, API étudiante (moyennes par module, moyenne du semestre, crédits, décision, sans notes d'épreuve ni rang), droits du § 7 du plan, règles de compensation et de rattrapage plafonné du 14 déc. Les essais MySQL sont lancés par le coordinateur.

**Version C, avenant 6** (`feat/mob-ab-c`, locale) : 13p, 13q et 13r relus et vérifiés à l'émulateur (constat `95266a2c`), prêts. **13s** (logo de l'école lisible en thème sombre, `15383038`, `28f3b804`) et **13t** (message après une coupure de téléchargement, `9e7f7138`, `bde83e28`), faits par l'agent de Cursor : **à relire**. **Lot 13u décidé par le chef** (voir `decisions.md`) : vider le cache du téléphone quand la session est perdue au démarrage ; nom de la filière sur l'écran Compte ; plan court au visa du coordinateur.

**Confiés à 20 h 34** : VSC-08 2b à Codex, plan court de 13u à l'agent de Cursor (par leurs boîtes). **EXP-10, mesure d'audience** (chef, 21 h) : Matomo sur notre serveur, agrégé, actif par défaut, refus possible, mineurs exclus ; plan d'abord.

**VSC-15b** (`feat/vsc-15b-livrables-equipes`, `..\travaux-planner\vsc-15b-code`) : prête, **à pousser par le chef** ; migrations 0117 (sur `main`) et 0118 à appliquer au déploiement. **Plan de VSC-08** (`doc/vsc-08-evaluations-releves`) : à pousser par le chef.

**Poste** : deux émulateurs et un serveur de démo (port 5000) d'une autre session tournent, laissés en place ; conteneurs `planner_mobabc_mysql` et `planner_mobabc_minio` actifs.

## État au 14 décembre 2026, 6 h 55 (coordinateur, nuit)

**Fusionnées** : **#519** (coordination du 13 au soir, `e41341ab`) ; **#520** VSC-15, projets de filière (`d3d6f65f`, **migration 0117 à appliquer par le chef au déploiement**). Le conflit de #520 avec `main` (ligne VSC-15 du module) a été réuni par le coordinateur (`5952b226`). La grille d'interface du § 9 de VSC-15 reste à jouer, après fusion (le chef a demandé la fusion à CI verte) : le poste n'a pas eu 2 Go libres de la nuit.

**VSC-15b** : plan relu et commité à la place de Codex (`9742ab22`, fiche `04b62efd`), **visé par le chef le 14 déc., 1 h 33**, avec les propositions du § 3 sauf Q4 : clôture des dépôts **30 jours** après le dernier jalon (`421d3bb1`). Étape 2 (0118, serveur, contrat, T-22) chez **Codex** sur `feat/vsc-15b-livrables-equipes` (`..\travaux-planner\vsc-15b-code`, à jour de `main`, `e253d236`). Un premier lancement (1 h 38) s'est arrêté sans coder : la consigne de mémoire était ambiguë ; relancé à 6 h 51.

**Version C, avenant 6 (MOB-13)** : plan de la session de la version C **visé par le coordinateur** (S, sans migration ni serveur ni dépendance ; `6370d812`), questions 2, 6 et 10 tranchées par le chef (Wi-Fi comme aujourd'hui, libellés des rôles proposés, un seul créneau d'émulateur). Ajout du coordinateur : lot **13l** (copies de `cache/bibliotheque` effacées à la déconnexion). **Faits et relus** : 13h logos des tuiles (`3760a3e6`), 13j signature (`b7680b03`), 13i pièces sur données mobiles, reprise par `Range`, copies isolées par école et par compte et purgées (`93c4845b`, cinq écarts acceptés), 13l (`ba819714`) ; suite mobile verte (126 suites, 956 tests). **Reste 13k** (affiche des annonces) : son constat à l'émulateur attend un créneau, **« plus tard »** (chef) faute de mémoire ; le serveur de démo (port 5000) est arrêté.

## État au 13 décembre 2026, 21 h 25 (coordinateur, soir)

**Fusionnée** : **#518** (coordination de l'après-midi, `b4e612fd`), CI verte.

**VSC-15, projets de filière** (`feat/vsc-15-projets-filiere`, locale, non poussée) : **lot du site accepté** (`6b7424f1`, fiche `8f8760b0`), relu, testé et commité par le coordinateur à la place de Codex. Il comprend la liste, le formulaire, la fiche imprimable, les pièces, la démo fictive et les parcours (13 sur 13 sur MySQL 8.4, après un correctif du parcours). La branche est **prête pour la PR**. Le chef appliquera la **migration 0117** au déploiement. Avant la fusion : la grille du § 9 des règles d'interface. Après #445 (R106) : la recette d'un compte qui n'a que la planification.

**Version C** (`feat/mob-ab-c`, locale) : **13g accepté** (`8f97412f`, `35b9f599`, fiche `f8bf6517`). L'affiche et les pièces jointes d'un événement sont vues à l'émulateur (clair, sombre, 200 %), suite mobile verte (925 tests). L'affiche passe par le téléchargement authentifié : sur Android, `<Image>` part sans le jeton. La session a clos ; **l'avenant 6 (MOB-13) demande une session neuve** (prompt dans la fiche `2026-12-13-feat-mob-ab-c-4.md`). Il ajoute le lot **13k** (affiche des annonces, même défaut probable) et l'isolement de la copie gardée par école et par compte.

**Poste** : émulateur arrêté ; Metro et le serveur de démo (5000) tournent encore, lancés par la session de la version C.

## État au 13 décembre 2026, 20 h 16 (coordinateur, clôture)

**Fusionnées** : **#515** proxy des dépôts BIB-07a (`1e0a2bab`, sans migration ; chemin natif éteint jusqu'à la recette du chef sur le trajet complet) ; **#517** filière de l'étudiant dans `GET /api/auth/me` (`a69d8092`) ; **#516** S1, affiche et pièces jointes d'un événement (`e2dc78b2`, **migration 0116 à appliquer par le chef**). Missions `bib-07a-proxy-depots` et S1 closes.

**Version C** (`feat/mob-ab-c`, locale, non poussée) : 13a à 13f intégrés ; navigateur intégré fermé sur Planner ; pastille du Compte ; tuile Documents ; charte version 8 (`texte-mini`, `776cbc49`) ; **lot 12 fini** (échelle de la charte, 1 rem = 16 px, barre étroite : libellé de l'onglet actif seul), tête `9b7525fe` (fiche `docs/sessions/2026-12-13-feat-mob-ab-c-3.md`). Reste : 13g (écran de l'événement, contrat S1 sur `main`), puis l'avenant 6 ([MOB-13](missions/mob-13-logos-pieces-signature.md) : logos, pièces jointes sur données mobiles, signature), puis la recette de Cursor (360 dp à 200 % à revoir).

**VSC-15, projets de filière** (`feat/vsc-15-projets-filiere`, locale) : plan visé par le chef (encadrant principal dès la V1, purge 90 jours après le dernier jalon sauf « garder », administration habilitée) ; **serveur accepté** (`b405319e`, migration 0117, 23 tests d'intégration). Reste : le lot du site (Codex), puis une PR. **VSC-15b** (livrables et équipes) ensuite, plan à écrire.

**Poste** : avec l'émulateur, Metro et une suite de tests, la mémoire tombe à 0,4 Go et Android a redémarré deux fois : une seule suite lourde à la fois. **À voir** : Compte › Sur le web › Bibliothèque ouvre le serveur de démo en https.

## État au 13 décembre 2026, 13 h 15 (coordinateur)

**Fusionnée** : **#513** (coordination du 13 déc., `e230dc70`), CI verte.

**Le chef a essayé la version C sur téléphone** : « encore plein de travail ». **Avenant 5 validé** (outil de questions) : barre Aujourd'hui · Planning · Scanner · Applications · Compte ; Études et Ressources dans une feuille Applications, comme Outlook ; un élément principal par écran ; le fond du site ; un bandeau d'alerte ([plan](../conception/application/mob-ab-c-avenant-5.md) sur `feat/mob-ab-c`, `b0ead9d6`, local). Une **session Claude neuve** code les lots 13a à 13d (prompt dans la [fiche](missions/mob-12-avenant-5.md)), **Codex** le lot 13e ; l'agent de Cursor fait la recette après. Émulateur `hestim_pixel`, serveur de démo et Metro tournent pour que le chef voie chaque modification.

**Codex** : lancé à 13 h 13 sur le plan court du proxy des dépôts ([fiche](missions/bib-07a-proxy-depots.md)), puis le lot 13e. **Whissy** : a continué la version A le 12 au soir ; rappel de #507 sur #471, avec l'accord du chef. **Protection de `main`** : accordée par le chef, il l'active ; `CODEOWNERS` ajouté ici.

**Ménage** : dossiers retirés après vérification des jonctions : `codes-refus`, `bib-07a-delai-lecture`, `bib-07a-document-refuse`, `edt-02-horaires-saisonniers`.

## État au 13 décembre 2026, 12 h 27 (coordinateur, clôture)

**Fusionnées le 12 déc. au soir, CI verte** : **#509** (missions de l'équipe mobile, `f83dd6e2`), **#510** (BIB-07a, document refusé : 404 sans lien signé, `6aff26f3`), **#391** (EDT-02a, horaires saisonniers, `99ca6fec`), **#512** (MOB-12, codes des refus du serveur, 29 codes, `c10bb7f4`), **#511** (BIB-07a, délai de lecture des dépôts : 408 après 120 s sans progrès ou 600 s, `7479c7c5`). Le chemin natif reste éteint.

**Version C** (#457, `dd7cf94b`, poussée, CI verte, brouillon) : lots 3 à 9 de l'audit relus et acceptés, retouches comprises ; codes de refus branchés (`83bbbc1a`) ; « Déclarer ce téléphone » proposé seulement si le compte est lié à un autre téléphone (`05734110`). Aucun essai sur téléphone. **La session de la version C s'est arrêtée** : le lot 12 attend l'essai du chef.

**Alexis** : signal donné sur #508 (partir de `5e817877`, fichiers partagés à lui). **Whissy** : mission sur #507. **Ami du chef** : #391 fusionnée, lot 2 (EDT-03) à lancer par le chef. **Codex** : libre. **Agent de Cursor** : à son retour, recette de la version C.

**Au chef** : l'essai de la version C sur téléphone ; deux questions : la protection de `main` (jeu de règles proposé) et le correctif du proxy (Nginx garde le corps entier : à régler avant d'activer le chemin natif).

## État au 12 décembre 2026, 14 h 44 (coordinateur)

**L'application mobile, à quatre en parallèle**, sans fichier commun :

| Qui | Quoi | Fiche |
|---|---|---|
| session de la version C | lots 7 à 9 et 12 de l'audit ; lots 3 à 6 commités en local (`90d80d7f`), à relire et à pousser | [MOB-12](missions/mob-12-finir-version-c.md) |
| **Alexis** | #437, puis le rôle enseignant (MOB-02), puis l'appel sans réseau (MOB-08) ; la version B s'arrête | [MOB-02, MOB-08](missions/mob-02-mob-08-enseignant.md) |
| **Whissy** | la construction pour Android (MOB-03), l'essai sur téléphone (MOB-01), le retour sur une séance ; la version A s'arrête là où elle est | [fonctions](missions/mob-whissy-fonctions.md) |
| **Codex** | G6-9, document refusé, puis le délai de lecture (plan visé) | [délai](missions/bib-07a-delai-lecture.md) |

**Agent de Cursor**, à son retour : recette de la version C, puis accessibilité du site ([fiche](missions/cursor-recette-et-accessibilite.md)). **RLufwa** : #504 et #505, puis contribution continue.

**Au chef** : remettre le dépôt en public, puis la protection de `main` ; envoyer #391 et `feat/mob-ab-c`.

## État au 12 décembre 2026, 14 h 01 (coordinateur)

**Décisions du chef** : studio comme nOS dans le style de Planner ; un report s'accompagne d'une autre disponibilité ; réajustement (E7) avant « À placer » et le verrou (E5) ; code moderne et OWASP pour tous ; tickets (RES-01) au plan seulement ([decisions.md](decisions.md)).

**RLufwa** : contribution continue ([fiche](missions/rlufwa-contribution-continue.md)), prompt à remettre par le chef. D'abord #504 et #505.

**Codex** : lancé à 13 h 57 sur G6-9, puis le document refusé (`lienNatif`), puis le plan du délai de lecture.

**Version C** (#457) : lots 3 à 5 commités en local (`975ff20f`), à relire ; lots 6 à 8 en cours. `mobile/__tests__/barre-onglets.test.js` porte une modification d'auteur inconnu, non commitée.

**Ami du chef** (#391) : `main` fusionné et avis en lot commités en local (`dff019b9`), relus : bon. Reste la fiche de session, l'envoi par le chef et la CI.

**Dépôt privé**, constaté ce jour : `main` n'est pas protégée par GitHub et les minutes de CI sont comptées.

**Avancement** (compté dans ce tableau, en nombre de fonctions) : 48 fonctions fusionnées sur 190 à faire sans date reportée, soit **25 %** ; environ 19 % en pondérant par la taille. Ce qui existait avant ce tableau n'y est pas compté.

## État au 12 décembre 2026, 13 h 25 (coordinateur)

**Version C** (#457, `2ac7990a`, poussée) : lot 2, fusion de `main` et du lot 10 **relus, acceptés**. Deux corrections avant le lot 3 : les trois erreurs ESLint (la CI mobile s'arrête au lint, ses tests sont sautés) et la vue Mois (un jour férié ou de vacances cache l'examen et les séances). Les lots 3 à 9 suivent.

**RLufwa** : **#504** (IAG-02, huit points) et **#505** (écran du studio, EDT-09, cinq points) relues : **à corriger**, puis au chef. Détail en commentaire sur chaque PR.

**Codex** : signal de **G6-9 donné** ; ensuite le correctif `fix/bib-07a-document-refuse`, puis le plan du délai de lecture.

**Au chef** : pourquoi la maquette du studio a été écartée (EDT-09, question 31) ; réarrangement avant ou après « À placer » (question 35) ; puis les visas d'IAG-02, d'EDT-09 (écran) et de MOT-13c.

## État au 12 décembre 2026, 12 h 29 (coordinateur)

**Fusionnées** : **#501** (textes de VSC-03a, `ffa70578`) et **#502** (coordination du matin, `4be59141`), CI verte.

**Version C** (#457) : **personne ne la tient**, session Claude à ouvrir par le chef ([fiche](missions/mob-12-finir-version-c.md), étapes réécrites). Le lot 2 reste non commité. La fusion de `main` et du lot 10 est essayée : deux conflits résolus, tests verts.

**Relues** : **#500** (lot 10, `96b4dc97`) : prête, s'intègre en local dans C, pas sur GitHub. **#437** (ADM-01 lot b, `55482080`) : les cinq points du 10 déc. sont corrigés, **un point de la même famille reste** (les imports d'enseignants et d'étudiants changent le rôle d'un compte géré). **#391** (EDT-02a, `df36c3b4`) : verte depuis le 8 déc., points du 6 déc. corrigés ; reste `main` à fusionner et l'écriture des avis.

**Ami du chef** : #391 à finir, puis EDT-03 ([fiche](missions/edt-02a-edt-03-ami-du-chef.md)). **Codex** : plan court du délai de lecture des dépôts ([fiche](missions/bib-07a-delai-lecture.md)), puis G6-9 au signal, après la fusion dans C. **RLufwa** : IAG-02 puis EDT-09, rien de poussé. **ADM-03b** : session à ouvrir par le chef.

**Au chef** : ouvrir la session de la version C ; le plan du délai de lecture, puis l'activation du stockage interne ; les visas d'IAG-02, d'EDT-09 (écran) et de MOT-13c.

## État au 12 décembre 2026, 10 h 50 (coordinateur, clôture)

**Cap du chef** : finir l'application mobile (version C, étudiant), puis la planification avec l'IA. **Version B en pause** (Alexis prévenu dans #450) ; Whissy continue la version A.

**Fusionnées ce matin** : #498 (BIB-07a), **#495** (UIX-15, `f5602fb8`), **#499** (VSC-03a, lecture du fichier, `24c465eb`), **#467** (conception du studio, corrections visées par le chef, `30af516d`).

**Relue, prête** : **#501** (VSC-03a, textes, `f4d39dfc`), à fusionner à CI verte.

**À relire** : **#500** (lot 10, Codex, `75455c00`, vers `feat/mob-ab-c` : ne pas la fusionner sur GitHub) ; **#437** (correctifs de sécurité d'Alexis, 11 déc.).

**En cours** : version C (#457), lots 2 à 9 de l'audit, session Claude à ouvrir par le chef ([fiche](missions/mob-12-finir-version-c.md)) ; ADM-03b, plan à écrire, session à rouvrir ; **RLufwa** : IAG-02 puis EDT-09, conception seule ([fiche](missions/iag-02-edt-09-planification-assistee.md)).

**Au chef** : visas d'IAG-02, de l'écran du studio (EDT-09), de MOT-13c et des questions de #450 ; activation du stockage interne des supports, après un délai de lecture des envois.

## État au 12 décembre 2026, 9 h 47 (coordinateur)

**La version C est l'application mobile** (chef). **Fusionnée** : **#498** (BIB-07a, `4fdd75d9`) ; le chemin natif reste éteint, l'activation est au chef (délai de lecture d'un envoi à régler avant).

**En cours** : **version C** (#457) : lot 1 de l'audit fait et relu, lot 2 commencé et non commité ; l'agent de Cursor est arrêté jusqu'au 14 déc. environ, une session Claude neuve reprend ([fiche](missions/mob-12-finir-version-c.md)). **Codex** : lot 10 (`deb2098d`, écran de dépôt non commité). **ADM-03b** : rien de commité, session à rouvrir par le chef.

**À pousser par le chef** : `fix/vsc-03a-lecture-fichier` (relue, prête), `feat/uix-15-accueil-applications` (#495, corrections faites, `71df7fcf`). Ensuite `fix/vsc-03a-textes` (relue, à remettre sur `main`).

## État au 12 décembre 2026, 0 h 29 (coordinateur)

**Fusionnée** : **#497** (coordination du 11 déc. au soir, `0700aaea`).

**Ouvertes** : **#495** (UIX-15, Codex dans VS Code) : relue à 1 h 16 (`d04ac6c7`) : à corriger (fusion de `main`, fichier de parcours à 319 lignes) ; le poids se mesure, EP-19 ne borne que le site vitrine (548 Ko, en baisse). **#498** (BIB-07a) : CI rouge sur le parcours `espaceCours` (repli dans le même onglet au lieu d'un nouvel onglet) ; renvoyée à la session BIB-07a. Codex : lot 10 de l'audit MOB-15 ensuite (`feat/mob-ab-c-absences`).

**En cours** : **BIB-07a** (session Claude) : étapes 1 à 3 et reprise du téléchargement relues, conformes ; question 8 tranchée par le chef (2 dépôts natifs en cours au plus), avenant visé (`f5d14b3e`), borne codée et relue (`cd7dbfcd`) : **branche prête, PR à ouvrir par le chef** (`953f302c`). **Priorité du chef (0 h 50) : finir la version C côté étudiant, le reste ensuite.** **Cursor** (#457) : liens de l'école faits et relus ; relancé à 0 h 48 sur les lots 1 à 10 de l'audit MOB-15, puis G11-7 et le lot 12 (le lot 11, l'arabe, attend une personne qui parle arabe). **ADM-03b** (lot 6 de MOB-13) : session Claude ouverte par le chef, plan seul, au chef. **Ami du chef** : `fix/vsc-03a-lecture-fichier`, puis `fix/vsc-03a-textes`. **Fahd** : VIT-09e puis VIT-32. **Alexis** : date limite **aujourd'hui à midi** ; la reprise de ses branches par Codex attend la fin de C (étudiant). **Whissy** : rien depuis le 10 déc.

## État au 11 décembre 2026, 23 h 35 (coordinateur, clôture de la session du soir)

**Fusionnées le 11 déc. au soir**, chacune en un seul commit, CI verte : #490 (S6, 400), #489 (avenant SQLCipher, visé en principe), #491 (clôture de QUA-17d), #484 (coordination du matin), **#493** (audit MOB-15, `4edd3fd0`), **#494** (MOB-15b, charte du téléphone, `8b1173e4`), **#492** (arabe hors du sélecteur et tests unitaires du site en CI, `5254f096`), **#496** (recette de VSC-03a, `b79b7aca`). #483 fermée.

**Ouvertes** : **#495** (UIX-15, Codex, plan validé par le chef) : à relire, poids à examiner. Cette coordination : `doc/coordination-2026-12-11-soir`.

**En cours** : **BIB-07a** (session Claude) : étape 3 et reprise du téléchargement sur le site ; commit à part pour OPTIONS dans les Caddyfile, à relire. **Cursor** (#457) : section 14 (liens de l'école) visée à 23 h 35, puis lots 1 à 11 de l'audit, puis lots 2 (G11-7) et 12. **Ami du chef** : D-1 et D-2 (`fix/vsc-03a-lecture-fichier`), puis textes du § 11.2. **Fahd** : VIT-09e (Codex a essayé ses logos dans UIX-15 : pas de `-petit`, commentaires d'un autre éditeur à nettoyer) puis VIT-32. **Alexis** : date limite le **12 déc. à midi**. **Whissy** : rien depuis le 10 déc.

## État au 11 décembre 2026, 19 h 04 (coordinateur, session du soir)

**Fusionnées le 11 déc. au soir**, chacune en un seul commit, CI verte : **#490** (S6, type de fichier refusé = 400, Codex, `d6a3aaa6`), **#489** (MOB-08, avenant `expo-sqlite` avec SQLCipher, **visé en principe par le chef**, `6a11b200`), **#491** (clôture de QUA-17d, `7c644550`), **#484** (coordination du matin, `acd5f91b`). **#483** fermée sans fusion (plans déjà sur `main`, dans leur version validée). **QUA-16, QUA-17 et QUA-17d : fait** ; leur mission est close.

**Ouvertes** : **#492** (arabe hors du sélecteur et tests unitaires du site en CI, ami du chef) : relue, mais « Build Frontend » rouge sur un défaut ancien que la nouvelle étape révèle (`choixMarque.test.js` hache `favicon.svg` en CRLF ; en CI le fichier est en LF) ; correctif visé, à pousser par l'ami. **#493** (audit MOB-15) et **#494** (MOB-15b, charte du téléphone) : relues, prêtes, fusion à CI verte.

**En cours** : **Codex** : BIB-07a, plan **visé par le chef** (questions 1, 5, 6, 7 comme proposé), code lancé à 18 h 27 sans éditeur. **Cursor** (#457) : rapprochement avec `main` (ses `LigneAbsence.jsx` et `Diagrammes.jsx` vont dans `mobile/src/etudes/`), envoi réel d'un justificatif, liens de l'école, puis les lots 1 à 11 de MOB-15 ; lot 12 après #494. **Ami du chef** : favicon de #492, puis textes de `mobile/src/justificatifs/textes.js` (§ 11.2 de l'audit, `fix/vsc-03a-textes`), puis **recette de bout en bout de VSC-03a** (`test/vsc-03a-recette`, sans code). **Fahd** : VIT-09e puis VIT-32. **Alexis** : date limite le 12 déc. à midi. **Whissy** : rien depuis le 10 déc.

## État au 11 décembre 2026, 18 h 30 (coordinateur, clôture de la session du matin)

**Fusionnées le 11 déc.**, chacune en un seul commit, CI verte : **#480** (S3, liens HTTPS de l'école, 0114, `6011a864`), **#482** (QUA-16, `8aafa2da`), **#485** (QUA-17, `5331dd22`), **#488** (VSC-03a lot 2, téléphone, `767158f8`), **#487** (VSC-03a lot 3, site, `d1a199f4`), **#486** (QUA-17d, skills `protection-donnees` et `juridique`, `1bd460dc`). La fonction des justificatifs est sur `main`, **éteinte**.

**Ouvertes, à relire ou fusionner** : **#490** (S6, type de fichier refusé = 400, Codex, relu : prêt, fusion à CI verte) ; **#491** (QUA-17d, clôture) ; **#489** (MOB-08, avenant `expo-sqlite` avec SQLCipher : dépendance, au chef) ; **#484** (cette coordination) ; **#483** (plans des lots 2 et 3, déjà portés par #487 et #488 : à fermer ou fusionner).

**En cours** : **Cursor** (version C, #457) : rapprochement de M5 avec le socle de #488 (garder `main` pour `mobile/src/justificatifs/**`), refaire l'envoi d'un justificatif (il n'atteignait pas le serveur), puis les liens de l'école. **Codex** : BIB-07a, plan coupé (`b8ae065e`), questions 1, 5, 6, 7 **au chef**. **Ami du chef** : `fix/uix-arabe-hors-selecteur` (plan `a600225e` visé : `ar` hors du sélecteur, tests unitaires du site dans la CI). **MOB-15** (session Claude) : audit de design de la version C, plan `cbd41dc5` visé avec quatre ajouts. **Fahd** : VIT-09e (ses logos remplacent ceux de VIT-09d, 20 + 4 nouveaux, `-petit` à dessiner par lui) puis VIT-32 (avatars sur la vitrine) ; message envoyé par le chef.

**Alexis** : date limite le **12 déc. à midi** ; rien poussé depuis le 9 déc. Ensuite, Codex reprend ses branches sans les réécrire. **Whissy** (#471) : rien depuis le 10 déc., 12 h 19.

## État au 11 décembre 2026, 1 h (coordinateur)

**Fusionnées depuis le 10 déc. au soir** : #461, #464 (DOC-03 lot 1, 0113), #475 (plan VSC-03a), #384 (MOB-09, après l'essai en mode avion), #474 (coordination, skill `securite-droits`), #477 (avatars 3D de Fahd, `.blend` gardés : décision du chef), **#473** (QUA-15), **#479** (S6). Les PR dont des commits portent une ligne de co-auteur Claude se fusionnent en un seul commit au message propre.

**Plans validés par le chef le 10 déc.** : VSC-03a (0115), S6, S3 (0114). Visas du coordinateur : plan B de la version C, section M4.

**Ouvertes** : **#478** (VSC-03a lot 1, ami du chef) : relue, corrigée, CI verte ; il reste à fusionner `main` et à passer à 400 les refus de contenu (réponse 3 du chef pour S6), puis fusion. **#480** (S3, Codex) : **rouge**, la Bibliothèque d'une seconde école répond 503 ; correctif demandé, toute la suite d'intégration à lancer. **#457** (version C, Cursor) : verte ; M4 en cours, puis M5 et les liens de l'école ; fusion en un seul commit à la fin.

**Alexis** : date limite le **12 déc. à midi** (MOB-02 lot 2, MOB-08 natif, correctifs de #437) ; ensuite, Codex reprend ses branches sans les réécrire. **IAG-02** reste en attente.

**11 déc., 1 h 10** (coordinateur) : **M4 de la version C relu, prêt** (`24c487f6`, écart « Ouvrir sans fichier » accepté ; Metro à relancer avec `--clear`). **#480** : cause trouvée (le test reposait sur le cache `identite()` partagé entre écoles), correctif envoyé à Codex. **Chef** : PRD par rôle, app flow, design brief, feuille de route et plan de conformité (loi 09-08, RGPD, ASVS niveau 2) à écrire par une **session Claude neuve** (QUA-16 et QUA-17, [fiche](missions/qua-16-17-prd-conformite.md)).

**11 déc., 3 h 30** (coordinateur) : **#481** (coordination) et **#478** (VSC-03a lot 1, 0115) **fusionnées**, chacune en un seul commit, CI verte. **#480** (S3) : correctif de Codex (`5b288b89`, fiche `50c603f5`) prêt, à pousser par le chef (Codex est sans réseau ; poussée refusée au coordinateur par le contrôle des permissions). **Version C** : M4 prêt (CI verte) ; M5 lancé, plan d'abord. **BIB-07** : plan de Codex (`eae68772`, non poussé) au chef. **Mémoire du poste** : 115 Mo libres pendant les tests de l'ami du chef ; les suites d'intégration locales ne sont pas probantes, la CI fait foi.

**11 déc., 10 h 15** (coordinateur, après le redémarrage du poste) : **#480** (S3) poussée par le chef (`50c603f5`), CI en cours, fusion à CI verte. **#482** (QUA-16) ouverte : plan validé par le chef, cinq documents écrits, contenu à relire. **QUA-17** : plan validé par le chef, documents à écrire. **#483** (plans des lots 2 et 3 de VSC-03a, session de l'ami du chef, Sonnet 5.5) : lot 2 confirmé à Cursor (M5), le plan sert de référence ; lot 3 au chef. **M5 de la version C visé** avec sept ajouts. **Metro** : le surveillant expirait (240 s) sur le poste surchargé ; à relancer après le redémarrage. **BIB-07** : plan de Codex au chef (non poussé).
## État au 10 décembre 2026, soir (coordinateur)

**Mandat élargi** (chef, 10 déc. au soir) : le coordinateur reprend tout le projet. **Ordre : D (mobile), puis B (ADM-01, rôles et droits, un portail par rôle). C en pause** ; ses PR déjà codées se finissent. **A : pas pour l'instant.** Fusion par le coordinateur d'une PR relue « prête », CI verte, sans conflit ; migration ou droits sans visa : au chef ([decisions.md](decisions.md), 10 déc.).

**Fusionnées** : #456 (coordination du 9 déc.) ; #461 (plan DOC-03, visé) ; **#464** (DOC-03 lot 1, 0113, `8377af33`, en un seul commit) ; **#475** (plan VSC-03a, `9ec11a4b`) ; **#384** (MOB-09, pdf.js dans l'application, `506cfe23`, en un seul commit, après l'essai en mode avion sur l'émulateur) ; **#435** (ADM-01, douze rôles, migration 0112 : `3fef053c`, CI verte). **Remises à jour de `main` et poussées** (sans réécriture) : #435 (ADM-01, douze rôles, `323f6398`), #384 (MOB-09, `3139eab0`, `expo-asset` en SDK 58, mobile 182/182). **Ouverte** : #473 (QUA-15, poussée pour Codex, qui est sans réseau).

**Sécurité** : #435 tient seule. **#437 est bloquante** : trois défauts importants, dont un retrait de responsable de filière qui laisse les droits ; détail sur la PR. Nouveau skill `securite-droits`.

**Application C vue sur l'émulateur** (`hestim_pixel`, démo fictive) : connexion, Aujourd'hui, Planning (semaine), Études, Ressources, sans défaut bloquant. **Défaut** : « À venir » montre deux fois l'examen du 14 déc. (13 h 30, G-Salle Polyvalente), une fois sous le nom « Examen écrit : … », une fois sous le nom du cours. À corriger dans C (session de la version C).

**Alexis** : aucun commit depuis le 9 déc., 8 h 49. Il tient le lot 2 (MOB-02), le lot 3 (MOB-08 natif) et ADM-01. Une date de reprise est à fixer par le chef (question 17 de MOB-13).

## État au 9 décembre 2026 (coordinateur)

**10 déc., 0 h** (coordinateur) : **#472** (SDK 58) **fusionnée** par le chef (`06dc43a1`) ; son essai sur émulateur ou téléphone se fait sur `main` par la session de la version C (chef). **#470** (MOB-06) **fusionnée** (`5d6a4ad8`, 9 déc. 23 h 53). Le chef : **finir toute la version C** (données fictives et données du chef), chaque écran suivi sur l'émulateur et sur son téléphone. **MOB-14** ouverte : instance de démonstration du mobile sur le VPS, à part de la production (chef) ; plan par une session Claude neuve, au chef. #450 (Alexis) sans commit depuis le 9 déc., 8 h 49 : ses messages de 22 h 10 et 22 h 18 attendent d'être transmis.

**9 déc., 22 h 50** (coordinateur) : **#472** (SDK 58) et **#470** (MOB-06, préchargement, socle) ouvertes par la session de la version C ; #469 : le chef la fusionne (le parcours de démonstration tournait encore à 22 h 45). **Version A (MOB-12a, #471) : plan validé** ; Whissy gère désormais elle-même sa branche et ses plans, la coordination ne vérifie que ce qui entre sur `main` (chef).

**9 déc., 22 h 35** (coordinateur) : **le coordinateur ne coordonne plus que le mobile** (chef). Préalable au socle : `main` en **SDK Expo 58**, PR à part, par la session de la version C ; puis le socle (lot 2 d'Alexis, lot 1 de C). Les écrans d'enseignant de C viennent après l'étudiant ; Alexis prépare son socle en parallèle. **Codex indisponible** : QUA-15 et IAG-02 restent dans sa boîte, non lancées ; leur suivi est hors du mandat du coordinateur pour le moment.

**9 déc., 22 h 15** (coordinateur) : **le mobile d'abord.** Le plan **MOB-13** « Finir l'application mobile » est **validé par le chef** (#469, avenant 1 : données suivies depuis Odoo en continu pendant le pilote) ; il fusionne dès sa CI verte. Répartition ([fiche](missions/mob-13-finir-application.md)) : Alexis, lot 0 (#450 à corriger), puis lots 2 et 3 et la version B ; Whissy, MOB-09, MOB-01 et la version A ; la session de la version C (MOB-12), lots 1 et 5 et la version C ; **deux sessions Claude neuves**, à ouvrir par le chef : **VSC-03a** (justificatifs d'absence) et **ADM-03b** (synchronisation avec Odoo), plans au chef. **IAG-02** : mission déposée chez Codex (conception seule), après le plan court de QUA-15. #467 attend toujours le visa du chef.

**9 déc.** (coordinateur) : **le chef suit les six recommandations** ([decisions.md](decisions.md), 9 déc.). #452 (EDT-06) fusionne (0111) ; pile ADM-01 : accord de principe (0112), #435 fusionne `main` d'abord ; PLA-03b reprend la branche du 15 nov., #446 reste un relevé ; MOB-02 à Alexis (#450) ; #448 reportée après le pilote ; **QUA-15 à Codex** (déposée le 9 déc., lancée le 10 déc.). Aucun commit nouveau sur les PR depuis la nuit ; #452 toujours à `4752c039`, la tête relue, six contrôles requis verts.

**Nuit du 8 au 9 déc.** (coordinateur) : **#455** (coordination) fusionnée par le chef à 20 h 08, CI requise verte. **Relu**. ADM-01 : les trois correctifs d'Alexis tiennent (`conditionPortee` exige le droit, `49c4657f` ; 400 au lieu de 500, `23712aaa` ; droit `devoirs.ecrire`, `5bafbbc2`). Restent `origin/main` à fusionner dans #435 (CI rouge de l'ancien `main`) et la pile à remettre sur sa nouvelle tête ; la migration 0112 et la pile restent au chef. **#452 (EDT-06) prête** : fusion au chef (migration 0111, visée avec le plan). **#450 (MOB-02) au chef** : plan juste, à compléter par le skill `conception-mobile` ; MOB-02 figure aussi dans la liste de l'agent de Whissy. **#446 (PLA-03b) au chef** : il contredit le plan validé le 15 nov. (C-1 réintroduite) ; la branche locale `feat/pla-03b-schema-depart`, jamais poussée, porte ce plan, deux étapes sur quatre et dix fichiers non commités. **#447 prête** dès que sa CI est verte (`main` à fusionner). **#448 au chef** (plans VIT-16 et VIT-02 non validés, code écrit avant). **#426** toujours en conflit, sans commit depuis le 7 déc. ; rappel sur #422. **Skills** : `audit-vitrine` cité dans les fiches VIT-30 et VIT-16 ; le bloc D et UIX-10h n'ont pas encore de fiche : `conception-mobile` y sera cité à leur écriture. **Dette** : fiche QUA-15 proposée (`missions/qua-15-tests-dates-memoire.md`) : la séance du jeu d'essai (4 janv. 2027) fera tomber la suite d'intégration dès le 5 janv. ; la fuite de mémoire reste contournée par les lots de #434. Agent au chef.

**Fusions du 8 déc. au soir** (même règle) : #451 (skills d'interface : `conception-mobile`, `audit-vitrine`, six skills d'Expo et un de Callstack), #454 (**VIT-31**, la première section de l'accueil, phrases validées par le chef ; mission close) et #453 (coordination). **#426 (VIT-30) est en conflit** depuis VIT-31, dans `vitrine/tests/accueil.test.js` : garder les deux côtés, résolution donnée sur #422 ; EDT-06 reste d'abord. **Nettoyage des branches et des dossiers** (chef) : voir `decisions.md`, 8 déc.

**Fusions du 8 déc.** (coordinateur, mandat permanent du chef ; CI requise verte et aucun conflit à chaque fois) : #449 (dates du test de la marge relatives au jour : `main` redevient verte), #443 (coordination), #436 (MOT-13c, conception), #381 (EDT-09, conception) et #382 (IAG-02, conception). **Les trois conceptions entrent comme documents : la fusion n'est pas un visa.** Leur ligne « Validé » reste vide et aucun code ne commence avant le visa du chef. Restent ouverts : les questions 1, 5 et 7 de MOT-13c, et la demande d'EDT-09 relayée à RLufwa (captures du chef, étude 20 de #447).

**Avant les fusions, le 7 déc. au soir** : aucune fusion. **`main` était rouge sur « Test Backend »** (lot 3) depuis le 8 déc. : `margeActivation.test.js` écrivait une date d'effet en dur (2026-12-07), passée depuis ; toutes les PR tombent dessus (#443, #447, #448). Correctif de test seul, relancé en local sur MySQL 8.4.13 (7 sur 7 ; l'ancien test échoue 2 fois sur 7) : `fix/mot-14-marge-date` (`45867e98`), **à pousser par le chef**, puis à fusionner avant toute autre PR.

**Relu** : #436 (MOT-13c, conception) **au chef** ; la pile ADM-01 (#435, #437, #438 à #441, #444, #445) **au chef**, deux corrections demandées à Alexis (`conditionPortee` sans droit ; création et suppression d'un devoir gardées par `devoirs.lire`) ; #426 (VIT-30) prête dès que les deux captures pleine page sont jointes. **Décidé** : EDT-06, question 15 (délai de convocation au catalogue, sans réglage dans le panneau). **Relayé** : UIX-14 à Alexis (#435), EDT-09 à RLufwa (#381).

**Sans propriétaire** : #391 (EDT-02a). Claude n° 2 a demandé une session neuve le 6 déc. (point 13) ; son dossier garde trois fichiers non commités (push des avis écrits en lots) ; la PR est en conflit avec `main` et son parcours `affectations` était rouge le 6 déc. Proposition au chef : une session Claude neuve dans `..\travaux-planner\edt-02-horaires-saisonniers`, avec le prompt de la fiche de coordination du 8 déc.

## État au 7 décembre 2026 (coordinateur)

**Depuis le 5 déc., 11 h** : 14 PR fusionnées. Le module STA est presque entier : STA-01 (#230), STA-03 (#373, et sa lecture par le mobile, #411), STA-04 (#399), STA-02 lot 1 (#400) et lot 2 conçu (#409), avec six parcours (#402 à #407). Deux conceptions : MOT-05 (#415) et FOR-01 (#413). Les lignes des fonctions sont reprises dans le tableau ; COU-12 et MOB-11 y entrent. Les missions STA-01, STA-03 et QUA-14 (fusionnées) sont retirées.

**43 PR ouvertes**, dont 7 brouillons. **CI rouge** : #391 (EDT-02a) et #53. **En conflit avec `main`** : #419, #417, #395, #392, #387, #386, #385, #372, #322, #269, #215, #194, #168, #164 et #53. **Sans mise à jour depuis plus d'une semaine** : #53, #164, #168, #194, #215, #227 et #280.

**Fonctions qui n'ont de ligne ni ici ni dans leur module** : UIX-12 (#388), VIT-29a à VIT-29c (#368, #370, #374), EDT-09 (#381), IAG-02 (#382) et MOT-14 (#331, #367, #371, #375). Les sessions qui les tiennent les inscrivent dans leur module ; le coordinateur les reporte ici ensuite.

**Avancement du projet** (chaque fonction compte pour une, sans poids de taille) : 216 fonctions, sans BIB-01 ni BIB-02 (absorbées). 35 faites (16 %), 11 en partie (5 %), 32 en cours ou en PR (15 %), 105 à faire ou à concevoir (49 %), 33 reportées, gelées ou conditionnelles (15 %). Sur les 183 du périmètre actif : **19 % faites**, **27 %** en comptant le partiel pour moitié et l'en-cours pour 30 %.

**Vers le pilote du supérieur** (étapes 1 à 3 du [README](README.md), § 2 ; ligne d'arrivée du 21 nov. : une deuxième école du supérieur se configure seule et tourne un semestre complet) :

| Étape | Fonctions | Faites | En partie | En cours | À faire | Avancement pondéré |
|---|---|---|---|---|---|---|
| 1. Fondations | 9 | 2 | 3 | 3 | 1 | 49 % |
| 2. Plusieurs écoles | 13 | 0 | 2 | 2 | 9 | 12 % |
| 3. Le supérieur jusqu'au bout | 50 | 6 | 3 | 10 | 31 | 21 % |
| **Total** | **72** | **8** | **8** | **15** | **41** | **23 %** |

Ce tableau suit encore la ligne d'arrivée du 21 nov. ; l'étape 2 (plusieurs écoles, aucune fonction faite) en était le chemin critique. La décision du 7 déc., ci-dessous, la remplace pour le pilote.

**Décisions du chef du 7 déc.** ([decisions.md](decisions.md)) : le cœur de Planner pour le pilote est la planification avec son studio, l'appel, les devoirs et les supports de cours. **Une seule école du supérieur**, sur sa propre installation (D-01), et non plusieurs écoles d'un coup. Les chantiers deviennent des **blocs courts** : A (héberger une école seule), B (l'école se configure seule) et C (la planification et son studio) s'ouvrent ; D (l'appel), puis E (les devoirs et les supports) suivront. VSC est fermé ; PLA est en pause, sauf PLA-03 ; la préparation de l'école pilote est dégelée (Q-09, VEN-06). Les PR déjà codées hors des blocs se finissent une à une ; aucune fonction neuve hors des blocs.

**Les blocs, mesurés au 7 déc.** : A, 6 fonctions, aucune faite, 4 commencées ; B, 3 fonctions, une conception en PR ; C, 8 fonctions, aucune faite, 5 commencées ; D, 4 fonctions, MOB-07 en PR (#393) ; E, 7 fonctions, 5 en PR (COU-02, COU-04, COU-05, COU-12, BIB-06). **Pilote, 28 fonctions : aucune finie, 16 commencées, environ 19 % en pondéré.**

## État au 5 décembre 2026, 11 h (coordinateur de nuit, clôture)

**CI de `main` à `685f02cf`** : entièrement verte, publications comprises. **Poussée sans PR** : `etude/mot-14-banc-solveur` à `25c8ed42`. Les documents vivants du noyau (`MODELE_MATHEMATIQUE.md`, `MATRICE_ECARTS.md`, `PARAMETER_CATALOG.md`) citent maintenant `solver/…/noyau/`. **Agents** : tous libres. **La PR de cette coordination (#344)** est fusionnée en dernier.

## État au 5 décembre 2026, 6 h 50 (coordinateur de nuit)

**Fusionnées** : **#343** QUA-13 lot a (6 h 43) ; **#342** correctif de l'import des enseignants (6 h 47). CI verte avant chaque fusion ; CI de `main` à `685f02cf` en cours.

**Fusionnées cette nuit par le coordinateur, en tout** : #337, #338, #326, #325, #319, #339, #327, #340, #341, #343, #342. **Attendent le chef** : #331 (plan R14, Q52 et Q53) ; #322 (coordination du 30 nov., contenue dans `main`, à fermer) ; la PR de cette coordination.

## État au 5 décembre 2026, 6 h 15 (coordinateur de nuit)

**Fusionnée** : **#341** ADM-11 (5 h 01) ; CI de `main` entièrement verte à `d443c6fb`, publications comprises.

**PR ouvertes** : **#343** QUA-13 lot a (recette automatique du profil administration : base neuve → premier mois publié, 27 étapes réussies, 4 attendues ; faute injectée prouvée) ; **#342** correctif de l'import des enseignants (trouvé par la recette : compte orphelin quand le département manque ; régression rouge sur `main`, verte avec le correctif). CI en cours pour les deux. #331 (R14) attend le visa du chef.

**Poussées sans PR** : `etude/mot-14-banc-solveur` (le banc compile le noyau de `solver/`, `98e38a53`).

**Manques trouvés par la recette** (étapes « attendues ») : amorçage depuis l'écran (PLA-05), assistant (ADM-04), **création d'un enseignant à l'unité** (aucune fonction : question au chef), import global (ADM-03).

## État au 5 décembre 2026, 4 h 55 (coordinateur de nuit)

**Fusionnée** : **#340** QUA-14 (4 h 28, CI verte). CI de `main` après #327 : tous les tests verts ; seul le job « Publier solver » échoue (Maven Central a répondu 429 pendant la construction de l'image), non relancé.

**PR ouverte** : **#341** ADM-11 (migration **0098**, plan et migration visés par le chef le 2 déc.) : recette complète du coordinateur, parcours ADM-11 et Calendrier 3/3 après les corrections de l'agent de Cursor (`d14cb04d`), puis 2/2 sur l'arbre réuni avec #340 ; CI en cours.

**En cours** : **QUA-13 lot a** (profil administration, de la base neuve au premier emploi du temps publié) : sous-agent du coordinateur, `test/qua-13-recette-automatique` remise sur `main` (`a3562d3c`), base jetable sur le port 3351 ; R14 (Claude n° 1, pas encore commencée à 4 h 50). **Bloquées** : ADM-01 et ADM-03 attendent VSC-01 (conception à geler, #215).

## État au 5 décembre 2026, 4 h 15 (coordinateur de nuit)

**Fusionnées depuis 3 h 10** : **#339** E2, le noyau dans `solver/` (3 h 24) ; **#327** UIX-11 accueil de l'administration (3 h 57, vérifiée en local sur l'arbre fusionné avec `main`, parcours 16/16).

**PR ouverte** : **#340** QUA-14 (preuve complète par Claude n° 1, fiche 17 ; `main` fusionnée, conflit de `QUA-qualite-docs.md` résolu ; CI en cours).

**En cours** : ADM-11 (agent de Cursor) : recette du coordinateur faite côté serveur et migration ; les parcours ont trouvé un défaut d'affichage (« Aucun pays » invisible) et un libellé d'année deviné : corrections en cours ; R14 (Claude n° 1, révision et prototype hors dépôt).

## État au 5 décembre 2026, 3 h 10 (coordinateur de nuit)

**Fusionnées cette nuit par le coordinateur** (exception du chef pour la nuit) : #337 (marge, étape 5, 2 h 41 : la marge est entière sur `main`), #338 (coordination, 2 h 42), #326 (plan MOB-11), #325 (plan QUA-13), #319 (plan DOC-02), à 2 h 43 (plans visés par le chef le 30 nov., documentation seule).

**PR ouvertes** : **#339** E2 (CX-25, le noyau entre dans `solver/`, branché à rien ; recette complète du coordinateur ; CI en cours) ; #327 UIX-11 accueil admin (vérifiée en local sur l'arbre fusionné avec `main` : site vert ; serveur en cours) ; #322 (coordination du 30 nov.) entièrement contenue dans `main` : à fermer par le chef.

**En cours** : ADM-11 (agent de Cursor, migration 0098 au plan visé par le chef ; recette du coordinateur en cours) ; QUA-14 (preuve par Claude n° 1, puis PR par le coordinateur) ; R14 (révision après contestation, confiée à Claude n° 1 après QUA-14).

## État au 5 décembre 2026, 2 h 30 (coordinateur de nuit)

**Fusionnées le 5 déc. à 1 h 05 par le chef** : #329 (coordination des 2 et 3 déc.), #333 (marge, étape 3, migration 0100), #334 (marge, étape 4), #332 (T5, parcours et applications). **À fusionner** : #337 (marge, étape 5 ; `update-branch` fait à 2 h 10, tête `39996a15`, CI en cours), puis #338 (cette coordination).

**En cours** : QUA-14, preuve par Claude n° 1 (rouge faite, verte vers 3 h UTC), puis relecture et PR par le coordinateur ; **CX-25 = E2** relancée chez Codex à 2 h 05 (`feat/mot-14-noyau-produit` remise sur `origin/main` avec #333, `cff0b7fc`) ; **R14** relue, en contestation avant le plan au chef.

## État au 5 décembre 2026, 1 h (coordinateur)

Le détail est dans [decisions.md](decisions.md) (5 déc.).

**Fusionnées le 4 déc.** : #335 et #336 (audits de `dompurify` et `cross-spawn`). **À fusionner, dans l'ordre** : #329, #333 (migration 0100), #334, #337 (étape 5 de la marge, après `update-branch`), #332 (T5). Les parcours de l'appel étaient rouges par passage de minuit UTC pendant la CI (jobs à relancer) : correctif **QUA-14** confié à l'agent de Cursor.

**Applications de Planner (T5)** : réponses 16 à 24 confirmées par le chef le 5 déc. ; RES-01, RES-02, SUI-01, IAG-01 inscrites « à concevoir » ; VEN-01 : conception à écrire.

**En cours** : MOT-14 ; R14 (construction avec paquets durs, recherche sans code) chez Claude n° 2.

## État au 2 décembre 2026, 22 h 30 (coordinateur)

Le détail est dans [decisions.md](decisions.md) (2 déc.).

**PR ouvertes, dans l'ordre de fusion** : #324 (identifiants de l'app et audits npm, à fusionner en premier), puis #320, #321, #323, #325 et #322 ; #319 DOC-02 après le push de `76bff2e5` (conflit résolu).

**Prêt, à pousser** : UIX-11 accueil admin (`effce428`) ; MOB-11 (`f44cfd82`, plan visé) ; J1 (`922c2fa1`, sauf l'image au visa du chef).

**Visés par le chef (22 h 50)** : image de J1 ; réponses 2 à 6 d'ADM-11 (0098 à écrire). COU-12 et COU-02 : à corriger par l'agent de Cursor.

**En cours** : MOT-14 (programme v2 du solveur, demande directe du chef) : audit fait, défaut critique corrigé (`fix/mot-14-score-stable`, PR à ouvrir), banc sur le serveur partagé, pilote fini ; noyau Java (CX-09) et SCIP (CX-08) intégrés ; essai OR-Tools mesuré (sans fusion) ; campagne des départs en cours ; Codex sur CX-10 (contraintes déclarées du noyau). Priorité du chef : le solveur, supérieur privé d'abord.

**Toujours en attente** : recette MinIO de BIB-06 ; expert-comptable pour FIN-01 ; session du lot a de QUA-13.

## État au 30 novembre 2026, 19 h 45 (coordinateur, nuit)

**Fusionné depuis 18 h 40** : #317 VIT-26 (personnages du site), #316 FIN-01 (plan visé), #318 (coordination du soir).

**À pousser et fusionner par le chef** : #319 DOC-02 (plan visé) ; INS-03 (`feat/ins-03-accreditation`, `14c1517d`, visa reporté et relu) ; l'**étude des parcours par rôle** (`etude/parcours-par-role`, `3ab7d4ec`, livrée le 28 nov., jamais poussée ; fusion sans conflit avec `main`) ; puis cette branche.

**Lancé** (choix du chef, 30 nov. vers 19 h 40) :
- **QUA-13** : Codex écrit le plan des profils de recette automatiques (aucun code avant le visa du chef) ;
- **QJE-18** : session Claude à ouvrir par le chef : elle reporte le visa du 28 nov. dans l'étude (PR), puis écrit la fiche de J1 « Le Courrier du port », au visa du chef avant tout code.

**Toujours en attente** : recette MinIO de BIB-06 (base sur le port 3326) ; relecture de FIN-01 par un expert-comptable avant le chantier FIN.

**Agents** : Codex sur QUA-13 ; agent de Cursor libre (conception de l'étape 3 terminée, six plans visés) ; session QJE-18 à ouvrir.

## État au 30 novembre 2026, 18 h 40 (coordinateur, soir)

Ce qui a changé depuis 16 h 15. Le détail est dans [decisions.md](decisions.md) (30 nov., 16 h 18 à 18 h 40).

**Fusionné le 30 nov. au soir** : #308 MOB-08, #309, #310, #311, #313 RHP-01, #314 DOC-01, #315 INS-01, #312 (coordination du 30 nov.), #306 VIT-25 (lot Emploi du temps).

**À fusionner par le chef** :
- **#317 VIT-26** (`471a49da`, poussée) : avec VIT-25, Emploi du temps dépassait EP-19 (228 Ko avec la planche du geste) ; Codex a allégé les images sans toucher au seuil, aux placements, au geste ni aux MP4 : 198 Ko ; relue et rejouée : prête ; CI en cours ;
- **#316 FIN-01** : visé par le chef (seize réponses, toutes les propositions ; code après VEN-02 ; relecture d'un expert-comptable avant le chantier) ; visa reporté (`92e069ea`), à pousser ;
- puis cette branche de coordination.

**Plans** : **DOC-02 visé** par le chef (migration 0096 ; visa reporté `5c36904f`, push et PR à faire) ; **INS-03 visé** par le chef (migration 0097 ; état dans une table INS, `Filiere` inchangée ; report du visa en boîte, puis push et PR). La conception de l'étape 3 par l'agent de Cursor est terminée : six plans visés (RHP-01, DOC-01, INS-01, FIN-01, DOC-02, INS-03).

**BIB-06** : recette MinIO par le chef, toujours en attente (base sur le port 3326).

**Agents** : Codex libre ; agent de Cursor : un message en boîte (report du visa d'INS-03), le chef lui dit « lis ta boîte ».

**Ensuite** : relire le report du visa d'INS-03 ; QJE-18 (session Claude à ouvrir par le chef) ; QUA-13.

## État au 30 novembre 2026, 16 h 15 (coordinateur)

Ce que contient ce tableau, en une vue. Le détail est dans « Missions en cours », dans le tableau des fonctions et dans [decisions.md](decisions.md) (30 nov.).

**Fusionné le 30 nov.** : coordination du 29 nov. (#302, #305, #307), vers 9 h 40 ; **#285 QJE-15** (jeux par niveau), vers 11 h 20.

**PR ouvertes, relues, CI verte, à fusionner par le chef** (les migrations passent par sa fusion) :
- **#306 VIT-25**, lot Emploi du temps (`b8290b7f`) : relue le 29 nov. ; l'état de fusion est « inconnu » sur GitHub, à vérifier ;
- **#308 MOB-08** (`93f93678`, migration 0089) ; **#309 copie saisie** (`69a9d0ca`, 0090) ; **#310 sondage papier** (`2931ded1`, 0091) ; **#311 Robot Route** (`0674e095`, `main` fusionnée, sans migration) ;
- **plans visés** : **#313 RHP-01** (0093) ; **#314 DOC-01** (0094) et **#315 INS-01** (0095), dont l'agent de Cursor reporte le visa dans un commit à pousser ; **#316 FIN-01** : plan prêt, **questions au chef à une prochaine séance** (son code attend aussi VEN-02) ;
- **#312** (cette coordination) : à repousser, la branche a avancé.

**Prêt, à pousser** :
- **VIT-26, personnages du site** (`feat/vit-26-personnages-site`, `1208c75f`) : six personnages modelés dans Blender, validés par le chef ; trois placements (accueil B, Emploi du temps A, Comparer B), vrai geste du bras (640 ms, une fois) et expressions ; parcours stable, mouvement réduit prouvé ; EP-19 sous le plafond. Sources `.blend` et GLB, poses et expressions dans `..\travaux-planner\atelier-personnages\` (hors du dépôt public).
- **BIB-06** (`feat/bib-06-api-documents`, `7a9d33d0`, migration 0092) : MySQL 8.4 vert ; **recette MinIO par le chef**, puis push et PR (pas encore poussée).

**En cours chez les agents** :
- agent de Cursor : report des visas de DOC-01 et d'INS-01, puis conception de **DOC-02** puis **INS-03** (accord du chef ; hors chantier, plans seulement) ; consignes en boîte ;
- Codex : libre (sans éditeur) ; la session de l'éditeur a une consigne d'arrêt des images générées en boîte ;
- Alexis : #229, #265, #230, #269 à corriger (messages en attente de transmission).

**Ensuite** : questions de FIN-01 au chef ; QJE-18 (session Claude à ouvrir par le chef) ; QUA-13 (recette automatique, plan à écrire).
## État au 29 novembre 2026, 16 h 50 (coordinateur, soir)

**Fait depuis le 26 nov.** (fusionné dans `main`) : plan de QJE-17 (#291), QJE-17a modules QUI, JEU, IAG (#292), coordination du 26 et du 27 nov. (#287, #288), montée d'Astro et audit du site (#293), coordination du 28 nov. (#301), « 1 absents » (#296), parcours sans appareil, plan (#297), M-2a le quiz imprimé (#299) : fusionnées le 29 nov., ADM-02a (#281), VIT-23 (#282), M-11 (#283), VIT-20f (logos #284, grilles #286), Q-20 l'identifiant de connexion (#270), correctif du parcours IIIA (#289), neutralité : emplois du temps réels hors du dépôt (#290), **M-1 la feuille d'appel saisie après coup (#300) ADM-02b la page « Configuration » (#294), VIT-24 (#295) et le premier lot de VIT-25 (#298), le 29 nov. vers 14 h ; ADM-02c, l'onglet « Règles de génération » (#303), vers 14 h 45 ; EXP-06, le premier administrateur (#304), vers 16 h 15**.

**Prêt ou presque, attend le chef** :
- **VIT-25, lot Emploi du temps** (`feat/vit-25-videos-site`, `b8290b7f`) : **relu, prêt pour la PR** (16 h 40) ;
- #285 (QJE-15) : CI toujours rouge (mobile, `GroupeJeux.jsx:63`) ; la correction est dans la boîte de l'agent de Cursor, **non lue** (le chef lui dit « lis ta boîte ») ;
- copie saisie (`feat/ep18-copie-saisie`, `64b51cce`, 0090) : **relue, à corriger** (mode direct, route sans test, module QUI) ;
- sondage papier (`feat/ep18-sondage-papier`, `39ba1513`, 0091) : **relu, à corriger** (anonymat : seuil sur les voix en ligne, décision du chef de 16 h 45) ;
- #302 et #305 (coordination du 29 nov.) : à fusionner avant la PR de cette branche (elle en part) ;
- #280 (QJE-03) : recette Android.

**Plans visés par le chef le 28 nov. au soir** : BIB-06 (sept propositions), parcours sans appareil (questions 1, 3, 4), étude de QJE-18 (tout, dont le rejeu au tableau pour plus tard), VIT-25 (seize propositions) ; style des illustrations de QJE-15 : « Atelier isométrique » (29 nov.).

**En cours chez les agents** :
- Codex : **à court de quota depuis 16 h 30 environ, retour annoncé à 18 h 22**. MOB-08 (code, migration 0089) est **non commité** dans `..\travaux-planner\mob-08-appel-hors-ligne` : ne pas y toucher, Codex reprend ; ensuite la correction de BIB-06 (`modere_le`, `a7f7b6ae`), puis VIT-26 (session de l'éditeur) ;
- agent de Cursor (éditeur seulement, quota sans éditeur épuisé) : a commité le sondage papier (16 h 32) sans lire sa boîte ; **dans sa boîte, dans l'ordre** : correction du mobile de #285 (urgent), corrections de la copie saisie, correction du sondage papier, puis Robot Route (plan visé par le chef à 15 h 55, `fb817e8d`) ;
- coordinateur : copie saisie, VIT-25 et sondage papier relus (16 h 35 à 16 h 45) ;
- Alexis : #229, #265, #230, #269 à corriger (messages en attente de transmission).

**Ce qu'on construit d'abord (chef, 28 nov., d'après l'étude des parcours par rôle)** :
1. premier administrateur d'une base neuve (EXP-06) : plan validé, code en relecture et en test ;
2. appel hors ligne, web et mobile (MOB-08) : plan validé, code après la fusion de M-1 ;
3. parcours sans appareil de l'élève : M-2a fusionnée (#299) ; copie saisie, sondage papier, Robot Route au tableau : plans à écrire (plan visé) ;
4. Bibliothèque et dépôt de documents (BIB-06 à BIB-10) : plan de BIB-06 validé, code chez Codex ;
5. décisions rouvertes : annonces des enseignants, devoirs, relevé du vacataire, mot de passe depuis le téléphone : un plan de produit chacune.

**La suite décidée par le chef (28 nov.)** : construire ce que l'étude des parcours trouve manquant, puis des **profils de recette automatiques** qui jouent chaque parcours complet, de la création du compte administrateur à l'usage de chaque entité, avec un rapport et des captures (mission [QUA-13](missions/qua-13-recette-automatique.md), plan à écrire après l'étude).

## Chantiers

Au plus **3 chantiers ouverts** en même temps, bloqués compris. On ne prend une fonction que dans un chantier ouvert. Un chantier ouvert se termine avant d'en ouvrir un autre à sa place ([organisation.md](organisation.md), § 3).

### Ouverts (3 blocs du pilote du supérieur, décision du chef du 7 déc. ; ils remplacent les huit chantiers ouverts au 5 déc., 17 h 45)

Depuis le 7 déc., un chantier est un **bloc du pilote** : court, fermé avant qu'un autre s'ouvre à sa place ([decisions.md](decisions.md), 7 déc.). Une seule école du supérieur, sur sa propre installation (D-01). Ensuite : **D. L'appel** (MOB-08, MOB-02, MOB-07, MOB-01), puis **E. Les devoirs et les supports de cours** (COU-02 à COU-06, COU-12, BIB-06).

| Bloc | Ouvert le | Fonctions, dans l'ordre | Reste | État |
|---|---|---|---|---|
| **A. Héberger une école seule** (reprend le chantier EXP) | 7 déc. 2026 | EXP-02, EXP-03, EXP-04, EXP-05, PLA-03, EXP-08 | 4 | **recompté le 24 déc.** (chef) : EXP-02 et EXP-03 faits (production depuis le 18 déc.) ; EXP-04 en cours, mise en service avec #587 ; EXP-05 : mise en service à faire ; PLA-03b (schéma de départ) et EXP-08 (intrusion et charge) à faire |
| **B. L'école se configure seule** (reprend le chantier ADM) | 7 déc. 2026 | ADM-01, ADM-03, ADM-04 (modèle du supérieur) | 3 | ADM-02 faite (#281, #294, #303) ; ADM-01 : plan validé par le chef le 6 déc. ; lot a fusionné le 7 déc. par Destroya2 (#395, migration 0108) ; avenant des douze rôles accepté par le chef le 7 déc. ; ADM-03 se fait pour le supérieur sans VSC-07 (chef, 7 déc.) |
| **D. L'application mobile** (MOB-13) | 9 déc. 2026 (chef : le mobile d'abord ; « on finit l'app et ses écrans ») | MOB-13 lots 0 à 7 : MOB-02, MOB-08 natif, MOB-09, MOB-01, MOB-06, MOB-03, VSC-03a, ADM-03b, MOB-12 (test A/B/C), pilote | 9 lots | plan validé le 9 déc. (#469) ; lots répartis ; **trois blocs ouverts depuis le 10 déc. au soir** : C passe en pause (chef) ; priorité D, puis B ; A attend |
| **C. La planification et son studio** (rouvert **par exception**, chef, 24 déc.) | 7 déc. 2026 ; en pause du 10 au 24 déc. ; rouvert jusqu'à la fin d'E3 | EDT-09 : D1 (#599) et E2 (#608) prêtes ; E3a (Codex, `feat/edt-09-e3a-lots`) et E3b (Cursor, `feat/edt-09-e3b-ecrans`) en cours | E3 (deux PR) | **E3 faite** ; ouvert pour **E4 et l'étape 4 d'IAG-02 seulement**, sans fonction nouvelle, refermé à la fin d'E4 (chef, 25 déc., P3) |

**Prochain bloc, à la fermeture de D : F. Inscriptions, heures et frais du supérieur** (chef, 24 déc.) : RHP-01, INS-01, INS-03, puis FIN-01 (sans attendre VEN-02 pour le pilote), INS-02, FIN-02, FIN-04. RHP-01 n'ouvre pas avant la fermeture de D (règle des 3 chantiers). Bilan : [bilan-modules-2026-12.md](bilan-modules-2026-12.md).

### En pause jusqu'après le pilote

| Module | Ouvert le | En pause depuis | Ce qui attend |
|---|---|---|---|
| [PLA](modules/PLA-plateforme.md) | 9 nov. 2026 | 7 déc. 2026 (décision du chef) | PLA-01, PLA-02, PLA-04, PLA-05, PLA-07, et PLA-06 (#164, mesure de D-01) ; PLA-03 passe dans le bloc A |

### Fermés

| Module | Ouvert le | Fermé le | Fonctions |
|---|---|---|---|
| [QUA](modules/QUA-qualite-docs.md) | 10 nov. 2026 | 15 nov. 2026 (fusion de #171) | QUA-03 |
| [JEU (ex-QJE)](modules/JEU-jeux-pedagogiques.md) | 10 nov. 2026, par exception | 18 nov. 2026 (fusion de #196, décision du chef) | QJE-04 |
| [MOT](modules/MOT-moteur.md) | 15 nov. 2026 | 21 nov. 2026 (fusion de #239, décision du chef) | MOT-12, MOT-03, MOT-13a, MOT-13b et le refus de l'activation fine (#238), MOT-02 pour le supérieur (#239) ; **MOT-13c passe à ADM** avec ADM-02 ; **MOT-04 attend la réouverture de MOT**, avec l'alerte de qualité souple à 960 étudiants |
| [EXP](modules/EXP-exploitation.md) | avant le 9 nov. | 7 déc. 2026 (décision du chef : devient le bloc A) | EXP-01 (#172) et EXP-06 (#304) faites ; EXP-02 à EXP-05 et EXP-08 passent au bloc A ; EXP-07 et EXP-09 gardent leur étape |
| [ADM](modules/ADM-administration.md) | 21 nov. 2026 | 7 déc. 2026 (décision du chef : devient le bloc B) | ADM-02 et ADM-11 faites ; ADM-01, ADM-03 et ADM-04 passent au bloc B ; MOT-13c passe au bloc C (chef, 7 déc.) |
| [VSC](modules/VSC-vie-scolaire.md) | 25 nov. 2026, par exception | 7 déc. 2026 (décision du chef) | VSC-01 (#215) finit en document de conception, puis se gèle ; VSC-02 (#269) attend l'étape 6 |
| [MOB](modules/MOB-application.md) | 5 déc. 2026 | 7 déc. 2026 (décision du chef : blocs) | MOB-08, MOB-02, MOB-07 et MOB-01 forment le bloc D ; MOB-09 (#384) et MOB-11 (#366), codées, se finissent ; MOB-03, MOB-05 et MOB-06 gardent leur étape |
| [VIT](modules/VIT-site-vitrine.md) | 5 déc. 2026 | 7 déc. 2026 (décision du chef : blocs) | ce qui est codé se finit : VIT-29 (#368, #370, #374), VIT-30, VIT-02 et VIT-16 ; VIT-28 (rubrique « Solveur ») attend la fin du pilote |
| [EDT](modules/EDT-emploi-du-temps.md) | 5 déc. 2026 | 7 déc. 2026 (décision du chef : blocs) | EDT-01 à EDT-04, EDT-06 et EDT-09 passent au bloc C ; EDT-04 fusionnée le 7 déc. (#265) |
| [COU](modules/COU-espace-de-cours.md) | 5 déc. 2026 | 7 déc. 2026 (décision du chef : blocs) | COU-02 à COU-06 et COU-12 forment le bloc E ; les PR codées (#380, #385 à #387, #390, #392, #394, #397) se finissent |

### Travaux en cours hors chantier, d'avant la règle

| Quoi | Branche ou PR | À faire |
|---|---|---|
| Correctif : le dimanche s'affiche dans l'emploi du temps (CI de `main` rouge le dimanche) | #162 | **fusionnée le 10 nov.** |
| Essai du contexte d'école (base de PLA-01) | #142 | **fusionnée le 10 nov.** |
| MOT-01, partie serveur (MP-1) | #156 | **fusionnée le 10 nov.** |
| Plan par modules | #161 | **fusionnée le 10 nov.** |
| Organisation de l'équipe, module MKT | #163 | **fusionnée le 10 nov.** |
| Diagramme d'architecture `docs/architecture/vue-d-ensemble/` (demandé par le chef le 11 nov., skill `stack-diagram` de l'agence) | #166 | **fusionnée** |
| Inventaire des outils des établissements, modules à créer (hors chantier, accord du chef le 11 nov.) | #167 | **fusionnée** |
| Douze modules de l'inventaire ajoutés au plan (hors chantier, accord du chef le 13 nov.) | #170 | **fusionnée** |
| Étude : comparatif Planner et Odoo + OpenEduCat sur la gestion d'école (hors chantier, demande du chef le 15 nov.) | #174 | **fusionnée le 15 nov.** |
| Plan d'essai d'OpenEduCat Community (étude hors chantier, demande du chef le 15 nov.) | #176 | **fusionnée** |
| Coordination des agents : rôle de coordinateur, skills, fiches de mission (hors chantier, demande du chef le 15 nov.) | #175 | **fusionnée** ; tableau « Missions en cours » confirmé par le chef le 15 nov. |
| Correctif : sauvegarde avant déploiement qui échoue sans bruit (REL-01) | #177 | **fusionnée le 15 nov.** |
| Correctif : audit des dépendances rouge, `backend/` seul (plan validé par le chef le 18 nov. ; `vitrine/` avec la montée d'Astro du 27 nov.) | #198 | **fusionnée le 18 nov.** (#198) |
| Correctif : parcours `sondage` et `espaceCours` rouges après 23 h 55 UTC, fin de la séance du jour des parcours (plan validé par le coordinateur le 18 nov.) | `fix/sondage-minuit` | **fusionnée le 18 nov.** (#202) |
| Correctif : `entreRoles`, `appel` et `appelClasse` rouges vers minuit UTC (créneau des parcours 00 h 00 à 24 h 00, séance du lendemain ; plan validé par le chef le 18 nov.) | #210 | **fusionnée le 18 nov.** |

Exception UIX autorisée par le chef le 15 novembre : **UIX-01a**, accueil des applications et navigation web, `feat/uix-01a-navigation`, PR #184 fusionnée le 15 nov. (`16b542a1`) ; six contrôles verts, 43 parcours réussis. Aucun quatrième chantier ouvert.

Exception QUA-04 autorisée par le chef le 15 novembre (fonction libre, les trois chantiers restent pleins) : `refactor/qua-04-dates`, plan validé, code fait, 51 tests unitaires du site verts.

## Missions en cours

Qui travaille sur quoi, module par module. Tenu par le **coordinateur** ([organisation.md](organisation.md), § 10) : une ligne par branche ouverte, retirée à la fusion. Le détail d'une mission est dans sa fiche, `docs/plan/missions/<identifiant>.md`. Les lignes sans fiche sont des travaux commencés avant le 15 novembre.

| Module | Fonction | Agent | Branche ou PR | État | Dernière relecture | Fiche |
|---|---|---|---|---|---|---|
| EDT | EDT-09 E1 (#589) et IAG-02 I1 (#590) fusionnées ; E2 après EDT-03 | session Claude « studio » | plan de travail d'E2 : `doc/edt-09-e2-plan-travail` (dossier `edt-09-e2-plan`), PR #593 | #589 et #590 (`61fde397`) fusionnées ; #593, 15 questions au coordinateur | 22 h 11, 21 déc. (#590) | [studio-planification-equipe](missions/studio-planification-equipe.md) |
| STA | STA-05, « Mon stage » (migration 0124, plan visé le 18 déc.), lots A puis B | agent de Cursor (sans éditeur) | lot B : `feat/sta-05-site` (dossier `sta-05-site`) | lot A **sur `main`** (#570, `a7549827`) ; **lot B (site) sur `main`** (#573, `bb2164d0`, 12 h 29, avec la liste du référent) ; lot C (application) attend les accès enseignant de MOB-02 et MOB-16 | 19 déc., 10 h 55 | boîte `cursor/entree/2026-12-19-0925-sta-05-serveur.md` |
| QUA | QUA-18 cahier des charges d'ingénieur (Markdown → LaTeX → PDF, besoins matériels mesurés) | Claude, nouvelle session (à ouvrir) | `doc/qua-18-cahier-des-charges` | questions puis plan au visa du chef | 19 déc. (fiche) | [qua-18-cahier-des-charges.md](missions/qua-18-cahier-des-charges.md) |
| ADM | ADM-01 lot c, reprise de la pile #438 à #445 (droits nommés à portée, route par route) | **équipe** : nouvelle session Claude (intégratrice, c1a, c3b) et Codex (c2a, c2c, c3a, c3d) | `feat/adm-01c-reprise` (à créer depuis `main` à R0) | fiche écrite ; **session à ouvrir par le chef** ; Codex après VSC-15b | 19 déc. 0 h 30 : R0 pas lancé | [adm-01c-reprise-equipe](missions/adm-01c-reprise-equipe.md) |
| UIX | UIX-14 écrans de chaque rôle, conception seule, par les tâches de chaque rôle | session Claude (Sonnet 5.5) | `doc/uix-14-ecrans-roles` (`2160c3b0`) | plan **visé par le chef le 20 déc.** (Q1 à Q17, T1 à T14) ; aucun code avant le lot d d'ADM-01 | 20 déc. 18 h 05 : à corriger (quatre retouches de texte) | [uix-14-plan](missions/uix-14-plan.md) |
| PLA | PLA-03b schéma de départ | Claude Code (VS Code, Fable 5.2) | `feat/pla-03b-schema-depart` | plan **validé par le chef** dans sa session (variante R-3) ; code en cours. **Écart du 18 nov.** : trois fichiers modifiés et non commités dans le dossier depuis le 15 nov. (`DEPLOIEMENT.md`, `baseNeuve.test.js`, `contexteEtablissement.test.js`) | 9 déc. : **le chef garde cette branche** (plan du 15 nov., R-3) : à mettre à jour depuis `main` et à finir ; #446 (Qoder) sert de relevé à jour, sans fusion comme plan | [pla-03b](missions/pla-03b.md) |
| PLA | PLA-06 mesure de D-01 | Codex | #164 (brouillon) | banc adapté, sonde A-2 codée (`1cbdfaa`), 24 tests verts ; relu et poussé ; ensuite recette et séries sur le serveur, par le chef | 15 nov. 14 h 05 : prêt | [pla-06](missions/pla-06.md) |
| VSC | VSC-01 modèle de données du scolaire (conception C-5, étude d'impact Q-20) | Codex | #215 (`ac930aea`, poussée le 21 nov.) | plan et sept arbitrages validés par le chef ; N7 écrit (C-5 § 2.1 : périodes différentes par classe ; VSC-04 et VSC-08 partagent inscription, barème, résultat) ; **se termine comme conception, puis se gèle sans code** ; fusion après l'avis des groupes A et B | 21 nov. soir : poussée ; attend les avis A et B | [module](modules/VSC-vie-scolaire.md) |
| MKT | MKT-05 et MKT-09 : vidéo publicitaire et présentation aux établissements (MKT-09 dégelé pour la préparation par le chef) | agent Claude du coordinateur | `mkt/mkt-05-video-presentation` (non poussée) | argumentaire, 3 scripts et plan de 18 diapositives écrits (`2a921691`) ; réponses du chef reçues ; recherche de sources en cours ; vidéo et .pptx après l'accord du chef | 15 nov. 23 h 50 | [mkt-video-presentation](missions/mkt-video-presentation.md) |
| MKT | MKT-09 : la présentation de Planner aux chefs d'établissement, **le produit entier**, pour tous les pays et tous les contextes (demande du chef du 22 nov.) | Codex jusqu'à 14 h 35, puis **session Claude `plan-b-projet-pacte-d9`** (chef) | `mkt/mkt-09-presentation-produit` dans `..\planner-marketing` (`33ec18b`, sans dépôt distant) et dans le dépôt Planner (fiches, `15e5dfde`) | **présentation à envoyer livrée en local** : 22 diapositives aux couleurs du partenaire FinAdmin Tech, plan en 14 parties du chef ; écarts avec la mission tranchés par le chef (contact, concurrents, pilote « 3 mois offerts ») ; **avant l'envoi** : revue `creative-quality-review`, dépôt distant privé, accord de l'équipe sur ses photos, notes du présentateur (chef) | 22 nov. 16 h 55 : relue, conforme aux arbitrages du chef | [mkt-09-presentation-produit](missions/mkt-09-presentation-produit.md) |
| UIX | UIX-10 charte commune (web et Studio quiz, mobile, jeux, StudyLib ; UIX-10g retirée) | Claude (VS Code) | — | UIX-10a (#207), UIX-10b (#235) et **UIX-10d (#251, fusionnée le 22 nov. à 9 h 38)** faites ; **suite : UIX-10e** (les jeux web et mobile, l'accent du Studio quiz ; S, plan court au coordinateur), prompt à transmettre par le chef ; BIB-10 attend le contrat d'API de BIB-06 ; UIX-10c attend les SVG officiels ; **UIX-10f sans objet** | 22 nov. 10 h 55 : 10e à lancer | plan d'UIX-10, § 9 |
| VIT | VIT-06b conservation des journaux de la vitrine (Nginx, Traefik), avant le déploiement | Codex | — | #221 (le code de VIT-06) **fusionnée le 21 nov.** ; VIT-06b attend `N` (VIT-12) et le relevé Traefik du VPS par le chef ; le déploiement, le jour où les douze conditions sont réunies | 21 nov. | [vit-06-mise-en-ligne](missions/vit-06-mise-en-ligne.md) |
| VIT | VIT-15 une page par module, avec le bloc « selon votre équipement » (condition 10) | Codex, après MKT-09 (trame) et VIT-09c (plan) | `feat/vit-15-pages-modules` (à créer) | fiche écrite ; ajouts de l'expertise (C5, PDF imprimé) | 22 nov. : VIT-11 fusionnée, débloquée | [vit-15-pages-modules](missions/vit-15-pages-modules.md) |
| VIT | VIT-16 page Contact complète et page À propos (conditions 10 et 11) | session Claude de VIT-12 | `feat/vit-16-contact-a-propos` (`b6eaae02`, poussée) | plan écrit, « validé avec corrections » : **les corrections et `RÉSEAU` n'ont pas été reçus** ; D1 (une adresse, réponse sous deux jours ouvrés) ; le code après la fusion de VIT-12 | 9 déc. : #448 **reportée après le pilote** par le chef (ouverte, sans fusion) ; skill `audit-vitrine` cité dans la fiche | [vit-16-contact-a-propos](missions/vit-16-contact-a-propos.md) |
| RHP, DOC, INS, FIN | conception de l'étape 3, un plan à la fois (**hors chantier, conception seule**, accord du chef du 30 nov.) ; **terminée** | agent de Cursor (éditeur) | #313 à #316 fusionnées ; #319 DOC-02 (plan visé) ; `feat/ins-03-accreditation` (`14c1517d`, visa reporté, à pousser) | **six plans visés** : RHP-01, DOC-01, INS-01, FIN-01, DOC-02, INS-03 (0093 à 0097 ; FIN sans numéro, code après VEN-02) ; reste : PR d'INS-03, fusion de #319 et d'INS-03 ; aucun code | 30 nov. 19 h 40 : visa d'INS-03 relu, conforme | [conception-etape-3](missions/conception-etape-3.md) |
| VIT | VIT-26b et VIT-26c : personnages modelés dans Blender (six, validés par le chef), squelettes, poses et expressions | Codex sans éditeur ; famille complète par une session Claude du chef (VIT-26c) | `etude/vit-26b-blender` (`e200b36a`) et `etude/vit-26b-famille` (`5173f5c4`), contenus dans `feat/vit-26-personnages-site` | atelier `.blend` et GLB dans `..\travaux-planner\atelier-personnages\` (hors du dépôt) ; les branches d'étude n'ont pas à être poussées seules | 30 nov. 16 h 10 | [vit-26-personnages](missions/vit-26-personnages.md) |
| JEU | QJE-17 séparer les quiz et les jeux pédagogiques partout (site, application, offre, plan) | session Claude `plan-b-projet-pacte-0a` | `etude/qje-17-separer-quiz-jeux` (plan, `f85dd067`, visa `23ca5163`) ; `doc/qje-17a-modules` (17a, `ee9a26e5`, fiche `92e1b335`) | **plan validé par le chef le 27 nov.** (onze réponses ; description des jeux sans nombre ; questions 12 à 15 tranchées par le coordinateur) ; **17a faite** (modules QUI, JEU, IAG ; README ; étude 15 ; VEN) ; 17b (logos, Codex) après VIT-24 ; 17c (site) après VIT-24 et la part du site de QJE-15 ; 17d à 17g ensuite | 27 nov. : plan validé, 17a faite, à pousser | [qje-17-separer-quiz-jeux](missions/qje-17-separer-quiz-jeux.md) |
| JEU | QJE-18 l'atelier des jeux : nouveaux jeux par matière, conçus un à un (étude et catalogue d'abord) | **session Claude neuve**, à ouvrir par le chef (Fable 5.2, sinon Opus 5.5) ; **images : Codex**, sur demande, jeu par jeu | `etude/qje-18-atelier-jeux` (à créer), puis une branche par jeu | **étude commitée** (`etude/qje-18-atelier-jeux`, `bc44598e`, fiche `491fb554`) : onze jeux, trois pour commencer ; questions 6 à 8 tranchées par le coordinateur ; **étude visée par le chef le 28 nov.** (tout), visa à reporter dans le document | 30 nov. 21 h : étude prête (`7085bb5d`, à pousser) ; **J1 « Le Courrier du port » visé et codé** (`feat/qje-18-courrier-du-port`, `1e602d37`, relu, mutants détectés) ; image chez Codex ; session `plan-b-projet-pacte-71` | [qje-18-atelier-jeux](missions/qje-18-atelier-jeux.md) |
| QUI | sortie de ClassQuiz : QJE-03 (joueur natif), puis QJE-06 (plus aucun conteneur ClassQuiz) | Codex | #280 (brouillon, plan `b10f9566`) | plan **visé par le chef** le 26 nov. (quatre propositions retenues) ; le code vient **après VIT-24** (choix du chef du 27 nov.) ; QJE-06 attend le transfert vérifié des quiz de l'école pilote | 27 nov. : après VIT-24 | [sortie-classquiz](missions/sortie-classquiz.md) |
| QUI | QJE-14 : le Studio quiz « comme Google Forms » (sections et logique, tableau des réponses et export, questionnaires non notés, création simple) | Claude (VS Code) | — | plan validé par le chef le 21 nov. (`dfefc613`, 24 réponses) ; **#248 fusionnée le 22 nov. à 9 h 28** ; découpage 14a à 14e ; migrations 0084 à 0086 réservées ; QJE-14f (évaluation des enseignements, 0123) visé le 17 déc. ; **QJE-14a : plan court visé par le chef le 17 déc. (#551), code à l'agent de Cursor** (`feat/qje-14a-modele`) | 17 déc. 23 h 09 : code lancé | [qje-14-studio-forms](missions/qje-14-studio-forms.md) |
| EXP | correctif : retirer le Meilisearch de StudyLib (inutilisé) | agent de Cursor | `fix/exp-retirer-meilisearch` (`1d1451f8`, plan seul, poussé) | **plan court écrit, au chef** (serveur) : question 1 (garder `meili_data` jusqu'à la sauvegarde suivante vérifiée), et l'étape 5 (« redémarrer StudyLib ») à confronter à la décision du 22 nov. (StudyLib ne tourne plus) ; question 2 : proposition retenue par le coordinateur ; `quiz-meilisearch` n'est pas touché | 22 nov. 1 h 05 : **au chef** | [exp-retirer-meilisearch](missions/exp-retirer-meilisearch.md) |
| BIB | BIB-06 à BIB-08 : API des documents, espace de cours, reprise (BIB-05 fusionnée : #252) | **Codex** (plan, puis code) | `feat/bib-06-api-documents` (plan `0b810f4d`, fiche `d7505bff`, `main` fusionnée `8f0aa555`) | **BIB-05 fusionnée** (#252, migration 0087) ; plan de BIB-06 **validé par le chef le 28 nov.** (sept propositions, sans antivirus, sans migration) ; code importé (`7a9d33d0`, correction de `modere_le`), MySQL 8.4 vert, mutant confirmé ; **recette MinIO par le chef**, puis push et PR (migration 0092) | 30 nov. 11 h 05 : prête sous réserve de MinIO | [bib-reconstruction](missions/bib-reconstruction.md) |
| BIB | BIB-09 écrans web de la Bibliothèque, à la charte | Claude (VS Code), après UIX-10d et BIB-10 | `feat/bib-09-ecrans` (à créer) | fiche écrite le 22 nov. ; attend le contrat d'API de BIB-06 ; plan au chef | 22 nov. : en attente | [bib-09-ecrans](missions/bib-09-ecrans.md) |
| BIB | BIB-10 Bibliothèque du mobile sur l'API de Planner | Claude (VS Code), à la suite d'UIX-10d | `feat/bib-10-mobile` (à créer) | fiche écrite le 22 nov. ; tient `bibliotheque.jsx` et `donnees.js` ; plan au coordinateur | 22 nov. : en attente | [bib-10-mobile](missions/bib-10-mobile.md) |
| BIB | BIB-11 import générique d'un dossier de documents | Alexis et son agent | #372 (`feat/bib-11-import`, plan `8c9e2aaf`) | plan écrit (M, sans migration) ; trois questions tranchées par le coordinateur (niveau `type/` facultatif, idempotence par contenu, auteur nul) ; à reprendre : lecture de l'archive en flux (bombe ZIP par entrée), durée mesurée ; **relecture de la PR de code au chef** (surface de dépôt d'archives) | 5 déc. 21 h : réponses sur #372 | [bib-11-import](missions/bib-11-import.md) |
| VIT | VIT-09b intégration des illustrations, avec C2, C3 et C10 de l'expertise ; en dernier sur le site (conditions 7 et 10) | Claude (VS Code) | #227 (brouillon, plan) | 09a fusionnée (#222, 21 nov.) ; 09b : plan court **validé par le chef** (`8f451998`), code en dernier | 21 nov. | [vit-09-illustrations](missions/vit-09-illustrations.md) |
| JEU | suite de QJE-04 : un nom accessible par bouton du catalogue de jeux (demande du chef du 18 nov.) | Alexis et son agent | #229 (`f07b9392`) | plan validé après coup par le coordinateur (21 nov.) ; **CI rouge** : `sessionsJeu.spec.cjs` l. 49 attend plus d'un bouton « Lancer « … » en classe » (run 44640514265) | 21 nov. : **à corriger** | — |
| EDT | EDT-04 publication de l'emploi du temps : PDF et courriels selon l'école | Alexis et son agent | `feat/edt-04-publication` (à créer depuis `origin/main`) | exception hors chantier du chef (21 nov.) ; après les corrections de #229 et #230 ; plan au chef (le PDF et les courriels touchent au produit ; COM-01 n'existe pas encore) | 21 nov. | [edt-04-publication](missions/edt-04-publication.md) |
| DOC | DOC-03 autorisations de sortie des parents, et cinq compléments au plan de parité | Codex (18 nov.) | `doc/doc-03-complements-parite` (locale, 4 commits, jamais poussée) | plan écrit ; validé par le chef comme premier lot **après VSC-02, ADM-05 et COM-01** ; arbitrages 2 à 4 ouverts ; **reste en local jusqu'à l'étape 6** (chef, 21 nov.) ; touche le README du plan : garder le § 2 du 21 nov. à la mise à jour | 21 nov. : gardée en local | — |
| VIT | plus tard : vidéos de motion design sur les captures, et lien « Ressources » (VIT-03) avec elles | — | — | décisions du chef du 18 nov. ([plan du site](../conception/vitrine/vit-vitrine.md), § 3 bis) | 18 nov. | [vit-equipe](missions/vit-equipe.md) |
| VIT | suite de VIT-20 (n° 1 de la file de Codex) : VIT-20f, logos officiels (#284), puis grilles compactes (#286) ; ensuite VIT-24 | **Codex**, son modèle le plus fort | #284 (`a9ff151c`) puis #286 (`5aad8f6f`, contient #284), CI vertes | VIT-20d, VIT-21, VIT-22 fusionnées ; **#284 et #286 relues : prêtes** (tests refaits et montrés en échec sur l'ancien code, dans un dossier du coordinateur) ; fusion : #284, puis #286 | 27 nov. : **#284 et #286 prêtes** | [vit-20-equipe](missions/vit-20-equipe.md) |
| VIT | VIT-24 finitions du catalogue et des pages de modules ; la tuile « Notes et évaluations » (décisions du chef du 27 nov.) | **Codex**, son modèle le plus fort | `feat/vit-24-finitions-modules` (à créer après la fusion de #286) | fiche écrite ; plan, planche de rendus et phrases nouvelles au chef ; aucun code avant | 27 nov. : fiche écrite | [vit-24-finitions-modules](missions/vit-24-finitions-modules.md) |
| VIT | VIT-25 captures, boucles en motion design et animations du site, sur des données fictives ; avec VIT-09b (#227) | **Codex, session de l'éditeur** | #306 (`b8290b7f` ; `main` fusionnée par le coordinateur le 30 nov. : `4d9c7786`, à pousser) ; premier lot fusionné (#298) | plan visé (seize propositions) ; lot Emploi du temps visé par le chef (textes, puis médias) et intégré : quatre boucles FR et EN, guide en six étapes, FAQ, empreinte ; lots suivants : pages de modules, Quiz et Jeux après QJE-17 | 30 nov. 16 h 20 : conflit de #306 résolu (ligne du module VIT) ; 29 nov. 16 h 40 : **lot Emploi du temps prêt pour la PR** (43 pages, 175 unitaires, 28 rendus, 85 parcours dont axe-core, EP-19 179 977 octets, deux tests qui mordent) | [vit-25-videos-site](missions/vit-25-videos-site.md) |
| VIT | VIT-26 les personnages du site : trois placements, vrai geste du bras, expressions (choix du chef du 30 nov.) | Codex sans éditeur (la session de l'éditeur a été arrêtée) | #317 ; `feat/vit-26-personnages-site` à `471a49da` en local (contient VIT-25 `4d9c7786` et l'allègement des images), à pousser | **relue, prête** : avec VIT-25, Emploi du temps à 198 Ko avec la planche (rendus 85 sur 85, parcours 14 sur 14, MP4 inchangés) ; fusion après #306 | 30 nov. 16 h 50 | [vit-26-personnages](missions/vit-26-personnages.md) |
| EXP | suite de l'audit (#198, fusionnée) : partie `vitrine/` le 27 nov. avec la montée d'Astro (n° 3 de la file de l'agent de Cursor) ; revue de l'exception picomatch avant le 18 déc. | agent de Cursor pour `vitrine/`, **après Q-37** | `fix/audit-vitrine` (à créer le 27 nov.) | **mission remise le 26 nov.** : le site passe sous `scripts/audit.mjs`, Astro 7.4.5 et `@astrojs/react` 7.1.2 montés à la dernière 7.x qui a 14 jours ; § 7 « Exécution » du plan d'abord, validé par le coordinateur | 26 nov. : fiche écrite | [fix-audit-vitrine](missions/fix-audit-vitrine.md) |
| QUA | QUA-02 découper les fichiers trop longs, un fichier par branche : `salleController` (247 lignes) d'abord, puis, signalés par le lint de la CI le 26 nov., `frontend/src/App.jsx` (436), `frontend/src/pages/Annonces.jsx` (435), `frontend/src/design-system/board/DepartureBoard.jsx` (403) | **Alexis** (choix du chef, 26 nov.), après ses corrections de #265, #230, #229, #269 et #270 | `refactor/qua-02-<fichier>`, une par fichier | à faire ; avertissements anciens, aucun ne bloque la CI ; plan court par fichier, validé par le coordinateur | 26 nov. | [qua-02](missions/qua-02.md) |
| — | étude : ce qui manque dans les parcours, rôle par rôle (demande du chef du 26 nov.) | Codex, son modèle le plus fort | `etude/parcours-par-role` (`3ab7d4ec`, **jamais poussée**) | étude livrée le 28 nov. (`docs/recette/parcours-par-role.md`) ; ses manques à construire d'abord sont fusionnés le 30 nov. (sauf BIB-06) ; **à pousser et fusionner** : QUA-13 en part | 30 nov. 19 h 40 | [etude-parcours-par-role](missions/etude-parcours-par-role.md) |
| QUA | QUA-13 profils de recette automatiques : chaque rôle joue son parcours complet sur une base neuve, rapport avec captures | **Codex** sans éditeur (décision du chef du 30 nov.) | `test/qua-13-recette-automatique` (`ecd1e755`, bundles importés, à pousser) | **plan visé par le chef le 30 nov.** (verdict à deux niveaux : régression ou infrastructure en rouge, étapes attendues listées) ; lot a (administration) : consigne à écrire, le coordinateur joue MySQL, le solveur et Playwright | 30 nov. 21 h | [qua-13-recette-automatique](missions/qua-13-recette-automatique.md) |
| MOB, COU | les trois décisions rouvertes du 28 nov. : MOB-11, COU-12, COU-02, un plan de produit chacun (conception seule, accord du chef du 30 nov.) | agent de Cursor (éditeur) | `feat/mob-11-acces-mobile` (`afa8bfb6`) ; puis `feat/cou-12-annonces-enseignants`, `feat/cou-02-devoirs` | **MOB-11 visé par le chef** (coller le lien dans l'app, TOTP dans l'app, aucune migration) : report du visa en boîte ; puis COU-12 | 30 nov. 20 h 54 | [decisions-rouvertes](missions/decisions-rouvertes.md) |
| EDT | EDT-04 (#265) : libellé « Format du supérieur » à corriger (décision du chef du 25 nov.) ; #264, #266 et #267 fusionnées le 26 nov. | Alexis (Destroya2) | #265 | à corriger | 25 nov. 23 h 40 | — |
| VIT | VIT-29b script de captures sur données fictives, accueil du supérieur, retrait des personnages 3D ; étape 3 : EP-19 au cas le plus lourd, Présences, Quiz et jeux | agent de Cursor (sans éditeur) | **#370** (`528e1e75`, poussée) | CSP corrigée (images hors `data:`, seuil de Vite gardé pour le reste) ; **vérifiée** : 57 pages décodées sous la CSP, plus lourde 200 216 octets | 5 déc. 19 h 40 : **prête** (CI à suivre) | — |
| VIT | VIT-30 : page du module **Planification** (renommée), sur l'ordre du modèle demandé par le chef : problème posé, ordre, comment ça calcule, onglets du supérieur, cinq questions (P1, P2, P4, P6, P8) | Whissy et son agent | `feat/vit-30-page-planification` (depuis `feat/vit-29c-captures-pages`) ; issue | plan court validé par le coordinateur le 6 déc. (`ee6b4cda`) ; code en cours | 8 déc. au soir : toujours en conflit (`accueil.test.js`), rappel sur #422 ; skill `audit-vitrine` cité dans la fiche | [vit-30](missions/vit-30.md) |
| VIT | VIT-29c : captures sur la page Socle (à la place de `IllustrationStatistiques`), Espace de cours et Annonces | agent de Cursor (sans éditeur) | **#374** (`c9706ac0`, poussée, après #370) | correctif de 29b repris ; **vérifiée** : 110 rendus, 57 pages décodées, plus lourde 201 210 octets (marge 3,6 Ko) | 5 déc. 19 h 40 : **prête** (CI à suivre) | — |
| EXP | revue de l'exception d'audit `picomatch` (expirait le 18 déc.) : aucune version après 4.0.7, l'avis n'apparaît plus dans `npm audit` ; retrait de l'exception et test du fichier réel qui accepte une liste vide | agent de Cursor (sans éditeur) | `chore/exp-revue-audit-decembre` (`6bda1761`, depuis `0d06663a`) | **retrait fait** (`cca143ea`), audits `backend/` et `vitrine/` verts, test 13/13 ; **#377** | 5 déc. 17 h 30 : **prête** | plan `fix-audit-dependances.md` |
| PLA | Connexion (pages, composants, routes et contrôleurs d'authentification), réservée à Whissy | Whissy | non poussée (aucune branche sur GitHub au 5 déc., 15 h) | en cours ; il valide sur sa branche, seul `main` est contrôlé (chef, 5 déc.) | 5 déc. 15 h 20 : état inconnu, demandé par le chef | — |
| MOB | MOB-11 premier accès et mot de passe oublié depuis le téléphone seul (plan validé le 30 nov.) | Whissy | `feat/mob-11-ecrans` (à créer) | après la connexion, hors chantier (chef, 5 déc.) | 5 déc. 15 h 20 : mission transmise par le chef | — |
| MOT | MOT-14 E3 : traduction du problème reçu vers le noyau, concordance avec `export.py` ; E3b : 18 problèmes de `probleme.js` | Codex (sans éditeur) | `feat/mot-14-traduction` (`20d97e3c`, **poussée**) ; correctif du banc `bebbd74e` (poussé) | **recettée le 5 déc. à 15 h 30** : 56/56, 1 176 + 252 empreintes, 4 mutants, banc 856/856, `mvn test` 74/74, image ; **#367** | 5 déc. 15 h 30 : **prête** | tâche `bench/tasks/TASK-CX-26-traduction.md` |
| MOT | MOT-14 E4 : interface `Moteur`, deux moteurs, choix par `SOLVER_MOTEUR` (défaut `timefold`), contrôle indépendant, relais | Codex (sans éditeur) | **#371** (`89c08bb5`, après #367) | **recettée** : `mvn test` 97/97, mémoire Linux 826 Mio pour deux calculs de 5 000 leçons, empreintes 252 + 1 176, image | 5 déc. 16 h 10 : **prête** | tâche `bench/tasks/TASK-CX-27-moteur.md` |
| MOT | MOT-14 E5 : Planner enregistre et affiche le moteur qui a calculé (`config.calcul`), libellés sans « Timefold », rapport (relais, fautes héritées) | Codex (sans éditeur) | **#375** (`78b8d36f`, après #371) | **recettée le 5 déc. à 17 h 20** : intégration 16/16 avec Timefold (un premier passage a dépassé 30 s sur base froide, relancé vert) et 17/17 avec le noyau, parcours de génération vert avec les deux moteurs | 5 déc. 17 h 20 : **prête** | tâche `bench/tasks/TASK-CX-28-node.md` |
| MOT | MOT-14 E6a : préparer la mesure (adaptateur « noyau par le service », profil complet et épinglées au générateur, protocole et critères) ; E6b, la mesure sur le serveur | Codex (sans éditeur) | `etude/mot-14-e6` (`e2a37cba`, **poussée le 5 déc. à 23 h 55**) | livrée à 17 h 33 : banc 856/856, 25 tests nouveaux, 75/75 empreintes ; recette arrêtée sur ce poste à 2 calculs sur 6 (mémoire) ; **réponses du chef (23 h 50)** : recette et E6b **sur le serveur**, grille et seuils **gelés tels quels**, compteur de coups du noyau publié « indisponible » ; **au chef** : recette (six calculs) puis E6b, commandes au § « Commandes » de `bench/tasks/E6-PROTOCOLE.md` | 20 déc. 16 h 26 : **E6b fait** (19 déc., 7 h 21 à 20 h 19 sur le serveur), **sept critères tenus** ; passage en production au chef | tâche `bench/tasks/TASK-CX-29-mesure-e6.md` |
| MOT | CX-02 : test de propriétés du vérificateur qui échouait parfois (délai d'Hypothesis), correctif de test seul | Codex (sans éditeur) | `fix/cx-02-proprietes` (`e119619e`, poussée) | plan validé par le coordinateur ; correctif relu et relancé (graine, 10 passages, banc 152/152) ; **prête** : à intégrer en avance rapide dans `etude/mot-14-banc-solveur` (par le chef) | 6 déc. 0 h 00 : prête | boîte `codex` |
| MOT | CX-30 : CP-SAT apprend les contraintes déclarées (`d_plafond`, `d_ensemble`, `d_plage`, DUR et SOUPLE ; refus motivés pour le reste), pour l'étape 5 de MOT-16a | Codex (sans éditeur) | `etude/mot-14-cpsat-declarees` (`349a8b5d`, **poussée**) | **acceptée** : 911 tests du banc (Codex), 55 de la recette relancés, 7 mutants détectés (Codex) plus le mien ; empreintes inchangées ; mesure locale sur 3 cas ; à intégrer dans `etude/mot-14-banc-solveur` (chef) | 5 déc. 19 h 40 : acceptée | — |
| COU | COU-02 en trois lots : a (migration 0101, MinIO, API), b (écrans), c (notifications, Q18, Q19, parcours ; drapeaux toujours éteints) | agent de Cursor (sans éditeur) | **#385** lot a (`21ec017b`, migration 0101) ; **#386** lot b (`6f52e3b9`) ; **#387** lot c (`cbe8aef3`) | **trois lots prêts**, fusion au chef dans l'ordre #385, #386, #387 : intégration 33/33 (a) et 52/52 (c), unitaires du site 243/243 (b), relancés par le coordinateur ; Q18 (purge à 2 ans, tâche quotidienne existante) et Q19 (copies effacées avant l'anonymisation) livrées ; **avant la mise en service (chef)** : parcours avec axe-core drapeaux allumés, comptage des anciens BLOB, puis allumage des deux drapeaux ensemble | 5 déc. 21 h 50 : a, b, c prêts | boîte `cursor` |
| COU | COU-05 « vu » des supports (0102) ; COU-04 questions partagées de la classe (0104) ; N3 (reprise des téléchargements) | Codex (sans éditeur) ; N3 mobile : **Whissy** depuis le 6 déc. (agent de Cursor à court de crédits ; `fix/cou-05-n3-reprise`, `d5ceb61a`, issue #396) | **#390** (`feat/cou-05-vu`, `9e2d382a`) ; **#392** (`feat/cou-04-questions-classe`, `80523774`) ; **#394** (`fix/cou-05-n3-serveur`, `3147ac93`) ; `fix/cou-05-n3-reprise` (`ec80f38e`, plan) | **#390 prête** (18/18, 24 morsures sur 24 ; 0102 au chef) ; **#392 prête** : étape 2 MySQL **16/16**, **10 morsures sur 10** ; étape 3 web (Codex) relue, unitaires du site **240/240** ; restent le mobile (après N3 mobile), l'entrée « Mes classes » (après #386 et #387) et le contact de recours (chef) ; 0104 au chef ; **#394 prête** : 5 suites MySQL **44/44**, 4 morsures en intégration et l'origine par 5 tests unitaires ; avant l'activation : journaux sans adresse signée, recette des plages, `206` sur téléphone (chef) ; **N3 mobile** : agent de Cursor arrêté par sa limite, relance vers 23 h le 6 déc. (message dans sa boîte) ; ordre : #385, #386, #387, #390, #392, #394 | 6 déc. 11 h 45 : #392 et #394 ouvertes | boîte `codex`, boîte `cursor` |
| UIX | Étude des règles d'interface (étude 18) et règle `docs/plan/regles-interface.md` | agent de recherche du coordinateur | `doc/etude-planificateurs` (`983c03c0`, `49797ba1`) | **validée par le chef** le 5 déc. soir : `AGENTS.md` point 8, contrôle n° 13 de relecture ; UIX-12 (DESIGN.md) à confier | 5 déc. 20 h : close | — |
| VIT | Correctif de la CI de #370 et #374 : deux illustrations SVG intégrées en `data:` bloquées par la CSP (`img-src 'self'`) ; `assetsInlineLimit: 0` et un test de régression | agent de Cursor (sans éditeur) | `feat/vit-29b-captures`, puis fusion dans `feat/vit-29c-captures-pages` | cause reproduite et correctif vérifié par le coordinateur (57 pages décodées sous la CSP) ; **lancé à 19 h 03** | 5 déc. 19 h 03 : lancé | — |
| VIT | VIT-28 : rubrique « Solveur » du site, **plan seul** (d'après MOT-15 § 6 et l'étude 17) | agent de Cursor (sans éditeur) | `feat/vit-28-rubrique-solveur` (`c8579539`, poussée) | **plan visé par le chef à 18 h 20** ; code de la première mise en ligne après la fusion de #368 | 5 déc. 18 h 20 : visé | — |
| MOB | MOB-09 (pdf.js servi par l'application, S), puis MOB-07 (adresse de l'API non figée, M) | Whissy | #384 (`feat/mob-09-pdfjs-local`, `b136c653`) ; **#393** (`feat/mob-07-adresse-api`, `56b4460f`, base `feat/mob-11-ecrans`) | MOB-09 relue, prête ; avant la fusion : essai sur téléphone en mode avion, grille d'interface (RI-27, RI-28) ; **MOB-07 relue le 6 déc. : prête** : tests du mobile **137/137**, **10 morsures sur 10** sur la liaison des jetons et le choix de l'adresse ; recommandé : refuser une vérification redirigée vers une autre origine ; fusion après #366 (la CI jouera sur `main`) ; sécurité : dernier mot au chef | 6 déc. 12 h 05 : MOB-07 prête | issues #378, #379 ; PR #393 |
| UIX | UIX-10h finition du mobile à la charte (étude #383 : icônes Lucide, boutons en pilule et champs à 8 px, barre d'onglets à fond plein, composants maison, sans Lottie) | Whissy | #383 (étude, brouillon), puis `feat/uix-10h-…` | réponses du chef du 5 déc. au soir ; plan court de mise en production écran par écran, grille d'interface pour chacun | 8 déc. au soir : fiche à écrire ; elle citera le skill `conception-mobile` | issue à créer |
| ADM | ADM-01 : **rôles métier** (les douze rôles du chef du 6 déc., cumulables, une application par rôle, administrateur système technique seul) **et habilitations à portée** (filière, niveau, cycle), plan au chef (sécurité, migration) | session Claude d'ADM-01 (lots a, b, c2) ; Codex (c1, e) ; Codex ou agent de Cursor (c3) ; agent de Cursor (d) | #395 (`feat/adm-01-habilitations`, `832c8e72`) | **plan validé par le chef le 6 déc.** (V1 à V8) ; migration 0106 ; lot a en cours ; c2 après #391, #392 et EDT-03 ; c3 après #380, #390, #392, #394 | 9 déc. : **accord de principe du chef** (0112 comprise) ; #435 fusionne `main`, puis #437, puis les lots c un par un, chacun sur la tête du précédent | [adm-01](missions/adm-01.md) |
| MOT | MOT-16a benchmark public du solveur : **étapes 1 à 4a faites** (XHSTT : 13 mesurables, converties ; retour avec leçons d'ombre prouvé sur ES-SS-08, HSEval 0,026 noyau et 0,075 CP-SAT ; ITC 2019 : **0 instance mesurable sur 36**, donc pas de 4b) ; étape 5 attendait le verdict de MOT-14 (rendu le 20 déc.) | Claude n° 2 | `etude/mot-16-benchmark-public` (`1d4a4a17`) ; `feat/mot-16a-jeux-publics` (`611215c2`, CX-30 fusionnée en local), **poussées** | plan visé par le chef ; `s07` à 0 et coût XHSTT = HSEval tel quel (décisions du coordinateur, à rouvrir au gel) ; un test de bord manque dans `_chevauche` (mutant `<=` survivant, sans effet) | 5 déc. 22 h 45 : 4a **prête** (ITC 2019 28/28, banc 223/223, 1 mutant sur 2 détecté) | boîte `claude-2` |
| QUA | QUA-13 lot b : profils filière, permanent et vacataire (plan visé par le chef le 30 nov.) | **session Claude neuve, à ouvrir par le chef** (Claude n° 2 ne la prend pas : point 13 d'AGENTS.md) | `test/qua-13-lot-b` (à `0d06663a`, dossier prêt) | prompt dans la fiche ; base jetable port 3372 | 5 déc. 16 h 05 : en attente du chef | [qua-13](missions/qua-13-recette-automatique.md) |
| EDT, IAG | conceptions EDT-09 (studio de planification) et IAG-02 (assistant en langage naturel), hors chantier, conception seule | RLufwa et sa session Claude Code | #381 (`etude/edt-09-studio-planification`, `6b132cfc`) ; #382 (`etude/iag-02-assistant-planification`, `c04a574a`) | deux plans livrés vers 19 h 55, écrits **avant** l'ajout du soir à la mission ; EDT-09 **à reprendre** (les cinq choix du chef, RI-50 à RI-59, grille par écran, fonctions justifiées) ; IAG-02 bon, à compléter (grille, appel au modèle hors de la transaction d'essai) ; ensuite au chef. **6 déc.** : complément sur #381 après ADM-01, EDT-03 et EDT-10 (droits nommés et portée, lot sur un emploi du temps non validé, raisons d'EDT-03 réutilisées, `services/planning/studio/`, code après le lot c2) | 5 déc. 21 h : renvoyés sur #381 et #382 ; **8 déc.** : demande du chef relayée sur #381 (captures du chef et étude 20, #447) ; **#381 et #382 fusionnées** comme documents, sans visa (demande du chef : « voit si les travaux de Rluf01 peuvent être fusionnés ») | [rlufwa](missions/rlufwa.md) |
| EDT, IAG | corrections de la relecture du 7 déc. (décisions A et B, ordre 1, 2, 9, 3, carte `retirer`, génération en lot), conception seule ; ensuite **IAG-02 en parallèle chez Codex** (chef, 9 déc.) et studio inspiré de nOS, rien copié | session de l'étude EDT-09 ; Codex pour IAG-02 | **#467** (`etude/edt-09-corrections-relecture-7-dec`, `6d44cd86`) | relue **prête** ; au chef pour visa : questions 29, G6, G7, G8 (durée de garde), 30 ; IAG-02 : ligne à part ci-dessous | 9 déc. : prête, PR ouverte | — |
| IAG, EDT | IAG-02 (réajustement automatique, cache, consignes du studio) puis EDT-09 (écran du studio), conception seule | **RLufwa** et sa session Claude Code (demande du chef du 12 déc.) | `etude/iag-02-reajustement-cache`, puis `etude/edt-09-studio-inspire`, depuis `main` | **#504** (`60e1454f`) et **#505** (`08582e29`) ouvertes ; relues : **à corriger**, puis au chef | 12 déc. 13 h 25 | [fiche](missions/iag-02-edt-09-planification-assistee.md) |
| plusieurs | contribution continue et autonome | **RLufwa** et sa session Claude Code (chef, 12 déc.) | ses branches, trois PR ouvertes au plus | [fiche](missions/rlufwa-contribution-continue.md) écrite, prompt à remettre par le chef | — |
| MOB | MOB-02 rôle enseignant, MOB-08 appel sans réseau ; #437 d'abord | **Alexis** et son agent (chef, 12 déc.) | `feat/mob-02-serveur`, `feat/mob-02-ecrans`, `feat/mob-08-telephone` | étape 2 : **#523** ouverte | 15 déc., 23 h 59 : #523 prête (fusion avec `--admin`) ; #437 prête, visa de droits au chef | [fiche](missions/mob-02-mob-08-enseignant.md) |
| MOB | MOB-03 construction Android, MOB-01 essai sur téléphone, retour sur une séance | agents (Whissy indisponible, chef, 16 déc.) : MOB-03 à l'agent de Cursor, plan du retour visé (17 déc.), lot serveur à Codex, MOB-01 au coordinateur avec le chef | `fix/mob-03-image-lancement`, `doc/mob-retour-seance`, `feat/mob-retour-seance-serveur` | en cours | — | [fiche](missions/mob-whissy-fonctions.md) |
| MOB, UIX | recette de la version C, UIX-03 accessibilité du site | agent de Cursor, à son retour | `doc/mob-12-recette`, `test/uix-03-axe-parcours` | **ordre changé le 13 déc.** : recette de C **après le lot 13e** de l'avenant 5 ; accessibilité du site d'abord (message déposé) | 13 déc. | [fiche](missions/cursor-recette-et-accessibilite.md) |
| MOB | **MOB-12, avenant 5** de la version C : barre Applications (Outlook), onglet Compte, élément principal par écran, fond du site, bandeau d'alerte, puis lot 12 | **session Claude neuve** (13a à 13d, intégration, 12), à ouvrir par le chef ; **Codex** (13e) | `feat/mob-ab-c` (`b0ead9d6`, avenant commité, local) ; `feat/mob-ab-c-bandeau` (Codex) | **plan validé par le chef le 13 déc.** ; émulateur, serveur de démo et Metro lancés par le coordinateur | 13 déc. : plan visé | [fiche](missions/mob-12-avenant-5.md) |
| BIB | **BIB-07a, proxy des dépôts** : les deux Nginx laissent passer les deux POST de dépôt au fil de l'eau, S | **Codex** (sans éditeur, lancé à 13 h 13) | `fix/bib-07a-proxy-depots` (depuis `e230dc70`) | plan court en cours ; visa du chef (serveur) | 13 déc. : lancé | [fiche](missions/bib-07a-proxy-depots.md) |
| QUA | QUA-15 : les tests d'intégration du serveur ne vieillissent plus (dates du jeu d'essai), M | **Codex** | `fix/qua-15-tests-dates-memoire` | **fusionnée** (#473, `8c981ccb`, 11 déc.) ; suite verte au 5 janv. 2027 en CI (essai #476) ; le seuil de mémoire reste hors du code | 11 déc. : close | [qua-15](missions/qua-15-tests-dates-memoire.md) |
| MOB | **MOB-13** finir l'application mobile : feuille de route, lots 0 à 7 (validée par le chef le 9 déc., avenant 1) | plusieurs (voir la fiche) | #469 (`doc/mob-finir-application`, `f133aeb1`) | #469 **fusionnée** (`f1a2b25e`) ; **#472** (SDK 58) relue : à corriger, un essai sur émulateur ou téléphone avant la fusion ; **#470** (MOB-06) relue : **prête**, fusion après #472 | 9 déc. 23 h 20 : #472 et #470 relues | [mob-13](missions/mob-13-finir-application.md) |
| MOB, BIB | Lots serveur de C : **S6** (#479, #490) et **S3** (#480) fusionnées ; **BIB-07a** (plan `b8ae065e` visé par le chef ; aucune migration) : étapes 1 (contrat, `a0fa63b1`) et 2 (chemin natif, `00f6ccd1`) **relues** ; avenant de la question 7 (le site redemande `/ouvrir` puis reprend) **visé** ; OPTIONS sur l'hôte des fichiers dans les deux Caddyfile **accepté par le chef** ; étape 3 en cours | **session Claude** (VS Code, Opus 5.5) | `feat/bib-07-cours-interne` | en cours | coordinateur, 11 déc., 23 h 33 | décisions du 11 déc. |
| VSC | **VSC-03a** justificatifs d'absence (lot 1b de MOB-13) | **l'ami du chef** (lots 1, 2 socle, 3, recette) ; **Cursor** habille le lot 2 dans la version C | lots 1, 2, 3 **fusionnés** (#478, #488, #487) ; arabe hors du sélecteur **fusionné** (#492) ; **recette fusionnée** (#496) : site et refus conformes, PDF conforme ; **D-1** (la photo sous Expo Go : `deposer` envoyait une lecture ratée) et **D-2** (bouton grisé après une erreur) **visés**, **fusionnés** (#499) ; textes du § 11.2 **fusionnés** (#501) ; activation selon la liste de contrôle du lot 3 | fait, éteint | coordinateur, 11 déc., 23 h 35 | [recette](../conception/vie-scolaire/vsc-03a-recette.md) |
| EDT | **EDT-03** (explication des refus et des conflits, plan validé le 5 déc.) ; EDT-02a fait (#391) | **l'ami du chef** | `feat/edt-03-explication-conflits` (`9adc1022`, locale) | lot 2 à lancer : fusionner `main`, comparer les champs du solveur au plan | coordinateur, 12 déc. soir : #391 fusionnée | [fiche](missions/edt-02a-edt-03-ami-du-chef.md) |
| VIT | **VIT-09e** logos de Fahd (20 de sa planche 1 + `ia`, `ressources`, `suivi`, `jeux` ; `-petit` par lui), puis **VIT-32** avatars sur la vitrine | **Fahd** | à créer par lui | à faire (plan court au coordinateur) | — | [mission](missions/vit-09e-32-logos-avatars-fahd.md) |
| ADM | **ADM-03b** données de l'école suivies depuis Odoo en continu (lot 6 de MOB-13) | **session Claude neuve**, à ouvrir par le chef (Fable 5.2, sinon Opus 5.5) | `doc/adm-03b-synchro-odoo` (dossier créé depuis `f133aeb1`) | plan à écrire, **au chef** ; questions A1 à A6 d'abord (école) ; migration à réserver le moment venu | 9 déc. : ouverte | [adm-03b](missions/adm-03b-synchro-odoo.md) |
| VSC | **VSC-08** évaluations, crédits, jurys et relevé de notes du supérieur : l'étudiant voit ses notes par semestre (ouverte par le chef le 14 déc. ; migration 0119) | Codex | `doc/vsc-08-evaluations-releves` (plan, `bd2b59e9`) puis `feat/vsc-08-evaluations-releves` | #522 (étapes 2a à 3b), #526 (filtre serveur), #528 (plan de l'étape 4), #527 (application : résultats et filtre, sur `feat/mob-ab-c`) **fusionnées le 16 déc.** ; reste la recette sur téléphone | 16 déc., 0 h 26 : avenant visé, mission remise | [fiche](missions/vsc-08-evaluations-releves.md) |

Hors chantier, PR ouvertes : #194 (essai PostgreSQL, brouillon), #193 (plan de parité avec OpenEduCat, fusion automatique), #242 (étude 15, modules vendables et packs), #168 (kit vidéo MKT-05 et MKT-09), #53 (vidéo promo, octobre). Fusionnées le 21 nov. : #222, #226, #232, #233, #191, #192, #221, #189 et #186 (8 h 33), puis #235, #228, #238, #239 (18 h 42 à 18 h 48), **#237 (20 h 21), #243 (VIT-18b, 20 h 58), #190 (22 h 46), #240 (UIX-11, 22 h 49), #246 (correction de `/ar/`, 23 h 27), #241 (QUA-10, 23 h 55), #245 (UIX-06c, 23 h 56), #247 (correctif d'UIX-11, 23 h 59)** ; le 22 nov. : **#169 (modèle économique, 0 h 58), #234 (études 13 et 14, 1 h 06), #250 (VIT-19, 8 h 52), #236 (VIT-11), #248 (plan de QJE-14), #249 (étude StudyLib), #244 (cache Maven), 9 h 28, #251 (UIX-10d, 9 h 38)** ; #188 fermée. La CI du site est de nouveau verte sur `main` depuis #246. La PR de coordination est #211.

## Numéros de migration réservés

Réserver ici **avant** d'écrire une migration. Le moteur de migrations (Umzug) applique toute migration absente de `SequelizeMeta`, même hors d'ordre : un trou dans la numérotation est sans danger.

| Numéro | Fonction | État |
|---|---|---|
| 0059 | COU-01 sondages (EC-9) | fusionnée |
| 0060 | UIX-01 socle neutre | réservée |
| 0061 | MOT-01 valeurs du moteur (MP-1) | fusionnée (#156, 10 nov.) |
| 0062 à 0079 | VSC-01 et suivantes : tables du scolaire ; **0064 : Q-20, l'identifiant de connexion (#270), confirmée par le chef le 26 nov.** | réservées (0064 écrite, à corriger) |
| 0080 | MOT-13 contraintes déclarées (`ContrainteDeclaree`) | réservée |
| 0081 | MOT-13b reprise de la pause du vendredi et du samedi après-midi en contraintes déclarées | écrite (`feat/mot-13b-solveur`) |
| 0082 | QJE-04 : solution vue d'un défi de jeu (contrat des jeux, § 1.0) ; réservée le 10 nov. sous le numéro 0080, renumérotée le 15 nov. (0080 et 0081 prises par MOT-13) | écrite le 18 nov. (`backend/migrations/0082-jeux-solutions.js`), non appliquée |
| 0083 | STA-01 offres de stage (`OffresStage`), réservée par le coordinateur le 21 nov. ; plan validé par le chef le 26 nov. (devise sans défaut) | écrite (#230), à corriger |
| 0084 | QJE-14a : migration A (nature, anonyme, sections, sauts, « obligatoire », copie figée, interrupteur `questionnaires_actifs`) ; réservée par le coordinateur le 22 nov. | sur `main` (#555, `a59e5beb`, 19 déc.) |
| 0085 | QJE-14c : migration B (`ReponsesAnonymes`, `ParticipationsAnonymes`, sans horodatage) ; réservée le 22 nov. | écrite (#709), fusion par le chef |
| 0086 | QJE-14e : migration C (`SessionsQuizGroupes`, recopie de `id_groupe`) ; réservée le 22 nov. | réservée |
| 0087 | BIB-05 : documents, notes, téléchargements de la Bibliothèque reconstruite, avec `uid` ; réservée le 22 nov. ; un deuxième numéro se demande au coordinateur | écrite (`feat/bib-05-modele-stockage`, `5691fe48`), non appliquée |
| 0088 | ADM-02 : reprise des anciens réglages (`parametresPlanning`) dans MP-1 ; réservée par le coordinateur le 22 nov. sur l'arbitrage du chef (plan de 9 h 37, réponse 15) | réservée |
| 0089 | MOB-08 : révision par séance, reçus des lots, trace des choix hors ligne ; réservée par le coordinateur le 29 nov., après l'accord du chef sur le schéma | réservée |
| 0090 | EP-18, copie saisie : colonne `origine` des tentatives du Studio (défaut `eleve`) ; réservée par le coordinateur le 29 nov. (schéma du § 6 du plan visé par le chef le 28 nov.) | écrite (`feat/ep18-copie-saisie`, `64b51cce`) ; rejouée sur base remplie le 29 nov. : correcte ; branche à corriger |
| 0091 | EP-18, sondage papier : colonne `papier` de `SondagesChoix` (défaut 0) ; réservée par le coordinateur le 29 nov. | écrite (`feat/ep18-sondage-papier`, `39ba1513`) ; branche à corriger (anonymat) |
| 0092 | BIB-06 : colonne `bibliotheque_active` de `ConfigurationEtablissement` (défaut faux, ouverture école par école) ; réservée par le coordinateur le 29 nov. sur la décision du chef | réservée |
| 0093 | RHP-01 : relevés mensuels des vacataires (`ReleveVacataire`, `LigneReleveVacataire`) ; réservée par le coordinateur le 30 nov. au visa du chef ; code à l'ouverture du chantier RHP | réservée |
| 0094 | DOC-01 : modèles de documents, documents délivrés (contenu figé, sceau HMAC), demandes ; réservée par le coordinateur le 30 nov. au visa du chef ; code à l'ouverture du chantier DOC | sur `main` (#419, 7 déc.) |
| 0095 | INS-01, lot a : sessions de candidature, candidatures, pièces attendues et pièces ; réservée par le coordinateur le 30 nov. au visa du chef (les lots b et c demanderont un numéro s'il le faut) ; code à l'ouverture du chantier INS | réservée |
| 0096 | DOC-02 : statut `revoque`, type `diplome`, colonnes d'archive, `ModeleDocument.champs_publics` ; réservée par le coordinateur le 30 nov. au visa du chef ; code après DOC-01, à l'ouverture du chantier DOC | sur `main` (#419, 7 déc.) |
| 0097 | INS-03 : catalogue `EtatAccreditation` et table `AccreditationFiliere` (`Filiere` inchangée) ; réservée par le coordinateur le 30 nov. au visa du chef ; code après INS-01, à l'ouverture du chantier INS | réservée |
| 0098 | ADM-11 : pays facultatif des jours fériés dans `ConfigurationEtablissement` ; réservée par le coordinateur le 2 déc. ; réponses 2 à 6 du plan confirmées par le chef le 2 déc. ; écrite (`0098-pays-feries.js`), fusionnée (#341, 5 déc.) | utilisée |
| 0099 | MOT-14 calendrier du supérieur : `GroupesPeriodes`, dates sur `EnseignementGroupes` ; réservée par le coordinateur le 3 déc. au visa du chef | réservée |
| 0100 | MOT-14 marge de capacité : `Salles.marge_places`, `Salles.capacite_max` ; réservée par le coordinateur le 3 déc. au visa du chef | réservée |
| 0101 | COU-02 : `FichiersDevoirs` sans BLOB `contenu` (colonne retirée, migration arrêtée si elle contient des données), clé d'objet MinIO et empreinte ; réservée par le coordinateur le 5 déc. au visa du chef ; **avant la production, le chef compte les anciens fichiers** (commande du plan, Q8) | **sur `main`** (#385, 7 déc., feu vert du chef) |
| 0102 | COU-05 : première ouverture d'un support par un étudiant (support, compte, instant), conservée 90 jours ; réservée par le coordinateur le 5 déc., après le visa du chef | **sur `main`** (#390, 7 déc., feu vert du chef) |
| 0103 | STA-03 : avis de stage et idées de projet (modèle du plan, #373) ; réservée par le coordinateur le 5 déc., après les réponses du chef | **sur `main`** (#373, 6 déc.) |
| 0104 | STA-04 : anciens élèves (`0104-anciens-eleves.js`) ; **prise sur `main` le 6 déc. (#399) alors qu'elle était réservée à COU-04**, qui passe à 0109 | **sur `main`** |
| 0105 | STA-02 lot 1 : conventions de stage (`0105-conventions-stage.js`) ; **prise sur `main` le 6 déc. (#400) alors qu'elle était réservée à EDT-02b**, qui passe à 0110 | **sur `main`** |
| 0106 | STA-02 : présences et jalons de stage (`0106-presences-stage.js`) ; **prise sur `main` le 6 déc. alors qu'elle était réservée à ADM-01**, qui passe à 0108 | **sur `main`** |
| 0107 | FOR-01 : sessions et cohortes, six tables (plan fusionné le 6 déc., #413, qui la propose) ; réservée par le coordinateur le 7 déc. | réservée |
| 0108 | ADM-01 lot a : rôles et portées (ex-0106 ; renumérotée par Alexis le 7 déc., arbitrage du chef du 6 déc.) | **sur `main`** (#395, 7 déc.) |
| 0109 | COU-04 : questions partagées de la classe (ex-0104 ; renumérotée par le coordinateur le 7 déc., demande du chef) | **sur `main`** (#392, 7 déc., feu vert du chef) |
| 0110 | EDT-02b : horaires d'hiver et d'été (ex-0105 ; réservée de nouveau le 7 déc.) | réservée |
| 0111 | EDT-06 : table `PlacementsExamen` (salle et place de chaque étudiant à la publication d'une épreuve) ; réservée par le coordinateur le 7 déc. ; plan visé par le chef le 7 déc. (#429) ; fusion accordée le 9 déc. | réservée (#452) |
| 0112 | ADM-01, avenant des douze rôles : quatre rôles de plus, colonne `fin_le`, reprise des comptes ; **prise par Alexis sans réservation le 7 déc.**, inscrite après coup par le coordinateur ; feu vert de principe du chef le 9 déc. (pile ADM-01) | **sur `main`** (#435, fusionnée le 10 déc. au soir par le coordinateur, CI verte, accord du chef du 9 déc.) |
| 0113 | DOC-03 lot 1 : demandes de documents (#464 ; plan visé par le chef le 9 déc., #461 fusionnée le 10 déc.) | **sur `main`** (#464, fusionnée le 10 déc. au soir, `8377af33`) |
| 0114 | S3 de l'avenant 4 de C : liens de l'école (Bibliothèque) ; réservée par le coordinateur le 10 déc. pour Codex ; **plan validé par le chef le 10 déc.** | réservée |
| 0115 | VSC-03a, justificatifs d'absence (plan de l'ami du chef, `doc/vsc-03a-justificatifs`, question 17) ; réservée par le coordinateur le 10 déc., **plan validé par le chef le 10 déc.** | **sur `main`** (#478) |
| 0116 | S1 de l'avenant 4 de C : affiche et pièces jointes d'un événement (`feat/edt-evenement-fichiers`, Codex) ; réservée par le coordinateur le 13 déc. ; plan court à viser par le chef | réservée |
| 0117 | VSC-15, projets de filière (`feat/vsc-15-projets-filiere`) ; réservée par le coordinateur le 13 déc., **plan visé par le chef le 13 déc.** ; serveur et site acceptés (`b405319e`, `6b7424f1`) | **sur `main`** (#520), à appliquer |
| 0118 | VSC-15b, livrables et équipes des projets de filière (`doc/vsc-15b-livrables-equipes`, Codex) ; réservée par le coordinateur le 13 déc. ; **plan visé par le chef le 14 déc.** ; code sur `feat/vsc-15b-livrables-equipes` | réservée |
| 0119 | VSC-08, évaluations, crédits, jurys et relevé de notes du supérieur (`doc/vsc-08-evaluations-releves`, Codex) ; ouverte par le chef le 14 déc. ; réservée par le coordinateur le 14 déc. ; **visée par le chef le 14 déc.** (plan `bd2b59e9`) ; **sur `main`** (#522, fusionnée le 16 déc., `738b2d2c`) | sur `main` |
| 0120 | EXP-10, mesure d'audience : réglage d'école « public mineur » (`doc/exp-10-mesure-audience`, agent de Cursor) ; réservée par le coordinateur le 15 déc. ; **plan visé par le chef le 15 déc.** | réservée |
| 0121 | DOC-03, avenant 1 : catalogue de l'école, « Autre », délivrance par PDF déposé, guichet ou bulletin, documents soumis au règlement des frais (`doc/doc-03-avenant-1`, plan visé par le chef le 16 déc., `eac6aaf0`) ; lot A (Codex) commité sur `feat/doc-03-avenant-1` (`f1a16734`, fiche `729d8716`), unitaires 1 287/1 287, à pousser ; MySQL dans la CI de la PR | visée |
| 0122 | VSC-08, avenant 2 : unités d'enseignement, type et date des épreuves, épreuves dans l'instantané de l'étudiant (`doc/vsc-08-avenant-unites-epreuves`, Codex) ; demandé par le chef le 16 déc. ; réservée par le coordinateur le 16 déc. ; **plan visé par le chef le 16 déc.** (`c98e9202`) | visée |
| 0123 | Questionnaires d'évaluation des enseignements (avenant de QJE-14) : réaffectée le 17 déc. ; d'abord réservée au retour sur une séance, remplacé par décision du chef | réservée |
| 0124 | STA-05, « Mon stage » : remises, fichiers de remise et messages du stage (trois tables additives : RemisesStage, FichiersRemiseStage, MessagesStage ; plan `eafa47e7`, `doc/sta-05-mon-stage`, **visé par le chef le 18 déc.**) ; réservée par le coordinateur le 19 déc., code après VSC-15b | sur `main` (#570, `a7549827`, 19 déc.) |
| 0125 | MOB-21, lot B1 : crédits ou coefficients au choix de l’école, matières d’un module et leurs coefficients (`etude/mob-presentation`, plan `44bb6fff`, Codex) ; réservée par le coordinateur le 22 déc. ; **tranche B validée par le chef le 22 déc. (21 h 20)** | réservée |
| 0126 | MOB-21, lot B2 : signatures des annonces par service, écrites par l’administration (même plan, Codex) ; réservée par le coordinateur le 22 déc. ; **validée par le chef le 22 déc.** | réservée |
| 0127 | ~~MOB-21, lot B3~~ : **libéré** par le chef le 22 déc. à 23 h 21 (B3 se fait sans migration, avec le référent de STA-02) ; numéro libre pour la prochaine réservation | libre |
| 0128 | MOB-22 : fiche de l'enseignant pour ses étudiants, table `FicheEnseignant` (`etude/mob-presentation`, plan `19317962`, Codex) ; réservée par le coordinateur le 22 déc. ; **validée par le chef le 22 déc. (22 h 17)** | réservée |
| 0129 | MOB-23 lot 7a : demandes de documents de l'enseignant, migration DOC additive (`profil_demandeur`, `periode_debut`, `periode_fin`, `reference_creation` dans `DemandesDocuments` ; `code_catalogue_enseignant` dans `ModelesDocuments`) (`etude/mob-23-l7-documents-enseignant`, plan `804b0450`, Codex) ; réservée par le coordinateur et **validée par le chef le 23 déc. (2 h 02)** | réservée |
| 0130 | EDT-09 E5, verrou des séances (`edt-09-studio-planification.md`, § 9, étape 5) ; réservée par le coordinateur le 25 déc. ; **visée par le chef le 25 déc. (11 h 51, avenant 2, q. 7)** | réservée |
| 0131 | EDT-09 N-d, notes et signets, table `NotesPlanification` (avenant 1, § 4.7) ; réservée le 25 déc. ; **visée par le chef le 25 déc. (11 h 51)** | réservée |
| 0132 | IAG-02 q. 46, report avec groupe, colonne `groupe_reajuste` (avenant 1, § 7) ; réservée le 25 déc. ; **visée par le chef le 25 déc. (11 h 51)** | réservée |
| 0133 | EDT-09 T6, campagne de disponibilités : `CampagnesDisponibilites`, `ReponsesCampagne`, `Disponibilite.id_campagne` (avenant 2, § 5.5) ; réservée le 25 déc. ; **visée par le chef le 25 déc. (11 h 51)** ; code après la relecture des routes des disponibilités par l'équipe 6 | réservée |
| 0134 | COU-15, d'après la coordination de Cursor (26 déc., 15 h 56) | réservée, plan à confirmer |
| 0135 | COU-16 lot 1 et MOB-24 lot B : thème d’un devoir, nature et objectif d’une section, titre d’un enseignant | écrite (#723), en production le 29 déc. |
| 0136 | COU-02 : règle de retard d’un devoir | écrite (#722), en production le 29 déc. |
| 0137 | STA-05 lot D2 : états d’avancement d’un stage ; plan validé par le chef le 28 déc. | réservée |
| 0138 | COU-17 : points à vérifier d’un devoir | écrite (#734), en production le 29 déc. |
| 0139 | ADM-12 : table `NaissancesEtudiants` et un réglage ; plan validé par le chef le 29 déc. ; réservée le 30 déc. | réservée |
| 0140 et plus | libres ; **le numéro se réserve ici avant d’écrire la migration**, et un test refuse deux fichiers au même numéro (#424) | — |

## Fonctions

| ID | Fonction | Étape | Taille | État | Branche ou PR |
|---|---|---|---|---|---|
| [PLA-01](modules/PLA-plateforme.md) | Contexte d'école en production | 2 | L | à faire (essai fusionné le 10 nov.) | #142 (essai) |
| [PLA-02](modules/PLA-plateforme.md) | Fermer les canaux de l'étape 2 | 2 | L | à faire |  |
| [PLA-03](modules/PLA-plateforme.md) | Base neuve sans données d'école | 2 | M | en cours : PLA-03a (données) **fusionnée le 15 nov.** (#173) ; PLA-03b (schéma de départ) : plan validé le 15 nov., deux étapes sur quatre sur la branche locale `feat/pla-03b-schema-depart` ; reprise décidée par le chef le 9 déc. | #173 |
| [PLA-04](modules/PLA-plateforme.md) | Tests d'isolation de chaque route dans la CI, côté serveur et parcours | 2 | M + S | à faire |  |
| [PLA-05](modules/PLA-plateforme.md) | Registre des écoles et création d'une école par une commande (base, migrations,… | 2 | L | à faire |  |
| [PLA-06](modules/PLA-plateforme.md) | Mesure de D-01 | 1 | M | PR ouverte (brouillon) : banc et sonde A-2 ; recette et séries sur le serveur par le chef ; sans mise à jour depuis le 15 nov. | #164 |
| [PLA-07](modules/PLA-plateforme.md) | Sauvegarde et restauration par école (canal I-11) | 2 | M | à faire |  |
| [PLA-08](modules/PLA-plateforme.md) | Console de l'équipe Planner (créer, suspendre, voir l'état des écoles) | 7 | M | reporté |  |
| [PLA-09](modules/PLA-plateforme.md) | Migrations par vagues, hors du démarrage du serveur | 7 | M | reporté |  |
| [PLA-10](modules/PLA-plateforme.md) | Choisir son école à la connexion | 7 | M | reporté |  |
| [PLA-11](modules/PLA-plateforme.md) | Comptes communs | 7 | L | reporté |  |
| [PLA-12](modules/PLA-plateforme.md) | Export complet d'une école | 7 | M | à faire |  |
| [PLA-13](modules/PLA-plateforme.md) | Une école hors du Maroc configurée sans changer le code (fuseau, langue, devise) | 7 | M (+ L, conditionnel) | reporté |  |
| [EXP-01](modules/EXP-exploitation.md) | Nouveau serveur | 0 | S | fait (#172, 15 nov.) | #172 |
| [EXP-02](modules/EXP-exploitation.md) | Première installation conteneurisée à côté de n8n. Comprend | 1 | L | fait : la production tourne à côté de n8n depuis le 18 déc. (chef, 24 déc.) | `feat/exp-02a-traefik` |
| [EXP-03](modules/EXP-exploitation.md) | ME-0b adapté au nouveau serveur | 1 | M | fait : déploiement par images et `deployer.sh` en service (production à `61fde397` le 22 déc. ; chef, 24 déc.) | #145 |
| [EXP-04](modules/EXP-exploitation.md) | Sauvegardes sur le nouveau serveur | 1 | M | en cours : plan #587 visé par le chef le 21 déc. ; **aucune sauvegarde automatique au 30 déc.** : le serveur n’a ni clé publique GPG ni réglage de `rclone` (relevé du 30 déc., qui corrige la note du 22) ; à lancer par une minuterie `systemd`, `cron` étant absent | #587 |
| [EXP-05](modules/EXP-exploitation.md) | Supervision en service | 1 | M | code fait, mise en service à faire (confirmé par le chef le 24 déc.) | ME-21 |
| [EXP-06](modules/EXP-exploitation.md) | Premier administrateur d'une vraie école, sans le jeu de démonstration d'HESTIM… | 3 | S | fait (#304, 29 nov.) | #304 |
| [EXP-07](modules/EXP-exploitation.md) | Noms neutres | 2 | M | à faire |  |
| [EXP-08](modules/EXP-exploitation.md) | Test d'intrusion et de charge, avant que toute école extérieure utilise l'installation… | 3 | M | à faire |  |
| [EXP-09](modules/EXP-exploitation.md) | Mises à jour de ClassQuiz par la CI comme le reste, jusqu'à QJE-06 (la part de StudyLib est sans objet depuis la voie B) | libre | M | à faire |  |
| [EXP-10](modules/EXP-exploitation.md) | Mesure d'audience par Matomo sur notre serveur (vitrine, site connecté, application) : agrégée, active par défaut, refus possible, mineurs exclus | libre | M | plan visé le 15 déc. (`doc/exp-10-mesure-audience`, `bbf11492`, visa reporté `819905c7`) ; migration 0120 ; droit du réglage « public mineur » : `parametres.modifier` (chef, 10 h 46) ; code après le juriste et la mesure de mémoire du serveur |  |
| [MOT-01](modules/MOT-moteur.md) | Valeurs du moteur datées et résolues (profil, école, niveau) | 1 | M | fait (serveur, #156, 10 nov.) ; écrans avec ADM-02 | #156 |
| [MOT-02](modules/MOT-moteur.md) | Mesurer le solveur sur un jeu du supérieur (plusieurs campus, CM, TD, TP, vacataires), puis sur 20 000 étudiants ; le collège passe à l'étape 5 | 1 | M | **fait pour le supérieur** (#239, fusionnée le 21 nov.) : 12 passages complets et faisables sous 600 s (480 étudiants : 86 à 100 s ; 960 : 164 à 195 s ; pic 172 Mio) ; alerte de qualité souple à 960 transmise à MOT-04 ; 20 000 étudiants avec MOT-10 ; le collège à l'étape 5 | #239 |
| [MOT-03](modules/MOT-moteur.md) | Validation avant le calcul | 3 | M | fait : #183 fusionnée le 18 nov. | #183 |
| [MOT-04](modules/MOT-moteur.md) | Modèle neutre et évaluateur indépendant | 3 | L + M | à faire |  |
| [MOT-05](modules/MOT-moteur.md) | Profils et nomenclatures lus dans la base (cycle, niveau, classe, demi-groupe, groupe transversal), à la… | 2 | M + L | en cours : conception fusionnée le 6 déc. (#415) ; code à faire | #415 |
| [MOT-06](modules/MOT-moteur.md) | Collège | 5 | XL | à faire |  |
| [MOT-07](modules/MOT-moteur.md) | Lycée | 5 | L | à faire |  |
| [MOT-08](modules/MOT-moteur.md) | File simple des calculs | 2 | M | à faire |  |
| [MOT-09](modules/MOT-moteur.md) | Remplaçant proposé automatiquement en cas d'absence d'un enseignant, validé en un geste, enseignants prévenus | 6 | M | à faire |  |
| [MOT-10](modules/MOT-moteur.md) | Grande échelle | 7 | L | à faire |  |
| [MOT-11](modules/MOT-moteur.md) | Règles nouvelles, famille par famille (examens dans le calcul F-8, ressources F-7,… | 7 | M par famille | à faire |  |
| [MOT-12](modules/MOT-moteur.md) | Montée du solveur : Spring Boot 3.3.5 vers 4.1, Timefold 1.15 vers 1.35 (cœur, sans le starter), Java 21 inchangé | 1 | M | fait (15 nov.) | #181 |
| [MOT-13](modules/MOT-moteur.md) | Contraintes déclarées par l'école (six modèles, liste « Déjà pris en compte », contrôle de place), en trois étapes 13a, 13b, 13c | 3 | M + L + M | 13a (#178) et 13b (#182) fusionnées le 15 nov. ; refus de l'activation fine (réponses 23 à 25) fusionné (#238, 21 nov.) ; **13c dans le chantier ADM, avec ADM-02** (chef, 21 nov.) | #238 |
| [EDT-01](modules/EDT-emploi-du-temps.md) | Changement structurel refusé une fois les séances générées (groupes, volumes), avec un… | 3 | S | fait : structure figée après génération, verrou de planification par école (#425, fusionnée le 7 déc.) | #425 |
| [EDT-02](modules/EDT-emploi-du-temps.md) | Horaires saisonniers (ramadan, hiver, été) appliqués sans tout regénérer | 3 | M | en cours : EDT-02a fait (#391, 12 déc.) ; EDT-02b à faire | #391 |
| [EDT-03](modules/EDT-emploi-du-temps.md) | Écran d'explication des conflits et des refus | 3 | M | à faire ; plan validé par le chef le 5 déc. | `feat/edt-03-explication-conflits` (locale) |
| [EDT-04](modules/EDT-emploi-du-temps.md) | Publication, PDF et courriels selon l'école | 3 | M | fait (#265, fusionnée le 7 déc.) | #265 |
| [EDT-05](modules/EDT-emploi-du-temps.md) | Paramètres datés complets | 7 | L | reporté |  |
| [ADM-01](modules/ADM-administration.md) | Rôles métier (douze rôles) et habilitations à portée | 3 | L | en cours : plan validé par le chef le 6 déc. ; lot a fusionné le 7 déc. (Destroya2, migration 0108) ; avenant des douze rôles accepté par le chef le 7 déc. | #395 |
| [ADM-02](modules/ADM-administration.md) | Panneau de configuration de l'école | 3 | L | fait : 02a (#281), 02b (#294), 02c (#303, 29 nov.) fusionnées | #281, #294, #303 |
| [ADM-03](modules/ADM-administration.md) | Import | 3 | L | à faire : bloc B, pour le supérieur sans VSC-07 (chef, 7 déc.) |  |
| [ADM-03b](modules/ADM-administration.md) | Données de l'école suivies depuis Odoo en continu pendant le pilote (lot 6 de MOB-13, avenant 1) | bloc D | à estimer | à faire : plan par une session Claude neuve, au chef ; A1 à A6 d'abord |  |
| [ADM-04](modules/ADM-administration.md) | Assistant de démarrage avec un modèle par type d'école (EP-1) | 3 et 5 | L | à faire |  |
| [ADM-05](modules/ADM-administration.md) | Rôle parent | 6 | M | à faire |  |
| [ADM-06](modules/ADM-administration.md) | Clôture d'une année (lecture seule) et préparation de la suivante | 7 | L + M | à faire |  |
| [ADM-07](modules/ADM-administration.md) | Enseignants partagés entre écoles | 7 | M | à faire |  |
| [ADM-08](modules/ADM-administration.md) | Annuaire de l'école | — | M | reporté |  |
| [ADM-09](modules/ADM-administration.md) | Échanges OneRoster | — | M | reporté |  |
| [ADM-11](modules/ADM-administration.md) | Fériés selon le pays choisi par l'école, ou aucun (EP-5) | 3 | M | fait : #341 fusionnée le 5 déc. (5 h 01) | #341 |
| [ADM-12](modules/ADM-administration.md) | Date de naissance d’un étudiant, pour répondre « majeur ou non » | libre | M | à faire : plan validé par le chef le 29 déc. ; relecture de sécurité à chaque lot (migration 0139) | `etude/adm-12-date-naissance` |
| [VSC-01](modules/VSC-vie-scolaire.md) | Modèle de données du scolaire (conception seule, avec diagrammes) | 1 | L | en cours : plan validé (chef, 18 nov.), conception écrite et corrigée, N7 ajouté (#215, poussée le 21 nov.) ; à relire par les groupes A et B, puis gelée sans code | #215 |
| [VSC-02](modules/VSC-vie-scolaire.md) | Élèves et familles | 6 | L | PR ouverte : conception seule ; en conflit avec `main` ; dépend de PLA-01 | #269 |
| [VSC-03](modules/VSC-vie-scolaire.md) | Absences prévenues aux parents, justificatifs, saisie déléguée (EP-6) | 6 | M | à faire ; la part des justificatifs avance en VSC-03a |  |
| [VSC-03a](modules/VSC-vie-scolaire.md) | Justificatifs d'absence : l'étudiant dépose, la scolarité accepte ou refuse (lot 1b de MOB-13), sans les parents | bloc D | à estimer | à faire : plan par une session Claude neuve, au chef |  |
| [VSC-04](modules/VSC-vie-scolaire.md) | Notes et bulletins | 6 | XL | à faire |  |
| [VSC-06](modules/VSC-vie-scolaire.md) | Formation professionnelle | 4 | M | à faire |  |
| [VSC-07](modules/VSC-vie-scolaire.md) | Affectation des élèves aux groupes de langue et d'option | 5 | M | à faire |  |
| [VSC-08](modules/VSC-vie-scolaire.md) | Évaluations, crédits et jurys du supérieur (modèle commun avec VSC-04) | 3 | L | en cours : plan visé (`bd2b59e9`) ; étapes 2a (`cd091e76`, migration 0119) et 2b (`ec61991d`, saisie, mandats, jury, publication, lecture de l'étudiant) acceptées le 15 déc. ; étape 3a acceptée le 15 déc. (`16dd3fed`, écrans du site, parcours Playwright vert) ; étape 3b acceptée le 15 déc. (`cdf419c2`, relevé DOC-01) ; plan de l'étape 4 (application) visé par le coordinateur (`0ba77861`), code après la fusion | `feat/vsc-08-evaluations-releves` |
| [COU-01](modules/COU-espace-de-cours.md) | Sondage de l'enseignant à sa classe | libre | S | fait (#148) | #148 |
| [COU-02](modules/COU-espace-de-cours.md) | Devoirs avec rendu de fichier, après une revue de sécurité (taille, type, antivirus,… | 3 | L | fonction complète sur `main` : suivi des rendus (#721), règle de retard (#722, migration 0136), ouverture (#719) ; éteinte en production, faute de stockage des fichiers | #385, #386, #387, #719, #721, #722 |
| [COU-03](modules/COU-espace-de-cours.md) | Commentaires sur un support ou un devoir | 3 | M | à faire |  |
| [COU-04](modules/COU-espace-de-cours.md) | Questions partagées de la classe | 3 | M | socle serveur et écrans web fusionnés le 7 déc. (migration 0109, éteint) ; restent l'entrée mobile, « Mes classes » et le contact de recours (chef) | #392 |
| [COU-05](modules/COU-espace-de-cours.md) | « Vu » | 3 | M | fusionnée le 7 déc. : « Vu » côté serveur (migration 0102, éteint), N3 serveur (#394) et N3 mobile (#397) ; avant l'activation : recette des plages et essai `206` sur téléphone (chef) | #390, #394, #397 |
| [COU-06](modules/COU-espace-de-cours.md) | Export des notes d'un devoir | 3 | S | à faire |  |
| [COU-08](modules/COU-espace-de-cours.md) | Messagerie, si les règles de modération sont tranchées (Q-17) | 5 | L | conditionnel |  |
| [COU-09](modules/COU-espace-de-cours.md) | LTI | — | L | reporté |  |
| [BIB-01](modules/BIB-bibliotheque.md) | Identifiants stables (`uid`) des entités partagées, et envois par boîte d'envoi (D-14, D-15) | 3 | M | **absorbée** par BIB-05 (voie B, 21 nov.) |  |
| [BIB-02](modules/BIB-bibliotheque.md) | StudyLib par école | 2 | M | **absorbée** : rangement par école dans BIB-05, test de PLA-04 (voie B, 21 nov.) |  |
| [BIB-03](modules/BIB-bibliotheque.md) | Médias du Studio quiz (images, sons, vidéos) hors de la base, dans le stockage de fichiers | 3 | M | à faire |  |
| [BIB-04](modules/BIB-bibliotheque.md) | Quiz généré par l'IA à partir d'un document de la Bibliothèque | 3 | M | à faire |  |
| [BIB-05](modules/BIB-bibliotheque.md) | Modèle et stockage S3 de la Bibliothèque reconstruite (B1, B2) | 3 | M + M | fait (#252, 22 nov.) | #252 |
| [BIB-06](modules/BIB-bibliotheque.md) | API des documents (B3) | 3 | L | fusionnée le 7 déc. par Destroya2 contre la relecture « à corriger » : **correctif dû** (`fix/bib-06-ouverture-moderation` : ouverture école par école, migration 0092 ; course entre deux modérateurs) : PR #432 | #417, #432 |
| [BIB-07](modules/BIB-bibliotheque.md) | Espace de cours sur le service interne (B5) | 3 | M | à faire : session « BIB » | |
| [BIB-08](modules/BIB-bibliotheque.md) | Reprise des données de l'école pilote (B7) | 3 | M | à faire : session « BIB », lancée par le chef | |
| [BIB-09](modules/BIB-bibliotheque.md) | Écrans web de la Bibliothèque (B4) | 3 | L | à faire : Claude (VS Code) | |
| [BIB-10](modules/BIB-bibliotheque.md) | Bibliothèque du mobile sur l'API de Planner (B6) | 3 | M | à faire : Claude (VS Code), après UIX-10d | |
| [BIB-11](modules/BIB-bibliotheque.md) | Import générique d'un dossier de documents (B8) | 3 | M | PR ouverte : import d'une archive ; en conflit avec `main` | #372 |
| [QJE-01](modules/QUI-quiz.md) | L'entrée « Quiz » du sélecteur d'espaces ouvre le Studio, plus ClassQuiz… | libre | S | fait : #208 fusionnée le 18 nov. (exception hors chantier) | #208 |
| [QJE-02](modules/QUI-quiz.md) | Import des formats GIFT et Moodle XML dans le Studio | 3 | M | à faire |  |
| [QJE-03](modules/QUI-quiz.md) | Joueur natif dans l'application, sans passer par le site | 2 | M | PR ouverte : #280 ; code de Codex (`92582bf1`, 95 tests mobiles), visa du chef inscrit ; **recette Android au chef** | #280 |
| [QJE-04](modules/JEU-jeux-pedagogiques.md) | Fusion de `jeux-pedagogique` et ses quatre corrections | libre | M | fait : #196 fusionnée le 18 nov. ; migration 0082 écrite, à appliquer au prochain déploiement | `jeux-pedagogique` (Alexis) |
| [QJE-05](modules/JEU-jeux-pedagogiques.md) | Service des jeux à part, avec des gabarits | libre | L + M + M | à faire |  |
| [QJE-06](modules/QUI-quiz.md) | Sortie complète de ClassQuiz | 2 | M | à faire, exception hors chantier accordée le 18 nov. ([sortie-classquiz](missions/sortie-classquiz.md)) |  |
| [QJE-07](modules/IAG-ia.md) | Fournisseur d'IA en production | 3 | M | étude faite (#575, fusionnée le 20 déc.) ; **choix du fournisseur au chef** |  |
| [QJE-08](modules/JEU-jeux-pedagogiques.md) | Créateurs de jeux et leur rémunération | — | — | gelé |  |
| [QJE-09](modules/QUI-quiz.md) | Défis Linux dans un quiz | — | M | reporté |  |
| [QJE-15](modules/JEU-jeux-pedagogiques.md) | Jeux rangés par niveau, puis par filière (site, web, mobile) | libre, exception du 18 nov. | M | en cours : plan visé (cycles, tableau, images, accroches ludiques, 27-28 nov.) ; catalogue `shared/` fait (`6cea20bf`) ; écrans mobile et site en cours ; web après #229 | #285 |
| [QJE-17](modules/JEU-jeux-pedagogiques.md) | Séparer les quiz et les jeux : site, application (web et mobile), offre, plan ; le module des jeux ne porte pas le nom « quiz » | libre, décision du chef du 26 nov. | L | en cours : plan validé par le chef le 27 nov. (#291) ; 17a faite (#292, modules QUI, JEU, IAG) ; 17b (logos, Codex) et 17c (site) après VIT-24 | #291, #292 |
| [QJE-16](modules/IAG-ia.md) | Interrupteur de l'IA par école (aujourd'hui, la clé du serveur l'allume pour toutes) | 3 | à estimer | à faire, sans date : décision D2 du chef (18 nov.) ; une migration est probable, donc au chef | |
| [QJE-18](modules/JEU-jeux-pedagogiques.md) | L'atelier des jeux : nouveaux jeux par matière, conçus un à un, chacun avec son image | libre, demande du chef du 27 nov. | M, puis un S ou M par jeu | en cours : étude commitée (`bc44598e`, onze jeux, trois pour commencer), **au chef** (neuf questions) | `etude/qje-18-atelier-jeux` |
| [QJE-14](modules/QUI-quiz.md) | Le Studio quiz « comme Google Forms », en lots 14a à 14f | libre | L | en cours : 14c, réponses des étudiants, prête et relue ; **fusion par le chef** (migration 0085) | #709 |
| [QJE-19](modules/QUI-quiz.md) | Quiz complet : direct, historique, nouveaux types, avis sans nom | libre | XL | en cours : lot 1a fusionné (#710), plans fusionnés (#748) ; lot 2, étape 1 écrite et relue, envoi après #709 ; expérience au tableau et au téléphone : **dix questions au chef** (#750) | #710, #748, #750, `feat/qje-19-2-types-en-direct` |
| [MOB-01](modules/MOB-application.md) | Essai sur un vrai téléphone (Android d'entrée de gamme), noté dans la recette | 3 | S | en cours : essai du 17-18 déc. sur l'Android du chef, correctifs fusionnés (#558) ; essai complet T1 à T5 et feuille d'essai à faire (sans notification pour la 1re version, chef 22 déc.) ; [bilan](../conception/mobile/bilan-mob-2026-12.md) | `feat/mob-01-essai-telephone` |
| [MOB-02](modules/MOB-application.md) | Rôle enseignant | 3 | L | en grande partie fait : serveur (#523), rôle, accueil, semaine et appel en ligne (#544, #545) ; recette sur téléphone et bascule vers la version publiée avec E9 d'EDT-09 ; [bilan](../conception/mobile/bilan-mob-2026-12.md) | #523, #544 |
| [MOB-03](modules/MOB-application.md) | Thème neutre et thème de l'école | 2 | M | image de lancement fusionnée (#686) ; mesure sur un Android d’entrée de gamme à faire (chef, 22 déc.) | #686 |
| [MOB-04](modules/MOB-application.md) | Trouver son école | 5 | M | reporté |  |
| [MOB-05](modules/MOB-application.md) | Espace parents | 6 | L | à faire |  |
| [MOB-06](modules/MOB-application.md) | Emploi du temps lisible hors ligne (EP-3) | 3 | M | codée (#470, préchargement de 28 jours) ; preuve en mode avion sur un téléphone avec MOB-01 | #470 |
| [MOB-07](modules/MOB-application.md) | Adresse de l'API qui n'est plus figée à la construction (une application pour toutes… | 3 | M | fait : fusionnée le 7 déc. (#393) | #393 |
| [MOB-08](modules/MOB-application.md) | Appel à la main sans réseau, envoyé au retour du réseau avec l'heure de la saisie (N2) | 3 | M | serveur et web faits (#308) ; téléphone : #579, en conflit avec `main` et à relire par l’audit ; fusion après la preuve du chiffrement et l’essai d’une nuit sur le téléphone du chef | #308, #579 |
| [MOB-09](modules/MOB-application.md) | pdf.js servi par l'application, plus aucun envoi vers cdnjs à la lecture d'un PDF (EP-13) ; numérotée MOB-08 le 16 nov., renumérotée le 21 nov. (coordinateur) | libre | S | fusionnée le 10 déc. (#384) ; essai en mode avion sur un vrai téléphone avec MOB-01 | #384 |
| [UIX-01](modules/UIX-interface.md) | Socle neutre | 2 | L | conçu, à coder ; UIX-01a (navigation, #184) fusionnée le 15 nov. ; UIX-06a (interface unifiée, #185) fusionnée le 16 nov. |  |
| [UIX-01a](modules/UIX-interface.md) | Accueil des applications et navigation web, exception autorisée par le chef le 15 nov. | libre | M | fait : #184 fusionnée, CI verte, 43 parcours | #184 |
| [UIX-02](modules/UIX-interface.md) | Vocabulaire des écrans selon le profil de l'école (classe et non groupe, matière et… | 5 | M | à faire |  |
| [UIX-03](modules/UIX-interface.md) | Accessibilité AA | 3 | M | en partie |  |
| [UIX-04](modules/UIX-interface.md) | Arabe complet | 6 | XL | à faire |  |
| [UIX-05](modules/UIX-interface.md) | Ton des messages du serveur | 3 | M | fait (#264, 26 nov.) |  |
| [UIX-06](modules/UIX-interface.md) | Style unifié entre les pages anciennes et récentes | 3 | M | fait : UIX-06a (#185), UIX-06b (#199) et UIX-06c (#245, 21 nov.) fusionnées | #185, #199, #245 |
| [UIX-06a](modules/UIX-interface.md) | Pilote web : marque mosaïque, connexion/navigation et Personnes | libre | — | fait : #185 fusionnée le 16 nov. | #185 |
| [UIX-06b](modules/UIX-interface.md) | Référentiel pédagogique : Filières, Groupes, Modules et Enseignements | libre | L | fait : #199 fusionnée le 18 nov. | #199 |
| [UIX-06c](modules/UIX-interface.md) | Salles, Campus, Créneaux et Calendrier | libre | M | **fait** (#245, fusionnée le 21 nov.) ; l'écart EP-5 des fériés passe à ADM-11 | #245 |
| [UIX-09](modules/UIX-interface.md) | Grille d'applications façon iCloud | libre | M | fait (#213) | #213 |
| [UIX-10](modules/UIX-interface.md) | Charte commune à toutes les plateformes, en cinq fonctions (10a à 10e ; 10g retirée, 10f sans objet le 22 nov.) | 3 | L | en cours : plan validé (#206) ; **UIX-10a** (#207) et **UIX-10b** (#235, 21 nov.) **faites** ; **10d en cours** (`feat/uix-10d-mobile-charte`) ; ensuite 10c, 10e | #206, #207, #235 |
| [UIX-11](modules/UIX-interface.md) | Tableau de bord de l'administration : refait à la charte, complété des données qui existent déjà, chaque chiffre menant à ses lignes | 3 | M | **fait** (#240, puis le correctif #247, fusionnées le 21 nov.) | #240, #247 |
| [UIX-12](modules/UIX-interface.md) | DESIGN.md réduit à un renvoi vers la charte et les règles d'interface, sans nom ni photo d'école (décision du chef du 5 déc.) | libre | S | fait (#388, fusionnée le 7 déc.) | #388 |
| [UIX-13](modules/UIX-interface.md) | Guide animé dans les formulaires (figurines de VIT-26, sans envoi ni dépendance), d'abord sur les candidatures (INS-01) | libre | S ou M | à faire, **non ouverte** (chef, 6 déc. : plus tard) | #389 |
| [UIX-14](modules/UIX-interface.md) | Écrans de chaque rôle : une application par rôle d'ADM-01 § 4.5 (douze), une « Vue d'ensemble » courte chacune (quatre blocs au plus), le tableau de l'administration découpé entre les rôles dont il sert les tâches | 3 | L | plan **visé par le chef le 20 déc.** (branche `doc/uix-14-ecrans-roles`) ; remplace le plan du 8 déc. (archivé : étiquette `archive/uix-14-modules-applications`) ; aucun code avant le lot d d'ADM-01 ; puis UIX-14a, b et c (§ 9 du plan) | — |
| [VIT-01](modules/VIT-site-vitrine.md) | Conception | libre | M | fait : socle, accueil et cinq pages de fonctions (VIT-05 en préparation), #195 fusionnée le 18 nov. ; rien n'est en ligne | #195 |
| [VIT-02](modules/VIT-site-vitrine.md) | Une page et un formulaire de contact | libre | M | à faire |  |
| [VIT-03](modules/VIT-site-vitrine.md) | Centre d'aide | libre | M | à faire |  |
| [VIT-04](modules/VIT-site-vitrine.md) | Page d'état du service et journal des nouveautés de chaque version | 3 | S | à faire |  |
| [VIT-05](modules/VIT-site-vitrine.md) | Vitrine complète | quand la vente reprend | L | préparation dégelée le 18 nov. (sans tarifs ni mise en ligne) : cinq pages de fonctions (#195) et page Solutions (#203) fusionnées | #195, #203 |
| [VIT-06](modules/VIT-site-vitrine.md) | Mise en ligne du site sur un sous-domaine, non indexé | libre | M | plan (#212) et code (#221) fusionnés ; VIT-06b (journaux) ; déploiement après les douze conditions | #212, #221 |
| [VIT-07](modules/VIT-site-vitrine.md) | Contenu complet : toutes les applications présentées, Bibliothèque sortie de « Bientôt » (condition 5) | libre | M | fait : #214 et #217 (page des dix jeux) fusionnées le 18 nov. | #214, #217 |
| [VIT-08](modules/VIT-site-vitrine.md) | Vidéo de présentation globale sur l'accueil (condition 6) | libre | M | fait : #216 (18 nov.) et le nouveau rendu de deux phrases, #232 (21 nov.) | #216, #232 |
| [VIT-09](modules/VIT-site-vitrine.md) | Illustrations de toutes les pages : dessins en code, quelques captures neutres, première section améliorée (condition 7) ; 09a logos et icônes, 09b intégration, 09c logos et images des modules vendables | libre | M | 09a : fait (#222, 21 nov.) ; 09b : plan validé (#227, brouillon), code en dernier ; **09c : fiche écrite (21 nov.), Codex après VIT-11** | #222, #227 |
| [VIT-10](modules/VIT-site-vitrine.md) | Pages par rôle, menu « Solutions » ouvrant, pied de page complet (condition 8) | libre | M | fait : #219 fusionnée le 18 nov. | #219 |
| [VIT-11](modules/VIT-site-vitrine.md) | Catalogue de toutes les fonctionnalités, avec leur source dans le code, page FAQ et méga-menu « Fonctions » (conditions 9 et 10) | libre | M | PR ouverte : #236, reprise après #237 faite, **prête** si ses parcours sont verts (22 nov.) | #236 |
| [VIT-12](modules/VIT-site-vitrine.md) | Mentions légales et page de confidentialité du site (condition 2) | libre | S | fait (#223) | #223 |
| [VIT-10b](modules/VIT-site-vitrine.md) | Avant → avec et FAQ des pages par rôle (condition 10) | libre | S | fait : #226 fusionnée le 21 nov. | #226 |
| [VIT-13](modules/VIT-site-vitrine.md) | Fonctionnalités par type d'établissement (condition 10) | libre | M | fait (#254) | #254 |
| [VIT-14](modules/VIT-site-vitrine.md) | « Pourquoi Planner » : comparatif par approche, accueil et `/comparer/` (condition 10) ; VIT-14b, deux critères de plus | libre | M | fait : #224 (19 nov.) et #233 (21 nov.) | #224, #233 |
| [VIT-15](modules/VIT-site-vitrine.md) | Une page par module, avec le bloc « selon votre équipement » (condition 10) | libre | M | à faire : fiche écrite le 18 nov. ; **n'attend pas VIT-09c** : une place pour le logo et l'image (chef, 21 nov.) | |
| [VIT-16](modules/VIT-site-vitrine.md) | Page Contact complète et page À propos (conditions 10 et 11) | libre | S | reporté après le pilote (chef, 9 déc.) ; code écrit dans #448 avant le plan validé | `feat/vit-16-contact-a-propos`, #448 |
| [VIT-17](modules/VIT-site-vitrine.md) | Correctifs techniques du site : saut du menu, vidéo sur demande, pages `/ar/`, Open Graph, grilles, `README.md` (condition 12) | libre | S | **fait** (#237, puis #246 pour le contrôle de l'image, fusionnées le 21 nov.) | #237, #246 |
| [VIT-18](modules/VIT-site-vitrine.md) | Textes exacts du site : P1 à P6, D2, D3, D4, récit EP-18 (condition 10) | libre | S | **fait** (#228, fusionnée le 21 nov.) ; suite : VIT-18b | #228 |
| [VIT-19](modules/VIT-site-vitrine.md) | Contrôle d'EP-19 dans la CI du site : 200 Ko transférés au plus par page (N1) | 3 | S | en cours : plan validé par le coordinateur (21 nov.) ; code fait, **à corriger** (image fixe à compter, 22 nov.) ; agent de Cursor | `feat/vit-19-ep19-poids` |
| [VEN-01](modules/VEN-vente-modules.md) | Registre des modules | 2 | L | à faire : **conception à écrire**, d'après le plan de `VEN-vente-modules.md` (T5, 4 déc.) ; **contenu validé par le chef le 21 nov.** : les 17 modules vendables et le socle, et trois états par fonction (ouverte, verrouillée et visible, absente) ([étude 15](../etude-marche/15-modules-et-packs.md), sur `etude/ven-modules-packs`) |  |
| [VEN-02](modules/VEN-vente-modules.md) | Cinq entretiens de terrain avec des directeurs d'écoles privées, séparés de toute… | 3 | S par entretien | à faire |  |
| [VEN-03](modules/VEN-vente-modules.md) | Abonnements et factures | — | L | gelé |  |
| [VEN-04](modules/VEN-vente-modules.md) | Essai gratuit avec filigrane, effacé après 60 jours | — | M | gelé |  |
| [VEN-05](modules/VEN-vente-modules.md) | Contrats (sous-traitance, conditions générales) | — | M | gelé |  |
| [VEN-06](modules/VEN-vente-modules.md) | Installation d'une école pilote | — | L | à faire : préparation dégelée le 7 déc. (pilote du supérieur, une seule école), sans signature ni tarif avant VEN-02 |  |
| [VEN-07](modules/VEN-vente-modules.md) | Démonstration aux directeurs | — | M | gelé |  |
| [VEN-08](modules/VEN-vente-modules.md) | Offre d'IA payante (les plafonds techniques restent, dans QJE-07) | — | M | gelé |  |
| [VEN-09](modules/VEN-vente-modules.md) | Vidéos par lien dans le Studio quiz | — | M | gelé |  |
| [FIN-01](modules/FIN-finance-ecole.md) | Frais, échéanciers, caisse, reçus bilingues numérotés sans trou | 3 | XL | à faire |  |
| [FIN-02](modules/FIN-finance-ecole.md) | Relances, impayés, export comptable (EP-5) | 3 | L | à faire |  |
| [COM-01](modules/COM-communication.md) | Service commun d'envoi : application, push, courriel, SMS ; plages de silence, envoi différé, urgence, résumé (EP-7) | 6 | L | à faire |  |
| [COM-02](modules/COM-communication.md) | Compte famille pour plusieurs enfants, canal préféré, accusé de lecture | 6 | M | à faire |  |
| [COM-03](modules/COM-communication.md) | WhatsApp et crédits de messages prépayés, alerte avant épuisement | 6 | M | à faire |  |
| [ETA-01](modules/ETA-echanges-etat.md) | Cadre des connecteurs vers les systèmes d'État (contrôle avant envoi, envoi qu'on peut refaire) | 6 | L | à faire |  |
| [ETA-02](modules/ETA-echanges-etat.md) | Massar (ancienne VSC-05) | 6 | M | à faire |  |
| [ETA-03](modules/ETA-echanges-etat.md) | Un connecteur par autre pays visé | 7 | M par pays | reporté |  |
| [PAI-01](modules/PAI-paiements.md) | Rapprochement des paiements avec les reçus, référence unique par élève, alerte de paiement non imputé | 6 | L | à faire |  |
| [PAI-02](modules/PAI-paiements.md) | Paiement en ligne par carte et CMI, commission affichée sur le reçu | 6 | M | à faire |  |
| [PAI-03](modules/PAI-paiements.md) | Argent mobile par des agrégateurs, plusieurs devises | 7 | L | reporté |  |
| [RHP-01](modules/RHP-personnel-paie.md) | Relevé mensuel des heures des vacataires, à partir des séances visées (ancienne FIN-03) | 3 | M | à faire |  |
| [RHP-02](modules/RHP-personnel-paie.md) | Dossier de l'intervenant : contrat, autorisation de cumul, plafond d'heures, déclaration à l'AREF | 4 | M | à faire |  |
| [RHP-03](modules/RHP-personnel-paie.md) | Chaîne « prévu, fait, visé, payé », état signé, double validation des comptes bancaires, export vers la paie | 4 | L | à faire |  |
| [FOR-01](modules/FOR-formation-continue.md) | Sessions et cohortes, conventions, convocations | 4 | L | en cours : conception fusionnée le 6 déc. (#413) ; code à l'étape 4 | #413 |
| [FOR-02](modules/FOR-formation-continue.md) | Émargement signé par demi-journée, attestations | 4 | M | à faire |  |
| [FOR-03](modules/FOR-formation-continue.md) | Dossiers des financeurs (CSF, FDFP, 3FPT, OPCO, CPF), facturation à plusieurs payeurs | 4 | L | à faire |  |
| [FOR-04](modules/FOR-formation-continue.md) | Preuves qualité rangées par indicateur | 4 | M | à faire |  |
| [DOC-01](modules/DOC-documents-verifiables.md) | Certificats, attestations et relevés avec code de vérification | 3 | M | fusionnée le 7 déc. par Destroya2, avec DOC-02, sans les deux corrections de la relecture : **correctif dû** (`document_revoque` au journal : PR #431 ; clé du sceau : 503 sans `DOCUMENTS_CLE_HMAC`, plus de repli sur `JWT_SECRET`, chef 7 déc.) | #419, #431 |
| [DOC-02](modules/DOC-documents-verifiables.md) | Diplômes vérifiables, page de vérification, archivage, révocation | 3 | M | code fusionné avec DOC-01 dans #419 le 7 déc. ; correctif dû (voir DOC-01) | #319, #419 |
| [INS-01](modules/INS-admissions.md) | Candidature en ligne, pièces, suivi des candidats, liste d'attente | 3 | L | à faire |  |
| [INS-02](modules/INS-admissions.md) | Acompte, contrat annuel signé, réinscription | 3 | M | à faire |  |
| [INS-03](modules/INS-admissions.md) | État d'accréditation de chaque filière | 3 | S | à faire |  |
| [PIL-01](modules/PIL-pilotage.md) | Trésorerie : encaissé, attendu, en retard, prévision | 7 | M | reporté |  |
| [PIL-02](modules/PIL-pilotage.md) | Présence des enseignants, avancement des notes, somme due aux vacataires | 7 | M | reporté |  |
| [GRP-01](modules/GRP-groupes-reseaux.md) | Vue consolidée sur plusieurs écoles | 7 | L | reporté |  |
| [GRP-02](modules/GRP-groupes-reseaux.md) | Paramètres communs avec dérogations, marque du réseau | 7 | M | reporté |  |
| [STA-01](modules/STA-stages-alternance.md) | Offres de stage (espace Carrière) (ancienne COU-07) | 3 | M | fait : #230 fusionnée le 6 déc. | #230 |
| [STA-02](modules/STA-stages-alternance.md) | Conventions de stage, tuteur, présence en entreprise, apprentissage | 7 | M | en cours : lot 1 (conventions et tuteur) fusionné le 6 déc. (#400) ; lot 2 conçu « sans séance » (#409, fusionnée le 6 déc.) ; reprise du report par le chef à confirmer | #400, #409 |
| [STA-03](modules/STA-stages-alternance.md) | Avis de stage et idées de projet, venus de StudyLib | 3 | M | fait : #373 fusionnée le 6 déc. ; lecture par le mobile, #411 fusionnée le 6 déc. | #373, #411 |
| [SER-01](modules/SER-services-annexes.md) | Cantine, transport et internat liés au compte famille, sans refus d'accès automatique | 7 | L | reporté |  |
| [STK-01](modules/STK-stocks-achats.md) | Inventaire, bons de commande validés, lien avec la vente | 7 | M | reporté |  |
| [MKT-01](modules/MKT-marketing.md) | Sauvegarder l'agence (premier commit, dépôt privé, règles de l'équipe) | libre | S | à faire |  |
| [MKT-02](modules/MKT-marketing.md) | Contexte produit et personas à la cible du 7 novembre | libre | M | à faire |  |
| [MKT-03](modules/MKT-marketing.md) | Argumentaire par cible, tiré des exigences produit | libre | M | à faire |  |
| [MKT-04](modules/MKT-marketing.md) | Textes du site vitrine et du formulaire de contact | libre | M | à faire |  |
| [MKT-05](modules/MKT-marketing.md) | Vidéo de démonstration sur une école fictive | libre | M | PR ouverte : kit vidéo, avec MKT-09 ; sans mise à jour depuis le 11 nov. | #168 |
| [MKT-06](modules/MKT-marketing.md) | Charte visuelle et gabarits de visuels | libre | M | à faire |  |
| [MKT-07](modules/MKT-marketing.md) | Plan de mesure à coût nul | libre | S | à faire |  |
| [MKT-08](modules/MKT-marketing.md) | Calendrier éditorial et publications | quand la vente reprend | M | gelé |  |
| [MKT-09](modules/MKT-marketing.md) | Supports commerciaux pour les directeurs | quand la vente reprend | M | gelé |  |
| [MKT-10](modules/MKT-marketing.md) | Campagne de lancement auprès des écoles | quand la vente reprend | L | gelé |  |
| [QUA-01](modules/QUA-qualite-docs.md) | `README.md` et `PRODUCT.md` à jour | libre | M | à faire |  |
| [QUA-02](modules/QUA-qualite-docs.md) | Découper les contrôleurs trop longs, sans changer leur comportement, chacun couvert… | libre | M par contrôleur | PR ouverte : `salleController.js` découpé (233 vers 125 lignes) ; CI verte | #369 |
| [QUA-03](modules/QUA-qualite-docs.md) | Clore l'étude de la pile | 1 | S | fait (#171, 15 nov.) | #171 |
| [QUA-04](modules/QUA-qualite-docs.md) | Reste des dates | libre | S | en cours : code fait, 51 tests unitaires verts | `refactor/qua-04-dates` |
| [QUA-05](modules/QUA-qualite-docs.md) | Supprimer les branches et les dossiers de travail morts, après vérification de leur… | libre | S | à faire |  |
| [QUA-06](modules/QUA-qualite-docs.md) | `docs/users.xlsx` | 0 | S | fait (personnes fictives, rien à réécrire) |  |
| [QUA-07](modules/QUA-qualite-docs.md) | Protéger `main` | 0 | S | fait : les 6 contrôles de la CI sont exigés (contournable seulement par `gh pr merge --admin`) |  |
| [QUA-13](modules/QUA-qualite-docs.md) | Profils de recette automatiques : chaque rôle joue son parcours complet sur une base neuve (du premier compte administrateur à l'usage de chaque entité), rapport avec captures | libre, demande du chef du 28 nov. | L | en cours : plan visé (#325, 30 nov.) ; **lot a** (administration) fait : #343 fusionnée le 5 déc. (6 h 43) ; lots b à d et flux de CI à venir | #325, #343 |
| [VSC-09](modules/VSC-vie-scolaire.md) | Activités et clubs | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [VSC-11](modules/VSC-vie-scolaire.md) | Mémoires et projets de fin d'études (sans VSC-02 depuis le 26 nov.) | 3 | M | à faire ; parité, placée le 26 nov. |  |
| [VSC-12](modules/VSC-vie-scolaire.md) | Choix des options et matières facultatives | 5 | M | à faire ; parité, placée le 26 nov. |  |
| [VSC-13](modules/VSC-vie-scolaire.md) | Discipline | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [VSC-15](modules/VSC-vie-scolaire.md) | Projets de filière (cours et projets annuels : PACTE, PIC…), jalons, vus dans l'app | libre | M | plan visé par le chef le 13 déc. (`feat/vsc-15-projets-filiere`, `e88e240b`) ; code après la fusion de S1 ; VSC-15b (livrables, équipes) ensuite |  |
| [COU-10](modules/COU-espace-de-cours.md) | Cours en ligne | 4 | XL | à faire ; parité, placée le 26 nov. |  |
| [COU-11](modules/COU-espace-de-cours.md) | Classe virtuelle | 4 | M | à faire ; parité, placée le 26 nov. |  |
| [COU-12](modules/COU-espace-de-cours.md) | Annonces de l'école et de la classe, rallumées après revue | libre | M | fait : plafond de 20 courriels par jour par enseignant (#380, fusionnée le 7 déc.) | #380 |
| [COU-15](modules/COU-espace-de-cours.md) | Envois programmés | libre | M | plan à confirmer (migration 0134 réservée) | `etude/cou-15-envois-programmes` |
| [COU-16](modules/COU-espace-de-cours.md) | Le cours de l’étudiant : Flux, Travaux et devoirs, À faire | libre | L | fait : serveur, téléphone et site (migration 0135) ; le chef regarde encore les écrans du site ; le choix de thème côté enseignant se retire après #757 | #723, #724, #725, #746, `fix/cou-16-devoir-sans-theme` |
| [COU-17](modules/COU-espace-de-cours.md) | Points à vérifier par l’étudiant avant de rendre sa copie | libre | S | éteint : serveur (#734, migration 0138) et téléphone (#741) fusionnés ; site : PR ouverte (#757) | #734, #741, #757 |
| [COU-18](modules/COU-espace-de-cours.md) | Valider un travail rendu sans mettre de note | libre | S | serveur fusionné (#754) ; téléphone et site : PR ouvertes ; écrans à voir sur un appareil | #754, #755, #756 |
| [QJE-10](modules/QUI-quiz.md) | Évaluation en ligne notée (note versée à VSC-08 depuis le 26 nov.) | 3 | M | à faire ; parité, placée le 26 nov. |  |
| [QJE-11](modules/QUI-quiz.md) | Correction de QCM papier par photo | 6 | L | à faire ; parité, placée le 26 nov. |  |
| [SER-02](modules/SER-services-annexes.md) | Transport | 7 | M | reporté (avec SER-01) ; parité, placée le 26 nov. |  |
| [SER-03](modules/SER-services-annexes.md) | Internat | 7 | M | reporté (avec SER-01) ; parité, placée le 26 nov. |  |
| [EDT-06](modules/EDT-emploi-du-temps.md) | Convocations aux examens (sans VSC-02 depuis le 26 nov.) | 3 | S | plan visé par le chef le 7 déc. (migration 0111 ; liste « à afficher » au supérieur seul) ; PR ouverte, relue prête le 8 déc. ; fusion accordée par le chef le 9 déc. (0111) | #429, #452 |
| [EDT-09](modules/EDT-emploi-du-temps.md) | Studio de planification | 3 | XL | en cours, coordination de VS Code : D1, E2, E3 et E9 sur `main` ; la suite reste en local ; **studio seul** en code pour l’essai des planificateurs (30 déc.) | #608, #653, #654, #704, `feat/edt-09-style` |
| [EDT-11](modules/EDT-emploi-du-temps.md) | Attente de la génération | 3 | S | fait | #636 |
| [EDT-12](modules/EDT-emploi-du-temps.md) | Absences déclarées dans la page Imprévus, avec leur motif | libre | S | à faire : plan accepté par le chef le 29 déc. ; code après le lot des absences | `etude/edt-absences-declarees` (locale) |
| [INS-04](modules/INS-admissions.md) | Prospects et campagnes | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [COM-04](modules/COM-communication.md) | Guichet des demandes | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [COM-05](modules/COM-communication.md) | Réunions parents-enseignants | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [ADM-10](modules/ADM-administration.md) | Champs et listes propres à l'école, sans code | 5 | L | à faire ; parité, placée le 26 nov. |  |
| [PIL-03](modules/PIL-pilotage.md) | Rapports à la demande | 7 | L | à faire ; parité, placée le 26 nov. |  |
| [FIN-04](modules/FIN-finance-ecole.md) | Bourses, remises et remboursements (après VEN-02) | 3 | M | à faire ; parité, placée le 26 nov. |  |
| [FIN-05](modules/FIN-finance-ecole.md) | Échange comptable relu | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [RHP-04](modules/RHP-personnel-paie.md) | Congés et absences du personnel | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [STA-04](modules/STA-stages-alternance.md) | Anciens élèves | 7 | M | fait : #399 fusionnée le 6 déc. (opt-in, sans coordonnées), avant son étape 7 | #399 |
| [STA-05](modules/STA-stages-alternance.md) | Mon stage : déclaration, suivi, échanges, rapport et présentation | 3 | L | en cours : serveur (#570), stages encadrés (#714) et téléphone de l’étudiant (lot D1, #737) fusionnés ; lots D2 à D4, états d’avancement, validés le 28 déc., pas commencés (migration 0137) | #570, #714, #737 |
| [MOB-10](modules/MOB-application.md) | Rôle de la scolarité et de la direction sur le téléphone | 6 | M | à faire ; parité, placée le 26 nov. |  |
| [MOB-11](modules/MOB-application.md) | Premier accès et mot de passe oublié depuis le téléphone seul | 3 | M | fusionnée le 7 déc. (#366) ; essai sur émulateur Android 15 par l'agent de Whissy, essai sur téléphone physique à faire | #326, #366 |
| [MOB-12](modules/MOB-application.md) | Version C de l'application et test A/B/C (A = Whissy, B = Alexis, C = chef) | bloc D | L | fait : version C sur `main` le 19 déc. (#457) ; test A/B/C clos par le choix de C (12 déc.), #471 et #383 fermées (22 déc.) | #457 |
| [MOB-13](modules/MOB-application.md) | Finir l'application mobile : feuille de route en lots 0 à 7, pilote avec les données d'Odoo (avenant 1) | bloc D | XL | plan validé par le chef le 9 déc. ; lots répartis ([fiche](missions/mob-13-finir-application.md)) | #469 |
| [MOB-14](modules/MOB-application.md) | Instance de démonstration de l'application sur le VPS, à part de la production (démos du chef, testeurs des tours A/B/C) | bloc D | M (à confirmer) | en cours : **rouverte par le chef le 29 déc.** pour des testeurs à distance ; installation fusionnée (#753), en marche sur le serveur, ouverte pour l’essai du chef seulement ; testeurs après son accord, retrait 7 jours après ; APK à construire | #753 |
| [MOB-15](modules/MOB-application.md) | Audit des écrans de la version C, et charte du téléphone (MOB-15b) | 3 | M | fait (#493, #494) | #493, #494 |
| [MOB-16](modules/MOB-application.md) | Espace de cours de l'enseignant sur le téléphone (façon Classroom), lots 1a à 6 | 3 | L | fait : lots 1a à 6 fusionnés du 24 au 27 déc. ; recette sur un vrai téléphone à faire | #650, #637, #659, #693, #691, #698, #692 |
| [MOB-17](modules/MOB-application.md) | Écrans d'accès illustrés (la nuée) | 3 | S | fait (#562) | #562 |
| [MOB-18](modules/MOB-application.md) | Notifications sur une construction autonome : projet EAS, Firebase, envoi sortant listé (EP-13) | 3 | S | reporté : la 1re version part sans notifications (chef, 22 déc.) |  |
| [MOB-19](modules/MOB-application.md) | Publication en test interne de Google Play : compte, clé d'envoi, AAB, fiche « Sécurité des données », politique de confidentialité ; Android seul d'abord | 3 | M | en cours : plan #677 visé ; préparation du test interne et du client iPhone fusionnée (#700) ; publication après MOB-01 | #677, #700 |
| [MOB-20](modules/MOB-application.md) | Recette d'accessibilité du téléphone (TalkBack, 200 %, 320 dp, contrastes) | 3 | S | en cours : noms des champs annoncés par TalkBack (#699) ; recette sur un vrai téléphone à faire | #699 |
| [MOB-21](modules/MOB-application.md) | Retours de la démo du 22 déc. : rendus, Postuler, documents, aperçu, étape d’une demande, coefficients, signatures, référent | 3 | L | fait : lots A1 à A5 et B1 à B3 fusionnés (migrations 0125 et 0126) | #643, #600, #611, #601, #602, #605, #606 |
| [MOB-22](modules/MOB-application.md) | Fiche de l’enseignant lue par ses étudiants, « Mes cours » et CV | 3 | M | fait (migration 0128) | #615, #616 |
| [MOB-23](modules/MOB-application.md) | Applications de l’enseignant sur le téléphone, par lots | 3 | L | lots 1 à 5 et 7a fusionnés (migration 0129), disponibilités de la semaine comprises (#730) ; lot 7b, attestation de service, à faire | #610, #694, #714, #698, #692, #624, #625 |
| [MOB-24](modules/MOB-application.md) | Page d’un cours, titre de l’enseignant, sections | 3 | L | lots A, B, C et D1 fusionnés ; copie des sections : PR ouverte (#758) | #702, #740, #744, #718, #758 |
| [MOB-25](modules/MOB-application.md) | Espace de l’enseignant : page d’une classe, éditeur de quiz, catalogue des jeux | 3 | L | lots A et B fusionnés (#712) ; lot C en brouillon (#707), ses tests d’écran attendent | #712, #707 |
| [MOB-26](modules/MOB-application.md) | Mesurer l’usage de l’application, avec l’accord de l’école et de chacun | 3 | M | à faire : plan validé par le chef le 28 déc. ; corrections du plan à relire ; avis du juriste avant toute donnée réelle | `etude/mob-26-donnees-usage` |
| [RES-01](modules/RES-ressources.md) | Tickets et maintenance des salles et du matériel | — | à estimer | à concevoir (T5, réponse 20, chef, 4 déc.) |  |
| [RES-02](modules/RES-ressources.md) | Salles de travail (réservation par les étudiants) | — | à estimer | à concevoir (T5, réponse 20) |  |
| [SUI-01](modules/SUI-suivi.md) | Alertes d'assiduité | — | à estimer | à concevoir (T5, réponse 20) |  |
| [IAG-01](modules/IAG-ia.md) | Clé d'API de l'enseignant : chiffrée, jamais lue par l'école ni par Planner, hors quota gratuit | — | à estimer | à concevoir (T5, réponse 17) ; enjeu de sécurité : plan validé par le chef |  |
| [QUA-14](modules/QUA-qualite-docs.md) | Parcours de démonstration indépendants du passage de minuit | libre | S | fait : #340 fusionnée le 5 déc. (4 h 28) | #340 |
| [QUA-18](modules/QUA-qualite-docs.md) | Cahier des charges d’ingénieur, tenu à jour | libre | L | version 1.4.1 fusionnée ; questions ouvertes pour la 1.5 | #655, #697 |
| [QUA-19](modules/QUA-qualite-docs.md) | Audit de sécurité et durcissements | libre | L | en cours : audit du 28 déc. fini, neuf correctifs en production (#751) ; deux lots relus, gardés en local jusqu’à l’heure fixée par le chef | #620, #642, #751 |
| [QUA-20](modules/QUA-qualite-docs.md) | Remise à zéro rapide de la base d’intégration | libre | S | fait | #639 |
| [QUA-21](modules/QUA-qualite-docs.md) | Contrôle commun et strict des entrées du serveur, en douze étapes | libre | L | à faire : plan validé par le chef le 28 déc. et fusionné ; étape 1 à commencer | #745 |

## Conception UIX-06a proposée le 15 novembre

Demande directe du chef : application dans l'esprit d'OpenEduCat, avec le dernier logo Planner. Branche `feat/uix-06a-interface`, dossier `..\travaux-planner\uix-06a-interface`. [Conception](../conception/interface/uix-06a-interface.md) rédigée, **à valider** : périmètre pilote Personnes, direction visuelle, découpage de la dépendance UIX-01 et nouvelle exception hors chantier. Aucun code produit écrit et aucun quatrième chantier ouvert.

Reprise du 15 novembre : publication vérifiée, PR **#185 ouverte en brouillon**, tête `5ce34dd9` au contrôle ; aucun commentaire ni validation. Questions 1 à 4 toujours en attente du chef ; question 4 précisée : encre ardoise pour le thème neutre, bleu nuit réservé à la marque. Aucun code produit. Voir la [fiche de reprise](../sessions/2026-11-15-feat-uix-06a-interface-2.md).

Validation du chef le 15 novembre : plan et quatre propositions UIX-06a approuvés (« Valider »). Pilote en cours sur feat/uix-06a-interface ; exception limitée sans quatrième chantier. Validation commitée avant code.


## Livraison locale UIX-06a du 15 novembre

Plan et quatre propositions validés explicitement par le chef (« Valider »), validation commitée avant code dans f4b730fb. Pilote implémenté sur feat/uix-06a-interface : marque, thème local compatible, connexion/accueil/navigation et trois pages Personnes. Aucun backend, migration, serveur ou push. Les autres domaines restent hors périmètre.

Vérifications : 65 tests unitaires réussis, build réussi, neutralité conforme, lint sans erreur (avertissements historiques hors pilote). Contrôle Chromium/axe-core de composants isolés et de la vraie connexion compilée effectué sans serveur ; les parcours réels et la CI restent à exécuter. Six nouveaux parcours découverts, 49 au total, non exécutés par l’agent. Le tableau « Missions en cours » reste tenu par le coordinateur.


## Correction de CI UIX-06a du 16 novembre

PR #185 publiée à df002a8d et sortie du brouillon par le coordinateur. CI 43775905844 : cinq contrôles réussis ; parcours : 47 réussis, un échoué, un non exécuté. Le coordinateur juge le fond prêt et demande la correction.

Les deux traces montrent une reprise réussie : dix comptes reçus et affichés sur 31. Le test attendait à tort le compte connecté sur la première page, alors que l’API trie du plus récent au plus ancien. Correctif limité à personnes.spec.cjs : attendre la vraie réponse et vérifier son contenu affiché. Syntaxe et collecte des 49 parcours conformes ; nouvelle CI attendue après push du chef. Fiche : docs/sessions/2026-11-16-feat-uix-06a-interface.md.
