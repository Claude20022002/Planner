# Session du 2026-12-06 · COU-05-N3 · `fix/cou-05-n3-reprise`

| | |
|---|---|
| Fait par | Whissy (WhissyMt), avec Claude Code (Claude Opus 5.5) |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-05-n3-reprise` |
| Dernier commit | `58db5ea2` (code et tests) ; cette fiche est le commit suivant |

## Objectif de la session

Reprendre le code mobile de N3, interrompu chez l'agent de Cursor (`d5ceb61a`, ni testé ni relu). Mission du coordinateur dans #396 (6 déc., 15 h 30). Il fallait le vérifier, le finir dans l'ordre du § 9 du plan, éprouver les trois contrôles, puis lancer les tests et le lint. La recette sur téléphone est écrite, pas jouée (voir plus bas).

## Plan

[COU-05-N3 · Reprise des téléchargements](../conception/espace-de-cours/cou-05-n3-reprise.md), validé le 5 déc. sous la condition du § 4 bis. Le plan est suivi sans écart. Les quatre fichiers du § 5 seulement, aucune phrase nouvelle, aucune clé de traduction.

**§ 4 bis, les deux mécanismes à la fois** : requêtes `Range` d'au plus 1 Mio, et chaque corps lu en flux par `expo/fetch`. Les deux sont nécessaires, preuves lues dans le paquet installé (`expo` 57.0.27, `expo-file-system` 57.0.7) :

- **Flux** : `expo/fetch` émet le corps par morceaux (`expo/android/src/main/java/expo/modules/fetch/NativeResponse.kt:212`, `expo/ios/Fetch/NativeResponse.swift:172`, événement `didReceiveResponseData`). Côté JS, `response.body` est un `ReadableStream` (`expo/src/winter/fetch/FetchResponse.ts:281-310`).
- **Pourquoi borner quand même** : tant que la lecture n'a pas commencé, le natif garde le corps en mémoire (`sink.appendBufferBody`, `NativeResponse.kt:210`, `NativeResponse.swift:170`). Le plafond de 1 Mio borne ce tampon. Le repli « fichier entier » (`200`) est lu en flux, sans plafond.
- **Écriture en ajout** : `File.write(contenu, { append: true })` (`expo-file-system/src/File.types.ts:48`). Le natif fait `FileOutputStream(javaFile, append)` (`android/…/FileSystemFile.kt:100`) et `writeAppending` (`FileHandle`, `ios/FileSystemFile.swift:119-124`). `write` crée le fichier s'il manque, sur les deux plateformes.

## Relecture du travail de l'agent de Cursor

Gardé : le nommage `${id}.part` et `${id}.reprise.json`, le `fetch` en flux, les plages de 1 Mio, et la fiche document (`document/[id].jsx`, relue, inchangée). « Annuler » y efface le morceau. La fermeture de la fiche (`interrompre`) le garde.

Corrigé :

1. **Boucle sans fin.** Un `403` qui se répète redemandait `ouvrir` à l'infini. Un `500` ou un `404` était rangé dans « effacer » et relançait tout, sans fin. Désormais, `RELANCES_MAX` (3) arrête la boucle : au-delà de trois relances sans octet gagné, l'erreur est levée et le `.part` est gardé. Un statut autre que `200`, `206`, `403` ou `416` donne `echec` : le `.part` est gardé et l'erreur est levée.
2. **Octets au-delà du total.** Rien ne l'interdisait : un `206` mal placé faisait grossir le `.part` sans fin (trouvé par la première contre-épreuve, qui ne s'arrêtait pas). Garde `octets > total` → `erreur`.
3. **`ouvrir` redemandé sans raison.** Il l'était aussi à chaque recommencement. Il ne l'est plus que sur un `403`.
4. **Taille réelle.** Avant la copie lisible, la taille du `.part` sur le disque est comparée au total (`publier`).
5. **Fiche et `.part`.** La fiche est écrite avant chaque corps (octets de départ, `ETag`), puis après. Une coupure ou une fermeture laisse donc un `.part` qu'on sait reprendre. `repriseValide` reprend tous les octets du `.part` : ils ont été écrits après une plage contrôlée. Il l'efface dans quatre cas : fiche absente, fiche illisible, document remplacé (taille annoncée différente), morceau plus court que la fiche.
6. **Retiré.** `appliquer` assemblait les octets en mémoire, `copieRetenue` et `effetAnnulation` jugeaient à côté : le vrai code n'utilisait pas leur résultat, et leurs tests ne prouvaient rien sur lui. `dejaTelecharge` redevient simple : il ne regarde que la copie lisible.
7. **Test.** Le test de la décision est gardé, réécrit pour Jest seul. S'y ajoute `telecharger`, lancé sur un faux disque et un faux stockage qui traite `Range`, `206`, `ETag`, `403` et la coupure.

## Fait

- `58db5ea2` : `reprise.js` (105 lignes), `fichiers.js` (266), `repriseTelechargement.test.js` (264).
- Cette fiche, et la ligne « Reprise » du [module COU](../plan/modules/COU-espace-de-cours.md) (commit suivant).

## Vérifié

- `npm ci` dans `mobile/` : réussi. Il signale 44 vulnérabilités (35 modérées, 9 hautes) ; `package-lock.json` est inchangé par cette branche.
- `npm test` dans `mobile/` : **23 suites, 110 tests, tous verts** (7,3 s). Dont `repriseTelechargement.test.js` : **17 tests** (7 sur la décision, 10 sur `telecharger`).
- `npx expo lint` : **0 erreur, 3 avertissements**, tous dans `src/i18n.js`, que cette branche ne touche pas.
- Fichiers sous 300 lignes, commentaire de rôle en tête, noms en français. `git diff --check` propre.

**Contre-épreuves** (contrôle retiré, suite lancée, contrôle remis, fichier comparé à sa copie) :

| Contrôle retiré | Tests qui tombent | Remis |
|---|---|---|
| Début de `Content-Range` (`plage.debut !== gardes`) | 2 sur 17 : « un 206 qui ne commence pas à l'octet gardé fait recommencer » (décision), « un 206 qui ne commence pas à l'octet gardé : recommencé sans Range, jamais collé » (`telecharger`) | 17 sur 17 |
| `ETag` (`etagGarde && etag !== etagGarde`) | 2 sur 17 : « un ETag différent, ou manquant alors qu'on en avait un, fait recommencer », « un autre ETag à la reprise efface le .part et réécrit le fichier entier, sans collage » | 17 sur 17 |
| `dejaTelecharge` rend le `.part` s'il n'y a pas de copie lisible | 1 sur 17 : « une coupure garde le .part, rien de lisible ; la reprise part de l'octet gardé » | 17 sur 17 |

Lors du premier essai de la contre-épreuve 1 (sans la garde du point 2), la suite ne s'arrêtait plus. C'est ce qui a fait ajouter la garde. Le faux `fetch` rend aussi la main à chaque requête, pour qu'une boucle sans fin tombe sur le délai de Jest au lieu de bloquer.

**Ce que les tests ne prouvent pas** : le réseau réel, le comportement de StudyLib et de MinIO face à `Range`, et le flux réel d'`expo/fetch` sur un appareil. C'est le rôle de la recette.

## Recette sur téléphone : écrite, pas jouée

**Non jouée.** Aucun téléphone n'était branché (pas d'`adb` sur ce poste). Le côté serveur, #394 (`fix/cou-05-n3-serveur`), est encore ouvert. **N3 n'est donc pas coché**, et l'activation de COU-05 attend toujours un vrai `206` vu sur téléphone (question 6 du plan).

Préalables :

- un serveur de test avec #394 et cette branche ;
- une classe avec un support **déposé** et un support **épinglé** de StudyLib, de 5 Mo au moins ;
- l'application construite depuis cette branche, sur un téléphone Android ;
- un proxy entre le téléphone et le stockage (mitmproxy ou équivalent, certificat installé sur le téléphone), pour lire le statut et les en-têtes de chaque requête.

Pour chacun des deux supports :

1. Ouvrir la fiche du support. Noter le poids affiché avant tout octet. S'il manque, le noter.
2. Toucher « Télécharger ». Vers le quart de la barre, passer en mode avion. Vérifier que « Lire » n'apparaît pas et que la fiche affiche l'erreur habituelle.
3. Attendre plus de 5 minutes, pour que l'adresse signée expire.
4. Repasser en ligne, puis toucher « Télécharger ». La barre doit repartir du pourcentage gardé, pas de 0. Dans le proxy, noter :
   - la première requête vers le stockage : `403` attendu sur l'ancienne adresse, ou directement une adresse neuve ;
   - l'appel à `ouvrir` ;
   - la requête suivante : `Range: bytes=<octets gardés>-…`, puis le statut (`206` attendu), `Content-Range`, `ETag` et `Accept-Ranges`.
5. Ouvrir le fichier obtenu, et comparer sa taille à la taille annoncée.
6. Refaire les étapes 2 à 5, mais toucher « Annuler » au lieu de couper : la requête suivante doit partir de `bytes=0-`.
7. Sur le site : couper le téléchargement du navigateur, rouvrir le support après expiration de l'adresse. Le fichier doit repartir du début, entier.

À rapporter dans #396 : le statut et les en-têtes de l'étape 4 pour chaque support. Si le stockage répond `200` au lieu de `206`, le repli donne un fichier entier, sans collage, mais N3 reste non coché.

## Questions

Aucune question nouvelle. Aucune phrase nouvelle à l'écran.

Une remarque pour le coordinateur, sans changement : « Annuler » affiche toujours le message d'erreur habituel (`app.document.erreur`), comme avant ce correctif.

## État laissé

- État de la fonction, pour `suivi.md` : COU-05 → correctif N3 mobile codé et testé (110 tests verts), PR à relire. Recette sur téléphone écrite, pas jouée. N3 non coché : il attend #394 et un `206` vu sur téléphone.
- Chantier COU : le « Vu » (étapes 3 et 4 de COU-05) n'est pas dans ce lot.

## Reste à faire, dans l'ordre

1. Relecture de la PR par le coordinateur, qui relance les tests du mobile.
2. Jouer la recette ci-dessus, après la fusion de #394 ou sur un serveur de test qui la porte.
3. Cocher N3 seulement si le `206` a été vu pour les deux supports.
4. Pour Whissy : reprendre VIT-30 (`feat/vit-30-page-planification`, étapes 2 à 5), avec le prompt de reprise de sa fiche.

## Commandes

La branche est celle de Whissy, qui la pousse elle-même. La fusion dans `main` revient au chef.

```powershell
git -C "..\travaux-planner\cou-05-n3-reprise" push origin fix/cou-05-n3-reprise
gh pr create --repo Claude20022002/Planner --base main --head fix/cou-05-n3-reprise --title "COU-05 N3 : reprise des téléchargements sur le téléphone"
```

## Prompt de reprise

```text
Tu reprends COU-05 N3 mobile (reprendre un téléchargement coupé) du chantier COU, sur la branche
fix/cou-05-n3-reprise, dans le dossier ..\travaux-planner\cou-05-n3-reprise.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-de-cours/cou-05-n3-reprise.md et cette fiche
(docs/sessions/2026-12-06-fix-cou-05-n3-reprise.md), puis les commentaires de #396 et de la PR.
Fait : code et tests (58db5ea2), 110 tests verts, trois contre-épreuves, PR ouverte.
Reste : corriger ce que la relecture demande ; jouer la recette sur téléphone (fiche,
« Recette ») quand #394 tourne sur un serveur de test ; N3 coché seulement sur un vrai 206.
Questions en attente : aucune.
Règles : pas de code hors du plan validé ; aucune phrase nouvelle à l'écran ; questions
avant toute supposition ; fiche à jour en fin de session ; suivi.md non modifié ;
Whissy pousse sa branche, jamais main.
```
