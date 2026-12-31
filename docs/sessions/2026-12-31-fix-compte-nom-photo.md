# Session du 2026-12-31 · QUA-19, lot 11 · `fix/compte-nom-photo`

| | |
|---|---|
| Fait par | Claude (Opus 5.6), coordination |
| Chantier | QUA |
| Dossier de travail | `..\travaux-planner\lot-11-compte` |
| Dernier commit | celui de cette fiche |

## Objectif de la session

Demande du chef, le 31 décembre : corriger les points de l'audit. Ce lot : le nom et la photo du compte.

## Plan

Correctif, plan court, selon la décision du chef du 28 décembre : une personne ne change pas seule son nom.

- **Nom et prénom** : l'administration les corrige, et le journal garde l'ancienne et la nouvelle valeur. La page Paramètres montre les deux champs grisés, avec la phrase « Pour corriger votre nom, contactez l'administration ».
- **Une page déjà ouverte** renvoie le nom inchangé : c'est accepté.
- **Photo** : PNG, JPEG ou WebP, 200 Ko au plus, contenu conforme à son type. Une photo déjà enregistrée reste affichée.
- Aucune migration.

## Fait

- Serveur, page Paramètres, tests.

## Skills appliqués

- `securite-droits` : le refus est sur le serveur, selon le droit `comptes.ecrire` et non selon l'écran ; test du titulaire et de l'administrateur. À voir par le chef : le journal garde l'ancien et le nouveau nom, comme il garde déjà l'adresse.
- `impeccable` : le champ grisé dit quoi faire, avec un contraste lisible.
- `modern-web-guidance` : non nécessaire, les champs grisés reprennent l'écriture du champ Email de la même page.
- `unslop` : phrases relues ; la consigne du champ grisé est partagée au lieu d'être copiée.

## Vérifié

- 36 tests sans base verts, dont 11 sur la photo ; ESLint sans erreur.
- Reste : les tests avec une base (`users`, `routes.comptes`), et la page Paramètres à voir en clair, en sombre et sur téléphone.

## État laissé

- État, pour `suivi.md` : QUA-19, lot 11 → codé, tests avec base et écran à voir

## Reste à faire, dans l'ordre

1. Tests avec une base, page à voir.
2. Relecture.
3. Envoi dans la fenêtre choisie par le chef.

## Prompt de reprise

> Reprends QUA-19, lot 11, sur `fix/compte-nom-photo`. Lis AGENTS.md et cette fiche. Lance les tests avec une base, regarde la page Paramètres, puis demande la relecture. Ne pousse pas.
