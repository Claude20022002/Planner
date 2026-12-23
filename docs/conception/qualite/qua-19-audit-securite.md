# QUA-19 · Audit de sécurité complet et durcissement — conception

<!-- Rôle : plan de l'audit de sécurité demandé par le chef le 23 déc. 2026 (dépôt, GitHub, serveur),
     des durcissements immédiats et de la façon de traiter les failles sans les montrer dans le dépôt public. -->

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · hors chantier, à la demande du chef (23 déc. 2026) |
| Branche | `etude/qua-19-audit-securite` |
| Rédigé par | Claude Code (Opus 5.5), coordinateur, le 2026-12-23 |
| **Validé** | par Claude20022002 le 2026-12-23 (questions 8, 10 à 13 selon la proposition) |

## 1. Objet et critère de « terminé »

Le chef demande, le 23 déc. vers 9 h 15, « un audit complet de sécurité, il faut que l'on soit plus strict sur la sécurité ». Il a retenu le 23 déc. (outil de questions) :

- **périmètre** : le dépôt (serveur, site, mobile, solveur, scripts), la CI et les réglages de GitHub, et le **serveur Debian** ;
- **durcissements immédiats** : alertes Dependabot, CodeQL en contrôle requis, audit du mobile bloquant dès « haute », recherche des secrets dans tout l'historique Git ;
- **audit en équipe** : Claude, Codex et l'agent de Cursor, le coordinateur relit et réunit ;
- **dépôt public** : chaque faille reste dans un **avis de sécurité privé** de GitHub jusqu'à son correctif. Le passage en privé est écarté pour l'instant (la CI hébergée coûterait environ 600 $ par mois pour ~100 000 minutes, et CodeQL comme la protection de `main` deviendraient payants).

**Terminé** quand :
1. les quatre durcissements sont actifs, et la CI de `main` est verte avec eux ;
2. chaque lot (§ 4.2) a rendu son relevé, relu par le coordinateur ;
3. chaque faille **critique ou haute** est corrigée sur `main`, avec son test de régression qui mord (rouge avant, vert après), et son avis publié ;
4. la [grille ASVS](../../conformite/asvs-5.0-niveau-2.md) est remise à jour (verdicts changés, preuves citées) ;
5. un **bilan public** est écrit dans `docs/conformite/audit-securite-2026-12.md` : méthode, nombre de failles par gravité, ce qui est corrigé, ce qui reste et jusqu'à quand. Aucun détail exploitable d'une faille encore ouverte.

## 2. Ce qui existe

