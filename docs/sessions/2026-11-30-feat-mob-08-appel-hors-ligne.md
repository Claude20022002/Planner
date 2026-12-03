# Session du 2026-11-30 · MOB-08 · `feat/mob-08-appel-hors-ligne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, lot serveur et web |
| Dossier de travail | `..\travaux-planner\mob-08-appel-hors-ligne` |
| Dernier commit de travail | `6c818638`, suivi de cette fiche |

## Objectif et plan

Reprendre les étapes 2 et 3 de la [conception MOB-08](../conception/application/mob-08-appel-hors-ligne.md) sur la base `3d0fbea8`, après la fusion de M-1. Le chef a validé les trois compléments du 29 novembre. MOB-02 précède la réalisation native.

## Fait

- `18989316` consigne les arbitrages sur la clé web, la trace horodatée et l’appel déjà ouvert reçu après le jour de la séance.
- `6c818638` livre la migration 0089, la transaction commune aux écritures d’appel, la préparation web, le reçu idempotent, la purge et le pilote web. Les modules MOB et EDT décrivent le parcours et le visa.

Le serveur verrouille la ligne de la séance et relit les droits, les attendus, l’état et la révision dans la même transaction. Le pilote utilise l’isolation `SERIALIZABLE` pour ces lectures, en plus du verrou partagé avec les écritures d’appel. La révision et l’identité du repère empêchent d’écraser un appel modifié. Le passage automatique de la séance à « réalisée » conserve son éligibilité au traitement du lot.

Le navigateur garde un identifiant aléatoire d’appareil pour l’origine et chiffre chaque préparation par AES-GCM dans IndexedDB. La clé non exportable reste en mémoire jusqu’à l’échéance accordée par le serveur. Une préparation se déverrouille à nouveau par le même compte et dans le même périmètre. Le serveur refuse de remettre une clé après l’échéance M-1. Le navigateur supprime le contenu chiffré à la réception du reçu, au refus d’accès confirmé ou au premier réveil après l’échéance. Une déconnexion volontaire demande de confirmer la suppression des brouillons.

Une fois scellé, le lot conserve son identifiant à chaque tentative. Le reçu sans noms et ses choix horodatés sont conservés 12 mois. La provenance et l’heure serveur restent dans l’appel officiel. La préparation se désactive si `APPEL_HORS_LIGNE_CLES` est vide. La première version de cette liste sert aux nouvelles préparations et les précédentes servent aux reprises jusqu’à leur échéance. La limite technique est de 5 000 attendus par lot.

## Vérifié

- 603 tests serveur réussis dans 44 suites. La suite de stockage Bibliothèque n’a pas démarré faute de `@aws-sdk/client-s3` dans l’installation locale.
- 234 tests web réussis. ESLint ciblé et vérification de neutralité réussis, avec les 7 exceptions existantes. Diff vérifié intégralement. Le plus long fichier de code du lot fait 297 lignes et le plus long contrôleur, 145 lignes.
- Construction Vite réussie. Le module de synchronisation pèse 6,83 Ko minifié et 2,96 Ko gzip. Le module de page Appel pèse 14,54 Ko minifié et 5,54 Ko gzip. La préparation de trois étudiants fictifs a rendu un corps de 973 octets en une requête HTTP.
- 10 tests MOB-08 réussis sur MySQL 8.0.46 en 99,57 s, dont la migration sur base neuve et remplie, le rejeu concurrent, les droits retirés, le refus atomique, la panne en cours de transaction, la purge et l’isolation entre deux bases. La campagne groupée des suites QR, M-1, classe et suivi s’est interrompue avant son bilan. À rejouer sur MySQL 8.4.
- 1 parcours réussi sur Chrome, en 14,8 s, avec le build Vite. Coupure avant la première coche, rechargement après reconnexion, puis perte du reçu après écriture serveur. Le second envoi porte le même identifiant de lot et la liste nominative disparaît après réception du reçu.

## Preuves à rejouer

| Garde | Neutralisation temporaire | Échec attendu dans `backend/tests/integration/appelHorsLigne.test.js` |
|---|---|---|
| Droits, `backend/services/presences/horsLigne.js:26` | Retirer `\|\| compte.role !== "enseignant"` et garder le contrôle du compte actif | Le test « seuls les enseignants de la séance préparent » échoue à la ligne 94 avec `Expected 403, Received 200` pour l’administration. |
| Conflit, `backend/services/presences/horsLigne.js:127` | Retirer seulement `seance.revision_appel !== repere.revision \|\| ` de la garde | Le test « un choix en ligne puis annulé » échoue à la ligne 139 avec `Expected 409, Received 200` pour le lot devenu périmé. |

## État laissé et reprise

- MOB-08 → serveur et pilote web livrés sur la branche, pour import et relecture. Faire la recette MySQL 8.4 et les deux neutralisations ci-dessus. Compléter la mesure sur réseau lent et le parcours vacataire avant publication.
- Le dossier de travail conserve ses fichiers modifiés et sa tête de départ `3d0fbea8`. Les commits ont été créés dans des métadonnées Git auxiliaires, les métadonnées du dossier de travail étant en lecture seule dans le bac à sable.
- Les trois arbitrages sont appliqués. Le lot natif attend MOB-02.

### Import local par le coordinateur

Depuis le dossier MOB-08, les contrôles suivants comparent le bundle aux fichiers livrés, puis avancent la branche et l’index.

```powershell
$bundle = '..\mob-08-livraison\mob-08-serveur-web-2026-11-30.bundle'
if ((git rev-parse --short HEAD) -ne '3d0fbea8') { throw 'Base de reprise différente' }
git diff --cached --quiet
if ($LASTEXITCODE) { throw 'Index déjà modifié' }
git bundle verify $bundle
if ($LASTEXITCODE) { throw 'Bundle non vérifié' }
git fetch $bundle refs/heads/feat/mob-08-appel-hors-ligne
if ($LASTEXITCODE) { throw 'Import du bundle impossible' }
git merge-base --is-ancestor HEAD FETCH_HEAD
if ($LASTEXITCODE) { throw 'Avance rapide impossible' }
foreach ($fichier in (git diff --name-only HEAD FETCH_HEAD)) {
    if ((git hash-object --path=$fichier $fichier) -ne (git rev-parse "FETCH_HEAD:$fichier")) {
        throw "Contenu local différent du bundle pour $fichier"
    }
}
git reset --mixed FETCH_HEAD
git status --short --branch
```

### Commandes pour le chef

Après réception de la recette et relecture, depuis le dossier MOB-08 importé, lancer `git push -u origin feat/mob-08-appel-hors-ligne` puis ouvrir la PR vers `main` sur GitHub.

### Prompt de reprise

```text
Tu reprends MOB-08 dans ..\travaux-planner\mob-08-appel-hors-ligne,
branche feat/mob-08-appel-hors-ligne. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la conception MOB-08 et cette fiche.
Après import depuis 3d0fbea8, relis le serveur et le web. Rejoue la migration
0089 et le test d’intégration appelHorsLigne sur MySQL 8.4, puis les deux
preuves de régression indiquées dans la fiche. Termine la recette et les
mesures web. Le natif dépend de MOB-02. Consigne tes résultats dans la fiche,
sans modifier suivi.md. Seul le chef publie.
```
