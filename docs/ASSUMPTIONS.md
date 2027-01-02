# MOT-14 · Hypothèses de travail

Chaque ligne est une hypothèse retenue sans question, parce que non bloquante et réversible (prompt du chef du 2 décembre 2026, § 4).

| N° | Date | Hypothèse | Raison | Effet si elle est fausse |
|---|---|---|---|---|
| A1 | 2 déc. | L'identifiant de la fonction est MOT-14, branche `etude/mot-14-banc-solveur`, hors chantier sur demande directe du chef | le premier numéro libre du module MOT ; `AGENTS.md` impose `etude/…`, le prompt proposait `agent/…` | renommer la branche |
| A2 | 2 déc. | Les boîtes des agents sont celles de `..\travaux-planner\boites`, les tâches complètes sont versionnées dans `bench/tasks/` | le prompt demande de réutiliser la convention existante | déplacer des fichiers |
| A3 | 2 déc. | L'instance commune est le JSON exact que Planner envoie au solveur | aucune traduction, donc aucune erreur de traduction | — |
| A4 | 2 déc. | L'énoncé « 1 000 étudiants » devient 10 promotions de 4 groupes de 25 | le solveur raisonne par groupe, pas par élève (F-5 de `ecarts-du-solveur.md`) | changer l'échelle du générateur, avant le gel du protocole |
| A5 | 2 déc. | Les mesures se font sur le poste du chef (portable, 12 fils, Docker Desktop), une à la fois | pas d'autre machine ; la production n'est jamais touchée | les temps absolus ne valent que pour cette machine ; les rapports restent lisibles |
| A6 | 2 déc. | Deux profils de ressources : `vps` (1,5 CPU, 640 Mio, comme MOT-02) et `free` (4 CPU, 2 Gio) ; le verdict porte sur `vps` | c'est la limite réelle du service en production | rejouer les campagnes |
| A7 | 2 déc. | L'objectif comparé est `C` (contrat, § 3.5), décalé pour rester positif | un objectif qui peut être nul ou négatif rend le gap sans sens | — |
| A8 | 2 déc. | `make` n'existe pas sur le poste : un `Makefile` est fourni et chaque cible a son équivalent `python -m bench.runner <cible>` | reproductible sous Windows et dans la CI | — |
| A9 | 3 déc. | Le prompt v2 place les boîtes dans `agents/` ; on garde les boîtes existantes et `bench/tasks/` | v2, § 0.4 : « réutilise la convention existante » | déplacer des fichiers |
| A10 | 3 déc. | « Le serveur dont nous disposons » = la machine Debian partagée avec n8n ; l'agent prépare, le chef lance | AGENTS.md : commandes du serveur réservées au chef | autre machine : rejouer `preparer.sh` |
| A11 | 3 déc. | Les données d'établissements réels ne vont jamais dans le dépôt ; seuls des profils anonymes relus y entreront | dépôt public | — |
| A12 | 3 déc. | « Je valide » = le protocole est validé dans son principe ; il est étendu à la v2 avant d'être gelé, et l'ajout remontré au chef | la v2 arrive dans le même message | geler la v1 d'abord |
