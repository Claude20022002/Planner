# Étude · Les modèles d'IA ouverts et gratuits pour Planner (décembre 2026)

| | |
|---|---|
| Module | [IAG](../plan/modules/IAG-ia.md), suite de l'étude 21 ([21-modele-ia-gestion.md](21-modele-ia-gestion.md)) ; aucun code |
| Branche | `etude/iag-modeles-ouverts`, depuis `origin/main` (`9a646b43`) |
| Demande | le chef, 24 déc. 2026, 0 h 44 ; cahier des charges : [fiche d'équipe de la nuit](../plan/missions/equipe-nuit-2026-12-24.md), § 8 (équipe 8) |
| Écrite par | Claude (Opus 5.5), session de l'équipe 8, nuit du 24 déc. |
| Validation | plan de l'étude : le coordinateur (étude, sans code, sans migration) ; conclusions : **le chef** (pile, légal, coût) |
| Dépôt public | aucune adresse, aucune donnée d'école, aucune clé. Les demandes du banc sont fictives |

## 0. Plan de l'étude (à viser avant de l'écrire)

### 0.1 Ce que l'étude ajoute à l'étude 21

L'étude 21 (20 déc.) a déjà chiffré le **fournisseur** : Haiku 5.5, Claude en Europe, Scaleway, GPU loués, CPU écarté, plafond de 50 € par mois pour une école (réponse Q1 du chef). Elle a aussi posé le banc de 20 demandes. **On ne refait pas ce travail.** On reprend ses hypothèses (école de référence H, volumes, plafond), en le disant.

Cette étude ajoute ce que la 21 ne couvre pas, ou seulement en passant :

1. **Les modèles eux-mêmes**, famille par famille :
   - les modèles chinois à poids ouverts : Qwen, DeepSeek, GLM (Zhipu), Kimi (Moonshot), MiniMax, Yi, Baichuan, InternLM, et les autres trouvés ;
   - les autres modèles à poids ouverts : Llama, Mistral, Gemma, Phi, OLMo, et les familles plus récentes.
2. **Pour chaque modèle retenu** :
   - la licence exacte (usage commercial, restrictions, mention) ;
   - les tailles, la mémoire de carte graphique, la quantification et un débit mesuré par une source ;
   - la qualité en français et en arabe ;
   - les appels d'outils et la sortie JSON ;
   - la longueur de contexte ;
   - les risques : origine, censure ou alignement imposé, données, souveraineté, loi 09-08 et RGPD.
3. **Les offres gratuites par API** (offres d'essai, paliers gratuits, routeurs), avec leurs limites et ce qu'elles font des données envoyées.
4. **Le coût de l'hébergement en propre**, modèle par modèle, comparé au coût par API, avec la mise à jour des prix de l'étude 21 quand une source plus récente existe.

### 0.2 Les usages couverts

Ceux du § 8 de la fiche d'équipe, rattachés aux usages de l'étude 21 :

| Usage | Rattachement |
|---|---|
| assistant de planification : langage naturel vers des actions du studio, appels d'outils | U1 (IAG-02) |
| génération de quiz et d'exercices | U2 |
| résumé de supports de cours | U2 et U3 (même entrée : un support) |
| aide à la rédaction des annonces | nouveau : U6, sans plan ni code aujourd'hui |
| traduction en français, en anglais et en arabe | nouveau : U7, sans plan ni code aujourd'hui |
| plus tard, l'aide aux élèves | U4 (QJE-13, conditionnel) |

### 0.3 Méthode

- Recherche sur le web, relevée le 24 déc. 2026. Chaque chiffre a sa source et sa date. Une source tierce, ou deux sources qui se contredisent, sont marquées ⚠. **Aucun chiffre supposé** : sans source, la case dit « non trouvé ».
- Aucun nom ni aucune donnée du chef, de l'équipe ou d'une école dans une recherche.
- Aucun code, aucun compte créé, aucun essai payant. Le banc d'essai est **proposé** (tâches de Planner, critères, données fictives), et il prolonge celui de l'étude 21 au lieu de le remplacer. Il n'est pas lancé.
- La pile ne change pas pendant l'étude (décision du 5 nov.). Le client actuel parle déjà l'interface `openai-compatible` (étude 21, § 2) : un modèle ouvert se branche par un réglage, ce que l'étude vérifie modèle par modèle (appels d'outils compris).

### 0.4 Plan du document

1. Résumé pour le chef
2. Les usages et ce qu'ils demandent à un modèle
3. Les modèles chinois à poids ouverts
4. Les autres modèles à poids ouverts
5. Les offres gratuites par API, et ce qu'elles font des données
6. Tableau de synthèse : licence, tailles, mémoire, contexte, outils et JSON, français, arabe
7. Matériel et coût de l'hébergement en propre
8. Risques : origine, censure, données, loi 09-08, RGPD
9. Trois scénarios, avec le matériel et le coût par mois : rester sur l'API actuelle, mêler les deux, héberger en propre
10. Recommandation
11. Banc d'essai proposé (complément de l'annexe A de l'étude 21)
12. Questions au chef, numérotées, chacune avec sa proposition
13. Ce que l'étude ne dit pas
14. Sources

### 0.5 Fichiers

- Écrit : ce fichier seul (`docs/etude-marche/modeles-ia-ouverts-2026-12.md`), plus une ligne dans [README.md](README.md) du dossier si le coordinateur l'accepte (le README n'est à personne cette nuit).
- Pas touchés : `suivi.md`, `decisions.md`, le fichier du module IAG (l'étude ne change rien de ce qui existe).
- Fin : fiche `docs/sessions/2026-12-24-etude-iag-modeles-ouverts.md`.

---

*Les sections 1 à 14 s'écrivent une fois ce plan visé.*
