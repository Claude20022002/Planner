# EDT-02 · Horaires saisonniers — conception

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · chantier ouvert le 2026-12-05 |
| Branche | `feat/edt-02-horaires-saisonniers` |
| Rédigé par | Claude Code (Opus 5.5), Claude n° 2, le 2026-12-05 |
| Mission | [edt-02](../../plan/missions/edt-02.md) (sur `origin/doc/etude-planificateurs`) |
| **Validé** | **oui, par le chef, le 2026-12-05** (EDT-02a ; 02b aura son plan court et sa migration) ; corrigé le 5 déc. au soir : question 8 tranchée par le coordinateur, questions 16 à 19 répondues par le chef |

## 1. Objet et critère de « terminé »

Critère du module : **passer à l'horaire de ramadan sur une période donnée ne déplace que les séances de cette période. Un parcours le prouve.**

Précisé (réponses du chef, 5 déc., § 3) :

- « Passer à l'horaire de ramadan », c'est **confirmer** une période saisonnière dans le calendrier. Une période aux dates estimées ne change aucun horaire.
- À la confirmation, les séances de la période prennent les heures du créneau de même jour, même régime et même rang dans la grille saisonnière. Aucune séance ne change de date, de rang, de salle ni d'enseignant.
- Une séance hors de la période ne change pas du tout.
- Avant de confirmer, l'administration voit un **aperçu** :
  - les séances dont l'horaire change ;
  - celles qui n'ont pas de créneau correspondant ;
  - les **conflits** que les nouveaux horaires créent, chacun avec sa règle ; une proposition de place se demande conflit par conflit (réponse 12).
- À la confirmation, chaque enseignant et chaque étudiant dont une séance change reçoit **un** avis.

Découpage retenu (réponse 1) :

- **EDT-02a**, sans migration : tout ce qui précède, pour la variante « ramadan ». Le critère se prouve ici.
- **EDT-02b** : les variantes « hiver » et « été », sur le même mécanisme. Il demande une migration (numéro à réserver auprès du coordinateur ; 0103 est prise par STA-03) et aura un plan court à part.

Vérification : tests d'intégration par règle (§ 8) et parcours `horaires-saisonniers.spec.cjs`. Le parcours compare, en base, les séances hors de la période avant et après la confirmation (date, créneau, salle, enseignant, statut).

## 2. Ce qui existe

Lu le 5 déc. sur `main` (`0d06663a`).

| Ce qui existe | Où | Pour EDT-02 |
|---|---|---|
| Grille par régime et par variante : `Creneau.variante` ∈ {normale, ramadan}, `rang` dans la journée | `models/Creneau.js`, migration 0005, `config/referentiel.js:48` | **réutilisé** : la correspondance par rang est la règle de décalage |
| Écran des grilles : grille « Ramadan » éditable par régime | `pages/gestion/Creneaux.jsx`, parcours `ressources-creneaux.spec.cjs` | réutilisé tel quel |
| Période = `Evenement` de type « ramadan » (dates, portée, `date_confirmee`) | `models/Evenement.js`, migration 0004 | réutilisé ; la portée est **ignorée** aujourd'hui |
| ADM-11 crée le Ramadan du Maroc avec des dates estimées (`date_confirmee = false`) | `utils/feriesMaroc.js:92`, migration 0098 | lu, pas refait |
| Horaires de ramadan appliqués **à la lecture** : vues, PDF mensuel, ICS, version publiée, règles, occupations, suivi et paie, rappel d'appel | `services/planning/ramadan.js` (75 l.) et ses 12 appelants | réutilisé ; il faudra n'appliquer que les périodes confirmées |
| Rang sans créneau de ramadan : heures normales, **sans signalement** | `ramadan.js:5-8` | à signaler dans l'aperçu |
| Règles d'une séance avec les heures de ramadan (test « Grille du Ramadan ») | `affectationRules.js:203`, `tests/integration/imprevus.test.js:167` | réutilisé pour une séance qu'on déplace |
| Confirmation d'une date (« les séances touchées seront replanifiées en phase P6 » : jamais fait) | `evenementController.js:97-116` | c'est le point d'entrée de « passer à l'horaire » |
| Assistant : places libres pour une séance, sous toutes les règles | `services/planning/assistant.js:67` (`proposerCreneauxSeance`) | **réutilisé** pour les propositions |
| Déplacer une séance : règles, historique, publication de la ligne, avis | `PUT /api/affectations/:id`, `seances.js` (`enregistrerSeance`, `notifierChangementSeance`) | réutilisé |
| « À reprogrammer » (R-1), seulement par une demande de report | `reportPlusTard.js:24` | question 8 |
| Occupations d'un jour (séances, réservations, épreuves), heures de ramadan comprises | `occupations.js:70` | base du contrôle des conflits |
| Solveur : grille « normale » seulement, la variante s'applique au déploiement | `generation/timefold/probleme.js:150` | **inchangé** : pas de `solver/`, pas de nouveau calcul |
| Une base par école | `docs/conception/plateforme/02-decisions.md` | aucune colonne d'école à ajouter |

