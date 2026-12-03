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

Les captures sources du lot visé sont conservées dans
`docs/presentation/video/public/captures-site/emploi-du-temps/`. Après un nouveau visa, copier
les MP4 et leurs images d’attente dans `vitrine/public/videos/boucles/emploi-du-temps/` et les
images du guide dans `vitrine/public/captures/emploi-du-temps/`, puis exécuter
`node vitrine/scripts/empreinte-boucles-emploi.mjs --ecrire` et relancer les tests.
