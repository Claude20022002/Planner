# Session du 2026-12-11 · QUA-16 · `doc/qua-16-prd-app-flow`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5 ; Fable 5.2 n'était pas disponible, signalé au chef) |
| Chantier | QUA, documentation seule, en parallèle des blocs D et B (décision du chef du 11 déc.) |
| Mission | `docs/plan/missions/qua-16-17-prd-conformite.md` (sur `doc/coordination-2026-12-11`, pas encore sur `main`) |
| Dossier de travail | `..\travaux-planner\qua-16-prd-app-flow` |
| Dernier commit | celui de cette fiche ; documents : `e675ac59` |

## Objectif de la session

QUA-16 : décrire le produit rôle par rôle (PRD), les écrans et leurs enchaînements (app flow), un design brief court, et remettre à jour la feuille de route.

## Plan

[docs/conception/qualite/qua-16-prd-app-flow.md](../conception/qualite/qua-16-prd-app-flow.md), **validé par le chef le 11 déc.** (outil de questions) : questions 1 à 14 telles que proposées.

## Fait

| Commit | Contenu |
|---|---|
| `d95e11f8` | plan de conception, commité seul |
| `727514a4` | plan : validation du chef inscrite |
| `d0a94e72` | QUA-16a : `docs/plan/prd-par-role.md` |
| `e7f2aca0` | QUA-16b : `docs/plan/app-flow.md` (sept diagrammes mermaid) |
| `3deabc25` | QUA-16c : `docs/plan/design-brief.md` (68 lignes) |
| `0aefbe10` | QUA-16c : `docs/plan/feuille-de-route.md` réécrite |
| `e675ac59` | liens des trois documents neufs dans le tableau du README du plan ; lignes QUA-16 et QUA-17 du module QUA |

**Constats principaux** (détail dans les documents) :
- sur `main`, les douze rôles sont en base, mais aucune route n'appelle encore `exigerDroit` : les droits nommés de `matrice.js` (75) attendent les lots b et c d'ADM-01 ;
- un compte `admin` porte les huit rôles du personnel ; l'intervenant et l'observateur ne peuvent être donnés à personne avant #437 ;
- documents, stages, anciens et Bibliothèque n'ont aucun droit nommé ;
- plusieurs fichiers de module ont un état en retard sur `main` (ADM, COU, DOC, EDT, MOB, BIB, QUA) : liste dans le PRD, § 17 ;
- FIN-01, INS-01, INS-03 et RHP-01 n'ont fusionné que leur plan, pas de code ;
- dans l'application, les Activités (`/jeux`) n'ont pas d'entrée dans les onglets.

## Vérifié

- Chaque chemin de fichier cité dans le PRD existe sur `b0bf708a` (vérifié par script) ; les numéros de ligne de `App.jsx`, `navigation.jsx`, `matrice.js` et des services ont été relevés dans les fichiers.
- Aucun nom d'école, aucune adresse IP ni aucun domaine réel dans les fichiers de la branche (recherche à la main : `scripts/verifier-neutre.mjs` ne lit pas `docs/`).
- `origin/main` n'a pas bougé pendant la session (`b0bf708a`) : aucune remise à jour nécessaire (question 11 du plan).
- **Non vérifié** : le rendu des diagrammes mermaid. L'outil de rendu n'a pas été installé (téléchargement refusé) ; à regarder dans l'aperçu de la PR.

## Questions

Posées dans les documents, chacune avec sa proposition ; aucune ne bloque la relecture.

