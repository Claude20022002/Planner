# TASK-CX-13 · Niveau moyen du noyau : blocage prouvé, seuil oscillant, chaîne de Kempe close

Confiée à Codex par le coordinateur le 3 décembre 2026. Branche `etude/mot-14-noyau-moyen`, dossier `..\travaux-planner\mot-14-noyau-moyen` (déjà créé).
**Hypothèse** (catalogue § C, « Blocage possible au niveau moyen » ; `docs/MODELE_MATHEMATIQUE.md` § 7, points 5 et 6) : `Recuit.java:75` refuse toute hausse du niveau moyen, donc un planning dont le moyen est positif
peut rester coincé alors qu'un échange temporairement pire mène à moyen 0. **Non vérifié** : c'est la première chose à établir.

## Objectif, dans cet ordre

1. **Preuve du blocage** : deux micro-instances (moins de 20 séances) avec contraintes déclarées `MOYEN`, dont un planning à moyen 0 existe (donné et vérifié par `bench.verifier`, trouvé à la main ou par énumération), et où le noyau actuel reste à moyen > 0
   sur 10 graines, 200 000 coups. **Si tu n'en trouves aucune après un essai sérieux, arrête-toi là, dis-le et décris les essais** : c'est un résultat.
2. **Stratégie `OSCILLE`** (option `--ablation oscille`) : le moyen peut monter d'un seuil fini qui oscille puis revient à 0 ; le meilleur témoin conservé reste lexicographique (dur, moyen, C). Le dur reste nul à tout instant. Aucun paramètre caché : seuil, période et leur choix écrits en commentaire.
3. **Kempe close** : `Voisinages.kempe` suit les séances dont les **intervalles** se croisent (positions qui se chevauchent, longueur 2, grilles différentes), plus seulement celles du même créneau ; derrière l'option `--ablation kempe`.
4. Tableau des taux de coups acceptés et des réussites, stratégie par stratégie (mesure locale indicative, jamais un verdict).

## Fichiers

Autorisés : `bench/kernel/java/*.java`, `bench/kernel/*.py`, `bench/kernel/test_*.py`. Interdits : contrat, schémas, vérificateur, générateur, `solver/`, `backend/`, `docs/`, `results/`, instances ITC-2007 paires.
Fichiers de 300 lignes au plus ; noms et commentaires en français ; `git add <fichiers>` ; aucun `git push` ; **aucune ligne de co-auteur** dans les commits.

## Acceptation (commandes exactes, depuis la racine du dossier)

```powershell
..\bench-venv\Scripts\python -m pytest -q bench/kernel --basetemp .local\pt
```

- Défaut **inchangé au bit près** : un test compare, à graine et nombre de coups fixés, coûts et placements de la stratégie par défaut à une référence écrite **avant** tes changements, sur trois instances du générateur.
- `--check 1` sans écart sur 20 exécutions de chaque nouvelle stratégie, contraintes déclarées comprises.
- Les micro-instances de 1 : `OSCILLE` atteint moyen 0 sur au moins 8 graines sur 10 (test).
- Mutants que tu fais toi-même et que les tests tuent : seuil infini ; meilleur témoin choisi sur C avant le moyen ; Kempe qui oublie un chevauchement ; dur accepté.

## Rapport

Ce qui est prouvé, ce qui ne l'est pas, chiffres, questions numérotées ; bundle git de la branche (`etude/mot-14-noyau-moyen`) dans `boites\codex\sortie\`.
