# Mission · ADM-01 · habilitations à portée

| | |
|---|---|
| État | **ouverte le 5 déc. 2026** : session Claude neuve, ouverte par le chef (sa réponse de 17 h 55) |
| Agent | session Claude neuve (VS Code) |
| Modèle recommandé | le plus capable disponible (Claude Fable 5.2, sinon Opus 5.5) : droits d'accès, donc sécurité ; plan validé par le chef |
| Module et chantier | [ADM](../modules/ADM-administration.md) · chantier ouvert le 21 nov. ; ADM-02 est close (29 nov. : #281, #294, #303) |
| Fonction | ADM-01 : un droit vaut pour une filière, un niveau, un cycle ou toute l'école (ME-12) · taille M |
| Dépend de | VSC-01, la conception du modèle de données du scolaire (#215, plan validé par le chef le 18 nov., référence décidée le 25 nov.) |
| Branche | `feat/adm-01-habilitations`, depuis `origin/main` |
| Dossier de travail | `..\travaux-planner\adm-01-habilitations` |
| Plan de conception | à écrire : `docs/conception/administration/adm-01-habilitations.md` · validé par **le chef** (sécurité) |

## Critère de « terminé »

Un responsable de niveau ne voit ni ne modifie rien hors de son niveau ; un test par route touchée (module ADM). Aujourd'hui, un responsable est un enseignant inscrit dans `ResponsableFiliere`, avec des droits sur ses filières ; le scolaire demande la même chose par niveau ou par cycle.

## Périmètre d'écriture

Le plan, puis (après le visa) : les intergiciels et services d'habilitation du serveur, les routes qu'ils protègent, leurs tests, le fichier du module ADM, la fiche de session. Une migration se réserve auprès du coordinateur avant d'être écrite. Pas `docs/plan/suivi.md` ni `decisions.md`.

## Prompt à donner à l'agent

```text
Tu travailles sur Planner. Ta mission : ADM-01 (habilitations à portée : un droit vaut pour une filière,
un niveau, un cycle ou toute l'école), chantier ADM. Lis d'abord AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, ta fiche docs/plan/missions/adm-01.md, le module docs/plan/modules/ADM-administration.md,
puis la conception de VSC-01 (PR #215, branche origin/etude/vsc-01-modele-scolaire : niveaux, cycles,
classes) et ce qui existe pour les responsables (ResponsableFiliere, les intergiciels d'accès du serveur).
Branche : feat/adm-01-habilitations, depuis origin/main, dossier ..\travaux-planner\adm-01-habilitations.
Aucun code : relève ce qui existe (chaque route qui vérifie un droit de responsable), pose tes questions au
chef par l'outil de questions, écris le plan dans docs/conception/administration/adm-01-habilitations.md
(modèle docs/plan/modeles/conception.md, section « Ce que disent les études » comprise), avec le critère
de « terminé » de la fiche et un test par route touchée, et fais-le valider par le chef (sécurité).
Commite le plan seul avant le code. Règles : 404 hors de sa portée (le serveur ne croit pas le client) ;
aucune migration sans numéro réservé par le coordinateur ; fichiers sous 300 lignes (200 pour un contrôleur) ;
fiche de session à jour ; suivi.md jamais ; jamais de git push. Quand une étape est finie, dis-le : le
coordinateur relit ta branche avant la PR.
```

## Suivi

| Date | Relecture ou événement | Verdict |
|---|---|---|
| 2026-12-05 18 h | fiche écrite par le coordinateur ; session neuve ouverte par le chef | — |
