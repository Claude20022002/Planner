# Session du 2026-12-22 · MOB-21 · `feat/mob-21-a2-a3-postuler-documents`

| | |
|---|---|
| Fait par | agent de Cursor (Grok 4.7) |
| Chantier | MOB · retours de la démo du 22 déc., tranche A |
| Dossier de travail | `..\travaux-planner\mob-21-a2-a3` |
| Dernier commit | celui de cette fiche ; avant elle `003e29e4` |

## Objectif de la session

Coder les lots A2 (Postuler, sans montant, sans offres gardées) et A3 (liste déroulante des documents) du plan MOB-21.

## Plan

[mob-21-retours-demo-hestim.md](../conception/application/mob-21-retours-demo-hestim.md), § 3 (questions 1, 8, 9) et § 4 (A2, A3). Tranche A visée par le coordinateur le 22 déc. après les réponses du chef.

## Fait

- `27ea1cd7` : retrait de `offresGardees.js` et de son test.
- `003e29e4` : `postuler.js`, carte et fiche avec « Postuler », plus de montant ni de filtre de gratification, champ « Document demandé » et `ChampListe.jsx`, tests.

## Vérifié

- Avant le code, les tests nouveaux ont échoué : `postuler.js` absent ; carte encore « Garder » et « Gratification 1 500 MAD » ; fiche encore « Garder » et « 1 500 MAD / mois » ; pas de phrase du service des stages ; filtres encore avec gratification ; pas de champ « Document demandé ».
- Jest mobile `--ci --maxWorkers=4 --forceExit` : 160 suites, 1240 tests, tous verts.
- `eslint src` : 0 erreur, 3 avertissements déjà présents sur `i18n.js`.
- `node scripts/verifier-neutre.mjs` : aucun nom d'école en dur.
- `node scripts/verifier-sensible.mjs` : aucun secret.
- Pas d'essai sur téléphone dans cette session. `suivi.md` non modifié.

## Écarts avec le plan

- L'objet du courriel est « Candidature : poste, entreprise ». La mission écrivait un tiret ; RI-60 et `quand.test.js` refusent ce tiret.
- Sans lien ni courriel, seule la fiche dit de s'adresser au service des stages, comme la mission. Le plan, question 1, parlait aussi de la carte.
- La clé des offres gardées s'efface à l'ouverture de la liste ou de la fiche, pas au démarrage global : le démarrage est hors des fichiers autorisés.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Faut-il aussi la phrase du service des stages sur la carte, comme la question 1 du plan ? | | ouverte, coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-21 → lots A2 et A3 codés sur `feat/mob-21-a2-a3-postuler-documents`, à relire. A1, A4, A5 et la tranche B restent à faire.
- Chantier MOB : suite de la tranche A (A5, A1, A4).

## Reste à faire, dans l'ordre

1. Relecture du coordinateur, puis le chef pousse et ouvre la PR.
2. Lots A5, A1, A4, chacun sur sa branche.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-21-a2-a3" push -u origin feat/mob-21-a2-a3-postuler-documents
gh pr create --base main --head feat/mob-21-a2-a3-postuler-documents --title "MOB-21 : Postuler et liste des documents" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-21 (mob-21-a2-a3) du chantier MOB, sur la branche feat/mob-21-a2-a3-postuler-documents,
dans le dossier ..\travaux-planner\mob-21-a2-a3.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-21-retours-demo-hestim.md et cette fiche
(docs/sessions/2026-12-22-feat-mob-21-a2-a3-postuler-documents.md).
Fait : lots A2 et A3 codés et testés (commits 27ea1cd7 et 003e29e4).
Reste : relecture, puis A5, A1, A4. Tranche B au chef.
Questions en attente : phrase du service des stages sur la carte, ou seulement sur la fiche.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
