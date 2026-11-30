# Session du 2026-11-29 · MOB-08 · `feat/mob-08-appel-hors-ligne`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOB, lot serveur et web |
| Dossier de travail | `..\travaux-planner\mob-08-appel-hors-ligne` |
| Dernier commit de travail | `62fbdad1`, suivi de cette fiche |

## Objectif de la session

Consigner le visa du chef, puis réaliser le serveur commun et le parcours web après M-1. Le lot natif attend MOB-02.

## Plan

[Conception MOB-08](../conception/application/mob-08-appel-hors-ligne.md), huit propositions validées par le chef le 28 novembre, réglages du 29 novembre. Décisions consignées dans `docs/plan/decisions.md` à `7c53e51b`, lignes 810 et 819. La mention « En attente » dans les autres réponses du tableau date de la rédaction initiale. Le visa en tête s’applique aux huit propositions.

## Fait

- `a8d3d687` intègre `origin/main` (`590fb724`) sans conflit au-dessus de `8b2d5487`, avec les métadonnées Git auxiliaires. Le Git du dossier de travail refuse l’écriture de `ORIG_HEAD.lock`.
- `62fbdad1` consigne le visa et les trois réponses chiffrées. Le commit touche seulement le plan. La migration 0089 est réservée.
- Lecture des chemins M-1, de clôture, de visa et d’authentification web. Le code est suspendu selon la consigne de mission. Les modules MOB et EDT décrivent encore le produit en place.

## Vérifié

- 8 tests unitaires de référence réussis sur l’affichage du mode et la feuille M-1. `node scripts/verifier-neutre.mjs` passe avec 7 exceptions justifiées. `git diff --check` passe sur le visa.
- Les essais propres à MOB-08 restent à écrire après arbitrage. À l’import du code, prévoir la migration sur base neuve et chargée, les droits, le refus atomique en conflit, l’heure hors tolérance, le visa après réception tardive, la purge et le reçu idempotent. Relever les deux lignes de garde à neutraliser et les échecs attendus avec les tests droits et conflit. La recette web doit jouer les deux coupures du plan.

## Questions au chef

1. **Reprise web et rotation.** Le § 7 demande de valider l’opération authentifiée de déverrouillage et la rotation du secret dédié. Proposition. Laisser dans IndexedDB le brouillon chiffré et une référence de clé. Redonner au même compte, après vérification en ligne du droit sur la séance, une clé de périmètre importée comme non exportable et tenue en mémoire. Garder le déchiffrement pendant la session bornée par une échéance serveur, puis retirer l’accès à la clé. Une rotation ordinaire garde les versions utiles jusqu’à la dernière échéance de leurs brouillons. Une rotation d’urgence impose une nouvelle préparation ou le papier. Confirmer aussi que la purge physique par un navigateur fermé se fait au premier démarrage possible, avec échéance et refus serveur de redélivrer la clé dès la fin du délai M-1.
2. **Trace métier.** Le § 6 réserve la décision de rétention et d’accès des choix horodatés. Le réglage du 29 novembre nomme les reçus et refus. Proposition. Purger les traces des choix avec leur reçu à 12 mois, sans route de lecture nominative dans ce lot. Garder la provenance nécessaire au visa dans l’état officiel de l’appel, indépendamment de cette purge.
3. **Appel en ligne déjà ouvert, reçu un autre jour.** Le § 4 accepte un appel resté identique et la question 6 demande un visa après coup. M-1 refuse tout appel existant (`backend/services/presences/apresCoup.js:68`), la clôture ordinaire conserve l’origine (`backend/services/presences/appel.js:207`) et le visa actuel lit le préfixe du secret (`backend/services/planning/visaSeances.js:37`). Proposition. Garder M-1 tel quel, clôturer ce cas dans la transaction hors ligne avec l’heure serveur et conserver une provenance durable qui donne le même traitement de visa que M-1. Confirmer où porter cette provenance dans le schéma approuvé.

## État laissé

- MOB-08 → visa consigné, réalisation serveur et web suspendue aux arbitrages ci-dessus. MOB-02 reste un préalable au natif.
- La branche du dossier de travail pointe sur `8b2d5487`. Le bundle incrémental `..\mob-08-livraison\mob-08-visa-2026-11-29.bundle` contient la fusion, le visa et cette fiche. Le dossier contient les deux documents livrés sur disque.

## Import local par le coordinateur

Depuis le dossier de travail MOB-08, vérifier que `HEAD` vaut `8b2d5487`, que l’index est vide et que `git status --short` ne montre que le plan modifié et cette fiche non suivie. Si l’un de ces contrôles diffère, examiner l’état avant import.

```powershell
$bundle = '..\mob-08-livraison\mob-08-visa-2026-11-29.bundle'
$plan = 'docs/conception/application/mob-08-appel-hors-ligne.md'
$fiche = 'docs/sessions/2026-11-29-feat-mob-08-appel-hors-ligne.md'
git bundle verify $bundle
git fetch $bundle refs/heads/feat/mob-08-appel-hors-ligne
git log --oneline --first-parent HEAD..FETCH_HEAD
git merge-base --is-ancestor HEAD FETCH_HEAD
foreach ($fichier in @($plan, $fiche)) {
    if ((git hash-object --path=$fichier $fichier) -ne (git rev-parse "FETCH_HEAD:$fichier")) {
        throw "Contenu local différent du bundle pour $fichier"
    }
}
$fichiersAmont = git diff --name-only HEAD FETCH_HEAD -- . ":(exclude)$plan" ":(exclude)$fiche"
git reset --mixed FETCH_HEAD
git restore --worktree -- $fichiersAmont
git status --short --branch
```

Les deux documents locaux sont repris dans l’index après vérification de contenu. La restauration de l’arbre de travail applique les seuls fichiers de la fusion amont. La publication reste au chef après réalisation, recette et relecture. Il pourra lancer `git push -u origin feat/mob-08-appel-hors-ligne`, puis ouvrir la PR vers `main` sur GitHub.

## Prompt de reprise

```text
Tu reprends MOB-08 dans ..\travaux-planner\mob-08-appel-hors-ligne,
branche feat/mob-08-appel-hors-ligne. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, la conception MOB-08 et cette fiche.
Vérifie l’import de la fusion amont et du visa. Le chef a validé les huit
propositions, la migration 0089 et les réglages chiffrés. Obtiens les trois
arbitrages de cette fiche avant le code, puis réalise les étapes 2 et 3.
M-1 est fusionnée par #300. MOB-02 précède le natif. Ajoute les tests du
serveur, la recette web et les deux preuves de régression à rejouer en MySQL.
Travaille en local, mets les modules et la fiche à jour et livre le bundle.
```
