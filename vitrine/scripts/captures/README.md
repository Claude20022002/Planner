# Captures de la vitrine · Emploi du temps (VIT-25)

Le scénario fait fonctionner le vrai frontend compilé. Playwright répond aux requêtes à l’aide de données fictives en mémoire et bloque les autres origines. Aucune installation Planner, base MySQL, boîte mail ou compte réel ne répond aux interactions.

Depuis la racine du dépôt, avec les dépendances de `frontend/` et `docs/presentation/video/` installées et Chromium disponible pour Playwright :

```powershell
Push-Location frontend
node node_modules/vite/bin/vite.js build --outDir "$env:TEMP/planner-frontend"
Pop-Location
node vitrine/scripts/captures/prendre.mjs "$env:TEMP/planner-frontend" "$env:TEMP/planner-captures"
node docs/presentation/video/scripts/rendre-boucles.mjs "$env:TEMP/planner-captures" "$env:TEMP/planner-rendus"
python docs/presentation/video/scripts/rendre-guide.py "$env:TEMP/planner-captures" "$env:TEMP/planner-rendus"
```

Le script de capture et le script Remotion acceptent le chemin d’un Chrome installé en troisième argument. Python et Pillow sont nécessaires pour les images d’attente et du guide. Le rendu emploie la version de FFmpeg fournie avec Remotion.

Les dossiers `fr/` et `en/` contiennent les PNG et leurs positions de cadrage. Remotion rend quatre séquences dans chaque langue, avec un MP4 muet et une image fixe WebP par séquence. `poids.json` indique les octets transférés par fichier. Les limites sont 80 Ko par MP4, 11 000 octets par image d’attente pour ce lot et 7 500 octets par image du guide. Les sorties restent dans le dossier indiqué jusqu’au visa des captures et du rendu.

Relancer le script Remotion avec `--images-seules` pour refaire les images d’attente à partir de MP4 déjà présents dans le dossier de sortie.

## Écrans du supérieur (VIT-29b)

Le script `prendre-superieur.mjs` lance le frontend (Vite, port 5196) et répond aux appels `/api` avec des données fictives. Il écrit sept écrans, en français et en anglais, chacun en 1440 px et en 720 px. L'arabe s'ajoute avec l'option `--arabe`.

`vitrine/public/captures/<écran>/<langue>-<largeur>.webp`

Les écrans sont la semaine d'un groupe (CM, TD, TP), une séance non placée avec sa raison, une demande de report approuvée, l'appel d'une séance, l'occupation des salles, les liens publiés d'un cours, et la liste des annonces reçues. Le script s'arrête si un de ces fichiers manque, ou si le texte visible contient une adresse de messagerie publique, une adresse IP, ou le nom HESTIM.

L'occupation des salles est l'écran retenu pour la page Socle. À 720 px, les barres et les noms de salles se lisent sur toute la largeur. La charge des enseignants est un tableau dans une demi-colonne. Les noms et les heures deviennent trop petits.

L'arabe est désactivé par défaut. Ces captures ajoutaient des libellés après le chargement, alors que l'application n'a pas de catalogue arabe. Les jours restaient en anglais et les dates en français. Les publier montrerait une traduction qui n'existe pas. Le site public construit le français et l'anglais. Le script garde l'arabe dans `textes-arabe.mjs` et pose `dir="rtl"` seulement avec `--arabe`, quand l'application aura un catalogue arabe.

Depuis la racine du dépôt, avec les dépendances de `frontend/` et Chromium (ou Chrome) :

```powershell
node --test vitrine/scripts/captures/ecrans-attendus.test.mjs
node vitrine/scripts/captures/prendre-superieur.mjs
node vitrine/scripts/captures/prendre-superieur.mjs --arabe
```

Le test unitaire vérifie que la liste des fichiers attendus refuse un écran manquant. ffmpeg avec libwebp, ou Python avec Pillow, encode les WebP. Le fichier de 1 440 px est en qualité 40, celui de 720 px en qualité 74. À 74, une capture de 1 440 px fait dépasser 200 Ko dès qu'une page en compte une (EP-19, candidat le plus lourd du srcset).

Les captures sources du lot visé sont conservées dans
`docs/presentation/video/public/captures-site/emploi-du-temps/`. Après un nouveau visa, copier
les MP4 et leurs images d’attente dans `vitrine/public/videos/boucles/emploi-du-temps/` et les
images du guide dans `vitrine/public/captures/emploi-du-temps/`, puis exécuter
`node vitrine/scripts/empreinte-boucles-emploi.mjs --ecrire` et relancer les tests.
