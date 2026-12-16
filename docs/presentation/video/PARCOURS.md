# Parcours étudiant dans Planner

Découpage proposé pour une démonstration filmée de l’application mobile avec une école et un compte étudiant fictifs. Les légendes seront ajustées sur les prises pour décrire ce qui apparaît à l’écran.

| Temps | Durée | Plan | Ce que la prise montre |
|---|---:|---|---|
| 00:00–00:03 | 3 s | Planner | Carton d’ouverture sur le bleu nuit de la charte |
| 00:03–00:08 | 5 s | Ouverture | Lancement de l’application et logo de l’école de démonstration |
| 00:08–00:14 | 6 s | Connexion | Connexion avec le compte étudiant de démonstration |
| 00:14–00:21 | 7 s | Aujourd’hui | Cours du jour et bandeau d’alerte |
| 00:21–00:29 | 8 s | Une notification arrive | Bannière sur le téléphone, puis nombre sur l’icône |
| 00:29–00:36 | 7 s | Notifications | Ouverture de la cloche, liste, puis « Tout lu » |
| 00:36–00:43 | 7 s | Planning | Vue semaine, puis détail d’une séance |
| 00:43–00:50 | 7 s | Applications | Ouverture des tuiles et gros plan sur leurs pastilles |
| 00:50–00:58 | 8 s | Résultats | Moyennes par module, puis filtres par année et semestre |
| 00:58–01:05 | 7 s | Absences | Consultation d’une absence et de son justificatif |
| 01:05–01:11 | 6 s | Documents | Une demande de document |
| 01:11–01:18 | 7 s | Stages | Offres, filtres, puis « Garder » |
| 01:18–01:24 | 6 s | Compte | Filière de l’étudiant et passage au thème sombre |
| 01:24–01:28 | 4 s | Planner, l’école dans la poche | Carton de fin |

Le découpage totalise 88 secondes à 30 images par seconde (2 640 images). Les transitions sont comprises dans ce total. Les 81 secondes de prises laissent deux secondes de marge sous la limite de 90 secondes, une fois les cartons ajoutés.

## Contrat de montage proposé

- Déposer chaque prise portrait dans `public/parcours/NN-<etape>.mp4`. Les prises et les MP4 rendus restent hors Git.
- Dans `src/parcours/parcours.json`, renseigner `clip`, `debut`, `duree`, `titre`, `sousTitre`, `zoom` et `point`. `debut` et `duree` sont en secondes. `x` et `y` vont de 0 à 1 sur l’écran du téléphone, depuis le coin supérieur gauche. Le champ `a` est en secondes depuis le début de l’étape montée. `echelle` fixe le grossissement du zoom. Pour un effet inutilisé, renseigner `null`.
- Prévoir un cadre de téléphone avec le titre de l’étape en l’absence de prise. Utiliser le même montage en 1920 × 1080 et 1080 × 1920, avec les titres à côté du téléphone en paysage et au-dessus en portrait.
- Vérifier les plans de notification et de pastilles sur les prises réelles. Les touches animées et les zooms doivent suivre les gestes et les détails effectivement visibles.
