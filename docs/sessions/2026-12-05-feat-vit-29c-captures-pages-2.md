# Session du 2026-12-05 · VIT-29c · `feat/vit-29c-captures-pages`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-29c-captures-pages` |
| Dernier commit | `dfc5bf11` |

## Objectif de la session

Reprendre le correctif CSP de VIT-29b (`assetsInlineLimit: 0`) et relancer les contrôles, en particulier le poids de `fr/applications/emploi-du-temps`.

## Plan

Message du coordinateur du 5 décembre, 19 h 03. Fusion de la branche locale `feat/vit-29b-captures`. Pas de modification hors de cette fusion et de cette fiche.

## Fait

- `dfc5bf11` : fusion de `feat/vit-29b-captures` (`84007a7e`). La config Vite, le test `images-data.rendu.cjs` et la fiche VIT-29b arrivent. Aucun conflit.

## Vérifié

- `npm run test:unit` depuis `vitrine/` : 178 verts, 1 ignoré.
- `npm run build` : 43 pages.
- `node --test "tests/*.rendu.cjs"` : 110 verts, dont « aucune image du site construit ne pointe vers data: ».
- `npm run test:poids` : échec. `fr/applications/emploi-du-temps/index.html` pèse 205 792 octets. Seuil 204 800. Dépassement : 992 octets. C'est la seule page au-dessus.
- `en/applications/emploi-du-temps/index.html` : 202 924 octets, sous le seuil.
- `/fr/` : 197 888 octets. `/en/` : 191 709 octets.
- `node scripts/verifier-neutre.mjs` depuis la racine : aucun nom d'école en dur.
- Le décodage Chromium sous Nginx n'a pas été relancé.

Avant cette fusion, la fiche du jour donnait 201 210 octets pour Emploi du temps en français, marge 3 590 octets. L'écart est de 4 582 octets, le même que sur VIT-29b (200 216 → 204 798).

## Écarts avec le plan

- EP-19 ne passe pas. `assetsInlineLimit: 0` sort aussi les feuilles de style de moins de 4 Ko, parce que `inlineStylesheets: 'auto'` suit ce seuil. Le HTML d'Emploi du temps maigrit, et chaque feuille est comptée à part. La marge de 3 590 octets ne couvre pas ces 4 582 octets.
- Le fichier du module n'est pas modifié : le message limite l'écriture à la config, au test et aux fiches. La config est arrivée par la fusion, sans autre édition.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Faut-il remettre les feuilles de style dans le HTML ? | Proposition : garder `assetsInlineLimit: 0` et passer `inlineStylesheets` à `always`. Les images restent des fichiers. Emploi du temps devrait revenir vers 201 210 octets. | en attente du coordinateur |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-29c, fusion CSP faite, EP-19 rouge sur Emploi du temps en français. Pas de push.
- Chantier VIT : `suivi.md` et `decisions.md` non modifiés.

## Reste à faire, dans l'ordre

1. Le coordinateur tranche la question 1.
2. Le chef pousse ensuite `feat/vit-29c-captures-pages` pour mettre à jour #374.
3. La capture de quiz attend le chef.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-29c-captures-pages" push -u origin feat/vit-29c-captures-pages
```

#374 est déjà ouverte. Le push la met à jour. Tant que la question 1 n'est pas tranchée, ce push laisse EP-19 rouge. Le push n'est pas lancé depuis cette session.

## Prompt de reprise

```text
Tu reprends VIT-29c (captures sur le socle, l'espace de cours et les annonces) du chantier VIT,
sur la branche feat/vit-29c-captures-pages, dans le dossier ..\travaux-planner\vit-29c-captures-pages.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-29-style-captures.md et cette fiche.
Fait : b4f3bb76, README (cf42bf08), fusion CSP dfc5bf11 (VIT-29b 2b41e8e0 et fiche 84007a7e).
assetsInlineLimit est à 0. Aucune image construite ne pointe vers data:.
EP-19 échoue : fr/applications/emploi-du-temps/index.html pèse 205 792 octets, seuil 204 800.
Avant la fusion : 201 210 octets, marge 3 590. /fr/ pèse 197 888, /en/ 191 709.
La cause : les feuilles de style de moins de 4 Ko ne sont plus dans le HTML.
Question 1 en attente : inlineStylesheets à always, sans revenir aux images data:.
Reste : la décision du coordinateur, puis le push du chef. La capture de quiz attend le chef.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
