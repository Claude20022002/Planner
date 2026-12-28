# EDT · Les vœux des enseignants dans l'organisation et la réorganisation — étude

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md), avec le moteur [MOT](../../plan/modules/MOT-moteur.md) · identifiant **à attribuer** par le coordinateur |
| Branche | `etude/edt-voeux-enseignants`, depuis `origin/main` (`c003fa528`) : ce document seul |
| Rédigé par | Claude Opus 5.6, session « Recettes du téléphone », le 2026-12-28 |
| **Validé** | par le chef le 28 déc. 2026 : « Oui à tout, je valide l'étude et le plan ». V1 d'abord ; V2 à V4 après l'application mobile et la fusion du réajustement. Question 6 ajoutée ensuite et acceptée le même jour : « Oui, code la règle des vacataires » |

**Mots du chef**, 28 déc. 2026 : « Il faut que les disponibilités de l'enseignant permet ensuite au solver l'organisation ou réorganisation (réajusté) les emploi du temps en sachant les jours à éviter et ceux préféré ».

Tout est lu dans le code ; aucun calcul n'a été lancé. Le réajustement est lu sur `feat/edt-09-e7c` (`082d36e74`), qui n'est pas sur `main`.

## 1. Objet et critère de « terminé »

1. À la génération, un vœu donné pour une petite partie de la période ne pèse plus sur toute la période.
2. Au réajustement, un créneau préféré passe avant un autre, à déplacement égal.
3. Le planificateur voit les séances posées sur un créneau « à éviter », sans que ce soit une erreur.
4. Quand un enseignant change ses disponibilités après la publication, le planificateur l'apprend, voit les séances touchées et peut réajuster. **Un emploi du temps publié ne change jamais sans une personne.**

## 2. Ce qui existe

| Ce que l'enseignant déclare | Génération (`main`) | Réajustement du studio (E7) | Onglet Problèmes (P2) |
|---|---|---|---|
| Indisponible | interdit si toute la période est couverte ; sinon les dates touchées sont sautées | place refusée | signalé, bloquant |
| À éviter | coûte 3 | second choix : pris si aucune place sans réserve n'existe | **ignoré** |
| Préféré | rapporte 1 | **pas lu** | sans objet |
| Rien, vacataire | jamais placé | place refusée | signalé |

| Fait | Source |
|---|---|
| Traduction des déclarations pour le moteur | `backend/services/generation/timefold/probleme.js:216-244` |
| Dates d'un créneau bloqué sautées au déploiement | `backend/services/generation/timefold/deploiement.js:14` |
| Poids des vœux ; l'école peut les régler dans son profil | `PreferencesEmploiDuTemps.java:55-56` ; catalogue `14-preferences.json` |
| Le noyau de production lit les deux vœux | `solver/…/noyau/Calendrier.java:47-95` |
| Une place sans réserve d'abord, à défaut « possible, mais… » | `shared/planning/reajustement/chaine.js`, `chercherPlace` (E7) |
| Places essayées par déplacement croissant : jours, minutes, salle | `shared/planning/reajustement/places.js`, `placesDe` (E7) |
| « À éviter » écarté de la liste des problèmes | `backend/services/planification/problemes/seances.js:12` (P2) |
| Une déclaration n'écrit que sa ligne : ni calcul des séances touchées, ni message | `backend/controllers/disponibiliteController.js:44` ; de même `POST /disponibilites/lot` (#730) |
| Une **absence** prévient déjà l'administration, avec le nombre de séances à traiter | `backend/services/planning/imprevus.js`, `declarerAbsence` |

**Les poids 3 et 1.** Un créneau à éviter pèse trois fois plus qu'un créneau préféré, et tous deux moins qu'un trou dans la journée (5) ou qu'un changement de campus (10). Un vœu départage donc deux bonnes solutions ; il n'en impose pas une mauvaise. Cette étude ne propose pas de changer ces poids : il faudrait d'abord une mesure, et MOT-14 est en pause.

### Le vœu daté : un défaut

Le moteur calcule **une semaine type**, répétée sur toute la période. Pour chaque créneau, `probleme.js:241` prend le premier vœu trouvé qui **touche** la période, sans regarder sa durée :

- « à éviter en septembre » pèse aussi d'octobre à janvier ;
- « à éviter » en septembre et « préféré » ensuite, sur le même créneau : le premier rendu par la base l'emporte, et cet ordre n'est pas garanti.

Une indisponibilité, elle, ne bloque la semaine type que si elle couvre toute la période (ligne 236) : les deux règles ne se ressemblent pas. **Aucun test ne porte sur les vœux à la génération.** C'est un défaut, à corriger à part.

### Le vacataire disponible sur une partie de la période : un second défaut

