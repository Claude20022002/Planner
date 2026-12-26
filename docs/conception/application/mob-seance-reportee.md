# MOB · Une séance se dit « Reportée » et n'apparaît qu'une fois : plan court (correctif)

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · demande du chef, 26 déc. 2026, essai sur iPhone |
| Branche | `fix/mob-seance-reportee`, depuis `origin/main` `a613c75a` |
| Rédigé par | session Claude « MOB-20 N1 », le 2026-12-26 |
| **Validé** | visé par la coordination de Cursor le 26 déc. 2026 (`c800cb29`, correctif S, sans migration) ; réponses et conditions au § 9 |

Tout ce qui suit est lu dans le code. Rien n'a été lancé, ni test ni base.

## 1. Critère de « terminé »

1. Après une régénération ou un changement de version, l'étudiant et l'enseignant ne voient plus l'ancienne séance à côté de la nouvelle.
2. Une séance retirée par l'administration reste visible : une seule carte, à sa place, grisée, marquée « Reportée » (« Rescheduled »), ni barrée ni rouge.
3. Le lecteur d'écran dit « Reportée » sur la carte comme dans la grille.

## 2. Distinguer une séance remplacée d'une vraie annulation

### Les chemins qui écrivent `annule`

| Chemin | Écriture | Ligne d'historique | Nature |
|---|---|---|---|
| Régénération, `generation/timefold/deploiement.js:53` | en masse, séances générées et actives, à partir de la date de début du déploiement | non | remplacée |
| Changement ou retour de version, `generation/SnapshotService.js:50` | en masse, séances générées des autres versions, **tous statuts et toutes dates** | non | remplacée |
| Annulation à la main, `PUT /affectations/:id` | `enregistrerSeance` | oui | vraie |
| Imprévu, journée annulée, `planning/imprevus.js:185` | `enregistrerSeance` | oui | vraie |
| Départ d'un enseignant, `desactivation/desactivation.js:35` | `enregistrerSeance` | oui | vraie |
| Studio, `planning/studio/lots.js` | déplace, change la salle ou l'enseignant ; n'annule jamais | oui (`modification`) | sans objet |
| Suppression, `planning/seances.js`, `supprimerSeance` | la ligne est effacée | effacée avec elle | n'apparaît plus, comme aujourd'hui |

### La règle

Une séance rendue `annule` est **remplacée**, donc retirée de la réponse, si ces deux conditions sont vraies :

- elle est générée (`is_generated`). Les deux écritures en masse ne touchent que celles-là ; une séance saisie à la main reste donc toujours visible, même sans historique ;
- sa **dernière** ligne d'historique ne laisse pas la séance à `annule` (`nouveaux_donnees.statut`), ou elle n'a pas d'historique.

On lit le statut laissé, et non l'action `annulation`, pour deux raisons : annuler une séance déjà « à reprogrammer » s'écrit `modification`, et une séance annulée puis rétablie à la main garde une vieille ligne `annulation`.

### Avec la version publiée

La règle s'applique **après** la version publiée. Une régénération non publiée laisse à l'étudiant l'ancienne séance, active, telle que publiée : elle n'est pas `annule`, donc rien ne change. L'enseignant voit le travail en cours des mois non publiés : la règle y retire aussi les remplacées.

### Une version antérieure remise en service

- **Cas courant** (V1, puis V2, puis retour à V1) : les séances de V2 passent à `annule` sans historique, elles sont retirées ; celles de V1 redeviennent `planifie`.
- **Cas limite** : une séance de V1 annulée par l'administration, rétablie en masse par un retour à V1, puis remplacée par un nouveau passage à V2. Sa dernière ligne d'historique dit encore `annule` : elle reste visible, « Reportée ». J'ai écarté la comparaison avec `updatedAt`, qui cacherait de vraies annulations : le lien de visio et le regroupement d'enseignements changent aussi cette date. La question 3 évite le doublon au même horaire.

## 3. Questions à la coordination

