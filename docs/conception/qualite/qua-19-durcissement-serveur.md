# QUA-19 · Durcissement du serveur

| | |
|---|---|
| Module | [QUA](../../plan/modules/QUA-qualite-docs.md) · suite du [plan QUA-19 visé le 23 décembre](qua-19-audit-securite.md) |
| Branche | `fix/qua-19-durcissement-serveur`, base `1bdc83d6` |
| Rédigé par | Codex, le 23 décembre 2026 |
| **Validé** | Par Claude20022002 le 23 décembre 2026 à 13 h 57, après relecture du coordinateur : décisions 1 à 6 selon les propositions du § 3, avec les précisions V1 à V5 du § 6 |

## 1. Objet et critère de « terminé »

Suite de « QUA-19, lot B, constats B-1 à B-6 (relevé privé) ». Chaque lot se termine quand ses tests de régression échouent avant le correctif et passent après, que les parcours compatibles ci-dessous passent et que la CI est verte. Les constats classés moyens figurent au bilan avec leur échéance de 30 jours, selon le plan QUA-19. B-7 est réservé au bilan.

## 2. Recoupe et correctifs

### B-1 · Journaux HTTP

- **Confirmé dans le code.** Les règles de masquage et les champs structurés ont été recoupés côté Express et dans les deux configurations Nginx. Le Compose VPS prévoit une rotation au volume. Les réglages actifs et la durée de conservation effective relèvent du lot D.
- **Correctif.** Dans `backend/middleware/loggerMiddleware.js`, `backend/middleware/errorHandler.js` et `backend/app.js`, partager le masquage entre les journaux d'accès et d'erreur et limiter les champs d'erreur aux métadonnées utiles. Dans `frontend/nginx.conf` et `deploy/vps/nginx-hestim.conf`, appliquer aux chemins concernés les mêmes libellés de route. Le lot D vérifie les autres relais effectivement utilisés. Les liens, leurs droits et leurs échéances suivent les règles actuelles, sous réserve de la décision 1.
- **Régression.** Étendre `backend/tests/utils/loggerDepot.test.js` ou ajouter un test voisin. Pour chaque famille de liens, des fixtures fictives doivent donner un libellé stable dans les journaux d'accès et d'erreur. Comparer les libellés des deux relais sur les mêmes fixtures dans un Nginx local, avec contrôle de configuration. Sans MySQL.

### B-2 · Lecture des requêtes HTTP

- L'application applique un quota de 10 000 requêtes par minute et par adresse client avant les lecteurs de corps. Chaque installation peut ajuster `RATE_LIMIT_LECTURE_MAX`. Le quota utilise l'adresse résolue par Express et tient ses compteurs dans la mémoire du processus.
- Les lecteurs gardent leurs plafonds. La recette vérifie les corps structurés, les dépôts en flux, le webhook et les usages en classe derrière le relais. Le chef vérifie la valeur effective de `TRUST_PROXY_HOPS` avant la mise en service.

### B-3 · Envoi des courriels

