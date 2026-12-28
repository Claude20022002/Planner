# MOB-23 · Déclarer ses disponibilités en une fois : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · demande du chef, 28 déc. 2026, pendant l'essai sur iPhone |
| Branche | `feat/mob-23-disponibilites-semaine`, depuis `origin/main` `c003fa528` |
| Rédigé par | session Claude « Recettes du téléphone », le 2026-12-28 |
| **Validé** | visé par la coordination de Cursor le 28 déc. 2026 (`eaeeb7447`), sous réserve de la question 1 ; le chef y a répondu le même jour : « oui pour montrer sans effacer » |

**Mots du chef** : « dans l'écran declarer une disponibilité pour le prof, il faut qu'il puisse choisir plusieurs jours à la fois, un moyen pour qu'il enregistre toute ses disponibilités sans faire d'allez retour d'écran jour par jour ».

Tout est lu dans le code. Rien n'a été lancé.

## Question au chef

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Un créneau est déjà déclaré, et le prof dit maintenant le contraire. Que fait l'application ? | elle montre la déclaration existante et **ne l'écrase jamais** ; le prof la supprime d'abord dans sa liste. Une **exception de quelques jours** n'est pas une contradiction : une semaine d'absence n'empêche pas de se déclarer disponible tout le semestre | **oui**, chef, 28 déc. : « oui pour montrer sans effacer » | levé |

## 1. Objet et critère de « terminé »

1. Sur un seul écran, le prof choisit plusieurs jours, coche les heures de chacun, et enregistre tout d'un appui.
2. L'enregistrement est entier ou nul : une coupure ne laisse jamais une moitié de semaine.
3. Un second envoi, voulu ou non, ne crée rien de plus.
4. Il reste une seule façon de déclarer : l'ancien écran, un créneau à la fois, disparaît.

## 2. Ce qui existe

| Élément | Constat |
|---|---|
| Écran | `mobile/src/app/service/disponibilite.jsx` : un jour, une heure, puis retour à la liste |
| Serveur | `POST /api/disponibilites` (`backend/routes/disponibiliteRoutes.js`) crée **une** déclaration. Pour un prof, le propriétaire vient de la session. Le contrôle des dates est dans la route |
| Table | `Disponibilites` : aucune unicité. Le même créneau peut être déclaré deux fois |
| Absence | `POST /api/imprevus/absences` écrit une indisponibilité sur **tous** les créneaux, pour les jours de l'absence (`backend/services/planning/imprevus.js`) |
| Planification | une indisponibilité l'emporte aux dates qu'elle couvre (`planning/enseignants.js`). La génération n'écarte un créneau que si l'indisponibilité couvre toute la période (`timefold/probleme.js`) |

**Conséquence.** Deux déclarations sur le même créneau peuvent vivre ensemble : « disponible au semestre » et « absent du 12 au 16 ». La règle « même créneau et dates qui se chevauchent » serait donc trop large. Après une semaine d'absence, un vacataire ne pourrait plus se déclarer sur aucun créneau.

## 3. Autres choix du plan

| Choix | Raison |
|---|---|
| Après l'enregistrement, on **reste sur l'écran** | un prof qui a deux vœux, ou deux périodes, enchaîne sans revenir en arrière. C'est la demande |
| Dates, disponible ou non, vœu ou raison : une fois pour tout l'envoi | c'est le cas courant ; un vœu différent se fait par un second envoi |
| Une route pour la liste, pas dix requêtes du téléphone | dix requêtes laisseraient une moitié de semaine après une coupure |

## 4. Solution

```mermaid
sequenceDiagram
    actor P as Prof
    participant E as Écran
    participant R as Route du lot
    participant B as Base de l'école
    P->>E: jours, heures, période
    E-->>P: « Enregistrer 12 créneaux »
    P->>E: appuie
    E->>R: 12 créneaux, une période, un état
    R->>R: contrôle la liste, les dates, les créneaux
    R->>B: ouvre la transaction, verrouille le compte du prof
    R->>B: relit ses déclarations de ces créneaux
    R->>B: crée celles qui manquent
    B-->>R: tout, ou rien
    R-->>E: 10 créées, 2 déjà déclarées
    E-->>P: message, créneaux marqués, saisie vidée
```

### 4.1 L'écran

De haut en bas :

1. **Du, au** : la période en cours, déjà remplie. **Je suis** : disponible ou indisponible. Puis le vœu, ou la raison.
2. **Jours** : tous les jours de la grille, en cases à cocher. On en coche autant qu'on veut.
3. **Un bloc par jour coché** : son nom, « Toute la journée », puis ses heures, une case chacune.
4. **« Mêmes heures pour tous les jours choisis »** : visible dès deux jours cochés et une heure cochée. Il recopie les heures du **premier jour qui en a**, dans l'ordre de la semaine, et le nom de ce jour est écrit sur le bouton : « Mêmes heures que lundi ».
5. **« Enregistrer 12 créneaux »** : le total est sur le bouton. Il est grisé à zéro, avec la raison écrite.

