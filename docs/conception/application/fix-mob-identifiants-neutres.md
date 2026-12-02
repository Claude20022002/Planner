# Identifiants neutres pour l'application mobile

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · hors chantier (correctif de neutralité, suite de M-12) |
| Branche | `fix/mob-identifiants-neutres` |
| Rédigé par | Codex, le 2026-11-30 (base `59a688d7`) ; **relecture Cursor**, le 2026-12-02 (base `origin/main` `c545a11e`) |
| **Validé** | en attente |

Statut **à viser par le chef**. Le correctif M-12 a neutralisé le nom affiché et les permissions ; il avait **conservé** slug, schéma et paquets de l'école pilote (`decisions.md`, M-12). MOB-11 (visé le 30 nov.) refuse les deep links et renvoie explicitement la correction de `scheme` / `com.hestim.planner` à **ce** plan court.

## 1. Objet et critère de « terminé »

Après visa et code :

1. `slug`, `scheme`, `android.package` et `ios.bundleIdentifier` ne portent plus le nom de l'école pilote.
2. `verifier-neutre` refuse une réintroduction de ces quatre valeurs (et du nom npm si Q6 = oui).
3. Les tests `cache.test.js` figent les **nouvelles** valeurs.
4. Aucune migration serveur. Les magasins / EAS : selon les réponses 3 à 5, contrôlés par le chef avant distribution.

## 2. Relevé (confirmé le 2 déc. 2026 sur `c545a11e`)

| Emplacement | Constat | Effet et proposition |
|---|---|---|
| `mobile/app.json:4` | Slug Expo `hestim-planner`. | Proposer `planner`, sous réserve de disponibilité dans le compte Expo. |
| `mobile/app.json:8` | Schéma `hestim`. Aucune URL `hestim://` dans les sources suivies. MOB-11 colle le lien web : **pas** de dépendance au schéma pour le reset. | Proposer `planner`. Nouvelle compilation native. |
| `mobile/app.json:12,28` | `android.package` et `ios.bundleIdentifier` = `com.hestim.planner`. | Même DNS inversé sur les deux plateformes, domaine confirmé par le chef. Nouvelle app = autre installation (reconnexion, push à refaire). |
| `mobile/eas.json:17,23` et `mobile/src/config.js` | Preview et production : `https://planner.hestim.ma`. | Voir Q5. Les quatre identifiants Expo ne sont pas dans `eas.json`. |
| Config native | Pas de `mobile/android` ni `mobile/ios` suivis. | Après visa : générer en copie jetable et contrôler `applicationId` / `CFBundleURLTypes`. |
| `mobile/__tests__/cache.test.js:19–22` | Figent slug, scheme et paquets historiques. | Remplacer par les valeurs visées. |
| `mobile/package.json` / lock | Nom npm `hestim-planner-mobile`. | Proposer `planner-mobile` (Q6). |
| `mobile/README.md:1` | Titre « HESTIM Planner — … ». | Proposer « Planner — application mobile étudiant » (Q6). |
| `scripts/verifier-neutre.mjs` | Lit `app.json` mais le motif global laisse passer les minuscules techniques. Exception `IntroLogo.jsx` inchangée. | Contrôle **explicite** des quatre champs + nom npm ; message par champ. |

### Hors périmètre de ce lot (à trancher ou laisser)

| Emplacement | Constat | Proposition |
|---|---|---|
| Clés SecureStore / AsyncStorage (`hestim.jeton_*`, `hestim.theme`, `hestim.langue`, …) | Toujours préfixées `hestim.` | **Q7** : les renommer en `planner.` dans le même lot (comme M-12 pour le cache), sans migrer les anciennes clés, **ou** les laisser (autre correctif). |
| Protocole ClassQuiz (`hestim` dans `join_game`, événements `hestim_sortie` / `hestim_capture`) | Contrat avec le fork ClassQuiz | **Laisser** tant que ClassQuiz tourne (sortie = QJE-06). |
| `IntroLogo.jsx` (`ECOLE_DU_LOGO = 'HESTIM'`) | Exception neutre déjà écrite | **Laisser**. |
| Commentaire `BoutonEspaces.jsx` (« espaces HESTIM ») | Commentaire seul | Corriger le commentaire dans le lot si on touche au guide (cosmétiqué). |

Magasins : un autre `applicationId` Android = autre application ; iOS idem après premier upload. [Android](https://developer.android.com/build/configure-app-module) · [Apple](https://developer.apple.com/documentation/xcode/changing-the-bundle-identifier) · [Expo app.json](https://docs.expo.dev/versions/latest/config/app/)

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Domaine pour Android / iOS ? | Confirmer le domaine détenu ; DNS inversé + `.planner` sur les deux plateformes. | | oui |
| 2 | Slug et schéma ? | `planner` pour les deux (compte Expo + essai de lien). | | oui |
| 3 | Moment et ordre de bascule ? | Relever comptes / liens / APK pilotes, puis les **quatre** changements ensemble **avant** le 1er upload magasin. Si le domaine tarde : slug + schéma d'abord. | | oui |
| 4 | Installations ou fiches déjà existantes ? | Relevé APK, pistes Play, uploads Apple, liens distribués. Si seuls APK pilotes : prévenir réinstall + reconnexion (+ lots d'appel hors ligne). | | oui |
| 5 | Compte Expo et URL des profils EAS ? | Preview → serveur pilote ; URL prod approuvée avant build magasin ; procédure dans le guide. | | oui |
| 6 | Nom npm + titre du README ? | `planner-mobile` et « Planner — application mobile étudiant » dans le même lot. | | non |
| 7 | Clés locales `hestim.*` (SecureStore / AsyncStorage) ? | Les renommer en `planner.*` dans ce lot, **sans** migrer (comme le cache M-12) ; session perdue une fois, acceptable pour le pilote. | | oui |
| 8 | Protocole ClassQuiz (`hestim` / `hestim_sortie`) ? | **Ne pas toucher** jusqu'à QJE-06. | | non |

## 4. Solution (après visa)

1. Mettre à jour `mobile/app.json` (slug, scheme, package, bundleIdentifier) selon Q1–Q2.
2. Mettre à jour tests, README, package.json/lock selon Q6 ; clés locales selon Q7.
3. Étendre `scripts/verifier-neutre.mjs` : échec ciblé si l'une des anciennes valeurs revient dans les champs contrôlés.
4. Ne pas toucher ClassQuiz ni `IntroLogo`.
5. Le chef valide EAS / signatures / URL avant toute distribution.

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
