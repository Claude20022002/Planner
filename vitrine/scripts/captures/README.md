# Captures de la vitrine · Emploi du temps (VIT-25)

Le scénario fait fonctionner le vrai frontend compilé. Playwright répond aux requêtes à l’aide de données fictives en mémoire et bloque les autres origines. Aucune installation Planner, base MySQL, boîte mail ou compte réel ne répond aux interactions.

Depuis la racine du dépôt, avec les dépendances de `frontend/` et `docs/presentation/video/` installées ainsi que FFmpeg et Chromium disponibles :

```powershell
Push-Location frontend
node node_modules/vite/bin/vite.js build --outDir "$env:TEMP/planner-frontend"
Pop-Location
node vitrine/scripts/captures/prendre.mjs "$env:TEMP/planner-frontend" "$env:TEMP/planner-captures"
node docs/presentation/video/scripts/rendre-boucles.mjs "$env:TEMP/planner-captures" "$env:TEMP/planner-rendus"
python docs/presentation/video/scripts/rendre-guide.py "$env:TEMP/planner-captures" "$env:TEMP/planner-rendus"
```

Le script de capture et le script Remotion acceptent le chemin d’un Chrome installé en troisième argument. Pillow est nécessaire pour les images du guide.

Les dossiers `fr/` et `en/` contiennent les PNG et leurs positions de cadrage. Remotion rend quatre séquences dans chaque langue, avec un MP4 muet et une image fixe WebP par séquence. `poids.json` indique les octets transférés par fichier. Les limites sont 80 Ko par MP4, 16 Ko par image d’attente pour ce lot et 10 Ko par image du guide. Les sorties restent dans le dossier indiqué jusqu’au visa des captures et du rendu.

Relancer le script Remotion avec `--images-seules` pour refaire les images d’attente à partir de MP4 déjà présents dans le dossier de sortie.
