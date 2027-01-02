# CX-32 · Préparer E6c, contre-mesure scellée de MOT-14

- **Branche** `etude/mot-14-e6c`, depuis `e2a37cba`.
- **Visa** accord du chef du 20 décembre et plan court validé par le coordinateur dans le message CX-32 de 16 h 53.
- **Périmètre** le lanceur E6, son rapport, la lecture .ectt de CB-CTT, leurs tests, ce plan, le protocole et la fiche de session.

## Plan validé

1. Reprendre mot pour mot les sept seuils d’E6b. Documenter les différences dans [E6C-PROTOCOLE.md](E6C-PROTOCOLE.md).
2. Ajouter le jeu synthétique scellé (720 passages). Conserver E6b et sa recette par défaut.
3. Ajouter les dix instances paires d’ITC-2007 (120 passages), les deux profils et l’empreinte SHA-256 de chaque source. Mesurer également les instances converties dont l’infaisabilité est détectable.
4. Reporter le coût UD2 et les deux références ITC-2007 dans les lignes brutes.
5. Produire un rapport Markdown et JSON avec les critères par profil et variante, les contrôles d’exécution, la cause des verdicts invalides et les repères ITC.
6. Tester les grilles, la protection du jeu scellé, la lecture .ectt sur un fichier fictif et chacun des sept critères avec des mutations. Lancer la suite du banc.

Les données scellées et la mesure sur serveur restent chez le coordinateur.
