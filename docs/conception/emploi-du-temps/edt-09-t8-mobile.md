# EDT-09 · Avenant 2 · Lot T8 mobile : « Mes disponibilités · <campagne> » sur le téléphone

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · EDT-09, avenant 2 ([edt-09-avenant-videos.md](edt-09-avenant-videos.md), branche `etude/edt-09-avenant-videos`, `44398d58`), § 5.4 et § 12 (lot T8) ; partie mobile, équipe de Cursor · touche [MOB](../../plan/modules/MOB-application.md) |
| Branche | `etude/edt-09-t8-mobile-plan` (ce plan), puis `feat/edt-09-t8-mobile` (code), depuis `origin/main` (`9af441bb`) |
| Fiche de mission | `docs/plan/missions/edt-09-t8-mobile-campagne.md` (branche `doc/coordination-cursor-2026-12-24`, `778d5fdc`) |
| Rédigé par | Claude (session de Cursor), le 25 déc. 2026 |
| Taille | M · aucune migration côté mobile · aucune route écrite ici (le serveur est à T6) |
| Dépend de | **T6** (routes sur `main`) ; **T8 web** (textes, états, refus) ; **MOB-23 lot 2** (onglet Disponibilités, `feat/mob-23-l2-mon-service`) |
| **Validé** | **par la coordination de Cursor, le 25 déc. 2026 vers 12 h 05**, sur `7b96cb40`, avec une réserve : le contrat du § 4 n'est qu'une proposition, **T6 le fixe** ; le plan se recale sur T6 et sur T8 web avant tout code. Q1 autorisée ; Q2 oui, ligne posée après la fusion de L1, par accord ; Q3 et Q9 à trancher par T6 (et T8 web) ; Q4 à Q8, Q10, Q11 retenues. Aucun code avant que les routes de T6 soient sur `main` |

## 1. Objet et critère de « terminé »

L'enseignant (vacataire ou permanent) reçoit une campagne de disponibilités lancée par le planificateur, et y répond depuis le téléphone, sur le même service que le site (avenant 2, § 5.4).

Terminé quand, sur le compte enseignant de la démo, à l'émulateur, avec une campagne lancée sur le serveur de test :

- la notification, l'alerte de la liste ou l'onglet Disponibilités ouvrent « Mes disponibilités · <campagne> » ;
- la semaine type s'affiche ; un toucher fait passer un créneau de disponible à indisponible, puis à préféré, puis de nouveau à disponible ;
- le motif est facultatif ; la date limite est visible ; le bouton dit « Envoyer » ou « Mettre à jour » selon l'état de la réponse et le réglage ;
- après la date limite, ou en mode « une seule réponse » une fois envoyée, l'écran est en lecture et propose « Demander une modification » ;
- hors réseau, l'écran le dit et rien ne part ;
- textes en français et en anglais ; tests Jest ; captures à 320 dp et à 200 %, et TalkBack sur la liste des créneaux.

## 2. Ce qui existe (lu le 25 déc.)

| Besoin | Où | Ce qu'on reprend |
|---|---|---|
| Ouvrir un écran depuis une notification | `mobile/src/app/_layout.jsx` (`addNotificationResponseReceivedListener` → `ecranDeLien(data.lien)`) et `mobile/src/alertes/liens.js` (liste blanche de liens) | **un motif de lien en plus** dans `liens.js` (Q1) ; rien dans `_layout.jsx` |
| Ouvrir depuis la liste des alertes | `mobile/src/app/alertes.jsx` (`alerteOuvrable`, même `ecranDeLien`) | rien : vient avec le motif de `liens.js` |
| Onglet Disponibilités | MOB-23 lot 2 : **plan visé seulement**, pas de code (`PartieDisponibilites.jsx` à venir dans `enseignant/service/`) | un bandeau exporté par ce lot, posé par L1 (une ligne, Q2) |
| Déclarations d'aujourd'hui | `backend/routes/disponibiliteRoutes.js` : `disponible` + `preference` (`neutre`, `prefere`, `eviter`) + `raison_indisponibilite`, par créneau et période | les trois états de la campagne s'y lisent : disponible = `disponible` et `neutre` ; préféré = `disponible` et `prefere` ; indisponible = non `disponible`. Le téléphone n'écrit **pas** ces routes : il passe par celles de T6 |
| Conventions de l'enseignant | `mobile/src/enseignant/seance/` : `api.js` sur `planner()` (`api/client.js`, `ErreurApi` avec `statut` et `code`, `RESEAU` hors ligne) ; `textes.js` fr et en, choisis par la langue, sans `i18n.js` ; écrans qui gardent la saisie en cas d'échec, ignorent une réponse arrivée trop tard, et annoncent le reçu | les mêmes, à l'identique |
| Pièces d'interface | `ui/EtatLecture`, `ui/Appui`, `ui/ErreurAction`, `ui/annoncer`, `ui/PastilleStatut`, `formulaire/BoutonEnvoi`, `formulaire/ChampTexte`, `expo-network` (`useNetworkState`) | toutes, sans en créer de commune |

