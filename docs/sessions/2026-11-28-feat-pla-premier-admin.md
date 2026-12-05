# Session du 2026-11-28 · EXP-06 (premier administrateur, brique de PLA-05) · `feat/pla-premier-admin`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5), sous-agent du coordinateur |
| Chantier | EXP (ligne EXP-06) et PLA (PLA-05 s'en servira) ; voir la question 1 du plan |
| Dossier de travail | `..\travaux-planner\pla-premier-admin` |
| Dernier commit | `07199457` (plan) ; cette fiche suit |

## Objectif de la session

Écrire le plan seul (aucun code) du premier administrateur d'une base neuve. L'étude des parcours par rôle classe ce manque « bloquant ». C'est aussi l'étape 1 de la recette QUA-13.

## Plan

[docs/conception/plateforme/pla-premier-admin.md](../conception/plateforme/pla-premier-admin.md) : **en attente** de la relecture du coordinateur, puis de la validation du chef (sécurité de la connexion).

**Recommandation** : une commande d'exploitation, `npm run premier-admin`, dans l'image du serveur.

- Elle crée l'administrateur avec un mot de passe inutilisable et affiche, dans le terminal seulement, un lien d'invitation à usage unique valable 24 h.
- Elle refuse dès qu'un administrateur existe.
- Un verrou nommé par base, avec un recomptage dans la transaction, empêche une course entre deux lancements.
- Tout s'écrit au journal de sécurité.
- La suite du parcours existe déjà : choix du mot de passe, connexion, double authentification obligatoire.
- Écartés : l'assistant web de première installation (route publique, réouverture si le dernier administrateur disparaît, jeton dans les journaux) ; les variables d'environnement au démarrage (lien dans `docker logs`) ; le SQL à la main.
- Ni migration, ni route nouvelle.

## Fait

- `07199457` : plan de conception (options et risques, recommandation, parcours exact, ce que voit la personne, texte pour `DEPLOIEMENT.md`, lien avec QUA-13, tests, étapes, retour arrière, 10 questions).
- Cette fiche.

## Vérifié

- `node scripts/verifier-neutre.mjs` : vert.
- Aucun test lancé : la session n'a pas produit de code.

## Questions

Les 10 questions sont au § 3 du plan, chacune avec sa proposition. Les principales :

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Identifiant : EXP-06 (ligne existante) ? | oui, brique reprise par PLA-05 | au chef |
| 2 | Quelle voie ? | la commande d'exploitation | au chef |
| 3 | Durée du lien | 24 h | au chef |
| 4 | Remise du lien | affiché au terminal, `--envoyer` en option | au chef |
| 6 | Lien intercepté | `--reprendre`, seul administrateur et moins de 7 jours | au chef |
| 8 | Production avec `MFA_ADMINS_OBLIGATOIRE=false` | la commande refuse | au chef |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : EXP-06 (premier administrateur) → plan écrit, en attente de relecture puis de validation du chef.
- Aucune migration à réserver.

## Reste à faire, dans l'ordre

1. Relecture du coordinateur, puis validation du chef (réponses aux questions 1 à 10 dans le § 3).
2. Après le « validé », coder selon le § 9 du plan : tests d'abord, puis le service, la commande et le parcours, puis `DEPLOIEMENT.md`.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\pla-premier-admin" push -u origin feat/pla-premier-admin
gh pr create --base main --head feat/pla-premier-admin --title "EXP-06 : plan du premier administrateur d'une base neuve" --fill
```

## Prompt de reprise

```text
Tu reprends EXP-06 (premier administrateur d'une base neuve, brique de PLA-05), sur la branche
feat/pla-premier-admin, dans le dossier ..\travaux-planner\pla-premier-admin.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/plateforme/pla-premier-admin.md et cette fiche
(docs/sessions/2026-11-28-feat-pla-premier-admin.md).
Fait : le plan (commande d'exploitation, lien d'invitation de 24 h, refus si un administrateur
existe, verrou, journal, double authentification), 10 questions au chef.
Reste : les réponses du chef au § 3, la ligne « Validé », puis le code selon le § 9.
Questions en attente : 1 à 10 du § 3 du plan.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```
