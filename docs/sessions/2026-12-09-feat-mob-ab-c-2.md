# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (2)

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | MOB, bloc D du pilote (MOB-06 et MOB-03) ; test A/B/C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `f1009a8c` ; cette fiche est le commit suivant |

## Objectif de la session

Étape 1 du plan validé : protocole commun et index des skills, sans code d'application. Le code attend la section 0 de `comparaison-abc.md`, encore vide.

## Plan

[docs/conception/application/mob-ab-c-version-c.md](../conception/application/mob-ab-c-version-c.md), validé par le chef le 9 décembre 2026.

## Fait

Le message `2026-12-09-0039-mob-ab-c-taches.md` était déjà dans `entree/traites/`. La boîte `entree/` était vide.

| Commit | Qui | Contenu |
|---|---|---|
| `49dd071f` | session Claude | protocole, index `docs/plan/skills-mobile.md`, question 7 du plan |
| `0001e75d` | session Claude | deux appareils (iPhone 12 Pro et émulateur Android) |
| `3946b960` | session Claude | réponses 9, 10, 12, 13 et 14 ; section 0, état de départ de `main` |
| `f1009a8c` | agent de Cursor | journaux vides, un tableau par appareil ; codes d'avis P1 à P5 |

Aucun fichier de `mobile/` n'a été modifié. Aucun skill n'a été modifié. `docs/plan/suivi.md` n'a pas été modifié. La section 0 est vide : pas de retouche du code tant qu'elle l'est.

## Vérifié

- `node scripts/verifier-neutre.mjs` : conforme. Aucune suite Jest : pas de code.
- `docs/recette/comparaison-abc.md` : 138 lignes, CRLF, sans tabulation. La section 0 du commit `3946b960` est conservée.
- `docs/plan/skills-mobile.md` : 37 lignes, CRLF. Les skills retenus par la consigne y sont. Aucun skill n'a été édité.

## Écarts

- Les commits `49dd071f`, `0001e75d` et `3946b960` modifient le plan. La consigne de Cursor n'autorisait que les deux fichiers de l'étape 1. Cursor n'a pas touché le plan.
- Les réponses attribuées au chef (questions 7, 9, 10, 12, 13, 14) sont dans le plan. Elles ne sont pas dans la boîte de Cursor.
- Le § 9 du plan cite `expo-upgrade`. L'index ne le retient pas : la consigne de l'étape 1 ne le liste pas.

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 7 | Téléphone | iPhone 12 Pro et émulateur Android ; EP-3 final sur un vrai Android plus tard | écrite dans le plan |
| 8 | Identifiant | MOB-12, par le coordinateur | ouverte |
| 9 | Si C n'est pas retenue | PR séparées pour MOB-06 et MOB-03 | réponse dans le plan : oui |
| 10 | Avis | cinq majeurs, sans nom | réponse dans le plan |
| 11 | Protocole | le coordinateur valide `docs/recette/comparaison-abc.md` | ouverte |
| 12 | Fenêtre | 28 jours, une requête | réponse dans le plan |
| 13 | Moment | ouverture avec réseau, retour au premier plan après 15 min, jamais en tâche de fond | réponse dans le plan |
| 14 | Cache en clair | comme aujourd'hui | réponse dans le plan |
| 15 | Poids | APK du profil `preview` et octets du premier chargement du Tableau | ouverte ; le protocole suit cette proposition |
| 16 | Index | `docs/plan/skills-mobile.md` ; `expo-upgrade` hors index | ouverte, coordinateur |

## État laissé

- MOB-06 et MOB-03 : documents de l'étape 1 écrits, mesures vides, code non commencé. Branche `feat/mob-ab-c`.
- `suivi.md` non modifié : le coordinateur reporte l'état.

## Reste à faire, dans l'ordre

1. Le chef remplit la section 0 et les journaux de `main` (trois ouvertures à froid par appareil, APK, octets du premier Tableau).
2. Le coordinateur valide le protocole (question 11) et donne l'identifiant (question 8).
3. Étape 2, après ces deux points : `mobile/src/semaine/prechargement.js`, son test, et les petites modifications prévues. `semaine.jsx` n'est pas touché. Lire `conception-mobile` avant un écran, et `expo-data-fetching` avec `references/offline-and-cancellation.md` avant le préchargement.
4. Étape 3 seulement si une médiane d'ouverture sur un même appareil dépasse 2 s.
5. Étape 4 : parcours, avis, tableau A/B/C.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

La PR attend la section 0, les mesures de `main` et le visa du protocole.

## Prompt de reprise

```text
Tu reprends la version C de l'application mobile (test A/B/C), branche feat/mob-ab-c,
dossier ..\travaux-planner\mob-ab-c. Tu n'es pas la coordination.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
docs/conception/application/mob-ab-c-version-c.md,
docs/recette/comparaison-abc.md, docs/plan/skills-mobile.md
et docs/sessions/2026-12-09-feat-mob-ab-c-2.md.
Fait : plan validé ; protocole et index des skills ; journaux vides par appareil (f1009a8c).
Questions 7, 9, 10, 12, 13 et 14 ont une réponse dans le plan.
La section 0 de comparaison-abc.md est vide : aucun code tant qu'elle l'est.
Reste : le chef note l'état de main ; le coordinateur valide le protocole (question 11)
et donne l'identifiant (question 8, proposition MOB-12) ; question 15 encore ouverte.
Puis étape 2 (préchargement). Étape 3 seulement si l'ouverture dépasse 2 s sur un appareil.
Ne touche pas MOB-02, MOB-08, MOB-01, ADM-03 ni backend/tests.
Rien de réel dans le dépôt. node scripts/verifier-neutre.mjs doit passer.
Jamais git push. git add fichier par fichier. suivi.md non modifié.
Skills : conception-mobile avant un écran ; expo-data-fetching et
references/offline-and-cancellation.md avant le préchargement.
```
