# Session du 2026-12-08 · VIT-31 · `feat/vit-31-ouverture-accueil`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-31-ouverture-accueil` |
| Dernier commit | `f4c146f7` (le commit de cette fiche suit) |

## Objectif de la session

Écrire le plan court de VIT-31 et s'arrêter. Le coordinateur le valide. Les phrases vont au chef. Aucun code.

## Plan

[docs/conception/vitrine/vit-31-ouverture-accueil.md](../conception/vitrine/vit-31-ouverture-accueil.md), commit `f4c146f7`.

Ordre proposé : surtitre, titre court, une phrase, « Demander une démonstration », « Voir la démonstration » vers la page du module (`pageModule('emploiDuTemps')`), capture `semaine-groupe` en grand dans le cadre. La ligne des rôles passe dans une section juste après. Pas de chiffre. Le prop `empilee` de `OuverturePage` reste faux pour les autres pages.

## Fait

- `f4c146f7` — VIT-31 : plan de l'ouverture de l'accueil, avant tout code.
- La fiche et la ligne VIT-31 du fichier du module suivent dans le commit d'après.

## Vérifié

Aucun test du site : l'étape 1 interdit le code. `node scripts/verifier-neutre.mjs` : aucun nom d'école écrit en dur, 7 exceptions déjà justifiées. `docs/plan/suivi.md` et `docs/plan/decisions.md` non modifiés. Pas de push.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Phrases du § 4.2 | | au chef |
| 2 | Second lien vers la page du module | | au coordinateur, avec le plan |
| 3 | Aucun chiffre de transition | | au coordinateur, avec le plan |
| 4 | Le logo quitte cette section | | au coordinateur, non bloquant |
| 5 | Ligne des rôles dans une section neuve, avant Applications | | au coordinateur, non bloquant |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-31 → plan écrit, en attente du coordinateur ; phrases en attente du chef ; pas de code
- Chantier VIT : rouvert par le chef le 8 déc. pour cette seule fonction

## Reste à faire, dans l'ordre

1. Validation du plan par le coordinateur, et des phrases par le chef.
2. Le code du § 5, les tests du § 8, les captures de la page entière à 1 440 px et 390 px, la fiche mise à jour.

## Commandes pour le chef de projet

À lancer quand le plan est validé et le code fait. Pas avant : la fonction n'est pas prête à relire.

```powershell
git -C "..\travaux-planner\vit-31-ouverture-accueil" push -u origin feat/vit-31-ouverture-accueil
gh pr create --base main --head feat/vit-31-ouverture-accueil --title "VIT-31 : ouverture de l'accueil" --fill
```

## Prompt de reprise

```text
Tu reprends VIT-31 (vit-31-ouverture-accueil) du chantier VIT, sur la branche feat/vit-31-ouverture-accueil,
dans le dossier ..\travaux-planner\vit-31-ouverture-accueil.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-31-ouverture-accueil.md et cette fiche
(docs/sessions/2026-12-08-feat-vit-31-ouverture-accueil.md).
Fait : plan court commité (f4c146f7). Aucun code.
Reste : attendre le « validé » du coordinateur et les phrases du chef, puis le code du § 5,
les tests du § 8, les deux captures de la page entière.
Questions en attente : phrases (chef) ; second lien, absence de chiffre, logo, place des rôles (coordinateur).
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