Relevé par la coordination le 28 déc., vérifié dans le code. `probleme.js:233` ouvre au vacataire tout créneau dont une déclaration **touche** la période. Disponible en septembre seulement, il reçoit donc une place dans la semaine type entière. Au déploiement, chaque date est revalidée (`deploiement.js`) : d'octobre à janvier, les séances sont refusées et sautées. Le rapport dit ensuite que l'enseignement est incomplet et combien d'heures manquent ; **rien ne l'annonce avant le calcul**, et le moteur a pu choisir ce créneau alors qu'un autre, déclaré pour toute la période, était libre.

## 3. Questions au chef

| N° | Question | Proposition | Réponse | Lot |
|---|---|---|---|---|
| 1 | La semaine type est la même toute la période. Quand un vœu daté compte-t-il ? | s'il couvre au moins la moitié de la période. Plus court, il ne pèse pas sur la génération, mais reste visible à ses dates dans le studio | **oui** | V1 |
| 2 | Au réajustement, quand le créneau préféré passe-t-il devant ? | quand il demande de déplacer la séance d'autant de jours que les autres. On ne déplace pas une séance plus loin pour un vœu | **oui** | V2 |
| 3 | Comment montrer une séance sur un créneau « à éviter » ? | une ligne « À savoir », en bas de la liste, jamais comme une erreur | **oui** | V3 |
| 4 | Qui prévenir quand un enseignant change ses disponibilités, et comment ? | les personnes qui gèrent le planning ; un seul message par envoi, seulement si des séances à venir sont touchées, avec leur nombre | **oui** | V4 |
| 5 | Quand le faire ? | V1 seul, dès qu'une session est libre : c'est un défaut et il ne dépend de rien. Le reste après l'application mobile et la fusion du réajustement | **oui** | tout |
| 6 | Un vacataire n'est disponible qu'une partie de la période : que fait la génération ? | elle prend d'abord ses créneaux dont les dates suffisent à donner toutes les heures. S'il n'en a pas assez, elle place les séances possibles et annonce, **avant le calcul**, que des heures risquent de manquer | **oui** | V1 bis |

## 4. Solution

```mermaid
sequenceDiagram
    actor E as Enseignant
    participant S as Serveur
    actor P as Planificateur
    participant D as Studio
    E->>S: déclare plusieurs créneaux (un envoi)
    S->>S: écrit les déclarations
    S->>S: compte ses séances à venir sur ces créneaux et ces dates
    alt aucune séance touchée
        S-->>E: enregistré
    else des séances touchées
        S-->>E: enregistré, le planning n'a pas changé
        S-->>P: « 3 séances à revoir »
        P->>D: ouvre Problèmes, à la semaine de la première
        P->>D: Réajuster
        D-->>P: propositions, rien n'est écrit
        P->>S: Appliquer, puis Publier
    end
```

**V1 · Vœu daté (génération).** Une fonction pure rend le vœu d'un créneau : la part de la période couverte par « à éviter », celle par « préféré ». Moins de la moitié : pas de vœu. Les deux à égalité : « à éviter » l'emporte, car il pèse déjà plus. Des déclarations qui se suivent s'additionnent, sans compter deux fois un jour. Le contrat du moteur et ses poids ne changent pas. Les vœux trop courts sont comptés dans le rapport : « 2 vœux de courte durée non pris en compte ».

**V1 bis · Vacataire (question 6).** Pour chaque créneau déclaré en partie, une fonction pure compte les dates où il est libre et les compare aux séances que demande son enseignement le plus long. Assez : créneau ouvert. Trop peu : créneau **fermé** si les autres suffisent à ses séances de la semaine ; sinon il reste ouvert, avec un avertissement avant le calcul. Le contrat du moteur ne change pas : il reçoit une indisponibilité par enseignant et par créneau, pas par enseignement.

L'avertissement se lit à deux endroits : dans « Préparer le semestre », à l'étape des disponibilités, donc avant de lancer la génération ; puis dans « À corriger » du rapport. Les dates où l'enseignant s'est dit indisponible sont retirées du compte ; les jours fériés ne le sont pas. Un créneau où une séance est déjà en place ne se ferme jamais.

*Ce que cette règle simple perd* : un créneau trop court pour le module le plus long se ferme aussi pour un module court du même vacataire ; et un créneau fermé peut manquer si les autres sont pris par un groupe ou une salle. Ces deux cas se lisent dans le rapport. Une règle exacte, enseignement par enseignement, demanderait de changer le contrat du moteur : hors d'un lot S.

**V2 · « Préféré » au réajustement.** Une clé de plus dans l'ordre des places, juste après l'écart en jours : créneau préféré à cette date, avant l'écart en minutes. Le vœu se lit dans les déclarations déjà présentes dans le jeu de la semaine : ni requête, ni évaluation de plus, donc le plafond de 800 évaluations tient. Pour une séance à plusieurs enseignants, le créneau est préféré si l'un le préfère et si aucun ne l'évite. « À éviter » reste le second choix d'aujourd'hui.

