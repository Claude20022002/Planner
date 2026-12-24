# MOT-14 · P1 : portefeuille de graines en parallèle

| | |
|---|---|
| Module | [MOT](../../plan/modules/MOT-moteur.md) · MOT-14, optimisation du noyau, piste P1 |
| Branche | `feat/mot-14-portefeuille` (depuis `origin/main`, `71a07faf`) |
| Rédigé par | session Claude Code (Claude Opus 5.5), le 23 déc. 2026 |
| Taille | S à M, sans migration ; réglage à 1 par défaut, donc aucun changement en production avant l'activation par le chef |
| **Validé** | plan visé avec l'étude par Claude20022002 le 2026-12-23 (« je valide tes propositions », questions 4, 5, 6 et 8) ; travail demandé le même soir (« continue les travaux ») |

Cette fiche renvoie à l'étude [`mot-14-optimisation-noyau.md`](mot-14-optimisation-noyau.md). L'étude est sur la branche `etude/mot-14-optimisation-noyau` ; les sections qui concernent P1 sont les § 4.2, 5, 7, 8, 9.3 et 10. La fiche ne reprend que ce qui guide le code, et les précisions de mise en œuvre.

## Ce qui change

- **`Calcul.lancer(…, recherches)`** :
  - À `recherches = 1`, le chemin d'aujourd'hui, sans fil ajouté. L'ancienne signature reste et appelle ce chemin.
  - À `recherches = k ≥ 2`, **`Portefeuille`** lance $k$ recherches avec les graines fixes 1 à $k$ (question 5). Chaque recherche a son `Etat`, son `MeilleurPartiel`, son `Execution`, sa construction, son recuit et sa passe de marge. `Donnees` est partagé en lecture seule.
- **`MoteurNoyau`** :
  - Il lit `solver.noyau.recherches` (variable `SOLVER_RECHERCHES`, défaut **1**).
  - Il prend ce nombre si aucun autre calcul du noyau ne tourne au départ, et **1** sinon (question 4).
- **Configuration** : `application.properties`, `docker-compose.yml`, `.env.docker.example`, `DEPLOIEMENT.md` et la liste des variables (annexe A).
- **Ce qui ne change pas** : G1 (relecture du témoin et `Controle`, faite dans chaque recherche comme aujourd'hui), G2 (`ControleNoyau.verifierDur`), le budget, l'arrêt sans progrès de 20 s et le relais.

## Précisions de mise en œuvre (visées par le coordinateur le 24 déc. à 1 h 29)

Visa du coordinateur de nuit, le 24 déc. à 1 h 29, reporté dans `decisions.md` à 1 h 45. Les six précisions sont réversibles et restent dans le module. `SOLVER_RECHERCHES` reste à 1 par défaut, et son passage à 2 revient au chef.

1. **Fils.** La recherche 1 tourne sur le fil du calcul, les autres sur des fils créés pour l'occasion et attendus à la fin. L'arrêt est commun : la demande du moteur (annulation, échec du contrôle) s'applique à toutes, et l'interruption du fil du calcul aussi.
2. **Fin.** Chaque recherche garde son propre arrêt sans progrès. Le calcul finit quand toutes ont fini, soit au plus tard 20 s après la dernière amélioration d'une recherche, dans le budget d'aujourd'hui.
3. **Progrès publié.** Le progrès montré à l'école est celui du meilleur témoin complet parmi les recherches, classé par niveau moyen, puis coût, puis graine. Avant le premier témoin complet, seul le progrès de la recherche 1 est publié. Sans cette règle, le tableau de bord passerait d'une recherche à l'autre.
4. **Témoin rendu.** Le témoin rendu est le meilleur des témoins validés par G1, classés ainsi :
   - le moins de leçons non placées ;
   - puis le niveau moyen ;
   - puis le coût ;
   - puis la plus petite graine.

   Le mutant du § 8, « comparer le coût avant le niveau moyen », doit être tué.
5. **Échec d'une recherche.** Une recherche qui lève une exception est consignée dans le journal (`System.Logger`), et les autres continuent. Si toutes échouent, la première exception remonte, et le moteur part en relais comme aujourd'hui.
6. **Test déterministe.** `Calcul` reçoit une surcharge interne au paquet, à budget de coups et sans délai. À coups égaux, chaque recherche du portefeuille doit alors rendre exactement le témoin d'une recherche seule de même graine. Une écriture dans les données partagées se verrait.

## Tests (§ 8)

`PortefeuilleTest` vérifie six cas :
- à $k = 1$, le même témoin que le chemin d'aujourd'hui ;
- à $k = 2$ et coups égaux, chaque recherche est identique à une recherche seule de même graine, et le témoin rendu est le meilleur des deux ;
- l'ordre de classement (niveau moyen avant coût, puis graine) ;
- une recherche en échec n'empêche pas l'autre, et l'échec de toutes remonte ;
- un arrêt demandé arrête toutes les recherches ;
- le progrès publié ne recule jamais une fois qu'un témoin complet existe.

Le test du moteur couvre le repli à 1 recherche quand un autre calcul tourne.

## Mesure et activation

- Le protocole est celui du § 9.3, sur le serveur, lancé par le chef ou le coordinateur. La prédiction tirée de M0 (le meilleur de deux) s'écrit avant la mesure.
- Critère (question 8) : médiane appariée ≤ 0,97, Wilcoxon p < 0,01, aucune famille au-dessus de 1,02, les sept critères d'E6, et une première solution faisable au plus 10 % plus lente.
- Il faut aussi passer l'épreuve de charge : deux calculs simultanés sur 1,5 CPU, sans OOM ni relais, avec un pic sous 640 Mio.
- **L'activation (`SOLVER_RECHERCHES=2`) est une décision du chef.**
- Retour arrière : `SOLVER_RECHERCHES=1`, puis recréer le seul conteneur du solveur.
