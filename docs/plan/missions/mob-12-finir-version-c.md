# Mission · MOB-12 · finir la version C, l'application mobile de l'étudiant

| | |
|---|---|
| État | **ouverte** le 2026-12-12, 9 h 47 |
| Agent | **session Claude neuve**, ouverte par le chef ; elle reprend le travail de l'agent de Cursor (limite d'usage atteinte le 12 déc. à 1 h 26, retour dans deux jours) |
| Modèle recommandé | le plus capable (Fable 5.2, sinon Opus 5.5) : beaucoup d'écrans, et une fusion qui touche l'ouverture des supports de cours |
| Attribuée le | 2026-12-12, par le coordinateur ; accord du chef : oui, le 2026-12-12 |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D |
| Fonction | finir les lots 2 à 9 et 12 de l'audit MOB-15 sur la version C · taille L |
| Branche | `feat/mob-ab-c` (#457, brouillon), tête `b65ee9f0` |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Plan | [audit MOB-15](../../conception/application/mob-15-audit-ecrans.md), visé : § 10 (constats), § 11 (textes), § 13 (lots), § 15 (réponses du chef) |

## Critère de « terminé »

- Lots 2 à 9 et 12 de l'audit faits, un commit par lot (ou par groupe de constats), chacun avec le test demandé au § 13.
- Le lot 10 (Codex) et les correctifs de VSC-03a sont intégrés.
- Tests du mobile verts (référence du 12 déc. : 94 suites, 651 tests avec le lot 2 en cours ; 97 suites, 672 tests dans l'essai de fusion, lot 10 compris, lot 2 non compris), lint sans erreur, `node scripts/verifier-neutre.mjs` propre.
- Fiche de session à jour, avec son prompt de reprise.

## Étapes, dans l'ordre

1. **Reprendre le lot 2 laissé par Cursor.** Le dossier contient 28 fichiers modifiés et deux fichiers neufs (`mobile/src/ui/ErreurAction.jsx`, `mobile/src/ui/ErreurAnnoncee.jsx`), **non commités**. Ne rien annuler ni nettoyer : lire ce travail contre le lot 2, le compléter (G11-7 compris : `sceneDe()` dans `mobile/src/theme.js`), le tester, le commiter. Ce qui relève d'un autre lot va dans le commit de ce lot. Ne jamais commiter `.agents/`, `backend/.expo/` ni `skills-lock.json`.
2. **Fusionner `origin/main`**, qui porte maintenant #499 et #501 (fusion simple, sans rebase). Deux conflits, essayés par le coordinateur le 12 déc. :
   - `backend/services/cours/supports.js` : garder tout le code de `main`, importer `lienFichierSupport` et retirer l'import de `lienDocument` ; dans `ouvrirSupport`, garder `lienNatif` pour le chemin natif et écrire, pour le chemin historique, `({ url, taille } = await lienFichierSupport(support, user))`. La taille connue évite la mesure réseau ;
   - `mobile/src/api/donnees.js` : garder les imports de C et ajouter celui de `lireFichierLocal` ; `biblio` n'y sert plus.

   Git peut proposer cette résolution tout seul (`rerere`, enregistrée pendant l'essai) : la relire avant de la valider.
3. **Fusionner `feat/mob-ab-c-absences`** (lot 10 de Codex, `96b4dc97`, **relu, prêt**). Aucun conflit. Puis, dans un commit à part :
   - **obligatoire** : `mobile/src/app/etudes/deposer.jsx` passe `octets: fichier.octets` à `deposer`. Sans lui, **tout dépôt échoue** avec `LECTURE` depuis #499. Le test `deposer-version-c.test.js` attend alors `uri`, `type` et `octets`, et un essai dépose un PDF fictif ;
   - `mobile/src/cours/textes.js` : six clés écrites deux fois (`horsLigne`, `retire`, `ouvrirBibliotheque`, en français et en anglais). Garder la seconde version, celle qui s'affiche aujourd'hui ; ESLint les signale en erreur ;
   - `backend/services/cours/fichierSupport.js` (**décision du chef, 12 déc.**) : un document de portée « école » ne s'ouvre que s'il est `publie`, même depuis son propre cours ; un document de portée « classe », seulement depuis son cours et s'il n'est pas `refuse`. Un test de plus : document de l'école en attente, du même cours, 404 sans appel à StudyLib. Corriger le § 3 du plan `mob-ab-c-supports-planner.md`.

   **S'arrêter là et prévenir le coordinateur** : il relit cette fusion, qui touche l'accès aux fichiers, puis donne à Codex le signal de G6-9.
4. **Lots 3 à 9**, dans l'ordre. Message au coordinateur tous les trois lots. Trois erreurs d'ESLint restent à corriger avec le lot qui touche leur fichier (`setState` appelé dans un effet : `annonce/[id].jsx`, `documents/demander.jsx`, `evenement/[id].jsx`).
5. **Lot 12** en dernier (échelle de texte et d'espaces), car il touche tous les écrans.

## Périmètre d'écriture

- `mobile/**`, sauf les exceptions ci-dessous ; `backend/services/cours/supports.js`, pour la seule fusion de l'étape 2 ; `backend/services/cours/fichierSupport.js`, son test et son plan, pour l'étape 3
- `docs/plan/modules/MOB-application.md` et sa fiche de session

Ne pas toucher :

- `mobile/src/app/etudes/absences.jsx`, `mobile/src/app/etudes/deposer.jsx`, `mobile/src/etudes/LigneAbsence.jsx`, `mobile/src/etudes/Diagrammes.jsx`, `mobile/src/etudes/diagrammesAbsences.js` avant l'étape 3 ; après elle, Codex y revient pour G6-9 ([lot 10](mob-15-lot-10-absences.md)) ;
- `mobile/src/justificatifs/**` et la fonction `envoyerPhotoStage` : correctifs de VSC-03a, qui arrivent par `main` ;
- `shared/charte/**` (lecture seule), `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## Ce qui est déjà décidé

- La version C est l'application mobile de Planner (chef, 12 déc.).
- Le **lot 11 (arabe) ne se fait pas par un agent** : il attend une personne qui parle arabe (réponse 7 du chef).
- Lot 1 relu par le coordinateur le 12 déc. (`19e518c2`, `3e1b03fe`, `b65ee9f0`) : conforme, « introuvable » seulement sur un 404.
- Liens de l'école relus : le bloc reste sur la première page ; un échec autre que 503 laisse les documents.
- Lot 7 : le test des textes étendu lit aussi `justificatifs/textes.js`. S'il échoue sur ce fichier, le noter, ne pas corriger le fichier.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12, 9 h 47 | fiche écrite ; prompt donné au chef | ouverte |
| 2026-12-12, 12 h 06 | aucune session ouverte : le lot 2 est toujours non commité (28 fichiers, derniers changements à 1 h 27) ; lu, va dans le sens du lot. #499 et #501 sur `main` : le signal est donné, les étapes 2 à 4 sont réécrites d'après l'essai de fusion (serveur : 152 tests verts, 2 sautés ; mobile : 672/672) | à reprendre |
| 2026-12-12, 13 h 25 | étapes 1 à 3 relues (`2ac7990a`) : `fichierSupport` 10/10, intégration 70/70, mobile ciblé 31/31, rejoués par le coordinateur. À faire avant le lot 3 : trois erreurs ESLint (la CI mobile s'arrête au lint) ; `VueMois.jsx`, points et anneau d'examen cachés par l'icône des jours sans cours. Puis lots 3 à 9 | **acceptées**, deux corrections |
| 2026-12-12, soir | lots 3 à 9 relus et acceptés, retouches comprises (`d4541d04`) ; codes de refus branchés (`83bbbc1a`), bouton du téléphone corrigé (`05734110`) ; poussé (`dd7cf94b`), CI verte. Aucun essai sur téléphone | **lot 12 après l'essai du chef** |
| 2026-12-13, 13 h 15 | le chef a essayé C sur son téléphone ; ses demandes forment l'**avenant 5**, validé (`b0ead9d6`, local) ; le lot 12 passe après les lots 13a à 13e | **suite : [avenant 5](mob-12-avenant-5.md)** |
