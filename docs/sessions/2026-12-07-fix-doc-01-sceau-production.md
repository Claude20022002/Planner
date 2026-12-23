# Session du 2026-12-07 · DOC-01 · `fix/doc-01-sceau-production`

| | |
|---|---|
| Fait par | agent (Qoder) |
| Chantier | DOC |
| Dossier de travail | `.travaux/doc-01-sceau` |
| Dernier commit | ce commit (code, documentation et cette fiche) |

## Objectif de la session

Traiter le point 1 de la relecture du coordinateur sur #419 (DOC-01/02), fusionnée le 7 déc. : la
clé du sceau des documents se dérivait de `JWT_SECRET` quand `DOCUMENTS_CLE_HMAC` manquait, si bien
qu'une fuite du secret de session compromettait aussi les certificats et les diplômes déjà délivrés.

La réponse du chef, donnée en séance le 7 déc. : **refus en production seul** — en production le
serveur refuse de démarrer sans clé dédiée ; en développement, le repli sur le secret de session
reste toléré pour qu'une installation neuve fonctionne sans réglage.

## Plan

Correctif court, sans migration :

- Le repli dérivé de `JWT_SECRET` disparaît en production, à l'usage comme au démarrage.
- `cles()` répond 503 `SCEAU_INDISPONIBLE` en production quand `DOCUMENTS_CLE_HMAC` est vide : une
  route qui scelle ou qui vérifie ne peut plus produire un sceau au secret de session.
- Nouveau contrôle `verifierCleSceau()`, appelé en tête de `server.js` avant la connexion à la
  base : en production, clé absente ou illisible → le processus s'arrête avec un message explicite.
- La variable entre dans `backend/.env.example` et dans `DEPLOIEMENT.md`, avec l'avertissement
  « jamais la valeur de `JWT_SECRET` ».

## Fait

- `backend/services/documents/empreinte.js` : `enProduction()`, refus en production dans `cles()`
  (503 `SCEAU_INDISPONIBLE`, même message que l'absence de réglage), et `verifierCleSceau()` qui
  refuse une clé absente ou illisible au démarrage ; en-tête de fichier réécrit.
- `backend/server.js` : `verifierCleSceau()` appelé avant `testConnection()`, import commenté.
- `backend/.env.example` : bloc `DOCUMENTS_CLE_HMAC` (format `version:64 hexadécimaux`, rotation,
  consigne de ne jamais réutiliser `JWT_SECRET`).
- `DEPLOIEMENT.md` : variable ajoutée à la liste de production et à la checklist du premier
  déploiement.
- `backend/tests/utils/documentsSceau.test.js` (nouveau, 9 cas) : repli permis hors production ;
  503 à l'usage sans clé ni secret ; refus de démarrage en production sans clé ; clé illisible
  (format faux, versions dupliquées) ; sceau versionné et contenu modifié refusé ; rotation où la
  nouvelle clé scelle et où l'ancienne vérifie encore ; version inconnue refusée.

## Vérifié

- `npm test` (backend) : **881/881** tests verts, 72 suites, les 9 nouveaux compris.
- `documentsDeuxEcoles` sur base jetable `doc01_test` (MySQL 8.4, port 3309) : **29/29** tests
  verts — délivrance, sceau, révocation et journal inchangés en `NODE_ENV=test`.
- `npx eslint` sur `services/documents/empreinte.js`, `server.js` et le nouveau test : aucune erreur.
- `node scripts/verifier-neutre.mjs` et `node scripts/verifier-ton.mjs` : verts.
- Reste à la CI : les 7 contrôles et le parcours de démonstration.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | DOC-01, sceau : supprimer le repli sur `JWT_SECRET` ? | Refus en production seul : démarrage arrêté sans `DOCUMENTS_CLE_HMAC`, repli toléré en développement (chef, 7 déc.) | Traitée |

## État laissé

- Sceau des documents : clé dédiée obligatoire en production, à la signature comme au démarrage ;
  repli de développement conservé.
- Reconnaissance de compatibilité : les sceaux déjà calculés avec la clé dérivée (version `socle`)
  ne se vérifient plus en production. Aucun document n'ayant été délivré hors démonstration, aucune
  reprise de données n'est nécessaire ; si une école avait délivré sous `socle`, il faudrait
  conserver l'ancienne valeur de `JWT_SECRET` dans `DOCUMENTS_CLE_HMAC` sous la version `socle`.

## Reste à faire, dans l'ordre

1. Fusion de cette branche (au chef).
2. #420 (DOC, lot serveur + web) : à ouvrir après la fusion de DOC-01 et DOC-02 — ordre confirmé le
   7 déc. ; DOC-02 est fusionnée (#431), cette branche est la dernière pièce.
3. Prévenir l'administrateur de l'installation pilote : sans `DOCUMENTS_CLE_HMAC`, le serveur ne
   démarre plus.

## Commandes pour le chef de projet

```powershell
git -C ".travaux/doc-01-sceau" push -u origin fix/doc-01-sceau-production
gh pr create --base main --head fix/doc-01-sceau-production --title "DOC-01 : clé de sceau dédiée obligatoire en production" --fill
```

## Prompt de reprise

```text
Tu reprends DOC-01 (documents vérifiables) du chantier DOC, sur la branche
fix/doc-01-sceau-production, dans le dossier .travaux/doc-01-sceau.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md, la conception
docs/conception/documents/doc-01-certificats.md et cette fiche
(docs/sessions/2026-12-07-fix-doc-01-sceau-production.md).
Fait : repli sur JWT_SECRET supprimé en production (503 SCEAU_INDISPONIBLE à l'usage,
démarrage refusé sans DOCUMENTS_CLE_HMAC), variable documentée, 9 tests unitaires.
Reste : fusion (au chef), puis ouvrir #420 (lot serveur + web) sur une branche neuve.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; seul le chef fusionne.
```
