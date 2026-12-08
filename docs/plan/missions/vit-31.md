# Mission · VIT-31 · la première section de l'accueil, sur le modèle de usenos.org

| | |
|---|---|
| État | **close** le 8 déc. 2026 : fusionnée par #454 (`36e6676d`), phrases validées par le chef |
| Agent | agent de Cursor (choix du chef, 8 déc.) |
| Modèle recommandé | un modèle moyen suffit (gabarit Astro, textes) ; le plus fort si `OuverturePage` change pour d'autres pages |
| Module et chantier | [VIT](../modules/VIT-site-vitrine.md), fermé le 7 déc. ; **ouverture par le chef le 8 déc.** pour cette seule fonction |
| Fonction | VIT-31, taille S ou M, sans migration, sans sécurité : plan court validé par le coordinateur |
| Branche | `feat/vit-31-ouverture-accueil`, depuis `origin/main` (`df0c69d9`) |
| Dossier de travail | `..\travaux-planner\vit-31-ouverture-accueil` |
| Plan | à écrire : `docs/conception/vitrine/vit-31-ouverture-accueil.md`, plan court (modèle `docs/plan/modeles/conception.md`) |
| Skill | `.claude/skills/audit-vitrine` (§ 1 et 5), sur la branche `chore/skills-conception-mobile` tant qu'elle n'est pas fusionnée : son texte est repris ci-dessous |

## Ce que le chef a décidé (8 déc., outil de questions)

- La première section de l'accueil (`vitrine/src/components/accueil/Ouverture.astro`) s'inspire de la première section de usenos.org, comme la page Planification (VIT-30, décision du 6 déc.). **On reprend la clarté et l'ordre, jamais le contenu** : ni phrase, ni image, ni mise en page reconnaissable ; rien ne vient d'une copie du site.
- **Mise en page** : le texte en haut (titre court, une phrase, deux boutons), puis **une grande capture de Planner dessous**, sur données fictives.
- **La ligne « Vous êtes : Direction · Scolarité · Enseignant · Étudiant »** quitte la première section et va plus bas (section suivante ou « Pour qui »).
- **Le second bouton** mène à la démonstration (la vidéo de l'accueil, ou les boucles de la page Planification), en lien avec flèche. Pas de prix (VEN-02).

## Ce que montre le modèle (relevé du 8 déc., HTML de la page d'accueil)

Dans l'ordre : un titre principal en trois lignes courtes ; une phrase qui dit ce que fait le produit et pour qui ; deux appels à l'action (réserver une démonstration, bouton principal ; un lien secondaire avec flèche) ; une capture d'écran du produit, grande, sous le texte ; puis une ligne chiffrée avec sa source, qui fait transition vers la section suivante. Aucun logo de client dans cette section. Les tailles, couleurs et animations du modèle n'ont pas été relevées : **ne pas chercher à les reproduire**, appliquer notre charte.

## Ce qu'il faut faire

| N° | Attendu |
|---|---|
| 1 | **Titre** plus court (trois lignes au plus à 1 440 px), **une seule phrase** d'accroche : textes proposés dans le plan, FR et EN (et AR si la page arabe est publiée), au chef pour validation des phrases. Le garde des superlatifs (`tests/contenu.test.js`) passe |
| 2 | **Deux boutons** : « Demander une démonstration » (plein, vers le contact, comme aujourd'hui) ; « Voir la démonstration » (lien avec flèche, vers la vidéo de l'accueil ou la page Planification : le plan choisit et dit pourquoi) |
| 3 | **Grande capture sous le texte**, prise avec le script de captures de VIT-29b sur l'école fictive ; chargée tout de suite (premier écran), `srcset` complet, `alt` utile ; le cadre d'ordinateur actuel peut rester si le plan le justifie |
| 4 | **La ligne des rôles** descend dans une section plus bas ; ses liens restent |
| 5 | **Chiffre de transition** : seulement un chiffre mesuré, avec sa source (la durée de calcul de `docs/conception/moteur-planification/mesures.md`), ou rien. Aucun chiffre non mesuré (règle de VIT-30) |
| 6 | Si `OuverturePage.astro` change, les autres pages qui l'utilisent gardent leur rendu, ou le plan dit ce qui change pour elles |

## Règles

- `docs/plan/regles-interface.md` (grille du § 9 dans la PR), la charte du site, EP-16 (un JSON par langue).
- **EP-19** : chaque page sous 204 800 octets, le candidat le plus lourd du `srcset` compté (`npm run test:poids`). L'accueil est la page la plus lourde (194 626 octets au 7 déc.) : le plan dit comment la grande capture tient le seuil.
- Mouvement : durées et courbe de la charte ; tout s'arrête sous `prefers-reduced-motion` ; axe-core à 390 et 1 440 px.
- **Rien ne vient de usenos.org** (ni capture, ni texte, ni fichier, ni copie locale).

## Périmètre d'écriture

- `vitrine/src/components/accueil/` (dont `Ouverture.astro`), `vitrine/src/components/socle/OuverturePage.astro` si le plan le justifie, `vitrine/src/pages/[lang]/index.astro` ;
- `vitrine/src/i18n/fr/accueil.json`, `en/accueil.json` (et `ar/` si la page est publiée), `commun.json` pour le libellé du bouton ;
- `vitrine/public/captures/` (la nouvelle capture), `vitrine/scripts/captures/` si une vue nouvelle est nécessaire, `vitrine/tests/` ;
- le plan, la fiche de session, la ligne VIT-31 du fichier du module.

Jamais `docs/plan/suivi.md` ni `decisions.md`. Jamais `git push` (le chef pousse).

## Étapes

1. **Plan court**, commité seul, avec les phrases proposées (FR, EN) et le choix du second lien. **S'arrêter** et l'écrire dans le rapport : le coordinateur le valide (et porte les phrases au chef).
2. Après le « validé » : le code, les tests, les deux captures de la page entière (1 440 px et 390 px), la fiche de session.

## Critère de « terminé »

La première section de l'accueil se lit dans l'ordre : titre, phrase, deux boutons, grande capture, en français et en anglais. La ligne des rôles est plus bas. Les tests de la vitrine, `npm run test:poids` et `node scripts/verifier-neutre.mjs` passent. Les deux captures de la page entière sont jointes au rapport.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-08 | fiche écrite après les réponses du chef ; remise à l'agent de Cursor par sa boîte | — |
| 2026-12-08 | plan `f4c146f7` relu : ordre, second lien vers la page du module, aucun chiffre, prop `empilee` facultatif, aucune apparition de 0,9 s, aucun octet de plus ; logo hors de la section, ligne des rôles dans `Roles.astro` ; test de `dist/` demandé au lieu de la seule lecture de la source ; phrases au chef, provisoires dans le code | **validé** (coordinateur) |
| 2026-12-08 | étape 2 relue (diff, chiffres, captures 1 440 et 390 px, grille du § 9) ; phrases validées par le chef ; #454 fusionnée, CI verte | **close** |

## Bilan pour le chef (§ 4 du skill coordination)

Mission bien bornée et menée en sans éditeur par l'agent de Cursor : plan en 9 minutes, code en 25, une retouche. Plan précis (poids, mouvement, autres pages), aucun écart non dit. À reprendre : remettre les pointeurs de lecture dans le message même, car `envoyer.ps1 -Fichier` ne dépose que le fichier.