| Domaine | En place | Manque |
|---|---|---|
| Signalement | `SECURITY.md` (QUA-08), signalement privé ouvert (`{"enabled":true}`, vérifié le 23 déc.) | — |
| Secrets | détection des secrets et blocage au push de GitHub **actifs** ; `scripts/verifier-sensible.mjs` dans la CI | motifs génériques (`secret_scanning_non_provider_patterns`) désactivés ; aucun passage sur **l'historique** ; le contrôle des IP reste manuel (fiche du 20 déc.) |
| Dépendances | `scripts/audit.mjs` : serveur, bloque dès « haute », exceptions datées (30 jours) dans `deploy/audit-exceptions.json` (vide) ; site : `npm audit --audit-level=high` (#614) | **alertes Dependabot désactivées** ; **mobile** : seul « critique » bloque (`ci-cd.yml`, lignes 195-196) ; aucun SBOM (ASVS 15.1.2) |
| Analyse du code | — | **aucune** (pas de CodeQL ni d'équivalent) |
| CI | `permissions: contents: read` au niveau du fichier ; aucun `pull_request_target` | actions tirées par étiquette (`@v7`), pas par empreinte de commit |
| `main` | jeu de règles « Protection de main » (13 déc.) : PR, 7 contrôles requis, `CODEOWNERS`, squash, ni réécriture ni suppression | — |
| Application | grille ASVS 5.0 niveau 2 (QUA-17, 11 déc.) : 253 exigences, 12 **absentes**, beaucoup « en partie » ; skill `securite-droits` ; journal de sécurité (migration 0036) | la grille est une **lecture**, pas un essai : EXP-08 (test d'intrusion) est « à faire » |
| Serveur | Debian, n8n seul ; Planner pas encore déployé | aucun relevé de durcissement (SSH, pare-feu, ports, conteneurs, mises à jour) |

**Mesure du 23 déc. (9 h 20)** sur `mobile/package-lock.json` de `main` : `npm audit --omit=dev` trouve **24 failles : 17 hautes, 7 moyennes** (`ws`, `plist`, `domutils`, `css-what`, `minimatch`, `semver`, `terser`…). Certaines n'ont aucun correctif publié (`domutils`, `css-what`), d'autres seulement par `--force`, qui change la version d'Expo. Passer le mobile à « haute » sans préparation rendrait toutes les PR rouges.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Périmètre | dépôt + GitHub ; serveur plus tard | **dépôt + GitHub + serveur Debian** (23 déc.) | réglé |
| 2 | Où vont les failles ? | avis privés de GitHub | **public + avis privés** (23 déc.) | réglé |
| 3 | Durcissements immédiats | les quatre | **Dependabot, CodeQL requis, mobile « haute », secrets de l'historique** (23 déc.) | réglé |
| 4 | Qui fait l'audit ? | en équipe | **en équipe** (23 déc.) | réglé |
| 5 | Échelle de gravité et délais | CVSS 4.0 ; critique : correctif sous 72 h ; haute : 7 jours ; moyenne : 30 jours ; basse : au plan du module. Rien d'autre n'est fusionné avant une critique | retenu (chef, 23 déc.) | réglé |
| 6 | Mobile à « haute » alors que 17 failles hautes sont là | le mobile passe par `scripts/audit.mjs`, comme le serveur. Ce qui se corrige sans changer Expo est corrigé ; le reste devient une **exception par avis**, avec sa raison (outillage de build absent de l'application installée, si c'est prouvé) et 30 jours d'expiration. Une exception non prouvée n'est pas acceptée | retenu (chef, 23 déc.). **Avenant du 23 déc.** (chef, outil de questions) : `audit.mjs` refusait toute exception dès qu'un correctif est publié, même bloqué par un parent. Une exception peut dire `bloque_par` (la chaîne depuis une dépendance directe) ; chaque audit vérifie que la plus haute version permise de chaque maillon bloque encore, sinon il échoue. Mesure : 4 avis hauts (et non 17, qui comptaient les paquets héritiers) ; `ws` corrigé par `engine.io-client` 6.6.9 ; `domutils` (2) et `plist` en exceptions bloquées | réglé |
| 7 | Correctif d'une faille | PR publique **au titre neutre** (ex. « contrôle d'accès des pièces jointes »), fusion dès la CI verte, avis publié après. Le fork privé de l'avis n'a pas de CI : il ne sert que pour une faille critique. Planner n'a pas encore d'école extérieure en production, la fenêtre d'exposition est courte | retenu (chef, 23 déc.) | réglé |
| 8 | Secret trouvé dans l'historique | **changer le secret aussitôt**, ne pas réécrire l'historique (`--force` interdit). Le rapport de gitleaks reste hors du dépôt | retenu (chef, 23 déc., validation du plan) | réglé |
| 9 | Serveur Debian | je prépare une liste de commandes **en lecture seule** (SSH, pare-feu, ports, conteneurs, mises à jour, n8n), tu les lances ou tu m'autorises à les lancer une fois ; aucune modification sans plan à part | retenu : **je lance**, après validation de la liste par le chef (chef, 23 déc.) | réglé |
| 10 | Essai dynamique (EXP-08) | après la lecture : OWASP ZAP et Strix sur une **installation locale jetable**, données fictives, jamais le serveur. EXP-08 reste la fonction du test d'intrusion avant toute école extérieure ; QUA-19 en fait la première passe | retenu (chef, 23 déc., validation du plan) | réglé |
| 11 | CodeQL | langages `javascript-typescript`, `java` (solveur) et `actions` (workflows) ; requis dans le jeu de règles **après** un premier passage vert, quand les alertes hautes sont traitées | retenu (chef, 23 déc., validation du plan) | réglé |
| 12 | Ordre avec le travail en cours (MOB-23 7a, E9) | le lot 0 tout de suite (par moi). Lots A et D par moi, après « Reste à faire » de la session. Codex après 7a, Cursor après les écrans de 7a | retenu (chef, 23 déc., validation du plan) | réglé |
| 13 | Actions de la CI | tirer chaque action tierce par **empreinte de commit** (`actions/checkout@<sha> # v7`), mises à jour par Dependabot | retenu (chef, 23 déc., validation du plan) | réglé |

## 4. Solution

### 4.1 Lot 0 : durcissements (coordinateur, puis chef pour les réglages)

| N° | Quoi | Qui | Preuve |
|---|---|---|---|
| D1 | Alertes et mises à jour de sécurité de Dependabot ; `.github/dependabot.yml` pour `npm` (`backend`, `frontend`, `mobile`, `shared` si utile), `maven` (`solver`), `github-actions`, groupées par semaine | chef (réglage) ; fichier par moi | `gh api …/vulnerability-alerts` répond 204 |
| D2 | `.github/workflows/codeql.yml` (question 11), à chaque PR vers `main` et chaque semaine | moi | premier passage vert ; contrôle ajouté au jeu de règles par le chef |
| D3 | Mobile par `scripts/audit.mjs` (question 6) ; correctifs sans changement d'Expo ; exceptions datées | moi | « Test Mobile » vert, `deploy/audit-exceptions.json` relu ; test de `audit.test.mjs` pour le mobile |
| D4 | gitleaks sur tout l'historique, **une fois, en local**, rapport hors du dépôt ; puis une étape gitleaks à chaque PR | moi | rapport lu, secrets éventuels changés (question 8) ; étape verte |
| D5 | Motifs génériques de la détection de secrets | chef (réglage) | réglage `enabled` |

### 4.2 Lots de l'audit (en équipe)

Chaque lot lit le code contre les chapitres d'ASVS cités, puis cherche les scénarios d'attaque. Il rend un **relevé** : gravité, chemin, preuve, correctif proposé. Un relevé ne va **jamais** dans le dépôt : il passe par la boîte de sortie de l'agent (hors du dépôt), puis le coordinateur en fait un avis privé en brouillon.

| Lot | Agent | Ce qu'il lit | ASVS |
|---|---|---|---|
| A | Claude (coordinateur) | authentification, MFA, OIDC, sessions, jetons, rôles et portées (ADM-01), **isolation entre écoles** (I-1 à I-16), journal de sécurité | V6, V7, V8, V9, V10, V16 |
| B | Codex | serveur : injections (requêtes brutes de Sequelize), validation des entrées, fichiers déposés et MinIO, envois sortants (SSRF), limites de débit, appels au solveur, configuration et secrets | V1, V2, V4, V5, V11, V12, V13, V15 |
| C | Agent de Cursor | site et mobile : XSS, CSP, stockage dans le navigateur et sur le téléphone, liens profonds, cache et coffre du mobile, dépendances du client | V3, V14 |
| D | Claude + chef | CI et GitHub (permissions, secrets d'Actions, jeu de règles, `CODEOWNERS`, images publiées) ; serveur Debian (question 9) | V13, V15 |
| E | plus tard (question 10) | essai dynamique sur installation locale jetable | toutes |

```mermaid
sequenceDiagram
    participant Ag as Agent (lot A à D)
    participant Bo as Boîte de sortie (hors dépôt)
    participant Co as Coordinateur
    participant Av as Avis privé GitHub
    participant Ch as Chef
    participant Pr as PR publique au titre neutre
    Ag->>Bo: relevé (gravité, chemin, preuve)
    Bo->>Co: lecture, recoupe, gravité CVSS 4.0
    Co->>Av: brouillon d'avis (privé)
    Co->>Ch: critique ou haute : prévenu aussitôt
    Co->>Pr: correctif + test qui mord (plan court)
    Ch->>Pr: fusion (--admin, tête relue)
    Co->>Av: avis publié, grille ASVS et bilan à jour
```

### 4.3 Règles pendant l'audit

- Aucun essai sur une installation réelle ni sur le serveur ; aucune donnée réelle.
- Aucun détail d'une faille ouverte dans un commit, un titre de PR, une issue, `decisions.md` ou une fiche de session : « faille n° k, gravité haute, avis privé » suffit.
- Un correctif suit la règle d'un correctif : plan court, test de régression, relecture, CI verte.
- Les secrets ne sont jamais affichés (liste blanche, empreintes), y compris dans les relevés.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/qualite/qua-19-audit-securite.md` | créé | ce plan | 200 lignes |
| `.github/dependabot.yml` | créé | D1 | 50 lignes |
| `.github/workflows/codeql.yml` | créé | D2 | 60 lignes |
| `.github/workflows/ci-cd.yml` | modifié | D3 (mobile par `audit.mjs`), D4 (gitleaks), question 13 | quelques lignes |
| `scripts/audit.mjs`, `scripts/tests/audit.test.mjs` | modifiés | D3 : le mobile | < 300 lignes chacun |
| `deploy/audit-exceptions.json` | modifié | D3 : exceptions datées du mobile | — |
| `mobile/package-lock.json` | modifié | D3 : correctifs sans changement d'Expo | — |
| `docs/conformite/asvs-5.0-niveau-2.md` | modifié | verdicts après correctifs | — |
| `docs/conformite/audit-securite-2026-12.md` | créé | bilan public, à la fin | 150 lignes |
| `docs/plan/modules/QUA-qualite-docs.md` | modifié | ligne QUA-19 | une ligne |

Les correctifs de failles ont chacun leur branche `fix/qua-19-<mot neutre>` et leur plan court.

## 6. Données et migration

Aucune pour l'audit. Un correctif qui demande une migration remonte au chef (numéro réservé par le coordinateur).

## 7. Sécurité, isolation et exigences produit

L'audit **est** la vérification de sécurité : canaux d'isolation I-1 à I-16 (lot A), droits par rôle d'ADM-01, données de mineurs (lot A pour l'accès, lot B pour les fichiers). EP-18 et EP-19 : sans objet, sauf si un correctif du mobile change le poids de l'application (mesuré alors).

## 7 bis. Ce que disent les études

- **QUA-17** (conformité, 11 déc.) : la grille ASVS est la base de l'audit ; sa règle de la question 7 (« un défaut exploitable n'entre dans le dépôt qu'après son correctif ») est reprise au § 4.3.
- **EXP-08** (test d'intrusion avant toute école extérieure) : QUA-19 en fait la première passe ; EXP-08 garde le test de charge et l'essai final.
- **Extensions examinées le 25 oct.** : Strix accepté sous conditions, jamais sur la production (question 10).
- **Supervision du 30 oct.** : aucune erreur hors du serveur ; l'audit ne propose aucun service tiers qui recevrait des données.
- Public visé : toutes les écoles ; rien de propre à une école.
