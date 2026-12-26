# Semaine simulée du supérieur privé

Depuis le dossier du banc, avec le Python de `bench-venv` et les deux corpus à côté de ce dossier.

```powershell
python -m bench.field.preprocess ..\donnees-terrain --cbctt ..\instances-publiques\cbctt --date 2026-12-03
python -m bench.generator --spec private_higher_ed-800-tight --seed 2 --profile ..\donnees-terrain\prepared\private_higher_ed.json --out ..\donnees-terrain\prepared\instance-800-tight-2.json
python -c "import json, sys; from bench.verifier import verify; data = json.load(open(sys.argv[1], encoding='utf-8')); print(verify(data, data['planted']))" ..\donnees-terrain\prepared\instance-800-tight-2.json
```

Le prétraitement produit `prepared/private_higher_ed.json` et sa couverture Markdown. Il extrait les repères publics des fiches et isole les mesures par établissement, champ et périmètre. Le supérieur public est indiqué comme repère de contexte. Les effectifs et capacités gardent des unités distinctes. Les bornes ouvertes, les dates et les observations C restent visibles. Les heures de maquette se lisent à leur niveau d’origine, y compris lorsque la durée du semestre manque. Les profils de verdict et les fichiers CB-CTT pairs restent fermés.

Le générateur accepte 300, 800 ou 2 000 étudiants et les tensions `easy` (0,45), `medium` (0,65) et `tight` (0,85). Il pioche dans les plages du profil avec une loi triangulaire. Les trois tailles sont des scénarios d’essai. La loi et les plages d’hypothèses modélisent une analyse de sensibilité. Le nombre hebdomadaire de séances d’un cours est un plafond de répétition tiré du banc CB-CTT. Les modes sont les résultats les plus fréquents, avec la plus petite valeur en cas d’égalité. Les résultats terrain conservent leur provenance dans le profil hors du dépôt.

Les effectifs sont répartis dans des promotions inégales et des cohortes de formation continue. Les intersections TD et groupes de langues forment des feuilles disjointes. Le tronc commun regroupe deux promotions distinctes au même niveau et sur le même campus. La grille sépare les cours à fenêtre réservée et les ateliers ou cours à horaire aménagé qui peuvent utiliser les deux régimes. Les vacataires ont des plages resserrées par profil. À densité de parc tirée égale, l’offre de salles décroît selon le rapport entre la tension facile et la cible. Les équipes et groupes restent sur leur campus de rattachement dans le témoin. La contrainte de trajet s’applique aux solutions proposées aux solveurs. Les trois ratios publiés suivent le contrat v1.1.

Pour comparer des graines, conserver ensemble le profil préparé, sa date de préparation, l’instance et son empreinte. Les sorties simulées contiennent des identifiants numériques et des effectifs factices.
