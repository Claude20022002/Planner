# MOB-31 · L'étudiant voit ses absences sur son téléphone : plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md), avec la règle d'absence de VSC-03a |
| Branche | `feat/mob-31-absences` |
| Rédigé par | la coordination de Cursor, le 2027-01-01 |
| **Validé** | par le chef, le 1er janvier 2027, avec les cinq propositions |

## 1. Objet et critère de « terminé »

Le chef, 1er janvier 2027, avec une capture d'un tableau « Mes absences » (année, semestre, date, cours, de, à, nombre) : « aussi la vue des absences pour les étudiants ».

C'est terminé quand l'étudiant :

1. ouvre « Absences » depuis ses applications, même si le dépôt de justificatifs est éteint ;
2. choisit l'année et le semestre ; le semestre en cours est déjà choisi ;
3. lit le nombre d'absences, puis pour chacune la date, le cours, l'heure de début et de fin.

## 2. Ce qui existe

- **L'écran** `mobile/src/app/etudes/absences.jsx` : filtre, liste par mois, heures, diagrammes, dépôt d'un justificatif.
- **La règle** `absencesDe` (`backend/services/absences/etatAbsence.js`) : une séance passée, non annulée, dont l'appel est fermé, où l'étudiant n'est pas marqué présent. Un retard n'est pas une absence.
- **Le défaut** : la liste se lit par `GET /justificatifs/absences`, fermée avec tout le dépôt (`JUSTIFICATIFS_ACTIFS`). Dépôt éteint, la tuile disparaît et l'étudiant n'apprend nulle part son absence.

## 3. Questions

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| 1 | Le dépôt de justificatifs s'ouvre-t-il aussi ? | **Non.** Il reste éteint : il reçoit des documents de santé et attend l'accord écrit et la liste de contrôle. Cette vue est en lecture seule | retenu |
| 2 | Que dit-on à l'étudiant qui veut justifier ? | « Pour justifier une absence, adressez-vous à la scolarité. » | retenu |
| 3 | Que montre le haut de l'écran ? | **Le nombre d'absences et leur durée totale.** Les diagrammes restent, sous la liste | retenu |
| 4 | Où est l'entrée ? | **Seulement dans les applications, groupe Études.** La ligne en double dans Compte disparaît | retenu |
| 5 | Quand une absence apparaît-elle ? | **Dès que le prof ferme l'appel.** S'il corrige l'appel, elle disparaît. Aucune alerte envoyée pour l'instant | retenu |

## 4. Solution

**Serveur.** Une route de lecture, `GET /presences/absences?du=&au=`, réservée à l'étudiant connecté, pour ses propres absences. Elle appelle la même règle et répond `{ depot_ouvert, data }`. Dépôt éteint, chaque ligne ne porte que la séance (date, heures, cours, type) et « justifiée » ou non ; ni échéance, ni motif, ni numéro de justificatif. La route du dépôt ne change pas.

**Téléphone.** L'écran lit cette route. Dépôt éteint : ni case à cocher, ni « Mes dépôts », ni bouton ; la phrase de la question 2 à la place. Dépôt ouvert : l'écran d'aujourd'hui. Avec un serveur plus ancien qui ne connaît pas la route (404), l'application garde le comportement actuel.

**Une ligne** : la date, le cours, « 13 h 30 à 15 h 15 », le type (CM, TD, TP), et « Justifiée » s'il y a lieu.

## 5. Fichiers

| Fichier | | Rôle |
|---|---|---|
| `backend/routes/presenceRoutes.js` | modifié | la route |
| `backend/services/absences/lecture.js` | créé | la réponse selon que le dépôt est ouvert |
| `mobile/src/justificatifs/api.js` | modifié | lire la nouvelle route, repli sur l'ancienne |
| `mobile/src/app/etudes/absences.jsx`, `etudes/{SyntheseAbsences,LigneAbsence,ListeMois}.jsx`, `etudes/{justificatifsC,textes}.js` | modifiés | l'écran en lecture seule, le nombre |
| `mobile/src/app/(onglets)/compte.jsx` | modifié | l'entrée en double retirée |
| `docs/api/`, `docs/conformite/registre-traitements.md` | modifiés | la route ; la lecture par l'étudiant |

Aucune table, aucune migration, aucun paquet. La version du site (« Mes absences », cachée de la même façon) est notée pour plus tard : la route lui servira.

## 6. Sécurité et données

- L'étudiant ne lit que ses absences : le numéro vient de sa session, jamais de la demande. Tout autre rôle : 403. Sans compte : 401.
- Deux paramètres acceptés, deux dates, 366 jours au plus ; tout autre champ est refusé (400).
- La réponse n'est gardée par aucun intermédiaire (`no-store`). Elle ne dit rien d'un autre étudiant ni du motif d'un justificatif.
- Relecture de sécurité avant la fusion, car une lecture de données personnelles s'ouvre.

## 7. Tests

- Serveur : appel ouvert (rien), fermé (absence), corrigé (disparaît), séance annulée, retard, sous-groupe, cours commun, autre étudiant, autres rôles, dates fausses, champ en trop ; dépôt éteint puis ouvert.
- Téléphone : dépôt éteint, ouvert, serveur plus ancien ; aucun résultat ; hors connexion ; changement de semestre ; une seule entrée.
- Écrans : clair et sombre, 320 points, texte à 200 %, français et anglais.
