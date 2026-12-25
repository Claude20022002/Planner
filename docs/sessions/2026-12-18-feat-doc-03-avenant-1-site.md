# Session du 18 décembre 2026 · DOC-03 avenant 1 · lot B

| | |
|---|---|
| Fait par | Codex |
| Module | DOC, hors chantier selon le plan visé |
| Dossier | `..\travaux-planner\doc-03-lot-b` |
| Branche | `feat/doc-03-avenant-1-site` |
| Base examinée | `bf700917`, avec le lot A fusionné dans `3c557a57` (#530) |

## Objectif et plan

Livrer la file du site pour la scolarité, la vue « Mes demandes » pour l'étudiant et l'aide de la page publique. Plan visé par le chef, à lire avec `git show doc/doc-03-avenant-1:docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md`. Le § 5 fixe les fichiers du lot B. Le contrat est décrit dans [l'API DOC-03](../api/documents.md#demandes-de-documents-doc-03).

## Fait

J'ai vérifié le parcours depuis les routes du site et comparé le plan au contrat livré par le lot A. Le point 7 d'AGENTS.md suspend l'implémentation. La route `/documents` filtre sur les rôles historiques `admin` et `etudiant`, alors que la file est attribuée par le droit `documents.demandes.delivrer`. Un compte de scolarité doté uniquement de ce droit ne peut pas atteindre l'onglet. Le serveur envoie aussi des alertes vers `/demandes/<id>`, adresse absente du routeur web. Le § 5 omet le routeur et les ressources nécessaires à la traduction arabe imposée par RI-28.

## Vérifié sur la base de branche

- `npm.cmd run test:unit` relancé deux fois dans `frontend/` · 345 tests réussis sur 346 à chaque exécution. `navigationBibliotheque.test.js:9` échoue au chargement de `navigation.jsx` avec `Cannot read directory "../../..": Access is denied` dans esbuild.
- `npm.cmd run lint` dans `frontend/` · zéro erreur, 16 avertissements existants, dont `App.jsx` à 502 lignes comptées par ESLint.
- `git diff --check` · réussi. Cette session livre uniquement la fiche. Les tests du lot, la preuve de régression, le parcours Playwright et la mesure EP-19 restent à faire après le code.

## Questions au coordinateur

1. **Entrée scolarité.** Peut-on inscrire `frontend/src/App.jsx` et un petit module de routes DOC au § 5 ? Je propose d'extraire la route `/documents` existante sans faire grossir `App.jsx`, puis d'ajouter une entrée vers la file gardée par `requiredDroit="documents.demandes.delivrer"` pour les comptes de scolarité. Préciser le fichier du lien de navigation vers la file si l'entrée doit être publiée dans le menu.
2. **Alertes étudiantes.** Peut-on ajouter dans le même module la route étudiante `/demandes/:id` prévue par le contrat ? Je propose d'ouvrir directement le détail, avec le contrôle de propriété et le 404 du serveur. Le retour au détail après une reconnexion demande aussi d'inscrire `frontend/src/utils/redirection.js` et son test au § 5. Je propose une entrée limitée à `/demandes/<identifiant numérique>` dans la liste des retours autorisés.
3. **Textes.** Peut-on ajouter `frontend/src/i18n/documents.ar.js` et `frontend/src/i18n/index.js` au lot ? Je propose de conserver les phrases françaises visées, leur traduction anglaise, et d'ajouter la traduction arabe pour satisfaire RI-28.
4. **Bulletin à plusieurs semestres.** Quelle source donne au site les contextes publiés de l'étudiant concerné ? La route VSC-08 de liste expose les contextes de gestion selon la portée de la session. Elle ne filtre pas par résultat publié de l'étudiant de la demande. Je propose de faire confirmer avec le responsable de VSC-08 la source autorisée et les libellés à afficher avant de présenter un choix dans la file.

## État laissé

DOC-03 avenant 1, lot B · suspendu à la correction du § 5 et à sa validation. Le coordinateur reporte l'état dans le suivi et transmet au chef toute modification des droits ou du contrat qui relève de son visa.

## Publication par le chef

Après validation du périmètre, implémentation, vérifications et relecture du lot, le chef lance depuis le dossier de travail :

```powershell
git push -u origin feat/doc-03-avenant-1-site
```

Il ouvre ensuite sur GitHub la PR de `feat/doc-03-avenant-1-site` vers `main`, avec le parcours, les mesures et la grille d'interface.

## Prompt de reprise

```text
Reprends DOC-03 avenant 1, lot B, sur feat/doc-03-avenant-1-site,
dans ..\travaux-planner\doc-03-lot-b. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la boîte Codex et cette fiche de session. Lis le plan par
git show doc/doc-03-avenant-1:docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md
et vérifie le nouveau § 5 ainsi que les réponses 9, 12 et 14.
Le code attend une réponse aux questions de raccordement du routeur, des alertes,
des traductions et du choix de semestre. La base bf700917 donne 345 tests
unitaires réussis sur 346 (accès esbuild), et zéro erreur ESLint.
Après résolution, livre dans le périmètre confirmé le client HTTP dédié,
la file, Mes demandes, l'aide publique et le parcours. Joue les tests, prouve
que chaque nouveau test échoue sans le comportement couvert et note les chiffres.
Remets la fiche et le rapport par la boîte Codex. Les commandes de publication
reviennent au chef. Ne lance ni git push ni gh. Ne modifie pas suivi.md.
```
