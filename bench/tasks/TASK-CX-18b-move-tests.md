# TASK-CX-18b · LANCÉE le 3 décembre : compléter les épreuves de CX-18

Recette de CX-18 par le coordinateur (`932ad7bb`) : 14 tests relancés, 4 mutants sur 6 tués ; épreuve à part (4 instances, 80 gestes) : 513 positions stratifiées par couleur et 57 gestes acceptés, **0 écart** au vérificateur, 32 grilles identiques à un noyau neuf. Le code n'est pas en cause ; l'échantillon et deux tests le sont :

1. **Échantillon presque tout rouge** : 357 gestes rouges sur 360, trois acceptés ; l'oracle de 1 000 positions est donc rouge à environ 98 %. Ajouter un quatrième type de geste, vers une position **non rouge** tirée de la grille, et stratifier l'oracle par couleur (au moins 200 positions vertes et 200 orange, quand les instances en ont assez ; sinon, le dire). Rejouer les trois graines et rendre les mesures de dérive : gestes acceptés, p95 par type.
2. **Test de dérive sur une instance réelle** : S3 serré, au moins 15 gestes acceptés, puis toutes les grilles comparées à un `NoyauDeplacements` **neuf** parti du planning courant.
3. **Séance à distance** : le mutant `premiereSalle` (`distance ? -1 : 0` changé en `0`) survit. Test avec une séance à distance dont la position sans salle est verte, et le mutant ajouté aux trois vôtres.
4. **Gestes** : le mutant `autre != lecon` retiré dans `Gestes.tirer` (« occupee ») survit. Test avec une séance de deux créneaux, où la case prise est la sienne.

Base : `etude/mot-14-deplacements` à `932ad7bb` (déjà avancée). Fichiers permis : `bench/moves/`, `bench/kernel/deplacements.py`, `bench/kernel/java/Deplacements.java` si un défaut est trouvé (le dire d'abord). Bundle et rapport dans `sortie\`, sans push.
