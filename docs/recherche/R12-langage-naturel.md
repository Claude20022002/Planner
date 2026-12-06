# R12 · Commande en langage naturel (étude, Q20)

4 décembre 2026. Q20 (R9 § 5) : **décidé** « à étudier », pas en première version ; fiche demandée par le chef le 4 déc. Sans code. Étiquettes : *lu* (source), *résumé*, **à vérifier**, *hypothèse*, *proposition*. Numéros de sources : [BIBLIO.md](BIBLIO.md).

## 1. Ce qui existe

- **aSc** [48] (page d'accueil, *lu* le 4 déc.) : « panneau IA » où l'on « tape ce que l'on veut changer » ; l'IA conseille, aide à saisir des situations, et « si vous l'autorisez » modifie les données ; « certaines choses se saisissent mieux par l'interface, d'autres se décrivent mieux en mots ». Rien sur la vérification de ce qu'elle change, ni sur les données envoyées. *Cherché* le 4 déc. (reprise 5) : aucune page d'aide sur l'IA atteinte (`help.asc.sk` : certificat expiré ; `asctimetables.com/help` renvoie vers une page d'erreur) ; la politique de confidentialité [49] ne nomme ni IA ni fournisseur (« EduPage never shares any of the inputted data with 3rd parties », sauf exports de l'école) ; la page des prix ne dit aucun prix propre à l'IA. Aperçu avant modification, annulation, contrôle par le générateur, fournisseur, données envoyées, activation par l'école : **non trouvés** dans les pages publiques. Rien n'est conclu de ce silence.
- **NL4Opt** [44] (*lu*) : de l'énoncé d'un petit programme linéaire à sa formulation. Meilleure équipe de la tâche 2 : 0,899 ; référence 0,610 ; ChatGPT (gpt-3.5), sans entraînement, 0,927 de justesse par déclaration, **vérifiée à la main** par des experts (§ 5). Problèmes courts, aucun emploi du temps.
- **Holy Grail 2.0** [45] (*lu*, article de position) : chaîne texte → modèle CPMpy → compilation, correction automatique, solution montrée, sous-ensembles insatisfaisables (MUS) en cas d'échec, puis dialogue. Aucun chiffre. Les auteurs : « nous ne pouvons toujours pas être sûrs que le modèle extrait est correct » (contraintes oubliées ou fausses, problème insatisfaisable).
- **DCP-Bench-Open** [46] (*lu*, v3, janv. 2026) : 164 problèmes combinatoires. Sans exemple, 75 % au plus de modèles justes en Python, 57,3 % dans un langage dédié ; tirages répétés et auto-vérification : 91 % au mieux (gpt-5.1), dont 13 erreurs **silencieuses** (modèle insatisfaisable ou solution fausse). Sur plusieurs jeux de données d'un même problème, le meilleur passe de 78,3 % (exemple du texte) à 60,9 % (tous les jeux) : le modèle colle à l'exemple.
- **TRACE-cs** [47] (*lu*) : parcours de diplôme (pas de salles ni de créneaux). Le modèle de langue traduit la question (« pourquoi X et pas Y ? ») en logique, **l'utilisateur confirme la traduction**, un solveur SAT produit l'explication, le modèle la rédige. Explications justes à 100 %, contre 54,1 % pour le modèle de langue seul.

## 2. Ce que cela dit pour Planner (déduction des sources)

**Refusé** : laisser un modèle de langue écrire un modèle ou du code. Même sur des problèmes d'école, environ 9 % d'erreurs restent silencieuses [46], ce qui contredit « ce qui est montré est tenu » (MOT-13, principe 2).
**Retenu** (*proposition*) : le modèle de langue **traduit** vers une **liste fermée** d'opérations qui existent déjà, et rien d'autre :

| | Opération | Cible existante | Vérifiée par |
|---|---|---|---|
| O1 | déplacer, échanger, épingler une séance | gestes de R9 § 3 (principes 3 et 4) | aperçu, annuler, vérificateur |
| O2 | ajouter ou modifier une contrainte déclarée | contrat § 3.4 : `d_plage`, `d_plafond`, `d_repartition`, `d_ensemble`, niveau `DUR`, `MOYEN` ou `SOUPLE` | schéma du contrat, calcul suivant |
| O3 | changer un réglage | profil θ (R2), dans les bornes du schéma ; Q7 : c01, c02, h01 à h03 intouchables | schéma JSON de R2 |
| O4 | demander « pourquoi » | phrase de refus (R9 principe 2), certificats de R10 | rédaction déterministe |

**Chaîne** (*proposition*) : phrase → proposition structurée (JSON validé contre le schéma de l'opération ; identifiants vérifiés dans la base) → **reformulation en clair écrite par Planner à partir du JSON**, pas par le modèle → confirmation de l'utilisateur (comme TRACE-cs) → application par le chemin habituel (brouillon, aperçu, Ctrl+Z, CU-04) → vérificateur. Une traduction fausse se voit donc **avant** d'agir, et la phrase montrée ne peut pas mentir sur ce qui sera fait.
**Refus en clair** : une phrase qui ne tombe dans aucune opération reçoit « Je ne sais pas faire cela » et les réglages voisins, jamais une approximation silencieuse. Plusieurs lectures possibles : on les montre toutes, l'utilisateur choisit.
**O4 sans modèle de langue d'abord** : les certificats (comptage, conditions C et T de R10) et les phrases de refus sont déjà des textes ; le modèle ne sert qu'à **comprendre** la question, pas à rédiger un fait.
**Où les mots aident** (*hypothèse*, d'après [48]) : O2 et O3 (« pas plus de 4 h de suite pour les L1 », « les TP de chimie jamais le vendredi ») ; O1 reste plus simple au glisser-déposer. **Décidé (chef, 4 déc., Q36)** : si l'étude devient une fonction, O2, O3 et O4 d'abord ; O1 reste au glisser-déposer.

## 3. Données et réglage

- Planner a déjà un client d'IA réglé par l'exploitant : sans clé, rien ne part (`docs/envois-sortants.md:12`, `:23` ; décision QUA-10 du 16 nov. ; `backend/services/ia/client.js`). R12 le réutiliserait : aucune dépendance nouvelle (*lecture*).
- Ce qui partirait : la phrase, et les libellés nécessaires à la traduction (noms d'enseignants, de groupes, de salles). C'est un **envoi nouveau** vers un tiers, qui doit entrer dans `envois-sortants.md`. *Proposition* : remplacer les noms par des codes avant l'envoi (« enseignant 7 ») et les remettre au retour ; activation par l'école, pas seulement par l'exploitant. Lycée : données de mineurs, décision du chef. Avis juridique avant tout envoi. **Décidé (chef, 4 déc., Q35)** : proposition suivie (codes avant l'envoi, activation par l'école, ligne dans `envois-sortants.md`, lycée exclu pour l'instant, avis juridique avant tout envoi).

## 4. Épreuves écrites avant (si l'étude devient une fonction)

| Épreuve | Mesure | Échec si |
|---|---|---|
| Corpus de phrases écrites par des responsables d'emploi du temps (questionnaire du chef), opération attendue notée à la main | part traduite juste, par opération | aucune valeur fixée ici : seuil après mesure (*hypothèse*) |
| Aucune application sans confirmation | trace des appels | une seule opération appliquée sans confirmation (structurel) |
| Phrases hors liste | part refusée en clair | une approximation appliquée en silence |
| Sortie hors schéma, identifiant inconnu, Q7 touchée | refus | une seule acceptée (mutants : schéma retiré, contrôle d'identifiant retiré) |
| Reformulation fausse acceptée par l'utilisateur | essai avec des responsables d'emploi du temps (protocole et profils de R9 § 4), nombre à fixer | à mesurer ; c'est le risque qui reste |
| Plusieurs jeux de données [46] | même corpus sur deux écoles d'essai | écart fort entre les deux (*hypothèse*) |

## 5. Questions

Q35 et Q36 tranchées par le chef le 4 déc. ([QUESTIONS.md](QUESTIONS.md)). Rien n'est ouvert ici ; l'avis juridique reste à demander avant tout envoi.
