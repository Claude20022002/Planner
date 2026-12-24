# Session du 2026-12-24 · Équipe 6 Sécurité (QUA-19, EXP-08) · `doc/exp-08-plan-intrusion`

| | |
|---|---|
| Fait par | Claude Code (**Opus 5.5** ; la fiche de la nuit prévoyait Fable 5.2, choix du modèle laissé au chef, écart accepté par le coordinateur à 1 h 12) |
| Chantier | QUA (hors chantier : sécurité) et EXP (bloc A) |
| Dossier de travail | `travaux-planner\exp-08-plan-intrusion` (et trois branches à part, ci-dessous) |
| Dernier commit | voir `git log` de la branche (ce fichier est le dernier commit) |
| Fin | 24 déc., 14 h 18, à la demande du chef ; reprise de 14 h 27 à 14 h 48 (section « Reprise de l'après-midi ») |

## Objectif de la session

Équipe 6 de la nuit du 24 déc. ([fiche d'équipe](../plan/missions/equipe-nuit-2026-12-24.md), sur `doc/coordination-2026-12-14-soir`) :
- l'état de QUA-19, lot par lot ;
- la relecture de sécurité des branches de la nuit avant leur push ;
- les PR de sécurité de Dependabot ;
- le plan d'EXP-08, au chef.

La matinée a suivi la décision du chef de 9 h 35 (`decisions.md`, « Chef, 24 déc., 9 h 35 »).

## Plan

La nuit, il n'y a pas eu de code : quatre plans ont été écrits et commités, tous **au visa du chef**, parce qu'ils touchent à la sécurité ou aux droits.
- [fix-qua-19-portees-ecole.md](../conception/administration/fix-qua-19-portees-ecole.md) : `porteesDuDroit` respecte le suffixe `:ecole` (défense en profondeur ; aucun appel de `main` n'est touché aujourd'hui).
- [exp-08-intrusion-charge.md](../conception/exploitation/exp-08-intrusion-charge.md) : test d'intrusion (ZAP, Strix) et de charge (k6) sur une installation locale jetable, avec 11 questions.
- [fix-qua-19-lecture-cookies.md](../conception/qualite/fix-qua-19-lecture-cookies.md) : lecteur de cookies sans prototype, décodage tolérant.
- `fix/qua-19-en-tete-hote` (`51c0568f`) : en-tête d'hôte fixé par le relais du site.

Le matin, deux branches de code ont suivi des plans visés par le chef (décision de 9 h 35) : `fix/qua-19-nettoyage-textes` et `chore/qua-19-codeql-faux-positifs`.

## Fait

**Sur cette branche**
- `645ac13f` : plan court des portées réservées à l'école.
- `d234e939` : plan d'EXP-08.
- `8274df37` : plan court de la lecture des cookies.
- Poussé par le coordinateur à 1 h 33 (`8274df37`), puis la fiche (`74c2c228`).
- `b670cc5a`, `b7c36999` et `ef797175` : la fiche, au fil de la nuit (pas encore poussés).

**Branches à part**
- `fix/qua-19-en-tete-hote` (dossier `travaux-planner\qua-19-en-tete-hote`) : `51c0568f`, plan court ([fix-qua-19-en-tete-hote.md](../conception/exploitation/fix-qua-19-en-tete-hote.md)), au visa du chef. Pas de code. **Pas poussée.**
- `fix/qua-19-nettoyage-textes` (dossier `travaux-planner\fix-qua-19-nettoyage-textes`, depuis `origin/main` f00c7987) → **PR #658**, poussée par le coordinateur :
  - `c70d4063` : un utilitaire partagé (`shared/texte/sansBalises.js`) remplace les expressions de nettoyage des textes saisis (studio, IA, devoirs, quiz partagé, mobile), avec une borne de longueur avant le nettoyage ;
  - `80c49cd5` : même résultat que l'expression d'origine (relecture du coordinateur, « à corriger ») ; le mobile lit le même utilitaire ;
  - `66c9a548` et `4b7663f1` : commentaire et libellés du test resserrés.
- `chore/qua-19-codeql-faux-positifs` (dossier `travaux-planner\qua-19-codeql-faux-positifs`) : `c31ec79b`. CodeQL exclut `js/missing-rate-limiting`, et la grille ASVS donne la raison des faux positifs (exigences 2.4.1 et 15.3.5) → **PR #657**, poussée par le coordinateur.

**Ailleurs**
- Le coordinateur a fermé les 15 alertes CodeQL de #615 comme faux positifs, avec les raisons préparées par l'équipe 6 (point 5 de la décision de 9 h 35).
- Hors du dépôt (`travaux-planner\boites\securite\`, règle de QUA-19) :
  - relevés d'E3a, d'E3b, de #615, des lots 3 et 5, et de S-2 et S-3 du studio ;
  - état de QUA-19 et tri du stock CodeQL de `main` ;
  - les suites de la **faille n° 1** ;
  - la fiche détaillée de cette session (`2026-12-24-1418-fiche-equipe-6.md`).

## Vérifié

| Relecture | Tête lue | Verdict |
|---|---|---|
| E3a, `feat/edt-09-e3a-lots` | `5650a807`, puis le correctif `91188524` | un constat haut, corrigé sur la branche avant le push (test qui mord) ; deux basses passées à l'équipe 4 ; une question de droits au chef (relevé privé) |
| E3a, S-2 et S-3 du studio | `c2d3c24f`, `4302a8da` | prêts côté sécurité, aucun point bloquant ; deux infos (relevé privé) |
| E3b, `feat/edt-09-e3b-ecrans` | `0a243786` | rien de bloquant ; une basse (relevé privé) |
| #615, CodeQL rouge | `a8912314`, puis `eda4fac7` | 15 alertes, toutes des faux positifs (fermées par le coordinateur) |
| #630 (koa) | `0fcbd08d` | passe ; #621 passe avec une réserve (publication non essayée par la PR) ; #627 à #629 à rebaser (fait par le coordinateur) |
| #645 (recherche des comptes) | `faa7b229` | passe |
| Lots 3 et 5 de QUA-19, `fix/qua-19-lots-3-5` (Codex, lecture seule) | `9764a30b` | prêts pour l'intégration dans #642 ; la mise en service du lot 3 attend la lecture du nombre de relais de confiance sur le serveur ; deux basses et trois infos (relevé privé) |
| Stock CodeQL de `main` | `9a646b43` | 1 faille (suite dans la boîte de la sécurité), 3 constats bas ou info, 1 déjà connu (lot C), le reste en faux positifs |

**Tests de `fix/qua-19-nettoyage-textes` (4b7663f1)**
- Test de régression `backend/tests/utils/nettoyageLineaire.test.js` : 16 sur 16. La preuve qu'il mord est dans la boîte de la sécurité.
- Tout l'unitaire du serveur : 130 suites, 1 812 tests sur 1 812. Mobile, `quiz.test.js` et `jeux.test.js` : 11 sur 11. ESLint : 0 erreur.
- **Intégration locale** :
  - première passe d'un seul tenant arrêtée au bout de 45 minutes, parce que Node manquait de mémoire, sans aucun échec de test avant l'arrêt ;
  - relance fichier par fichier arrêtée à la demande du coordinateur (13 h 21), qui confie la suite complète à la CI.
- **CI de #658** (lue à 14 h 18) : 12 vérifications réussies, dont `Test Backend` (33 min) et `Parcours de démonstration` ; 1 ignorée (publication des images). Il en va de même pour #657 et #642.

**Contrôles**
- `node scripts/verifier-neutre.mjs` passe sur les trois branches, et la recherche manuelle d'adresses IP ne trouve rien hors de `127.0.0.1`.
- **Serveur** : aucune session SSH ouverte. La lecture des relais attend la confirmation du chef dans la session de l'équipe 6.
- Base jetable `planner_jetable_qua19` (port 3317, `mysql:8.4.13`, liée à `127.0.0.1`) : créée à 12 h 31 et gardée pour les branches suivantes.

## Écarts avec le plan

- La suite d'intégration locale n'a pas été menée à son terme : la CI en tient lieu, sur décision du coordinateur (13 h 22), parce que l'équipe du studio attendait le verrou.
- Le correctif a reçu trois commits après sa première relecture. Le résultat est inchangé pour un texte normal (voir la fiche détaillée).

## Questions

| N° | Question | Proposition | État |
|---|---|---|---|
| 1 | Faille n° 1 | — | **tranchée** par le chef à 9 h 35 ; suite dans la boîte de la sécurité |
| 2 | Limite de corps JSON plus basse que 10 Mo par famille de routes | oui, plan à part | au chef (le coordinateur tient le plan) |
| 3 | Droits de lecture du studio par rôle | — | **tranchée** à 9 h 35 (point 4) ; faite par l'équipe du studio (S-2), relue |
| 4 | Plans courts des portées et des cookies | les viser | **visés** par le chef à 14 h 36, propositions acceptées (dans l'autre session de l'équipe 6) |
| 5 | EXP-08, questions 1 à 7 (cible, outils, modèle et budget de Strix, k6, machine louée, seuils, charge cible) | celles du plan | **acceptées** par le chef à 14 h 36 ; le plafond de Strix reste à fixer, et Strix ne tourne pas avant |
| 6 | Exclure `js/missing-rate-limiting` de CodeQL | — | **tranchée** à 9 h 35 (point 5) → #657 ; « CodeQL et gitleaks requis » reste au chef |
| 7 | Plan court de l'en-tête d'hôte (`fix/qua-19-en-tete-hote`, `51c0568f`) | le viser ; corriger aussi l'ancien relais d'entrée | **visé** par le chef à 14 h 36, propositions acceptées |
| 8 | Lire sur le serveur, en lecture seule, `TRUST_PROXY_HOPS` et les relais (Traefik, Caddy) | oui, sans afficher ni secret ni adresse | **faite** : confirmée par le chef dans chacune des deux sessions de l'équipe 6, la lecture a été faite deux fois, en lecture seule (14 h 30 à 14 h 33, puis 14 h 36) ; la configuration servie convient (détail dans la boîte de la sécurité) ; la recette sur le site réel suit la mise en production du lot 3 |

## Reprise de l'après-midi (14 h 27 à 14 h 48)

- **Retouches des lots 3 et 5** (`fix/qua-19-lots-3-5`, Codex, de `9764a30b` à `a7417542`), relues en lecture seule : prêtes pour l'intégration dans #642, que fait le coordinateur. Les tests ciblés passent, 17 sur 17. Ils mordent : 3 échecs sur le code d'avant les retouches, essayé dans une copie à part, retirée ensuite. La fusion simulée dans #642 est sans conflit.
- **Relais du serveur** (question 8), lus sur la confirmation du chef, deux fois (une par session, chacune avec son accord) : `TRUST_PROXY_HOPS` servi est égal au nombre de relais, et le Caddyfile comme le nginx du frontend sont identiques au dépôt. La condition de mise en service du lot 3 est levée sur la configuration. Aucun secret ni aucune adresse n'ont été affichés.
- Visas du chef de 14 h 36 (dans l'autre session) : les trois plans courts, et les questions 1 à 7 d'EXP-08. Le plafond de Strix reste à fixer. Ces visas sont inscrits dans les plans par l'autre session.
- L'autre session a avancé `fix/qua-19-durcissement-serveur` jusqu'à `a7417542`, en local et sans pousser ; l'unitaire passe, 1 659 sur 1 659.
- Une seconde session « équipe 6 » a démarré vers 14 h 27. Le chef a tranché à 14 h 45 : ses visas valent, et **c'est elle qui continue** (les trois plans courts, à coder). Sur la consigne du coordinateur (14 h 42), cette session-ci commite la fiche et les lignes de visa des plans, écrites par l'autre session et relues ici, puis elle s'arrête.

## État laissé

- QUA-19 → en cours. #658 (correctif), #657 (CodeQL) et #642 (lots 1a, 1b, 2 et 4) sont ouvertes, avec la CI verte. Elles attendent la revue et la **fusion du chef** (sécurité : pas de `--admin`). `fix/qua-19-lots-3-5` (`a7417542`, relue) est intégrée en local dans `fix/qua-19-durcissement-serveur` (avance rapide, pas poussée).
- EXP-08 → plan visé à 14 h 36 (plafond de Strix à fixer).

## Reste à faire, dans l'ordre

1. Après la mise en production du lot 3 : faire la recette sur le site réel. Deux adresses doivent donner deux compteurs, et des `X-Forwarded-For` forgés envoyés depuis une même adresse ne doivent pas ouvrir de compteur neuf.
2. Si la CI de #658 échoue un jour sur un fichier touché (studio, quiz, IA, devoirs, identité de l'école), le relancer seul sur la base 3317, après avoir pris le verrou de tests.
3. Faille n° 1 : voir la boîte de la sécurité.
4. Visés à 14 h 36 : `fix/qua-19-portees-ecole`, `fix/qua-19-lecture-cookies` et `fix/qua-19-en-tete-hote`, chacun test d'abord.
5. QUA-19 lot A : finir la lecture (OIDC, journal de sécurité, I-1 à I-16).
6. EXP-08 (visé ; plafond de Strix à fixer) après la fusion de #642, des lots 3 et 5 et d'E3.

## Commandes pour le chef de projet

Le coordinateur pousse les commits de la fiche et `fix/qua-19-en-tete-hote` après sa relecture. Les PR #658, #657 et #642 attendent ta revue et ta fusion.

## Prompt de reprise

```text
Tu reprends l'équipe 6, Sécurité, de Planner (QUA-19 et EXP-08).

À lire d'abord :
- AGENTS.md, docs/plan/README.md, docs/plan/suivi.md ;
- docs/sessions/2026-12-24-doc-exp-08-plan-intrusion.md (branche doc/exp-08-plan-intrusion,
  dossier travaux-planner\exp-08-plan-intrusion) ;
- travaux-planner\boites\securite\2026-12-24-1418-fiche-equipe-6.md, hors du dépôt, avec les
  relevés de cette boîte : n'en recopie jamais le détail dans le dépôt.

État de tes PR (CI verte, fusion par le chef, jamais --admin pour la sécurité) :
- #658 : correctif de nettoyage des textes, fix/qua-19-nettoyage-textes, 4b7663f1 ;
- #657 : exclusion CodeQL et grille ASVS, chore/qua-19-codeql-faux-positifs, c31ec79b ;
- #642 : lots 1a, 1b, 2 et 4 ; fix/qua-19-lots-3-5 (Codex, a7417542, relue : prête) est à y
  intégrer : avance rapide faite en local jusqu'à a7417542, pas poussée. Relais du serveur lus :
  la configuration convient ; la recette sur le site réel suit la mise en production du lot 3.

Visés par le chef le 24 déc. à 14 h 36, à coder test d'abord, une branche chacun :
- fix/qua-19-portees-ecole et fix/qua-19-lecture-cookies (plans sur doc/exp-08-plan-intrusion) ;
- fix/qua-19-en-tete-hote (51c0568f ; la ligne de visa est à commiter dans
  travaux-planner\qua-19-en-tete-hote).

Ce qui attend le chef :
- Faille n° 1 : voir la boîte de la sécurité ;
- le plan de la limite du corps JSON ;
- le plafond de Strix (EXP-08 visé à 14 h 36, questions 1 à 7 acceptées).

Ta base jetable : planner_jetable_qua19, port 3317 (root / test_root, hestim_test, 127.0.0.1).
Les tests d'intégration se lancent un fichier à la fois, avec DB_PORT=3317, après avoir pris
le verrou travaux-planner\verrou-tests.txt.

Règles :
- pas de code hors d'un plan validé ;
- aucun détail d'une faille ouverte hors de travaux-planner\boites\securite\ (ni dans le dépôt,
  ni dans un commit, une PR, une issue ou decisions.md) ;
- serveur en lecture seule seulement, après la confirmation du chef dans ta session :
  ssh -o BatchMode=yes, jamais l'adresse dans le dépôt, jamais un secret affiché ;
- Strix jamais contre la production ;
- suivi.md non modifié ;
- jamais de git push ni de fusion, aucun co-auteur dans les commits.
```
