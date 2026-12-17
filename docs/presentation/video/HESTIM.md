# Présentation de l’application aux couleurs de HESTIM

Montage du 17 décembre 2026, demandé par le chef pour HESTIM : une présentation de l’application mobile, et pas seulement le parcours, en 16:9, d’une durée d’environ 2 minutes, avec des écrans qui passent plus lentement, une autre musique, des titres et des légendes, sans voix. HESTIM est nommé sur choix explicite du chef, pour cette vidéo seulement.

L’application filmée est la version C (`feat/mob-ab-c`, avec #539 et #540), et le serveur celui de `main`. Elle tourne sur un émulateur Android, avec la base de démonstration fictive aux couleurs de HESTIM. Les justificatifs d’absence sont allumés dans cette démonstration locale (`JUSTIFICATIFS_ACTIFS=true`) : c’est ce qui fait apparaître la tuile Absences.

## Découpage (120,2 s)

| Bloc | Durée | Écran | Légende |
|---|---:|---|---|
| Ouverture | 4 s | Logo HESTIM | L’application de votre école |
| 01 · Votre journée | 2 s | Carton | |
| Un seul compte | 5 s | Connexion (identifiant fictif) | Votre identifiant HESTIM… |
| Aujourd’hui | 6,5 s | Aujourd’hui | Le cours du moment, sa salle… |
| Prévenu à temps | 7 s | Accueil du téléphone, bannière dessinée | Un examen planifié… |
| Les alertes | 7,5 s | Changements récents, puis la cloche | Toutes les nouvelles de l’école… |
| Votre planning | 7,5 s | Semaine, puis une séance | La semaine en un coup d’œil… |
| 02 · Vos études | 2 s | Carton | |
| Tout à portée de main | 5 s | Feuille des applications | Cours, notes, absences… |
| Vos notes | 7,5 s | Mes notes, puis le relevé | La moyenne du semestre… |
| Vos absences | 6,5 s | Absences par cours et par semaine | Les heures manquées… |
| Justifier en un geste | 4,5 s | Choix d’une absence | Cochez l’absence… |
| Vos examens | 5,2 s | Mes examens | La date, la salle… |
| L’année en un fil | 5 s | Calendrier de l’année | Semestres, examens… |
| 03 · Apprendre et avancer | 2 s | Carton | |
| Vos cours | 6 s | Flux d’un module | Les supports de chaque module… |
| La bibliothèque | 5 s | Bibliothèque | Les documents de l’école… |
| Vos projets | 6,5 s | Mes projets, puis un projet | L’encadrant, les jalons… |
| Les stages | 8 s | Offres, puis une offre et l’avis des anciens | Les offres transmises par l’école… |
| 04 · Votre compte | 2 s | Carton | |
| À votre façon | 11 s | Thème sombre, anglais, puis Aujourd’hui | Thème sombre, français ou anglais… |
| Fin | 4,5 s | Logo HESTIM | HESTIM Planner, votre école dans votre poche |

Documents (aucun document à demander tant que DOC-03 n’est pas livré), Finance (« Bientôt ») et les idées (liste vide) ne sont pas montrés. Le scanner est filmé (`07-scanner.mp4`) mais pas monté.

## Fichiers

- Manifeste : `src/hestim/hestim.json`. Montage : `src/hestim/montageHestim.ts`. Composition : `src/hestim/PresentationHestim.tsx`, enregistrée sous `PresentationHestim`.
- Les champs des plans sont ceux du parcours (`PARCOURS.md`). Deux ajouts, communs aux deux montages : `zoom.b`, la fin du zoom en secondes (sinon 1,8 s après `a`), et `banniere.appli`, le nom en tête de la bannière (« Planner » par défaut).
- Prises : `public/hestim-brut/` (brutes) et `public/hestim/` (30 images par seconde constantes, `-bf 0 -g 30`), hors Git.
- Le mot de passe de démonstration est tapé hors enregistrement : aucune prise ne le contient.

## Musique

« Crying Sea », Mixkit (piste 1023), sous la licence gratuite de Mixkit pour la musique : usage commercial permis sur le web, les réseaux sociaux et la publicité en ligne, sans mention obligatoire. La télévision et la radio sont exclues. Le fichier ne doit pas être redistribué seul : il reste hors Git, dans `public/audio/crying-sea-mixkit-1023.mp3` (téléchargé depuis `https://assets.mixkit.co/music/1023/1023.mp3`). Licence : https://mixkit.co/license/#musicFree

## Rendu

Émulateur fermé (voir `PARCOURS.md`, piège de la mémoire) :

```powershell
npm run render:hestim
```
