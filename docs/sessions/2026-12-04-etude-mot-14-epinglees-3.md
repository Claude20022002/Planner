# Session du 2026-12-04 · MOT-14 / CX-22 · etude/mot-14-epinglees

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT, étude du banc validée par le chef |
| Dossier de travail | ..\travaux-planner\mot-14-epinglees |
| Base | 64851f0c |

## Objectif et plan

Seconde moitié d’E1 selon la [mission CX-22](../../bench/tasks/TASK-CX-22-inherited-kernel.md) et le [contrat § 3.8](../../bench/BENCHMARK_CONTRACT.md#38-épinglées-fautes-héritées-et-planning-partiel-v14). Le chef a validé le plan d’intégration à c9b4b2eb sur etude/mot-14-integration-noyau. Q39 est intégrée à la base 64851f0c.

## Fait

- e1e9f9d2 pose les épinglées dans leur domaine singleton, maintient leur héritage et contrôle le delta. Les journées h11, les paires h12 et les paquets durs touchés sont recalculés selon le vérificateur.
- 70597c35 conserve le meilleur partiel selon D4, D3 et le coût C des leçons placées. Les retraits se propagent entre paquets synchrones qui se recouvrent. Le témoin est revérifié après ces retraits.
- 299b1157 lit un signal de fichier avec --stop-file et accepte un délai d’inactivité avec --idle-seconds. Les arguments Python correspondants sont stop_file et idle_seconds.
- f85064b6 rend les épinglées hors liste avec room_id nul, publie n_unplaced, placed_share et inherited_violations, puis fait vérifier les témoins complets et partiels. Un partiel porte le statut unknown.

## Vérifié

- Noyau, déplacements et vérificateur, 490 tests réussis et 1 862 sous-tests. Le détail est de 327 pour le noyau, 20 pour les déplacements et 143 pour le vérificateur.
- Les sept variantes CX-21 sur trois graines, le contre-exemple Q39, les variations h11 et h12, l’ordre des partiels et les arrêts facultatifs ont été joués. Les témoins Java ont été comparés au vérificateur avec --check 1 sur le sous-ensemble ciblé.

- 63 empreintes hebdomadaires, 42 datées, 42 fenêtres hebdomadaires et 42 fenêtres datées identiques à 64851f0c sur les sept stratégies. Les horaires de recherche ont été retirés des empreintes.
- 12 mutations sur 13 détectées. Le remplacement de dur() par durConstruction() après normalisation survit. À ce point, un paquet synchrone dur a toutes ses libres placées ou toutes absentes et les épinglées sont déjà posées. La variante qui valide l’état provisoire avant retrait échoue sur le trajet h12 nouvellement créé.
- Les quatre mesures indicatives restent au-dessus du seuil d’arrêt de −5 %. La mesure serveur reste à faire.

## Questions et état laissé

1. Proposition au coordinateur de classer le remplacement de dur() après normalisation comme mutant équivalent. Conserver l’épreuve de revérification après retrait, qui distingue les verdicts.
2. Proposition au coordinateur de confirmer les quatre mesures comparatives sur le serveur pendant la recette d’E1.

L’index Git partagé refuse la création d’index.lock. Le bundle de la référence et son rapport se trouvent dans boites/codex/sortie. Les quatre commits et cette fiche sont à importer par le coordinateur. Après recette d’intégration, le chef statue sur E1.

## Commande pour le chef de projet

Après la recette et la validation d’E1, depuis travaux-planner, publier la branche d’intégration puis ouvrir la PR du banc vers main.

    git -C mot-14-banc-solveur push -u origin etude/mot-14-banc-solveur

## Prompt de reprise

    Tu reprends MOT-14, recette E1. Lis AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
    cette fiche et bench/tasks/TASK-CX-22-inherited-kernel.md. Vérifie la base 64851f0c et
    importe le bundle CX-22 depuis la boîte de sortie Codex selon la commande du rapport.
    Rejoue pytest sur bench/kernel, bench/moves et bench/verifier. Compare le débit sur
    le serveur à 600 000 et 3 000 000 coups sur privé 300 et 800 sans épinglée.
    Garde les graines 301 à 303 et les ITC pairs scellés. Examine le mutant équivalent
    et le point d’arrêt avant de demander la validation d’E1 au chef.