| N° | Question | Proposition |
|---|---|---|
| 1 | `mobile/src/seance/InfosSeance.jsx` barre la date et l'heure d'une séance annulée dans la fiche. Il n'est pas dans les fichiers permis. Puis-je le modifier ? | **Oui**, sinon la fiche reste barrée. J'y retire la barre, et le lien de visio se cache aussi pour `a_reprogrammer`. |
| 2 | L'agenda de l'étudiant (`calendrier/ics.js`) appelle le même service que `/moi`. Filtrer dans le service changerait l'agenda, réservé au chef. Puis-je ajouter une option, passée par la route `/moi` dans `backend/routes/emploiDuTempsRoutes.js` (une ligne, hors des fichiers permis) ? | **Oui** : l'agenda ne bouge pas. Il garde donc ses « Annulé : … » en double, à traiter à part. |
| 3 | Une séance vraiment annulée, puis une régénération qui replace le même enseignement le même jour à la même heure : la carte grisée et la nouvelle se côtoient. Faut-il retirer la carte grisée ? | **Oui**, dans ce seul cas : même enseignement, même date, même heure de début, et une séance active dans la réponse. À un autre horaire, les deux restent, car le report est réel. |

**À savoir, le site change aussi.** Le constat de la mission dit que les routes du site écartent les `annule`. Ce n'est pas le cas de `/moi`, que lisent le tableau de bord et l'emploi du temps de l'étudiant sur le site (`frontend/src/utils/mesSeances.js`). Le doublon y disparaît donc aussi. Le mot « Annulée » du site, lui, ne change pas.

## 4. La correction

**Serveur.** Un fichier nouveau, `services/planning/seancesRemplacees.js`, porte la règle du § 2 (et celle de la question 3). `monEmploiDuTemps.js` l'appelle si l'option est donnée, `edtEnseignant.js` toujours, car seule la route du téléphone s'en sert. L'historique est lu en une requête groupée sur une colonne indexée, seulement s'il y a une séance à trancher. Aucune donnée n'est modifiée.

**Téléphone.** `annule` et `a_reprogrammer` ont le même aspect, décidé par une fonction commune, `nAPasLieu`, dans `semaine/lieu.js`.

| Endroit | Aujourd'hui | Après |
|---|---|---|
| Carte (`CarteSeance` : liste, détail du jour, accueil) | barrée, pastille rouge « Annulée » ; `a_reprogrammer` : pastille orange | teinte grise, texte atténué, pastille neutre « Reportée » |
| Grille (`GrilleSemaine`) | bloc rouge pâle, barré, sans mention ; étiquette sans l'état | bloc gris, mention « Reportée » à la place de la salle et du type ; l'étiquette dit l'état des trois statuts, `reporte` compris |
| Mois (`VueMois`, `mois.js`) | point rouge, qui l'emporte sur les autres séances du même cours | point gris ; une séance du même cours qui a lieu ce jour-là l'emporte |
| Fiche (`EnteteSeance`, `InfosSeance`) | titre, date et heure barrés, bandeau rouge | rien de barré, bandeau neutre |
| « En cours » (`estEnCours`) | possible pour `a_reprogrammer` | jamais pour une séance reportée sans date |

Le gris vient des couleurs déjà en place (`lettreAttenuee`, `fond`), sans toucher à `theme.js` ni à la charte. La grille n'emploie plus l'opacité à 55 %, qui affaiblissait le contraste du texte. Dans un bloc très étroit, « Rescheduled » peut finir par « … » ; l'étiquette lue reste entière.

**Textes** (`mobile/src/i18n.js`, statuts et `fiche`) :

| Clé | Français | Anglais |
|---|---|---|
| `status.annule`, `status.a_reprogrammer` | Reportée | Rescheduled |
| `fiche.annuleeTexte`, `fiche.aReprogrammerTexte` | Cette séance est reportée. Sa nouvelle date vous sera communiquée. | This session has been rescheduled. You will be told its new date. |

**Inchangé, au chef** : `reporte` (carte normale à sa nouvelle date) et le mot « Annulée » du site, des notifications, des courriels et de l'agenda. D'ici sa réponse, une alerte peut dire « Séance annulée » pour une carte « Reportée ».

## 5. Fichiers

