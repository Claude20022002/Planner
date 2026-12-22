# Session du 2026-12-18 · MOB-16 · `doc/mob-16-prof-mobile`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, bloc D |
| Dossier de travail | `..\travaux-planner\mob-16-plan` |
| Dernier commit | `bf700917`, base `origin/main` |

## Objectif de la session

Comparer les gestes de l’enseignant dans Classroom et Moodle aux parcours de Planner et remettre au chef le plan court de l’espace enseignant sur téléphone.

## Plan

[MOB-16 · L’espace de cours de l’enseignant sur téléphone](../conception/application/mob-16-prof-mobile.md), en attente du visa du chef.

## Fait

- Sept fonctions comparées, avec les sources de Classroom et Moodle et les références du dépôt. Le plan mis à jour après l’essai Android du chef (`27765403`) découpe les futures livraisons en neuf lots. Il décrit la feuille Applications, le Scanner enseignant et les actions sur la carte de séance, avec les contrats et conditions de disponibilité par action.
- Relevé du site et du serveur sur `bf700917` et du mobile sur `c56df10c`. Cette tête mobile contient #544 et #545. `GET /api/enseignants/mes-classes` existe. Les réponses de chaque route métier doivent confirmer les droits avant l’intégration mobile.
- Plan et fiche rédigés. L’index du worktree a refusé `git add` avec `index.lock: Permission denied`. La mission confie la reprise des commits au coordinateur dans ce cas. Aucun commit MOB-16 n’a été créé.

## Vérifié

- 69 références `fichier:ligne` vers les deux révisions et quatre liens locaux du plan contrôlés, aucune erreur. Le comparatif s’appuie sur les aides officielles des deux produits.
- Vérification d’espacement des deux documents et application des règles de `verifier-sensible` sur leurs fichiers de travail. Le crochet Git pourra vérifier l’index lorsque les fichiers seront ajoutés.
- Zéro test applicatif exécuté. La retouche est documentaire. Les tests et la recette sur téléphone sont détaillés au § 8 du plan.

## Questions

Les dix questions du [§ 3 du plan](../conception/application/mob-16-prof-mobile.md#3-questions-et-réponses) attendent le chef. Elles couvrent la navigation, le ciblage des annonces, les interrupteurs de devoirs, la publication d’une note, le hors réseau, le Studio, les appareils de recette, l’usage du Scanner, la portée d’une absence déclarée et les destinataires d’un avis de retard.

## État laissé

- MOB-16 → conception remise pour visa, plan et fiche à commiter localement par le coordinateur.
- Bloc D → le relevé s’appuie sur MOB-02 et renvoie à Alexis pour l’intégration et la recette de MOB-08. Le coordinateur reporte l’état dans `suivi.md`.

## Reste à faire, dans l’ordre

1. Coordinateur. Relire et ajouter le plan puis la fiche sur la branche locale, avec un commit par document. Caler les deux fichiers de navigation partagés avec Alexis et le contrat de filtrage des annonces avec COU.
2. Chef. Trancher les dix questions et viser le plan. Toute modification de droit, migration ou évolution des interrupteurs reste soumise à sa décision.
3. Coordinateur. Attribuer les lots validés à partir de la base mobile confirmée. L’entrée vers l’appel hors réseau suit la recette de MOB-08.

## Commandes pour le chef de projet

Après les commits locaux du coordinateur, depuis le dépôt principal.

```powershell
git -C "..\travaux-planner\mob-16-plan" push -u origin doc/mob-16-prof-mobile
gh pr create --base main --head doc/mob-16-prof-mobile --title "MOB-16 · Plan de l’espace enseignant sur téléphone" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-16, bloc D, dans ..\travaux-planner\mob-16-plan,
branche doc/mob-16-prof-mobile. Lis AGENTS.md, puis docs/plan/README.md,
docs/plan/suivi.md, les messages mob-16-plan et mob-16-ajouts archivés dans la boîte Codex,
docs/conception/application/mob-16-prof-mobile.md et cette fiche.
Le plan et la fiche sont rédigés. Si Git les montre encore non suivis,
le coordinateur les relit et crée les deux commits locaux. La référence
mobile de cette session est c56df10c (#544 et #545), le serveur bf700917.
Soumettre les dix questions du § 3 au chef, dont le Scanner, la portée
de l’absence personnelle et le destinataire d’un avis de retard. Attendre le visa avant le code.
Confirmer le point de départ et les fichiers partagés avec Alexis, qui tient
MOB-02 et MOB-08. Le chef seul pousse et ouvre la PR. Le coordinateur tient suivi.md.
```
