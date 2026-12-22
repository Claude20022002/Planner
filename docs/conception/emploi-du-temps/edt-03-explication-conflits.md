# EDT-03 · Explication des conflits et des refus · Conception

| | |
|---|---|
| Module | [Planification (EDT)](../../plan/modules/EDT-emploi-du-temps.md), chantier ouvert le 5 décembre 2026 |
| Branche | `feat/edt-03-explication-conflits` |
| Rédigé par | Codex, le 5 décembre 2026 |
| **Validé** | **par le chef, le 5 déc. 2026 à 18 h 15** (outil de questions), avec les sept propositions du § 3 ; code après la fusion de #375 |

## Corrigé le 21 déc. d'après R-A1

Réponses du coordinateur (1 à 4) et du chef (5 et 6), le 21 décembre 2026 à 20 h 06. **Correction relue et validée par le coordinateur le 21 déc. à 20 h 23** (points 1 à 4 de son ressort ; points 5 et 6 réponses du chef). L'étape 2 peut commencer.

1. **Quelles leçons diagnostiquer ?** Le diagnostic couvre les leçons non épinglées du problème dans un état final confirmé. Il distingue un créneau absent d'une salle requise. Le filtre et le comportement du déploiement restent ceux d'aujourd'hui.
2. **Comment établir les preuves et les conflits hérités ?** Utiliser une référence épinglée commune aux deux moteurs. Chaque preuve reprend les faits attestés par la règle, dont les leçons, les ressources, l'occurrence et, pour une contrainte déclarée, l'identifiant de `JustificationDeclaree`. Une preuve agrégée qui ne nomme pas toutes ses leçons est marquée partielle et se limite aux faits attestés. Les agrégats actuels sont conservés pour les lecteurs existants.
3. **Comment dater une occupation répétée ?** Donner le jour et l'intervalle de la semaine type. Une date exacte apparaît seulement si la source l'atteste.
4. **Où garder les détails et comment présenter la préparation ?** Conserver les faits détaillés à la source et garder les anciens résumés. Afficher un état de sélection vide et garder `deja_planifie` comme état distinct.
5. **Qui peut lire les explications paginées ?** Appliquer le même droit et la même portée école que pour la lecture des sessions de génération (R188 et R189 de l'annexe ADM-01). Le détail d'un conflit relève de `conflits.consulter`. Tester les accès avec deux écoles qui ont les mêmes identifiants de session et de conflit.
6. **Quand activer le diagnostic ?** Mesurer d'abord en recette son surcoût et la taille du résultat sur les deux moteurs. Le chef fixe le budget à partir de ces mesures, avant toute activation. Rendre le motif indéterminé si la mesure ou la preuve est incomplète.

**Aucune migration prévue.** Le rapport utilise le JSON de la session de génération. La fiche d'un conflit enregistré utilise son type et ses séances liées.

## 1. Objet et critère de « terminé »

L'administration peut lire, pour chaque refus du solveur et chaque conflit, la règle, le groupe, l'enseignant ou la salle concernés, et une solution proposée (EP-4). Un parcours suit une génération partielle, puis un conflit dans l'écran Conflits, et vérifie ces trois éléments. Les questions 1 à 7 portent sur la portée et sur les cas où les données ne suffisent pas à désigner un responsable.

## 2. Ce qui existe

- Avant le calcul, MOT-03 vérifie les dépendances de configuration (`backend/services/moteur/valeurs/validation.js`, lignes 93 et 150). MOT-13 refuse aussi les plages qui laissent trop peu de place (`backend/services/moteur/contraintes/avantGeneration.js`, lignes 18 et 89). La session garde `refus_valeurs` ou `refus_place`. `LancementGeneration.jsx`, ligne 90, affiche seulement le premier message en cas d'échec.
- `backend/services/generation/timefold/rapport.js`, lignes 17 et 69 sur `main`, agrège les motifs datés par enseignement et propose des liens. `deploiement.js`, ligne 135, conserve la date, les codes distincts et le premier message. Des refus datés peuvent disparaître du résumé quand la génération rattrape le volume plus tard. Les leçons non placées et les heures restantes sont deux mesures différentes.
- Dans E5 (#375, `97eb9c2f`), `generation.js` garde `config.moteur` pour le suivi et écrit `config.calcul` pour le moteur demandé, le moteur utilisé et le motif du relais. `rapport.js`, lignes 35 à 98, sépare la semaine type partielle des conflits hérités. La semaine partielle compte les séances par enseignement. Les conflits hérités donnent les totaux par règle et une liste globale de séances épinglées. `RapportGeneration.jsx` présente ces blocs. `ControleNoyau.java` renvoie les identifiants non placés, sans cause par identifiant. `AnalyseDesRegles.java` agrège les correspondances et perd leur association individuelle avec la règle.
- [Conflits](../../../frontend/src/pages/gestion/Conflits.jsx) interroge les routes admin de `backend/routes/conflitRoutes.js`, lignes 11 à 86. Sa liste est paginée. Son graphique charge tous les conflits et soustrait le nombre de conflits du nombre de séances, deux unités différentes. Le détail montre le type, la description et le statut. `Conflits` stocke trois types (`salle`, `enseignant`, `groupe`) et une description. `seances.js`, ligne 118, enregistre un chevauchement forcé par paire et par type. Les groupes mutualisés ou emboîtés et le co-enseignement comptent. Le graphe des séances liées permet de retrouver les cibles qui existent encore.

## 3. Questions et réponses

Les questions du plan du 5 décembre figurent ci-dessous. La colonne des réponses indique les points précisés après R-A1.

| N° | Question au chef | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Quels refus couvrir au premier lot, notamment les reports visés par P-90 ? | Inclure les refus de préparation, de semaine type et de déploiement, les conflits hérités et enregistrés, ainsi que les refus de séance et de report dans `ViolationsDialog`. Traiter les règles propres aux examens et aux réservations dans leurs fonctions. | En attente | Périmètre |
| 2 | Que dire quand aucune règle n'est démontrable pour une séance non placée ? | Afficher le motif fixe « Cause du placement non établie », la séance avec ses groupes et un lien de vérification. Si un créneau paraît possible sans faute dure nouvelle, l'indiquer comme piste à vérifier. Demander l'accord sur ce cas du critère EP-4. | R-A1 précise les leçons à diagnostiquer et impose le motif indéterminé si la mesure ou la preuve est incomplète. | Contrat du résultat partiel |
| 3 | Faut-il appliquer la solution depuis la fiche ? | Ouvrir l'écran de correction existant. L'administration vérifie la modification, puis l'enregistre avec les contrôles habituels. | En attente | Actions de l'écran |
| 4 | Comment traiter les anciens conflits incomplets et les anciens rapports ? | Montrer le type et les cibles encore attestées, puis proposer de vérifier les séances ou de relancer une génération. Indiquer quand la cible a disparu. Conserver la description historique dans le détail. | R-A1 confirme la conservation des agrégats et des anciens résumés et la limite aux faits attestés. | Compatibilité |
| 5 | Que doit-on pouvoir faire sans réseau et sans équipement dans la salle ? | Garder la page déjà chargée en mémoire tant qu'elle est ouverte. Utiliser la liste imprimée depuis le navigateur avant la coupure, puis saisir la correction après reconnexion. | En attente | Recette EP-18 |
| 6 | Le détail des refus doit-il être visible par un autre rôle ? | Donner à l'auteur d'un report le motif déjà accessible dans son parcours, avec les seules cibles qu'il est autorisé à voir. | R-A1 tranche la lecture des explications paginées (R188/R189) et le détail des conflits (`conflits.consulter`). Voir § 7 pour les droits et la portée. | Droits et revue du chef |
| 7 | Quels chiffres retenir pour la recette web et le budget de recherche des motifs ? | Afficher 10 lignes par page de rapport comme dans les listes de gestion. Vérifier à 360 et 1 280 px. Mesurer le calcul et les octets transférés avant et après, puis soumettre le budget de vérification des placements avant d'activer cette recherche. | R-A1 fixe l'ordre pour le diagnostic. Mesurer les deux moteurs en recette, puis faire arbitrer le budget par le chef avant activation. | Recherche bornée et recette |

## 4. Solution proposée

Le serveur rend une explication par refus ou conflit identifiable. Elle contient `code`, `cibles` (type, identifiant si disponible, libellé), `seances` (références et date ou créneau), `faits` (paramètres de traduction attestés), et `solution` (clé de traduction et lien interne autorisé). Les codes sont fermés. Le navigateur traduit la règle et la solution, met en forme les dates et rend le lien fourni. Les libellés saisis par l'école restent des données. Les dates de séance suivent la configuration du calendrier de l'école.

### Catalogue proposé

`Calcul` désigne les règles impératives du service Java ou ses correspondances attestées. `Placement` désigne les violations bloquantes de `validerAffectation`, produites au déploiement, à la saisie ou au report. `Conflits` désigne la lecture des paires enregistrées. Les codes partagés ont le même sens dans chaque source. Les faits et la cible restent propres à chaque occurrence.

| Code | Règle ou motif FR / EN | Élément visé | Solution FR / EN | Preuve côté serveur |
|---|---|---|---|---|
| `requiert_manquant` | Réglage requis absent / Required setting missing | Cible MOT-01, ou établissement, et deux réglages | Renseignez le réglage requis. / Set the required value. | MOT-03 `requiert` |
| `borne_depassee` | Limite de réglage dépassée / Setting limit exceeded | Cible MOT-01 et deux valeurs | Ajustez les valeurs à la limite indiquée. / Adjust the values to the stated limit. | MOT-03 `borne`, avec opérateur |
| `exclusion_mutuelle` | Réglages incompatibles / Incompatible settings | Cible MOT-01 et deux réglages | Choisissez lequel des deux réglages utiliser. / Choose which of the two settings to use. | MOT-03 `exclut` |
| `place_insuffisante` | Pas assez de place avec les plages interdites / Too little time left after blocked periods | Groupe, enseignant ou ensemble de salles, plages | Ouvrez un créneau compatible ou revoyez la plage indiquée. / Open a suitable time slot or review the stated blocked period. | MOT-13 `ErreurPlace.refus`, chaque cible et chaque règle attestée |
| `sans_enseignant` | Enseignant principal manquant / No lead teacher assigned | Enseignement et groupes disponibles | Affectez un enseignant principal. / Assign a lead teacher. | `probleme.js`, service principal accepté absent |
| `sans_groupe` | Aucun groupe rattaché / No group assigned | Enseignement et enseignant disponible | Rattachez un groupe. / Assign a group. | `probleme.js`, liste des groupes vide |
| `aucune_salle` | Aucune salle compatible / No suitable room | Enseignement, groupes et besoin de salle | Ajoutez une salle répondant au besoin. / Add a room that meets the requirements. | Contrôle des salles dans `comptages.js` |
| `aucun_creneau` | Aucun créneau compatible / No suitable time slot | Enseignement, groupes, enseignants et grille | Ouvrez un créneau où l'équipe peut enseigner. / Open a time slot when the teaching team is available. | Comptages, grille et disponibilités |
| `salles_insuffisantes` | Pas assez d'heures en salle / Too few room hours | Salles du type requis, enseignements | Ajoutez des heures de salle aux créneaux utilisables. / Make more room hours available at usable times. | Comptages simples ou fins |
| `enseignant_surcharge` | Charge supérieure aux heures disponibles / Teaching load exceeds available hours | Enseignant, heures demandées et disponibles | Réaffectez une partie des cours. / Reassign some of the classes. | Comptages simples ou fins |
| `groupe_surcharge` | Pas assez d'heures pour le groupe / Too few hours for the group | Groupe, heures demandées et disponibles | Étalez les séances sur les créneaux du groupe. / Spread classes across the group's available slots. | Comptages simples ou fins |
| `doubles_insuffisantes` | Pas assez de créneaux doubles / Too few back-to-back slots | Groupe, enseignant ou salles selon `qui` | Ouvrez des créneaux consécutifs. / Open back-to-back time slots. | `comptagesFins.js` |
| `plafond_hebdomadaire` | Charge au-delà du plafond hebdomadaire / Teaching load exceeds the weekly limit | Enseignant et heures | Répartissez la charge entre enseignants. / Share the teaching load among teachers. | `avertissements.js`, avertissement |
| `disponibilites_insuffisantes` | Disponibilités trop courtes / Too little teacher availability | Enseignant, créneaux et séances | Convenez de créneaux supplémentaires. / Agree on additional time slots. | `avertissements.js`, avertissement |
| `conflit_salle` | Salle déjà occupée / Room already in use | Salle et séances ou occupation | Changez de salle ou de créneau. / Change the room or time slot. | Calcul, Placement, Conflits |
| `conflit_enseignant` | Enseignant déjà pris / Teacher already booked | Enseignant et séances ou occupation | Déplacez l'une des séances. / Move one of the lessons. | Calcul, Placement, Conflits |
| `conflit_groupe` | Groupe déjà pris / Group already booked | Groupe ou sous-groupe et séances ou occupation | Déplacez l'une des séances du groupe concerné. / Move one of the affected group's lessons. | Calcul, Placement, Conflits |
| `capacite` | Capacité de salle insuffisante / Room capacity too low | Salle, groupe, effectif et limite applicable | Choisissez une salle assez grande. / Choose a room large enough for the group. | Calcul, Placement, limite effective |
| `type_salle` | Type de salle inadapté / Wrong room type | Salle et enseignement | Choisissez le type de salle requis. / Choose the required room type. | Calcul, Placement |
| `equipements` | Équipement requis absent / Required equipment missing | Salle et matériel requis | Choisissez une salle équipée. / Choose a room with the required equipment. | Calcul, Placement |
| `salle_requise` | Salle requise en présentiel / In-person lesson needs a room | Séance, groupes | Attribuez une salle à la séance. / Assign a room to the lesson. | Calcul, Placement |
| `grille_regime` | Créneau hors de la grille / Time slot outside the timetable grid | Groupe, grille et créneau | Choisissez un créneau de la grille du groupe. / Choose a slot in the group's timetable grid. | Calcul, Placement |
| `creneaux_consecutifs` | Deux créneaux consécutifs requis / Two consecutive slots required | Séance, groupes et créneau | Choisissez deux créneaux qui se suivent. / Choose two consecutive slots. | Calcul, longueur et créneau suivant |
| `enseignant_indisponible` | Enseignant indisponible / Teacher unavailable | Enseignant et créneau | Choisissez un créneau où cet enseignant est disponible. / Choose a time when this teacher is available. | Calcul, Placement |
| `max_heures_groupe` | Plafond quotidien du groupe / Group's daily limit exceeded | Groupe et jour | Déplacez une séance sur un autre jour. / Move a lesson to another day. | Calcul, ressource groupe, ou Placement |
| `max_heures_enseignant` | Plafond quotidien de l'enseignant / Teacher's daily limit exceeded | Enseignant et jour | Répartissez les cours sur plusieurs jours. / Spread the classes across several days. | Calcul, ressource enseignant, ou Placement |
| `trajet_campus` | Temps de trajet insuffisant / Too little time to travel between campuses | Groupe ou enseignant, deux campus | Espacez les séances ou regroupez-les sur le même campus. / Leave more time between lessons or move them to the same campus. | Calcul, Placement, temps de trajet applicable |
| `plage_interdite` | Plage interdite par l'école / Time blocked by the school | Cible de la contrainte, créneau | Choisissez un créneau hors de la plage interdite. / Choose a slot outside the blocked period. | MOT-13 et règle déclarée de plage, niveau dur |
| `plafond_par_jour` | Plafond quotidien fixé par l'école / School's daily limit exceeded | Cible de la contrainte et jour | Déplacez une séance sur un autre jour. / Move a lesson to another day. | Calcul, plafond déclaré au niveau dur |
| `repartition` | Répartition fixée par l'école / School's scheduling pattern unmet | Cible de la contrainte et séances | Répartissez les séances selon la règle affichée. / Spread the lessons as shown in the rule. | Calcul, répartition déclarée au niveau dur |
| `ensemble_ou_separe` | Séances à réunir ou à séparer / Lessons must run together or apart | Séances et groupes visés par la relation | Ajustez les créneaux selon la relation affichée. / Adjust the slots to meet the stated rule. | Calcul, relation déclarée au niveau dur |
| `evenement` | Créneau bloqué par le calendrier / Slot blocked by a calendar event | Événement et groupes ou salle visés | Déplacez la séance en dehors de l'événement. / Move the lesson outside the event. | Placement, événement bloquant |
| `date_passee` | Date de séance passée / Lesson date has passed | Séance, groupes et date | Choisissez une date à venir. / Choose an upcoming date. | Placement, date de l'école |
| `jour_creneau` | Le jour du créneau diffère de la date / Slot falls on a different day | Séance et créneau | Choisissez un créneau du jour de la séance. / Choose a slot on the lesson date. | Placement, grille en vigueur |
| `salle_indisponible` | Salle hors service / Room out of service | Salle | Choisissez une salle en service. / Choose a room that is in service. | Placement, état de la salle |
| `introuvable` | Référence de séance introuvable / Lesson reference missing | Séance et type de référence manquante | Rouvrez la séance et choisissez une référence disponible. / Reopen the lesson and choose an available option. | Placement, ressource absente |
| `placement_a_verifier` | Un placement est à vérifier / A possible placement needs checking | Séance, groupes, créneau et salle si nécessaire | Vérifiez ce créneau dans le planning. / Check this slot in the timetable. | Calcul, essai sans faute dure nouvelle |
| `motif_non_etabli` | Cause du placement non établie / Reason for non-placement undetermined | Séance et groupes figurant dans le problème | Vérifiez les créneaux et les salles compatibles, puis relancez. / Review suitable slots and rooms, then run scheduling again. | Calcul, preuve absente ou recherche bornée |

`deja_planifie` est un état de préparation distinct de la sélection vide. `marge_capacite`, `voeu_eviter`, `plage_a_eviter`, `max_heures_semaine` et `hors_equipe` restent des avertissements lorsqu'ils viennent du contrôle de séance. Un manque calculé lors d'un comptage reste un constat du périmètre mesuré. Une erreur de service ou un relais reste un message d'état. Un volume restant après la fin de période reste un constat de volume, avec un lien vers l'enseignement ou la période.

### De la preuve à l'écran

- **Semaine type.** Examiner les seules leçons non épinglées du problème dans le résultat final confirmé du moteur utilisé, y compris après relais vers Timefold. Lire `creneauId` et `salleId` dans les placements, même en l'absence de `leconsNonPlacees`. Distinguer le créneau absent (`creneauId: null`) du présentiel avec créneau et sans salle (`salle_requise`). Un état encore en cours après une demande d'arrêt ne déclenche aucun diagnostic. Pour les fautes dures, utiliser les correspondances qui citent effectivement la leçon.
- **Recherche de motifs.** Vérifier les candidats de la grille et les salles en lecture seule, avec les règles Java et leur analyse. Préserver les contraintes déclarées, la marge de capacité, les groupes emboîtés, le co-enseignement et le distanciel. Un motif commun exige une preuve pour tous les candidats. Si des motifs distincts les couvrent ensemble, restituer chacun avec sa portée. Un essai favorable peut donner une piste `placement_a_verifier`. Si la mesure ou la preuve est incomplète, y compris à l'interruption de la recherche, rendre `motif_non_etabli` et conserver le résultat du calcul. L'activation suit la mesure en recette sur les deux moteurs et la décision du chef sur le budget (§ 9).
- **Conflits hérités.** Utiliser une référence des séances épinglées commune aux deux moteurs, y compris en cas de relais. Relier chaque occurrence à sa règle et aux leçons et ressources attestées par celle-ci. Pour une règle déclarée, reprendre l'identifiant de la contrainte dans `JustificationDeclaree`. Une correspondance agrégée qui ne nomme pas toutes ses leçons garde les faits attestés, par exemple la ressource et le jour d'un plafond, et porte une indication de preuve partielle. Conserver les agrégats actuels pour compatibilité. Pour une occupation répétée, reprendre le jour et l'intervalle de la semaine type. Donner une date exacte seulement si la source l'atteste. Le serveur Node retrouve les libellés dans le problème initial. Une correspondance inconnue reste identifiable par sa séance ou sa ressource attestée et déclenche un contrôle de couverture du catalogue.
- **Déploiement.** Conserver le filtre et le comportement actuels. Relever à la source les faits de chaque violation bloquante, y compris un conflit avec une réservation ou un examen. Conserver l'identité de la leçon, la date et les créneaux tentés. Dédupliquer par séance, règle, cible et occupation. Pour deux créneaux solidaires, présenter le refus de la séance entière et les créneaux effectivement bloqués. Garder les résumés actuels et rendre le détail des refus accessible même si des séances plus tardives complètent le volume.
- **Préparation.** Structurer chaque `refus_valeurs` et `refus_place` au moment où le serveur a les réglages et les noms. Conserver à la source les exclusions détaillées même si la génération s'arrête avant tout lancement. Garder les résumés actuels. Afficher un état de sélection vide quand aucun enseignement n'entre dans la sélection et distinguer cet état de `deja_planifie`.
- **Conflits enregistrés.** Étendre `GET /api/conflits/:id` avec l'explication. Retrouver salle, enseignants communs et groupes liés avec les règles existantes de `seances.js`. Pour un ancien conflit résolu, garder le type comme fait historique. Attribuer une cible seulement si la paire ou des faits enregistrés l'attestent. Une saisie libre ou un lien manquant ouvre la vérification des séances restantes ou du planning. Les rapports des anciennes sessions gardent leur résumé et signalent le détail indisponible.
- **Accès au rapport.** Stocker les explications dans le JSON de la session, pour les états terminés et refusés. Le serveur ajoute un compteur aux réponses courantes. Une lecture paginée de `GET /api/generation-automatique/sessions/:id/explications` sert les lignes à la demande dans un ordre stable. La liste des sessions et le suivi ne renvoient que le compteur pour ce nouveau détail. La fixture P-102 représente un TP fictif non placé. Une ligne de sa réponse contient `{"code":"aucune_salle","seances":[{"id":"e12-1"}],"cibles":[{"type":"groupe","id":7,"libelle":"TD 2"}],"solution":{"cle":"ajouter_salle","lien":"/gestion/salles"}}`.
- **Navigation.** Dans `/gestion/generation-automatique`, sous le résultat ou l'échec, « Voir les explications » ouvre la liste. L'état du calcul E5 reste lisible à cet endroit. Dans `/gestion/conflits`, le bouton « Détails » déjà présent demande la fiche du conflit. Chaque fiche présente la règle, les éléments concernés, puis la solution et son lien. Les liens reprennent les écrans actuels, par exemple Enseignements, Salles ou le planning mensuel. Le refus manuel garde le dialogue actuel et ses contrôles de forçage.
- **Présentation.** À 360 px, les trois éléments s'empilent et les textes longs reviennent à la ligne. À 1 280 px, la liste aligne la règle et la cible, puis ouvre le détail sur place. Le premier chargement du détail est textuel. Pour épargner le transfert de tous les conflits, proposer des compteurs agrégés calculés par type côté serveur dans la réponse paginée. Le graphique reste accessible à la demande et compte des conflits. Le clavier atteint chaque fiche, le focus revient au bouton quand elle se ferme et un message annonce l'erreur de chargement avec une action « Réessayer ».

```mermaid
sequenceDiagram
    participant S as Service de calcul
    participant P as Serveur Planner
    participant A as Application Planner
    S->>P: Résultat final et preuves par occurrence
    P->>P: Ajout des refus datés, des cibles et des solutions
    A->>P: Lecture paginée des explications de la session
    P-->>A: Codes, faits, cibles et solutions
    A->>P: Ouverture du détail d'un conflit enregistré
    P-->>A: Règle et cibles établies par les séances liées
```

## 5. Fichiers à créer ou modifier après E5

| Fichier | Créé ou modifié | Rôle | Taille visée |
|---|---|---|---|
| `solver/src/main/java/ma/hestim/solver/rest/ExplicationsCalcul.java` | Créé | Correspondances par occurrence et codes stables | < 250 lignes |
| `solver/src/main/java/ma/hestim/solver/rest/RechercheMotifs.java` | Créé | Essais bornés avec l'analyse existante | < 250 |
| `solver/src/main/java/ma/hestim/solver/rest/{AnalyseDesRegles,ReponseCalcul}.java`, `solver/src/main/java/ma/hestim/solver/moteur/{ControleNoyau,MoteurTimefold}.java` | Modifiés | Relier les états finaux confirmés à leurs preuves et à la référence épinglée commune. Conserver les agrégats existants | < 200 chacun |
| `backend/services/generation/timefold/{generation,rapport,deploiement,probleme}.js` | Modifiés | Récupérer les preuves, les exclusions et les cibles au point où elles sont connues | < 300 chacun, extraire la préparation du problème si le fichier dépasse le plafond |
| `backend/services/generation/timefold/{explications,lectureExplications}.js` | Créés | Assembler les lignes et les lire par page dans la session | < 250 chacun |
| `backend/services/moteur/{valeurs/validation,contraintes/avantGeneration}.js` | Modifiés | Conserver les faits et les cibles au refus | < 200 chacun |
| `backend/services/planning/{affectationRules,seances}.js` et `backend/services/planning/{explicationsConflits,violationsAffectation}.js` | Modifiés et créés | Réutiliser l'identification des ressources et livrer les faits du contrôle. Extraire du validateur les vérifications d'occupation pour ramener les deux fichiers sous le plafond | < 300 chacun |
| `backend/routes/{conflitRoutes,generationAutomatiqueRoutes}.js` et `backend/controllers/generationAutomatiqueController.js` | Modifiés | Détail sous `conflits.consulter`, compteurs agrégés et lecture paginée avec le droit et la portée R188/R189 | < 200 chacun |
| `frontend/src/components/generation/{LancementGeneration,RapportGeneration,ListeExplications}.jsx` | Deux modifiés, liste créée | Afficher aussi les échecs et charger une page au clic | < 250 chacun |
| `frontend/src/pages/gestion/Conflits.jsx`, `frontend/src/components/planning/{DetailConflit,RepartitionConflits,Explication,ViolationsDialog}.jsx` | Page et dialogue modifiés, trois composants créés | Réduire la page actuelle en déplaçant le détail et le graphique. Réutiliser l'affichage de l'explication dans les trois écrans | < 300 chacun |
| `frontend/src/services/explicationsApi.js` | Créé | Ajouter les lectures du rapport et du détail via le client `request` déjà exporté par `api.js` | < 150 |
| `frontend/src/i18n/planification/explications.{fr,en}.js` et `frontend/src/i18n/index.js` | Deux créés, index modifié | Clés de traduction et branchement au registre | < 250 chacun |
| `solver/src/test/java/ma/hestim/solver/rest/ExplicationsCalculTest.java`, `backend/tests/utils/explicationsPlanification.test.js`, `backend/tests/integration/explicationsPlanification.test.js`, `frontend/tests/parcours/edt03-explications.spec.cjs` | Créés | Prouver les motifs, le contrat, l'isolation et le parcours | < 300 chacun |

## 6. Données et migration

Planification garde ses tables `GenerationSessions`, `Conflits` et `ConflitAffectations`. Le JSON de session porte le détail produit pendant la génération. Les anciennes lignes restent lisibles et les écritures de conflit gardent leur forme. Le détail de conflit se lit dans la base de l'école, à partir des liens d'affectation existants. Si le chef exige une preuve historique exacte pour tout nouveau conflit après suppression d'une séance, réviser ce plan avant de décider où la conserver.

## 7. Sécurité, isolation et exigences produit

- La route paginée des explications applique le même droit et la même portée école que la lecture des sessions de génération. Les lignes R188 et R189 désignent le planificateur d'école (PLN-é) et la direction (DIR) dans l'école active. [Annexe des routes d'ADM-01](../administration/adm-01-routes.md#generationautomatique)
- `GET /api/conflits/:id` conserve `conflits.consulter` pour le détail d'un conflit. L'API contrôle la session et la base active (D-01, I-1 et I-4), y compris pour les compteurs. Les noms restent dans Planner, comme dans `pourLeSolveur`. Les liens viennent d'une liste de destinations internes. Rejouer les contrôles avec deux écoles ayant les mêmes identifiants de session et de conflit, et vérifier les droits du report.
- EP-2, EP-4, EP-10, EP-11, EP-12 et EP-14 à EP-16 s'appliquent à la conception. Les codes et les faits alimentent i18next pour le français et l'anglais. Préserver le sens de lecture RTL et reprendre la couverture arabe au jalon du plan de langues. Les contraintes bloquantes et la justification d'un forçage restent contrôlées par le serveur.

## 7 bis. Ce que disent les études

| Ligne | Étude | Suite dans EDT-03 |
|---|---|---|
| M1, M2 et § 4 n° 1 | [Étude 14](../../etude-marche/14-reprendre-et-depasser.md) | Nommer la règle et les cibles, proposer une correction et couvrir les conflits entre campus. |
| M3 | Étude 14 | Préserver les contrôles et la justification du forçage. |
| M12, N1 | Étude 14 | Mesurer le premier chargement web et le détail sur demande. Le plafond de 200 Ko vise la vitrine. |
| P-90 | Étude 16, `docs/etude-marche/16-planificateurs-nos-prime-qb365.md` à `54ba0155` | Le chef a retenu la liste fermée. L'appliquer à chaque occurrence et aux reports couverts par Q1. P-91 relève de la capacité MOT-14. |
| P-102 et P-104 | Étude 17, `docs/etude-marche/17-pages-solveurs.md` à `78821a22` | Tester un motif par leçon dans le JSON de l'application, avec CM, TD ou TP, co-enseignement et plusieurs campus dans la recette. L'exemple de l'API publique relève de MOT-15. |

Le premier public est l'administration du supérieur. Les cibles et les textes utilisent les groupes, les séances, les ressources et le calendrier de l'école. Le profil fournit le vocabulaire local.

## 7 ter. EP-18 dans les trois contextes

| Contexte | Usage proposé | Preuve |
|---|---|---|
| A. Élève sans appareil | L'administration lit et corrige depuis son poste. | Une seule session admin dans le parcours. |
| B. Connexion lente ou coupée | Lire la liste chargée en mémoire, puis reprendre la page demandée au retour de la connexion. La génération et les corrections demandent le réseau. Un démarrage hors ligne s'appuie sur le relevé imprimé avant la coupure. | Slow 3G à 400 kbit/s et 400 ms. Relever les octets compressés, les requêtes et le délai du premier détail. Couper avant et après chargement, contrôler la reprise via une lecture sans relancer le calcul. Vérifier le nettoyage à la sortie de session. |
| C1. Ordinateur et projecteur | Projeter la fiche dans un espace réservé aux agents autorisés. | Vérifier la lisibilité de la fiche à 1 280 px. |
| C2. Aucun équipement en salle | Imprimer la liste chargée depuis un poste de l'administration, puis vérifier et saisir la correction au bureau. | Comparer les trois éléments dans l'aperçu d'impression. L'impression utilise la page ouverte. |

## 8. Tests de réalisation

1. **Unitaires.** Couvrir les 38 codes et la présence d'un libellé FR et EN et d'une action. Vérifier la correspondance des règles dures Java, les codes bloquants du placement et les causes MOT-03. Vérifier une ressource commune à deux séances, deux occurrences sous une même règle, l'identifiant issu de `JustificationDeclaree` et une preuve agrégée partielle limitée aux leçons attestées. Vérifier les motifs par candidat, le créneau à vérifier et le motif indéterminé en cas de mesure ou de preuve incomplète. Tester une occupation répétée avec son jour et son intervalle sans date exacte et un refus daté dont la source atteste la date. Un test de garde échoue à l'ajout d'un code bloquant sans traduction ni solution.
2. **Intégration.** Reprendre les montages de `generation.test.js` et `generationContraintes.test.js`. Vérifier la sélection vide, `deja_planifie` comme état distinct, les exclusions conservées et le refus avant calcul. Couvrir les états finaux des deux moteurs et le relais, les leçons épinglées exclues du diagnostic et un état encore en cours. Vérifier séparément le créneau absent et le présentiel avec créneau mais sans salle. Comparer la référence épinglée des deux moteurs et la compatibilité des agrégats. Vérifier le refus d'un créneau double, les séances réellement créées, un refus daté visible alors que le volume est finalement complet, un conflit forcé et sa résolution, un ancien conflit incomplet et une ancienne session.
3. **Accès et pagination.** Utiliser deux écoles qui ont les mêmes identifiants de session et de conflit, avec des détails différents. Vérifier les lectures autorisées par R188/R189 dans l'école active et le refus sans droit. Vérifier que chaque école reçoit uniquement ses propres détails et compteurs, et que le détail d'un conflit exige `conflits.consulter`. Contrôler le nombre de requêtes de lecture et vérifier que la pagination ne perd ni ne duplique de ligne.
4. **Mesures en recette.** Avec un jeu du supérieur, comparer le temps de calcul et la taille du résultat avec et sans diagnostic pour chacun des deux moteurs. Relever le surcoût et la taille avant toute activation et transmettre les chiffres au chef pour fixer le budget. Vérifier le motif indéterminé lorsque la mesure ou la preuve est incomplète.
5. **Parcours.** L'administratrice lance une génération laissant un TP non placé. Elle ouvre l'explication et retrouve la règle, le groupe et le lien de correction. Elle ouvre ensuite un conflit préparé par forçage justifié, lit les mêmes trois éléments, corrige la séance via le lien, puis constate la résolution dans Conflits. Vérifier le clavier, axe-core, une langue par exécution et les mesures EP-18 et EP-19.

## 9. Étapes de livraison

1. Plan visé le 5 décembre. Après la fusion de #375, R-A1 a comparé les champs livrés au plan. Faire relire et valider la correction du 21 décembre par le coordinateur avant de commencer l'étape 2.
2. Livrer le catalogue, les preuves et le contrat de lecture avec les tests serveur et solveur. À R-A2, présenter au chef le surcoût et la taille du résultat mesurés en recette sur les deux moteurs. Le diagnostic reste désactivé jusqu'à la décision du chef sur son budget et prend le motif indéterminé quand la mesure ou la preuve est incomplète.
3. Brancher les écrans existants, puis jouer le parcours avant publication. Le coordinateur tient l'état dans `suivi.md`.

## 10. Risques et retour arrière

- Un score négatif ou une durée de calcul épuisée ne permet pas d'attribuer une règle à une séance non placée. Les preuves doivent survivre aux agrégations et rester liées à une occurrence.
- Une analyse trop coûteuse pénalise la génération. Mesurer le surcoût et la taille du résultat sur les deux moteurs en recette avant activation, puis appliquer au diagnostic les bornes fixées par le chef. Les séances dont le diagnostic s'interrompt gardent une explication au motif indéterminé.
- Revenir à l'image précédente restaure les lecteurs antérieurs. Les lignes historiques et les champs de session lus avant EDT-03 demeurent compatibles.

## 11. Hors périmètre

Changement de solveur, de politiques de placement ou de forçage, publication API MOT-15, création d'une version mobile et correction automatique des plannings.
