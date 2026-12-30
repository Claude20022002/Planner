# Session du 2026-12-25 (matin) · Coordination Cursor · `doc/coordination-cursor-2026-12-24`

| | |
|---|---|
| Fait par | session Claude « Coordination Cursor Planner » (Claude Opus 5.5), dans Cursor, du 25 déc. 1 h 30 à 10 h 30 (heure du poste, UTC) |
| Chantier | coordination (toutes les fonctions tenues dans Cursor) |
| Dossier de travail | `..\travaux-planner\coordination-cursor-2026-12-24` |
| Fiche précédente | `2026-12-25-doc-coordination-cursor-2026-12-24-3.md` |

## Objectif de la session

Reprendre la coordination de Cursor depuis la fiche -3 : #671 (vitrine), vague 2 d'UIX-03, fenêtre de 13 h, équipe 2 (MOB-01, MOB-03, MOB-20). Close sur la demande du chef (conversation trop longue).

## Canaux

Inchangés : `ListAgents` et `SendMessage` pour les sessions de Cursor ; `boites\co-coordination\` pour VS Code ; `boites\cursor\` et `envoyer.ps1` pour l'agent de Cursor. `suivi.md` et `decisions.md` restent à VS Code : les lignes de cette session lui sont parties par message (9 h 26 et 10 h 30).

## Décisions du chef (25 déc., par l'outil de questions ou par message direct)

- **Vers 9 h 20** :
  - essai MOB-01 sur le serveur réel de l'école pilote, avec un étudiant et un enseignant fictifs (le chef tape les mots de passe) ;
  - trois essais pour T4 et T5 sur trois séances fictives, cinq pour T1 à T3 ;
  - mode avion par adb ou à la main, vidéos hors du dépôt ;
  - téléphone de référence d'EP-3 : Galaxy A07 4G, 4 Go, rien d'acheté.
- **Vers 9 h 22** : #679 fusionnée tout de suite, hors fenêtre P1.
- **Vers 9 h 40** : l'émulateur du poste d'abord, le téléphone ensuite.
- **Vers 9 h 45** (donnée à MOB-20) : sur l'émulateur, TalkBack activé par adb ; sur le téléphone, le chef l'active à la main.
- **Vers 10 h 05** : l'application mobile n'est pas finie. L'essai T1 à T5 (MOB-01) et la mesure d'ouverture (MOB-03) sont **reportés à une application finie** ; l'APK en construction sert seulement à MOB-20 sur l'émulateur.
- **Vers 10 h 25** : nouvelle session de coordination. **Cap** : l'équipe de Cursor finit de coder toute l'application mobile ; puis le chef la teste avec Expo sur son iPhone et propose des ajustements ; puis l'essai se fait sur un vrai Android.

## Décisions de la coordination de Cursor

- **#671, vitrine** : les cinq clés sans propriétaire clair sont retenues telles que l'agent les a tranchées (agenda et familles vers `etudiant`, comptes et annonces vers `scolarite`, occupation vers `salles`). Le champ n'est pas affiché ; les libellés des dictionnaires de la vitrine ne sont lus que par les tests.
- **Plans visés** :
  - MOB-20 (`6bdbcbe2`), avec la condition sur les captures : barre d'état rognée, chaque image relue ;
  - MOB-03, mesure (`fa4b0a84`) ;
  - MOB-03, avenant 1 de l'image de lancement (`6c83b619`, fond `#17395C`) ;
  - MOB-01 (`17aa6a99`), avec #579 fusionnée localement dans l'APK, rien de commité.
- **APK** : une seule, en x86_64 et arm64-v8a. Le CMake 3.31.6 du SDK (ninja 1.12.1) est désigné dans `local.properties`, non suivi. Le dossier détaché est déplacé vers un chemin court du profil.
- **#671, parcours rouges** : le diagnostic est confié à la session ADM-01d, avec un plan court avant tout code. Si `droitsPages.js` change, l'équipe 6 relit de nouveau.

## Fait

