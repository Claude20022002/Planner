# Session du 2026-12-07 · EDT-09 (vision, relecture) · `etude/edt-09-studio-planification`

| | |
|---|---|
| Fonction | EDT-09, vision du studio (livrable A) |
| Branche | `etude/edt-09-studio-planification` (PR #381) |
| Cadre | relecture du coordinateur, huit points ; décision du chef du 7 déc. (l'enseignant voit le publié, et la publication le prévient une fois) |
| Code | aucun |

## Objectif de la session

Corriger **la vision seule** et attendre le visa du chef avant de retoucher B, C et D (consigne : « Corrige d'abord la vision et attends le visa du chef avant de retoucher les autres documents »).

## Fait (vision, `studio-planification.md`)

1. **Enseignants** : § 3.3 réécrit, avec un tableau de ce que chacun voit entre « Appliquer » et « Publier » (étudiant, enseignant écran et agenda, mobile, appel, planificateur) ; rattachement d'un lot à la publication par classe et par mois (calculé, jamais stocké) ; **une notification par enseignant et par action**, y compris celui qui perd une séance. Faits S14 à S19 ajoutés, question 1 corrigée, questions 18, 19, 21 ajoutées.
2. **« À placer »** (§ 3.7) : deux provenances (séances `a_reprogrammer` déjà en base ; séances non placées par la génération, déduites du volume). **Aucune migration** pour la liste ; la seule reste le verrou. Question 20.
3. **Droit de réarranger** : une réponse, `planning.ecrire` pour le local et l'assistant, `planning.generer` pour la génération seule.
4. **Verdict** (§ 3.5, R1) : un seul évaluateur partagé, appelé aussi par `validerAffectation` ; justification, coût, tests de caractérisation d'abord, repli sur un second module.
5. **Carte de changement** (§ 3.2) : champ `objet` (`seance`, `disponibilite`, `effectif`) ; le lot n'accepte que `seance`.
6. **Génération vue de l'utilisateur** : plan non écrit, raisons données au § 7 (il dépend des questions 1, 3, 18, 20, 21 et d'EDT-03, absent de `main`).
7. Fiche : « Commandes pour le chef de projet » ajoutée ici et à la fiche de la vision.
8. Commits : sans ligne `Co-Authored-By`. Les commits déjà poussés ne sont pas réécrits.

## Vérifié

Références de code relues dans les fichiers (S14 à S20). Pas de test lancé : documentation seule.

## Choix faits sans le chef

| Choix | Pourquoi | Réversible |
|---|---|---|
| Un évaluateur partagé plutôt que deux modules | une règle corrigée l'est partout | oui, repli prévu |
| L'appel suit la ligne publiée (question 18) | l'enseignant ne voit pas ce qui n'est pas publié | oui, question posée |
| Observateur et intervenant voient le publié | même logique que l'enseignant | oui |

## Questions

Questions 18 à 21 du § 6.3 de la vision. Hypothèse à confirmer dans le code : la ligne publiée ne porte pas l'enseignement (co-enseignement).

## État laissé

Vision corrigée et commitée en local, **non poussée**. B (EDT-09), C (MOT-13c) et D (IAG-02) **non retouchés**, comme demandé. Les fiches de B, C et D n'ont pas encore leurs « Commandes pour le chef ».

## Reste à faire, dans l'ordre

1. Visa du chef sur la vision.
2. Retoucher EDT-09 (§ 4, § 5, étapes, tests, droit, verdict, carte, « À placer », vue publiée de l'enseignant ; lien mort vers `edt-03-explication-conflits.md`), puis MOT-13c et IAG-02.
3. Ajouter « Commandes pour le chef » aux trois autres fiches.
4. Écrire le plan de la génération vue de l'utilisateur.

## Commandes pour le chef de projet

```bash
git fetch origin
git switch etude/edt-09-studio-planification
git log --oneline -3
git push origin etude/edt-09-studio-planification   # met à jour la PR #381
```

## Prompt de reprise

```text
Tu reprends la mission de RLufwa (conception du studio, aucune ligne de code).
Lis AGENTS.md, docs/conception/emploi-du-temps/studio-planification.md (corrigée le 7 déc.) et le visa du chef.
Si la vision est visée : retouche EDT-09 sur etude/edt-09-studio-planification, MOT-13c sur
etude/mot-13c-contraintes, IAG-02 sur etude/iag-02-assistant-planification, ajoute les « Commandes pour
le chef » aux quatre fiches, puis écris le plan de la génération. Commits en local, sans Co-Authored-By,
pas de push, pas de suivi.md.
```
