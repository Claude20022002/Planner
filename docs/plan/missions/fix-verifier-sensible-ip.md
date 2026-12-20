# Mission · FIX · règle « adresse IPv4 publique » du contrôle des secrets

| | |
|---|---|
| État | close : #574 fusionnée le 20 déc. (`cd74fbb0`) |
| Agent | agent de Cursor (sans éditeur, par sa boîte) |
| Modèle recommandé | moyen : règle courte, plan fixé ci-dessous |
| Attribuée le | 2026-12-20, par le coordinateur ; accord du chef : oui, le 2026-12-20 (proposition 6 : ne pas réécrire l'historique, ajouter la règle) |
| Module | [QUA](../modules/QUA-qualite-docs.md) · outil de sécurité du dépôt public |
| Fonction | `scripts/verifier-sensible` signale toute adresse IPv4 publique écrite dans un fichier suivi · taille S |
| Branche | `fix/verifier-sensible-ip`, depuis `origin/main` (`de18c364`) |
| Dossier de travail | `..\travaux-planner\fix-verifier-sensible-ip` |
| Plan de conception | ci-dessous (plan court) · **visé par le chef le 20 déc.** (proposition 6) |

## Plan court

1. Dans `scripts/verifier-sensible-regles.mjs`, une règle de contenu `adresse-ip` : quatre nombres de 0 à 255 séparés par des points, non collés à un chiffre, à un point ou à une lettre (pas une partie de numéro de version à cinq nombres, ni un numéro précédé de « v »).
2. **Ne sont pas signalées** : les plages privées et réservées (`10/8`, `172.16/12`, `192.168/16`, `127/8`, `0/8`, `169.254/16`, `100.64/10`, `224/4` et au-delà), les plages de documentation (`192.0.2/24`, `198.51.100/24`, `203.0.113/24`) et `255.255.255.0`-style masques (premier octet 255).
3. Le constat est **masqué** comme les autres (`masquer`) : jamais l'adresse entière dans un journal de CI.
4. Lancer le contrôle sur tout le dépôt : chaque constat est soit une vraie adresse (la retirer, en commit séparé, et le dire), soit un faux positif (exception justifiée dans `scripts/verifier-sensible.mjs`, liste `EXCEPTIONS`, avec sa raison).
5. Tests dans `scripts/tests/verifier-sensible.test.mjs` : une adresse publique fictive trouvée et masquée ; chaque plage du point 2 ignorée ; un numéro de version à cinq parties ignoré ; une adresse publique fictive en fin de phrase, suivie d'un point, trouvée (adresses fictives construites dans le test, jamais écrites en clair).

## Périmètre d'écriture

`scripts/verifier-sensible-regles.mjs`, `scripts/verifier-sensible.mjs` (liste `EXCEPTIONS` seulement), `scripts/tests/verifier-sensible.test.mjs`, et les fichiers où une vraie adresse publique serait trouvée (retrait seul, commit à part), sa fiche de session. Rien d'autre.

## Critère de « terminé »

Tests verts, `node scripts/verifier-sensible.mjs` sans constat sur l'arbre de la branche, aucun commit sans test, rapport dans la boîte avec la liste des constats et ce qui en a été fait.

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-20 | mission remise par la boîte | — |
| 2026-12-20 | relecture de #574 par le coordinateur (12 tests, aucun constat sur l'arbre, règle vérifiée à la main) | prête |
| 2026-12-20, 18 h 00 | CI entièrement verte, fusion en squash | **fusionnée** (`cd74fbb0`) |
