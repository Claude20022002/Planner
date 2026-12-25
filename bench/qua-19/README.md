# Mesures de recette QUA-19

Exécuter depuis la racine du dépôt avec Node 22 ou une version plus récente.

## B-2. Requêtes par minute derrière une adresse partagée

```powershell
node bench/qua-19/mesurer-classe.mjs
```

Le script compte une trace fictive hors ligne pour 40 élèves. Tous commencent les actions indiquées au même moment. Le quiz texte dure dix minutes. Chaque élève rejoint le quiz, relit l'état à la cadence de l'application mobile et répond à une question par minute. La séance ordinaire dure 45 minutes et comprend une ouverture de cours, deux ouvertures de support et un sondage. Les sessions sont déjà authentifiées.

Les deux scénarios donnent la moyenne par minute, le pic sur une fenêtre glissante de 60 secondes et les mêmes mesures pour les écritures. Les lectures du quiz sont comptées, y compris celles qui renvoient un état inchangé. Les chiffres couvrent les requêtes Planner listées par le script. Les médias, le téléchargement sur un stockage distinct, les reconnexions et les autres classes demandent une mesure de recette adaptée.

## B-6. Octets échangés avec le solveur

```powershell
node bench/qua-19/mesurer-solveur.mjs --entree
```

Le script sélectionne le plus grand des trois problèmes fictifs MOT-02 selon la taille UTF-8 du JSON compact, tel que sérialisé par le client Node.

Construire le JAR du solveur de la branche avec Java 21 et Maven, puis lancer la mesure sur le même JAR pour les deux moteurs.

```powershell
mvn -f solver/pom.xml -DskipTests package
node bench/qua-19/mesurer-solveur.mjs solver/target/hestim-solver.jar
```

Un deuxième argument facultatif indique l'exécutable Java. Le script lance chaque moteur à son tour sur une adresse locale et un port éphémère. Le jeu conserve sa durée de calcul de référence. La sortie donne les octets des corps de lancement, de lecture, de lecture finale et d'arrêt. La plus grande réponse est le maximum observé parmi ces corps. Si le moteur demandé utilise un relais, la sortie indique le moteur utilisé et la raison, puis la commande se termine en erreur après la série. Le coordinateur transmet les valeurs des deux moteurs au chef pour le visa des plafonds.
