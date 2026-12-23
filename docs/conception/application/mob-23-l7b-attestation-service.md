# MOB-23 · Lot 7b · Attestation de service

| | |
|---|---|
| Modules | [MOB](../../plan/modules/MOB-application.md), [DOC](../../plan/modules/DOC-documents-verifiables.md), [EDT](../../plan/modules/EDT-emploi-du-temps.md) et [SUI](../../plan/modules/SUI-suivi.md) |
| Branche de conception | `etude/mob-23-l7-documents-enseignant` |
| Plan parent | [MOB-23, § 4.4](mob-23-applications-enseignant.md). Séparation de [7a](mob-23-l7a-documents-enseignant.md) décidée par le chef le 23 décembre 2026 à 1 h 33. |
| **État** | **Après la présentation, non visé.** Règle de calcul, schéma et contrat à relire puis à soumettre au chef. |

## Objet

L’attestation de service certifie les heures enseignées qui peuvent être justifiées sur une période civile. L’enseignant demande le document. La direction relit le calcul du serveur et fait corriger les écarts dans le module qui tient la donnée. DOC fige le résultat et la preuve utile à la délivrance.

## Sources du calcul

| Source | Ce qu’elle établit |
|---|---|
| [`EnvoiEdt.js`](../../../backend/models/EnvoiEdt.js), [`versionPubliee.js` L33](../../../backend/services/calendrier/versionPubliee.js#L33) et [`reportDecision.js` L85](../../../backend/services/planning/reportDecision.js#L85) | Dernier envoi publié par classe et mois. La ligne publiée porte le créneau, l’enseignant et l’état. Un déplacement réécrit le même identifiant dans les mois déjà publiés. Les affectations et les reports aident à détecter une publication manquante ou périmée. |
| [`AppelSeance.js`](../../../backend/models/AppelSeance.js), [`appel.js` L219](../../../backend/services/presences/appel.js#L219) et [`horsLigne.js` L101](../../../backend/services/presences/horsLigne.js#L101) | La clôture de l’appel confirme le suivi, y compris après réception d’une clôture saisie hors connexion. L’appel est rattaché à l’identifiant de la séance et ne versionne pas son créneau. |
| [`suivi.js` L56](../../../backend/services/planning/suivi.js#L56) et [`visaSeances.js`](../../../backend/services/planning/visaSeances.js) | Le suivi peut passer à `realise` automatiquement. Le visa confirme ou écarte une séance. |
| [RHP-01](../personnel/rhp-01-releve-vacataires.md) | Le relevé de paie suit sa propre règle métier. |

## Questions reportées du lot 7

| N° | Question | Proposition de reprise |
|---|---|---|
| Q4 | Comment trancher si publication, appel et visa divergent ? | La publication fixe l’attribution, la date et la durée. Un appel clôturé ou un visa `confirmee` confirme la tenue. Un visa `ecartee` exclut une séance dont la publication est cohérente. Une divergence de publication, un chevauchement ou une séance sans décision bloque la délivrance jusqu’à correction dans EDT/SUI. |
| Q5 | Comment traiter les co-enseignants, remplaçants et périodes à zéro heure ? | Compter pour le titulaire identifié dans la ligne publiée, y compris le remplaçant publié. Soumettre à la direction le co-enseignement que la publication ne permet pas d’attribuer. Proposer de ne pas délivrer si le total est nul. |

Confirmer à la reprise si les règles de période, les droits, le rendu et la conservation visés pour 7a conviennent à 7b. Le calcul et sa preuve interne demandent une revue spécifique.

## Règle de calcul proposée

<!-- reprise-calcul -->

## Contrat et données à reprendre après la présentation

- Ajouter le code enseignant `attestation_service` au catalogue avec les dates typées de la demande. Soumettre ses règles de période et de doublon au visa de 7b.
- Proposer `GET /api/demandes-documents/:id/apercu-service` pour la direction autorisée, avec `{periode_debut,periode_fin,total_minutes,seances:[{id_affectation,date,debut,fin,etat,code_motif}],delivrable,revision}`. La délivrance `POST /api/demandes-documents/:id/delivrer` reçoit `{mode:"genere",revision,langue}`. La projection est relue à la délivrance dans un instantané cohérent. Les conflits proposés sont `SERVICE_MODIFIE` si l’aperçu a changé et `SERVICE_A_VERIFIER` si un écart subsiste.
- Prévoir le modèle dédié et les champs de preuve dans `contenu_fige`. Figer la période, le fuseau, le total, la version de la règle et les références minimales des seules séances retenues. Le document remis contient les mentions d’identité et le total, avec le code de vérification. La preuve détaillée reste réservée aux agents habilités qui la traitent. DOC ne copie pas les lignes de présence.
- Examiner les projections dans les services propriétaires EDT et SUI et la séparation des vues de registre, d’archive et de vérification DOC. La preuve de calcul et l’ajout de ce type restent à chiffrer et à faire viser. Aucune migration 7b n’est réservée.
- Reprendre les gardes de propriété et d’école de 7a, puis faire viser l’extension T-15 pour les références des séances retenues, leurs destinataires et leur conservation.

## Recette à prévoir

- Période inclusive dans le fuseau de l’école, horaires saisonniers déjà publiés, groupes réunis et doublons, report dans ou hors période, mois absent, annulation publiée, publication en retard, attribution et remplacement, co-enseignement ambigu, chevauchement et séances contiguës.
- Appel ouvert, fermé, réouvert, reçu après coup ou encore sur le téléphone, statut réalisé automatique, visas positif et d’écartement, appel antérieur à un déplacement, zéro heure.
- Exemple de référence à 150 minutes, refus si une source reste ambiguë, aperçu modifié avant délivrance et double délivrance concurrente. Vérifier le périmètre des données visibles, la révocation et la conservation, sur deux écoles.
- EP-18 et EP-19 à confirmer pour 7b. La direction peut imprimer pour le guichet. La délivrance attend le réseau et l’arrivée des données d’appel au serveur. Mesurer le poids de l’aperçu et recetter coupure, impression et contrôle manuel du code.

Un total erroné déjà délivré se corrige par révocation et nouvelle demande. Quand une modification de publication a fait disparaître une information nécessaire, EDT et SUI doivent rétablir une source fiable avant délivrance. L’historique général des publications et les écritures d’heures dans DOC restent hors périmètre.