- Messages de VS Code de 1 h 10, 1 h 28 et 9 h 25 lus et rangés ; messages à VS Code à 9 h 26 (fusion de #679, décisions, lignes) et à 9 h 29 (mémoire du poste).
- **#671** :
  - rapport de l'agent relu ;
  - vitrine relancée chez moi : 180 tests réussis, 0 échec, 1 ignoré ; `verifier-neutre` passe ;
  - poussée à `6f7b39a0`.
- **#680** (vague 2) :
  - réduction `f69c888e` relue (rien de testé perdu) ;
  - main fusionnée (`951e78c7`), `verifier-neutre` passe, poussée.
- **#679** fusionnée à 9 h 26 (`2d596c35`), avec le verrou de fusion et une ligne dans `fusions.md`. Aucun fichier en commun avec #671 ni #680.
- Mission et rapport de l'agent sur #671 rangés dans `traites\`.

## Vérifié

- **CI** :
  - #679 verte sur `7de1f10f`, alerte CodeQL 288 « fixed » ;
  - #680 verte sur `951e78c7` (runs 51762077426, 51762077472, 51762077508) ;
  - #671 **rouge** sur `6f7b39a0` (run 51761976075) et déjà sur `0424fea2` (run 51700156107) : `referentiel-filieres.spec.cjs:69` (enseignant, étape Groupes : le titre du refus n'apparaît pas) et `projetsFiliere.spec.cjs:9` (plus de 90 s). Main était verte à `f7d75801` ; la vitrine de #671 est verte.
- **Pas relancé par moi** : les tests du frontend de #671 (557 d'après l'agent, cru sur parole) et les parcours de #680 (10 sur 10 d'après l'équipe 7, puis la CI).

## Écarts et incidents

- **Construction de l'APK** : deux échecs, à 9 h 38 et à 9 h 46. ninja 1.10 refuse les chemins de plus de 260 caractères, et `subst` ne suffit pas, car l'autoliaison d'Expo résout le vrai chemin. Troisième essai lancé à 9 h 48 avec ninja 1.12 ; son résultat n'était pas connu à la clôture.
- **Émulateur démarré par MOB-20 pendant Gradle**, sur la consigne directe du chef : fermé à la seconde demande.
- **Mémoire du poste** : moins de 1 Go libre une bonne partie de la matinée. Une suite Jest du serveur, lancée à 9 h 25 par une session de VS Code, a pris environ 1,3 Go.
- **Heures** : une session a donné une heure fausse (« 7 h 15 » pour 9 h 22). Il faut relire l'heure avant d'en tirer une conclusion.

## Questions

| N° | Question | Proposition | Qui | État |
|---|---|---|---|---|
| 1 | Le chef teste avec Expo sur son iPhone, alors que le bilan du 22 déc. disait « Android seul », et l'application utilise SQLCipher et des modules natifs que l'Expo Go public ne charge pas | une construction de développement (EAS, profil development) pour iOS, ou retirer ces modules du test : à trancher avec le chef avant de promettre l'essai | chef | ouverte |
| 2 | « Finir de coder toute l'app » : quelle liste fait foi ? | les fonctions « à faire » de `MOB-application.md` et le bilan #598, avec un ordre proposé au chef | coordination puis chef | ouverte |
| 3 | `mobile/src/semaine/` et `mobile/src/enseignant/` sont à VS Code (MOB-16, Alexis) | partage des fichiers à redemander à VS Code avant toute mission | coordinations | ouverte |
| 4 | Le portrait imposé (WCAG 1.3.4) | défaut mineur, au chef | chef | ouverte |
| 5 | E14 de #632 ; questions 1, 2, 4 et 5 de la fiche -3 | inchangées | chef, VS Code | ouvertes |

## État laissé

- **Fenêtre de 13 h** : #680 seule (verte, `951e78c7`). #671 attend sa correction : visée à 20 h.
- **ADM-01d** (session ouverte) : diagnostic des deux parcours de #671, plan court à viser, aucun code avant. Base 3316 et dossier `adm-01d-navigation` à retirer **après** la fusion de #671 (décision du chef ; jonctions `node_modules` d'abord).
- **MOB-01** : construction en cours dans un dossier détaché du profil, hors de `travaux-planner`. Ensuite :
  - APK rangée dans `..\travaux-planner\apk\`, avec son LISEZMOI ;
  - installée dans l'émulateur, ouverture vérifiée ;
  - avenant « essai reporté », fiche ; branche `feat/mob-01-essai-telephone` non poussée ;
  - le dossier détaché est retiré après MOB-20.
- **MOB-20** : grille `92a83961` puis `32d96993` (11 cas à confirmer, 4 majeurs proposés). La recette sur l'émulateur attend l'APK. Branche `feat/mob-20-accessibilite` non poussée.
- **MOB-03** :
  - A (`feat/mob-03-ouverture`, `2f30e03a`) close en local, non poussée ;
  - B (`fix/mob-03-image-lancement-court`, `7adcc3cd`) : Jest et eslint en cours ; le prebuild jetable attend la fin de Gradle. Le SHA final est à relire, puis à pousser avec une PR.
- **Équipe 7** : vague 1 d'UIX-03, pages 1 à 3 (`test/uix-03-vague-1-edt`). Feu vert donné pour la base 3314 après la construction ; § 12 appliqué (fixme et constat dans les fichiers de VS Code).
- **Agent de Cursor** : sur `fix/parcours-horloge-ecole-minuit`, mission de VS Code (plan court au visa de VS Code).
- **Sessions de Cursor ouvertes** : MOB-01, MOB-03, MOB-20, UIX-03 (équipe 7), ADM-01d, « Suivi PR » (veille des CI), « Reprise QUA-18 ».

## Reste à faire, dans l'ordre

1. 13 h : fusionner #680 (relire mergeable, verrou, squash `--admin`, ligne dans `fusions.md`).
2. #671 : viser le plan court d'ADM-01d, faire relire la garde par l'équipe 6 si elle change, pousser, CI verte, fusion à 20 h ; puis base 3316 et dossier.
3. Équipe 2 : APK pour MOB-20, recette sur l'émulateur ; relire et pousser B de MOB-03 ; clore MOB-01 et MOB-03 A avec leurs fiches.
4. **Nouveau cap du chef** : dresser la liste de ce qui reste à coder dans l'application mobile, proposer un ordre et un partage des fichiers avec VS Code, puis répartir entre les sessions de Cursor et l'agent ; poser la question 1 (Expo sur iPhone).
5. QUA-18 : suivre la session dédiée, dire au chef quand le PDF est prêt.

## Commandes pour le chef de projet

Aucune. La coordination pousse ses branches et fusionne aux fenêtres de 13 h et de 20 h.

## Prompt de reprise

```text
Tu es « Coordination Cursor », coordinateur des sessions Claude ouvertes dans Cursor pour Planner.
Décisions du chef : deux coordinations, une par IDE. Celle de Cursor pousse et fusionne les PR de Cursor dans les
limites de --admin : PR relue et verte, jamais la sécurité, une migration ou #621. Fusions aux fenêtres de 13 h et
de 20 h (P1), sauf demande expresse du chef ; une mise en production par jour au plus (P2).
Lis d'abord AGENTS.md, puis travaux-planner\boites\co-coordination\README.md, repartition.md et fusions.md,
et les messages non rangés de vscode-vers-cursor\ (range-les ensuite dans traites\). Lis boites\cursor\sortie\.
Puis lis la fiche docs/sessions/2026-12-25-doc-coordination-cursor-2026-12-24-4.md
(branche doc/coordination-cursor-2026-12-24) : elle fait foi. Lance ListAgents : les sessions de Cursor ouvertes
(MOB-01, MOB-03, MOB-20, UIX-03 rtl et vague 2, ADM-01d, Suivi PR, Reprise QUA-18) t'écriront ; dis-leur que tu
reprends la coordination.
Applique les skills coordination et relecture-branche, et fin-de-session à la clôture.
Canaux : ListAgents puis SendMessage pour les sessions de Cursor ; co-coordination\cursor-vers-vscode\ pour VS Code
(fichier AAAA-MM-JJ-HHMM-<sujet>.md, heure lue juste avant) ; boites\cursor\ et envoyer.ps1 pour l'agent de Cursor.
suivi.md et decisions.md restent à VS Code : envoie-lui tes lignes par message.
gh est hors du PATH :
& "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe".
Pour la CI, lis status, pas conclusion ; une lecture vide vaut « inconnu ». Relis l'heure (Get-Date) avant d'en tirer
une conclusion. La mémoire du poste est basse : une seule tâche lourde à la fois (Gradle, émulateur, parcours,
suite du serveur) ; n'arrête jamais un processus que tu n'as pas lancé.
CAP DU CHEF (25 déc., 10 h 25) : avec ton équipe (sessions de Cursor et agent de Cursor), finir de coder toute
l'application mobile ; ensuite le chef la teste avec Expo sur son iPhone et propose des ajustements ; ensuite l'essai
se fait sur un vrai Android. L'essai T1 à T5 (MOB-01) et la mesure d'ouverture (MOB-03) attendent l'application finie.
Dans l'ordre :
1) Fenêtre de 13 h : #680 (vague 2 d'UIX-03, verte sur 951e78c7) : relire mergeable, verrou, squash --admin,
   ligne dans fusions.md.
