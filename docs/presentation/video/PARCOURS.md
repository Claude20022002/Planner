# Parcours étudiant dans Planner

Découpage monté le 16 décembre 2026, retourné le 17 décembre après la refonte de l’application, pour une démonstration filmée de l’application mobile avec un compte étudiant fictif. L’école de démonstration est « Campus Nova » ; la dernière scène montre aussi l’identité HESTIM, nommée sur choix explicite du chef pour cette vidéo seulement.

| Temps | Durée | Plan | Ce que la prise montre |
|---|---:|---|---|
| 00:00–00:03 | 3 s | Planner | Carton d’ouverture sur le bleu nuit de la charte |
| 00:03–00:09 | 6 s | Ouverture | Lancement de l’application aux couleurs de « Campus Nova » |
| 00:09–00:12,6 | 3,6 s | Connexion | Identifiant fictif tapé, mot de passe déjà masqué, puis « Se connecter » |
| 00:12,6–00:18,6 | 6 s | Aujourd’hui | Prochain cours, salle et changements récents, zoom sur la carte du cours |
| 00:18,6–00:26,1 | 7,5 s | Une notification arrive | Application fermée : bannière dessinée, retour dans l’application, l’alerte « Examen planifié » en tête des changements |
| 00:26,1–00:32,1 | 6 s | Alertes | Ouverture de la cloche, alertes au logo de leur module |
| 00:32,1–00:39,1 | 7 s | Planning | Vue semaine, puis détail d’une séance |
| 00:39,1–00:45,1 | 6 s | Applications | Feuille des applications et gros plan sur leurs pastilles |
| 00:45,1–00:52,1 | 7 s | Notes | Moyenne et crédits du semestre, puis le détail par module |
| 00:52,1–00:58,1 | 6 s | Cours | Liste des cours, puis le flux d’un module |
| 00:58,1–01:03,1 | 5 s | Bibliothèque | Documents de l’école, recherche et filtres |
| 01:03,1–01:10,1 | 7 s | Stages | Offres transmises par l’école, puis « Gardée » |
| 01:10,1–01:16,1 | 6 s | Compte | Apparence, puis passage au thème sombre |
| 01:16,1–01:23,1 | 7 s | Une application, vos couleurs | Écran de connexion HESTIM, puis volet vers « Campus Nova » |
| 01:23,1–01:27,1 | 4 s | Planner, l’école dans la poche | Carton de fin |

Le montage totalise 87,1 secondes à 30 images par seconde (2 613 images), cartons compris, sous la limite de 90 secondes.

Absences et Documents ne sont pas filmés : la tuile Absences n’est pas stable dans la feuille des applications (elle apparaît pendant le chargement puis disparaît) et le catalogue de documents attend DOC-03. La prise d’ouverture sert deux fois (ouverture puis connexion). Le mot de passe du compte de démonstration n’apparaît jamais. Android montre un instant chaque caractère tapé : la saisie est donc coupée de la prise d’ouverture (de 9,8 à 16 s après la coupe à 20 s), et le plan reprend sur le champ entièrement masqué. À refaire pour toute nouvelle prise de connexion.

## Montage

- Déposer chaque prise portrait dans `public/parcours/NN-<etape>.mp4` avec le nom du manifeste. La prise doit couvrir au moins `debut + duree` secondes. Les prises et les MP4 rendus restent hors Git.
- Dans `src/parcours/parcours.json`, `debut` est le point de coupe dans la prise et `duree` est le temps monté. Les deux valeurs sont en secondes, arrondies à l’image. Dans `zoom` et `point`, le champ `a` est en secondes depuis le début de l’étape et `x` et `y` vont de 0 à 1 sur le cadre visible du téléphone, depuis le coin supérieur gauche. `echelle` fixe le grossissement du zoom. Renseigner `null` quand un effet est inutilisé.
- Le champ facultatif `banniere` contient `titre`, `texte` et `a`. La composition dessine cette bannière pendant 2,5 s sur la prise d’accueil du plan « Une notification arrive », car Expo Go ne reçoit pas de push sur Android. Caler le texte sur l’événement de démonstration et vérifier la vraie pastille de la cloche après la bannière.
- Le champ facultatif `relais` contient `clip`, `debut` et `a`. À l’instant `a` de l’étape, une seconde prise recouvre la première par un volet de gauche à droite en 20 images ; elle sert au changement d’établissement de la dernière scène.
- Les prises brutes de `screenrecord` ont une cadence variable : les convertir à 30 images par seconde constantes, dernière image tenue quelques secondes, avant de les déposer dans `public/parcours/`. Les prises brutes restent dans `public/parcours-brut/`, hors Git. Encoder sans images B et avec une image clé par seconde (`-bf 0 -g 30`). La prise d’ouverture est coupée à partir de 20 s de l’enregistrement.
- En l’absence de prise, le cadre affiche « Prise en attente » et le titre de l’étape. Les titres se placent à côté du téléphone en 1920 × 1080 et au-dessus en 1080 × 1920. À la relecture, vérifier la lisibilité des détails et caler les zooms et touchers sur les gestes et les pastilles visibles.

## Rendu depuis `docs/presentation/video`

Prévisualiser par exemple la bannière du plan de notification à l’image 700.

```powershell
npx remotion still src/index.ts ParcoursApplication out/controle-parcours/notification.png --frame=700
npx remotion still src/index.ts ParcoursApplicationVertical out/controle-parcours/notification-verticale.png --frame=700
```

Pour générer la musique de 90 s à partir du compositeur existant, lancer la commande ci-dessous avec Python, NumPy et SciPy. La composition utilise le WAV s’il est présent et l’atténue pendant la dernière seconde.

```powershell
python -B -c "import runpy; m = runpy.run_path('scripts/composer-musique.py'); d = {'title': 3, 'classement': 81, 'fin': 6}; m['wavfile'].write('public/audio/parcours-application.wav', m['SR'], m['composer'](list(d), d))"
```

Une fois les treize prises vérifiées, `npm run render:parcours` produit `out/parcours-application.mp4` et `out/parcours-application-vertical.mp4`. Le rendu échoue si le total dépasse 90 secondes, cartons compris. Avec moins d’environ 2 Go de mémoire libre (émulateur Android ouvert), Remotion s’arrête sur « No frame found at position … » alors que la prise est intacte : fermer l’émulateur avant le rendu.