| Fichier | Créé / modifié |
|---|---|
| `backend/services/planning/seancesRemplacees.js` | créé, environ 50 lignes |
| `backend/services/planning/monEmploiDuTemps.js`, `edtEnseignant.js` | modifiés |
| `backend/routes/emploiDuTempsRoutes.js` | une ligne, **si question 2 acceptée** |
| `backend/tests/integration/seancesRemplacees.test.js` | créé |
| `mobile/src/semaine/` : `lieu.js`, `mois.js`, `CarteSeance.jsx`, `GrilleSemaine.jsx`, `VueMois.jsx` | modifiés |
| `mobile/src/seance/EnteteSeance.jsx` | modifié |
| `mobile/src/seance/InfosSeance.jsx` | modifié, **si question 1 acceptée** |
| `mobile/src/i18n.js` | modifié (statuts et `fiche`) |
| `mobile/__tests__/seance-reportee.test.js` | créé ; `planning-vues.test.js` complété |
| `docs/plan/modules/MOB-application.md`, fiche de session | une ligne, une fiche |

## 6. Tests

Chaque test est écrit d'abord et vu échouer. Ceux du serveur ont besoin de la base : ils attendent le signal de la coordination ou la CI.

- **Serveur** : une régénération publiée ne laisse que la nouvelle séance, pour l'étudiant et pour l'enseignant ; un retour à une version antérieure aussi, par le vrai `SnapshotService` ; une régénération non publiée ne change rien pour l'étudiant ; une annulation à la main, par imprévu et par départ reste visible ; une séance annulée, rétablie à la main puis remplacée est retirée ; l'agenda est inchangé ; le cas de la question 3.
- **Tests existants** : `monEdt.test.js` et `edtEnseignant.test.js` créent des séances annulées non générées et sans historique. Elles restent visibles : ces tests ne changent pas.
- **Téléphone** : carte, grille et fiche en « Reportée », sans `line-through` ni couleur `annule`, dans les deux langues ; l'étiquette du bloc dit l'état ; le point du mois. Puis les sept suites de règles d'interface et `verifier-neutre`.
- **À l'œil** : grille à 320 dp et texte à 200 %, clair et sombre, à la prochaine recette.

## 7. Risques

- **Copie hors ligne** : le téléphone garde les doublons jusqu'à sa prochaine lecture en ligne.
- **Mois publié dans l'ancien format**, sans statut sur la ligne : après une régénération non publiée, l'ancienne séance, dite « Annulée » aujourd'hui, disparaîtrait jusqu'à la publication suivante.
- **Requêtes** : `/moi` en fait une de plus quand il y a une séance à trancher. Le banc la limite à 11 ; à mesurer.
- **Retour arrière** : annuler le commit suffit.

## 8. Vu en lisant, hors de ce correctif

`SnapshotService.activateSnapshot` ne filtre ni le statut ni la date. Remettre une version en service rend `planifie` toutes ses séances, y compris celles que l'administration avait annulées, reportées ou qui ont eu lieu. Il passe aussi à `annule` les séances déjà tenues des autres versions. Je propose un correctif à part.

## 9. Visa de la coordination, 26 déc. 2026

**Réponses** : question 1, oui, lien de visio caché compris ; question 2, oui, une ligne dans la route, option éteinte par défaut, et un test prouve que l'agenda ne change pas ; question 3, oui, dans ce seul cas.

**Conditions** :

1. L'historique se lit en une seule requête, avec les seules colonnes utiles, pour les seules séances annulées et générées de la réponse. Le nombre de requêtes de `/moi` se mesure face au banc (11).
2. Le contraste AA du texte atténué sur fond gris est prouvé par un test, en clair et en sombre.
3. Une carte « Reportée » s'ouvre toujours au toucher, et les actions de l'enseignant n'ont rien de nouveau pour elle.
4. Le bilan du nombre de séances du mois ne change pas.
5. Le cas limite du § 2 est repris tel quel dans la fiche de session.

Les tests d'intégration du serveur attendent le signal de la coordination ou la CI. Le défaut du § 8 est transmis à la coordination de VS Code ; il n'est pas corrigé ici.