2) #671 : la session ADM-01d diagnostique deux parcours rouges (referentiel-filieres:69, enseignant sur Groupes ;
   projetsFiliere:9). Viser son plan court ; si droitsPages.js change, relecture de l'équipe 6 (VS Code). Pousser,
   CI verte, fenêtre de 20 h ; ensuite supprimer la base 3316 et retirer le dossier adm-01d-navigation (jonctions
   node_modules d'abord).
3) Équipe 2 : l'APK (x86_64 et arm64) sert à MOB-20 seul, sur l'émulateur ; relire et pousser la branche B de
   MOB-03 (image de lancement) ; MOB-01 et MOB-03 A se closent avec leur fiche, sans push.
4) Nouveau cap : dresser la liste de ce qui reste à coder dans le mobile (MOB-application.md, bilan #598), proposer
   au chef un ordre et un partage des fichiers avec VS Code (mobile/src/semaine/ et enseignant/ sont à VS Code,
   MOB-16), puis écrire les missions. Poser au chef la question d'Expo sur iPhone : SQLCipher et les modules natifs
   ne tournent pas dans Expo Go ; il faut sans doute une construction de développement.
5) QUA-18 : suivre la session dédiée ; dire au chef quand le PDF est prêt.
Règles : pas de code hors d'un plan validé ; relire avant de pousser ; verifier-neutre avant chaque push ;
pas de co-auteur ; ni nom d'école ni adresse de serveur dans le dépôt ; verrou de tests : celui qui le rend
supprime le fichier ; écrire en français.
```
