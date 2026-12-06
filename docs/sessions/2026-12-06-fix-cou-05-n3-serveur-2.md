# Session du 2026-12-06 · COU-05 N3 serveur · `fix/cou-05-n3-serveur`

| | |
|---|---|
| Fait par | Codex |
| Chantier | COU |
| Dossier de mission | `..\travaux-planner\cou-05-n3-serveur` |
| Base validée | `db2495ef` |
| Dernier commit de code | `48b22830` |

## Objectif et plan

Appliquer le [§ 4 ter de la conception N3](../conception/espace-de-cours/cou-05-n3-reprise.md#4-ter-serveur), visé par le chef pour le serveur et la sécurité et par le coordinateur pour le reste.

## Fait

- `48b22830` renseigne le poids des dépôts et des épingles, puis complète les supports anciens à leur ouverture autorisée. La mise à jour vise le support et son document quand `taille IS NULL`, dans l'établissement de la requête. La lecture de l'espace reste une lecture de la base.
- Les appels supplémentaires se partagent 1 000 ms. Sur l'origine HTTPS configurée, la mesure fait un `HEAD` puis, si nécessaire, un seul `GET` de l'octet 0. Les corps sont fermés dès les en-têtes. Les diagnostics se limitent à des catégories fixes.
- La recette serveur `scripts/recette-plages-cou-05.mjs` demande le jeton en saisie masquée et mesure les liens neufs, expirés et renouvelés d'un support déposé et d'un support épinglé.
- L'index du dossier de mission est en lecture seule et la demande d'accès a été rejetée. Les commits ont été réalisés sur la même branche dans une copie locale de `db2495ef` et livrés par bundle.

## Vérifié

- Backend unitaire au complet, **60 suites et 779 tests réussis**. Les suites ciblées représentent **43 tests du poids et 30 tests du « Vu »**. La copie intacte passe de nouveau les 43 tests du poids.
- **5 familles sur 5** et **9 variantes sur 9** détectées sur une copie. Chaque variante a été appliquée seule et retirée après l'échec attendu du test ciblé.
- **2 parcours factices du script**, sans réseau. Les deux supports acceptent les plages dans le premier. Dans le second, le `200` après `Range` est rejeté et son corps fermé avec 0 octet lu. Les deux parcours contrôlent la fermeture des 8 réponses, la saisie masquée, 2 octets au plus par support et l'absence de marqueurs de jeton, d'adresse et d'`ETag` dans la sortie.
- ESLint ciblé, `node --check` sur le script et le fichier d'intégration, et `git diff --check` passent.
- **3 tests d'intégration MySQL écrits, 0 lancé.** Les deux écoles ont les mêmes identifiants locaux. Dans l'école A, la seconde mesure écrit 41 octets avant que la première mesure tente d'écrire 99 octets. L'école B garde 62 octets. La recette vérifie aussi la création, les lignes brutes, les lectures et les refus.

### Lignes à modifier pour les contre-épreuves

| Famille | Ligne à modifier sur une copie | Test attendu rouge |
|---|---|---|
| Appel à la liste | Dans `sections.js`, ajouter `await lienDocument("doc-test", user.id_user)` au début de `lireEspace` avec l'import StudyLib correspondant. | `l'espace de deux supports sans taille ne touche ni StudyLib ni le stockage` |
| Délai ou redirection | Dans `poidsSupport.js:47`, remplacer `signal` par `signal: AbortSignal.timeout(BUDGET_MS)`, puis refaire séparément avec `redirect: "follow"`. | `budget cumulé` puis `HEAD redirigé` |
| Plage invalide | Dans `poidsSupport.js:74`, insérer juste avant le test `206` un retour de `Content-Length` sur `200`. Pour le faux total, remplacer `tailleValide(total)` par `tailleValide(total) ?? 99` à la ligne 78. | `plage 200` puis les cas de `plage 206` |
| Droits ou écriture tardive | Déplacer la ligne `const url = …` de `supports.js:140` avant `classeAutorisee`. Pour MySQL et le test unitaire de concurrence, retirer uniquement `taille: null` du `where` à la ligne 146. | `l'ouverture interdite` puis `la mesure tardive ne remplace pas la première écriture`. Dans MySQL, la taille finale de A devient 99 au lieu de 41. |
| Lien divulgué | Dans `poidsSupport.js:26`, capturer l'erreur et l'envoyer au journal près de `signalerPoids`. Pour la persistance, ajouter `url: await lienDocument(document.id, user.id_user)` après `dans_bibliotheque: true` de `supports.js:86`. | `l'adresse marquée reste hors diagnostics et champs persistés` |

Les fichiers métier ci-dessus sont dans `backend/services/cours/`. Les tests ciblés sont dans `backend/tests/utils/poidsSupport.test.js`.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Le destinataire des requêtes de taille est-il interne à l'installation déployée au sens du registre EP-13 ? | Le coordinateur vérifie la portée du registre. Si le stockage est hors de l'installation, documenter les requêtes dans `docs/envois-sortants.md` avant publication. | À vérifier |

## État laissé

- COU-05 N3 serveur est codé sur la branche de mission. La recette MySQL, la recette serveur et la preuve du vrai `206` sur téléphone restent à établir.

## Reprise et commandes

Dans un dépôt contenant `db2495ef`, le coordinateur peut importer le bundle et préparer la recette en local.

```powershell
$paquet = '..\boites\codex\sortie\2026-12-06-cou-05-n3-serveur-code.bundle'
git bundle verify $paquet
git fetch $paquet refs/codex/cou-05-n3-serveur:refs/codex/cou-05-n3-serveur
git worktree add --detach ..\cou-05-n3-serveur-recette refs/codex/cou-05-n3-serveur
```

Dans le dossier `backend` de recette, avec une base MySQL jetable, lancer les nouvelles preuves et les suites existantes du « Vu ».

```powershell
npm run test:integration -- --runInBand tests/integration/poidsSupports.test.js tests/integration/espaceCours.test.js tests/integration/lecturesSupports.test.js tests/integration/lecturesSupportsDeuxEcoles.test.js
```

Le chef vérifie que le proxy et le stockage du trajet déployé omettent la chaîne de requête signée dans leurs journaux. Il lance ensuite la recette avec deux identifiants de fixtures d'au moins deux octets. Les identifiants et l'adresse ci-dessous sont fictifs.

```bash
node scripts/recette-plages-cou-05.mjs --planner https://planner.example --depose 17 --epingle 23
```

Pour publier depuis le dossier de mission après recette et vérification de la branche cible, le chef peut avancer la branche sur le bundle et ouvrir la PR vers `feat/cou-05-vu` si cette branche porte encore l'intégration.

```powershell
git merge --ff-only refs/codex/cou-05-n3-serveur
git push -u origin fix/cou-05-n3-serveur
gh pr create --base feat/cou-05-vu --head fix/cou-05-n3-serveur --title 'COU-05 N3 serveur · poids et plages des supports' --fill
```

## Prompt de reprise

```text
Tu reprends COU-05 N3 serveur sur fix/cou-05-n3-serveur, depuis
..\travaux-planner\cou-05-n3-serveur. Lis AGENTS.md, le plan, le suivi,
la boîte et docs/sessions/2026-12-06-fix-cou-05-n3-serveur-2.md.
Le § 4 ter de docs/conception/espace-de-cours/cou-05-n3-reprise.md est
validé et codé dans 48b22830, livré par bundle avec la fiche de session.
Le coordinateur importe le bundle, lance MySQL et vérifie le périmètre EP-13.
Le chef vérifie les journaux du proxy et du stockage, lance la recette
serveur et obtient le vrai 206 sur téléphone avant d'activer N3.
Ne touche ni à COU-04 ni au lot mobile. Garde suivi.md pour le coordinateur.
Pas de push ni de gh pour l'agent.
```
