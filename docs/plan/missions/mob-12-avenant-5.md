# Mission · MOB-12 · avenant 5 : barre Applications, centre des écrans, fond et alertes

| | |
|---|---|
| État | **ouverte** le 2026-12-13 |
| Agents | **session Claude neuve** (lots 13a à 13d, intégration, puis lot 12) · **Codex** (lot 13e) · **agent de Cursor** (recette, après 13e) |
| Modèle recommandé | Claude : le plus capable (Fable 5.2, sinon Opus 5.5), tous les écrans et la navigation ; Codex : le plus fort, effort moyen, un composant borné |
| Attribuée le | 2026-12-13, par le coordinateur ; accord du chef : oui, le 2026-12-13 (répartition Claude + Codex, recette de Cursor après 13e) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D |
| Fonction | les demandes de l'essai du chef du 13 déc. sur la version C · taille L |
| Branches | `feat/mob-ab-c` (#457, brouillon, tête locale `b0ead9d6`, non poussée) ; Codex : `feat/mob-ab-c-bandeau`, depuis `b0ead9d6` |
| Dossiers de travail | `..\travaux-planner\mob-ab-c` (Claude) ; `..\travaux-planner\mob-ab-c-bandeau` (Codex) |
| Plan | [avenant 5](../../conception/application/mob-ab-c-avenant-5.md) (sur `feat/mob-ab-c`), **validé par le chef le 13 déc.** |

## Critère de « terminé »

Celui du § 1 de l'avenant : les quatre demandes livrées, vues sur l'émulateur (clair, sombre, texte à 200 %, TalkBack) puis sur le téléphone du chef ; tests du mobile et lint verts ; `node scripts/verifier-neutre.mjs` propre ; fiche de session à jour.

## Qui écrit quoi

Le tableau « Qui écrit quoi » du § 5 de l'avenant fait foi. En bref : la session Claude tient la navigation, les onglets, les en-têtes, Aujourd'hui et le fond ; Codex tient `mobile/src/alertes/BandeauChangements.jsx`, `mobile/src/alertes/bandeau.js`, `mobile/src/alertes/liste.js` et le test `mobile/__tests__/bandeau-changements.test.js`, sans toucher `app/(onglets)/index.jsx`.

Personne ne touche : `docs/plan/suivi.md`, `docs/plan/decisions.md`, `shared/charte/**` (lecture seule), `mobile/src/justificatifs/**`.

## Étapes

**Session Claude** :

1. Lire l'avenant 5, l'avenant 4 et la fiche [MOB-12](mob-12-finir-version-c.md). L'émulateur `hestim_pixel`, le serveur de démo (port 5000) et Metro (port 8081, rechargement à chaud) tournent déjà, lancés par le coordinateur : ne pas les relancer, les modifications se voient en direct.
2. Lots 13a, 13b, 13c, 13d, dans l'ordre ; un commit par lot ; une capture de l'émulateur par lot. Message au coordinateur après 13b.
3. Quand le coordinateur a relu et commité le lot 13e de Codex sur `feat/mob-ab-c-bandeau` : le fusionner (fusion simple), placer le bandeau en tête d'Aujourd'hui et la pastille sur la cloche.
4. Lot 12 en dernier.
5. Ne pas pousser : le coordinateur relit, puis pousse `feat/mob-ab-c` avec l'accord du chef.

**Codex** : après le plan court du proxy (mission [BIB-07a proxy](bib-07a-proxy-depots.md)), le lot 13e, d'après les § 3.5 et 5 de l'avenant. Rapport dans `sortie\`.

**Ajouts du chef, 13 déc. après-midi** (à reporter au § 5 de l'avenant par la session Claude, dans son prochain commit de plan) :

- **13f, liens dans les textes** (Codex, `feat/mob-ab-c-liens` depuis `b0ead9d6`, dossier `..\travaux-planner\mob-ab-c-liens`) : une adresse dans le texte d'une annonce ou d'un événement devient une **pastille de lien** (icône, nom du site, flèche ↗) qui ouvre le navigateur intégré ; TalkBack lit « Lien, <site> ». Fichiers de Codex : `mobile/src/ui/TexteAvecLiens.jsx` et `mobile/src/ui/liensTexte.js` (neufs), leur test, `mobile/src/app/annonce/[id].jsx`, `mobile/src/app/evenement/[id].jsx`, les textes `app.liens.*`.
- **13g, supports d'un événement** : l'écran de l'événement montre l'affiche et les pièces jointes, après S1 (serveur, Codex, migration 0116, plan au chef). La session Claude le fait après avoir fusionné 13f, car il touche `evenement/[id].jsx`.

**Agent de Cursor** : à son retour, la recette de la version C **après** le lot 13e (message mis à jour dans sa boîte).

## Prompt à donner à la session Claude

```text
Tu travailles sur Planner. Ta mission : MOB-12, avenant 5 de la version C (barre Applications,
centre des écrans, fond, alertes), bloc D.
Lis d'abord AGENTS.md, CLAUDE.md, docs/plan/README.md, puis ta fiche de mission
docs/plan/missions/mob-12-avenant-5.md (sur main), puis le plan validé
docs/conception/application/mob-ab-c-avenant-5.md (sur feat/mob-ab-c, commit b0ead9d6).
Branche : feat/mob-ab-c, dans le dossier ..\travaux-planner\mob-ab-c. Elle a un commit local non poussé.
L'émulateur hestim_pixel, le serveur de démo (port 5000) et Metro (8081, rechargement à chaud) tournent :
ne les relance pas, le chef voit chaque modification en direct.
Tu fais les lots 13a à 13d, un commit par lot, une capture par lot ; tu n'écris pas les fichiers de Codex
(lot 13e, § 5 de l'avenant). Message au coordinateur (« Coordination Planner du 13 décembre ») après 13b.
Règles : pas de code hors du plan ; questions avant toute supposition ; git add <fichiers> ;
jamais .agents/, backend/.expo/ ni skills-lock.json ; aucune mention de Claude ou d'IA dans les commits ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-13 | avenant 5 écrit par le coordinateur, visé par le chef (`b0ead9d6`, local) ; dossier de Codex créé ; prompt donné au chef | ouverte |
