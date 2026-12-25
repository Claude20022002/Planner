# Plan court : un compte arrive toujours sur la grille des applications

| | |
|---|---|
| Demande | Chef, 18 déc. 2026, 23 h 54 (outil de questions, d'après une capture du tableau de bord de l'administration) : « Toujours la grille » |
| Branche | `fix/uix-arrivee-grille`, depuis `origin/main` (`bf700917`) |
| Taille | S ; site seul ; ni serveur, ni migration, ni dépendance, ni droit changé |
| Visa | Coordinateur, 18 déc. 2026, 23 h 55 (correctif S du site, choix de produit tranché par le chef) |
| Agent | agent de Cursor, après `fix/mob-ab-c-avant-main` |

## Constat

La connexion mène à `/applications` (`frontend/src/pages/Connexion.jsx:52`). Cinq autres endroits mènent, sans que le compte l'ait demandé, au tableau de son rôle (`/dashboard/<rôle>`) :

| Fichier | Ligne | Quand |
|---|---|---|
| `frontend/src/pages/ChangerMotDePasse.jsx` | 25 | page ouverte alors que le mot de passe n'est plus provisoire |
| `frontend/src/pages/ChangerMotDePasse.jsx` | 42 | après le changement du mot de passe provisoire |
| `frontend/src/pages/Securite.jsx` | 132 | après l'activation de la double authentification (`terminer`) |
| `frontend/src/components/common/PrivateRoute.jsx` | 53 | page refusée au rôle du compte |
| `frontend/src/components/espaces/SelecteurEspaces.jsx` | 39 | choix de l'espace « Planner » dans le sélecteur d'espaces |

Pour l'administration, le premier écran après la mise en route de son compte est donc le tableau de bord, et pas la grille.

## Correction

- Les cinq lignes mènent à `/applications`. Un compte sans rôle continue d'aller à `/`, comme dans `Connexion.jsx`.
- Une seule constante, ou une petite fonction, donne l'adresse d'arrivée, par exemple `ARRIVEE` dans `frontend/src/routes/` ou à côté de `Connexion.jsx`, là où un module commun existe déjà. Les six endroits la lisent.
- **Ne change pas** : les liens explicites vers un tableau de bord (`DashboardLayout.jsx:225` et `:244`, les entrées « Tableau de bord » de `navigation.jsx`), les routes `/dashboard/<rôle>` elles-mêmes, les fiches d'aide (`components/aide/fiches.js`). Le contenu du tableau de bord relève d'UIX-14 et pas de ce correctif.
- Si `/applications` n'existe pas pour un des rôles (étudiant, enseignant, `personnel`), s'arrêter et l'écrire dans le rapport.

## Tests

- **Test de régression** : un test unitaire du site, dans le style de `frontend/src/components/applications/catalogue.test.js`. Il vérifie que l'adresse d'arrivée vaut `/applications` pour chaque rôle et `/` sans rôle. Il échoue si un des cinq endroits revient à `/dashboard/`, par exemple par une recherche de `dashboard/${` dans ces cinq fichiers.
- **Parcours à mettre à jour**, sans en affaiblir le reste :
  - `frontend/tests/premier-admin/premierAdmin.spec.cjs:78` : après `/securite`, l'adresse attendue devient `/applications`. Garder l'ouverture directe de `/dashboard/admin` (lignes 90 et 91), qui doit toujours marcher ;
  - les renvois « rôle refusé » de `referentiel-filieres.spec.cjs:78`, `ressources-calendrier.spec.cjs:165`, `ressources-campus.spec.cjs:118`, `ressources-creneaux.spec.cjs:115` et `ressources-salles.spec.cjs:124` : `/applications`.
  - Chercher les autres (`toHaveURL` ou `waitForURL` sur `/dashboard/`), qui suivent la même règle.
- Unitaires du site et ESLint verts. Parcours Playwright touchés : les lancer s'ils peuvent l'être (ils demandent MySQL), sinon le dire. Ils tourneront dans la CI de la PR.

## Fin

Fiche de session `docs/sessions/2026-12-19-fix-uix-arrivee-grille.md`. Commits locaux : un pour le plan (déjà fait par le coordinateur), un pour le correctif et ses tests. Pas de `git push`, pas de co-auteur.
