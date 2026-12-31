# Mission · QUA-18 · Cahier des charges d'ingénieur de Planner

| | |
|---|---|
| État | ouverte |
| Agent | Claude, nouvelle session (VS Code) |
| Modèle recommandé | Claude Opus 5.5 : document large, qui croise l'architecture, les mesures et le produit |
| Attribuée le | 2026-12-19, par le coordinateur ; demande et réponses du chef le 19 déc. (7 h 32, puis outil de questions) |
| Module et chantier | [QUA](../modules/QUA-qualite-docs.md) |
| Fonction | QUA-18 : un cahier des charges d'ingénieur, tenu à jour, qui présente Planner et chiffre l'infrastructure nécessaire · taille L |
| Branche | `doc/qua-18-cahier-des-charges`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\qua-18-cahier` |
| Plan de conception | à écrire : `docs/conception/qualite/qua-18-cahier-des-charges.md`, **visa du chef** (taille L) |

## Ce que demande le chef (19 déc.)

> « Il nous faut un cahier des charges professionnel d'ingénieur qui sera mis à jour, avec les diagrammes, la présentation, la problématique, etc. sur ce projet, avec des images, avec une bonne structure. À l'intérieur, il faudra parler aussi des besoins matériels (l'infrastructure nécessaire pour un déploiement correct, "des mesures", et une utilisation optimale). Au fur et à mesure, on va le corriger. »

## Ce qui est déjà décidé (chef, 19 déc., outil de questions)

1. **Lecteurs** : l'équipe et les écoles. C'est le document de référence de l'équipe et des agents. On peut aussi le remettre à une école ou à son DSI. Il est technique et chiffré, sans aucune donnée d'une école réelle (dépôt public).
2. **Format** : **source en Markdown, puis LaTeX, puis PDF**. La source vit dans le dépôt et se corrige par commits. Le PDF est tiré à chaque version.
3. **Mesures** : la V1 s'appuie sur l'existant :
   - le profil du serveur Debian ;
   - le cas réel du solveur, en chiffres agrégés seulement ;
   - E6a.

   Ensuite viennent **E6b** (en cours sur le serveur le 19 déc., fin vers 19 h 45) et **un essai de charge à planifier** : nombre d'utilisateurs simultanés par taille d'école.
4. **Rédacteur** : une nouvelle session Claude. Le coordinateur relit.

## Sources à exploiter

- Le produit et les modules : `docs/plan/README.md`, `docs/plan/modules/*.md`, `docs/plan/decisions.md`.
- L'architecture : `docs/architecture/` (diagrammes de composants, de déploiement et de paquetages, plus `vue-d-ensemble/`), `README.md`, `DEPLOIEMENT.md`.
- L'infrastructure et les mesures : `docs/SERVER_PROFILE.md`, `docs/recette/`, `docs/conception/moteur-planification/` (E6, cas réel). Les résultats d'E6b seront à reprendre quand le coordinateur les aura lus.
- Le contexte et la problématique : `docs/etude-marche/`, `docs/plans/plan-produit/04-plan-fusionne.md`. Le sujet PACTE d'origine, `docs/ecole/`, sert de source seulement.
- Les chiffres du cas réel : **seulement** ceux qui sont agrégés dans `docs/plan/decisions.md` (ligne du 19 déc., 2 h 00). Jamais les fichiers de `travaux-planner\donnees-terrain\`.

## Périmètre d'écriture

L'agent peut modifier :

- `docs/cahier-des-charges/**` : la source Markdown, ses images et diagrammes, le gabarit LaTeX et le script de génération du PDF ;
- `docs/conception/qualite/qua-18-cahier-des-charges.md` : le plan ;
- `docs/plan/modules/QUA-qualite-docs.md`, pour la ligne de QUA-18 ;
- sa fiche de session dans `docs/sessions/`.

L'agent ne touche pas :

- `docs/plan/suivi.md` ni `docs/plan/decisions.md`, que tient le coordinateur ;
- le code, les fichiers de configuration de la CI, le serveur ;
- tout le reste. S'il doit en sortir, il s'arrête et le demande.

## Questions en attente (à poser au chef dans le plan)

| N° | Question | Proposition | À qui |
|---|---|---|---|
| 1 | Chaîne Markdown → LaTeX → PDF : pandoc et LaTeX ne sont pas installés sur le poste | Une image Docker `pandoc/latex`, à la version épinglée, lancée par un script de `docs/cahier-des-charges/`, sans rien installer dans le système. Les diagrammes Mermaid sont rendus en SVG ou PDF avant la conversion (image `mermaid-cli`). | chef (outillage) |
| 2 | Le PDF est-il commité, ou seulement produit ? | Seulement produit, et ignoré par git. Un PDF par version marquée est joint aux versions publiées. | chef |
| 3 | Plan type du document | Celui d'un cahier des charges d'ingénieur. Voir la liste ci-dessous. | chef |
| 4 | Gestion des versions du document | Un numéro (V1, V1.1…), un tableau des révisions en tête, une marque git par version publiée. | chef |
| 5 | L'essai de charge : qui, quand, sur quelle machine | Il doit avoir son propre plan (EXP ou MOT). Ici, on ne fait que le citer comme « à mesurer ». | chef |

Pour la question 3, le plan proposé est le suivant :
- contexte ;
- problématique ;
- objectifs ;
- périmètre ;
- acteurs et rôles ;
- besoins fonctionnels par module ;
- besoins non fonctionnels : sécurité, données personnelles, disponibilité, performances ;
- architecture : diagrammes de composants, de déploiement et de séquence ;
- **besoins matériels et infrastructure**, mesurés : serveur, mémoire, cœurs, stockage, sauvegardes, réseau, dimensionnement par taille d'école ;
- exploitation et supervision ;
- planning et jalons ;
- risques ;
- critères de recette ;
- glossaire ;
- annexes.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : QUA-18 (cahier des charges d'ingénieur), module QUA.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
puis ta fiche de mission docs/plan/missions/qua-18-cahier-des-charges.md (sur la branche doc/coordination-2026-12-14-soir tant qu'elle n'est pas fusionnée).
Branche : doc/qua-18-cahier-des-charges, depuis origin/main, dans le dossier ..\travaux-planner\qua-18-cahier.
Tu n'écris que dans le périmètre de la fiche. S'il faut en sortir, arrête-toi et demande.
Aucun plan n'existe : pose d'abord tes questions au chef (outil de questions, chacune avec ta proposition ; la fiche en liste 5).
Ensuite, écris le plan docs/conception/qualite/qua-18-cahier-des-charges.md et fais-le viser par le chef (taille L). Commite le plan seul.
Puis rédige la V1 : Markdown, diagrammes, images, et le PDF par la chaîne retenue.
Dépôt public : aucune IP, aucun nom de personne ou d'école réelle, et aucun fichier de travaux-planner\donnees-terrain.
Règles : questions avant toute supposition ; fiche de session à jour en fin de session ; suivi.md non modifié ; tout est commité ; jamais de git push ; aucun co-auteur Claude dans les commits ; écrire au chef en français.
Quand tu as fini, dis-le : le coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-19 | Fiche écrite par le coordinateur | — |
