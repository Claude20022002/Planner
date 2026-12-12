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
- Tests du mobile verts (référence du 12 déc., lot 2 en cours compris : 94 suites, 651 tests), lint sans erreur, `node scripts/verifier-neutre.mjs` propre.
- Fiche de session à jour, avec son prompt de reprise.

## Étapes, dans l'ordre

1. **Reprendre le lot 2 laissé par Cursor.** Le dossier contient 28 fichiers modifiés et deux fichiers neufs (`mobile/src/ui/ErreurAction.jsx`, `mobile/src/ui/ErreurAnnoncee.jsx`), **non commités**. Ne rien annuler ni nettoyer : lire ce travail contre le lot 2, le compléter (G11-7 compris : `sceneDe()` dans `mobile/src/theme.js`), le tester, le commiter. Ce qui relève d'un autre lot va dans le commit de ce lot. Ne jamais commiter `.agents/`, `backend/.expo/` ni `skills-lock.json`.
2. **Fusionner `origin/main`** (fusion simple, sans rebase). Conflit attendu : `backend/services/cours/supports.js`, entre la tranche « lecture » de C et BIB-07a (#498). Résolution fixée par le coordinateur : garder tout le code de `main` ; dans `ouvrirSupport`, le chemin natif (`stockageNatif()`) passe par `lienNatif`, et le chemin historique par `lienFichierSupport` de C (la Bibliothèque de Planner d'abord, StudyLib sinon), dont la taille connue est gardée. Relancer les tests du serveur qui touchent `espaceCours*` et `fichierSupport`. **S'arrêter là et prévenir le coordinateur** : il relit cette fusion, qui touche l'accès aux fichiers.
3. **Lots 3 à 9**, dans l'ordre. Message au coordinateur tous les trois lots.
4. **Au signal du coordinateur** : fusionner `origin/main` avec D-1, D-2 et les textes de VSC-03a (conflit attendu dans les imports de `mobile/src/api/donnees.js` : garder ceux de C et ajouter `lireFichierLocal`), puis `feat/mob-ab-c-absences` (lot 10, Codex).
5. **Lot 12** en dernier (échelle de texte et d'espaces), car il touche tous les écrans.

## Périmètre d'écriture

- `mobile/**`, sauf les exceptions ci-dessous ; `backend/services/cours/supports.js`, pour la seule fusion de l'étape 2
- `docs/plan/modules/MOB-application.md` et sa fiche de session

Ne pas toucher :

- `mobile/src/app/etudes/absences.jsx`, `mobile/src/app/etudes/deposer.jsx`, `mobile/src/etudes/LigneAbsence.jsx`, `mobile/src/etudes/Diagrammes.jsx`, `mobile/src/etudes/diagrammesAbsences.js` avant l'étape 4 : Codex y fait le [lot 10](mob-15-lot-10-absences.md) ;
- `mobile/src/justificatifs/**` et la fonction `envoyerPhotoStage` : correctifs de VSC-03a, qui arrivent par `main` ;
- `shared/charte/**` (lecture seule), `docs/plan/suivi.md`, `docs/plan/decisions.md`.

## Ce qui est déjà décidé

- La version C est l'application mobile de Planner (chef, 12 déc.).
- Le **lot 11 (arabe) ne se fait pas par un agent** : il attend une personne qui parle arabe (réponse 7 du chef).
- Lot 1 relu par le coordinateur le 12 déc. (`19e518c2`, `3e1b03fe`, `b65ee9f0`) : conforme, « introuvable » seulement sur un 404.
- Liens de l'école relus : le bloc reste sur la première page ; un échec autre que 503 laisse les documents.
- Lot 7 : le test des textes étendu lit aussi `justificatifs/textes.js`. S'il échoue sur ce fichier avant l'étape 4, le noter, ne pas corriger le fichier.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-12, 9 h 47 | fiche écrite ; prompt donné au chef | ouverte |
