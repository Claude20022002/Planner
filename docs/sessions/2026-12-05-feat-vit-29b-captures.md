# Session du 2026-12-05 · VIT-29b · `feat/vit-29b-captures`

| | |
|---|---|
| Fait par | agent de Cursor |
| Chantier | VIT |
| Dossier de travail | `..\travaux-planner\vit-29b-captures` |
| Dernier commit | `5712f3b6` |

## Objectif de la session

Étape 1 de VIT-29b : un script qui capture quatre écrans du supérieur sur l'API fictive, en français, en anglais et en arabe, et qui s'arrête si un écran manque.

## Plan

[vit-29-style-captures.md](../conception/vitrine/vit-29-style-captures.md), § 3 bis à 8, validé par le chef le 5 décembre. Fiche [vit-29b.md](../plan/missions/vit-29b.md).

## Fait

- `5712f3b6` : script de captures, test de la liste des écrans, 24 WebP.

## Vérifié

- `node --test vitrine/scripts/captures/ecrans-attendus.test.mjs` : 2 tests, 2 verts.
- `node vitrine/scripts/captures/prendre-superieur.mjs` : 12 écrans, deux largeurs, le script se termine sans erreur.
- Relecture des captures : école de démonstration, adresses `@example.test`, salles B204, B105 et C12, personnes fictives déjà utilisées pour VIT-25 (Camille Arden, Sami Solan, Inès Morel, Adam Keller, Noam Vidal, Lina Costa). Le QR code pointe vers `http://planner-apercu.test/presence?c=demonstration`.
- Poids des WebP en 1440 px : semaine 47 132, 44 472 et 40 440 octets. Séance non placée 63 842, 60 120 et 39 324 octets. Report 29 508, 28 182 et 23 808 octets. Appel 46 688, 43 542 et 37 004 octets. Ordre fr, en, ar.
- Poids en 720 px : semaine 14 098, 13 246 et 12 332 octets. Séance non placée 20 000, 18 804 et 13 564 octets. Report 9 712, 9 356 et 8 052 octets. Appel 19 804, 19 226 et 17 220 octets.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Les captures arabes ajoutent des libellés dans le navigateur, parce que l'application n'a pas de catalogue arabe. Les dates restent au format français, les jours de la grille restent en anglais. | | en attente |
| 2 | Les deux largeurs sont 1440 px et 720 px. | | en attente |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : VIT-29b, étape 1 faite, étape 2 non commencée.
- Chantier VIT : l'étape 2 attend le message qui annonce l'étape 1 de VIT-29a.

## Reste à faire, dans l'ordre

1. Attendre le message du coordinateur sur l'étape 1 de VIT-29a.
2. Accueil du supérieur, phrase qui se colore, captures dans le cadre, retrait des personnages 3D.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\vit-29b-captures" push -u origin feat/vit-29b-captures
gh pr create --base main --head feat/vit-29b-captures --title "VIT-29b : captures des écrans du supérieur" --fill
```

La pull request peut attendre l'étape 2. Le push n'est pas lancé depuis cette session.

## Prompt de reprise

```text
Tu reprends VIT-29b (captures dans l'ordinateur, accueil du supérieur) du chantier VIT,
sur la branche feat/vit-29b-captures, dans le dossier ..\travaux-planner\vit-29b-captures.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/vitrine/vit-29-style-captures.md et cette fiche.
Fait : étape 1, script prendre-superieur.mjs et 24 WebP (5712f3b6).
Reste : étape 2, après le message du coordinateur qui annonce l'étape 1 de VIT-29a.
Questions en attente : libellés arabes injectés, largeurs 1440 et 720.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
Ne pas modifier vitrine/src/components/socle/, fonctions/, illustrations/ ni pages/[lang]/faq.astro.
```
