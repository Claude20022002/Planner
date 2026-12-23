# Session du 18 décembre 2026 · DOC-03 avenant 1 · lot B

| | |
|---|---|
| Fait par | Codex |
| Module | DOC, hors chantier selon le plan visé |
| Dossier | `..\travaux-planner\doc-03-lot-b` |
| Branche | `feat/doc-03-avenant-1-site` |
| Point de départ | `6ae74208`, avec le lot A fusionné dans `3c557a57` |

## Objectif et plan

Livrer la file de la scolarité, « Mes demandes » et l’aide de vérification publique. Le plan visé est dans `doc/doc-03-avenant-1:docs/conception/documents/doc-03-avenant-1-catalogue-delivrance.md`. Les décisions `0a24311b` complètent les accès, les liens d’alerte, les traductions et le contrat du bulletin.

## Fait

- Route des documents extraite de `App.jsx`. Accès donné à l’administration, à l’étudiant et au titulaire de `documents.demandes.delivrer`. Le menu rend la file accessible à la scolarité.
- File des demandes, catalogue réglable par l’administration, traitement pour frais, délivrance de PDF, retrait au guichet et reprise. Côté étudiant, catalogue, demande libre, frise, retrait et téléchargement privé. Les textes du lot sont traduits en français, anglais et arabe.
- Route étudiante `/demandes/:id`, retour après connexion vers les seuls détails numériques et aide publique de vérification.
- Le service du bulletin construit les libellés à partir du semestre du cursus, de l’année et de la filière. Le test d’intégration attend les trois contextes actifs de l’étudiant et exclut celui d’un autre étudiant ainsi qu’une publication désactivée.

## Vérifié

- Suite unitaire du site : 346 réussites sur 347. Échec de base de `navigationBibliotheque.test.js` au chargement d’esbuild.
- Preuve de régression : ancien validateur de redirection avec nouveau test, 1 échec sur 3. Validateur corrigé, 3 réussites sur 3.
- Suite unitaire du serveur ciblée : 99 réussites dans 5 suites. Les 5 suites d’intégration DOC s’arrêtent au chargement de `@aws-sdk/client-s3`, absent de l’installation locale. Le port MySQL 3307 refuse aussi la connexion.
- ESLint du site : 0 erreur et 16 avertissements préexistants. Build réussi. `App.jsx` passe de 502 à 497 lignes comptées par ESLint.
- Mesure EP-19 sur le build, sans bibliothèques partagées ni PDF : `Documents` 1 208 octets gzip, `FileDemandes` 3 004, `MesDemandes` 3 049.

- Playwright sur le build avec l’API simulée : 7 réussites en 19,4 s, dont le contrôle axe de la page publique sans violation. Le lanceur de parcours habituel est bloqué par Docker.
- Aucun commit local supplémentaire. Le verrou Git `index.lock` ne peut pas être créé dans le dépôt principal par le bac à sable. Les commandes figurent dans le rapport à la boîte de sortie.

## Question et état laissé

Le 409 est sérialisé par `planification`, qui transmet le message et le code. Pour transmettre `semestres`, ajouter `backend/routes/demandeDocumentRoutes.js` au périmètre et sérialiser ce champ dans le POST de délivrance existant. La question est déposée dans la boîte du coordinateur. Le test d’intégration est prêt à vérifier le contrat quand le raccord HTTP et la base de test seront disponibles.

La consultation hors ligne garde en mémoire la dernière lecture de l’écran ouvert. Elle ne persiste pas de données de demande après rechargement.

## Publication par le chef

Après le raccord et la relecture, depuis le dossier du lot :

```powershell
git push -u origin feat/doc-03-avenant-1-site
```

Ouvrir ensuite sur GitHub la PR de la branche vers `main` et joindre les résultats de recette et la grille d’interface.

## Prompt de reprise

```text
Reprends DOC-03 avenant 1 lot B sur feat/doc-03-avenant-1-site,
dans ..\travaux-planner\doc-03-lot-b. Lis AGENTS.md, le plan, les décisions du
commit 0a24311b, la boîte Codex et cette fiche. Vérifie que le coordinateur
a ajouté backend/routes/demandeDocumentRoutes.js au périmètre. Branche le
champ semestres sur le 409 de délivrance existant et rejoue le test serveur.
Rejoue l’intégration DOC et le parcours avec les dépendances de test locales.
Relis la grille UI et mets à jour le rapport avant publication par le chef.
Ne lance ni git push ni gh et ne modifie pas suivi.md.
```
