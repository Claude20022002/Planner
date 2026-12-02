# Identifiants neutres pour l'application mobile

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · hors chantier (correctif de neutralité, suite de M-12) |
| Branche | `fix/mob-identifiants-neutres` |
| Rédigé par | Codex, le 2026-11-30 (base `59a688d7`) ; **relecture Cursor**, le 2026-12-02 (base `origin/main` `c545a11e`) |
| **Validé** | par Claude20022002 le 2026-12-02 ; propositions retenues, adaptées au nom **Iplanner** (identifiants techniques `iplanner`) ; Q1 (domaine exact) et Q9–Q10 (orthographe affichée, portée du `name`) ci-dessous avant le code des paquets |

Le correctif M-12 a neutralisé le nom affiché et les permissions ; il avait **conservé** slug, schéma et paquets de l'école pilote (`decisions.md`, M-12). MOB-11 (visé le 30 nov.) refuse les deep links et renvoie la correction de `scheme` / `com.hestim.planner` à **ce** plan. **Décision du chef du 2 déc.** : le nom du produit **va devenir Iplanner** (remplace « Planner » pour les nouveaux identifiants de ce lot ; le renommage global hors mobile reste un plan à part sauf Q10).

## 1. Objet et critère de « terminé »

Après visa et code :

1. `slug`, `scheme`, `android.package` et `ios.bundleIdentifier` ne portent plus le nom de l'école pilote.
2. `verifier-neutre` refuse une réintroduction de ces quatre valeurs (et du nom npm si Q6 = oui).
3. Les tests `cache.test.js` figent les **nouvelles** valeurs.
4. Aucune migration serveur. Les magasins / EAS : selon les réponses 3 à 5, contrôlés par le chef avant distribution.

## 2. Relevé (confirmé le 2 déc. 2026 sur `c545a11e`)

| Emplacement | Constat | Effet et proposition |
|---|---|---|
| `mobile/app.json:4` | Slug Expo `hestim-planner`. | **Retenu** : `iplanner` (disponibilité compte Expo à vérifier). |
| `mobile/app.json:8` | Schéma `hestim`. Aucune URL `hestim://` dans les sources suivies. MOB-11 colle le lien web : **pas** de dépendance au schéma pour le reset. | **Retenu** : `iplanner`. Nouvelle compilation native. |
| `mobile/app.json:12,28` | `android.package` et `ios.bundleIdentifier` = `com.hestim.planner`. | DNS inversé du domaine (Q1) + `.iplanner` sur les deux plateformes. Nouvelle app = autre installation. |
| `mobile/eas.json:17,23` et `mobile/src/config.js` | Preview et production : `https://planner.hestim.ma`. | Voir Q5. Les quatre identifiants Expo ne sont pas dans `eas.json`. |
| Config native | Pas de `mobile/android` ni `mobile/ios` suivis. | Après visa : générer en copie jetable et contrôler `applicationId` / `CFBundleURLTypes`. |
| `mobile/__tests__/cache.test.js:19–22` | Figent slug, scheme et paquets historiques. | Remplacer par les valeurs visées. |
| `mobile/package.json` / lock | Nom npm `hestim-planner-mobile`. | **Retenu** : `iplanner-mobile` (Q6). |
| `mobile/README.md:1` | Titre « HESTIM Planner — … ». | **Retenu** : « Iplanner — application mobile étudiant » (Q6), sous réserve de Q9. |
| `scripts/verifier-neutre.mjs` | Lit `app.json` mais le motif global laisse passer les minuscules techniques. Exception `IntroLogo.jsx` inchangée. | Contrôle **explicite** des quatre champs + nom npm ; message par champ. |

### Hors périmètre de ce lot (à trancher ou laisser)

| Emplacement | Constat | Proposition |
|---|---|---|
| Clés SecureStore / AsyncStorage (`hestim.jeton_*`, `hestim.theme`, `hestim.langue`, …) | Toujours préfixées `hestim.` | **Retenu (Q7)** : les renommer en `iplanner.` dans ce lot, sans migrer. |
| `mobile/app.json` `name` + textes de permission | Aujourd’hui « Planner » (M-12). | **Q10** : passer à « Iplanner » dans ce lot, ou garder « Planner » jusqu’au plan de renommage produit global. |
| Protocole ClassQuiz (`hestim` dans `join_game`, événements `hestim_sortie` / `hestim_capture`) | Contrat avec le fork ClassQuiz | **Laisser** tant que ClassQuiz tourne (sortie = QJE-06). |
| `IntroLogo.jsx` (`ECOLE_DU_LOGO = 'HESTIM'`) | Exception neutre déjà écrite | **Laisser**. |
| Commentaire `BoutonEspaces.jsx` (« espaces HESTIM ») | Commentaire seul | Corriger le commentaire dans le lot si on touche au guide (cosmétiqué). |