**« Mêmes heures » quand les jours diffèrent** : seules les heures identiques, début et fin, sont cochées. Pour le reste, une phrase sous le jour le dit : « Pas de créneau de 14 h à 16 h le samedi. » Rien n'est arrondi à l'heure la plus proche. Les heures déjà cochées ce jour-là sont remplacées.

**Créneau déjà déclaré** sur la période choisie : il porte la mention « Déjà déclaré : disponible », ou « indisponible », ou son vœu. Sa case ne se coche pas, et « Toute la journée » le saute. Si le prof change la période ou l'état, les mentions se recalculent ; une case qui devient « déjà déclarée » se décoche.

**Envoi échoué** : toute la saisie reste, le message dit pourquoi, le même bouton renvoie. **Décocher un jour** oublie ses heures.

Accessibilité : chaque case a le rôle « case à cocher » et un nom complet, « Lundi, de 8 h à 10 h ». Les blocs s'empilent à 320 px et à 200 %. Le résultat est annoncé une fois.

### 4.2 Le serveur

`POST /api/disponibilites/lot`, corps : `{ id_creneaux: [2, 4, …], date_debut, date_fin, disponible, preference, raison_indisponibilite }`.

- **Droits** : les mêmes que la route actuelle (`requireEnseignant`). Pour un prof, le propriétaire vient de la session ; celui du corps est ignoré. L'administration peut nommer un enseignant, comme aujourd'hui.
- **Contrôles**, avant toute écriture : liste non vide, 100 créneaux au plus, entiers positifs, sans doublon ; dates valides et dans l'ordre ; chaque créneau existe. Sinon 400, et rien n'est écrit.
- **Transaction** : elle verrouille d'abord la ligne du **compte** (`Users`), comme `enseignants/cv.js`. Ce verrou tient même quand le prof n'a encore aucune déclaration. Elle relit ensuite les déclarations, puis crée ce qui manque.
- **Réponse** : 201, ou 200 si rien n'était à créer : `{ creees: 10, deja: 2, contraires: [4] }`. `contraires` donne les créneaux laissés tels quels parce qu'ils disent autre chose.

La logique va dans `backend/services/enseignants/disponibilites.js`. La route actuelle y prend le contrôle des dates et la préparation du corps : une seule règle, partagée. Son comportement ne change pas.

### 4.3 « Déjà déclaré », « contraire », « exception »

Pour un même prof et un même créneau, on compare la nouvelle déclaration à celles qui existent. La règle est une fonction pure, `shared/disponibilites.js`, lue par le téléphone et par le serveur.

| Nouvelle | Existante | Résultat |
|---|---|---|
| même état, même vœu | couvre toute la nouvelle période | **déjà déclaré** : rien à créer |
| même état, même vœu | n'en couvre qu'une partie | créée : elle complète |
| disponible | disponible, **autre vœu**, dates qui se chevauchent | **contraire** : montrée, rien d'écrit |
| disponible | indisponible sur toute la nouvelle période | **contraire** : la nouvelle n'aurait aucun effet |
| disponible | indisponible sur quelques jours (absence) | créée : l'exception reste, et l'emporte à ses dates |
| indisponible | disponible sur une période plus longue | créée : c'est une exception |
| indisponible | disponible, contenue dans la nouvelle période | **contraire** : la nouvelle l'annulerait en silence |
| indisponible | disponible, à cheval sur un bord | créée : elle ne l'emporte qu'aux dates communes |

