# Fiche de session · COU-02, règle de retard · 27 déc.

| | |
|---|---|
| Fait par | Claude Code (Opus 5.6), coordination Cursor |
| Branche | `feat/cou-02-regle-retard`, empilée sur `feat/cou-02-suivi-rendus` |
| Plan | § 12.2 de `docs/conception/espace-de-cours/cou-02-devoirs.md`, validé par le chef avec la migration 0136 (27 déc.) |
| État | codé ; attend la CI et le retour du chef sur iPhone. **Migration : fusion par le chef seul** |

## Fait

- Serveur : trois règles (accepter en retard, accepter jusqu'à une seconde date, fermer), cinq minutes de tolérance, plus de temps pour la classe (`PUT /devoirs/:id/echeance`), délai d'un étudiant (`PUT /devoirs/:id/delais/:idUser`), notifications, refus `DEPOT_FERME` et `DELAI_REDUIT`, purge et anonymisation des délais. Migration 0136.
- Téléphone, enseignant : « Après la date limite » dans le formulaire, règle écrite sur la fiche, « Donner plus de temps à la classe », « Accorder un délai à … » pour qui n'a pas rendu ou est en retard.
- Téléphone, étudiant : la règle avant l'échéance, le délai accordé, jusqu'à quand rendre ; dépôt fermé, la raison remplace le bouton.
- Site : même choix dans le formulaire, règle écrite sur la page du devoir, dépôt fermé expliqué (il se lisait « déjà notée »).

## Vérifié

- Serveur : 108 tests unitaires et d'habilitations, 45 tests d'intégration sur une base jetable (base neuve comprise).
- Téléphone : tests des écrans de devoirs, des refus et des textes ; ESLint sur `src` sans erreur. Site : 583 tests unitaires. Neutralité.
- Non vu : les écrans sur un vrai téléphone et dans un navigateur ; la suite complète du téléphone et du serveur (CI).

## Reste à faire, dans l'ordre

1. CI, puis retour du chef sur iPhone.
2. Fusion par le chef, après `feat/cou-02-suivi-rendus` ; la migration passe avant l'ouverture des devoirs (`feat/cou-02-ouvrir-devoirs`).
3. Si le chef le veut : « Donner plus de temps » et « Accorder un délai » sur le site.

## Prompt de reprise

```text
Tu reprends COU-02, règle de retard, branche feat/cou-02-regle-retard, dossier ..\travaux-planner\cou-02-regle-retard.
Lis AGENTS.md, le § 12.2 de docs/conception/espace-de-cours/cou-02-devoirs.md et cette fiche.
Fait : serveur, téléphone, site. Reste : CI, retours du chef, fusion par le chef (migration 0136).
```
