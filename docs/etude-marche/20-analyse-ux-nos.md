# Analyse UI/UX : nOS, outil de génération d'emploi du temps scolaire

8 déc. 2026, à la demande de Whissy. Complète [16-planificateurs-nos-prime-qb365.md](16-planificateurs-nos-prime-qb365.md).

Source : [Why Your Schedule Looks Like This — Full nOS Walkthrough](https://youtu.be/bpSBgownaoM) (11 min 21, chaîne nOS Scheduling)

Dans cette vidéo, le fondateur construit l'emploi du temps général d'une école fictive de 240 élèves.

> **Méthode :** la vidéo elle-même ne se capturait pas dans le navigateur, et la transcription n'a pas pu être récupérée. L'analyse s'appuie sur les miniatures de prévisualisation de YouTube (une image toutes les 5 secondes, en basse résolution) et sur les chapitres de la description. Les écrans, les étapes et la mise en page sont fiables. Les petits textes de l'interface sont souvent illisibles, et le son n'a pas été pris en compte.

---

## 1. Architecture globale

**L'accueil se résume à 4 grandes tuiles, qui suivent l'ordre du travail :**

`Course Requests` → `Schedule Builder` → `Results` → `Schedule Studio`

- Grosse icône bleue au trait, un titre et un sous-titre gris qui indique l'état (par exemple « … not started »).
- Rien d'autre sur l'écran : pas de tableau de bord chargé, pas de barre latérale. Le parcours *demandes des élèves → construction → résultats → retouches* est la navigation elle-même.
- En haut : le nom de l'établissement, l'effectif (« Sample complex school · 240 students »), puis à droite des actions globales (IA, notes, export) et un bouton bleu principal.
- Un menu de raccourcis clavier s'ouvre au survol d'une tuile (« Keyboard shortcuts »).

## 2. Les écrans clés

### Démarrage : « What are you starting with? »
- Deux grandes cartes au choix : partir de l'année précédente ou d'une page vierge.
- **« Bring in your data »** : une zone de dépôt de fichier, plus des cartes de connexion (Google Sheets, logiciel de vie scolaire…).
- « Start from last year » ouvre une fenêtre qui fait passer les élèves au niveau supérieur et retire automatiquement les élèves de terminale diplômés. On retire une tâche pénible à l'utilisateur.

### Schedule Builder : un classeur
- Une barre latérale gauche liste les onglets (élèves, enseignants, cours, salles, périodes, règles), comme dans un tableur.
- Au centre, un tableau dense, sans fioritures (identifiant, nom, niveau…).
- En dessous, **« Rules for the next schedule »** : un champ de texte où l'on écrit les règles en langage courant (« Mr X ne doit pas avoir 3 cours d'affilée… »).

### Preflight : vérifications avant génération (meilleure idée UX de la vidéo)
- Le titre dit l'état clairement : **« Fix 2 blocking issues before generating »**, avec un badge rouge « Blocking issue ».
- Chaque problème a une ligne surlignée, une explication et un **bouton d'action sur la ligne même** (« Fix this… »).
- Une fois corrigé, le titre passe à **« Ready to generate · 1 concern to review »**, avec un badge vert. On distingue donc les erreurs qui bloquent des simples avertissements.
- Juste après vient le bloc **« What should this schedule prioritize? »** : des cartes de priorité (taux de satisfaction des demandes, équilibre des groupes, etc.) et des interrupteurs.

### IA en panneau latéral (nOS AI)
- Un panneau de discussion à droite, qui ne masque pas les données.
- L'IA reformule une règle et l'utilisateur la valide. Des étiquettes rouges du type « AI caught a conflict » mettent en avant ce que l'IA a détecté.
- Les propositions se présentent comme des modifications à valider (« Changes · Apply N changes »), avec une liste avant/après et un bouton principal bleu.

### Génération
- Fenêtre de confirmation : **« 240 students into 103 classes »**, avec les hypothèses résumées et un gros bouton bleu.
- Un écran de chargement épuré : une animation de particules bleues et un pourcentage géant qui monte (35,57 % → **97,26 %**) en couleur verte. L'attente devient un petit moment de suspense plutôt qu'une barre de progression.