Ce qui gêne :

- Une période aux dates estimées change déjà les horaires, y compris ceux que voient les étudiants (la version publiée réapplique le ramadan à la lecture, `versionPubliee.js:125`), sans aucun avis.
- Déclarer ou décaler une période ne vérifie rien. Deux cas créent des conflits invisibles : un rang sans correspondance, qui garde ses heures normales et chevauche le rang voisin ; un enseignant sur deux régimes qui n'ont pas la même grille de ramadan.
- `affectationRules.js` (395 l.) et `emploiDuTempsController.js` (508 l.) sont déjà trop longs : EDT-02 ne les fait pas grossir.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Découpage ? | 02a sans migration (ramadan : aperçu, conflits, avis, parcours), puis 02b (hiver, été, une migration) | **oui**, 5 déc. | — |
| 2 | Une séance de la période ne trouve plus de place ? | l'assistant propose une place le même jour, dans la période ; l'administration valide séance par séance, ou la met « à reprogrammer » ; rien ne bouge seul (décision du 21 oct.) | **oui**, 5 déc. | — |
| 3 | Qui déclare, quel préavis ? | l'administration, dans le calendrier : elle voit l'aperçu, puis confirme ; avis à la confirmation, un par personne ; pas de délai imposé, un avertissement si la période commence dans moins de 14 jours | **oui**, 5 déc. | — |
| 4 | Dates estimées d'ADM-11 ? | une période à confirmer ne change aucun horaire, seul l'aperçu la montre ; elle s'applique à la confirmation, publiés compris, avec l'avis | **oui**, 5 déc. | — |
| 5 | Portée d'une période saisonnière ? | l'établissement seul ; une autre portée est refusée avec une phrase ; un régime sans variante garde ses heures | **oui**, 5 déc. | — |
| 6 | Deux périodes saisonnières se chevauchent ? | refusé : une seule période par date ; la phrase dit de découper la période | **oui**, 5 déc. | — |
| 7 | Dates changées ou suppression d'une période confirmée ? | dates changées : la période redevient « à confirmer », nouvel aperçu, avis à ceux dont une séance change ; suppression : avis que les horaires redeviennent normaux | **oui**, 5 déc. | — |
| 8 | « À reprogrammer » n'existe que par une demande de report. Comment l'administration y met une séance ? | une demande de report créée par l'administration, motif « Horaire saisonnier », puis `reporterPlusTard` : la séance suit le circuit R-1 (avis, date fixée plus tard) | **Coordinateur, 5 déc. : oui** (`decisions.md`), sous trois conditions : (1) un avis par personne, les avis par séance de `reporterPlusTard` coupés pendant le traitement, avec un test d'intégration (au moins trois séances d'une personne, un seul avis) ; (2) un texte propre pour l'enseignant, qui n'a rien demandé : « l'administration a mis la séance à reprogrammer à cause de l'horaire saisonnier » ; (3) sans migration : `id_user_enseignant` reste l'enseignant de la séance, l'origine se lit par le motif et `id_user_decision`. La suite du circuit ne change pas | — |
| 9 | Rang sans correspondance, mais sans conflit ? | heures normales ; listée à part dans l'aperçu, sans rien demander | **oui**, 5 déc. | — |
| 10 | Canal de l'avis ? | notification dans le site et l'application, avec un lien vers l'emploi du temps ; courriel et SMS avec COM-01 | **oui**, 5 déc. | — |
| 11 | Variantes de 02b : nom ? | liste fixe traduite (normale, ramadan, hiver, été) ; une variante de plus demande une migration | **oui**, 5 déc. | 02b |
| 12 | Durée de l'aperçu ? | mesurée sur le poste et écrite dans la PR (un mois de séances du jeu de démonstration, puis 5 000 séances) ; aucun seuil supposé avant la mesure | **mesurée** (5 déc., base de test, données construites : le jeu de démonstration n'a pas de séances) : ~1 000 séances et 104 conflits, aperçu 9 s ; ~5 000 séances et 560 conflits, aperçu 51 s, confirmation 7 s, réponse 1,4 Mo ; le temps vient des propositions (~80 ms par conflit). **Chef, 5 déc. : propositions à la demande**, conflit par conflit | — |
| 13 | L'assistant (`proposerCreneauxSeance`) n'accepte pas de transaction et compare les créneaux candidats avec leurs heures normales, même pendant un Ramadan confirmé : dans l'aperçu, ses propositions ignoreraient la période (écart relevé au début du code) | une option `transaction` dans `assistant.js`, passée aux lectures et aux règles ; les candidats sont comparés avec leurs heures effectives (`creneauEffectif`) | **oui**, 5 déc. | — |
| 14 | Un événement est « bloquant » par défaut dans le calendrier : une période de Ramadan créée ainsi interdirait toutes les séances de la période | une période saisonnière est toujours enregistrée non bloquante, quoi qu'on envoie ; la fenêtre masque la case pour ce type | **oui**, 5 déc. | — |
| 15 | Appliquer une proposition avant la confirmation : la route de déplacement vérifierait la séance aux heures normales, alors que la proposition est calculée aux heures de la période | le traitement vient **après** la confirmation : avant, l'aperçu est en lecture seule ; ensuite, l'aperçu de la période confirmée offre « Appliquer », « À reprogrammer » et « Garder », par les routes existantes, inchangées. Une séance déplacée ensuite reçoit l'avis du déplacement | **oui**, 5 déc. (« à reprogrammer » et « garder » : voir 16 à 18) | — |
| 16 | Condition 1 de la question 8 : l'avis de la confirmation est déjà parti quand l'administration traite les conflits (réponse 15). Il ne peut donc pas remplacer les avis par séance | « à reprogrammer » **par lot** : l'aperçu coche des séances, puis « Mettre à reprogrammer » ; les avis par séance de `reporterPlusTard` sont coupés par une option (la ligne publiée est gardée) ; chaque personne reçoit un seul avis pour le lot | **oui**, 5 déc. | — |
| 17 | `DemandeReport.nouvelle_date` est obligatoire, mais la demande créée par l'administration n'a pas encore de date | la date de la séance, provisoire, remplacée quand l'administration fixe la date (`reprogrammer`) ; les écrans montrent déjà « date à venir » pour une demande à reprogrammer (`format.js:44`) ; date et créneau d'origine = ceux de la séance | **oui**, 5 déc. | — |
| 18 | « Garder par un forçage justifié » : `PUT /api/affectations/:id` ne revalide une séance que si un champ change ; une séance gardée telle quelle ne serait ni vérifiée ni tracée | une option `revalider` dans `enregistrerSeance` (la route PUT ne change pas) ; `POST …/apercu-horaire/garder` revalide la séance aux heures de la période, exige la justification, la trace dans l'historique (« Forcé : … ») et ouvre les conflits comme tout forçage ; l'aperçu marque le conflit « gardé » si la séance a un forçage tracé depuis la confirmation | **oui**, 5 déc. | — |
| 19 | Le plan fait passer le texte de l'avis par la traduction (EP-16), mais aucune notification du serveur n'est traduite aujourd'hui : `Notification` garde un titre et un message en français, affichés tels quels | en français, comme les autres notifications ; l'écart à EP-16 est écrit au plan et dans la PR ; la traduction des notifications reste une fonction commune, pour toutes à la fois | **oui**, 5 déc. | — |

