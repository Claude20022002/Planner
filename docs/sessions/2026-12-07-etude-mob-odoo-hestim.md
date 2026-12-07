# Session du 2026-12-07 · MOB-ODOO · `etude/mob-odoo-hestim`

| | |
|---|---|
| Fait par | Claude (session Claude Code) |
| Chantier | MOB (étude hors chantier, demande du chef) |
| Dossier de travail | `..\travaux-planner\mob-odoo-hestim` |
| Dernier commit | voir `git log -1` de la branche |

## Objectif de la session

Préparer la démonstration de l'application mobile avec les données d'une école sous Odoo : contrat de données, exemples validables, chemin de test, correspondance Odoo, courriel.

## Plan

[docs/conception/application/mob-odoo-hestim.md](../conception/application/mob-odoo-hestim.md), validé par le chef le 7 déc. ; changement du même jour : les données du test viennent d'Odoo, pas de Planner (question 9 du plan).

## Fait

- Contrat : [data-contract.md](../data-contract.md) et 8 schémas dans [docs/schemas/](../schemas/).
- 11 exemples (nominal, limite, vide) et 6 exemples invalides dans [docs/samples/](../samples/).
- `scripts/validate-json.mjs` (sans dépendance), `scripts/serveur-demo-odoo.mjs`, tests `scripts/tests/contrat-odoo.test.mjs`.
- [odoo-mapping.md](../odoo-mapping.md) et [demo-ecole.md](../demo-ecole.md).

## Vérifié

- `node --test scripts/tests/contrat-odoo.test.mjs` : 8 réussis, 0 échec.
- `node scripts/validate-json.mjs --exemples` : 17 OK (11 conformes, 6 refus attendus).
- **Non vérifié** : l'application sur un téléphone contre le serveur de démonstration ; la CI.

## Écarts et limites

- Le plan prévoyait un chargeur dans la base de Planner ; remplacé par le serveur de démonstration (question 9).
- Aucune connaissance de l'instance Odoo de l'école : tout `odoo-mapping.md` est une hypothèse.
- La section « études » du plan reste à compléter par le coordinateur (registre 14 non relu).
- Date des alertes : l'app lit `createdAt`/`date_creation` ; à tester sur appareil.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Réunion, date limite de réponse, contact et canal sécurisé : placeholders du courriel à remplir par le chef | | ouverte |
| 2 | Engagements loi 09-08 / RGPD du courriel à faire valider (pas d'avis juridique) | | ouverte |

## État laissé

Branche locale, non poussée. `suivi.md` non modifié.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-odoo-hestim" push -u origin etude/mob-odoo-hestim
```

## Prompt de reprise

```text
Tu reprends MOB-ODOO sur etude/mob-odoo-hestim (dossier ..\travaux-planner\mob-odoo-hestim).
Contrat, schémas, exemples, validateur, serveur de démo et mapping Odoo sont faits ; tests 8/8.
Reste : essai sur téléphone (docs/demo-ecole.md), adaptateur Odoo → contrat dès réception de l'export de l'école,
compléter la section « études » du plan, relire le courriel avec le chef. Lis docs/sessions/2026-12-07-etude-mob-odoo-hestim.md. Pas de git push.
```
