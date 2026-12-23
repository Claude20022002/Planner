# Session du 2026-12-04 · VIT-27 · `feat/vit-27-modules-vendus`

| | |
|---|---|
| Fait par | Codex |
| Chantier | VIT, phase de conception demandée par le chef le 4 décembre |
| Dossier de travail | `..\travaux-planner\vit-27-modules-vendus` |
| Dernier commit de conception | `78ce743b`, suivi de cette fiche |

## Objectif et plan

Concevoir les quinze fiches des modules vendus et la présentation des actions incluses dans le socle. Le [plan VIT-27](../conception/vitrine/vit-27-modules-vendus.md) est prêt à relire. Le visa du chef sur le parcours v3 (`5a88e1e5`) et les propositions de l'audit (`7e7c86d5`) est consigné dans la coordination `c7b286a4`. Le visa de la conception VIT-27 reste à recevoir.

## Fait

- `78ce743b` décrit les textes français par rôle, les badges et les preuves, les adresses et les renvois, les surfaces à mettre à jour et les tests de la phase (b). Il indique où conserver les démonstrations VIT-25, les poses VIT-26 et le bloc d'équipement VIT-20d.
- La fiche est le second commit. La phase (a) n'a touché qu'à ces deux documents.

## Vérifié

- 15 fiches dans l'ordre du parcours, 34 lignes « Disponible » et 82 « Bientôt » dans les matrices des fiches et du socle. Les 50 chemins de preuve cités par les lignes « Disponible » sont suivis par Git et leurs références de lignes sont dans les bornes des fichiers. Les renvois couvrent 12 anciennes adresses par langue et les 10 questions du plan sont numérotées.
- Les 24 tests ciblés existants de « Bientôt », de l'équipement, du contenu et des correctifs de la vitrine passent. Suite unitaire complète de la base, 168 réussites sur 171, 1 ignoré et 2 échecs de chargement dus à l'absence locale d'Astro et de Vite. Aucun rendu ni poids de la future vitrine n'a été mesuré.

## Questions

Le tableau du [plan](../conception/vitrine/vit-27-modules-vendus.md#3-questions-au-chef) regroupe les dix propositions à viser. La Bibliothèque partagée est vendue selon le parcours v3 et absente de la liste fermée des quinze de la mission. Le plan propose de garder les quinze, de documenter les supports inclus et de traiter l'offre Bibliothèque dans son lot. Confirmer aussi la nouvelle adresse de Planification, les états de l'offre et la publication FR/EN avec AR construit et non indexé. Sur la base, FR et EN seuls sont construits, malgré la présence des fichiers AR.

## État laissé

- VIT-27 → conception rédigée, en attente de relecture par le coordinateur puis de visa par le chef. Le suivi de la base ne liste pas VIT comme chantier ouvert. La mission demande la phase (a) et prévoit une consigne distincte pour la phase (b).
- Le Git partagé a refusé la création de `index.lock`. Les deux commits sont livrés sur la branche de mission via le clone local `..\vit-27-modules-vendus-livraison` et le bundle dans la boîte de sortie, avec `25a3794a` comme base. Les deux fichiers sont aussi présents dans le dossier de travail.

## Reste à faire, dans l'ordre

1. Importer et relire le bundle. Soumettre les questions et les formulations françaises au chef.
2. Consigner le visa et les réponses. Reprendre la phase (b) après réception de la consigne et de son périmètre.
3. Livrer et vérifier les fiches, le socle, les renvois et les surfaces de navigation selon le plan visé.

## Commandes pour le chef de projet

Depuis `..\travaux-planner\vit-27-modules-vendus`, sur la branche de mission, si le bundle n'a pas déjà été intégré par le coordinateur.

```powershell
$bundleVit27 = '..\boites\codex\sortie\2026-12-04-vit-27-modules-vendus-plan.bundle'
git bundle verify $bundleVit27
git fetch $bundleVit27 refs/heads/feat/vit-27-modules-vendus
git merge --ff-only FETCH_HEAD
```

Si le coordinateur a classé le bundle, utiliser le même fichier dans `sortie\traites\`. Les commandes suivantes sont celles du chef, lorsqu'il décide d'ouvrir la PR.

```powershell
git push -u origin feat/vit-27-modules-vendus
gh pr create --base main --head feat/vit-27-modules-vendus --title 'VIT-27 : présenter les modules vendus et les actions par rôle' --fill
```

## Prompt de reprise

```text
Tu reprends VIT-27 sur feat/vit-27-modules-vendus dans
..\travaux-planner\vit-27-modules-vendus.
Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la boîte Codex,
docs/conception/vitrine/vit-27-modules-vendus.md et cette fiche.
Le plan (78ce743b) couvre quinze fiches, l'offre incluse, les textes
français, les preuves et le maintien des médias. Le bundle est dans
..\boites\codex\sortie\2026-12-04-vit-27-modules-vendus-plan.bundle.
Reste la relecture, les dix réponses et le visa du chef, puis une
consigne de phase (b). Vérifie à nouveau les états contre la base de
livraison. Garde le périmètre écrit et laisse suivi.md au coordinateur.
Commite en local sur la branche de mission.
```
