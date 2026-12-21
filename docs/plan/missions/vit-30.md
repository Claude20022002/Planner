# Mission · VIT-30 · la page du module Planification, sur l'ordre du modèle

| | |
|---|---|
| État | ouverte le 6 déc. 2026 par le coordinateur, après les réponses du chef ; remise à Whissy par l'issue #396 |
| Agent | Whissy et son agent |
| Modèle recommandé | un modèle moyen suffit (textes, gabarit Astro) ; le plus capable si le gabarit commun change |
| Module et chantier | [VIT](../modules/VIT-site-vitrine.md) · chantier ouvert le 5 déc. |
| Fonction | VIT-30, taille M, sans migration, sans sécurité : plan court validé par le coordinateur |
| Dépend de | VIT-29 (#368, #370, #374), prêtes et pas encore fusionnées |
| Branche | `feat/vit-30-page-planification`, depuis `origin/feat/vit-29c-captures-pages` (`c9706ac0`), qui contient les composants et les captures de VIT-29. Elle passera sur `main` après la fusion de #374 |
| Dossier de travail | `..\travaux-planner\vit-30-page-planification` |
| Plan | à écrire : `docs/conception/vitrine/vit-30-page-planification.md`, plan court (modèle `docs/plan/modeles/conception.md`) |
| Skill | `.claude/skills/audit-vitrine` (§ 1, 3 et 5 ; sortie collée dans la PR avant la fusion). Il complète `docs/plan/regles-interface.md`, EP-19 et les décisions du chef, qui priment (ajouté par le coordinateur le 8 déc.) |

## Ce que le chef a décidé (6 déc., outil de questions)

- La vitrine d'usenos.org est le **modèle** de la page du module Planification. On reprend la clarté et l'ordre (le problème, la démonstration, les vidéos, les preuves), avec **nos textes, notre charte et nos règles, sans rien copier** : ni phrase, ni image, ni mise en page reconnaissable.
- On confie maintenant les écarts **P1, P2, P4, P6 et P8** de la [comparaison](../../conception/vitrine/comparaison-vitrine-planification.md). P3 (preuves chiffrées) et P7 (film du module) attendent une mesure publiée. P5 (« corriger sans tout refaire ») attend EDT-09.
- La page **s'appelle « Planification »**, dans le menu et dans le titre (c'est aussi le nom de l'application dans Planner, ADM-01). L'ancienne adresse `…/applications/emploi-du-temps/` est redirigée.

## Ce qu'il faut faire

| N° | Écart | Attendu |
|---|---|---|
| P1 | Le problème n'est pas posé | une section en tête, après l'en-tête : ce que coûte un emploi du temps fait à la main (conflits, tout refaire au moindre changement). **Aucun chiffre non mesuré.** Le seul chiffre disponible est la durée du calcul mesurée (`docs/conception/moteur-planification/mesures.md`), avec sa source |
| P2 | L'ordre se perd (14 sections) | ordre : problème → démonstration → règles tenues → refus expliqués → comment ça calcule → questions → appel ; le guide en six étapes fusionné avec les quatre boucles ; « Selon votre équipement », « Pour qui » et « Un besoin, une application » après les questions. Si le gabarit `PageModule` change, les autres pages de module gardent leur rendu, ou le plan dit ce qui change pour elles |
| P4 | Pas de « comment le calcul fonctionne » | quatre phrases courtes, chacune vraie dans le code d'aujourd'hui : vérifications avant le calcul (MOT-03, MOT-13), règles strictes et souples, groupes emboîtés et plusieurs campus, raison de chaque refus. Le plan cite le fichier qui prouve chaque phrase |
| P6 | Les cas du supérieur ne sont que trois étiquettes | une section à onglets, le supérieur d'abord : CM, TD et TP emboîtés, plusieurs campus, vacataires. Une capture par onglet, prise avec le script de VIT-29b sur des données fictives |
| P8 | Trois questions seulement | cinq au plus (plafond de VIT-25). Proposées : « Toutes les séances seront-elles placées ? », « Peut-on modifier après le calcul ? », « Les données sont-elles protégées ? » (lien vers Sécurité). Pas de question sur le prix (VEN-02) |
| Nom | « Emploi du temps » devient « Planification » | menu, titre, page, textes FR et EN ; ancienne adresse redirigée ; liens internes mis à jour (le test des liens doit passer) |

## Règles

- `docs/plan/regles-interface.md`, la charte du site, EP-16 (un JSON français, un JSON anglais), le garde des superlatifs (VIT-18b, `contenu.test.js`).
- **EP-19** : chaque page sous 204 800 octets, le candidat le plus lourd du `srcset` compté. La page Emploi du temps est déjà à 200 216 octets avec une capture : le plan dit comment les onglets de P6 tiennent le seuil (chargement à l'activation de l'onglet, ou une seule capture visible).
- Mouvement réduit respecté ; axe-core à 390 px et à 1 440 px.
- **Rien ne vient de la copie `G:\usenos`** : ni capture, ni texte, ni fichier. Elle ne sert qu'à lire l'ordre.

## Périmètre d'écriture

- `vitrine/src/pages/[lang]/applications/` (la page renommée) et la redirection de l'ancienne adresse ;
- `vitrine/src/i18n/fr/` et `vitrine/src/i18n/en/` : les JSON de la page, `modules.json`, `langues.js` si le segment change ;
- `vitrine/src/components/applications/PageModule.astro` et les composants de présentation, si le plan le justifie ;
- `vitrine/public/captures/` (nouvelles captures de P6), `vitrine/tests/` ;
- le plan, la fiche de session, la ligne VIT-30 du fichier du module.

Jamais `docs/plan/suivi.md` ni `decisions.md`.

## Critère de « terminé »

La page Planification se lit dans l'ordre du § « Ce qu'il faut faire », en français et en anglais. Chaque phrase de P1 et de P4 a sa preuve dans le plan. Les tests de la vitrine, le test des liens, `npm run test:poids` et `node scripts/verifier-neutre.mjs` passent. Les deux captures de la page entière (1 440 px et 390 px) sont jointes à la PR.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-06 après midi | fiche écrite après les réponses du chef ; issue ouverte pour Whissy | — |
| 2026-12-06 vers 16 h | plan court (`ee6b4cda`) relu : **validé par le coordinateur**, avec les réponses aux 12 questions (#396) | validé |