## 3. Écrans et états

### 3.1 « Mes disponibilités · <campagne> » (`/campagne/<id>`)

De haut en bas, en une colonne qui défile :

1. **En-tête** : retour ; titre « Mes disponibilités · Disponibilités · semestre 2 » (sur deux lignes au besoin) ; dessous, la période (« du 2 févr. au 12 juin ») et **la date limite** en mot et en date (« À rendre avant le vendredi 16 janvier »).
2. **Ligne d'état** : « Pas encore envoyée », « Envoyée le 10 janv. · modifiable jusqu'au 16 janv. », « Envoyée le 10 janv. · lecture seule », « Demande de modification envoyée le 18 janv. · en attente », « Campagne close ». Toujours en mot, jamais par la couleur seule.
3. **Aide** d'une ligne : « Touchez un créneau pour changer son état : disponible, indisponible, préféré. »
4. **Créneaux de la semaine type, groupés par jour** : un titre par jour (« Lundi »), puis une ligne par créneau, de 48 dp au moins : l'heure (« 08:00–10:00 ») à gauche, à droite une **pastille icône et mot** (coche « Disponible », croix « Indisponible », étoile « Préféré »). Un toucher fait tourner l'état dans cet ordre. Dessous le titre du jour, un compte (« 3 disponibles, 1 préféré ») en texte atténué. Pas de tableau à deux entrées : à 320 dp, une liste par jour se lit et se touche mieux, et TalkBack la parcourt dans l'ordre.
5. **Plafond d'heures souhaité** (champ numérique facultatif), seulement si la campagne le demande (Q5).
6. **Motif** (champ facultatif, plusieurs lignes), avec l'aide « Pas de nom d'étudiant ».
7. **Action** : « Envoyer » (première réponse) ou « Mettre à jour » (réponse déjà envoyée, encore modifiable). En lecture seule, à la place : « Demander une modification ». Sous le bouton, la raison quand il est inactif (« Rien n'a changé depuis l'envoi »).

### 3.2 États de l'écran

