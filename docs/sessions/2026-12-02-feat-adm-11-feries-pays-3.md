# Session du 2026-12-02 · ADM-11 · Calendrier français

Codex · chantier ADM · branche feat/adm-11-feries-pays.

## Fait et vérifié

À la demande du chef, le générateur français avance pendant la réservation de la migration. Le [plan](../conception/administration/adm-11-feries-pays.md) décrit sa couverture 2026 à 2028 et ses sources. Le commit 1282b4d0 produit les onze jours fériés nationaux, sélectionne les dates dans les bornes inclusives et refuse les plages partiellement couvertes. Les deux suites Jest ciblées (calendrier français et référentiel existant) passent, 41 tests. Le générateur est prêt à être raccordé à la sélection de pays.

## Reprise

Reprendre ADM-11 sur feat/adm-11-feries-pays. Lire la boîte Codex pour le numéro de migration. Après réservation, raccorder le pays au réglage de l'établissement, intégrer les deux générateurs à l'API et terminer les tests de calendrier et les parcours. Le chef publie la branche et ouvre la PR.