La raison d'une indisponibilité ne compte pas dans la comparaison. S'il y a plusieurs déclarations existantes, « contraire » l'emporte, puis « déjà déclaré ».

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/disponibilites.js` | créé | la règle du § 4.3 | 60 |
| `backend/services/enseignants/disponibilites.js` | créé | contrôles partagés, lot | 130 |
| `backend/routes/disponibiliteRoutes.js` | modifié | la route du lot ; contrôles pris au service | plus courte |
| `backend/tests/habilitations/routesDeclarees/adaptateurs.js` | modifié | la route neuve, à déclarer à côté de R96 | 1 ligne |
| `mobile/src/app/service/disponibilite.jsx` | réécrit | l'écran | 200 |
| `mobile/src/enseignant/service/ChoixCreneaux.jsx` | créé | jours, heures, « Toute la journée », « Mêmes heures » | 150 |
| `mobile/src/enseignant/service/selection.js` | créé | cocher, recopier, compter : sans écran | 100 |
| `mobile/src/enseignant/service/api.js`, `regles.js`, `textes.js` | modifiés | envoi du lot, contrôles, textes français et anglais ; l'envoi d'un seul créneau est retiré | — |

Aucun fichier commun avec #724, #714 ni #711. `Choix` garde ses deux options (disponible, indisponible) : le lot des listes déroulantes n'y touche pas.

## 6. Données et migration

**Aucune migration.** Une contrainte d'unicité ne conviendrait pas : deux déclarations peuvent se croiser à bon droit (§ 2). Les doublons déjà en base restent, sans effet sur la planification.

## 7. Sécurité, isolation et exigences produit

- **Écrire pour un autre** : impossible pour un prof ; un test envoie l'identifiant d'un collègue.
- **Volume** : 100 créneaux au plus par envoi, en plus du limiteur général.
- **Isolation** : la transaction passe par `enTransaction`, donc par la base de l'école.
- **Journaux** : la raison d'une indisponibilité peut dire quelque chose de la santé. Elle n'entre dans aucun journal ni aucun message d'erreur. Traitement T-04 du registre : aucune donnée nouvelle.
- **EP-15** : la route est ajoutée aux routes déclarées et testée par rôle. **EP-2, EP-11** : § 4.1.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur. Les jours et les heures viennent de la grille de l'école.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M4 | route ouverte sans connexion | appliquée | session exigée, route déclarée et testée |
| M11 | application lente | appliquée | un envoi au lieu de douze |
| M14 | formulaire inaccessible | appliquée | cases nommées en entier, erreurs près du champ |
| R17 | remplaçant proposé quand un enseignant est absent | sans changement | les absences gardent leur écran et leur effet |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Prof sans téléphone** | il déclare sur le site, ou l'administration saisit pour lui, comme aujourd'hui | inchangé |
| **B. Connexion lente ou coupée** | un seul envoi, de moins de 1 Ko ; sans réseau, rien ne part et la saisie reste ; un renvoi ne crée pas de double | tests « double envoi » et « échec d'envoi » |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet : aucun usage en salle | — |

## 8. Tests

**Serveur** : lot complet ; créneau inconnu, liste vide, doublon, 101 créneaux, dates inversées, avec à chaque fois « rien n'est écrit » ; identifiant d'un collègue dans le corps ; même envoi deux fois, l'un après l'autre puis en même temps, pour un prof sans aucune déclaration ; existante contraire laissée intacte ; semaine d'absence, puis semestre disponible : créé, et `disponibiliteEnseignant` voit ce vacataire disponible hors de cette semaine, indisponible pendant ; droits par rôle ; route actuelle inchangée.

**Règle partagée** : une ligne de test par ligne du tableau du § 4.3, bords de dates compris.

**Téléphone** : le total sur le bouton ; « Toute la journée » saute ce qui est déjà déclaré ; « Mêmes heures » avec un jour qui n'a pas les mêmes créneaux ; échec d'envoi, saisie gardée ; après succès, l'écran reste et les créneaux sont marqués ; le bouton retour ramène à la liste, qui montre les nouvelles déclarations ; double appui, un seul envoi. À adapter : `disponibilites-ecrans.test.js`, `service-regles.test.js`.

**À revoir par le chef sur son iPhone** : déclarer trois jours d'un coup, puis « Mêmes heures ».

## 9. Étapes de livraison

1. Ce plan, visé, et la réponse à la question 1.
2. La règle partagée et le serveur, avec leurs tests.
3. L'écran, avec ses tests.

Une seule PR. Ordre fixé par la coordination : le code passe après la confirmation des envois et avant les listes déroulantes. La coche de confirmation (`EnvoiReussi`) servira ici dès que sa branche sera fusionnée ; d'ici là, un message simple.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| un écran trop long avec sept jours cochés | seuls les jours cochés montrent leurs heures ; le bouton reste en bas de l'écran |
| la règle du § 4.3 et la planification divergent | tests bâtis sur les cas lus dans `planning/enseignants.js` et `probleme.js` |
| le site crée un doublon pendant un envoi du téléphone | sans effet sur la planification ; réglé avec le lot du site |

Retour arrière : annuler la PR suffit, aucune donnée n'est transformée.

## 11. Hors périmètre

- **Le site** (`frontend/src/pages/Disponibilites.jsx`) a le même défaut, un créneau à la fois : un autre lot, avec la même route.
- Modifier une déclaration sur place ; nettoyer les doublons existants ; déclarer hors ligne ; un vœu différent par créneau dans le même envoi.
