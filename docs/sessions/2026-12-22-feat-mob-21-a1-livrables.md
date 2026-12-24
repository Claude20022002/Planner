# Session du 2026-12-22 · MOB-21 A1 · `feat/mob-21-a1-livrables`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | D, application mobile |
| Dossier de travail | `..\travaux-planner\mob-21-a1` |
| Dernier commit | `67c6ba25` |

## Objectif de la session

Permettre à l'étudiant de déposer ou de remplacer son rendu de projet depuis le téléphone, sur la route déjà en place (`PUT …/jalons/:jalon/mon-rendu`).

## Plan

[docs/conception/application/mob-21-retours-demo-hestim.md](../conception/application/mob-21-retours-demo-hestim.md), § 2 (R2), § 4 (A1), § 5, § 7, § 7 ter (B) et § 8. Tranche A visée par le coordinateur le 22 déc. à 21 h 16.

## Fait

- `67c6ba25` : `mobile/src/projets/depot.js` (choix, ETag, envoi), fiche `projet/[id].jsx`, textes fr et en, tests, `MOB-application.md`.

## Vérifié

- Avant le code : `projets-depot.test.js` ne trouvait pas `../src/projets/depot`.
- Mutation : sans `If-None-Match: *`, le test « premier dépôt » échoue (`Expected: "*"`, `Received: undefined`). Code rétabli.
- Suite Jest du mobile (`--ci --maxWorkers=4 --forceExit`) : 159 suites, 1244 tests, tous verts.
- `eslint src` : 0 erreur, 3 avertissements déjà présents sur `i18n.js`.
- `verifier-neutre` et `verifier-sensible` : verts.
- Pas d'essai sur téléphone. Pas de mesure EP-3. `suivi.md` non modifié.

### Grille des 14 questions

1. Oui. Chaque jalon a son bouton de dépôt ; le reste de la fiche ne change pas.
2. Sans objet au clavier matériel : l'écran se parcourt au toucher, chaque bouton a un nom.
3. Pas de parcours axe-core sur cet écran mobile.
4. Oui. Les boutons sont nommés ; l'état hors ligne est écrit, pas seulement grisé.
5. Oui. Les boutons ont `min-h-12` (48 px).
6. Sans objet : aucun glisser.
7. Oui. Enlever un fichier choisi n'exige pas de confirmation ; le remplacement est un nouvel envoi.
8. Oui. Chargement, échec, projet introuvable et fiche restent distincts.
9. Oui. 403, 412, 413, 415, 428, réseau coupé : une phrase dit quoi faire ; le fichier choisi reste pour relancer.
10. Oui. Textes fr et en dans `projets/textes.js`, sans code HTTP. L'arabe du mobile attend, décision du 22 déc.
11. L'envoi n'affiche pas encore de pourcentage ni « Arrêter ». Un fichier de 20 Mio peut dépasser 10 s (RI-35).
12. Oui. Une colonne, rien au survol. Pas d'essai à 200 %.
13. Oui. Pas de propriété gauche ou droite dans le diff.
14. Pas de mesure de temps ni de poids dans cette session.

## Écarts

- `lire.js` n'expose pas `type_livrable`. `depot.js` relit la fiche brute par `planner` pour connaître le type, sans modifier `lire.js` (hors fichiers du § 5).
- `justificatifs/depot.js` n'est pas modifié. Le choix de document (DOCX, PPTX, 20 Mio) est dans `depot.js` ; photo et galerie réutilisent `prendrePhoto` et `choisirPhoto`.
- Pas de barre de progression ni de bouton « Arrêter » : le plan A1 ne les demande pas. RI-35 reste à traiter si le coordinateur le veut dans ce lot.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Faut-il ajouter la progression et « Arrêter » pour un envoi de plus de 10 s (RI-35) dans ce lot ? | Proposition : oui, dans `depot.js` et la fiche, sans autre fichier. | en attente du coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-21 A1 → codé, relecture attendue
- Chantier D : le lot A1 attend la relecture ; A4 ensuite selon le plan

## Reste à faire, dans l'ordre

1. Relecture du coordinateur.
2. Push et PR par le chef.
3. Essai du chef sur le téléphone avec les comptes fictifs.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-21-a1" push -u origin feat/mob-21-a1-livrables
gh pr create --base main --head feat/mob-21-a1-livrables --title "MOB-21 A1 : déposer son rendu de projet depuis le téléphone" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-21 A1 (livrables) du chantier D, sur la branche feat/mob-21-a1-livrables,
dans le dossier ..\travaux-planner\mob-21-a1.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-21-retours-demo-hestim.md et cette fiche
(docs/sessions/2026-12-22-feat-mob-21-a1-livrables.md).
Fait : dépôt et remplacement du rendu sur la fiche projet (commit 67c6ba25), tests verts.
Reste : relecture du coordinateur ; question 1 (progression et Arrêter, RI-35) ; push et PR par le chef.
Questions en attente : faut-il la progression d'envoi dans ce lot ?
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
