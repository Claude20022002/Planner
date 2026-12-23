# Session du 2026-12-05 · MOT-14 / CX-27 · `feat/mot-14-moteur`

| | |
|---|---|
| Fait par | Codex |
| Chantier | MOT |
| Dossier de travail | `..\travaux-planner\mot-14-moteur` |
| Base produit | `20d97e3c` |
| Banc et mission | `etude/mot-14-banc-solveur` à `32e96192` |
| Commit E4 | `67643968` |

## Objectif et plan

E4 du plan `docs/conception/moteur-planification/mot-14-integration-noyau.md` sur `etude/mot-14-integration-noyau`, validé par Claude20022002 le 4 décembre. Mission `bench/tasks/TASK-CX-27-moteur.md`.

## Fait

- Le contrôleur délègue à `MoteurTimefold` ou `MoteurNoyau`, sous la même limite d’admission. Timefold reste le défaut et une valeur de réglage inconnue fait échouer le démarrage.
- Le noyau calcule en mémoire avec une demande d’arrêt et publie ses meilleurs placements. Un contrôle Timefold relit les placements et compare les fautes dures par règle avec celles des épinglées. Les leçons manquantes et les fautes héritées figurent dans la réponse. Un refus ou un échec du noyau déclenche une seule tentative Timefold, avec la provenance du résultat et la raison du relais.
- Le dossier `noyau/` contient une nouvelle classe publique `Calcul` et un branchement optionnel dans `Execution` pour l’arrêt et la publication. Le banc compile toujours les sources du produit.

## Vérifié

- **97/97** tests du solveur via JUnit 6, après compilation `javac --release 21`. Les deux contextes HTTP ont donné **7/7** cas Timefold et **9/9** cas noyau, dont arrêt, 429, relais et partiel. Une valeur de moteur inconnue a fait échouer le démarrage.
- **5/5** comparaisons du niveau dur et moyen et **5/5** cas B1 avec zéro faute dure nouvelle. Les trois cas B1 fautifs donnent chacun une faute héritée. La capture E3b de huit leçons rend un partiel avec cinq leçons manquantes.
- **252/252** empreintes CX-25 et les deux audits à trois lignes identiques. **1 176/1 176** empreintes E3 identiques à `20d97e3c`, **56/56** références N1 concordantes.
- **856/856** tests du banc validés sur deux passages. La suite complète a donné 854 réussites et 1 916 sous-tests réussis. Le calcul à budget d’une seconde et le contrôle de vitesse Hypothesis ont réussi au rejeu ciblé.
- **2/2** calculs simultanés de 5 000 leçons terminés, 5 000 placements chacun et `dur=0`. Pic résident Windows de l’épreuve livrée sous `-Xmx1g` et deux processeurs JVM, **791 990 272 octets (755,3 Mio)**.

## État laissé

E4 est livrée pour recette dans `2026-12-05-cx-27-e4.bundle` sur `refs/codex/cx-27`. Le rapport de la boîte donne la somme de contrôle, les écarts et les commandes. Le Git du dossier de travail est resté à `20d97e3c`. Les commits ont été créés dans une copie isolée.

## Reste à faire

1. Le coordinateur importe le bundle, lance `mvn -q test` et construit l’image. Maven est absent du poste de la session. Rejouer l’épreuve mémoire dans l’environnement de l’image à la recette du service.
2. Le chef publie E4 et décide de sa fusion après la recette, selon l’état de la PR E3. L’intégration du rapport Node et les parcours complets relèvent d’E5.

## Commande du chef de projet

Après import et recette, publier depuis le dossier de mission. Ouvrir la PR « MOT-14 E4 · Choix du moteur et contrôle indépendant » vers E3 tant que sa PR est ouverte, ou vers `main` une fois E3 fusionnée.

```powershell
git push -u origin feat/mot-14-moteur
```

## Prompt de reprise

```text
Tu reprends MOT-14 / CX-27 sur feat/mot-14-moteur, dossier
..\travaux-planner\mot-14-moteur. Lis AGENTS.md, docs/plan/README.md,
docs/plan/suivi.md, cette fiche, le plan mot-14-integration-noyau et
bench/tasks/TASK-CX-27-moteur.md. Importe le bundle refs/codex/cx-27
suivant le rapport de la boîte. Exécute la recette Maven et la construction
de l’image. Répète la mesure mémoire dans l’environnement de l’image.
Arrête la livraison en cas de nouvelle faute dure, mémoire supérieure à
1 Go ou empreinte différente. Les graines 301 à 303 et ITC-2007 paires
restent scellées. Le chef publie et décide de la fusion. E5 commence
sur consigne du coordinateur.
```
