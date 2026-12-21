# Prototype : un guide animé dans un formulaire

<!-- Rôle : mode d'emploi du prototype de l'étude 19, versé au dépôt pour l'essayer (question 8). -->

Prototype de l'étude [19-guide-anime-formulaires.md](../../etude-marche/19-guide-anime-formulaires.md). Un personnage de Planner accompagne un questionnaire fictif, à la manière de Visme Forms, **sans aucun envoi** : les réponses restent dans la page.

Ce n'est pas du code de produit. La fonction `UIX-13` (guide animé) est inscrite mais pas ouverte : rien d'ici ne part dans `frontend/` ou `mobile/` avant son plan validé.

## L'essayer

Ouvrir `index.html` dans un navigateur suffit. Pour le servir en local :

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

puis ouvrir `http://127.0.0.1:8765/index.html`.

## Contenu

| Chemin | Rôle |
|---|---|
| `index.html` | la page, et l'adaptateur qui joue les planches image par image |
| `commun/formulaire.js`, `commun/formulaire.css` | le questionnaire : une question par écran, la bulle, les gestes |
| `personnages/*.webp` | une planche par guide (l'accueil, un enseignant, un élève) : une ligne par geste, sept images par ligne, environ 320 Ko chacune |
| `outils/animer.py` | rend les gestes dans Blender, à partir des figurines de VIT-26 (`vitrine/outils/personnages`, lu sans être modifié) |
| `outils/construire_planches.py` | assemble les rendus en planches WebP (Pillow) |
| `outils/parcours.cjs` | parcours Playwright sur ordinateur et sur mobile : échoue si la console a une erreur ou si une requête sort du serveur local |

Refaire les planches :

```powershell
blender -b -P outils/animer.py -- <dossier des rendus> --role administration
python outils/construire_planches.py <dossier des rendus> personnages
```

## Ce qui n'est pas ici

Le prototype hors du dépôt avait trois autres démos (Rive, Lottie, TalkingHead) et trois autres figurines. Elles restent dehors : la question 9 garde les planches, et les licences de plusieurs de leurs éléments ne sont pas vérifiées.
