# Mission · MOB-13 · finir l'application mobile (feuille de route, lots 0 à 7)

| | |
|---|---|
| État | **ouverte** le 2026-12-09 : lots répartis par le coordinateur, avec l'accord du chef pour 1b et 6 |
| Agent | plusieurs : voir « Qui tient quoi » |
| Modèle recommandé | par lot (ci-dessous) |
| Attribuée le | 2026-12-09, par le coordinateur ; accord du chef : oui, le 9 déc. au soir (plan, questions 1 à 20, avenant 1, agents des lots 1b et 6) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D du pilote, priorité du chef (« finir entièrement l'application mobile », 9 déc.) |
| Fonction | MOB-13 : amener l'application au point où les étudiants et les enseignants de l'école pilote s'en servent chaque jour, avec les données de l'école · taille XL (feuille de route ; chaque lot a sa taille) |
| Branche | plan : `doc/mob-finir-application` (#469) ; une branche par lot |
| Plan de conception | [mob-finir-application.md](../../conception/application/mob-finir-application.md) · **validé par le chef le 9 déc.**, avenant 1 (§ 12) |

## Identifiants (coordinateur, accord du chef du 9 déc.)

| Identifiant | Ce que c'est |
|---|---|
| **MOB-12** | la version C et le test A/B/C (`feat/mob-ab-c`, #457) |
| **MOB-13** | cette feuille de route |
| **VSC-03a** | lot 1b : justificatifs d'absence, pour le supérieur, sans la part des parents (VSC-03 avancée) |
| **ADM-03b** | lot 6 : données de l'école suivies depuis Odoo en continu pendant le pilote |

## Qui tient quoi

| Lot | Contenu | Qui | Modèle | Branche ou PR | Plan | État au 9 déc. |
|---|---|---|---|---|---|---|
| 0 | correction du plan MOB-02 (§ 4.6 : trois points, deux mineurs) | **Alexis** | le plus fort de son éditeur | #450 | #450 corrigé, visa du chef (L) | relecture déposée dans sa boîte ; le chef la transmet |
| 0 | protocole commun étendu à T4 et T5 (`docs/recette/comparaison-abc.md`) | session de la version C | — | `feat/mob-ab-c` | plan C | à faire |
| 1 | socle étudiant : préchargement de MOB-06 extrait de C vers `main`, mesure de MOB-03 | session de la version C | Opus 5.5 | à créer depuis `main` | plan C (validé) | après le lot 0 |
| 1 | fusion de MOB-09 | **Whissy** | — | #384 | visé | prête ; essai en mode avion avant la fusion |
| 1b | **VSC-03a** justificatifs d'absence | **session Claude neuve** (chef, 9 déc.) | Fable 5.2, sinon Opus 5.5 | `doc/vsc-03a-justificatifs` | à écrire, **au chef** | [fiche](vsc-03a-justificatifs.md) |
| 2 | socle enseignant : MOB-02 PR A (route, rôle), PR B (logique, appel) | **Alexis** | le plus fort | `feat/mob-02-code`, `feat/mob-02-appel` (sans PR) | #450 corrigé | code gardé, rebase sur `main` après le visa (question 17) |
| 3 | appel sans réseau sur le téléphone (MOB-08 natif) | **Alexis** | le plus fort | `feat/mob-08-socle`, `feat/mob-08-ecrans` | avenant de MOB-08 (dépendance `expo-sqlite`, question 9) | après le lot 2 |
| 4 | versions A (Whissy), B (Alexis), C (chef) ; tours A/B/C puis A/B | Whissy, Alexis, session de la version C | — | une branche par version | un plan court par version | après les lots 1 et 2 |
| 5 | étude des rôles, réduite (§ 4.4) | session de la version C | Sonnet 5.5 suffit | à créer | ce plan | en parallèle |
| 6 | **ADM-03b** synchronisation continue depuis Odoo | **session Claude neuve** (chef, 9 déc.) | Fable 5.2, sinon Opus 5.5 | `doc/adm-03b-synchro-odoo` | à écrire, **au chef** | [fiche](adm-03b-synchro-odoo.md) |
| 7 | pilote : distribution, usage, bugs | équipe ; le chef distribue | — | — | fiche de pilote dans `docs/recette/` | après les lots 4 et 6 |

## Fichiers : qui écrit quoi

Deux lots ouverts n'écrivent jamais le même fichier de code.

- **Lots 2 et 3 (Alexis)** : `backend/services/planning/edtEnseignant.js` (renommée selon la question 8), `backend/routes/emploiDuTempsRoutes.js`, `mobile/src/auth/regles.js`, `mobile/src/appel/**`.
- **Lot 1 (session de la version C)** : `mobile/src/cache.js` et le module de préchargement ; il ne touche pas `regles.js` ni `appel/`.
- **`mobile/src/api/donnees.js`** est partagé par les lots 1 et 2 : **le lot 2 passe d'abord** ; le lot 1 se remet sur sa tête (coordinateur, 9 déc.).
- **VSC-03a** : ses propres fichiers serveur et écrans, nommés dans son plan ; il ne touche ni `appel/` ni `presenceRoutes.js` sans le dire dans son plan.
- **ADM-03b** : ses propres fichiers serveur, nommés dans son plan ; il ne touche pas `monEmploiDuTemps.js` sans le dire.

## Ce qui est déjà décidé

Le § 3 du plan (questions 1 à 20, réponses du chef du 9 déc.) et l'avenant 1 (§ 12), recopiés dans `decisions.md` le 9 déc.

## Questions en attente

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Dates des tours A/B/C et A/B (question 5) | à fixer par le chef | chef |
| 2 | Date limite de reprise d'Alexis (question 17) | à fixer par le chef | chef |
| 3 | A1 à A6 (§ 12) | portées par la session d'ADM-03b, puis par le chef à l'école | chef, école |

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-09 | plan validé par le chef ; identifiants donnés ; lots 1b et 6 attribués (chef) ; relecture de #450 déposée pour Alexis | ouverte |
