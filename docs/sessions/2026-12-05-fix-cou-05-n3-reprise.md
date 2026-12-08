# Session du 2026-12-05 · COU-05-N3 · `fix/cou-05-n3-reprise`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | COU |
| Dossier de travail | `..\travaux-planner\cou-05-n3` |
| Dernier commit | `347c3a72` (le plan) ; cette fiche est le commit suivant |

## Objectif de la session

Écrire le plan court de la reprise des téléchargements (N3), seul, puis s'arrêter avant tout code. Mission du coordinateur du 5 décembre, 22 h 32.

## Plan

[COU-05-N3 · Reprise des téléchargements](../conception/espace-de-cours/cou-05-n3-reprise.md), en attente de validation. Cause : sur le téléphone, une coupure efface le morceau déjà reçu. Le site laisse le navigateur gérer une adresse signée qui expire.

## Fait

- `347c3a72` ajoute le plan seul, sur la base `27db1089`. Aucun code de produit.

## Vérifié

- Lecture du code mobile, du chemin web, de la route d'ouverture, de l'enregistrement de `taille`, et du paquet `expo-file-system` 57.0.7 (même version que `mobile/package-lock.json`).
- `createDownloadResumable` lève une erreur depuis l'entrée principale. `savable()` existe sur `DownloadTask` et dans `expo-file-system/legacy`. Ni l'un ni l'autre ne vérifie `206` et `Content-Range` sur une adresse signée neuve. Le détail est dans le plan, § 2.
- `git diff --cached --check` : rien à signaler. Aucun test de produit : le code n'est pas commencé. `suivi.md` n'a pas été modifié.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Reprise écrite par l'application, sans `savable()` | Proposition du plan | en attente |
| 2 | « Annuler » efface le morceau, une coupure le garde | Proposition du plan | en attente |
| 3 | Le site ne reprend pas, et aucune phrase nouvelle | Proposition du plan | en attente |
| 4 | Même fichier : `ETag` si on l'a, sinon la plage et la taille | Proposition du plan | en attente |
| 5 | La fonction commune reprend aussi un document de la Bibliothèque | Proposition du plan | en attente |
| 6 | Sans `206` réel, N3 n'est pas coché | Proposition du plan | en attente pour cocher N3 |
| 7 | Le deuxième `ouvrir` ne crée pas un second « Vu » | Contrat déjà visé (réponse 2). À confirmer sur l'étape 3 | en attente de la relecture serveur |

## État laissé

- COU-05 → plan du correctif N3 écrit, en attente de validation. Code non commencé. L'étape 3 serveur et l'étape 4 du « Vu » ne sont pas dans ce lot.
- Chantier COU : ouvert d'après les fiches du 5 décembre. `suivi.md` de cette branche n'a pas été touché.

## Reste à faire, dans l'ordre

1. Le coordinateur valide le plan, ou le porte au chef pour les questions 3 et 6.
2. Après le « validé » : `reprise.js`, son test, puis `fichiers.js` et la fiche document.
3. Recette sur téléphone et sur le site, par le chef ou Whissy.
4. Tailles manquantes et preuve `Range` : après la relecture de l'étape 3 de Codex, mission à part.

## Commandes pour le chef de projet

Depuis `..\travaux-planner\cou-05-n3`, quand le plan doit être publié. Le code n'est pas commencé : une PR maintenant ne contiendrait que ce plan et cette fiche.

```powershell
git -C "..\travaux-planner\cou-05-n3" push -u origin fix/cou-05-n3-reprise
gh pr create --base main --head fix/cou-05-n3-reprise --title "COU-05 N3 : reprise des téléchargements des supports" --fill
```

## Prompt de reprise

```text
Tu reprends COU-05-N3 (cou-05-n3) du chantier COU, sur la branche fix/cou-05-n3-reprise,
dans le dossier ..\travaux-planner\cou-05-n3.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/espace-de-cours/cou-05-n3-reprise.md
et cette fiche (docs/sessions/2026-12-05-fix-cou-05-n3-reprise.md).
Fait : plan court commité (347c3a72), aucun code.
Reste : attendre le « validé », puis le code mobile du plan (reprise.js, fichiers.js,
document/[id].jsx, test). Pas de backend ni de frontend sans accord.
Questions en attente : les sept du plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