| État | Ce qu'on voit | Actions |
|---|---|---|
| Chargement | squelette (`EtatLecture etat="chargement"`) | — |
| Hors ligne à l'ouverture | « Pas de connexion. Vos disponibilités s'afficheront une fois en ligne. » | Réessayer ; aucune copie gardée (Q7) |
| Échec de lecture | phrase générale | Réessayer |
| Introuvable (404 : campagne d'essai, close et effacée, ou non adressée) | « Cette campagne n'est pas ou plus ouverte pour vous. » | Retour |
| **À remplir** (sans réponse, avant la date) | créneaux préremplis par le serveur (Q3), modifiables | Envoyer |
| **Envoyée, modifiable** (`modifiable`, avant la date) | créneaux de la réponse, modifiables | Mettre à jour (actif dès qu'un créneau, le motif ou le plafond change) |
| **Lecture seule** (après la date ; ou `unique` / `sur_demande` une fois envoyée) | créneaux non touchables, état lu en mot | Demander une modification |
| **Demande en cours** | lecture seule ; « Demande envoyée le … · en attente de réponse » | aucune |
| Demande acceptée | le serveur rouvre la réponse : retour à « Envoyée, modifiable » | Mettre à jour |
| Hors ligne en cours d'édition | bandeau « Pas de connexion » ; la saisie reste à l'écran ; le bouton dit pourquoi il ne part pas | aucune écriture |
| Envoi refusé | le message du serveur (§ 4.3) ; la saisie reste ; un 409 relit la campagne et passe en lecture seule | selon l'état relu |

**Le téléphone ne décide pas de ces états** : il lit `droits` dans la réponse du serveur (§ 4.2). La date limite, le fuseau et le mode de réponse sont appliqués par T6 ; l'écran n'en refait pas le calcul, sauf pour le texte de la ligne d'état.

### 3.3 « Demander une modification »

Une feuille sous l'écran : rappel de la campagne et de la date d'envoi, **motif** (Q4), « Envoyer la demande ». Reçu annoncé (« Demande envoyée. Le planificateur vous répondra dans Planner. »), puis l'écran se relit et passe à « Demande en cours ». Un 409 (« demande déjà en cours ») affiche cet état sans nouvel envoi, comme `DemanderReport.jsx`.

### 3.4 Quitter avec des changements non envoyés

Retour avec une saisie non envoyée : confirmation `ui/confirmer.js` (« Quitter sans envoyer ? Vos changements ne seront pas gardés. » ; « Rester » / « Quitter »). Rien n'est gardé sur le téléphone (Q6).

### 3.5 Entrées

| Entrée | Chemin | Fichier qui change |
|---|---|---|
| Notification push touchée | lien de T6 `/disponibilites/campagnes/<id>` → `/campagne/<id>` | `mobile/src/alertes/liens.js` : un motif (Q1) |
| Alerte de la liste des alertes | même lien, même motif | — |
| Onglet Disponibilités (MOB-23 L1) | **bandeau des campagnes ouvertes**, en tête de l'onglet : une carte par campagne (« Disponibilités · semestre 2 · à rendre avant le 16 janv. · Pas encore envoyée »), qui ouvre `/campagne/<id>` ; rien si aucune campagne ; rien hors ligne (l'onglet dit déjà qu'il est hors ligne) | `BandeauCampagnes.jsx` (ce lot) ; **une ligne** dans `PartieDisponibilites.jsx` (L1, Q2) |

## 4. Contrat attendu de T6 (proposition, à recaler sur le plan de T6)

Le mobile ne lit que ces routes. Elles ne prennent **jamais** l'identifiant de l'enseignant dans l'adresse : le serveur prend celui de la session, ce qui écarte la lecture de la réponse d'un autre (relevé de l'équipe 6 sur les routes des disponibilités).

### 4.1 Mes campagnes

`GET /api/campagnes-disponibilites/miennes` → 200, les campagnes **lancées** qui visent l'enseignant, sans les campagnes d'essai, date limite la plus proche d'abord :

```json
[{ "id": 12, "nom": "Disponibilités · semestre 2", "date_limite": "2027-01-16T23:59:00Z", "etat": "lancee",
   "reponse": { "etat": "sans_reponse", "envoyee_le": null } }]
```

Les campagnes closes depuis plus de N jours n'y sont pas (Q8).

### 4.2 Ma réponse

`GET /api/campagnes-disponibilites/:id/ma-reponse` → 200 :

```json
{
  "campagne": { "id": 12, "nom": "…", "date_debut_periode": "2027-02-02", "date_fin_periode": "2027-06-12",
                "date_limite": "2027-01-16T23:59:00Z", "mode_reponse": "modifiable", "etat": "lancee", "demande_plafond": true },
  "creneaux": [{ "id_creneau": 3, "jour": "lundi", "heure_debut": "08:00", "heure_fin": "10:00", "valeur": "disponible" }],
  "motif": null,
  "plafond_heures": null,
  "reponse": { "etat": "sans_reponse", "envoyee_le": null, "demande_le": null, "demande_etat": null },
  "droits": { "envoyer": true, "demander": false }
}
```

- `valeur` : `disponible`, `indisponible` ou `prefere`, **déjà préremplie** par le serveur (Q3).
- `droits.envoyer` : l'écran est modifiable ; le libellé du bouton vient de `reponse.etat` (`sans_reponse` → Envoyer, sinon Mettre à jour).
- `droits.demander` : « Demander une modification » est proposé.

### 4.3 Envoyer ou mettre à jour

`PUT /api/campagnes-disponibilites/:id/ma-reponse`, corps `{ "creneaux": [{ "id_creneau": 3, "valeur": "prefere" }, …], "motif": "…", "plafond_heures": 12 }` (tous les créneaux de la campagne, pas un écart) → 200, **la même forme que § 4.2**, relue.

### 4.4 Demander une modification

`POST /api/campagnes-disponibilites/:id/demande-modification`, corps `{ "motif": "…" }` → 201, la forme du § 4.2.

### 4.5 Refus que l'écran affiche

| Statut | Cas | Ce que fait l'écran |
|---|---|---|
| 400 | valeur inconnue, créneau hors campagne, motif trop long, plafond hors bornes | message du serveur (`error`) ; saisie gardée |
| 403 | rôle autre qu'enseignant | « Cette campagne n'est pas pour vous. » |
| 404 | campagne inexistante, d'essai, ou qui ne vise pas l'enseignant (T6 rend 404, pas 403, pour ne pas dire qu'elle existe) | état « Introuvable » |
| 409 `DATE_LIMITE_PASSEE` / `REPONSE_FERMEE` | la date est passée ou la réponse unique déjà envoyée, pendant que l'écran était ouvert | message, puis relecture : l'écran passe en lecture seule |
| 409 `DEMANDE_EN_COURS` | une demande attend déjà | état « Demande en cours » |
| 429 | trop de demandes | message du client commun |
| `RESEAU` | hors ligne ou délai dépassé | « Pas de connexion » ; rien n'est renvoyé seul |

### 4.6 Notification

T6 envoie à chaque enseignant visé, au lancement et aux rappels, une alerte dont le `lien` est `/disponibilites/campagnes/<id>` (la page du site de T8 web). Le téléphone traduit ce lien en `/campagne/<id>`.

## 5. Fichiers

| Fichier | Rôle |
|---|---|
| `mobile/src/enseignant/campagnes/api.js` (créé) | les quatre appels du § 4, sur `planner()` |
| `mobile/src/enseignant/campagnes/regles.js` (créé) | logique pure : ordre des trois états, groupement et tri par jour, compte par jour, « a changé », corps envoyé, état de l'écran d'après `droits` et `reponse`, ligne d'état, contrôle du plafond |
| `mobile/src/enseignant/campagnes/textes.js` (créé) | textes fr et en, choisis par la langue, comme `seance/textes.js` ; pas de clé dans `i18n.js` |
| `mobile/src/enseignant/campagnes/useCampagne.js` (créé) | lecture, relecture, envoi, réponse tardive ignorée, état réseau |
| `mobile/src/enseignant/campagnes/EnteteCampagne.jsx` (créé) | titre, période, date limite, ligne d'état |
| `mobile/src/enseignant/campagnes/ListeCreneaux.jsx`, `LigneCreneau.jsx` (créés) | jours et créneaux à trois états |
| `mobile/src/enseignant/campagnes/FeuilleDemande.jsx` (créé) | « Demander une modification » |
| `mobile/src/enseignant/campagnes/BandeauCampagnes.jsx` (créé) | cartes des campagnes ouvertes, pour l'onglet Disponibilités |
| `mobile/src/app/campagne/[id].jsx` (créé) | la route : assemble l'écran |
| `mobile/src/alertes/liens.js` | **un motif**, hors du périmètre de la fiche (Q1) |
| `mobile/src/enseignant/service/PartieDisponibilites.jsx` | **une ligne**, par L1 ou après sa fusion (Q2) |
| `mobile/__tests__/campagne-regles.test.js`, `campagne-ecran.test.js`, `campagne-bandeau.test.js` (créés) ; `liens.test.js` (un cas, Q1) | tests du § 6 |
| `docs/plan/modules/MOB-application.md` | sa ligne |

Chaque fichier sous 300 lignes, avec son commentaire de rôle. Ce lot ne touche ni `enseignant/service/` (hors la ligne de Q2), ni `mobile/src/semaine/`, ni `backend/`, ni `frontend/`.

## 6. Tests (Jest, `--runInBand`, hors Gradle et émulateur ; écrits au code, pas maintenant)

| Test | Ce qu'il prouve |
|---|---|
| `campagne-regles.test.js` | ordre disponible → indisponible → préféré → disponible ; groupement par jour dans l'ordre de la semaine, tri par heure ; compte par jour ; « a changé » faux sans changement ; corps envoyé : tous les créneaux, motif vide → `null` ; état de l'écran pour chaque couple (`droits`, `reponse.etat`) ; libellé Envoyer / Mettre à jour |
| `campagne-ecran.test.js` | la campagne s'affiche avec sa date limite ; un toucher change l'état lu par le lecteur d'écran ; Envoyer appelle `PUT` une fois, même touché deux fois ; Mettre à jour inactif sans changement ; lecture seule : lignes non touchables et « Demander une modification » ; 409 → relecture et lecture seule ; 404 → « Introuvable » ; hors ligne, rien ne part ; la saisie reste après un 400 |
| `campagne-bandeau.test.js` | une carte par campagne, avec l'état de la réponse ; rien sans campagne ; toucher ouvre `/campagne/<id>` |
| `liens.test.js` (un cas) | `/disponibilites/campagnes/12` → `/campagne/12` ; un id non numérique → `/alertes` |

Chaque nouveau test échoue sans le code, montré une fois dans la fiche de session.

## 7. Captures et recette

Au code, à l'émulateur, sous le verrou de tests du poste, sans donnée réelle (compte enseignant de la démo, campagne fictive « Disponibilités · semestre 2 ») :

- à 320 dp : à remplir, envoyée modifiable, lecture seule après la date, demande en cours, introuvable, hors ligne ; le bandeau dans l'onglet Disponibilités ;
- à 200 % de taille de texte : à remplir et lecture seule (le titre et la pastille passent à la ligne, rien n'est coupé) ;
- en anglais : à remplir ;
- **TalkBack** sur la liste des créneaux : chaque ligne se lit « Lundi, 08:00 à 10:00, disponible », avec l'indication « Touchez deux fois pour passer à indisponible » ; après le toucher, le nouvel état est lu ; en lecture seule, la ligne n'est plus un bouton.

## 8. Sécurité et données

- Aucun droit décidé par le téléphone : il suit `droits` et affiche les refus du serveur.
- Aucune donnée gardée sur le téléphone (ni cache, ni brouillon). Rien ne s'écrit hors ligne (MOB-16, réponse 5).
- Motif : « Pas de nom d'étudiant » dit à l'écran ; il n'est envoyé qu'au serveur, jamais à l'IA (avenant 2, § 13). Pas de mineur concerné.
- Routes sans identifiant d'enseignant dans l'adresse (§ 4) : à confirmer par l'équipe 6 à sa relecture de T6.

## 9. Interface (`regles-interface.md`, § 9)

| Question | Réponse |
|---|---|
| 1. Une action principale | Envoyer, ou Mettre à jour, ou Demander une modification : une seule à la fois |
| 2. Clavier, focus | ordre de lecture : en-tête, état, jours et créneaux, motif, bouton ; la feuille rend le focus au bouton qui l'a ouverte |
| 4. Pas la couleur seule | icône et mot sur chaque créneau ; état de la réponse en mot |
| 6. Autre voie que le glisser | aucun glisser : un toucher par créneau |
| 7. Annuler plutôt que confirmer | un toucher de plus revient à l'état de départ ; seule la sortie avec saisie non envoyée demande confirmation (Q6) |
| 8. Quatre états | vide (aucun créneau : « La semaine type de l'école n'a aucun créneau »), chargement, erreur, hors ligne, plus ceux du § 3.2 |
| 11. Attente | bouton occupé pendant l'envoi ; reçu annoncé |
| 12. 320 dp, 200 % | une colonne ; heure et pastille l'une sous l'autre si la place manque |
| 13. Droite à gauche | logique : l'heure au début, la pastille à la fin |

Cibles de 48 dp ; chaque bouton nommé avec son objet.

## 10. Questions, chacune avec sa proposition

| N° | Question | Proposition |
|---|---|---|
| Q1 | L'entrée par la notification et par la liste des alertes exige **un motif dans `mobile/src/alertes/liens.js`** et un cas dans `liens.test.js`, hors du périmètre de la fiche. | **L'autoriser**, une ligne et un cas : `/disponibilites/campagnes/<id>` (id numérique) → `/campagne/<id>`. Sans elle, la notification n'ouvre que la liste des alertes. |
| Q2 | Le lien depuis l'onglet Disponibilités : qui pose la ligne dans `PartieDisponibilites.jsx` ? | **Ce lot exporte `BandeauCampagnes.jsx`** ; L1 le pose s'il n'est pas fusionné au moment du code, sinon ce lot ajoute la ligne après sa fusion, par accord avec la session « MOB-23 mon service enseignant ». |
| Q3 | Une campagne remplace-t-elle les déclarations d'aujourd'hui ? (avenant 2, § 14, q. 3) | **Comme la proposition de l'avenant** : le serveur préremplit chaque créneau d'après les déclarations existantes de la période (`prefere` → préféré, `eviter` → disponible) ; un créneau sans déclaration est prérempli selon le statut (vacataire : indisponible ; permanent : disponible), comme le site. Le téléphone ne calcule rien. **À trancher par T6.** |
| Q4 | Motif de « Demander une modification » : obligatoire ? | **Oui, obligatoire** : le planificateur approuve sur ce motif (`demande_motif`) ; contrôle avant l'envoi, comme le refus d'un service et l'absence. |
| Q5 | Le plafond d'heures souhaité (étape 3 de la campagne) : l'enseignant le saisit-il sur le téléphone ? | **Oui, s'il est demandé** (`demande_plafond`) : champ numérique facultatif, entier de 1 à 40 (bornes à fixer par T6). |
| Q6 | Quitter avec une saisie non envoyée | **Confirmation** (« Quitter sans envoyer ? »), rien gardé sur le téléphone. |
| Q7 | Une copie de la campagne pour la lecture hors ligne ? | **Non**, comme MOB-23 L1 (Q7) : une copie d'hier pourrait montrer modifiable une réponse déjà close. |
| Q8 | Le bandeau montre-t-il les campagnes closes ? | **Non** : seulement les campagnes lancées non closes. Une campagne close se lit encore depuis l'alerte (lecture seule) tant que T6 la garde. |
| Q9 | Différence à l'écran entre `unique` et `sur_demande` : l'avenant donne aux deux « Demander une modification » après l'envoi. | **L'écran suit `droits`** et n'en fait pas la différence ; T6 et T8 web disent si `unique` propose la demande. La ligne d'état dit seulement « lecture seule ». |
| Q10 | Textes et refus : le plan de T8 web n'existe pas encore. | **Textes de ce plan provisoires** ; ils se recalent sur T8 web à son visa, avant le code. |
| Q11 | « Tout marquer disponible » par jour ou pour la semaine ? | **Non** : l'avenant ne le prévoit pas, et le préremplissage (Q3) le rend peu utile. À rouvrir si T8 web l'ajoute. |

## 11. Étapes

1. Visa de ce plan et de Q1 à Q11 par la coordination de Cursor : **fait le 25 déc. vers 12 h 05** (voir l'en-tête).
2. Attente : routes de T6 sur `main` et plan de T8 web visé ; recalage du § 4 et des textes (commit de plan seul, revisé si le contrat change).
3. Code sur `feat/edt-09-t8-mobile`, depuis `origin/main` : `regles.js` et ses tests, puis l'écran, puis la feuille, puis le bandeau et `liens.js`.
4. Jest en `--runInBand` quand Gradle ne tourne pas ; recette et captures à l'émulateur (§ 7).
5. Fiche de session, commits, message à la coordination.

## 12. Retour arrière

Retirer le motif de `liens.js` et la ligne du bandeau suffit : la route `/campagne/<id>` n'est plus atteinte, et aucun autre écran n'en dépend.