Magasins : un autre `applicationId` Android = autre application ; iOS idem après premier upload. [Android](https://developer.android.com/build/configure-app-module) · [Apple](https://developer.apple.com/documentation/xcode/changing-the-bundle-identifier) · [Expo app.json](https://docs.expo.dev/versions/latest/config/app/)

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Domaine pour Android / iOS ? | Domaine détenu ; DNS inversé + `.iplanner`. | **partiel** : suffixe `.iplanner` retenu ; **domaine exact encore à donner** | oui |
| 2 | Slug et schéma ? | `iplanner` / `iplanner`. | **selon proposition adaptée Iplanner** | oui |
| 3 | Moment et ordre de bascule ? | Quatre changements ensemble avant 1er upload ; si domaine tarde : slug + schéma d'abord. | **selon proposition** | oui |
| 4 | Installations ou fiches déjà existantes ? | Relevé ; si pilotes seulement → prévenir réinstall. | **selon proposition** | oui |
| 5 | Compte Expo et URL des profils EAS ? | Preview = pilote ; URL prod avant build magasin. | **selon proposition** | oui |
| 6 | Nom npm + titre du README ? | `iplanner-mobile` et « Iplanner — application mobile étudiant ». | **selon proposition adaptée Iplanner** | non |
| 7 | Clés locales `hestim.*` ? | Renommer en `iplanner.*` sans migrer. | **selon proposition adaptée Iplanner** | oui |
| 8 | Protocole ClassQuiz ? | Ne pas toucher jusqu'à QJE-06. | **selon proposition** | non |
| 9 | Orthographe affichée exacte ? | **Iplanner** (comme écrit le 2 déc.), technique toujours `iplanner` en minuscules. | | oui |
| 10 | `name` + permissions dans `app.json` ? | Passer à « Iplanner » **dans ce lot** (permissions : « Iplanner … ») ; le reste du dépôt (README racine, vitrine, PRODUCT.md, décision du 5 nov.) = **plan de renommage produit** à part. | | oui |

## 4. Solution (après visa)

1. `mobile/app.json` : slug/scheme `iplanner` ; paquets `com.<domaine>.iplanner` (Q1) ; `name` / permissions selon Q10.
2. Tests, README, package.json/lock (`iplanner-mobile`) ; clés locales `iplanner.*` (Q7).
3. `scripts/verifier-neutre.mjs` : échec ciblé si `hestim-planner`, `hestim` (schéma), `com.hestim.planner` ou l'ancien nom npm reviennent.
4. Ne pas toucher ClassQuiz ni `IntroLogo`. Pas de renommage global hors périmètre mobile (sauf Q10 dans `app.json`).
5. Si Q1 n'est pas encore tranché : committer d'abord slug, schéma, npm, README, clés (ordre Q3) ; paquets dans un commit suivant dès que le domaine est connu.
6. Le chef valide EAS / signatures / URL avant toute distribution.

```mermaid
flowchart LR
  M12[M-12 nom affiché] --> Plan[Ce plan]
  MOB11[MOB-11 coller le lien] -.->|pas de deep link| Plan
  Plan --> Visa{Visa chef}
  Visa -->|oui| Code[Code local]
  Code --> Chef[Chef : EAS / magasins]
```

## 5. Fichiers créés ou modifiés (après visa)

| Fichier | Action |
|---|---|
| `mobile/app.json` | slug, scheme, package, bundleIdentifier |
| `mobile/package.json`, `mobile/package-lock.json` | nom npm si Q6 |
| `mobile/README.md` | titre / guide si Q6 |
| `mobile/src/auth/stockage.js` et autres clés `hestim.*` | si Q7 = oui |
| `mobile/__tests__/cache.test.js` (+ tests clés si Q7) | nouvelles valeurs |
| `scripts/verifier-neutre.mjs` | contrôles ciblés |
| `mobile/eas.json` | seulement si Q5 change les URL |
| Fiche de session + ligne d'état module MOB | après code |

Aucun `docs/plan/suivi.md`. Aucune migration.

## 6. Vérification après visa

- Tests mobiles ciblés ; `node scripts/verifier-neutre.mjs` vert ; réintroduction d'une ancienne valeur → échec ciblé.
- Config Expo résolue + natives générées (copie jetable).
- Ancienne et nouvelle install distinctes si APK pilotes existent.
- Chef : comptes EAS, signatures, notifications, serveur cible.

## 7. Lien MOB-11

MOB-11 vise « coller le lien » **sans** deep link, précisément parce que `scheme` / paquets portent encore HESTIM. Ce plan les neutralise ; il **n'introduit pas** d'App Link. Si plus tard on veut des deep links, ce sera un autre plan, sur le schéma déjà neutre.
