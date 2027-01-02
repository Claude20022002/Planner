# COU-20 · « Je suis perdu » et billet de sortie — plan court

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md) |
| Branche | `etude/cou-20-retours-en-cours`, puis `feat/cou-20-perdu` |
| Rédigé par | Claude (Opus 5.6), coordination, le 2026-12-31 |
| Taille, migration | M ; une table, migration 0141 |
| **Validé** | par Claude20022002 le 2026-12-31 (« Oui », avec les cinq propositions du § 3 et la nouvelle table) |

## 1. Objet et critère de « terminé »

Le chef a demandé ce plan le 31 décembre, avec les deux fonctions placées dans la classe.

- **« Je suis perdu »** : pendant le cours, l'étudiant le signale d'un appui. Le prof voit combien d'étudiants sont perdus, sans leurs noms.
- **Billet de sortie** : à la fin du cours, le prof pose deux questions déjà écrites : « Ce que je retiens » et « Ce qui reste flou ».

C'est terminé quand :

- un étudiant signale en un appui depuis la page de son cours, et le prof voit le nombre changer en moins de 20 secondes ;
- hors de l'heure du cours, rien ne s'affiche et le serveur refuse le signal ;
- aucun écran, aucune route et aucune table ne donne le nom d'un étudiant qui a signalé ;
- le prof lance le billet de sortie en deux appuis depuis les quiz de sa classe et lit les réponses sans nom.

## 2. Ce qui existe

- **La page de la classe**, chez le prof (`mobile/src/app/classes/[classe]/index.jsx`) et chez l'étudiant (`mobile/src/app/cours/[classe].jsx`).
- **Les droits d'une classe** : `classeAutorisee` (`backend/services/cours/droits.js`) répond 404 hors de ses classes. `peutFaireAppel` (`backend/services/presences/appel.js`) dit qui enseigne la séance, co-enseignant compris.
- **« Je n'ai pas compris »** est prévu au lot 3 de [QJE-19](../jeux/qje-19-quiz-complet.md), pendant un quiz et sur le téléphone du prof seulement.
- **L'avis en direct**, plan [QJE-19, lot 1b](../jeux/qje-19-1b-avis-en-direct.md), validé et pas encore codé : question ouverte sans nom, « Pas assez de réponses » sous 3, texte montré à la classe seulement si le prof le décide, effacement à 12 mois.
- **Les questionnaires anonymes** (QJE-14c) refusent les questions rédigées : le billet de sortie ne peut pas passer par eux.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Combien de temps dure un signal ? | 5 minutes, puis il s'éteint seul. L'étudiant peut le retirer avant, ou appuyer de nouveau. Le nombre dit ainsi qui est perdu maintenant. | acceptée, 31 déc. | étape 1 |
| 2 | Que voit le prof quand un ou deux étudiants signalent ? | « Moins de 3 », sans chiffre exact. Dans une petite salle, voir « 1 » s'afficher au moment où quelqu'un touche son téléphone le désigne. | acceptée, 31 déc. | étape 1 |
| 3 | Que garde-t-on après le cours ? | Rien. Les signaux s'effacent à la fin de la séance, et ne servent ni à une note, ni à l'assiduité, ni à une statistique. | acceptée, 31 déc. | étape 1 |
| 4 | Le « Je n'ai pas compris » prévu dans les quiz ? | Retiré du lot 3 de QJE-19 : la fonction n'existe que dans la classe. | acceptée, 31 déc. | non |
| 5 | Le prof peut-il changer les deux questions du billet ? | Oui, avant de lancer. Elles arrivent déjà remplies. | acceptée, 31 déc. | étape 3 |

## 4. Solution

### 4.1 « Je suis perdu »

```mermaid
sequenceDiagram
    participant E as Étudiant
    participant S as Serveur
    participant P as Prof
    E->>S: je suis perdu (sa classe)
    S->>S: cours en ce moment ? étudiant de cette classe ?
    S-->>E: signalé, encore 5 minutes
    P->>S: page de la classe ouverte, toutes les 15 s
    S-->>P: 6 étudiants sur 31
```

- **Étudiant.** Sur la page du cours, pendant la séance seulement, une ligne « Je suis perdu ». Après l'appui : « Signalé. Votre prof voit un nombre, jamais votre nom. » et l'action « C'est bon, j'ai compris ».
- **Prof.** En haut de la page de la classe, pendant la séance seulement : « Perdus en ce moment : 6 sur 31 ». De zéro à deux signaux : « Moins de 3 étudiants perdus ». Pas de liste, pas de son, pas de vibration, et rien au tableau.
- **Précision du 31 décembre, pendant le code** : le plan validé affichait « Personne n'est perdu » à zéro. Le passage de zéro à « Moins de 3 » aurait désigné le premier qui appuie. La même phrase couvre donc zéro, un et deux, dans l'esprit de la réponse 2.
- **La séance en cours** se lit sur le serveur, à l'heure de l'école. Une séance annulée ou à reprogrammer ne compte pas. Une séance reportée compte à son nouveau créneau, où elle a lieu.
- **Précision du 1er janvier, après relecture** : « 4 sur 4 » désigne toute la classe. Le nombre s'arrête à un de moins que l'effectif et se dit alors « Au moins 3 sur 4 ». Jusqu'à 3 étudiants, aucun nombre ne sort. Hors du cours, la page ouverte relit une fois par minute pour voir le cours commencer ; sans réseau, le signal et la ligne s'éteignent à l'heure.

