# COU-17 · Points à vérifier avant de rendre une copie : conception révisée

<!-- Rôle : plan des points à vérifier qu'un enseignant écrit pour les copies d'un devoir.
     Révision du 28 déc. 2026 : le choix des types et du poids est retiré. La première version est dans l'historique (commit 4d58f57b3).
     Aucune ligne de code avant que la ligne « Validé » soit remplie par le chef de projet. -->

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) · demande du chef du 28 déc. 2026 |
| Identifiant | COU-17 |
| Branche | `feat/cou-17-serveur` (PR #734, réduite aux points à vérifier ; fusion par le chef) |
| Rédigé par | Claude Code (Opus 5.6), révisé le 2026-12-28 |
| **Validé** | par le chef le 28 déc. 2026, réponse transmise par la coordination : « Oui, garde COU-17 avec les points à vérifier seulement ». Cette validation remplace celle du matin, qui portait sur trois règles |

## 1. Ce que le chef a décidé

Le 28 déc. 2026, après l'écriture du serveur, message transmis par la coordination :

> « Mieux éviter que le prof choisisse la taille, type etc des fichiers car ça peut constituer une faille »

- **Retiré** : le choix des types de fichier et du poids par l'enseignant.
- **Inchangé** : les limites de Planner, les mêmes pour tous les devoirs. PDF, Word, PowerPoint, PNG, JPEG, WebP ; 20 Mo ; contenu du fichier vérifié.
- **Gardé** : les points à vérifier, seuls (question 1).

## 2. Questions

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Garder les points à vérifier seuls, ou abandonner COU-17 ? | **Les garder.** L'étudiant coche chaque point avant d'envoyer, ce qu'une consigne ne demande pas. L'abandon reste possible sans perte : l'enseignant écrit déjà ses exigences dans la consigne, et il évite les écrans du téléphone et du site. | **« Oui, garde COU-17 avec les points à vérifier seulement »** | oui |
| 2 | Renommer l'interrupteur et les routes, qui parlent de « règles de dépôt » ? | Oui : `POINTS_A_VERIFIER_ACTIFS` et `points-a-verifier`. Rien n'est fusionné, le changement ne coûte rien. | **oui**, tranché par la coordination (interne au module) | non |

Réponses du 28 déc. au matin qui tiennent encore :

- seulement les copies d'un devoir, ni les projets, ni les stages, ni les quiz ;
- ni nom de fichier imposé, ni plusieurs fichiers par copie ;
- un champ déjà rempli avec les points du dernier devoir donné à la même classe ;
- après la publication, retirer un point ou corriger ses mots, jamais en ajouter ;
- site et téléphone, enseignant et étudiant.

## 3. Solution : points à vérifier seulement

**Terminé** quand l'enseignant écrit jusqu'à cinq points dans le formulaire d'un devoir, que l'étudiant les coche avant d'envoyer sa copie, et qu'un devoir sans point se comporte exactement comme aujourd'hui.

- **Enseignant** : une ligne « Points à vérifier », facultative, dans le formulaire. Cinq textes de 120 caractères au plus. Exemple : « J'ai mis mon nom sur la première page ».
- **Étudiant** : les points sont des cases au-dessus de « Rendre ma copie ». Le bouton dit ce qui manque tant qu'une case est vide.
- **Un rappel, pas un contrôle** : Planner ne sait pas vérifier un point et le dit. Les cases cochées ne sont pas enregistrées. Le serveur ne refuse aucune copie à cause d'un point : une ancienne application continue de marcher.

| Appel | Effet |
|---|---|
| `POST /api/devoirs` | `points_a_verifier`, facultatif |
| fiche et liste d'un devoir | rendent `points_a_verifier`, ou `null` |
| `PUT /api/devoirs/:id/points-a-verifier` | retirer un point ou corriger ses mots ; en ajouter un répond `400 POINT_AJOUTE` |
| `GET /api/devoirs/points-a-verifier?id_cours=&id_groupe=` | points du dernier devoir de cet enseignant dans la même classe |

Interrupteur éteint au départ : `503` pour écrire, changer ou préremplir ; les points déjà écrits restent lus.

## 4. Données et migration

Migration **0138**, déjà attribuée, réécrite avec **une seule colonne** de `Devoirs` : `points_a_verifier` (JSON, facultative). Elle n'a été jouée qu'en CI, jamais sur une base gardée (vérifié par la coordination le 28 déc.) : la réécrire est donc sans danger. Le retour arrière est refusé tant qu'un devoir porte des points.

## 5. Ce qui change dans le code de la PR #734

| Fichier | Changement |
|---|---|
| `backend/migrations/0138-…`, `backend/models/Devoir.js` | retirer `types_acceptes` et `poids_max_mo` |
| `shared/devoirs/reglesDepot.js` | retirer les familles et les poids ; garder les deux bornes des points |
| `backend/services/devoirs/reglesDepot.js` | garder la lecture des points et le refus d'un ajout ; retirer le reste |
| `backend/services/devoirs/rendusFichier.js` | rendre au dépôt d'une copie son code d'avant |
| `backend/services/planning/enseignements.js`, `backend/utils/erreursPlanning.js` | retirer les champs en plus des erreurs, devenus inutiles |
| `docs/api/ERREURS.md` | retirer `TYPE_REFUSE` et `POIDS_REFUSE` |
| service, routes, interrupteur, tests | réduits aux points, renommés selon la question 2 |

## 6. Sécurité et contextes

- **Droits** : écrire ou changer les points demande `devoirs.ecrire` et de gérer ce devoir. Un étudiant hors de la classe reçoit 404. Deux écoles restent isolées.
- **Texte** : borné en nombre et en longueur, affiché tel quel, jamais comme du HTML.
- **Entrées contrôlées par le serveur, sans confiance** : voir § 6 bis.
- **Fichiers** : l'enseignant n'agit sur aucune limite de dépôt.
- **Données personnelles** : aucune donnée nouvelle sur l'étudiant.
- **EP-18** : un étudiant sans téléphone rend sur papier et l'enseignant note sans fichier ; les points se lisent ou se projettent avec la consigne.

## 6 bis. Contrôle des entrées

Règle du chef pour tout Planner, le 28 déc. 2026, transmise par la coordination : « Il faut des contrôle toute les entrer utilisateurs de façon stricte (zero trust) ».

| Entrée | Contrôle | Sinon |
|---|---|---|
| `points_a_verifier` | une liste de textes ; cinq au plus, 120 caractères au plus chacun, jugés sur ce qui est reçu, avant tout nettoyage | 400 |
| caractères de contrôle, retour à la ligne et tabulation compris, et caractères cassés | **refusés** | 400 |
| caractères invisibles (espace sans largeur, marques de sens d'écriture) | **retirés** : un texte arabe collé en contient souvent, et l'enseignant ne peut ni les voir ni les corriger | |
| corps de `PUT …/points-a-verifier` | un objet avec ce seul champ, présent | 400 |
| `id_cours`, `id_groupe` de `GET …/points-a-verifier` | entiers positifs, une seule valeur chacun, aucun autre paramètre | 400 |
| classe demandée | une classe où cet enseignant peut donner un devoir, comme à la création | 404 |
| `types_acceptes`, `poids_max_mo` à la création | rien n'est enregistré | |

Le compte et l'école viennent de la session. Tout est jugé avant la première lecture en base, sauf la classe, qui en a besoin. Les autres champs de `POST /api/devoirs` ne changent pas ici : c'est un autre travail.

## 7. Tests

- Points : aucun, cinq, six, texte trop long, valeur qui n'est pas un texte.
- Après la publication : point retiré ou corrigé accepté, point ajouté refusé.
- Dépôt : mêmes types et même poids qu'aujourd'hui, avec ou sans points.
- Préremplissage : même classe seulement, jamais les points d'un autre enseignant.
- Un refus testé pour chaque ligne du § 6 bis.
- Droits, deux écoles, interrupteur éteint, migration dans les deux sens.
- Écrans : ce qui manque avant l'envoi ; français, anglais et arabe ; 320 px, texte à 200 %.

## 8. Étapes

1. Cette révision, validée par le chef le 28 déc.
2. Serveur réduit aux points (S), sur la même branche. Relecture, CI, fusion par le chef.
3. Téléphone (S), après #724 et #731.
4. Site (S), après COU-16 lot 3.

## 9. Hors périmètre

Choix des types ou du poids par l'enseignant (retiré par le chef), règle de retard et délais (COU-02), plusieurs fichiers par copie, travail de groupe, plagiat, projets, stages, quiz.
