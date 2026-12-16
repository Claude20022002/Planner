# Parcours étudiant dans Planner

Découpage monté le 16 décembre 2026 pour une démonstration filmée de l’application mobile avec une école et un compte étudiant fictifs. Ajuster les légendes sur les prises pour décrire ce qui apparaît à l’écran.

| Temps | Durée | Plan | Ce que la prise montre |
|---|---:|---|---|
| 00:00–00:03 | 3 s | Planner | Carton d’ouverture sur le bleu nuit de la charte |
| 00:03–00:09 | 6 s | Ouverture | Lancement de l’application aux couleurs de l’école fictive « Campus Nova » |
| 00:09–00:15 | 6 s | Connexion | Saisie de l’identifiant et du mot de passe, puis « Se connecter » |
| 00:15–00:21 | 6 s | Aujourd’hui | Cours du jour, salle et changements, zoom sur la carte du cours |
| 00:21–00:29,5 | 8,5 s | Une notification arrive | Application fermée : bannière dessinée, puis la cloche passe de 5 à 6 |
| 00:29,5–00:36,5 | 7 s | Alertes | Ouverture de la cloche, alertes au logo de leur module |
| 00:36,5–00:43,5 | 7 s | Planning | Vue semaine, puis détail d’une séance |
| 00:43,5–00:49,5 | 6 s | Applications | Tuiles et gros plan sur leurs pastilles |
| 00:49,5–00:58 | 8,5 s | Résultats | Filtres par année, moyennes et crédits par module |
| 00:58–01:04 | 6 s | Cours | Liste des cours, puis supports d’un module |
| 01:04–01:09 | 5 s | Bibliothèque | Documents de l’école, recherche et filtres |
| 01:09–01:16 | 7 s | Stages | Offres transmises par l’école, puis « Garder » |
| 01:16–01:24,5 | 8,5 s | Compte | Langue, alertes, puis passage au thème sombre |
| 01:24,5–01:28,5 | 4 s | Planner, l’école dans la poche | Carton de fin |

Le montage totalise 88,5 secondes à 30 images par seconde (2 655 images), cartons compris. Les 81,5 secondes de prises restent sous la limite de 90 secondes.

Absences et Documents ne sont pas filmés : l’écran Absences n’est pas encore ouvert dans l’application et le catalogue de documents attend DOC-03. Cours et Bibliothèque les remplacent. La prise d’ouverture sert deux fois (ouverture puis connexion), et les prises évitent les images noires des retours d’application.

## Montage

- Déposer chaque prise portrait dans `public/parcours/NN-<etape>.mp4` avec le nom du manifeste. La prise doit couvrir au moins `debut + duree` secondes. Les prises et les MP4 rendus restent hors Git.
- Dans `src/parcours/parcours.json`, `debut` est le point de coupe dans la prise et `duree` est le temps monté. Les deux valeurs sont en secondes, arrondies à l’image. Dans `zoom` et `point`, le champ `a` est en secondes depuis le début de l’étape et `x` et `y` vont de 0 à 1 sur le cadre visible du téléphone, depuis le coin supérieur gauche. `echelle` fixe le grossissement du zoom. Renseigner `null` quand un effet est inutilisé.
- Le champ facultatif `banniere` contient `titre`, `texte` et `a`. La composition dessine cette bannière pendant 2,5 s sur la prise d’accueil du plan « Une notification arrive », car Expo Go ne reçoit pas de push sur Android. Caler le texte sur l’événement de démonstration et vérifier la vraie pastille de la cloche après la bannière.
- En l’absence de prise, le cadre affiche « Prise en attente » et le titre de l’étape. Les titres se placent à côté du téléphone en 1920 × 1080 et au-dessus en 1080 × 1920. À la relecture, vérifier la lisibilité des détails et caler les zooms et touchers sur les gestes et les pastilles visibles.

## Rendu depuis `docs/presentation/video`

Prévisualiser par exemple la bannière du plan de notification à l’image 690.

```powershell
npx remotion still src/index.ts ParcoursApplication out/controle-parcours/notification.png --frame=700
npx remotion still src/index.ts ParcoursApplicationVertical out/controle-parcours/notification-verticale.png --frame=700
```

Pour générer la musique de 90 s à partir du compositeur existant, lancer la commande ci-dessous avec Python, NumPy et SciPy. La composition utilise le WAV s’il est présent et l’atténue pendant la dernière seconde.

```powershell
python -B -c "import runpy; m = runpy.run_path('scripts/composer-musique.py'); d = {'title': 3, 'classement': 81, 'fin': 6}; m['wavfile'].write('public/audio/parcours-application.wav', m['SR'], m['composer'](list(d), d))"
```

Une fois les onze prises vérifiées, `npm run render:parcours` produit `out/parcours-application.mp4` et `out/parcours-application-vertical.mp4`. Le rendu échoue si le total dépasse 90 secondes, cartons compris.