### 4.2 Billet de sortie

C'est un modèle de l'avis en direct, donc un ajout au lot 1b de QJE-19 et non un second système. Dans les quiz de la classe, à côté de « Question rapide », le prof touche « Billet de sortie », relit les deux questions et lance. La seconde question s'ouvre quand il passe à la suite. Les règles sont celles du lot 1b : sans nom, rien au tableau sans son accord, effacement à 12 mois.

**Il attend donc le lot 1b.** « Je suis perdu » ne dépend de rien et peut partir avant.

## 5. Fichiers créés ou modifiés

| Fichier | | Rôle | Taille visée |
|---|---|---|---|
| `backend/migrations/0141-signaux-seance.js`, `backend/models/SignalSeance.js` | créés | la table du § 6 | 40 chacun |
| `backend/services/cours/seanceEnCours.js`, `signaux.js` | créés | séance en cours ; signaler, retirer, compter, effacer | 60 et 100 |
| `backend/routes/signauxRoutes.js` | créé | `GET`, `PUT` et `DELETE /classes/:idCours/:idGroupe/perdu` | 40 |
| `backend/services/taches/periodiques.js` | modifié | effacement, école par école | +10 |
| `mobile/src/cours/JeSuisPerdu.jsx`, `mobile/src/classes/PerdusEnCours.jsx`, `mobile/src/cours/perdus.js` | créés | la ligne de l'étudiant, celle du prof, les appels | 80 chacun |
| les deux pages de la classe | modifiées | poser la ligne | +3 chacune |
| site, page du cours et page de la classe | modifiées | les mêmes lignes, à l'étape 2 | 80 chacune |

## 6. Données et migration

`SignauxSeance` : `id_affectation`, `jeton`, `expire_le` ; clé sur les deux premiers, effacement en cascade avec la séance. Un signal n'expire jamais après la fin du cours, et une tâche efface les signaux éteints toutes les dix minutes. `jeton` est une empreinte de l'étudiant et de la séance, calculée avec un secret du serveur. Elle empêche de compter deux fois la même personne, et la base ne contient pas son numéro. Aucune donnée existante n'est touchée. Le retour arrière supprime la table.

## 7. Sécurité et contextes

| Qui | Signaler, retirer | Lire le nombre |
|---|---|---|
| Étudiant actif de la classe | oui, pendant la séance | non, seulement son propre signal |
| Prof ou co-enseignant de la séance | non | oui |
| Administration, direction, responsable, autre prof, autre étudiant | non | non |

- **Contrôle strict des entrées** : deux numéros entiers dans l'adresse, un corps vide ; tout champ en trop est refusé (400). Hors de la classe, 404. Hors de l'heure, 409.
- Répéter l'appui ne compte qu'une fois. Les réponses ne portent aucun nom ni aucune liste.
- **Limite à dire** : qui administre le serveur et connaît son secret pourrait retrouver l'auteur d'un signal tant qu'il n'est pas effacé. L'école et le prof ne le peuvent pas. Son journal des requêtes garde aussi l'adresse réseau et l'heure d'un appel, comme pour toute page, sans le compte.
- **Heure du téléphone** : le serveur envoie des durées, pas des heures. Un téléphone mal réglé ne change rien.
- **Connexion lente ou coupée** : la requête pèse quelques octets. Sans réseau, l'écran dit que le signal n'est pas parti ; il n'est pas envoyé plus tard, il n'aurait plus de sens.
- **Sans téléphone** : l'étudiant lève la main, ou utilise le site à l'étape 2.
- Relecture de sécurité avant la fusion : droits nouveaux et table neuve.

## 7 bis. Ce que disent les études

- P-99 et P-100 du registre des propositions. Wooclap a un bouton semblable. Le billet de sortie est répandu à l'université ; les preuves de son efficacité trouvées le 31 décembre sont minces.
- [14-reprendre-et-depasser](../../etude-marche/14-reprendre-et-depasser.md) : aucune ligne trouvée sur un signal en cours, par recherche de mots.
- Public servi d'abord : le supérieur. Avec des mineurs, rien de plus n'est collecté.

## 8. Tests

- Étudiant de la classe, d'un sous-groupe, d'une autre classe ; prof de la séance, co-enseignant, autre prof, administration.
- Avant, pendant et après la séance ; séance annulée ; fuseau de l'école.
- Deux appuis comptent pour un ; retrait ; expiration après 5 minutes ; « Moins de 3 » de 0 à 2, chiffre à 3.
- Champ en trop, numéro mal formé, corps non vide : refusés, rien d'écrit.
- La réponse au prof ne contient ni nom, ni numéro d'étudiant, ni jeton ; la table non plus.
- Effacement après la séance, dans chaque école.
- Écrans : la ligne n'existe pas hors séance ; hors ligne ; lecteur d'écran ; texte agrandi.

