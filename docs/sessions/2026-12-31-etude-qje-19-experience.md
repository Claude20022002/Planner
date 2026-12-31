# Session du 2026-12-31 · QJE-19 · `etude/qje-19-experience`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | QUI |
| Dossier de travail | `..\travaux-planner\qje-19-experience` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Demande du chef, le 31 décembre : Nunito avec une couleur visible, pendant la partie et pas dans la création ; la même couleur pour les barres de sondage ; des résultats qui bougent en direct pour les sondages, comme Wooclap.

## Plan

[qje-19-experience.md](../conception/jeux/qje-19-experience.md), § 3 bis. Le plan attend encore le « validé » du chef.

## Fait

- Maquette : Nunito et le bleu vif sur les trois écrans de la partie ; Inter gardée pour choisir une activité.
- Un sondage à jouer : bouton « Lancer un sondage en direct » de [experience.html](../conception/jeux/qje-19/experience.html). Les barres viennent à la 5e réponse, puis toutes les 3 secondes, par deux réponses au moins.
- Deux images de plus (`experience-sondage-*`), 19 refaites.
- Plan : décisions du chef, règle du seuil sur le serveur, tests à écrire.
- Aucun code du produit modifié.

## Skills appliqués

- `dataviz` : une seule couleur pour les barres, le vert réservé à la bonne réponse, un nombre écrit à côté de chaque barre ; écart du bleu et du vert contrôlé par le script du skill.
- `modern-web-guidance` : barres animées par `transform`, mouvement coupé si l'appareil le demande, `font-display: swap`.
- `juridique` : Nunito est sous OFL 1.1, sa licence est copiée à côté du fichier.
- `unslop` : textes du plan et des écrans relus.

## Vérifié

- 21 planches : aucun débord ; Nunito dans les écrans de la partie, Inter dans la création.
- Un sondage joué dans le navigateur : pas de barre à 3 réponses, premières barres à 5, puis des pas groupés jusqu'à 30 ; aucune erreur.
- Contrastes calculés : 4,9 pour le bleu sur le fond clair ; 7 et plus en sombre.
- Pas vérifié : un vrai projecteur, un vrai téléphone, le sens droite à gauche.

## Questions

Au chef : la nuance de bleu, le seuil de cinq réponses, la police des questions en arabe, et les autres questions du § 3, dont la 1, qui bloque tout.

## État laissé

- État de la fonction, pour `suivi.md` : QJE-19, expérience → plan complété, à valider

## Reste à faire, dans l'ordre

1. Réponses du chef, puis « validé » dans le plan.
2. Lot A (le tableau, site seul), sur sa propre branche.

## Prompt de reprise

> Reprends QJE-19, l'expérience des quiz, sur `etude/qje-19-experience`. Lis AGENTS.md, `docs/conception/jeux/qje-19-experience.md` (§ 3 et § 3 bis) et cette fiche. Si le plan porte « validé », commence le lot A sur sa branche ; sinon, reporte les réponses du chef et ne code pas.