### Results
- **Une rangée de 4 indicateurs** en haut : taux de satisfaction 97,26 %, élèves placés 240/240, un troisième indicateur illisible sur les miniatures, nombre de problèmes.
- **« Why 41 requests didn't fit »** : l'écran explique le résultat au lieu de le constater, avec les causes regroupées et leur nombre.
- Des barres vertes horizontales par niveau et par matière (satisfaction par groupe).
- Une fiche élève en surimpression (emploi du temps individuel).
- Un bandeau beige **« Before you share this »** pour attirer l'attention sur un point sans dramatiser.
- La vidéo montre aussi un comparatif avant/après qui chiffre l'effet d'une suggestion de l'IA.

### Schedule Studio : les retouches
- Des onglets **Problems · Make changes · Board · Rules**.
- **Problems** : une liste de problèmes, chacun avec des actions rapides à droite.
- **Board** : une grille période × enseignant avec des cartes de cours. Un conflit apparaît en **carte rouge** (« Back to back to back », trois cours d'affilée).
- **Rules** : on ajoute une règle en texte libre, et seule la partie concernée de l'emploi du temps est recalculée.
- Une vue salles sous forme de cartes (Classroom 101…).

### Le reste
- **Export** : une fenêtre à onglets (formats, impression, envoi vers le logiciel de vie scolaire) avec des interrupteurs.
- **Connexion au logiciel de vie scolaire** : une grille de logos à rechercher, puis une fiche de configuration avec une alerte beige et un formulaire. Un encart rassurant : « Your school's data stays yours » (conformité FERPA et COPPA).
- **Notes** : des pense-bêtes jaunes à placer sur une ligne des résultats.
- **Paramètres** : une fenêtre façon réglages système (menu à gauche : école, années, intégrations, apparence avec thème clair/sombre…).
- Plusieurs établissements sous **un seul compte** (« One account, every campus »).

## 3. Système visuel

| Élément | Choix |
|---|---|
| Fond | Blanc presque pur, très aéré |
| Couleur d'action | **Un seul bleu**, réservé aux boutons principaux, aux icônes et aux liens |
| Couleurs d'état | Rouge = bloquant · Vert = prêt ou réussi · Beige/jaune = mise en garde ou note |
| Typo | Sans-serif de style système, grands titres en gras (« Schedule Studio », « Results »), petites métadonnées en gris |
| Composants | Cartes à bordure fine, fenêtres centrées sur fond assombri, onglets en forme de pastilles, interrupteurs, badges |
| Densité | Tableaux denses pour les données, mais écrans de décision très épurés |
| Iconographie | Icônes au trait, un seul poids, monochromes bleues |

Le style s'inspire clairement de Linear, Notion ou Apple : sobre, sans décor.

## 4. Principes UX à retenir

1. **La structure suit le parcours.** Les 4 tuiles correspondent aux 4 étapes du métier, et l'utilisateur sait toujours où il en est.
2. **Les erreurs sont détectées avant la génération.** Le preflight trouve les problèmes avant le calcul, et le titre donne le nombre exact de choses à corriger.
3. **Chaque chiffre a son explication.** Un 97 % seul ne suffit pas : l'écran dit pourquoi 41 demandes n'ont pas trouvé de place.
4. **L'IA assiste sans décider à la place de l'utilisateur.** Elle propose des modifications que l'on relit et applique, elle ne modifie rien sans validation.
5. **Les règles s'écrivent en langage courant**, ce qui rend l'outil accessible à quelqu'un qui n'est pas technicien.
6. **Le recalcul est partiel** : modifier une règle ne casse pas tout l'emploi du temps.
7. **La confiance est travaillée** : vie privée, conformité et « vos données restent à vous » apparaissent au moment où l'on connecte ses données.
8. **Le moment clé est mis en scène** : l'animation et le pourcentage qui grimpe pendant la génération.

## 5. Limites et points à améliorer

- L'accueil est beau, mais il ne montre rien de l'état d'avancement (aucune progression visible sur les tuiles, hormis un sous-titre).
- Les tableaux du classeur sont très denses et les petits textes gris risquent d'être trop peu contrastés.
- Le Board devient vite chargé, et seule la couleur rouge signale les conflits, ce qui pose problème aux personnes daltoniennes.
- Les fenêtres empilées (export, paramètres, logiciel de vie scolaire) peuvent faire perdre le contexte.
