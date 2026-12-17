# Session du 17 décembre 2026 · Vidéo du parcours étudiant, tournage et montage

| | |
|---|---|
| Fait par | Coordinateur (Claude), demande du chef du 16 décembre au soir |
| Mission | `video-parcours-application` |
| Branche | `mkt/vid-parcours-application` |
| Dossier de travail | `..\travaux-planner\vid-parcours-application` |
| Fiche précédente | [2026-12-16](2026-12-16-mkt-vid-parcours-application.md) (Codex : compositions et manifeste) |

## Objectif

Le chef a demandé de tourner et de monter le parcours étudiant dans la nuit pour envoyer la vidéo le matin du 17 décembre. L'application filmée est celle d'après la refonte, avec les absences et les trois correctifs du 16 décembre. Elle tourne sur un émulateur Android, avec une base de démonstration fictive.

## Fait

- Treize prises tournées sur l'émulateur, à 9 h 20 le jeudi 17 décembre 2026 (heure réglée sur l'appareil), avec le compte étudiant de démonstration de « Campus Nova ».
- Android affiche un instant chaque caractère tapé dans un champ de mot de passe : le premier rendu montrait ainsi le mot de passe de démonstration, lettre par lettre. La saisie a été coupée de la prise (et la prise brute effacée, avec les copies temporaires) ; le plan « Connexion » reprend sur le champ entièrement masqué. Le mot de passe n'est écrit nulle part dans le dépôt.
- Les prises sont converties à 30 images par seconde constantes, sans images B. Elles restent hors Git (`public/parcours/` et `public/parcours-brut/`, ignorés).
- Le manifeste `src/parcours/parcours.json` est calé sur les prises : coupes, zooms, touchers, bannière. Il compte 13 étapes et dure 87,1 s, cartons compris.
- « Résultats » devient « Notes ». Une dernière scène est ajoutée : « Une application, vos couleurs ». Elle montre l'écran de connexion aux couleurs de HESTIM, puis un volet vers « Campus Nova ». HESTIM y est nommé sur choix explicite du chef, pour cette vidéo seulement.
- Le champ `relais` est ajouté à la composition (`plans.ts`, `TelephoneParcours.tsx`, `ParcoursApplication.tsx`) : à l'instant `a` d'une étape, une seconde prise recouvre la première par un volet de 20 images.
- [PARCOURS.md](../presentation/video/PARCOURS.md) est à jour : découpage, champ `relais`, préparation des prises, piège de la mémoire au rendu.

## Vérifié

- `tsc --noEmit` sans erreur.
- Arrêts sur image relus : bannière de notification (image 705), Notes, volet HESTIM → Nova (images 2385, 2458, 2463).
- Rendu complet des deux formats : voir le message de clôture du coordinateur (durée et taille relevées après le rendu).

## Constats

- La tuile Absences apparaît dans la feuille des applications pendant le chargement, puis disparaît. Rien n'a été cherché ; c'est signalé au chef. Absences et Documents ne sont donc pas filmés.
- Avec l'émulateur ouvert (moins de 1 Go de mémoire libre), Remotion échouait sur « No frame found at position … ». Le rendu passe une fois l'émulateur fermé.

## État laissé et reprise

1. Le chef visionne `docs/presentation/video/out/parcours-application.mp4` (16:9) et `parcours-application-vertical.mp4` (9:16), puis décide de leur diffusion.
2. Pour une retouche : modifier `parcours.json`, puis lancer `npm run render:parcours` depuis `docs/presentation/video` (émulateur fermé).

## Pour le chef de projet

```powershell
git -C '..\travaux-planner\vid-parcours-application' push -u origin mkt/vid-parcours-application
```

La PR prend `main` comme base. Les vidéos ne sont pas dans Git : elles restent dans `out/`.

## Prompt de reprise

```text
Tu reprends video-parcours-application sur mkt/vid-parcours-application dans
..\travaux-planner\vid-parcours-application. Lis AGENTS.md, cette fiche et
docs/presentation/video/PARCOURS.md. Les 13 prises (hors Git) sont dans
public/parcours/ ; le manifeste fait 87,1 s et les deux MP4 sont rendus dans out/.
Applique les retours du chef sur le montage, rends avec npm run render:parcours
(émulateur fermé), vérifie la durée et la lisibilité, puis commite en local.
```

## Suite du 17 décembre (matin) · présentation HESTIM

Demande du chef : une vidéo pour HESTIM seulement, de 1 min 50 à 2 min, qui présente l'application et ce dont elle dispose, avec des écrans qui passent plus lentement et une autre musique. Ses choix : 16:9 seulement ; titres et légendes, sans voix ; musique « Crying Sea » de Mixkit ; découpage en quatre chapitres retenu ; tuile Absences à régler avant le tournage.

- **Tuile Absences** : ce n'était pas un défaut. Le serveur de démonstration tournait avec les justificatifs éteints (`JUSTIFICATIFS_ACTIFS`), et l'application cache alors la tuile, comme prévu. Le serveur de démonstration a été relancé avec ce réglage allumé. Il reste un petit clignotement : la tuile s'affiche pendant le sondage, avant de se cacher quand la fonction est éteinte.
- **Tournage** : 27 prises, de 9 h 20 à 9 h 45 sur l'émulateur, avec l'application de la version C (`feat/mob-ab-c` + #540 + #539) et le serveur de `main`. La base de démonstration était aux couleurs de HESTIM ; elle a été sauvegardée avant, puis remise sur Campus Nova après le tournage. Le mot de passe est tapé hors enregistrement. Le serveur de `main` a appliqué la migration 0122 à la base de démonstration (sauvegarde dans `prive\demo-mobile\sauvegardes\`).
- **Montage** : composition `PresentationHestim` (`src/hestim/`), 16 plans en 4 chapitres, 120,2 s, fondus de 0,5 s. Voir [HESTIM.md](../presentation/video/HESTIM.md). Rendu : `out/presentation-hestim.mp4` (1920 × 1080, h264 + aac, 15,3 Mo), vérifié sur planches d'images (connexion, bannière, stages).
- Non montrés : Documents (rien à demander avant DOC-03), Finance (« Bientôt »), Idées (liste vide).

Prompt de reprise : reprendre `mkt/vid-parcours-application` dans `..\travaux-planner\vid-parcours-application`, lire `docs/presentation/video/HESTIM.md`, appliquer les retours du chef dans `src/hestim/hestim.json`, puis rendre avec `npm run render:hestim`, émulateur fermé.
