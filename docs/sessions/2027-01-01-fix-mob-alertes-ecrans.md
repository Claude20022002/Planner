# Session du 2027-01-01 · MOB · `fix/mob-alertes-ecrans`

| | |
|---|---|
| Fait par | Session de coordination de Cursor |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-alertes-ecrans` |
| Dernier commit | `ffb3744da` (code) |

## Objectif de la session

Toucher une alerte ou une notification ouvre l'écran dont elle parle.

## Plan

[fix-mob-alertes-ecrans.md](../conception/application/fix-mob-alertes-ecrans.md), correctif S visé par la coordination, par délégation.

## Fait

- `21b6ed7de` : plan court.
- `ffb3744da` : devoirs, examens et quiz en direct pour l'étudiant ; reports, disponibilités et mois publié pour l'enseignant. Une notification touchée application fermée utilise le rôle gardé à la dernière connexion.

## Skills appliqués

- `unslop` : plan, commentaires et fiche courts.
- `conception-mobile` : pas servi, aucun écran ne change ; seule la destination d'un toucher change.
- `impeccable` : pas servi, même raison.

## Vérifié

- Test de régression `alertes-destination.test.js` : 7 échecs sur le code d'avant, vert après. Il vérifie aussi que chaque écran ouvert existe.
- Suite entière du téléphone en deux moitiés : tout vert, sauf ce nouveau fichier, où manquait la simulation du stockage. Après l'ajout, il est vert avec les 32 fichiers voisins (320 tests). Aucun fichier de l'application n'a changé entre les deux.
- ESLint sans remarque sur les fichiers touchés.
- Pas d'essai sur un téléphone ni sur un émulateur.

## Questions

Aucune.

## État laissé

- État, pour `suivi.md` : correctif MOB codé, à envoyer.

## Reste à faire, dans l'ordre

1. Essai sur un téléphone : une notification de devoir (étudiant) et de report (enseignant), application fermée.
2. Répondre à une proposition de report sur le téléphone : l'onglet Reports est en lecture seule. Plan à part.

## Commandes pour le chef de projet

```powershell
git -C "C:\Users\clusa\Desktop\Github Project\travaux-planner\mob-alertes-ecrans" push -u origin fix/mob-alertes-ecrans
```

## Prompt de reprise

```text
Tu reprends le correctif MOB des alertes, sur la branche fix/mob-alertes-ecrans,
dans le dossier ..\travaux-planner\mob-alertes-ecrans.
Lis AGENTS.md, docs/conception/application/fix-mob-alertes-ecrans.md et cette fiche.
Fait : plan, code, tests. Reste : essai sur un téléphone.
Règles : pas de code hors du plan validé ; suivi.md non modifié ; jamais de git push sans accord du chef.
```