- **Confirmé dans le code.** Les modes SMTP et les retours du secours ont été relus. Le profil SMTP effectivement utilisé reste à vérifier avant la mise en service.
- **Correctif.** Dans `backend/utils/configurationCourriel.js`, rendre TLS obligatoire pour le SMTP personnalisé, en TLS implicite ou avec `requireTLS` pour STARTTLS. Garder la vérification du certificat. Dans `backend/utils/sendEmail.js`, une configuration ou un transport indisponible en production suit le mécanisme d'échec et de supervision existant avec une catégorie d'erreur stable. Limiter les journaux de tous les modes à des métadonnées techniques. Conserver la simulation en développement et en test, le choix explicite de Gmail, les destinataires, les modèles et le traitement des comptes sans adresse. [Documentation SMTP de Nodemailer](https://nodemailer.com/smtp#tls-options).
- **Régression.** Étendre `backend/tests/utils/configurationCourriel.test.js` pour les deux profils TLS. Avec des doubles de l'identité, du transport et de la supervision, vérifier qu'une indisponibilité en production compte un seul échec, que les journaux se limitent aux champs convenus et qu'un envoi valide garde son résultat. Sans MySQL ni serveur SMTP.

### B-4 · Politique des redirections sortantes

- **Réduit.** Les clients concernés utilisent les destinations d'exploitation. Une partie des lectures StudyLib et les clients du poids des supports et des médias ClassQuiz appliquent déjà une garde. Le relevé établit une politique de redirection incomplète, avec des effets à confirmer dans le cadre du lot D.
- **Correctif.** Imposer `redirect: "error"` au point d'appel de `backend/services/cours/studylib.js`, `backend/services/quiz/clientClassQuiz.js`, `backend/services/ia/client.js`, `backend/services/studio/iaFournisseurs.js` et `backend/services/generation/timefold/solveurClient.js` (calcul et santé). Utiliser les URL de service directes. Conserver l'annulation, les délais, la transmission en flux, les réponses métier et les liens de téléchargement retournés comme données. [Options de redirection de Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Request/redirect).
- **Régression.** Par client, vérifier l'option de chaque point d'appel avec un double de `fetch` et vérifier qu'un refus du transport produit l'erreur métier habituelle. Couvrir notamment StudyLib avec et sans signal et un envoi réussi pour chaque service. Réutiliser `backend/tests/utils/iaFournisseurs.test.js` où cela s'applique. Sans MySQL ni réseau.

### B-5 · Imports de personnes

- **Confirmé dans le code.** Les routes d'import vérifient les droits et les contrôleurs valident des champs ligne par ligne. L'import de salles fournit une référence pour le plafond par opération. L'effet sur la capacité reste à mesurer.
- **Correctif.** Dans `backend/routes/enseignantRoutes.js` et `backend/routes/etudiantRoutes.js`, valider le nombre de lignes après les gardes de droits et avant le traitement. Dans `backend/controllers/enseignantController.js` et `backend/controllers/etudiantController.js`, réutiliser les validateurs des champs et vérifier la forme d'une ligne avant toute requête pour cette ligne. Garder le bilan des lignes traitées et refusées pour les lots admis, y compris les contrôles de rôles et les comptes étudiants sans adresse. Un lot entier au-dessus du plafond reçoit un 400 au format commun avec la limite et la possibilité de scinder le fichier.
- **Régression.** Appeler les deux routes avec gardes et modèles simulés. À la borne, le traitement reçoit le tableau. Au-delà, il n'est pas appelé et aucune écriture n'a lieu. Ajouter une fixture de ligne non conforme dans un lot admis et vérifier qu'elle est signalée sans bloquer les autres. Sans MySQL pour ces tests. Le coordinateur relance `backend/tests/integration/habilitations/imports.test.js` avec MySQL pour vérifier les rôles et les écritures, puis vérifie que le dialogue d'import affiche le motif du refus de lot.

### B-6 · Contrat du solveur

- Le client limite le JSON à 8 388 608 octets à l'envoi et à 2 097 152 octets à la lecture du flux de réponse. Il applique les cardinalités du solveur Java au problème et vérifie les champs nécessaires au lancement, au suivi et à l'arrêt. La durée confirmée par le solveur est comprise entre 5 et 600 secondes.
- Le suivi de génération conserve le code du refus dans `config.code_erreur` et la tâche libère son verrou. La recette couvre la génération et l'arrêt avec les moteurs Timefold et noyau.

## 3. Questions soumises au chef

| N° | Décision attendue | Proposition | Bloque |
|---|---|---|---|
| 1 · B-1 | Conservation des journaux HTTP et renouvellement des liens | Proposer sept jours pour les journaux HTTP, après inventaire des copies et confirmation des besoins de supervision. Renouveler uniquement les liens actifs dont la présence dans des journaux historiques est confirmée par le lot D. Faire valider le périmètre et la communication avant toute opération. | Mise en service de la politique et renouvellement |
| 2 · B-2 | Budget de lecture et taille des corps | Garder d'abord le plafond existant du lecteur général et les plafonds spécialisés. Calibrer le nouveau quota sur une classe derrière une seule adresse et des imports et dépôts fictifs, puis faire viser le seuil et les éventuels plafonds par usage. | Valeurs et mise en service |
| 3 · B-3 | TLS obligatoire et résultat si aucun transport ne fonctionne | Exiger TLS et faire remonter un échec en production. Vérifier sur une configuration de recette les modes réellement utilisés avant mise en service. | Lot 1b |
| 4 · B-4 | Faut-il accepter des redirections pour un fournisseur ? | Refuser par défaut et configurer l'URL finale. Si un fournisseur documente une redirection indispensable, soumettre un avenant avec l'origine exacte et la règle de contrôle. | Lot 2 |
| 5 · B-5 | Plafond par import | Proposer 1 000 lignes par requête pour chaque import, comme le repère des salles. Le confirmer sur les volumes attendus au pilote et sur le temps de traitement d'un lot fictif. Garder le découpage manuel des fichiers plus grands. | Lot 4 |
| 6 · B-6 | Budgets du contrat du solveur | Reprendre les cardinalités Java et les durées déjà inscrites au contrat. Mesurer séparément la taille sérialisée du plus grand problème de référence et celle de ses réponses avec chaque moteur. Proposer deux plafonds après mesure, compatibles avec la mémoire et le parallélisme configurés, puis les faire viser avant le code. | Lot 5 |

## 4. Ordre de livraison proposé

| Ordre | Lot | Taille | Terminé quand |
|---|---|---|---|
| 1a | B-1 · Journaux | M | Les journaux et les deux relais utilisent les libellés convenus. Les tests avec marqueurs fictifs passent. Le lot D fournit le relevé des réglages d'exploitation au chef. |
| 1b | B-3 · Courriels | S | Les profils TLS et les retours d'envoi sont vérifiés avec des doubles. Le profil utilisé est vérifié en recette avant la mise en service. |
| 2 | B-4 · Clients sortants | M | La politique est vérifiée sur chaque point d'appel concerné et les appels ordinaires gardent leur résultat. |
| 3 | B-2 · Requêtes HTTP | M | Le test d'ordre passe et une recette couvre les corps structurés, les dépôts en flux, le webhook et les usages en classe derrière le relais. |
| 4 | B-5 · Imports | M | Le plafond validé et les résultats par ligne sont vérifiés. La CI confirme les droits, écritures et imports ordinaires. |
| 5 | B-6 · Solveur | M | Le contrat visé est documenté. Les refus bornés et la libération du verrou passent en unitaire. La génération et l'arrêt passent en recette. |

## 5. Données, compatibilité et retour arrière

Aucune migration prévue. Les opérations éventuelles sur les journaux et les liens relèvent de la décision 1 et de l'exploitation par le chef. Les preuves de recette utilisent des données fictives.

Le pilote du supérieur sert de référence. Les imports doivent rester praticables lors de la mise en route (EP-1, M7) et les jeux de génération servir de référence au contrat (EP-10, M18). Les droits et les destinations déclarées restent les références (EP-12 à EP-14, M5 et M6). L'ordre de lecture doit être vérifié sur une connexion lente pour les dépôts et en classe sur une adresse partagée. Les contextes sans appareil et avec projection ou papier gardent leurs parcours. Aucun changement du poids des écrans n'est prévu. [Registre des études](../../etude-marche/14-reprendre-et-depasser.md).

Pour ajuster un plafond ou une URL après la recette, revoir le paramètre concerné dans le lot et repasser son test. Préparer le retour par lot selon EP-9. Pour les journaux et le courriel, le retour doit conserver les garanties de masquage et de transport. Le coordinateur tient le bilan et les avis conformément au plan QUA-19.

## 6. Précisions du visa (coordinateur, 23 décembre 2026)

- **V1. Publication.** La branche n'est poussée qu'avec le code relu d'un lot. Les messages de commit, le titre de la PR et la fiche décrivent le correctif, pas le défaut. Les constats restent désignés par leur numéro.
- **V2. Ordre.** Lots 1a, 1b, 2 et 4 d'abord. Pour les lots 3 (B-2) et 5 (B-6), le principe est visé, pas les seuils : Codex écrit d'abord la méthode de mesure (script et données fictives), le coordinateur la lance, puis les chiffres vont au chef avant le code.
- **V3. Relais.** Les changements de `deploy/vps/nginx-hestim.conf` restent dans le dépôt. Le chef les applique sur le serveur par un paquet de mise à jour, après la fusion.
- **V4. Preuves.** Chaque test de régression échoue avant le correctif et passe après. Le coordinateur fait les commits (un fichier à la fois) et lance les tests qui demandent MySQL.
- **V5. Taille des fichiers.** `app.js`, `sendEmail.js` et les contrôleurs des enseignants et des étudiants dépassent déjà le repère de 300 lignes. Ils ne grossissent pas : la logique nouvelle va dans des modules courts à part (quota de lecture, validation du nombre de lignes, budget du solveur), appelés depuis ces fichiers.
