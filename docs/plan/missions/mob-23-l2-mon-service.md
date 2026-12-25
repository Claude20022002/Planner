# Mission · MOB-23 lot 2 · Mon service de l'enseignant sur le téléphone

| | |
|---|---|
| État | ouverte |
| Agent | Claude (Cursor) |
| Modèle recommandé | Opus : des écrans d'écriture (accepter, refuser, saisir) avec leurs refus du serveur |
| Attribuée le | 2026-12-25, par la coordination de Cursor ; accord du chef : cap du 25 déc. 10 h 25, périmètre du 25 déc. vers 10 h 40 |
| Module et chantier | [MOB](../modules/MOB-application.md) · bloc D (application mobile) · feuille de route [mob-cap-finir-application.md](mob-cap-finir-application.md), lot L1 |
| Fonction | MOB-23 lot 2 : l'enseignant voit et traite les services qu'on lui propose, et tient ses disponibilités et ses vœux depuis le téléphone · taille M |
| Branche | `feat/mob-23-l2-mon-service`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\mob-23-l2-mon-service` |
| Plan de conception | à écrire : section détaillée du lot 2 (MOB-23, § 4.4 : « chacun aura sa section détaillée avant son code »), dans `docs/conception/application/mob-23-l2-mon-service.md` · validé par la coordination de Cursor |

## Critère de « terminé »

Sur le compte enseignant de la démo, à l'émulateur : la tuile « Mon service » s'ouvre depuis Applications ; un service proposé s'accepte ou se refuse avec le même effet que sur le site ; les disponibilités et les vœux se lisent et se modifient, avec les mêmes règles et les mêmes refus que le site. Hors réseau, l'écran le dit et n'envoie rien. Textes en français et en anglais. Tests Jest de la logique et des écrans ; captures à 320 dp et à 200 %.

## Périmètre d'écriture

L'agent peut modifier :

- `mobile/src/enseignant/service/` (créé), `mobile/src/app/service/` (créé)
- `mobile/src/navigation/rubriquesEnseignant.js` : sa seule tuile
- `mobile/src/i18n.js` : ses seules clés
- `mobile/__tests__/` : ses fichiers de test
- son plan, `docs/plan/modules/MOB-application.md` (sa ligne) et sa fiche de session

L'agent ne touche pas :

- `backend/` : les routes existent (`serviceRoutes.js`, `disponibiliteRoutes.js`). S'il en manque une, il s'arrête et le demande
- `mobile/src/classes/` et `mobile/src/enseignant/seance/` (mission L2 et code déjà fusionné)
- `docs/plan/suivi.md`

## Ce qui est déjà décidé

- La demande de report depuis une séance est faite (MOB-16 1b) : ce lot ne la refait pas.
- Mêmes règles que le site : le téléphone n'en invente aucune.
- Rien hors ligne en écriture (MOB-16, réponse 5).

## Questions en attente

À poser par l'agent dans son plan, avec une proposition chacune.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : MOB-23 lot 2 (Mon service de l'enseignant sur le téléphone), module MOB.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/mob-23-l2-mon-service.md (branche doc/coordination-cursor-2026-12-24)
et la feuille de route docs/plan/missions/mob-cap-finir-application.md.
Lis aussi docs/conception/application/mob-23-applications-enseignant.md et mob-16-prof-mobile.md.
Crée la branche feat/mob-23-l2-mon-service depuis origin/main, dans le dossier ..\travaux-planner\mob-23-l2-mon-service.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan n'existe : lis les routes du serveur et les écrans du site, pose tes questions, écris le plan court,
commite-le seul et envoie son SHA à « Coordination Cursor pour Planner » (SendMessage) pour visa.
Règles : pas de code avant le visa ; mémoire du poste basse : Jest en --runInBand, l'émulateur seulement sous le verrou
de tests (..\travaux-planner\verrou-tests.txt : ajoute ta ligne, supprime-la en rendant) ;
fiche de session à jour en fin de session, suivi.md non modifié ; tout est commité ; jamais de git push ; pas de co-auteur.
Quand tu as fini, dis-le à la coordination : elle relit ta branche, puis pousse.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-25 | mission ouverte | — |