| N° | Question | Où | État |
|---|---|---|---|
| PRD 1 | Identifiant pour les fonctions d'avant le plan ? | `prd-par-role.md`, § 17 | proposition : non |
| PRD 2 | Décrire les douze menus à la fusion du lot d d'ADM-01 ? | idem | proposition : oui, par le coordinateur |
| PRD 3 | Droits nommés pour documents, stages, anciens, Bibliothèque ? | idem | proposition : avenant d'ADM-01 au chef (sécurité) |
| PRD 4 | Surveillances de l'enseignant absentes (`/mes-examens`, `examens.lire`) | idem | proposition : à porter au lot c3a (#438) |
| PRD 5 | Comptes séparés pour SAL, CPT, VIE pendant le pilote ? | idem | proposition : non avant #437 |
| PRD 6 | `seances.viser` n'est admis par aucune route | idem | proposition : à trancher dans #438 |
| App flow 2 | Activités sans entrée dans les onglets de l'application : voulu ? | `app-flow.md`, § 8 | proposition : le test A/B/C tranche |
| Feuille 1 | Bloc A « ouvert, en attente » ou en pause ? | `feuille-de-route.md`, § 5 | proposition : reste ouvert |
| Feuille 2 | Quand s'ouvre le bloc E ? | idem | proposition : à la fermeture de B ou de D |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : **QUA-16 → documents écrits, relecture du coordinateur attendue**, puis PR.
- QUA-17 : à commencer (plan à écrire sur `doc/qua-17-conformite`).
- Le fichier du module QUA porte déjà les lignes QUA-16 et QUA-17 sur cette branche : la branche de QUA-17 ne touchera pas ce fichier avant la fusion de celle-ci, pour éviter un conflit.

## Reste à faire, dans l'ordre

1. Relecture de la branche par le coordinateur (skill `relecture-branche`), puis push et PR par le chef.
2. QUA-17, plan de conformité : nouvelle session (prompt ci-dessous).

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\qua-16-prd-app-flow" push -u origin doc/qua-16-prd-app-flow
gh pr create --base main --head doc/qua-16-prd-app-flow --title "QUA-16 : PRD par rôle, app flow, design brief et feuille de route" --fill
```

## Prompt de reprise

```text
Tu travailles sur Planner, module QUA. QUA-16 est écrit (branche doc/qua-16-prd-app-flow,
dossier ..\travaux-planner\qua-16-prd-app-flow, fiche docs/sessions/2026-12-11-doc-qua-16-prd-app-flow.md) :
ne le modifie que si le coordinateur ou le chef le demande.
Ta mission maintenant : QUA-17, le plan de conformité (loi 09-08, RGPD, OWASP ASVS niveau 2).
Modèle : le plus capable que tu as (Fable 5.2, sinon Opus 5.5) ; dis-le au chef si ce n'est pas le cas.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md (sur origin/main), puis la fiche
docs/plan/missions/qua-16-17-prd-conformite.md (sur origin/main, ou sur doc/coordination-2026-12-11).
Puis :
  git fetch origin
  git worktree add -b doc/qua-17-conformite "..\travaux-planner\qua-17-conformite" origin/main
Écris le plan court docs/conception/qualite/qua-17-conformite.md (modèle docs/plan/modeles/conception.md) :
la structure de docs/plan/conformite.md (et d'annexes sous docs/conformite/ si le registre est long),
les sources (backend/models/, migrations, docs/envois-sortants.md, deploy/, SECURITY.md, skill securite-droits,
audit d'isolation, tests), la méthode pour le registre des traitements et la grille ASVS, et tes questions
numérotées, chacune avec sa proposition. Commite-le seul, puis demande sa validation au chef.
Aucun document final avant son « validé ».
Pour l'ASVS, lis la version en vigueur à la source officielle de l'OWASP ; pour la loi 09-08 et le RGPD,
cite les articles. Le document dit clairement qu'il n'est pas un avis juridique, avec en tête la liste
de ce qu'un juriste doit vérifier avant la première donnée réelle de mineur.
Ne touche pas docs/plan/modules/QUA-qualite-docs.md avant la fusion de la branche de QUA-16 (la ligne QUA-17 y est déjà).
Règles : questions avant toute supposition ; aucune donnée réelle (dépôt public) ; git add fichier par fichier ;
aucune mention de Claude ni d'IA dans les commits ; fiche de session à jour, suivi.md non modifié ; jamais de git push.
```
