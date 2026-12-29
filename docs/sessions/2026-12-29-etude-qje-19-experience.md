# Session du 2026-12-29 · QJE-19 · `etude/qje-19-experience`

| | |
|---|---|
| Fait par | Claude (Opus 5.6) |
| Chantier | QUI |
| Dossier de travail | `..\travaux-planner\qje-19-experience` |
| Dernier commit | plan complété après la relecture de la coordination, avec cette fiche |

## Objectif de la session

Demande du chef, le 29 décembre : « Pour les quiz, je veux récréer la même expérience que wooclap », « visuellement etc ». Livrer un plan et des maquettes, sans code.

## Plan

[qje-19-experience.md](../conception/jeux/qje-19-experience.md), en attente du « validé » du chef.

## Fait

- `c50f8a3f7` : le plan court, une maquette à jouer ([experience.html](../conception/jeux/qje-19/experience.html)) et 17 images.
- Après la relecture de la coordination (cinq points) : choix fait mais pas envoyé quand le vote se ferme, sans chrono sur les anciens écrans, interrupteur `QUIZ_DEROULE_ACTIF` (§ 4.6), fin sans classement, lettre gardée à côté de la coche. Deux images de plus, huit refaites.
- « Revoir mes réponses » retiré de la maquette de l'étudiant : cette fonction n'existe pas et n'était pas demandée.
- Wooclap relevé sans compte, sur ses pages publiques et son centre d'aide. Aucune capture n'est au dépôt.
- Aucun code du produit modifié.

## Skills appliqués

- `frontend-design` : un parti pris propre à Planner, les volets du tableau des départs, pour le code, les lettres et les rangs.
- `impeccable` : barre sous le texte, réponses écrites une seule fois, tailles revues pour une salle, structure de page corrigée.
- `conception-mobile` : bouton plein en bas, cibles de 44 px et plus, 320 px, texte à 200 %, contenu qui ne saute pas entre deux étapes.
- `modern-web-guidance` : tailles liées à la largeur du tableau, mouvement coupé si l'appareil le demande.
- `juridique` : la limite en tête du plan ; aucun texte, dessin ni écran repris ; un point laissé au juriste.
- `unslop` : plan et textes des écrans relus.

## Vérifié

- 19 planches : aucun débord, aucun défaut axe-core (contraste compris), chaque tableau tient dans 1280 x 720.
- Une partie jouée dans le navigateur, du départ à la fin : aucune erreur, aucune barre ni bonne réponse au tableau avant l'heure.
- Les 22 liens du plan vers le dépôt existent ; `verifier-neutre`, `verifier-sensible` et `verifier-ton` passent.
- Le tableau des anciens écrans (§ 4.6) vient de la lecture du code, pas d'un essai.
- Pas vérifié : un vrai projecteur, un vrai téléphone, le sens droite à gauche.
- Lu dans le code, pas reproduit : en plein écran, la confirmation de « Terminer » s'ouvrirait hors de la zone affichée.

## Questions

Dix questions au chef, avec leurs propositions, au § 3 du plan. La question 1 (jusqu'où ressembler) bloque tout ; la 9 ne bloque rien. Cinq captures de Wooclap à demander, listées au § 11, à garder hors du dépôt.

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : QJE-19, expérience → plan écrit, à valider
- Chantier QUI : inchangé. L'ordre des lots de QJE-19 change si le plan est validé (§ 6).

## Reste à faire, dans l'ordre

1. Seconde relecture par la coordination.
2. Réponses du chef, puis « validé » dans le plan.
3. Lot A (le tableau, site seul), sur sa propre branche.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qje-19-experience" push -u origin etude/qje-19-experience
gh pr create --base main --head etude/qje-19-experience --title "QJE-19 : plan et maquettes de l'expérience des quiz en direct" --fill
```

## Prompt de reprise

```text
Tu reprends QJE-19 (l'expérience des quiz en direct) du chantier QUI, sur la branche etude/qje-19-experience,
dans le dossier ..\travaux-planner\qje-19-experience.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/jeux/qje-19-experience.md et cette fiche (docs/sessions/2026-12-29-etude-qje-19-experience.md).
Reporte les réponses du chef dans le § 3, ajuste les maquettes si une réponse les change, puis attends son « validé ».
Aucun code avant. Aucune image de Wooclap au dépôt. Ni push, ni PR, ni fusion. suivi.md et decisions.md ne se modifient pas ici.
Après le « validé », le lot A se code sur une branche neuve, depuis origin/main.
```
