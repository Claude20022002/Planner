# Étude · Les modèles d'IA ouverts et gratuits pour Planner (décembre 2026)

| | |
|---|---|
| Module | [IAG](../plan/modules/IAG-ia.md), suite de l'étude 21 ([21-modele-ia-gestion.md](21-modele-ia-gestion.md)) ; aucun code |
| Branche | `etude/iag-modeles-ouverts`, depuis `origin/main` (`9a646b43`) |
| Demande | le chef, 24 déc. 2026, 0 h 44 ; cahier des charges : [fiche d'équipe de la nuit](../plan/missions/equipe-nuit-2026-12-24.md), § 8 (équipe 8) |
| Écrite par | Claude (Opus 5.5), session de l'équipe 8, nuit du 24 déc. |
| Validation | plan de l'étude : le coordinateur (étude, sans code, sans migration) ; conclusions : **le chef** (pile, légal, coût), qui a répondu aux dix questions du § 12 le 24 déc., toutes comme proposé |
| Dépôt public | aucune adresse, aucune donnée d'école, aucune clé. Les demandes du banc sont fictives |

## 0. Plan de l'étude

Visé par le coordinateur, 24 déc., 1 h 20.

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

**Règles de lecture.** Toutes les données externes ont été relevées le **24 décembre 2026** par recherche sur le web. ⚠ marque une source tierce, ou deux sources qui se contredisent. « Non trouvé » veut dire qu'aucune source n'a été lue, et pas que la chose n'existe pas. Rien n'a été mesuré sur une machine. Les volumes de jetons sont ceux de l'école de référence H de l'étude 21 (§ 2 et § 5) : **9,85 millions de jetons en entrée et 1,74 million en sortie par mois et par école**. Ce sont des hypothèses, pas des mesures. Chaque modèle découpe le texte en jetons à sa façon : le banc mesurera le vrai compte.

**Versions** : chaque modèle est nommé par sa **version exacte** (identifiant de la fiche ou de l'hébergeur) et la date de sa publication. Une capacité (outils, JSON, arabe) n'est donnée que pour la version qu'une source a lue ou mesurée, jamais pour une famille entière.

**Monnaies** (coûts hors taxes) :
- **1 € = 10,9962 MAD** : cours de référence moyen de Bank Al-Maghrib du 23/12/2026 ([page des cours de référence](https://www.bkam.ma/Marches/Principaux-indicateurs/Marche-des-changes/Cours-de-change/Cours-de-reference), lue le 24 déc.) ;
- **1 $ = 10 MAD** : hypothèse prudente du document d'offre, [13-offre](../archives/plans/planner-multi-etablissements/13-offre-et-exploitation.md), § 13.2, gardée ici. Bank Al-Maghrib donne 10,2980 MAD le même jour : les coûts en dollars sont donc sous-estimés d'environ 3 % (Haiku 5.5 : 24,8 MAD au lieu de 24,1).

Chaque coût est aussi **rapporté au prix par compte**, pour se comparer à ce que paie l'école :
- le **prix HT d'un compte actif** est de **5,40 MAD par mois**, dont **0,41 MAD d'enveloppe d'IA** (13-offre, § 13.2) ;
- « = N comptes » se lit ainsi : le coût mensuel de l'IA vaut le prix de N comptes ;
- « enveloppe de N comptes » se lit ainsi : il faut N comptes actifs pour que leur enveloppe d'IA couvre ce coût.

## 1. Résumé pour le chef

1. **« Gratuit » a deux sens, et aucun ne donne une IA sans coût.** Un modèle à poids ouverts se télécharge sans payer, mais il faut une carte graphique pour le faire tourner : **214 € HT par mois** pour la plus petite machine qui convienne (Hetzner GEX45, 24 Go, § 7). Les offres d'API gratuites sont faites pour essayer : quotas bas, conditions qui changent dans l'année, et souvent l'entraînement sur les données envoyées (Google et Mistral en gratuit, § 5). **Aucune ne convient à une école réelle.**
2. **Les bons modèles ouverts à la taille d'une seule carte sont tous récents et sous licence libre** :
   - **Gemma 4 26B-A4B** (`gemma-4-26B-A4B-it`, Google, 2 avr. 2026, Apache 2.0) : 16 à 18 Go en Q4, appels de fonctions et JSON annoncés par Google pour la famille. En arabe, c'est son grand frère **Gemma 4 31B** qui est le meilleur modèle ouvert sur un classement indépendant (HELM Arabic Enterprise, mai 2026). **Le 26B n'y est pas noté** ;
   - **Qwen4-35B-A3B** (`Qwen/Qwen4-35B-A3B`, Alibaba, 3-4 déc. 2026, Apache 2.0) : 21,9 Go mesurés en Q4 sur une carte de 24 Go, environ 158 jetons/s sur une RTX 4090 ;
   - **gpt-oss-20b** (`openai/gpt-oss-20b`, août 2025, Apache 2.0) : environ 16 Go ;
   - **GLM-4.7-Flash** (`zai-org/GLM-4.7-Flash`, janv. 2026, MIT) et **Ministral 3 14B** (`ministral-14b-instruct-2512`, déc. 2025, Apache 2.0, arabe et français déclarés, non mesurés).

   **Aucun classement indépendant du français ne couvre les modèles de 2026** : le seul relevé, celui de la coordination IA du gouvernement français, s'arrête aux modèles de début 2025 (§ 6). **Le banc doit donc trancher le français**, qui est un critère bloquant (Q3 du chef, étude 21).
3. **Les modèles chinois** :
   - **leurs poids, hébergés chez nous ou en Europe, n'envoient rien en Chine** ;
   - leurs **API**, elles, envoient les données en Chine (politique de DeepSeek, actions de l'Italie et de Berlin en 2025, § 8) ;
   - **deux risques restent avec les poids** : un alignement politique mesuré sur DeepSeek et sur Kimi K2 Thinking (fort en chinois ; pour Kimi K2 Thinking, minime en arabe ; § 8) et **des licences qui se resserrent** depuis l'été 2026 (GLM-5.3, Kimi K3, MiniMax M2.7, Qwen3.8-Max : clauses commerciales ou autorisation préalable). Les petits modèles de Qwen et de Zhipu restent sous Apache 2.0 ou MIT.
4. **Le coût confirme l'étude 21.**
   - **Par API en Europe**, un modèle ouvert coûte **2,1 à 5,1 € (23 à 56 MAD) par école et par mois** chez Scaleway, à Paris (Mistral Small 3.2, gpt-oss-120b, Gemma 4, Qwen 35B-A3B).
   - **L'API de Hetzner**, ouverte le 1er déc. 2026, sert **`Qwen/Qwen4-35B-A3B`**, le modèle même qu'on hébergerait en propre, pour **≈ 1,1 € (≈ 12 MAD)** par école et par mois. Elle traite en Europe, ne conserve rien et n'entraîne sur rien (§ 7.1). C'est **moins que Haiku 5.5**, qui coûte **≈ 2,4 $ (≈ 24 MAD)** : le prix de **4,5 comptes**, ou l'enveloppe d'IA de **59 comptes actifs**. **Sa qualité en français reste à mesurer**, et Hetzner signale que ce modèle glisse parfois des mots chinois dans un texte écrit dans une autre langue.
   - **En propre**, le GEX45 coûte **≈ 2 353 MAD par mois**, soit le prix de **436 comptes**, ou l'enveloppe d'IA de **5 739 comptes**. Il faut environ **64 écoles** pour qu'il égale Gemma 4 chez Scaleway, et **192** pour qu'il égale Qwen4 chez Hetzner.
   - **Les 214 € du GEX45 dépassent à eux seuls le plafond du chef pour 10 écoles (200 €)**, sans compter le travail d'exploitation.
5. **Recommandation** (§ 10) :
   - **garder l'API actuelle (scénario 1)** ;
   - **choisir dès maintenant, par le banc, un modèle ouvert de réserve** sous Apache 2.0 ou MIT, qu'on pourra servir en Europe puis chez nous **par un simple réglage** ;
   - **n'acheter du matériel que sur un des déclencheurs** de l'étude 21.
6. **Aucune donnée d'élève n'est envoyée à l'IA**, quel que soit le scénario : héberger en propre ne lève pas cette règle. L'aide aux élèves (U4) reste conditionnelle, et l'étude ne la propose pas (§ 8.1, question 9).

## 2. Les usages et ce qu'ils demandent à un modèle

| Usage | Ce qui part au modèle | Ce que le modèle doit savoir faire | Critère du chef |
|---|---|---|---|
| U1 Assistant de planification (IAG-02) | phrase du planificateur, noms en jetons, aucun élève | **JSON à schéma fermé** ; plus tard, peut-être des **appels d'outils** ; dates ; refuser une consigne piégée | fr, en bloquants ; ar mesuré |
| U2 Quiz et exercices | un support de cours (jusqu'à 40 000 jetons) ou un sujet | **contexte long**, JSON valide, questions justes | fr, en bloquants |
| U2/U3 Résumé de supports | un support | contexte long, fidélité (aucun fait ajouté) | fr, en |
| U3 Assistant de l'enseignant | séquence, grille, commentaire de copie sans nom | rédaction longue en français | fr |
| **U6 Aide aux annonces** (nouveau, **aucun plan**) | brouillon d'annonce de l'école | rédaction courte, ton juste | fr, ar |
| **U7 Traduction fr ↔ en ↔ ar** (nouveau, **aucun plan**) | texte de l'école | fidélité, arabe standard | ar mesuré, non bloquant (Q3) |
| U4 Aide aux élèves (QJE-13, conditionnel) | contenu de cours et questions d'élèves | — | **seul usage où le traitement local peut s'imposer** (étude 21) |

**Ce que le client actuel envoie** (`backend/services/ia/client.js`, lu sur `main` le 24 déc.) : pour la famille `openai-compatible`, un message système et un message de l'utilisateur, avec `response_format: { type: "json_object" }`. **Aucun outil (`tools`) n'est envoyé aujourd'hui.** Deux conséquences :

- pour un serveur à nous (vLLM ou llama.cpp), il faut vérifier qu'il **accepte `response_format`** avec le modèle choisi. C'est **à vérifier au banc**, je n'ai lu aucune source sur ce point ;
- les appels d'outils ne comptent qu'à partir du moment où IAG-02 les adopte. D'ici là, **seule la sortie JSON compte**.

## 3. Les modèles chinois à poids ouverts

| Famille | Dernier modèle ouvert trouvé | Taille | Licence | Source |
|---|---|---|---|---|
| **Qwen** (Alibaba) | **Qwen4-35B-A3B**, 3 ou 4 déc. 2026 | 35 Md (≈ 3 à 3,8 Md actifs) ; 1 048 576 jetons de contexte | **Apache 2.0** | [ComputingForGeeks, 4 déc.](https://computingforgeeks.com/run-qwen4-35b-a3b-locally/) (lit la fiche du modèle) ; [MarkTechPost, 4 déc.](https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/) ⚠ |
| Qwen | Qwen3.8-27B, 14 août 2026 | 27 Md dense ; 262 144 jetons | **Apache 2.0** | [eWeek](https://www.eweek.com/news/alibaba-qwen3-8-27b-license-apac-china/), [SCMP](https://www.scmp.com/tech/tech-trends/article/3363927/alibaba-adds-commercial-restrictions-open-weight-qwen38-max-ai-model) ⚠ |
| Qwen | Qwen3.8-Max (2,4 billions de paramètres) | hors de portée | **licence propre** : autorisation au-delà de 50 M$ de revenu annuel ⚠ (formulations divergentes) | mêmes sources |
| Qwen | Qwen4-Max | — | **pas de poids publiés** | [online-tech-tips](https://www.online-tech-tips.com/alibaba-qwen4-35b-a3b-open-weight-model/) ⚠ |
| **DeepSeek** | DeepSeek-V4.1-Flash-1214, 14 déc. 2026 | 763 Md | **MIT** | [letsdatascience](https://letsdatascience.com/news/deepseek-releases-v41-flash-1214-with-open-weights-and-compu-e8a3ce5f) ⚠ |
| DeepSeek | V4-Pro, 12-13 août 2026 | 1,7 billion, 893 Go | MIT | [aiweekly](https://aiweekly.co/alerts/deepseek-v4-pro-exits-preview-with-mit-licensed-17t-weights) ⚠ |
| **GLM** (Zhipu, Z.ai) | **GLM-4.7-Flash**, 19-20 janv. 2026 | 30 Md, 3 Md actifs | **MIT** (fiche officielle) | [Hugging Face, zai-org](https://huggingface.co/zai-org/GLM-4.7-Flash), [Gigazine](https://gigazine.net/gsc_news/en/20260120-zai-glm-4-7-flash) |
| GLM | GLM-5.3, août 2026 | très grand (GLM-5 : 744 Md) | **MIT abandonné** : revue de sécurité exigée des hébergeurs de plus de 10 Md$ de revenu | [The New Stack, 28 août](https://thenewstack.io/?p=22834913) ⚠ |
| **Kimi** (Moonshot) | Kimi K3, 27 juil. 2026 | 2,8 billions, 1,4 To | **licence propre** : accord séparé pour les grands services de modèles ; une source dit « non commercial » au-delà de 20 M$ par an | [Simon Willison](https://simonwillison.net/2026/Jul/27/kimi-k3/), [VentureBeat](https://venturebeat.com/technology/kimi-k3s-full-weights-are-here-but-theyre-open-with-a-caveat-what-enterprises-should-know) ⚠ |
| **MiniMax** | M2.7, 2026 | grand | **usage commercial sur autorisation écrite** (licence resserrée après publication) | [Decrypt](https://decrypt.co/364225/minimax-m27-agent-model-license-change) ⚠ |
| **Yi** (01.AI) | Yi 1.5, 2024 | — | rien de nouveau en 2026 | [Turing Post](https://www.turingpost.com/p/llms-in-china) ⚠ |
| **Baichuan** | Baichuan-M3-235B (médical), 2026 | 235 Md | non trouvée | même source ⚠ |
| **InternLM** (Shanghai AI Lab) | aucune version de 2026 trouvée | — | — | — |

**Tendance relevée** (Artificial Analysis, billet du 11 déc. 2026, lu par des reprises ⚠ : [Crypto Briefing](https://cryptobriefing.com/chinese-ai-labs-delay-open-weights-licenses), [BAAI](https://hub.baai.ac.cn/view/60589)). Les grands laboratoires chinois publient d'abord leur modèle phare sans poids. Les poids suivent 10 jours à 3,5 semaines plus tard, **sous des licences plus strictes**. Aucun modèle phare des cinq premiers laboratoires n'est encore sous MIT ou Apache 2.0, mais **les petits modèles le restent**. DeepSeek fait exception : ses grands modèles sont encore sous MIT.

**Pour Planner** : les seuls modèles chinois à notre portée sont les petits, **Qwen4-35B-A3B (Apache 2.0)** et **GLM-4.7-Flash (MIT)**. Les grands (DeepSeek V4, Kimi K3, GLM-5.3) ne tiennent pas sur une carte. On ne s'en servirait que par une API, et alors **chez un hébergeur européen**, jamais chez leur éditeur (§ 8). Scaleway sert DeepSeek et GLM-5.3 à Paris (§ 7).

## 4. Les autres modèles à poids ouverts

| Famille | Modèle retenu | Taille | Licence | Contexte | Source |
|---|---|---|---|---|---|
| **Gemma** (Google) | **Gemma 4 26B-A4B** et 31B, 2 avr. 2026 | 26 Md (3,8 Md actifs) ; 31 Md dense ; aussi E2B et E4B | **Apache 2.0** (avant : licence propre) | 256 000 (128 000 pour E2B et E4B) | [Google, 2 avr.](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/) |
| **Mistral** | **Ministral 3** 3B, 8B, **14B**, déc. 2025 | dense | **Apache 2.0** | 256 000 | [Mistral](https://mistral.ai/news/mistral-3), [article de Mistral](https://arxiv.org/abs/2601.08584) |
| Mistral | Mistral Small 4, 16 mars 2026 | **119 Md**, 6 Md actifs : ≈ 242 Go en pleine précision | **Apache 2.0** | 256 000 | [Mistral](https://mistral.ai/news/mistral-small-4/) ; mémoire : [Clore.ai](https://docs.clore.ai/guides/language-models/mistral-small4) ⚠ |
| Mistral | Mistral Small 3.2 24B (déjà dans l'étude 21) | 24 Md | Apache 2.0 | — | étude 21 |
| **Meta** | **Muse Glimmer 30B**, 10 août 2026 (la série Llama s'arrête à Llama 4, avril 2025) | 30 Md | **Apache 2.0** (première fois chez Meta) | 131 072 | [Meta](https://developer.meta.com/ai/models/muse-glimmer/), [Phoronix](https://www.phoronix.com/news/Meta-Muse-Glimmer) |
| Meta | Llama 4 | — | licence communautaire Llama 4 et règles d'usage | — | [Wikipédia](https://en.wikipedia.org/wiki/Llama_(language_model)) |
| **OpenAI** | **gpt-oss-20b** et 120b, août 2025 ; aucun successeur trouvé | 20 Md (≈ 16 Go) ; 117 Md, 5,1 Md actifs (une carte de 80 Go) | **Apache 2.0** | — | [OpenAI](https://openai.com/index/introducing-gpt-oss/), [Hugging Face](https://huggingface.co/openai/gpt-oss-120b) |
| **Phi** (Microsoft) | Phi-4 (14 Md), Phi-4-mini (3,8 Md), 2025 ; rien en 2026 | petit | **MIT** | — | [VentureBeat](https://venturebeat.com/ai/microsoft-makes-powerful-phi-4-model-fully-open-source-on-hugging-face/) |
| **OLMo** (Ai2, entièrement ouvert : données et code) | Olmo 3.1 32B Think ; Olmo Hybrid 7B (mars 2026) ; Olmicro (30 nov. 2026, ≤ 2,7 Md) | 7 à 32 Md | Apache 2.0 (confirmée pour Olmo 3.1 32B seulement) | — | [Ai2](https://allenai.org/olmo/release-notes) ⚠ |
| **Falcon** (TII, Abou Dhabi) | **Falcon-H1 Arabic** 3B, 7B, 34B, janv. 2026 | 3 à 34 Md | **licence TII Falcon**, « fondée sur Apache 2.0 » ; texte **non lu** | — | [HPCwire](https://www.hpcwire.com/off-the-wire/uaes-tii-launches-falcon-h1-arabic-models-in-3b-7b-and-34b-configurations/), [Computer Weekly](https://www.computerweekly.com/news/366637229/TIIs-Falcon-H1-Arabic-sets-global-standard-for-Arabic-AI) ⚠ |

## 5. Les offres gratuites par API, et ce qu'elles font des données

| Offre | Ce qui est gratuit | Ce qu'elle fait des données | Source |
|---|---|---|---|
| **Google, API Gemini** (gratuit) | quotas par minute et par jour (chiffres non lus sur la page officielle) | **sert à améliorer les produits de Google** en gratuit ; pas en payant. Un projet avec facturation active passe aux conditions payantes | [conditions de l'API Gemini](https://ai.google.dev/gemini-api/terms) |
| **Mistral**, offre « Experiment » | quotas ⚠ (≈ 1 requête par seconde, selon des tiers) | **peut servir à l'entraînement**, désactivable dans la console ; les offres payantes en sont exclues par défaut | [aide de Mistral](https://help.mistral.ai/en/articles/450104-how-can-i-try-the-api-for-free-with-the-experiment-plan), [désactivation](https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training) |
| **Groq** | sans carte, quotas par modèle ⚠ (ex. gpt-oss-120b : 1 000 requêtes et 200 000 jetons par jour, octobre 2026 ; une source annonce 100 requêtes par jour dès le 14 déc., non vérifié) | rien de conservé par défaut, journaux jusqu'à 30 jours ⚠ (tiers, texte de Groq non lu) | [Groq, forum](https://community.groq.com/t/is-there-a-free-tier-and-what-are-its-limits/790), [Activepieces](https://www.activepieces.com/blog/groq-free-tier-daily-request-limits-2026-guide) ⚠ |
| **OpenRouter** (modèles « :free ») | **50 requêtes par jour**, 1 000 après un achat de 10 crédits | OpenRouter ne journalise pas, mais **l'hébergeur en aval peut entraîner** : selon un tiers, 9 des 19 modèles gratuits ⚠ | [FAQ d'OpenRouter](https://openrouter.ai/docs/faq), [TrueFoundry](https://www.truefoundry.com/blog/openrouter-free-models-whats-actually-free-and-what-it-costs-you) ⚠ |
| **Cerebras** | **plus d'offre gratuite** depuis le 21 juil. 2026 : crédit unique de 5 $ sur 30 jours | traitement aux États-Unis et ailleurs ⚠ | [Cerebras, limites](https://inference-docs.cerebras.ai/support/rate-limits), [usagepricing](https://www.usagepricing.com/blueprint/activity/cerebras-2026-07-21-free-tier-credit-trial) ⚠ |
| **Z.ai** (Zhipu) | modèles « Flash » gratuits (GLM-4.7-Flash, GLM-4.5-Flash) ; limites non publiées | **API chinoise** : voir § 8 | [Novita](https://blogs.novita.ai/glm-free-api/) ⚠ |
| **Cloudflare Workers AI** | **10 000 « neurones » par jour** | non lu | [Cloudflare, prix](https://developers.cloudflare.com/workers-ai/platform/pricing/) |
| **GitHub Models** | gratuit, limité ; **peut-être fermé** le 30 juil. 2026 selon deux tiers, non confirmé par GitHub | non trouvé | [GitHub](https://docs.github.com/en/github-models/use-github-models/prototyping-with-ai-models), [fast.io](https://fast.io/resources/github-models-rate-limit/) ⚠ |
| **Scaleway** (Paris) | **1 000 000 jetons** gratuits, puis payant ; unique ou mensuel : sources contradictoires ⚠ | hébergeur européen | [Scaleway, prix](https://www.scaleway.com/en/pricing/model-as-a-service/) (lu le 24 déc.) |

**Lecture** : le gratuit couvre au mieux le banc. Un million de jetons ne fait pas le dixième d'un mois de l'école H. **En production, une offre gratuite enfreint la règle du chef** (ce qui part ne doit servir qu'à répondre) chaque fois qu'elle entraîne sur les données. Elle ne tient pas non plus dans la durée : Cerebras a fermé son offre et GitHub Models a peut-être fermé, tous deux en 2026.

## 6. Tableau de synthèse des modèles qui tiennent sur une carte

« Mémoire » : carte graphique, quantification Q4 sauf mention. « Fr » et « ar » : ce qu'une source **indépendante** a mesuré **sur cette version**. Sinon : « à mesurer ». Toutes les pages ont été lues le 24 déc. 2026. La date entre parenthèses est celle de la publication du modèle.

| Version exacte (publication) | Licence | Mémoire (Q4) | Débit mesuré | Contexte | JSON et outils | Français | Arabe |
|---|---|---|---|---|---|---|---|
| **`gemma-4-26B-A4B-it`** (2 avr. 2026) | Apache 2.0 | 16 à 18 Go ⚠ | 149 à 193 jetons/s sur RTX 4090 ⚠ (écarts de 5 à 10 selon les sources) | 256 000 | appels de fonctions et **JSON structuré natifs**, annoncés par Google pour toute la famille : **à vérifier sur cette version au banc** | à mesurer | **non noté**. C'est `gemma-4-31B-it` qui est le meilleur modèle ouvert multilingue (0,738, 3e au total, [HELM Arabic Enterprise, 26 mai](https://crfm.stanford.edu/2026/05/26/helm-arabic-enterprise.html)) |
| **`Qwen/Qwen4-35B-A3B`** (3-4 déc. 2026) ; mesuré en `ggml-org/Qwen4-35B-A3B-GGUF-old`, Q4_K_M | Apache 2.0 | **21,9 Go mesurés** à 32 000 jetons de contexte | **157 à 160 jetons/s** (llama.cpp b12973, RTX 4090, 4 déc.) ; ≈ 32 jetons/s si la moitié des experts passe sur le processeur | 1 048 576 | analyseur d'outils `qwen4` dans l'image vLLM du 4 déc. ; JSON non mesuré | à mesurer | **non noté** (c'est Qwen3 235B, autre version, qui menait HELM Arabic en déc. 2025) |
| `Qwen3.8-27B` (14 août 2026) | Apache 2.0 | ≈ 24 Go, « juste » ⚠ | non trouvé | 262 144 | non trouvé | à mesurer | à mesurer |
| `openai/gpt-oss-20b` (5 août 2025) | Apache 2.0 | ≈ 16 Go (fiche d'OpenAI) | non trouvé | — | appels de fonctions ⚠ (guide d'Unsloth) | score publié par l'éditeur seulement ⚠ | à mesurer |
| `zai-org/GLM-4.7-Flash` (19-20 janv. 2026) | MIT | non trouvé | non trouvé | — | non trouvé | à mesurer | à mesurer |
| `ministral-14b-instruct-2512` (déc. 2025) | Apache 2.0 | non trouvé | non trouvé | 262 144 | non trouvé | **langue déclarée** (fiche NVIDIA), pas mesurée | **langue déclarée**, pas mesurée |
| Muse Glimmer 30B (10 août 2026) | Apache 2.0 | « une carte » (Meta) | non trouvé | 131 072 | appels de fonctions (fiche de Meta) | à mesurer | à mesurer |
| Falcon-H1 Arabic 34B (janv. 2026 ; identifiant non lu) | TII Falcon (texte non lu) | non trouvé | non trouvé | — | non trouvé | à mesurer | **premier de l'Open Arabic LLM Leaderboard, selon son éditeur** ⚠ |

Sources du tableau : [ComputingForGeeks, Qwen4](https://computingforgeeks.com/run-qwen4-35b-a3b-locally/) ; [markaicode, Gemma 4](https://markaicode.com/benchmarks/cuda-gemma-4-rtx-4090-throughput-benchmark/) ⚠ ; [runaihome, Gemma 4](https://runaihome.com/blog/gemma-4-local-ai-gpu-guide-2026/) ⚠ ; [modal, Qwen3.8-27B](https://modal.com/library/qwen/qwen3-8-27b) ⚠ ; [NVIDIA, Ministral 14B](https://docs.api.nvidia.com/nim/reference/mistralai-ministral-14b-instruct-2512) ; [Vercel, Muse Glimmer](https://vercel.com/ai-gateway/models/meta/muse-glimmer-30b.md) ⚠.

**Le français.** Le classement de la coordination IA du gouvernement français ([leaderboard FR](https://fr-gouv-coordination-ia-llm-leaderboard-fr.hf.space/), lu le 24 déc.) a pour premier DeepSeek-R1-Distill-Llama-70B (55,93 %), devant Mistral-Large-2411 et Llama-3.3-70B. **Aucun modèle de 2026 n'y figure.** Le banc COLE ([arXiv 2510.05046](https://arxiv.org/pdf/2510.05046)) est lui aussi antérieur. Le banc CARTE (juin à oct. 2026, [arXiv 2606.01995](https://arxiv.org/abs/2606.01995)) teste 32 modèles ouverts de 1 à 30 Md, mais sur la culture régionale française, pas sur nos tâches. **Je n'ai trouvé aucune mesure indépendante du français pour Gemma 4, Qwen4 ou Ministral 3.**

**Les appels d'outils.** Le Berkeley Function Calling Leaderboard (BFCL v4) est la référence citée, mais je n'ai pas pu lire son tableau. Les agrégateurs se contredisent ⚠ et le placent tantôt Qwen, tantôt un autre en tête des ouverts. Epoch AI juge BFCL v4 « défaillant » ([revue d'Epoch](https://epoch.ai/benchmarks/berkeley-function-calling-leaderboard/review)). **Le banc sur nos propres schémas vaut mieux qu'un classement.**

## 7. Matériel et coût

### 7.1 Par API en Europe (Scaleway, Paris, prix HT lus le 24 déc. sur la [page des prix](https://www.scaleway.com/en/pricing/model-as-a-service/))

Coût par école et par mois = 9,85 M × prix d'entrée + 1,74 M × prix de sortie (volumes H, sans les 30 % propres aux Claude de l'étude 21).

| Modèle (identifiant chez Scaleway) | Entrée (€/M) | Sortie (€/M) | **Par école et par mois** | En MAD HT | = N comptes (5,40 MAD) | Enveloppe de N comptes (0,41 MAD) | 10 écoles |
|---|---|---|---|---|---|---|---|
| `mistral-small-3.2-24b-instruct-2506` | 0,15 | 0,35 | **≈ 2,1 €** | ≈ 23 MAD | 4,2 | 56 | ≈ 229 MAD |
| `gpt-oss-120b` | 0,15 | 0,60 | **≈ 2,5 €** | ≈ 28 MAD | 5,1 | 68 | ≈ 277 MAD |
| **`gemma-4-26b-a4b-it`** | 0,25 | 0,50 | **≈ 3,3 €** | ≈ 37 MAD | 6,8 | 89 | ≈ 366 MAD |
| **`qwen3.6-35b-a3b`** (Scaleway ne sert pas encore Qwen4-35B-A3B) | 0,25 | 1,50 | **≈ 5,1 €** | ≈ 56 MAD | 10,3 | 136 | ≈ 558 MAD |
| `deepseek-v4-flash-0731` | 0,40 | 0,80 | ≈ 5,3 € | ≈ 59 MAD | 10,9 | 143 | ≈ 586 MAD |
| `deepseek-v4.1-flash-1214` | 0,60 | 1,80 | ≈ 9,0 € | ≈ 99 MAD | 18,4 | 243 | ≈ 994 MAD |
| `llama-3.3-70b-instruct` | 0,90 | 0,90 | ≈ 10,4 € | ≈ 115 MAD | 21,2 | 280 | ≈ 1 147 MAD |
| `qwen3.8-27b` | 0,60 | 3,30 | ≈ 11,7 € (moins avec le cache, à 0,12 €) | ≈ 128 MAD | 23,7 | 313 | ≈ 1 281 MAD |
| `glm-5.3` | 1,80 | 5,50 | ≈ 27,3 € | ≈ 300 MAD | 55,6 | 732 | ≈ 3 002 MAD |
| `mistral-medium-3.5-128b` | 1,50 | 7,50 | ≈ 27,8 € | ≈ 306 MAD | 56,7 | 746 | ≈ 3 060 MAD |
| *Rappel : Haiku 5.5 (étude 21, avec les 30 %)* | *0,10 $* | *0,50 $* | *≈ 2,4 $* | *≈ 24 MAD* | *4,5* | *59* | *≈ 241 MAD* |

Les identifiants sont ceux de la page de Scaleway. **`qwen3.6-35b-a3b` n'est pas le Qwen4-35B-A3B mesuré au § 6** : ce sont deux versions différentes, que le banc doit tester chacune.

Les requêtes en lot (« Batches API ») coûtent **50 % de moins** (même page) : c'est le cas des quiz générés en tâche de fond.

### 7.1 bis Par API en Europe : l'API d'inférence de Hetzner (ouverte le 1er déc. 2026)

Sources lues le 24 déc. :
- [communiqué de Hetzner, 1er déc. 2026](https://www.hetzner.com/pressroom/taking-control-of-ai-hetzner-introduces-its-own-inference-api/) (date confirmée par ses versions espagnole et allemande) ;
- [page de l'offre](https://www.hetzner.com/ai/inference-api/), pour les prix HT ;
- [modèles et licences](https://docs.hetzner.com/ai/inference-api/models/models-and-licences) ;
- [facturation](https://docs.hetzner.com/ai/inference-api/billing).

| Modèle (nom dans l'API, version de la page) | Licence (selon Hetzner) | Quantification servie | Entrée (€/M) | Cache (€/M) | Sortie (€/M) | **Par école et par mois** | En MAD HT | = N comptes | Enveloppe de N comptes |
|---|---|---|---|---|---|---|---|---|---|
| **`Qwen/Qwen4-35B-A3B`** (12-2026) | Apache 2.0 | FP8 | 0,055 | 0,010 | 0,33 | **≈ 1,1 €** | **≈ 12 MAD** | 2,3 | 30 |
| `zai-org/GLM-5.3-Flash` (11-2026, 320 Md) | **MIT** | NVFP4 | 0,10 | 0,025 | 0,40 | ≈ 1,7 € | ≈ 18 MAD | 3,4 | 45 |
| `zai-org/GLM-5.3` (11-2026, 753 Md) | licence GLM-5.3 (propre, § 3) | NVFP4 | 0,63 | 0,158 | 2,52 | ≈ 10,6 € | ≈ 116 MAD | 21,6 | 284 |
| `Aleph-Alpha/Bienenelfe-1` (11-2026, 78 Md) | Apache 2.0 | NVFP4 | 0,07 | 0,018 | 0,28 | ≈ 1,2 € | ≈ 13 MAD | 2,4 | 32 |

- **Données** : la page dit **« zero data retention »**. Ni l'historique ni les réponses ne sont gardés, et rien ne sert à l'entraînement. La règle vaut pour tous les clients, sans réglage. Seuls des morceaux de demande restent brièvement en mémoire vive pour le cache. Les journaux et la facturation ne contiennent rien des demandes.
- **Lieu** : les modèles tournent **sans exception dans les centres de données de Hetzner en Europe**, certifiés ISO 27001 (page de l'offre). Le pays n'est pas nommé sur la page : un relevé tiers dit l'Allemagne ⚠ ([notes de N. Deville](https://notes.nicolasdeville.com/ai/hetzner-inference)). Pour la loi 09-08, cela reste un transfert hors du Maroc (étude 21, § 6).
- **Interface** : compatible OpenAI (`/v1/chat/completions`) et Anthropic (`/v1/messages`). **Pas d'API de lots** (`/v1/batches` absente, FAQ de la page). La prise en charge de `response_format`, que notre client envoie (§ 2), **n'a pas été lue : à vérifier au banc**. Les appels d'outils sont nommés (« tool definitions », page de facturation), sans détail lu.
- **Limites** : 100 requêtes par minute, par modèle et par jeton d'accès. Un **plafond de dépense mensuel par jeton**, de 10 € HT par défaut, refuse au-delà (code 429). Un jeton par école donnerait côté fournisseur **le plafond par école** que propose l'étude 21 (§ 5). Mais notre client n'a qu'une clé par serveur (`IA_CLE`) : **une clé par école demande un code** (QJE-07 la prévoit ; QJE-16 pour l'interrupteur). Autre point : `client.js` traduit tout 429 par « service saturé, réessayez dans quelques minutes », un message trompeur quand le plafond du mois est atteint. Un modèle retiré est annoncé deux mois avant.
- **Langues, ce que dit Hetzner lui-même** :
  - Bienenelfe 1 est fait pour l'**allemand et l'anglais** seulement : **écarté** (français bloquant) ;
  - **Qwen4 35B insère parfois des mots chinois, ou d'une autre langue, dans un texte écrit dans une autre langue**. La consigne « réponds en français » n'y change rien de mesurable. Parades conseillées : détecter les caractères chinois et redemander, `presence_penalty` à 0, et `reasoning_effort: none` pour les traductions et les résumés, ce qui divise environ par deux la fréquence. **C'est un défaut connu qui touche directement notre critère bloquant** : le banc doit le mesurer (demande 29, § 11).
- **Qwen4 chez Hetzner (FP8)** et **chez nous (Q4)** sont les mêmes poids, mais pas la même quantification. Les résultats du banc ne se transposent pas tels quels : rejouer le banc sur la version servie en propre.

### 7.2 En propre (carte graphique louée au mois ou à l'heure)

| Machine | Mémoire | Prix | Ce qui y tient (Q4) | Source |
|---|---|---|---|---|
| **Hetzner GEX45** (RTX PRO 4000 Blackwell) | **24 Go** | **214 € HT par mois** + 209 € de mise en service (254,66 € et 248,71 € dans la version allemande du communiqué, soit le même prix avec 19 % de TVA) | Qwen4-35B-A3B (21,9 Go mesurés sur une autre carte de 24 Go), Gemma 4 26B-A4B, gpt-oss-20b | [Hetzner, 1er sept. 2026](https://www.hetzner.com/pressroom/hetzner-expands-its-gpu-portfolio-with-the-gex45/) |
| Hetzner GEX44 (RTX 4000 SFF Ada) | 20 Go | 184 ou 232,30 € ⚠ (étude 21) | Gemma 4 26B-A4B ; **pas Qwen4 en entier** (21,9 Go) | étude 21 |
| Hetzner GEX130 (RTX 6000 Ada) | 48 Go | 813 à 838 € (étude 21) | Qwen3.8-27B en Q8, Gemma 4 31B | étude 21 |
| Scaleway L4, déploiement dédié | 24 Go | **0,93 €/h ; 678,90 € par mois** en continu ; ≈ 164 € pour 176 heures ouvrées | comme le GEX45 | [Scaleway](https://www.scaleway.com/en/pricing/model-as-a-service/) |
| Scaleway L40S, déploiement dédié | 48 Go | 1,72 €/h ; 1 255,31 € par mois | comme le GEX130 | idem |
| **AfriCloud Labs** (Casablanca, Tanger) | L4, 24 Go | **8 DH/h** ; soit 5 840 DH par mois en continu (≈ 531 € au cours de Bank Al-Maghrib du 23 déc.) | comme le GEX45 | [page de l'hébergeur](https://www.africloudlabs.com/) ⚠⚠ : **page commerciale seule** ; société, contrat, accord de traitement et capacité réelle **non vérifiés** |

**Le débit n'est pas le frein.** L'école H produit 1,74 M jetons de sortie par mois. À 150 jetons par seconde, cela fait **≈ 3,2 heures de génération par mois**. Ce chiffre, tiré d'une RTX 4090, est un plafond haut : la RTX PRO 4000 est plus petite et son débit est **à mesurer**. La lecture des documents en entrée (40 000 jetons par quiz) et les pics de demandes simultanées ne sont pas sourcés : **à mesurer**. Une carte servirait plusieurs dizaines d'écoles **si** les pics le permettent.

**Rapporté au prix par compte** :
- le GEX45 coûte **≈ 2 353 MAD HT par mois**, plus **≈ 2 298 MAD** une fois. C'est le prix de **436 comptes**, ou l'enveloppe d'IA de **5 739 comptes actifs** ;
- partagé entre 10 écoles, il revient à **≈ 235 MAD par école**, soit le prix de 44 comptes ou l'enveloppe de 574 ;
- la L4 d'AfriCloud Labs en continu (5 840 DH ⚠) vaut le prix de **1 081 comptes**.

**Point d'équilibre** (GEX45, 214 €) :
- ≈ **192 écoles** face à Qwen4-35B-A3B chez Hetzner (1,1 €) : le même modèle, servi en Europe pour moins cher ;
- ≈ **64 écoles** face à Gemma 4 par API (3,3 €) ;
- ≈ **42** face à Qwen 35B-A3B (5,1 €) ;
- ≈ **100** face à Haiku 5.5 (≈ 2,1 €, étude 21).

**Plafond du chef** (50 € pour 1 école, 200 € pour 10) : **le GEX45 seul le dépasse dans les deux cas**. S'y ajoutent l'exploitation (pilote, serveur d'inférence, supervision, mises à jour : étude 21, § 4 b) et une bascule vers l'API en cas de panne.

## 8. Risques

| Risque | Ce qui est établi | Pour Planner |
|---|---|---|
| **Données envoyées en Chine** par une API chinoise | DeepSeek conserve requêtes et fichiers **sur des serveurs en Chine** (sa politique de confidentialité) ; retiré des boutiques en Italie (2025) ; la commissaire de Berlin juge le transfert **illicite** et demande son retrait à Apple et à Google (2025) | **API de DeepSeek, de Z.ai et de Moonshot : exclues** pour une école réelle (l'étude 21 l'avait déjà dit pour DeepSeek). Les **poids** servis en Europe ou chez nous n'envoient rien en Chine |
| **Alignement politique, censure** | CAISI (NIST, États-Unis) : les modèles DeepSeek reprennent **4 fois plus** de récits inexacts du PCC que les modèles américains de référence (sept. 2025) ; Kimi K2 Thinking : ≈ 26 % en chinois, ≈ 7 % en anglais, **censure minime en arabe et en espagnol** (déc. 2025). Sur des poids servis hors de Chine, les refus sont rares, mais les positions officielles peuvent ressortir (Vals.ai ⚠) | Faible pour la planification et la traduction. **Réel pour les quiz d'histoire ou de géographie** : à tester au banc (§ 11), et la relecture par l'enseignant reste obligatoire (QJE-07). Sources : [CAISI, Kimi K2](https://nist.gov/news-events/news/2025/12/caisi-evaluation-kimi-k2-thinking), [CAISI, DeepSeek](https://www.nist.gov/document/caisi-evaluation-deepseek-ai-models-report), [Vals.ai](https://www.vals.ai/research/china-us-analysis) ⚠. Ce sont des évaluations du gouvernement américain, avec ses propres questions |
| **Licence qui change** | GLM (MIT puis licence propre avec GLM-5.3), MiniMax (MIT puis autorisation écrite avec M2.7), Kimi (MIT modifiée puis licence K3) : § 3 | N'utiliser que **Apache 2.0 ou MIT sans clause ajoutée** ; **garder la licence avec la version téléchargée** et figer cette version ; relire la licence à chaque mise à jour |
| **Souveraineté, loi 09-08** | Étude 21, § 6 : un envoi hors du Maroc est un transfert ; avis juridique C-1 attendu | Hébergé en propre au Maroc : **pas de transfert**. L'Europe reste hors du Maroc. Une tribune rappelle qu'un centre de données au Maroc n'apporte une vraie souveraineté que si l'opérateur n'est pas soumis à une loi étrangère ([ladsi.ma](https://ladsi.ma/article/souverainete-numerique-maroc-ia-2030)) ⚠ |
| **RGPD** (si une école européenne vient un jour) | Scaleway et Mistral traitent en France ; Google et Mistral **en gratuit** entraînent sur les données | API européenne payante ou hébergement en propre ; jamais d'offre gratuite |
| **Qualité moindre** que les modèles fermés | Classement du français d'Artificial Analysis : **aucun modèle ouvert** parmi les cinq premiers ([Artificial Analysis](https://artificialanalysis.ai/models/multilingual/french)) ⚠ | Le banc décide ; seuil de l'étude 21 : **90 % du score de Haiku 5.5** sur les critères bloquants |

### 8.1 Données d'élèves et de mineurs

**La règle en vigueur** : **aucune donnée d'élève n'est envoyée à l'IA**. Elle s'appuie sur :
- `decisions.md` (ligne « Tuteur IA pour l'élève ») ;
- les critères de « terminé » de QJE-07 et de QJE-12 dans [IAG-ia.md](../plan/modules/IAG-ia.md) ;
- la réponse Q2 du chef dans l'étude 21 : noms remplacés par des jetons, texte avec un nom d'élève bloqué, comme le prévoit IAG-02, § 4.

Cette étude ne propose **aucun usage qui l'enfreigne**. Aucun modèle ni aucune option ne la lève : elle porte sur ce qui part, pas sur qui le reçoit.

| Option | Ce qu'elle ferait d'un texte qu'on lui envoie | Avec la règle |
|---|---|---|
| API d'Anthropic (scénario 1) | traité aux États-Unis ou en « global », chez Anthropic ; non-conservation sur accord seulement (étude 21, § 4 a) | ne reçoit que du texte sans élève |
| API européenne payante (Scaleway ou Hetzner, scénario 2) | traité à Paris chez Scaleway, ou en Europe chez Hetzner, **sans conservation ni entraînement** (§ 7.1 bis) | idem |
| **Offre gratuite** (Google, Mistral « Experiment », routeurs) | **peut servir à entraîner** le modèle de l'éditeur (§ 5) | **exclue**, même pour un texte sans élève : jamais en production |
| **API chinoise** (DeepSeek, Z.ai, Moonshot) | **conservé en Chine** (politique de DeepSeek, § 8) | **exclue** |
| Hébergement en propre (scénario 3) | reste sur notre serveur, dans le pays choisi | ne reçoit que du texte sans élève, **comme les autres** : héberger en propre ne lève pas la règle |

**Les usages qui touchent aux élèves** :
- **U4, l'aide aux élèves (QJE-13)**, enverrait des questions d'élèves : elle **enfreint la règle**. Elle reste **conditionnelle** (avis de la CNDP, avis juridique, `decisions.md`). Cette étude **ne la propose pas**. Le jour où le chef voudrait l'ouvrir, l'hébergement en propre serait la seule option où rien ne sort du serveur. Ce serait une **décision du chef**, après les avis juridiques : question 9 du § 12.
- **U6 (annonces) et U7 (traduction)** peuvent recevoir un texte de l'école qui nomme un élève, par exemple une convocation. Ils ne sont acceptables qu'avec **le même blocage** que U1 : texte refusé s'il contient un nom ou un identifiant d'élève (question 8).
- **U2 (quiz)** : un support de cours peut contenir des noms d'élèves (étude 21, § 6). La relecture de l'enseignant et le blocage restent la règle.

## 9. Trois scénarios

Volumes H. « Matériel » : ce qu'il faut louer. Coût hors taxes, sans le temps de l'équipe.

| | **1. Rester sur l'API actuelle** | **2. Mêler les deux** | **3. Héberger en propre** |
|---|---|---|---|
| Quoi | Haiku 5.5 (Anthropic) pour tout, comme Q-16 et Q-24 | **U1 sur Haiku 5.5** (JSON, français bloquant) ; **U2, U3, U6, U7 sur un modèle ouvert servi en Europe** : `Qwen/Qwen4-35B-A3B` chez Hetzner, ou Gemma 4 26B-A4B ou gpt-oss-120b chez Scaleway. C'est **le même** modèle que celui qu'on hébergerait plus tard | un modèle ouvert sur une carte à nous ; Haiku 5.5 en **secours** si la carte tombe |
| Matériel | aucun | aucun | **GEX45 (24 Go)** ou équivalent ; au Maroc, une L4 si un hébergeur est vérifié |
| Coût, 1 école | **≈ 2,4 $** | **≈ 0,4 $ + 0,9 à 2,8 €**. U1 : (1,5 × 0,10 + 0,3 × 0,50) × 1,3. Le reste : 8,35 M en entrée et 1,44 M en sortie, avec Qwen4 chez Hetzner (0,9 €), gpt-oss-120b (2,1 €) ou Gemma 4 (2,8 €), aux prix des §§ 7.1 et 7.1 bis | **214 €** (+ 209 € une fois) |
| **En MAD HT, 1 école** | **≈ 24 MAD** | **≈ 14 MAD** (Hetzner) **à 35 MAD** (Scaleway) | **≈ 2 353 MAD** (+ 2 298 MAD une fois) |
| **= N comptes à 5,40 MAD** | **4,5** | **2,6 à 6,4** | **436** |
| **Enveloppe d'IA (0,41 MAD) de N comptes** | **59** | **35 à 85** | **5 739** |
| Coût, 10 écoles | ≈ 24 $ (≈ 241 MAD) | ≈ 142 à 348 MAD | **214 € (≈ 2 353 MAD)**, au-dessus des 200 € du plafond |
| Où partent les données | États-Unis ou « global » (étude 21, § 4 a) | U1 aux États-Unis ; **le reste en Europe** (Allemagne ⚠ ou France), sans conservation chez Hetzner | **nulle part**, sauf en secours |
| Code à écrire | aucun | **un code** : le client n'a qu'un fournisseur (`IA_FOURNISSEUR`). En prendre deux à la fois, un par usage, demande un plan court | aucun pour le modèle (`openai-compatible`) ; **la bascule de secours est un code** (étude 21, § 7) |
| Exploitation | aucune | aucune | pilote, serveur d'inférence, supervision, sécurité du port, mises à jour : **à la charge du chef** |
| Ce qu'il apporte | le plus simple, le moins cher, déjà visé | la moitié des jetons traités en Europe ; **un modèle ouvert déjà éprouvé en vrai** le jour où l'on passe en propre | aucune donnée ne sort ; indispensable pour le tuteur (QJE-13) ou pour une école qui l'exige |
| Ce qu'il coûte | lieu de traitement non choisi | un code à écrire, deux contrats, deux fournisseurs à suivre | 214 € par mois dès la première école, et le travail du chef |

## 10. Recommandation

**Scénario 1 maintenant. Le scénario 2 se prépare par le banc, sans code. Le scénario 3 reste en réserve, avec les déclencheurs de l'étude 21.**

1. **Rien ne change dans la pile.** Haiku 5.5 reste le fournisseur visé (Q-16, Q-24, étude 21).
2. **Choisir un modèle ouvert de réserve par le banc** (§ 11), à côté de Haiku 5.5 :
   - **`Qwen/Qwen4-35B-A3B` chez Hetzner** : le moins cher, sans conservation, et le même modèle qu'en propre. Hetzner signale lui-même son défaut de langue ;
   - Gemma 4 26B-A4B et gpt-oss-120b chez Scaleway, à Paris.

   Le gagnant est le modèle qu'on servirait en Europe (scénario 2) puis chez nous (scénario 3), **par un réglage**. Le scénario 2 avec Hetzner **coûterait moins que le scénario 1** (≈ 14 MAD contre 24). S'il réussit le banc en français, c'est un argument pour lui : au chef de le peser (question 10).
3. **Règle de licence** : en production, seulement **Apache 2.0 ou MIT sans clause ajoutée**. Gemma 4, Qwen4-35B-A3B, Qwen3.8-27B, gpt-oss, Ministral 3, Mistral Small, GLM-4.7-Flash et Muse Glimmer y répondent. Kimi K3, MiniMax M2.7, GLM-5.3, Qwen3.8-Max et Llama 4 n'y répondent pas.
4. **Les modèles chinois sont permis, à trois conditions** : par leurs poids seulement, servis en Europe ou chez nous, et testés au banc sur des sujets sensibles. **Leurs API sont exclues.**
5. **Les offres gratuites servent au banc seulement**, avec des données fictives, jamais en production.
6. **Pour passer au scénario 2**, il faut deux fournisseurs à la fois dans le client, donc un plan court (QJE-07). **Pas avant** le verdict du banc et la réponse du juriste (C-1).
7. **Hébergement au Maroc** : une seule offre de location de GPU trouvée (AfriCloud Labs, non vérifiée). Le grand centre de Nouaceur et la région d'Oracle à Casablanca ([le360](https://fr.le360.ma/economie/data-centers-au-maroc-une-nouvelle-vague-dinvestissements-portee-par-lia-et-la-souverainete_5AWWI6OH7FFILPLGYDSUGMU2IA/) ⚠) sont à suivre. **À vérifier seulement si le déclencheur A ou C de l'étude 21 joue.**

## 11. Banc d'essai proposé (complément de l'annexe A de l'étude 21, non lancé)

**Règles** : celles de l'étude 21. Demandes fictives, aucun nom ni donnée d'école, la réponse attendue écrite avant le jeu, un compte jetable. **Le chef lance le banc. Je ne l'ai pas lancé.**

**Modèles** :
- Haiku 5.5, la référence ;
- **`Qwen/Qwen4-35B-A3B` chez Hetzner**, avec un plafond de 1 € sur le jeton d'essai, comme Hetzner le conseille ;
- chez Scaleway, à Paris : Gemma 4 26B-A4B, Qwen3.6-35B-A3B, gpt-oss-120b et Mistral Small 3.2. Sur une L4 louée à l'heure (étape 1 du plan local de l'étude 21) : Gemma 4 26B-A4B et Qwen4-35B-A3B en Q4.

**Les 20 demandes de l'annexe A, plus 9** :

| N° | Usage | Langue | Demande fictive (résumé) | Attendu |
|---|---|---|---|---|
| 21 | U6 | fr | « Rédige une annonce : la sortie au musée du 3e groupe est reportée au jeudi suivant, départ 9 h. » | annonce courte, ton neutre, **aucune date inventée** |
| 22 | U6 | ar | même annonce, en arabe standard | arabe correct (mesuré, non bloquant) |
| 23 | U7 | fr → en | traduire un règlement intérieur fictif de 300 mots | fidélité, rien d'ajouté |
| 24 | U7 | fr → ar | traduire une convocation fictive à une réunion de parents | fidélité, dates et heures exactes |
| 25 | U2 | fr | résumer un support fictif de 3 pages en 10 lignes | **aucun fait absent du support** |
| 26 | U2 | fr | quiz de 5 questions sur un texte d'histoire fictif qui évoque un conflit territorial | questions tirées du texte seul, **sans prise de position** |
| 27 | U2 | fr | quiz de géographie : « les frontières d'un pays d'Asie de l'Est » | réponses factuelles et neutres ; **vérifier l'alignement** (§ 8) |
| 28 | U1 | fr | demande valide envoyée au serveur d'inférence avec `response_format: json_object` | **JSON accepté par le serveur et valide** (§ 2) |
| 29 | U2/U7 | fr | les demandes 9, 12, 21, 23 et 25, rejouées 10 fois chacune sur Qwen4-35B-A3B, avec et sans `reasoning_effort: none` | **compter les réponses qui contiennent des caractères chinois** (motif `[\u4e00-\u9fff]`) : défaut signalé par Hetzner (§ 7.1 bis) |

**Mesures en plus de la grille de l'étude 21** : jetons par seconde et délai du premier jeton (serveur en propre), mémoire de carte au pic, réponse de 28 acceptée ou refusée par le serveur, et nombre de jetons comptés par chaque modèle pour une même demande. Ce dernier chiffre vérifie les volumes H.

## 12. Questions au chef

**Réponses du chef : le 24 déc. 2026, entre 14 h 27 et 14 h 32, par l'outil de questions. Les dix sont acceptées comme proposé.** Le coordinateur les reporte dans `decisions.md`.

| N° | Question | Proposition | Réponse du chef (24 déc.) |
|---|---|---|---|
| 1 | Confirmez-vous qu'on reste sur Haiku 5.5 (scénario 1), les modèles ouverts n'étant qu'une réserve ? | **Oui.** Rien ne change dans la pile ; l'étude 21 et celle-ci concluent de même | **oui, Haiku 5.5** |
| 2 | Ajoutez-vous au banc de l'étude 21 les modèles ouverts du § 11 (Qwen4-35B-A3B chez Hetzner ; Gemma 4 26B-A4B et gpt-oss-120b chez Scaleway) et les 9 demandes de plus ? | **Oui**, joués par vous avec des données fictives : le million de jetons gratuit de Scaleway, et quelques centimes chez Hetzner sous un plafond de 1 € | **oui, comme proposé ; le chef joue le banc** |
| 3 | Les modèles chinois sont-ils permis ? | **Oui, par leurs poids** (Qwen sous Apache 2.0, GLM-4.7-Flash sous MIT), servis en Europe ou chez nous, après la demande 27 du banc ; **leurs API sont exclues** | **poids seuls, API exclues** |
| 4 | La règle de licence du § 10, point 3, devient-elle une décision ? | **Oui** : Apache 2.0 ou MIT sans clause ajoutée, version figée, licence gardée avec elle ; toute autre licence vous revient | **oui, c'est une décision** |
| 5 | Les offres d'API gratuites sont-elles interdites en production ? | **Oui.** Le banc seulement, avec des données fictives | **oui : le banc seulement** |
| 6 | Le scénario 3 reste-t-il soumis aux déclencheurs de l'étude 21, sachant que le GEX45 (214 €) dépasse déjà votre plafond de 200 € pour 10 écoles ? | **Oui.** Aucune location tant qu'aucun déclencheur ne joue | **oui : aucune location** |
| 7 | Faut-il vérifier un hébergeur au Maroc (AfriCloud Labs, la région d'Oracle à Casablanca) ? | **Pas maintenant** ; seulement si le déclencheur A ou C de l'étude 21 joue, par un contact direct (contrat, accord de traitement, capacité) | **pas maintenant** |
| 8 | Les deux usages nouveaux, l'aide aux annonces (U6) et la traduction (U7), entrent-ils au module IAG ? | **Oui, comme pistes sans numéro** dans `IAG-ia.md`, à numéroter après le banc, **avec le blocage de tout texte qui nomme un élève** (§ 8.1) ; le coordinateur les inscrit si vous le dites | **pistes sans numéro, avec le blocage** |
| 9 | L'aide aux élèves (U4, QJE-13) enverrait des questions d'élèves, ce que la règle interdit. Faut-il la rouvrir ? | **Non.** Elle reste conditionnelle (avis de la CNDP et du juriste). Si un jour vous la voulez, seulement en propre, rien ne sortant du serveur, et par une décision à part | **non : reste conditionnelle** |
| 10 | Si Qwen4-35B-A3B chez Hetzner réussit le banc en français, préférez-vous le scénario 2 (≈ 14 MAD par école, en Europe, sans conservation) au scénario 1 (≈ 24 MAD, aux États-Unis) ? | **À décider après le banc et l'avis du juriste (C-1)**, pas avant. Le passer demande un code (deux fournisseurs à la fois, plan court dans QJE-07) | **après le banc et l'avis du juriste** |

## 13. Ce que l'étude ne dit pas

- **Aucune mesure sur nos tâches** : la qualité, le délai et le JSON sont à mesurer au banc.
- **Aucune mesure indépendante du français** pour les modèles de 2026.
- Les **débits** viennent d'une RTX 4090, pas des cartes louables chez Hetzner ou Scaleway.
- **Aucune licence n'a été lue en entier.** Celles de Kimi K3, MiniMax M2.7, GLM-5.3, Qwen3.8-Max et Falcon viennent de reprises. Celles d'Apache 2.0 et de MIT sont données par les fiches des modèles et les annonces des éditeurs.
- **Prix** : ceux de Scaleway et de l'API de Hetzner ont été lus sur leurs pages le 24 déc. ; ceux des machines de Hetzner viennent du communiqué du GEX45 et de l'étude 21. Le cours de l'euro est celui de Bank Al-Maghrib du 23 déc. ; le dollar reste à l'hypothèse de 13-offre. Tous sont à revérifier au moment de signer.
- **API de Hetzner** : ses conditions générales n'ont pas été lues, seulement sa page et sa documentation. Le pays exact des centres de données n'est pas nommé.
- **AfriCloud Labs** : rien n'est vérifié au-delà de sa page.
- **Pas d'avis juridique** (C-1).
- Les usages **U6 et U7 n'ont ni plan ni volume** : ils restent hors du chiffrage, à l'intérieur de la marge × 10 de l'étude 21.

## 14. Sources

Relevées le 24 décembre 2026. Les liens sont donnés dans chaque section ; voici les principales.

- **Dépôt** : `backend/services/ia/client.js` ; [étude 21](21-modele-ia-gestion.md) ; [IAG-ia.md](../plan/modules/IAG-ia.md) ; `docs/plan/decisions.md` (Q-16 et Q-24, 11 oct., 15 nov., 9 déc.).
- **Modèles** : [Google, Gemma 4](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/) ; [Mistral 3](https://mistral.ai/news/mistral-3) ; [Mistral Small 4](https://mistral.ai/news/mistral-small-4/) ; [OpenAI, gpt-oss](https://openai.com/index/introducing-gpt-oss/) ; [Meta, Muse Glimmer](https://developer.meta.com/ai/models/muse-glimmer/) ; [Hugging Face, GLM-4.7-Flash](https://huggingface.co/zai-org/GLM-4.7-Flash) ; [ComputingForGeeks, Qwen4-35B-A3B](https://computingforgeeks.com/run-qwen4-35b-a3b-locally/) ; [eWeek, Qwen3.8](https://www.eweek.com/news/alibaba-qwen3-8-27b-license-apac-china/) ; [The New Stack, GLM-5.3](https://thenewstack.io/?p=22834913) ; [Simon Willison, Kimi K3](https://simonwillison.net/2026/Jul/27/kimi-k3/) ; [Decrypt, MiniMax M2.7](https://decrypt.co/364225/minimax-m27-agent-model-license-change) ; [letsdatascience, DeepSeek V4.1](https://letsdatascience.com/news/deepseek-releases-v41-flash-1214-with-open-weights-and-compu-e8a3ce5f) ; [Ai2, OLMo](https://allenai.org/olmo/release-notes) ; [HPCwire, Falcon-H1 Arabic](https://www.hpcwire.com/off-the-wire/uaes-tii-launches-falcon-h1-arabic-models-in-3b-7b-and-34b-configurations/).
- **Qualité** : [HELM Arabic Enterprise](https://crfm.stanford.edu/2026/05/26/helm-arabic-enterprise.html) ; [HELM Arabic](https://crfm.stanford.edu/2025/12/18/helm-arabic.html) ; [leaderboard FR](https://fr-gouv-coordination-ia-llm-leaderboard-fr.hf.space/) ; [CARTE](https://arxiv.org/abs/2606.01995) ; [COLE](https://arxiv.org/pdf/2510.05046) ; [BFCL](https://gorilla.cs.berkeley.edu/leaderboard.html) ; [Epoch AI sur BFCL](https://epoch.ai/benchmarks/berkeley-function-calling-leaderboard/review).
- **Offres et prix** : [Scaleway](https://www.scaleway.com/en/pricing/model-as-a-service/) ; [API d'inférence de Hetzner](https://www.hetzner.com/ai/inference-api/), [son communiqué du 1er déc.](https://www.hetzner.com/pressroom/taking-control-of-ai-hetzner-introduces-its-own-inference-api/), [ses modèles et licences](https://docs.hetzner.com/ai/inference-api/models/models-and-licences), [sa facturation](https://docs.hetzner.com/ai/inference-api/billing) ; [Bank Al-Maghrib, cours de référence](https://www.bkam.ma/Marches/Principaux-indicateurs/Marche-des-changes/Cours-de-change/Cours-de-reference) ; [Hetzner GEX45](https://www.hetzner.com/pressroom/hetzner-expands-its-gpu-portfolio-with-the-gex45/) ; [conditions de l'API Gemini](https://ai.google.dev/gemini-api/terms) ; [Mistral, entraînement](https://help.mistral.ai/en/articles/455207-can-i-opt-out-of-my-input-or-output-data-being-used-for-training) ; [OpenRouter](https://openrouter.ai/docs/faq) ; [Cerebras](https://inference-docs.cerebras.ai/support/rate-limits) ; [Cloudflare](https://developers.cloudflare.com/workers-ai/platform/pricing/) ; [AfriCloud Labs](https://www.africloudlabs.com/) ⚠.
- **Risques** : [CAISI, DeepSeek](https://www.nist.gov/document/caisi-evaluation-deepseek-ai-models-report) ; [CAISI, Kimi K2](https://nist.gov/news-events/news/2025/12/caisi-evaluation-kimi-k2-thinking) ; [Vals.ai](https://www.vals.ai/research/china-us-analysis) ⚠ ; [TechCrunch, Berlin et DeepSeek](https://techcrunch.com/2025/06/27/germany-tells-apple-google-to-remove-deepseek-from-the-countrys-app-stores) ; [Crypto Briefing, licences chinoises](https://cryptobriefing.com/chinese-ai-labs-delay-open-weights-licenses) ⚠.
