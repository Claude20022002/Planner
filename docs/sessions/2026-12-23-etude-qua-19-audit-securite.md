# Fiche de session : QUA-19, audit de sécurité (plan et lot 0)

| | |
|---|---|
| Date | 2026-12-23, de 9 h 15 à 11 h |
| Agent | coordinateur (session de coordination, fiche principale : [2026-12-23-doc-coordination-2026-12-14-soir-3.md](2026-12-23-doc-coordination-2026-12-14-soir-3.md)) |
| Branches | `etude/qua-19-audit-securite` (plan), `chore/qua-19-durcissement` (lot 0, PR #620, **fusionnée**, `4a27f5cc`) |
| Plan | [docs/conception/qualite/qua-19-audit-securite.md](../conception/qualite/qua-19-audit-securite.md), validé par le chef le 23 déc. (questions 5 à 13), avec l'avenant « bloque_par » |

## État de la fonction

**En cours.** Le lot 0 est fait et fusionné ; les lots A, B, C et D sont à faire.

## Fait

- Plan : `f5c149b9`, `ade4ef28`, `170163fb` (validé), `92e3a630` (avenant de la question 6).
- Lot 0 (#620) :
  - actions épinglées par empreinte (`9bc88e0d`) ;
  - `dependabot.yml` (`dff5512b`) ;
  - CodeQL sur trois langages (`21529918`) ;
  - gitleaks 8.30.1 vérifié par SHA-256 (`56102e84`) ;
  - ws du mobile (`8ae720e8`) ;
  - audit du mobile par `audit.mjs` avec `bloque_par` (`88f20d23`) ;
  - ligne du module (`8889cc45`).

## Vérifié

- Le vrai audit, avec le réseau, passe sur le mobile, le serveur et la vitrine.
- `scripts/tests/audit.test.mjs` 19/19 : deux mutations de la règle font chacune échouer un test.
- CodeQL : 0 résultat sur les trois langages, avec environ 2 700 fichiers JS extraits.
- gitleaks sur tout l'historique (4 793 commits) : 15 constats, tous fictifs, et 0 avec la configuration ; un faux jeton planté est bien repéré.
- Sur main, après la fusion, les 16 contrôles sont verts, Test Backend compris après une relance (lenteur de `resetDatabase`, voir QUA-20).

## Écarts avec le plan

- Avenant de la question 6 : le mobile ne pouvait pas passer à zéro « haute » sans version majeure. On a pris des exceptions datées, valables tant que la chaîne amont les bloque, vérifiées par `audit.mjs` (choix du chef, D3).

## Reste à faire, dans l'ordre

1. **Chef**, dans les réglages de GitHub :
   - activer les alertes Dependabot et ses mises à jour de sécurité (encore désactivées le 23 déc. à 11 h 30) ;
   - activer les motifs génériques de la détection des secrets ;
   - rendre requis « Secrets (gitleaks) » et les trois « CodeQL (…) ».
2. **Lot A** (coordinateur) : authentification, droits, isolation entre écoles.
3. **Lot D** (coordinateur) :
   - CI et GitHub, dont #621 : lire les notes de version, passer les actions une par une, et régler `dependabot.yml` pour ne plus proposer de version majeure pour les actions ;
   - puis le serveur Debian, avec une liste de commandes en lecture seule soumise au chef.
4. **Lot B** (Codex) : le serveur. **Lot C** (Cursor) : le site et le mobile.
5. **Exceptions du mobile** : revue avant le 22 janvier 2027, leur date d'expiration.