## 4. Solution

**Principe.** La règle de décalage existe déjà : même jour, même régime, même rang. EDT-02a lui ajoute trois choses : une **porte** (seule une période confirmée s'applique), un **aperçu** des effets, et un **avis**. Pas de nouveau calcul de l'emploi du temps : P-25 et la réponse 2 demandent de garder enseignants, classes et salles, et de ne changer que les heures.

**Aperçu dans une transaction annulée.** L'aperçu ouvre une transaction et y marque la période comme confirmée. Il relit ensuite, jour par jour, les occupations avec les fonctions existantes (`occupationsDuJour`, `appliquerRamadan`), qui acceptent déjà une transaction, puis il annule. Ainsi, les heures montrées sont exactement celles que donneront les vues après la confirmation, sans copier la règle. La confirmation refait le même calcul, puis valide la transaction et envoie l'avis.

**Conflits.** Un balayage par jour compare les intervalles des occupations :

- par enseignant (enseignants de l'équipe compris) ;
- par groupe (sous-groupes compris, `avecDescendants`) ;
- par salle ;
- trajet entre campus, avec la règle existante.

Seuls les conflits **créés** par la période sont listés : on compare au même balayage sans la période. L'écran montre la règle, les deux séances et la séance à déplacer. Un bouton « Proposer une place » demande à l'assistant une place le même jour, dans la période (`proposerCreneauxSeance`), pour ce conflit seul : même transaction annulée, environ 0,1 s (EP-4, réponse 12).

**Traitement**, une fois la période confirmée (réponse 15) : avant, l'aperçu est en lecture seule, car la route de déplacement vérifie une séance aux heures en vigueur. L'administration rouvre l'aperçu de la période confirmée et choisit, séance par séance :

- la proposition, appliquée par la route de déplacement existante (règles, historique, ligne publiée, avis) ;
- « à reprogrammer », **par lot** (questions 8, 16 et 17) : `POST /:id/apercu-horaire/a-reprogrammer { ids_affectation }`. Pour chaque séance de la période, encore active et sans demande en cours, le serveur crée une demande de report : motif « Horaire saisonnier », enseignant de la séance, `nouvelle_date` provisoire égale à la date de la séance. Puis il appelle `reporterPlusTard` avec ses avis coupés : la séance passe « à reprogrammer » et sa ligne publiée est mise à jour. Une séance refusée est rendue avec sa raison ; sa demande est retirée si `reporterPlusTard` échoue. Ensuite, un seul avis par personne pour le lot : l'enseignant lit que l'administration a mis ses séances à reprogrammer à cause de l'horaire saisonnier ; les étudiants lisent que les nouvelles dates leur seront communiquées. La suite est le circuit R-1, inchangé ;
- garder la séance, par un forçage justifié et tracé (EP-14, question 18) : `POST /:id/apercu-horaire/garder { id_affectation, justification }` appelle `enregistrerSeance` avec `revalider` : la séance est vérifiée aux heures de la période, la justification est exigée, le forçage est écrit dans l'historique et les conflits s'ouvrent comme pour tout forçage.

Ces deux routes refusent une période qui n'est pas confirmée (400). Les conflits non traités restent visibles dans l'aperçu, que l'on peut rouvrir à tout moment. Un conflit dont la séance a un forçage tracé depuis la confirmation (date de mise à jour de la période) est marqué « gardé », avec la justification. Une séance déplacée reçoit l'avis du déplacement, en plus de l'avis de la confirmation. Une séance mise à reprogrammer quitte les séances actives : elle sort de l'aperçu.

**Avis** (`avisHoraire.js`) : un par personne et par événement : confirmation, dates changées, suppression, lot « à reprogrammer ». Les personnes sont l'enseignant de chaque séance changée et les étudiants de son groupe, sous-groupes compris (`groupesANotifier`, comme `notifierChangementSeance`). Les textes sont écrits par le serveur en français, comme toutes les notifications aujourd'hui (la page des notifications affiche `titre` et `message` tels quels) : c'est un écart à EP-16, accepté par le chef (question 19) et signalé dans la PR. La traduction des notifications sera une fonction commune, pour toutes à la fois.

Dates changées d'une période confirmée : la période repasse « à confirmer », donc ses heures cessent de s'appliquer tout de suite. L'avis va à ceux dont une séance change à ce moment-là, ceux de l'ancienne période. Ceux de la nouvelle période le reçoivent à la nouvelle confirmation. Garder l'ancien état jusqu'à la confirmation demanderait une colonne, donc une migration.

```mermaid
sequenceDiagram
    actor A as Administration
    participant C as Calendrier (site)
    participant E as /api/evenements
    participant P as periodesSaisonnieres
    participant V as apercuHoraire
    participant N as avisHoraire
    A->>C: déclare « Ramadan » du D1 au D2
    C->>E: POST (type ramadan)
    E->>P: portée établissement ? chevauchement ?
    P-->>E: créée « à confirmer » (aucun horaire ne change)
    C->>E: GET /:id/apercu-horaire
    E->>V: transaction : période confirmée, occupations jour par jour, conflits
    V-->>E: rollback ; séances changées, sans correspondance, conflits
    E-->>C: aperçu (avertissement si D1 dans moins de 14 jours)
    A->>C: « Proposer une place » sur un conflit
    C->>E: GET /:id/apercu-horaire/proposition?id_affectation=…
    E->>V: transaction : période confirmée, assistant pour cette séance, rollback
    A->>C: confirme
    C->>E: PATCH /:id/confirmer
    E->>V: même calcul, commit
    E->>N: une notification par enseignant et par étudiant touchés
    A->>C: rouvre l'aperçu, traite les conflits
    C->>E: PUT /api/affectations/:id (proposition, route existante)
    C->>E: POST /:id/apercu-horaire/a-reprogrammer (lot)
    E->>N: un avis par personne pour le lot
    C->>E: POST /:id/apercu-horaire/garder (justification)
```

Dates changées d'une période confirmée : la période repasse « à confirmer », et le même chemin reprend. L'avis ne va qu'à ceux dont une séance change entre l'ancien et le nouvel état. Suppression d'une période confirmée : avis à ceux dont les séances reprennent leurs heures normales.

## 5. Fichiers créés ou modifiés

EDT-02a seulement. 02b aura son plan court.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/services/planning/ramadan.js` | modifié | n'appliquer que les périodes `date_confirmee = true` | 85 |
| `backend/services/planning/periodesSaisonnieres.js` | créé | règles de déclaration : portée établissement, toujours non bloquante (question 14), chevauchement refusé, dates changées → « à confirmer » | 120 |
| `backend/services/planning/assistant.js` | modifié | option `transaction` et heures effectives des créneaux candidats (question 13) | ≤ 230 |
| `backend/services/planning/apercuHoraire.js` | créé | aperçu et confirmation dans une transaction : séances changées, sans correspondance, conflits ; proposition pour une séance, à la demande | 200 |
| `backend/services/planning/conflitsHoraire.js` | créé | balayage des occupations d'un jour par enseignant, groupe, salle et trajet ; seuls les conflits créés | 150 |
| `backend/services/planning/avisHoraire.js` | créé | personnes dont une séance change ; une notification chacune, en lots (§ 10) : confirmation, dates changées, suppression, lot « à reprogrammer » | 100 |
| `backend/services/planning/traitementHoraire.js` | créé | après la confirmation : « à reprogrammer » par lot (demande motif « Horaire saisonnier », `reporterPlusTard` sans avis par séance) et « garder » par forçage (questions 8, 16 à 18) | 120 |
| `backend/services/planning/reportPlusTard.js` | modifié | option `avis` : sans avis par séance, la ligne publiée est gardée (condition 1 de la question 8) | ≤ 105 |
| `backend/services/planning/seances.js` | modifié | option `revalider` d'`enregistrerSeance` : vérifie une séance même si aucun champ ne change (question 18) | ≤ 215 |
| `backend/controllers/periodeSaisonniereController.js` | créé | aperçu, confirmation, suppression, « à reprogrammer » et « garder » d'une période saisonnière ; avis | ≤ 200 |
| `backend/controllers/evenementController.js` | modifié | création et modification d'un type saisonnier passent par `periodesSaisonnieres` ; une période confirmée dont les dates changent prévient ceux dont une séance change ; le commentaire « phase P6 » est retiré | ≤ 160 |
| `backend/routes/evenementRoutes.js` | modifié | `GET /:id/apercu-horaire`, `GET /:id/apercu-horaire/proposition`, `POST /:id/apercu-horaire/a-reprogrammer` et `POST /:id/apercu-horaire/garder` (administration) ; `confirmer` et `delete` d'un type saisonnier vers le nouveau contrôleur | ≤ 50 |
| `backend/tests/integration/horairesSaisonniers.test.js` | créé | une règle, un test (§ 8) : tests 1 à 6 et 9 à 12 | 280 |
| `backend/tests/integration/horairesSaisonniersTraitement.test.js` | créé | tests 7, 8, 13 et 14 (avis et traitement), sur un jeu à part | 280 |
| `backend/tests/utils/conflitsHoraire.test.js` | créé | balayage sur des occupations écrites à la main | 150 |
| `frontend/src/components/calendrier/ApercuHoraireDialog.jsx` | créé | aperçu : état, chiffres, séances par jour, confirmer (question qui nomme la conséquence, RI-07) | 200 |
| `frontend/src/components/calendrier/ConflitsHoraire.jsx` | créé (étape 4, découpage) | conflits regroupés par séance à déplacer : règles, « Proposer une place » ; après la confirmation, « Appliquer », case « À reprogrammer », « Garder » avec justification, marque « gardé » | 160 |
| `frontend/src/components/calendrier/horaires.js`, `horaires.test.js` | créés (étape 4) | regroupements sans affichage (par séance à déplacer, par jour) et leur test | 20 |
| `frontend/src/hooks/useApercuHoraire.js` | créé | charge l'aperçu, demande une place, applique un choix, confirme ; appels par `request`, sans grossir `api.js` (811 l.) | 110 |
| `frontend/src/components/calendrier/EvenementDialog.jsx` | modifié | un type saisonnier : ni portée ni case « bloquant », une phrase qui le dit ; période confirmée : changer les dates la remet « à confirmer » | ≤ 160 |
| `frontend/src/components/calendrier/useEvenements.js`, `DialogsCalendrier.jsx`, `constantes.js` | modifiés (étape 4) | l'aperçu s'ouvre après la création d'une période ; la fenêtre est montée avec les autres ; la suppression d'une période confirmée dit que les personnes sont prévenues ; `estSaisonnier` | — |
| `frontend/src/components/common/ConfirmDialog.jsx` | modifié (étape 4) | option `cancelLabel` (défaut « Annuler », inchangé pour les autres écrans) : la question de l'aperçu passe « Annuler » traduit | +3 |
| `frontend/src/components/calendrier/SectionEvenements.jsx` | modifié | « Voir l'aperçu des horaires » sur une période saisonnière, confirmée ou non (le mot « Confirmer » reste aux dates de fêtes : `calendrier.spec` confirme la première ligne qui le porte) | ≤ 140 |
| `frontend/src/i18n/ressources/horaires.fr.js`, `horaires.en.js`, `i18n/index.js` | créés, modifié | textes de l'écran, sous `gestion.horaires` (EP-16) ; l'avis est écrit par le serveur (question 19) | — |
| `frontend/tests/parcours/horaires-saisonniers.spec.cjs` | créé | le parcours du critère | 150 |
| `frontend/tests/parcours/donneesHoraires.mjs`, `donnees.mjs` | créé, modifié (étape 4) | données du parcours : une filière du régime « continue », que n'utilise aucun autre parcours, sa grille de ramadan, un enseignant et ses séances de juillet 2027 | 60 |
| `docs/plan/modules/EDT-emploi-du-temps.md` | modifié | ce qui existe, état d'EDT-02a | — |

Rien dans `solver/`, ni dans `affectationRules.js` ou `emploiDuTempsController.js`.

## 6. Données et migration

- **EDT-02a : aucune migration.** Tables lues : `Evenement`, `Creneau`, `Affectation`, `Appartenir` et les occupations ; tables écrites : `Evenement.date_confirmee`, `Notification`, et `Affectation` par la route de déplacement existante. Toutes appartiennent à EDT, sauf `Notification` (service commun, utilisé comme les reports).
- **Base qui a déjà des données** : une période de ramadan confirmée (créée à la main, `date_confirmee` vaut vrai par défaut) continue de s'appliquer. Une période créée par ADM-11 et pas encore confirmée cesse de s'appliquer jusqu'à sa confirmation : c'est la réponse 4. Le calendrier la montre déjà « à confirmer ». Le prochain Ramadan estimé commence en février 2027 : aucune séance passée n'est touchée.
- **EDT-02b** : migration à réserver auprès du coordinateur (0103 est prise par STA-03). Elle ajoute « hiver » et « été » à `Creneau.variante`, et un moyen de dater ces variantes (type d'événement ou colonne : au plan court). Elle étend sans contracter.

## 7. Sécurité, isolation et exigences produit

- **Droits** : déclarer, voir l'aperçu, confirmer, traiter : `requireAdmin`, comme l'écriture du calendrier aujourd'hui. Les enseignants et les étudiants lisent leurs horaires et reçoivent l'avis. L'aperçu nomme des personnes et des groupes : il reste à l'administration.
- **Isolation** : une base par école. Aucune clé en mémoire. L'aperçu n'est pas gardé, il se recalcule.
- **EP-4** : chaque conflit de l'aperçu nomme la règle et les séances, et propose une place.
- **EP-7** : un seul avis par personne et par confirmation.
- **EP-10** : l'aperçu n'est pas une page de gestion simple ; sa durée est mesurée et écrite dans la PR (question 12).
- **EP-14** : aucun contrôle ne s'éteint ; garder une séance en conflit passe par le forçage justifié existant.
- **EP-16** : tous les textes de l'écran passent par la traduction (fr, en ; l'arabe suivra avec UIX). Les avis sont écrits en français par le serveur, comme toutes les notifications : écart accepté par le chef (question 19), signalé dans la PR.
- **EP-18** : voir § 7 ter. **EP-19** : poids de la fenêtre d'aperçu mesuré dans la PR.
- **Aucun pays supposé** : la variante « ramadan » est une donnée de l'école. ADM-11 ne la propose que pour le Maroc ; une école d'un autre pays peut la déclarer ou non. Aucune date ni aucun horaire n'est écrit dans le code. « Aujourd'hui », pour l'avertissement des 14 jours, est la date de l'école (`aujourdhui()`), pas celle du navigateur.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Recalages ministériels (Ramadan, heure légale), deux à trois fois par an, préavis d'environ deux semaines | `reports/Problèmes des établissements scolaires.md` (l. 103), notes `logistique_planification.md` (l. 24-28) | appliquée | avertissement sous 14 jours (réponse 3) ; 02b pour les autres saisons |
| « Modèles de créneaux saisonniers ; ne changer que les heures » ; priorité haute | même rapport (l. 196 et 209) | appliquée | correspondance par rang, aucune séance déplacée sans validation |
| P-25 : garder professeurs, classes et salles, ne changer que les heures | `03-propositions.md` (l. 85) | appliquée | c'est le principe du § 4 ; aucun nouveau calcul du solveur |
| Ramadan 2026 au Maroc : matin décalé de 30 min « à volume constant », vendredi à part, ajustements locaux | `logistique_planification.md` (l. 134) | appliquée | la grille de variante est par jour et par régime : vendredi distinct, décalage sans réduction possibles ; chaque école a sa grille |
| M2 et EP-4 : chaque refus s'explique | `14-reprendre-et-depasser.md` | appliquée | conflits de l'aperçu avec règle, séances et proposition |
| M3 et EP-14 : contrôles toujours actifs | même registre | appliquée | forçage justifié seulement |
| M17 et EP-18 : aucun pays écrit dans le produit | même registre | appliquée | variante et dates sont des données de l'école |
| R11 : SMS pour ceux sans application | même registre | écartée pour 02a | avis dans l'application seulement (réponse 10) ; COM-01 ensuite |
| P-38 : calendrier de campagne (février, Ramadan) | `03-propositions.md` (l. 103) | sans objet | sujet de vente (MKT), pas du produit |

**Public** : le supérieur d'abord (étape 3 ; régimes initiale, continue et executive). Rien n'est propre au supérieur : la règle par jour, régime et rang sert au collège et au lycée (note du Ramadan, vendredi distinct), sans changement.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | le PDF mensuel imprimé porte déjà les heures de ramadan et les marque (`edtMensuel.js:206`). Après confirmation, l'administration réimprime le mois ; l'avis ne remplace pas l'affichage | test : PDF d'un mois qui contient la période confirmée, heures saisonnières présentes ; période à confirmer : heures normales |
| **B. Connexion lente ou coupée** | l'aperçu ne sert qu'à l'administration, en ligne ; son poids est mesuré dans la PR. L'application mobile lit l'emploi du temps gardé hors ligne : les nouveaux horaires arrivent à la synchronisation suivante, avec l'avis | poids mesuré (Slow 3G) dans la PR |
| **C. Ordinateur et projecteur (C1), ou rien dans la salle (C2)** | C1 : l'emploi du temps projeté montre les nouveaux horaires. C2 : le PDF imprimé, comme en A | même test que A |

## 8. Tests

Intégration (`horairesSaisonniers.test.js`), une règle par test :

1. Une période **à confirmer** ne change aucun horaire, ni dans les vues, ni dans la version publiée, ni dans les règles.
2. Après confirmation, une séance de la période prend les heures de la variante de même jour, régime et rang ; la date, le créneau enregistré, la salle et l'enseignant ne changent pas.
3. **Bornes** : les séances du jour d'avant `date_debut` et du jour d'après `date_fin` ne changent pas ; celles des deux bornes changent.
4. Rang sans correspondance et sans conflit : heures normales, listée « sans correspondance ».
5. Conflit créé par la variante (enseignant sur deux régimes ; rang sans correspondance qui chevauche le rang voisin ; salle) : listé avec sa règle et la séance à déplacer. La proposition demandée pour cette séance tombe le même jour, dans la période, aux heures de la période ; elle n'écrit rien. Un conflit qui existait déjà sans la période n'est pas listé.
6. L'aperçu n'écrit rien : la base est identique avant et après (`Evenement`, `Affectation`, `Notification`).
7. Avis : un par enseignant et par étudiant touchés ; aucun pour ceux qui n'ont pas de séance dans la période.
8. Dates changées d'une période confirmée : elle repasse « à confirmer » ; avis seulement à ceux dont une séance change (ceux de l'ancienne période). Modification sans changement de dates : aucun avis. Suppression d'une période confirmée : avis du retour aux heures normales ; d'une période à confirmer : aucun avis.
9. Portée autre qu'« établissement » refusée (400, phrase) ; chevauchement de deux périodes refusé (400, phrase) ; une période envoyée « bloquante » est enregistrée non bloquante.
10. Droits : un enseignant reçoit 403 sur l'aperçu, la confirmation et la suppression.
11. Avertissement « moins de 14 jours » calculé avec la date de l'école.
12. Le test existant « Grille du Ramadan » (`imprevus.test.js:167`) reste vert.
13. « À reprogrammer » par lot (questions 8, 16, 17) : une personne avec au moins trois séances dans le lot reçoit **un seul** avis ; aucun avis par séance. Chaque séance passe « à reprogrammer » ; sa demande a le motif « Horaire saisonnier », l'enseignant de la séance, `id_user_decision` de l'administration, la date de la séance comme `nouvelle_date`. Le texte de l'enseignant dit que l'administration a mis ses séances à reprogrammer à cause de l'horaire saisonnier. Une séance hors de la période ou avec une demande en cours est refusée avec sa raison, sans rien écrire pour elle. Période non confirmée : 400. La date se fixe ensuite par la route existante (`reprogrammer`).
14. « Garder » (question 18) : sans justification, 400 ; avec, la séance ne bouge pas, l'historique porte le forçage (« Forcé : … ») et l'aperçu marque le conflit « gardé ». Un enseignant reçoit 403 sur les deux routes.

Unitaires (`conflitsHoraire.test.js`) : chevauchement par enseignant, groupe et sous-groupe, salle et trajet ; intervalles bord à bord sans conflit.

**Parcours** (`horaires-saisonniers.spec.cjs`), le critère :

1. L'administration déclare un Ramadan d'une semaine.
2. L'aperçu affiche N séances changées et 0 hors de la période.
3. Elle confirme.
4. Une séance de la semaine montre l'horaire de ramadan dans l'emploi du temps du groupe ; une séance de la semaine suivante garde le sien.
5. En base, les séances hors de la période sont identiques avant et après (date, créneau, salle, enseignant, statut).
6. L'enseignant voit l'avis.

## 9. Étapes de livraison

1. Ce plan, commité seul ; validation du chef. Question 8 au coordinateur.
2. Serveur : la porte de `ramadan.js`, `periodesSaisonnieres`, `conflitsHoraire`, `apercuHoraire`, les routes ; tests 1 à 6 et 9 à 12 ; mesure de la durée de l'aperçu (question 12).
3. Traitement des conflits (proposition, « à reprogrammer », forçage) et `avisHoraire` ; tests 7, 8, 13 et 14.
4. Site : fenêtre d'aperçu, calendrier, textes ; parcours ; poids mesuré. Les écrans suivent `docs/plan/regles-interface.md` (décision du chef du 5 déc.) : grille du § 9 remplie dans la PR. Fichier du module, fiche de session, PR (le chef).
5. EDT-02b : plan court (variantes hiver et été, migration à réserver), puis le code.

## 10. Risques et retour arrière

| Risque | Effet | Parade |
|---|---|---|
| Une école attend que le Ramadan estimé s'applique tout seul | horaires normaux jusqu'à la confirmation | la carte du calendrier dit « à confirmer » ; l'avertissement des 14 jours le rappelle ; c'est le comportement voulu (réponse 4) |
| Une génération lancée après la confirmation ne connaît pas les variantes (solveur sur la grille normale) | conflits créés par la variante non vus par la génération | l'aperçu d'une période confirmée se rouvre à tout moment et les montre ; à signaler à MOT pour plus tard, sans toucher `solver/` |
| Aperçu lent sur une grande école | attente à l'écran | propositions à la demande (réponse 12) : ~7 s mesurées à 5 000 séances ; mesure dans la PR |
| Beaucoup d'étudiants à prévenir | beaucoup de notifications d'un coup | un avis par personne, écrit en lots de 1 000 (`Notification.bulkCreate`) : mesuré le 6 déc., 3 000 étudiants, 28 s un par un (`creerNotificationsMultiples`), 2 s en lots |

Retour arrière : retirer la porte de `ramadan.js` rend le comportement d'avant (périodes à confirmer appliquées). Les nouveaux fichiers se retirent sans toucher aux données. Pas de migration en 02a.

## 11. Hors périmètre

- Nouveau calcul de l'emploi du temps sur la période (solveur, `solver/`, MOT-14).
- Les heures comptées pour le suivi et la paie d'une séance de ramadan : inchangées (elles suivent déjà les heures de la variante, `suivi.js:160`).
- Les disponibilités et les vœux restent ceux du créneau normal, comme aujourd'hui.
- Une portée plus fine que l'établissement (réponse 5).
- EDT-05 (paramètres datés complets), EDT-08 (rythme de l'école), le calendrier d'ADM-11 (lu, pas refait).
- Courriel et SMS de l'avis (COM-01).
