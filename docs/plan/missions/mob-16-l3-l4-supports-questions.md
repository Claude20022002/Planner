# Mission · MOB-16 lots 3 et 4 · Supports et questions de la classe

| | |
|---|---|
| État | ouverte |
| Agent | Claude (Cursor) |
| Modèle recommandé | Opus : il faut d'abord établir ce que le code de main couvre déjà, puis écrire un avenant juste |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; accord du chef : cap du 25 déc. 10 h 25 ; fichiers de l'enseignant à Cursor (25 déc. vers 10 h 40) |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md), lot L2 |
| Fonction | MOB-16 lots 3 (dépôt de support) et 4 (questions) : l'enseignant dépose et publie un support, lit les questions de son groupe et y répond depuis le téléphone · taille M |
| Branche | `feat/mob-16-3-4-supports-questions`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\mob-16-3-4-supports-questions` |
| Plan de conception | [mob-16-prof-mobile.md](../../conception/application/mob-16-prof-mobile.md) (visé le 18 déc.), § 5, lots 3 et 4 · **avenant à écrire** : MOB-23 lot 1 (#610) a déjà le dépôt de support (`mobile/src/classes/depot.js`, `PartieSupportsEnseignant.jsx`), et MOB-16 1a (#650) le Fil de la classe avec ses réponses. L'avenant dit ce qui manque encore aux premières recettes des lots 3 et 4, et rien d'autre · visé par la coordination de Cursor |

## Critère de « terminé »

Les premières recettes du § 5 de MOB-16 pour les lots 3 et 4 : déposer et publier un lien ou un fichier dans le bon groupe ; lire une question du bon groupe et y répondre, puis retrouver la réponse. Ce qui est déjà couvert sur main est montré par un test ou par une capture, pas recodé.

## Périmètre d'écriture

L'agent peut modifier :

- `mobile/src/classes/`, `mobile/src/enseignant/supports/` et `mobile/src/enseignant/questions/` (créés si l'avenant le demande), `mobile/src/app/classes/`
- `mobile/src/i18n.js` et `mobile/src/navigation/rubriquesEnseignant.js` : ses seules lignes
- `mobile/__tests__/` : ses fichiers de test
- l'avenant, `docs/plan/modules/MOB-application.md` (sa ligne) et sa fiche de session

L'agent ne touche pas :

- `backend/` ; `mobile/src/enseignant/service/` (mission L1) ; `mobile/src/enseignant/seance/`
- `mobile/src/questions/` (écrans de l'étudiant) en écriture : on y lit les lectures communes, on ne les change pas sans le demander
- `docs/plan/suivi.md`

## Ce qui est déjà décidé

- MOB-16, réponses du chef du 18 déc. (§ 3 du plan) ; réponse 5 : rien ne se publie sans réseau.
- Avenant du 24 déc. (coordinateur, 0 h 47) : le lot 1a est couvert par MOB-23 lot 1 pour la feuille, la liste et la fiche d'une classe.

## Questions en attente

À poser par l'agent dans son avenant, avec une proposition chacune.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-16 lots 3 et 4 (supports et questions de la classe), module MOB.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/mob-16-l3-l4-supports-questions.md (branche doc/coordination-cursor-2026-12-24)
et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Lis le plan docs/conception/application/mob-16-prof-mobile.md (§ 3, § 5, § 12) et le code de mobile/src/classes/.
Crée la branche feat/mob-16-3-4-supports-questions depuis origin/main, dans ..\travaux-planner\mob-16-3-4-supports-questions.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
D'abord l'avenant : ce que main couvre déjà des lots 3 et 4, ce qui manque, les fichiers, les tests, tes questions.
Commite-le seul et envoie son SHA à « Coordination Cursor pour Planner » (SendMessage) pour visa.
Règles : pas de code avant le visa ; mémoire du poste basse : Jest en --runInBand, l'émulateur seulement sous le verrou
de tests (..\travaux-planner\verrou-tests.txt : ajoute ta ligne, supprime-la en rendant) ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
Quand tu as fini, dis-le à la coordination : elle relit ta branche, puis pousse.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte | — |
