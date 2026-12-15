# Mission VSC-15 : projets de filière (plan d'abord)

| | |
|---|---|
| Qui | Codex (modèle le plus fort, effort élevé) : migration et droits |
| Fonction | **VSC-15**, projets de filière |
| Branche | `feat/vsc-15-projets-filiere`, dossier `..\travaux-planner\vsc-15-projets-filiere` |
| Taille | M |
| Plan | **à faire viser par le chef** (migration 0117, droits, choix de produit) ; aucun code avant |
| Relecture | le coordinateur relit, teste et commite à la place de Codex |
| Décision | chef, 13 déc. (`docs/plan/decisions.md`, « Projets de filière ») |

## Ce que veut le chef

À HESTIM, des cours ont des projets en plus des projets annuels (PACTE, PIC…), créés par les responsables de filière. Le responsable de filière crée un projet : titre, description, rattachement (un cours, ou un projet annuel nommé), groupes concernés, **jalons datés**, pièces jointes. L'étudiant le voit dans l'app, Applications > Projets (fiche du projet et ses jalons).

## Ce que le plan doit établir (questions au chef, chacune avec une proposition)

1. Le schéma : tables du projet, de ses jalons, de ses groupes et de ses pièces ; migration **0117** (réservée).
2. Le lien avec **VSC-11** (mémoires et projets de fin d'études, qui a aussi des jalons) : tables communes ou séparées.
3. Les droits : qui crée (le responsable de la filière, par `ResponsableFiliere`), qui modifie, qui lit (les étudiants des groupes visés, leurs enseignants) ; 404 hors cible, comme pour S1.
4. Les pièces jointes : reprendre le stockage et les plafonds de S1 (5 Mio, types permis) plutôt qu'en inventer.
5. Les jalons dans le planning de l'étudiant (oui ou non en V1) et les rappels.
6. Le dépôt de travaux par l'étudiant : hors V1 (proposition), à dire explicitement.
7. Les écrans : formulaire côté site (responsable de filière), API pour l'app ; l'écran mobile est un lot de la version C, après la fusion.
8. La démo : un projet fictif avec trois jalons.

## Périmètre d'écriture (étape du plan)

- `docs/conception/vie-scolaire/vsc-15-projets-filiere.md` ;
- la fiche de session.

## Suivi

| Date | Qui | Ce qui s'est passé |
|---|---|---|
| 13 déc. | coordinateur | fiche écrite ; à lancer quand Codex aura rendu ses lots S1, journaux et filière |
| 13 déc., 21 h 25 | coordinateur | serveur (`b405319e`) puis site (`6b7424f1`) relus, testés et commités ; Codex s'était arrêté sur R106, repli en lecture seule décidé ; branche prête pour la PR |