**V3 · « À éviter » dans Problèmes.** `voeu_eviter` quitte la liste des codes ignorés et entre dans une section non bloquante, une ligne par enseignant. Elle est nominative : elle demande le droit `disponibilites.lire`, comme les disponibilités manquantes. Elle ne s'ajoute pas au compte des problèmes à régler.

**V4 · Prévenir.** Après l'écriture, hors de la transaction, le serveur compte les séances à venir de l'enseignant sur les créneaux et les dates déclarés.

- Créneau devenu **indisponible** : séances « à revoir ». Devenu **à éviter** : elles sont dites à part, « à savoir ». « Préféré » ne prévient personne.
- Suppression ou changement d'une déclaration d'un **vacataire** : même calcul, puisqu'il n'est libre que là où il a déclaré.
- Destinataires : les comptes qui ont le droit de modifier le planning, dans leur portée. Aujourd'hui, seule existe `notifierAdministrateurs` ; le choix par droit est à écrire.
- Le message donne le nom et le nombre de séances, **jamais la raison** de l'indisponibilité.
- Une absence garde son propre message : pas de doublon.
- L'échec du message n'annule pas la déclaration : la liste des Problèmes, calculée à l'ouverture, reste juste.

L'enseignant lit : « Enregistré. Votre emploi du temps publié ne change pas tout seul. »

## 5. Lots et fichiers

| Lot | Contenu | Taille | Dépend de |
|---|---|---|---|
| **V1** | `backend/services/generation/timefold/voeux.js` (créé, 60 lignes), `probleme.js`, `rapport.js` | S | rien |
| **V2** | `shared/planning/reajustement/places.js` | S | fusion d'E7 |
| **V3** | `backend/services/planification/problemes/{seances,sections}.js`, textes du studio | S | fusion de P2 |
| **V4** | `backend/services/enseignants/seancesTouchees.js` (créé, 120 lignes), `disponibilites.js`, `disponibiliteController.js`, un service de destinataires par droit | M | #730 ; V3 pour le lien |

Aucune migration : tout se lit dans `Disponibilites` et `Affectations`.

## 6. Sécurité et exigences

- **Portée** : un planificateur limité à une filière n'est prévenu que des séances de cette filière.
- **Données personnelles** : la raison d'une indisponibilité ne sort ni dans un message, ni dans le jeu du navigateur ; le vœu n'est montré qu'à qui a déjà le droit de lire les disponibilités.
- **Isolation** : lecture et message dans la base de l'école du compte.
- **Aucune écriture automatique** : ni séance, ni publication. C'est déjà la règle d'IAG-02 (« un réajustement ne part jamais sans le geste d'une personne »).
- **Contextes (EP-18)** : A, l'administration peut déclarer à la place d'un enseignant sans appareil, le message part de même ; B, aucun poids ajouté à l'envoi ; C, sans objet, rien n'est projeté.

**Études** : [registre](../../etude-marche/14-reprendre-et-depasser.md), étude de nOS (réarrangement local, problèmes avec leur action) : appliquée par EDT-09, que cette étude complète. Public servi d'abord : le supérieur ; la règle vaut aussi pour un collège ou un lycée.

## 7. Tests

- **V1** : vœu sur toute la période, sur la moitié, sur un jour de moins ; deux déclarations qui se suivent, qui se chevauchent ; « à éviter » puis « préféré », dans les deux ordres de la base ; vacataire disponible avec vœu ; indisponibilité inchangée. Le test « septembre seulement » doit échouer avant le correctif.
- **V1 bis** : vacataire libre en septembre seulement, avec un autre créneau complet : le créneau partiel n'est pas pris, aucune date sautée ; sans autre créneau : séances de septembre placées et avertissement avant le calcul, jamais en silence ; dates suffisantes pour un module court : créneau ouvert ; permanent inchangé.
- **V2** : créneau préféré plus tard le même jour, choisi ; préféré un autre jour, plus loin, non choisi ; deux enseignants d'avis contraires ; nombre d'évaluations inchangé.
- **V3** : section présente avec le droit, absente sans lui ; total des problèmes inchangé.
- **V4** : un message pour un envoi de 100 créneaux ; aucun si rien n'est touché ; séances passées, annulées ou d'une autre période ignorées ; portée ; deux écoles ; message en échec, déclaration gardée ; aucune séance modifiée, comptée avant et après.

## 8. Risques

| Risque | Parade |
|---|---|
| V1 change le résultat d'une génération relancée | seulement là où un vœu est daté ; les séances déjà posées ne bougent pas |
| trop de messages | un par envoi, et seulement si des séances sont touchées |
| un vœu pris pour un droit | les textes disent « si possible » |

Retour arrière : chaque lot s'annule seul, sans effet sur les données.

## 9. Hors périmètre

Changer les poids ou le moteur (MOT-14 en pause) ; une semaine type différente selon les mois ; un réajustement qui part tout seul ; l'envoi de plusieurs jours depuis le site.