## 9. Étapes

1. « Je suis perdu » : serveur, puis téléphone. Aucun interrupteur : devant un serveur qui ne connaît pas la fonction, le téléphone n'affiche rien.
2. La même chose sur le site.
3. Billet de sortie, avec ou après le lot 1b de QJE-19.

## 10. Hors périmètre

Le mur de questions (P-104), l'historique des signaux, une alerte sonore chez le prof. Le bouton « ? » qui explique chaque écran (P-106) se fait à la fin, sur tous les écrans à la fois, ces deux-là compris.

## 11. Avenant 1 : le prof reçoit une notification

| | |
|---|---|
| Demandé par | le chef, le 2 janvier 2027 |
| Taille, migration | S, sans migration |
| **Validé** | par le chef, le 2 janvier 2027, avec les quatre propositions : « il faut pas que ça gêne à la diffusion du cours » |

**Demande.** Le prof reçoit simplement une notification quand des étudiants sont perdus dans son cours. Aujourd'hui, il doit ouvrir la page de la classe pour le voir. Cet avenant remplace « pas de son, pas de vibration » du § 4.1.

**Déroulement**

1. Trois étudiants ont appuyé sur « Je suis perdu » en même temps : leurs signaux durent cinq minutes.
2. Les profs de la séance reçoivent « Des étudiants sont perdus. Certains ne suivent plus dans Modélisation UML. » Ni nombre, ni nom.
3. Toucher la notification ouvre la page de la classe.
4. Après la fin du cours, la notification s'efface de la liste des alertes, comme les signaux.

**Questions**

| N° | Question | Proposition | Réponse du chef |
|---|---|---|---|
| F1 | À partir de combien d'étudiants ? | **Trois**, comme pour le nombre affiché. Avec un seul, le prof verrait qui vient de toucher son téléphone. Une classe de trois étudiants ou moins n'envoie donc rien | oui, 2 janv. |
| F2 | À quelle fréquence ? | **Une notification toutes les dix minutes au plus**, et seulement si trois étudiants sont encore perdus | oui, 2 janv. |
| F3 | Que lit-on sur un téléphone verrouillé ? | **« Des étudiants sont perdus dans votre cours »**, sans le nom du cours. Cette phrase passe par Expo, puis Apple ou Google. Aujourd'hui, toutes nos notifications disent « Nouvelle alerte. Ouvrez l'application pour la lire. », et le prof devrait ouvrir l'application pour comprendre | oui, 2 janv. |
| F4 | Garder la ligne « Perdus en ce moment » dans la page de la classe ? | **Oui.** La notification prévient, la ligne dit si cela continue | oui, 2 janv. |

**Sans gêner le cours.** La notification arrive sans son ni vibration. L'écran de la salle est une page à part : il ne reçoit jamais les alertes du téléphone. Un prof qui recopie l'écran de son téléphone, par la fonction de la télévision, peut montrer la bannière ; elle ne contient ni nom ni nombre. Sur Android, le silence passe par un nouveau canal, « Pendant le cours », créé par la nouvelle version de l'application.

**Sécurité**

- Seuls les profs de la séance sont prévenus, co-enseignants compris.
- Aucun texte ne contient un nombre, un nom ou une empreinte. L'étudiant n'apprend pas que la notification est partie.
- Retirer puis remettre son signal ne relance pas l'envoi avant dix minutes. Deux appuis simultanés n'en envoient qu'une.
- `docs/envois-sortants.md` et le registre des traitements (T-09) sont mis à jour avant la fusion.

**Corrigé à la relecture de sécurité (2 janvier 2027)**

- L'heure, la séance, ses profs et le nombre se relisent après l'attente du verrou, puis l'heure et les profs au moment de l'envoi. L'avis porte aussi le temps qui reste : un téléphone éteint ne le reçoit pas après le cours.
- Un avis périmé ne se lit plus et ne compte plus, même si l'effacement n'est pas encore passé.
- Les dix minutes se comptent à part, dans les compteurs du serveur, sous une empreinte : effacer l'avis ne relance pas l'envoi.
- Reste vrai : un prof qui observe sa salle peut deviner qui a touché son téléphone. Le seuil de trois limite ce risque sans le supprimer.

**Limite.** Le prof qui a refusé les notifications, ou dont le téléphone est sans réseau, voit l'alerte dans l'application seulement. Sur le serveur d'essai et la démonstration, l'envoi vers les téléphones est coupé : il faudra l'allumer pour l'essai.

**Tests** : rien à deux signaux, une notification au troisième ; rien au quatrième ; une seconde après dix minutes si trois restent perdus ; classe de trois ; co-enseignant prévenu, autre prof non ; deux appuis au même instant ; texte envoyé à Expo ; effacement après le cours.

**Terminé quand** : trois comptes étudiants appuient pendant une séance, et l'iPhone du prof, verrouillé, affiche la phrase en moins de dix secondes.
