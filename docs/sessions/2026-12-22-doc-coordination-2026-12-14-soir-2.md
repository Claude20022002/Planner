# Session du 22 décembre 2026, coordination, 7ᵉ fiche

- **Branche** : `doc/coordination-2026-12-14-soir` (PR #557), dossier `travaux-planner\coordination-2026-12-14-soir`
- **Rôle** : coordinateur (skills `coordination`, `relecture-branche`, `equipe`)
- **Fiche précédente** : [2026-12-22-doc-coordination-2026-12-14-soir.md](2026-12-22-doc-coordination-2026-12-14-soir.md)
- **Fin** : 22 déc., 19 h 49, à la demande du chef (prompt de la session suivante).

## Fait

- **#593, #597 et #596** : fusionnées par le chef à 13 h 43, constat seulement.
- **Branche de coordination** : `main` fusionnée (`9d2b2438`). Le conflit de `EDT-emploi-du-temps.md` est levé : ligne EDT-09 de `main`, ligne EDT-10 de la branche. Décisions et état inscrits (`7fc199f8`), branche poussée.
- **E9 (Codex)** :
  - fiche R-E1 commitée pour lui (`22293d8a`) ;
  - le chef a tranché les questions 3, 4 et 6 à 13 h 47 : lecture mixte, instantané toujours écrit, refus du geste hors studio ;
  - le coordinateur a répondu aux questions 1, 2 et 5 (13 h 47), puis à la question de 13 h 50 à 15 h 11 : le refus passe en E3, `publierSeance` est attribuée au lot E. Ce dernier message a été déposé sans relance (`-SansLancer`) pendant que Codex tournait ;
  - **rapport R-E2 reçu à 15 h 26** : code, tests et fiche dans le dossier `edt-09-e9`, **non commités** (19 fichiers), 57 tests ciblés verts selon Codex.
- **Bilan de l'application mobile** :
  - PR **#598**, branche `etude/mob-bilan`, dossier `travaux-planner\mob-bilan`, fichier `docs/conception/mobile/bilan-mob-2026-12.md` ;
  - verdict : l'application n'est pas finie ;
  - décisions du chef à 15 h 29 (§ 9 du bilan et `decisions.md`).
- **#471 et #383 fermées** sans fusion, branches gardées, avec un mot pour Whissy.
- **suivi.md** :
  - lignes MOB des fonctions remises à jour ; MOB-15 à MOB-20 ajoutées ;
  - lignes de mission EDT-03, MOB-12a et MOB-14 retirées.

## Vérifié

Le mobile, sur `origin/main` `71a07faf`, après `npm ci` :

- **Tests** : 158 suites, 1 229 tests. Un seul test instable : `formulaires-erreurs.test.js` dépasse le délai de 30 s sous charge, et passe seul (12 sur 12).
- **Lint de la CI** (`npx eslint src`) : 0 erreur, 3 avertissements.
- **Construction** : `expo export --platform android` réussit (Hermes, 7,9 Mo). `expo prebuild` réussit aussi : sur SDK 58, `splashscreen_logo` est généré.
- **Notifications** : pas de `projectId` EAS ni de Firebase, donc aucune notification sur une construction autonome.

## Écarts

- **Heure** : 15 h 40 écrite avant la lecture de l'horloge (15 h 37), corrigée avant le push.
- **Premier lancement de Jest** bloqué environ 70 min sans rien dire, en même temps que Codex. À la relance : `--ci --maxWorkers=4 --forceExit`, avec un `timeout`.
- **Fichier du module `MOB-application.md`** encore en retard sur `main`. À corriger après la fusion de #579, qui le modifie.

## Questions en attente

- **Chef** :
  - fusion de #598 (documentation) ;
  - moment de l'essai complet sur son Android : MOB-01 avec #579, MOB-06, MOB-09, MOB-20 et la première mesure de MOB-03 ;
  - questions déjà en attente de la fiche précédente : déploiement d'EDT-03 et de #596, MOT-13c question 12, #587, identifiants EXP de Silo et Caddy, plus tard mysql2.
- **Alexis** : réponse sur #508 (fichiers de navigation de MOB-16), attendue depuis le 19 déc.

## Reste à faire, dans l'ordre

1. **E9** :
   - lire `boites\codex\sortie\2026-12-22-1526-edt-09-e9-r-e2.md` ;
   - vérifier que Codex a tenu la réponse de 15 h 11 (aucun refus en E9) : il ne l'a peut-être pas lue ;
   - relire le dossier `edt-09-e9` (skill `relecture-branche`), rejouer les tests, puis commiter pour Codex ;
   - faire faire la relecture croisée par Cursor, puis la PR.
2. **#557 et #598** : CI, puis fusion (`--admin --match-head-commit` avec le SHA complet).
3. **Essai complet sur le téléphone du chef** : construire l'APK (mémoire `apk-local-windows`) avec #579. Relever `PRAGMA cipher_version`, faire l'essai d'une nuit, les parcours T1 à T5, TalkBack et 200 %. Mesurer l'ouverture à froid avec la méthode de `feat/mob-03-ouverture`. Puis mettre à jour la feuille de `feat/mob-01-essai-telephone`.
4. **Après la fusion de #579** : mettre à jour `MOB-application.md`. Faire aussi une PR courte de l'image de lancement (`fix/mob-03-image-lancement`, image seule, fond d'icône de `main`).
5. **D1 (session « studio »)** : relire quand elle rend. Ensuite `fix/mot-noyau-td-distance` pour Codex, puis le second PC de calcul avec le chef.

## Prompt de reprise

```text
Tu es le coordinateur de Planner (skills coordination, relecture-branche, equipe ; fin-de-session à la clôture). Branche doc/coordination-2026-12-14-soir (PR #557), dossier C:\Users\clusa\Desktop\Github Project\travaux-planner\coordination-2026-12-14-soir.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (état du 22 déc., 15 h 37), docs/sessions/2026-12-22-doc-coordination-2026-12-14-soir-2.md (fiche précédente : « Reste à faire » et questions en attente), la fin de docs/plan/decisions.md, et le bilan du mobile (PR #598, docs/conception/mobile/bilan-mob-2026-12.md sur etude/mob-bilan).

Tâches, dans l'ordre :
1. Tour d'état rapide (PR, boîtes, envoyer.ps1 -Etat).
2. E9 d'EDT-09 (Codex) : lis le rapport R-E2 (boites\codex\sortie\2026-12-22-1526-edt-09-e9-r-e2.md) et vérifie que Codex a tenu tes réponses de 13 h 47 et de 15 h 11 (le refus de la question 30 passe en E3, publierSeance attribuée). Relis le dossier travaux-planner\edt-09-e9 (19 fichiers non commités) avec relecture-branche, contre le plan d'EDT-09 et la fiche d'équipe (§ 9, lot E). Rejoue les tests ciblés et les tests MySQL de publication dans un conteneur jetable, puis commite pour Codex. Fais faire la relecture croisée par Cursor (boîte), puis prépare la PR.
3. Fusions à CI verte : #557, puis #598 (documentation). SHA complet de 40 caractères.
4. Essai complet du mobile sur l'Android du chef, avec lui : APK construit depuis main avec #579 (mémoire apk-local-windows). Relève PRAGMA cipher_version, fais l'essai d'une nuit (risque HEURE_INCOHERENTE), les parcours T1 à T5 étudiant et enseignant, le mode avion (MOB-06, MOB-09, MOB-08), TalkBack et 200 % (MOB-20), puis la première mesure d'ouverture à froid (MOB-03, méthode de feat/mob-03-ouverture). Première version sans notifications (chef, 22 déc.). Captures sans donnée réelle ni frappe de mot de passe. Écris la feuille d'essai et fais-la fusionner ; #579 se fusionne après les preuves.
5. Ensuite : MOB-application.md à jour après #579 ; PR courte de l'image de lancement ; plan de MOB-19 (Google Play, au chef) ; D1 de la session « studio » quand elle rend.

Règles : jamais de push direct sur main (PR, CI verte, relecture, --admin --match-head-commit avec le SHA complet de 40 caractères ; vérifier l'état de la PR avant de relancer une fusion coupée). Aucune décision de produit, de migration, de serveur ou de sécurité sans le chef. Aucun code hors d'un plan validé. Pas de co-auteur. Lire l'heure avant d'en écrire une. Aucune adresse IP dans le dépôt (verifier-sensible, plus une recherche à la main). Fichiers de l'école hors du dépôt. Codex et Cursor passent par leurs boîtes (travaux-planner\boites\envoyer.ps1 ; -Etat avant chaque envoi ; un envoi par appel, en arrière-plan ; -Dossier relatif à travaux-planner ; un message déposé avec -SansLancer pendant un lancement n'est pas lu : relancer ensuite), jamais de sous-agent Claude à leur place ; Codex n'a ni réseau ni git : le coordinateur commite pour lui. La session « studio » reçoit tes messages par le chef. gh est hors du PATH (C:\Users\clusa\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.exe). Jest du mobile : --ci --maxWorkers=4 --forceExit avec un timeout. Serveur : ssh -o BatchMode=yes vers le serveur habituel, depuis PowerShell entre guillemets simples ; jamais l'environnement d'un conteneur, ni un .env, ni la phrase de sauvegarde. DeepSeek sur données fictives seules. Écrire au chef en français.
```
