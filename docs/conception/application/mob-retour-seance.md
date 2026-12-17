# MOB · Donner un retour sur une séance

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), bloc D, lot 3 de la mission Whissy repris par Codex |
| Branche | `doc/mob-retour-seance`, base `feat/mob-ab-c` (`44f0f793`) |
| Rédigé par | Codex, le 16 décembre 2026 |
| **Validé** | Claude20022002, le 17 décembre 2026 à 8 h 03 : les huit propositions du § 12 retenues telles quelles |

## 1. Objet et critère de « terminé »

Depuis la fiche d’une séance passée, l’étudiant peut transmettre volontairement une note entière de 1 à 5 et choisir un mot facultatif. Il peut le faire sur l’application ou sur le site. Un seul retour par étudiant et par séance. Après la clôture, l’enseignant affecté voit une synthèse de la séance à partir de cinq réponses. Les destinataires, les délais et le choix du mot sont soumis au chef au § 12.

La recette couvre l’envoi simultané depuis deux appareils, la reprise après une réponse réseau perdue, les droits sur chaque séance et la purge par école. La garantie proposée porte sur l’absence de lien individuel dans les données métier et les accès ordinaires. Les traces techniques privilégiées limitent cette garantie (§ 7).

## 2. Ce qui existe

| Source | Constat |
|---|---|
| [Écrans manquants](mob-ab-c-ecrans-manquants.md) | P2, depuis une séance passée, note de 1 à 5, mot court, état déjà envoyé. Le plan du 9 décembre réservait la réalisation à l’ouverture de la route. |
| [`0013-suivi-retours.js`](../../../backend/migrations/0013-suivi-retours.js#L17) et [`RetourSeance.js`](../../../backend/models/RetourSeance.js#L5) | `RetoursSeance` a une clé auto-incrémentée `id_retour`, une FK `id_affectation`, une note `TINYINT` avec bornes dans le modèle, un `mot` nullable de 40 caractères et un `jour` sans heure. Aucun champ compte, aucun horodatage automatique. |
| [`RetourSeanceParticipation.js`](../../../backend/models/RetourSeanceParticipation.js#L4) et [migration 0013](../../../backend/migrations/0013-suivi-retours.js#L33) | `RetoursSeanceParticipations` a pour clé primaire le couple `(id_affectation, id_user)`, avec deux FK et suppression en cascade à la suppression de la séance ou du compte. Aucun identifiant de retour, aucun jour ou horodatage. Les deux tables partagent la séance. La recherche d’usages sur la base du lot trouve les déclarations, les exports et l’association à `Affectation`. |
| [`monEmploiDuTemps.js`](../../../backend/services/planning/monEmploiDuTemps.js#L105) et [`versionPubliee.js`](../../../backend/services/calendrier/versionPubliee.js#L97) | L’emploi du temps étudiant tient compte des appartenances, années, groupes parents, mutualisations et de la version publiée. Isoler le contrôle d’une séance et réutiliser ces règles. |
| [`suivi.js`](../../../backend/services/planning/suivi.js#L49), [`appel.js`](../../../backend/services/presences/appel.js#L220) et [`fuseau.js`](../../../backend/config/fuseau.js#L30) | Le marquage automatique est périodique. Les chemins d’appel peuvent passer à `realise` sans renseigner `realisee_le`. L’heure de fin du créneau effectif dans le fuseau de l’école fixe l’ouverture proposée. |

## 3. Parcours et contrat proposés

- **Étudiant.** Séance publiée pour sa classe à la date du cours, terminée et sans annulation ni report en attente. Fenêtre `[fin, fin + 48 h[` selon l’horloge du serveur et le fuseau de l’école, avec les horaires effectifs publiés, y compris les horaires saisonniers. L’état de présence et la possession d’un téléphone sont facultatifs. Une correction du créneau après la fin initialement publiée ne rouvre jamais une collecte pour le même identifiant. Une nouvelle occurrence se publie avec son propre identifiant. Vérifier ce point dans les chemins de report, de republication et de modification directe avant ouverture du pilote.
- **Saisie.** Le bloc « Votre retour sur cette séance » donne l’échéance, la mention d’information, cinq choix de note sans valeur présélectionnée et un mot facultatif parmi des libellés traduits comme « Clair », « Rapide » ou « Difficile ». Le serveur accepte uniquement des codes de la liste, ou l’absence de mot, et limite le champ à 40 caractères au plus. Le vocabulaire fermé évite d’exposer des noms, des informations de santé ou des insultes. Il n’y a pas de texte à modérer en V1. Si le chef retient le texte libre, il faut lui soumettre un circuit de modération humaine avant tout affichage, limité à 40 caractères, avec consigne de rédaction, accès et purge dédiés. Cette variante reste fermée tant qu’un plan visé ne couvre pas le risque de ré-identification par le contenu et la faisabilité sans migration.
- **Enseignant.** Seul l’enseignant affecté dans la version publiée de la séance lit sa synthèse, une fois la fenêtre close et dès cinq réponses valides. Un seul résultat pour toute la séance, sans sous-groupe ni ventilation par jour. Afficher une moyenne arrondie à un chiffre après la virgule et les catégories choisies chacune par au moins cinq étudiants, sans effectifs exacts. Les réponses individuelles, l’ordre et la liste de participation restent inaccessibles par les interfaces et les routes métier. La direction, la scolarité, les parents, les autres enseignants et les étudiants n’ont pas accès à la synthèse. Toute délégation aux co-enseignants demande une décision du chef.

| Route proposée | Résultat et contrôle |
|---|---|
| `GET /api/retours-seance/:id/moi` | Étudiant concerné. Renvoie l’état d’ouverture, la date de fermeture et, pendant la fenêtre, le statut de son propre envoi. Aucun contenu saisi. |
| `POST /api/retours-seance/:id/moi` | Même droit et fenêtre. Corps JSON limité à `note` entière et `mot` facultatif. `204` sans identifiant pour un premier envoi ou un envoi déjà accepté pendant la fenêtre. `400` si l’entrée est invalide, `409` si la fenêtre est fermée. |
| `GET /api/retours-seance/:id/synthese` | Enseignant affecté. Avant la clôture, état d’attente sans compteurs. Après, synthèse ou état « Résultat indisponible » si le seuil est insuffisant ou la durée de consultation écoulée. |

Les trois routes exigent une session, contrôlent l’activation et répondent `404` hors portée. Réponses privées avec `Cache-Control: no-store`. Sur mobile et site, après un échec réseau, relire l’état de l’envoi avant de proposer « Réessayer ». Garder le brouillon en mémoire de l’écran, à effacer à la fermeture ou au changement de compte ou d’école.

## 4. Écriture et lecture

Dans `enTransaction` sur la base de l’école, relire les droits, la séance et la fenêtre, puis insérer d’abord `(id_affectation, req.user.id_user)` dans les participations. Insérer ensuite `(id_affectation, note, mot, jour)` dans les retours. `jour` reçoit la date civile de la séance, commune à toutes ses réponses, pour écarter une information sur la date réelle de dépôt. Valider les deux écritures ensemble. Une erreur à la seconde insertion annule aussi la participation, ce qui rend la reprise possible. Traiter le seul conflit sur la clé de participation comme un envoi déjà accepté, après annulation de la seconde transaction. La réponse HTTP ne renvoie ni identifiant de réponse ni contenu.

La synthèse compte les réponses dans `RetoursSeance` et se calcule sur ces seules lignes. Le service ne joint jamais les réponses aux participations. Pour éviter une synthèse partielle à la clôture, la décision d’écrire et la première lecture publiable se synchronisent sur la même séance. Une purge attend aussi la fin de toute transaction d’envoi. Les refus, la rotation des journaux et l’extinction restent indépendants de la saisie.

```mermaid
sequenceDiagram
    actor E as Étudiant
    participant API as API de l’école
    participant P as Participations
    participant R as Retours
    actor T as Enseignant affecté
    E->>API: Note et mot facultatif pour la séance
    API->>API: Vérifier droits et fenêtre côté serveur
    API->>P: Insérer séance et compte dans la transaction
    alt Première participation
        API->>R: Insérer séance, note, mot et jour dans la même transaction
        API-->>E: 204 après validation des deux écritures
    else Participation existante
        API-->>E: 204 sans seconde réponse
    end
    T->>API: Consulter après la clôture
    API->>R: Calculer la synthèse et appliquer le seuil
    API-->>T: Synthèse ou résultat indisponible
```

## 5. Fichiers prévus pour la mise en œuvre après visa

| Fichiers | Objet | Taille visée |
|---|---|---|
| `backend/routes/retourSeanceRoutes.js` et `backend/app.js` | Routes, contrôles, montage et interrupteur serveur éteint par défaut | Un routeur court et le montage |
| `backend/services/retoursSeance/{droits,envoi,synthese,conservation}.js` | Éligibilité, transaction, synthèse et purge. Modèles via `backend/models/index.js`, transactions via `backend/models/acces.js`. Droits nommés de saisie et de lecture dans `backend/services/habilitations/matrice.js`, en reprenant les gardes déjà branchées sur la branche cible. | Moins de 200 lignes par service |
| `backend/services/planning/monEmploiDuTemps.js`, `backend/services/calendrier/versionPubliee.js`, chemins de report dans `backend/services/planning/{reports,reportDecision,reportPlusTard,seances}.js` | Partager le contrôle d’appartenance et la lecture du créneau effectif. Vérifier où poser la garde qui empêche une réouverture après la fin initialement publiée. | Extraction ciblée, sans allonger un gros fichier |
| `backend/server.js`, `backend/services/taches/periodiques.js`, `backend/middleware/loggerMiddleware.js` | Passage de purge sous verrou par école, masquage propre à la route et erreurs sans contenu ou identifiant de réponse | Ajouts ciblés |
| `frontend/src/components/emploi-du-temps/{FicheSeance,RetourSeance}.jsx`, `frontend/src/services/retoursSeance.js`, dictionnaires sous `frontend/src/i18n/` | Saisie étudiante et synthèse enseignant depuis la fiche du planning web, API authentifiée et libellés | Un bloc dédié |
| `mobile/src/seance/{BlocRetourSeance,BlocSyntheseRetour}.jsx`, `mobile/src/seance/retoursApi.js`, `mobile/src/i18n.js` | Blocs natifs, états réseau et traductions. La session version C branche le bloc étudiant à `mobile/src/app/seance/[id].jsx` et le bloc enseignant à son point d’entrée après accord avec Alexis. | Blocs hors de `mobile/src/app/`, tests ciblés |
| `shared/fonctions.js`, `backend/tests/integration/retoursSeance.test.js`, tests web et mobiles au voisinage des blocs, `docs/conformite/registre-traitements.md`, [fiche du module](../../plan/modules/MOB-application.md) | Interrupteur des interfaces, recette et mise à jour du registre et du module à la réalisation | Deux scénarios d’isolation, rôle et école, dans la suite d’intégration |

Le lot présent écrit la conception et sa fiche de session. Le coordinateur fixe le périmètre d’écriture de la réalisation, dont le câblage de navigation réservé aux sessions version C et Alexis.

## 6. Données, purge et proposition pour T-06

**Aucune migration.** Les tables existantes suffisent pour la déduplication et l’agrégation. Le service de suivi possède ces données. MOB utilise le contrat serveur. Avant le pilote, vérifier dans chaque base les contraintes de 0013, le moteur transactionnel et l’absence de lignes héritées incohérentes. Si un écart apparaît, laisser la fonction fermée pour la base concernée et soumettre le traitement au chef. L’effacement d’une séance entraîne la suppression des deux types de lignes. La suppression d’un compte efface sa participation par cascade. Pour une demande d’effacement traitée par l’école, éviter de rendre un compte encore actif éligible une seconde fois pendant la fenêtre. Les droits sur une réponse individuelle ne peuvent pas être servis par une recherche applicative au compte. L’école traite les demandes et peut retirer les retours de la séance en bloc sur instruction, si nécessaire.

Proposition de conservation en base active. Trace nominative jusqu’à la clôture, puis suppression au prochain passage quotidien. Retours jusqu’à 90 jours après la clôture, puis disparition de la synthèse et purge au prochain passage quotidien. Chaque école exécute une purge relançable sous son propre verrou. En cas de restauration, rejouer la purge avant de rouvrir les accès. T-20 prévoit 14 jours de rotation pour les copies chiffrées. Confirmer sur l’installation pilote la durée locale des journaux binaires et celle des copies avant d’établir la notice.

**Ajout proposé à [T-06](../../conformite/registre-traitements.md#t-06--appel-présences-visa-retours-de-séance).** Finalité propre au retour de séance, améliorer le déroulement des cours à partir d’un retour volontaire, sans effet sur l’assiduité, les résultats ou la paie. Personnes, étudiants du supérieur majeurs pour la V1 et enseignant affecté. Données, séance, note de 1 à 5, mot facultatif issu d’une liste fermée et jour de la séance, avec trace nominative d’unicité séparée. Destinataire métier, enseignant affecté pour la synthèse après clôture à partir de cinq réponses, étudiant pour son propre état d’envoi. Accès technique limité à l’exploitation autorisée. Aucun envoi déclenché par le traitement, copies d’exploitation couvertes par T-20. Garde, participation jusqu’à la clôture et réponses 90 jours après, avec purge quotidienne. Candidat de base à examiner par l’école et son juriste, art. 4 e de la loi 09-08 et art. 6 § 1 f du RGPD si applicable pour une école privée, art. 4 d et art. 6 § 1 e pour une école publique lorsqu’une mission le justifie. L’école confirme le fondement applicable, les formalités, la notice avant collecte, les droits, les durées et le besoin d’une analyse d’impact. Mettre à jour aussi la ligne de synthèse de T-06 en conservant les règles propres à l’appel et aux présences. [Loi 09-08, art. 3 à 5](https://www.cndp.ma/wp-content/uploads/2023/11/Loi-09-08-Fr.pdf) · [RGPD, art. 5, 6, 13 et 35](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)

## 7. Sécurité, isolation et exigences produit

- **Garantie et limite.** Aucun identifiant commun de contribution, aucune date d’envoi dans les tables et aucun accès métier individuel. L’identifiant auto-incrémenté indique toutefois un ordre d’insertion. Le contexte d’une petite classe et les observations extérieures peuvent permettre des déductions, même au seuil proposé. La personne qui a accès au journal binaire MySQL peut rapprocher les deux écritures dans la même transaction. La suppression de `id_user` dans la table de réponses ne suffit donc pas à garantir un anonymat absolu. Formulation proposée à l’étudiant « Votre enseignant voit seulement une synthèse de la séance si au moins cinq personnes répondent. Le service garde temporairement la trace de votre participation pour éviter un second envoi. » Si l’exigence couvre aussi les accès techniques privilégiés, garder la collecte fermée et soumettre une nouvelle conception au chef. [Manuel MySQL, transactions et journal binaire](https://dev.mysql.com/doc/refman/8.4/en/commit.html) · [RGPD, considérant 26](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)
- **Traces et rôles.** L’acteur vient de la session, jamais du corps de la requête. Appliquer la protection CSRF du site et les gardes d’authentification et de rôle de Planner. Aucun corps, note, mot ou identifiant de réponse dans les traces. Masquer l’identifiant de séance pour ces routes dans les journaux HTTP et vérifier aussi les erreurs Sequelize, traces SQL, journaux mobiles et ceux du proxy. Conserver pour la sécurité les seules traces prévues par la politique, sans contenu de réponse ni donnée permettant de le retrouver dans les journaux applicatifs. Réserver clés de sauvegarde et journaux binaires aux personnes d’exploitation autorisées, en contrôlant ces accès. Aucun push, courriel, trace d’analyse d’usage ni IA.
- **Isolation.** [Audit](../plateforme/18-audit-isolation.md), I-1 pour les modèles et la transaction d’école, I-7 pour les purges, I-11 pour les sauvegardes et I-12 pour l’origine du mobile. EP-12 exige le test inter-écoles et couvre l’export de l’école quand ce chemin sera disponible. Toute mise en œuvre de cet export doit préserver la séparation des données, avec visa sur ses destinataires et son contenu. EP-15 exige le test des routes authentifiées. Limiter l’activation du pilote au contexte d’école autorisé côté serveur, sans nouvelle colonne, et à une population dont l’éligibilité majeure est confirmée par l’école ou vérifiable par un mécanisme validé. Sinon, laisser l’école fermée. Un pilote du supérieur peut comprendre des mineurs.
- **Interface.** Un seul bouton principal « Envoyer mon retour », cinq valeurs libellées et accessibles au lecteur d’écran, erreurs et confirmation annoncées, focus visible et retrouvé sur le site, mise en page à 320 px et à 200 % et vérification du sens droite-gauche. Réutiliser les composants et la charte. Aucune animation requise. Remplir la [grille d’interface § 9](../../plan/regles-interface.md#9-grille-de-relecture-dun-écran) dans la PR de réalisation.

## 7 bis. Ce que disent les études

Public initial du supérieur. Ni devise ni pays ni heure locale du terminal requis. La date vient du planning et le fuseau de la configuration de l’école. [Synthèse des études, § 4 et 5](../../etude-marche/14-reprendre-et-depasser.md)

| Ligne | Application |
|---|---|
| N1 et EP-19 | Mesurer le coût à l’ouverture de la fiche, requêtes et octets transférés. Une réponse JSON courte à l’ouverture du bloc, selon le rôle. |
| R9 et N2 | Réservés à l’appel tenu par l’enseignant. Le retour est facultatif et se transmet via le compte de l’étudiant au retour du réseau. |
| R10 et N3 | Sans objet, le retour ne déclenche aucun téléchargement de document. |
| M8 | Parcours de recette avant mise en service, interrupteur d’arrêt sans migration. |

## 7 ter. EP-18 dans les trois contextes

| Contexte | Parcours et preuve attendue |
|---|---|
| A. Sans appareil personnel | Donner accès au site depuis un poste partagé, avec session individuelle et fermeture de session après usage. Vérifier qu’un second compte ne voit ni brouillon ni état du précédent. |
| B. Connexion lente ou coupée | Mesurer le chemin sous Slow 3G. La fiche mobile déjà en cache reste lisible en cas de coupure. Si elle arrive pendant la saisie, garder le brouillon en mémoire et réessayer en ligne avant l’échéance, après relecture de l’état côté serveur. Vérifier coupure avant puis après validation. |
| C. Projecteur ou salle sans équipement | L’enseignant peut annoncer l’accès au formulaire et l’échéance. La collecte reste individuelle sur un poste connecté, éventuellement plus tard dans la fenêtre. Si aucun accès n’est possible avant sa fin, le retour reste facultatif et la séance est suivie par les canaux ordinaires. Aucun retour nominatif saisi par l’enseignant, aucune fiche papier à ressaisir dans cette fonction. Vérifier le parcours web sur poste en libre-service. |

## 8. Tests à écrire après visa

| Niveau | Preuves demandées |
|---|---|
| Unité | Note entière entre 1 et 5, bornes et valeurs inattendues, mot absent ou valeur autorisée, refus des mots libres et des champs d’identité injectés. Calcul de l’heure de fin, passage minuit, changement de fuseau ou horaire saisonnier, tests juste avant et après les deux bornes. |
| Intégration MySQL | Deux `POST` concurrents du même compte et de la même séance créent une seule participation et une seule réponse. Un échec injecté entre les deux insertions laisse zéro ligne dans chaque table puis la reprise fonctionne. Une réponse réseau perdue ne déclenche aucune réécriture. Vérifier la réception distincte de deux étudiants de la même séance. |
| Intégration MySQL, preuve du découplage métier | Deux comptes envoient des notes et des mots différents. Vérifier le schéma appliqué et les données sauvegardées. Chaque participation contient uniquement la séance et le compte. Chaque réponse contient uniquement son ID propre, la séance, la note, le mot et le jour commun. Vérifier l’absence d’identifiant commun de contribution et d’heure de réponse. Prouver que, par compte, l’API restitue seulement l’état d’envoi et qu’aucune API métier ne restitue de ligne brute. Tester les journaux applicatifs avec des valeurs fictives et vérifier que la revue technique identifie le journal binaire comme limite distincte de cette preuve. |
| Intégration droits et synthèse | Session absente, étudiant hors de la séance, enseignant non affecté, direction, et deux écoles avec mêmes identifiants. Séance dépubliée, reportée, annulée ou corrigée après fermeture. Aucune synthèse à quatre retours ou avant clôture, une à cinq après clôture. Une catégorie choisie quatre fois reste masquée. Tester la dernière écriture concurrente avec la première lecture publiable. |
| Intégration conservation | Fenêtre en cours intacte, purge des participations après clôture sans supprimer les réponses, réponses retirées à leur échéance, retrait de la synthèse avant la tâche, deuxième purge sans effet, isolation par école et contrôle après restauration. |
| Parcours site et application | Offre de saisie, envoi, reprise réseau, absence de reprise du brouillon par un second compte, refus explicite à l’échéance, lecture de la synthèse enseignant. Tester focus clavier, lecteurs d’écran, agrandissement et traductions. Mesurer requêtes et poids. Données fictives uniquement. |

## 9. Étapes de livraison

1. Soumettre ce plan au chef et consigner ses décisions. L’école et le juriste confirment la proposition T-06 avant activation.
2. Après visa, le coordinateur attribue les fichiers, en particulier les points d’entrée mobiles. Livrer d’abord validation, API, contrôles de confidentialité et purge, avec la fonction fermée et le registre à jour.
3. Brancher les écrans web et mobiles, boucler la recette et faire relire les droits et les traces. Le chef décide de l’activation pour le pilote.

## 10. Risques et retour arrière

Une correction de planning qui rouvre la même séance, la lecture d’un journal binaire et la taille d’un groupe sont les principaux risques. L’interrupteur coupe les trois routes et les entrées UI. Les tâches de purge continuent à courir pour les données déjà collectées. En cas de problème de portée ou de confidentialité, laisser l’accès fermé pendant la vérification par le chef et l’école. Les copies continuent leur rotation selon T-20.

## 11. Hors périmètre

Notes scolaires et décisions RH, tableau de bord et exports de synthèses, saisie par un tiers, brouillon persistant, notification, activation pour des mineurs, texte libre en V1 et changement de schéma.

## 12. Questions au chef

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Quel niveau de confidentialité doit tenir, y compris pour l’exploitant ? | Valider la séparation dans les données et les accès métier, avec la limite explicite du journal binaire. Si le lien doit aussi être impossible pour l’exploitant, garder la collecte fermée et revoir la conception. | Retenue telle quelle (17 déc.) |
| 2 | À partir de quand et sous quelle forme publier le résultat ? | Après clôture, à partir de cinq réponses, moyenne arrondie pour la séance entière et catégories choisies au moins cinq fois. | Retenue telle quelle (17 déc.) |
| 3 | Qui d’autre peut consulter le résultat ? | L’enseignant affecté seul en V1. Aucun accès pour un autre rôle, y compris la direction et la scolarité. | Retenue telle quelle (17 déc.) |
| 4 | Quand ouvrir et fermer la saisie, qui peut répondre ? | De la fin effective du créneau publié à 48 h après, pour tout étudiant majeur éligible de la classe, indépendamment de l’appel. Une correction ne rouvre pas le même identifiant. | Retenue telle quelle (17 déc.) |
| 5 | Combien de temps garder chaque donnée ? | Participation jusqu’à clôture, réponses 90 jours après clôture, purge quotidienne et T-20 pour les copies. Vérifier les durées locales des journaux d’exploitation. | Retenue telle quelle (17 déc.) |
| 6 | Faut-il accepter un mot libre ? | Mot facultatif choisi dans une liste pédagogique, codes d’au plus 40 caractères. Soumettre un avenant avec modération humaine si le chef souhaite plus tard du texte libre. | Retenue telle quelle (17 déc.) |
| 7 | Quels sites et quelles conditions d’ouverture ? | Une école pilote du supérieur, population majeure vérifiée, saisie depuis le web et le mobile, synthèse enseignante dans les deux, sans envoi différé automatique. | Retenue telle quelle (17 déc.) |
| 8 | Quelle rédaction de T-06 et quelle validation avant collecte ? | Approuver la rédaction du § 6 comme proposition. Faire confirmer à l’école et à son juriste la base applicable, les formalités, la notice et l’analyse d’impact éventuelle avant activation. | Retenue telle quelle (17 déc.) |
