# QJE-02 · Import GIFT et Moodle XML dans le Studio — conception

| | |
|---|---|
| Module | [QUI · Quiz](../../plan/modules/QUI-quiz.md) · étape 3, taille M à confirmer après l’essai des formats |
| Branche | Étude sur `etude/moodle-reprise` (`094a38c0`) |
| Rédigé par | Codex, le 16 décembre 2026 |
| **Validé** | Chef, 16 décembre 2026, 21 h 20 environ (outil de questions) : les 5 propositions du § 3 retenues ; le code attend l'ouverture de son chantier |

## 1. Objet et critère de « terminé »

Depuis « Mes quiz », un enseignant choisit un fichier GIFT ou Moodle XML, vérifie les questions, les refus et les écarts, puis crée un questionnaire privé à relire. La recette vérifie qu’un fichier mixte a un bilan intégral et que les réponses attendues des types pris en charge sont correctes dans le Studio. Le parcours fonctionne avec ClassQuiz éteint.

Planner est « tous droits réservés ». Les lecteurs seront écrits pour Planner à partir des formats publics. Toute copie ou adaptation de code Moodle (GPL) ou Odoo est exclue. Les jeux d’essai sont fictifs. [GIFT](https://docs.moodle.org/503/en/GIFT_format), [Moodle XML](https://docs.moodle.org/503/en/Moodle_XML_format)

## 2. Ce qui existe

| Source | Point de reprise |
|---|---|
| [Routes Studio](../../../backend/routes/studioQuizRoutes.js#L35) | Authentification et rôle `enseignant`, routes ClassQuiz dédiées et `POST /import` réservé au JSON natif. Ajouter une entrée dédiée aux formats de fichiers. |
| [Import ClassQuiz](../../../backend/services/studio/importClassQuiz.js#L105), [panneau](../../../frontend/src/components/studio/ImporterClassQuiz.jsx), [Mes quiz](../../../frontend/src/pages/studio/MesQuiz.jsx#L163) | Reprendre le parcours et le bilan `importées / ignorées / avertissements`. La déduplication ClassQuiz dépend de l’identifiant du fork. Son client réseau et son mode d’écriture en plusieurs temps ne conviennent pas à un dépôt local atomique. |
| [Questionnaires](../../../backend/services/studio/questionnaires.js#L142), [types](../../../shared/quiz/studio/types.js#L11), [correction](../../../shared/quiz/studio/correction.js#L67) | `QUESTIONS_MAX = 200`, `validerQuestion`, bornes de texte et de points, `origine = import` et `a_relire = true`. La correction partielle du Studio est un réglage du quiz et suit sa propre formule. |
| [Modèles et stockage des médias](../../../backend/models/studio.js), [service médias](../../../backend/services/studio/medias.js#L23) | `QuestionQuiz` a une seule référence de média. `MediaQuiz` porte propriétaire, contenu, empreinte et description. Les images ont une limite existante de 5 Mio et sont vérifiées par leur contenu. |

## 3. Questions au chef

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quels types et quelle fidélité ? | Sous-ensemble du § 4.1. Refuser les barèmes incompatibles. Pour les paramètres de présentation ou de correction signalés, importer en brouillon après accord explicite sur les limites. | Retenue (chef, 16 déc.) | Correspondances |
| 2 | Quel traitement des médias ? | Une image intégrée en base64 dans l’énoncé XML si le Studio accepte son type. Une image manquante rend la question non importable. GIFT texte seul, audio et vidéo hors V1. | Retenue (chef, 16 déc.) | Médias |
| 3 | Quels volumes et quel découpage ? | 2 Mio GIFT, 10 Mio XML, 5 Mio cumulés d’images décodées par import et 200 questions sources. Un fichier donne un questionnaire dans l’ordre source. Proposer des exports par catégorie si le plafond est dépassé. Mesurer avant de figer. | Retenue (chef, 16 déc.) | Contrat et quotas |
| 4 | Comment confirmer et rejouer ? | Aperçu puis confirmation explicite du lot valide. Dépôt privé et reçu liés à l’école et à l’auteur, conservés 24 h, quota proposé de 5 analyses par compte et par heure. Une nouvelle analyse volontaire peut créer un autre quiz. | Retenue (chef, 16 déc.) | Sécurité et migration |
| 5 | Quelles versions tester pour la V1 ? | Exports fictifs de Moodle 4.5 et 5.3 pour les deux formats. Relever les versions réellement utilisées par l’école pilote avant de promettre la compatibilité. | Retenue (chef, 16 déc.) | Recette |

## 4. Solution

```mermaid
sequenceDiagram
    actor E as Enseignant
    participant S as Studio quiz
    participant A as Analyseur GIFT ou XML
    participant B as Banque privée du Studio
    E->>S: Déposer fichier et choisir le format
    S->>A: Analyser sous limites et valider
    A-->>E: Bilan par question et référence d’analyse
    E->>S: Confirmer le lot valide et ses avertissements
    S->>B: Créer médias, questionnaire, questions et reçu dans une transaction
    B-->>E: Ouvrir le questionnaire à relire
```

### 4.1 Correspondances proposées

GIFT texte UTF-8, syntaxe documentée (`::titre::`, commentaires, échappements, séparateurs, directives de catégorie). XML UTF-8, racine `quiz`, éléments `question` et type déclaré. Conserver l’ordre, le titre de question dans le bilan, la catégorie source comme repère dans le bilan et la note maximale XML quand le Studio la représente. Proposition de 1 point par question GIFT sans note maximale par question. Contrôler les bornes avant `validerQuestion` pour signaler les pertes de contenu avant toute normalisation silencieuse. [GIFT](https://docs.moodle.org/503/en/GIFT_format), [Moodle XML](https://docs.moodle.org/503/en/Moodle_XML_format)

| Source | Destination ou refus |
|---|---|
| Choix unique | `choix_unique` avec une seule réponse à 100 % et des distracteurs à 0 %. Les autres fractions sont incompatibles. |
| Choix multiple | `choix_multiple` pour le sous-ensemble où les crédits positifs sont égaux et les mauvaises réponses pénalisent chacune du même poids, avec note bornée à zéro. Vérifier la correspondance du résultat final, y compris les arrondis de fraction des exports, et activer la correction partielle du questionnaire. Refuser les autres pondérations. |
| Vrai/faux | `vrai_faux`, une seule réponse correcte. |
| Réponse courte | `reponse_courte`, variantes textuelles complètes, sans joker ni fraction partielle, sans tolérance de faute ajoutée. Conserver la casse XML quand elle est déclarée. Signaler les différences possibles de normalisation des espaces ou des accents. |
| Numérique | `numerique`, une seule valeur exacte ou un intervalle centré représentable, à crédit entier, sans notation d’unité ni conversion. Refuser règles à plusieurs réponses, intervalles incompatibles et unités notées. |
| Association | `association` si les paires textuelles et distracteurs entrent dans les bornes et si la correction par fraction de paires est équivalente. Activer le réglage partiel. |
| Composition | `reponse_libre` pour une consigne à réponse textuelle corrigée manuellement. Refuser les exigences de pièce jointe ou de réponse enrichie. |
| Autres éléments | Catégories comme repères. Descriptions, texte à trous Moodle, calculées, glisser-déposer et extensions sont signalés et écartés lorsqu’aucune correspondance fidèle n’existe. Une erreur sur une question n’efface pas le bilan des autres si son contour est identifiable. |

Afficher les avertissements pour les options de mélange, pénalités propres aux tentatives et rétroactions par réponse que le Studio ne restitue pas. Reprendre la rétroaction générale dans `explication` si elle est représentable. Convertir le texte mis en forme en texte lisible. Refuser une question lorsqu’un tableau, une formule ou un média indispensable en changerait le sens. Une analyse GIFT ambiguë qui ne retrouve plus les limites des questions, ou un document XML mal formé, bloque le fichier entier.

### 4.2 Médias, erreurs et confirmation

- Résoudre une image intégrée XML dans le seul contexte de son énoncé. Importer l’image par le service médias et reprendre un texte alternatif disponible. La variante `<file encoding="base64">` et ses références locales, selon la version, sont **à vérifier sur la documentation** et sur les exports fictifs. MoodleDocs décrit aussi une représentation historique via `image_base64`. Aucune URL distante n’est appelée. Deux images, une pièce absente ou un type interdit donnent un refus localisé. Les archives GIFT avec médias sont un autre format. [Moodle XML](https://docs.moodle.org/503/en/Moodle_XML_format), [GIFT avec médias](https://docs.moodle.org/503/en/GIFT_format)
- Donner l’index source (à partir de 1), la ligne de début et, pour une erreur de syntaxe, la ligne et la colonne fournies par l’analyseur. Exemple fictif « Ligne 19, question 4. Les réponses ont des poids que le Studio ne peut pas utiliser. » Le résumé donne le nombre prêt, refusé et à relire avec avertissement. Utiliser des codes traduisibles et afficher le bilan paginé par ligne source. Un fichier sans question valide ne crée aucun quiz.
- La confirmation utilise uniquement la référence serveur et le choix explicite de l’enseignant. Revalider l’auteur, l’école, la sélection et les médias à l’écriture. Une réponse perdue se rejoue sur le même reçu sans doublon, même avec deux confirmations simultanées. La transaction inclut le reçu et les objets Studio. Les questions restent à relire avant toute passation. COU-14 pourra appeler le même contrat interne « analyser, valider, créer pour un propriétaire autorisé » avec des données bornées, en gardant le périmètre QUI.

## 5. Fichiers créés ou modifiés

| Fichier ou groupe prévu | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/routes/studioQuizRoutes.js`, `backend/services/studio/importMoodle/` | Modifié, créés | Route de fichier, deux lecteurs, correspondances, bilan et écriture | 300 lignes max par fichier |
| `backend/services/studio/{questionnaires,medias}.js`, modèle et migration du reçu | Modifiés, créés | Réutiliser les validateurs et permettre une transaction commune | 300 lignes max par fichier |
| `frontend/src/pages/studio/MesQuiz.jsx`, `frontend/src/components/studio/`, services et i18n Studio | Modifié, complétés | Dépôt, bilan, confirmation et lien vers l’éditeur | 300 lignes max par fichier |
| Suites Studio du serveur et parcours web | Complétées | Fichiers fictifs, isolation, compatibilité et parcours | 300 lignes max par fichier |

## 6. Données et migration

QUI possède questionnaires, questions et médias. Ajouter un reçu d’import QUI, avec propriétaire, référence aléatoire, état, expiration et résultat d’une confirmation. Lier la zone privée du dépôt à ce reçu. Le nettoyage supprime dépôt et données de prévisualisation au plus tard à l’échéance proposée, puis le reçu expiré. L’identifiant expiré répond avec une invitation à analyser de nouveau, sans relancer son écriture. Migration additive, numéro demandé au coordinateur après visa. La route d’import JSON et les questionnaires existants gardent leur format.

## 7. Sécurité, isolation et exigences produit

- Appliquer rôle, session, établissement et contrôle de publication habituels. Les références d’analyse et les médias d’un autre compte répondent 404. CSRF selon la session, limite par école et compte et quotas globaux de mémoire et de concurrence. Vérifier côté serveur le contenu et les octets réellement reçus, avec limites de profondeur, taille de champ et temps de lecture. Renvoyer 413 au-delà des tailles et 429 au dépassement de débit. Préférer une lecture bornée du corps dédiée à ces routes, indépendante de l’import JSON.
- Analyseur XML sans DTD, sans entités externes ou personnalisées, XInclude ni résolution de ressources réseau ou locales. Décoder seulement les références XML standard et numériques. Texte affiché sans interpréter le HTML, scripts ni liens actifs importés. Refuser tout octet décodé hors budget et les types ou dimensions d’image non pris en charge. Restreindre longueur des extraits affichés. Les journaux contiennent codes et compteurs, sans questions, corrigés, fichier ni jeton.
- Contrôler I-1 (transaction d’école), I-7 (purge par école), I-10 (quotas), I-11 (dépôts temporaires hors sauvegarde courante), I-14 (journaux) et I-15 (aucun envoi à l’IA). EP-4, EP-12, EP-13, EP-15 et EP-16 couvrent le bilan, les droits et les textes. Remplir la grille du [§ 9 des règles d’interface](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran), dont navigation au clavier, focus du bilan, contraste et arabe de droite à gauche.

## 7 bis. Ce que disent les études

Public initial du supérieur, avec quiz et contenus indépendants du pays et du niveau. Le [registre 14](../../etude-marche/14-reprendre-et-depasser.md) s’applique ainsi.

| Ligne | Étude | Appliquée ou écartée | Comment |
|---|---|---|---|
| M4–M6 | Registre 14 | Appliquées | Authentifier les routes, vérifier deux comptes et deux écoles, garder les fichiers dans Planner. |
| M7, M9, M10 | Registre 14 | Appliquées | Dépôt et bilan dans « Mes quiz », parcours mesuré, messages traduits et charte du Studio. |
| M12, N1 | Registre 14 | Appliquées | Mesurer octets et durée du parcours, ne charger que le bilan demandé. |
| R10, N3 | Registre 14 | Hors du dépôt | Aucun nouveau téléchargement. L’éditeur et la feuille imprimable existants restent les chemins de sortie. |

## 7 ter. EP-18 · tous les contextes

| Contexte | Parcours | Preuve |
|---|---|---|
| A · Sans appareil étudiant | L’enseignant importe et imprime depuis son poste. | Feuille de quiz sans corrigé et copie saisie par l’enseignant. |
| B · Slow 3G, 400 kbit/s et 400 ms, ou coupure | Progression du dépôt et bilan léger. Dépôt incomplet à renvoyer quand la connexion revient. Reprise par le reçu après confirmation. | Mesurer octets et délai. Couper pendant le dépôt, puis après l’écriture avant la réponse. Aucun doublon. |
| C1 / C2 · Projection ou salle sans équipement | Projection par le Studio après relecture. Feuille imprimée ou activité préparée avant la séance. | Les réponses du bilan restent privées. Vérifier le comportement imprimé des questions illustrées selon la capacité de la feuille existante. |

## 8. Tests

1. Tests unitaires des exports fictifs des versions visées. Comparer type, points, réponses attendues et corrections rendues par le Studio, y compris bonnes et mauvaises sélections multiples. Tester BOM, CRLF, arabe, accents, commentaires, lignes échappées, catégories, fractions non équivalentes et limites de champs.
2. Intégration MySQL sur deux écoles avec mêmes identifiants. Couvrir droits, limites d’octets en flux, XML mal formé ou avec DTD et entités interdites, absence d’accès réseau et local, image autorisée ou refusée, import mixte, aucun objet après erreur de transaction, double confirmation et purge d’un dépôt expiré.
3. Parcours de « Mes quiz » à l’éditeur sur un fichier fictif de cinq questions, dont une non prise en charge. Vérifier le bilan de quatre créations, les lignes, la confirmation, la relecture et l’impossibilité de lancer le quiz avant celle-ci. Rejouer l’import JSON et l’import ClassQuiz existants.

## 9. Étapes de livraison

1. Relecture du coordinateur, visa du chef, jeux d’essai exportés depuis les versions retenues et choix du lecteur XML selon les règles de code moderne.
2. Lecteurs, correspondances, contrat interne QUI, transaction et tests serveur. Fixer le contrat utilisé par COU-14.
3. Dépôt et bilan dans le Studio, traductions, mesure et recette avec ClassQuiz éteint.

## 10. Risques et retour arrière

La variation des exports se traite avec une liste de versions et de variantes testées. Le risque de barème modifié se traite par refus localisé et relecture. En cas d’incident, couper le nouvel import et purger les dépôts expirés. Les questionnaires déjà confirmés restent des objets Studio ordinaires, supprimables par leur auteur. Vérifier les références avant toute suppression de médias.

## 11. Hors périmètre

Archives de cours, GIFT avec médias, autres formats d’export, récupération à distance, sessions, destinataires, notes, copies étudiantes et export vers Moodle. La reprise de cours relève de [COU-14](../espace-de-cours/cou-14-reprise-moodle.md).
