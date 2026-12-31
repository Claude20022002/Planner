# MOB-30 · Outils du prof — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) |
| Branche | `etude/mob-30-outils`, puis `feat/mob-30-outils` |
| Rédigé par | Claude (Opus 5.6), coordination, le 2026-12-31 |
| **Validé** | par Claude20022002 le 2026-12-31 (« Oui », avec les propositions du § 3) |

## 1. Objet et critère de « terminé »

Remarque du chef, 31 décembre : les quiz se trouvent à la fois dans la classe et dans Applications. Sa décision : les quiz restent dans la classe, et une application « Outils » prend la place de la tuile.

C'est terminé quand :

- aucune tuile « Quiz » n'apparaît dans les Applications du prof, et chaque écran de quiz reste joignable depuis une classe ;
- un prof tire un étudiant au sort en trois appuis depuis Applications ;
- un prof répartit une classe en groupes, puis déplace un étudiant ;
- un minuteur donne la bonne durée, même si le téléphone s'est verrouillé entre-temps.

## 2. Ce qui existe

- `mobile/src/navigation/rubriquesEnseignant.js` : les tuiles du prof. « Quiz » y ouvre `/quiz-enseignant`, le même écran que la ligne « Quiz » d'une classe (`app/classes/[classe]/index.jsx`), qui ajoute seulement `?groupe=`.
- `/quiz-enseignant` montre déjà, depuis une classe, ses quiz en cours, ceux qu'elle a reçus et les autres quiz prêts.
- `classes/api.js` : `chargerMesClasses` et `chargerEleves`. `eleveAffiche` ne garde que l'identifiant, le nom et le prénom.
- `direct/ecranAllume.js` garde l'écran allumé, `ui/haptique.js` fait vibrer. Aucune dépendance à ajouter.
- Deux écrans de quiz reviennent vers `/quiz-enseignant` quand il n'y a pas de page précédente (`[id].jsx`, `donner/[id].jsx`).

Cette décision remplace, pour la tuile seulement, « Quiz reste une application » du plan MOB-25 (26 décembre).

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Garde-t-on les noms des étudiants sur le téléphone pour un usage sans Internet ? | Non. Ils restent en mémoire tant que l'application est ouverte. Une fois fermée, il faut du réseau pour recharger la classe et le tirage repart de zéro. Aucun nom n'est écrit sur l'appareil. | acceptée, 31 déc. | étapes 2 et 3 |
| 2 | Que devient le prof sans classe ? | Il voit « Aucune classe » dans Tirage et Groupes ; le minuteur marche pour tous. | acceptée, 31 déc. | étape 2 |
| 3 | Le minuteur et le tirage au sort prévus dans les quiz (QJE-19, lot 5) ? | Retirés du lot 5 : ils n'existent que dans Outils. | acceptée, 31 déc. | non |

## 4. Solution

```mermaid
flowchart LR
    A[Applications du prof] --> O[Outils]
    O --> T[Tirage au sort]
    O --> G[Groupes]
    O --> M[Minuteur]
    C[Mes classes] --> Q[Quiz de la classe]
    C -.plan à part.-> R[Supports : projeter et piloter]
    T & G --> L[Liste de la classe, en mémoire]
```

**Outils.** Une page de lignes, une par outil : icône, nom, une phrase. Seuls les outils livrés y figurent.

**Tirage au sort.** Le prof choisit sa classe, puis « Tirer ». Le nom s'affiche en grand. Chacun passe une fois avant qu'un nom revienne, et l'écran dit combien il en reste. « Absent » écarte la personne tirée, et « Revoir la liste » permet de la remettre. Le tirage utilise `Math.random` : aucun enjeu de sécurité.

**Groupes.** Le prof choisit « Nombre de groupes » ou « Taille d'un groupe ». L'écart entre deux groupes est d'une personne au plus. Pour déplacer quelqu'un, il touche son nom, puis le groupe d'arrivée. « Partager » envoie la liste en texte par la feuille du téléphone, à la demande du prof seulement.

**Minuteur.** 5, 10, 15 minutes ou une durée libre, de 10 secondes à 3 heures. Le temps restant se calcule depuis l'heure de fin et reste juste après un verrouillage. L'écran reste allumé. À la fin : vibration, texte « Terminé » et annonce au lecteur d'écran. Si le téléphone est verrouillé à ce moment-là, le prof voit « Terminé » en le rouvrant.

**Télécommande.** Elle ne figure pas dans Outils : elle s'ouvre depuis le support, dans la classe, là où le prof se trouve quand il projette (question du chef, 31 décembre). Plan court séparé : elle demande un écran sur le site, une liaison entre deux appareils, une relecture de sécurité et le stockage de fichiers en production.

### Brief de design

- Ambiance : calme, net, lisible à bout de bras.
- Le nom tiré apparaît en fondu, à 200 ms, sans roue qui tourne. En mouvement réduit, il s'affiche directement.
- Une action principale par écran, champs et boutons existants, couleurs de la charte.
- Pas de son, pas de confettis, pas de classement.

## 5. Fichiers créés ou modifiés

| Fichier | | Rôle | Taille visée |
|---|---|---|---|
| `mobile/src/navigation/rubriquesEnseignant.js` | modifié | « Outils » à la place de « Quiz » | +1 / −1 |
| `mobile/src/app/quiz-enseignant/[id].jsx`, `donner/[id].jsx` | modifiés | retour vers `/classes` sans page précédente | 2 lignes |
| `mobile/src/enseignant/outils/EcranOutil.jsx`, `memoire.js`, `classes.js`, `useClasseOutils.js` | créés | cadre réservé au prof, mémoire vidée à la déconnexion, classes du prof | 60 chacun |
| `mobile/src/app/outils/index.jsx` | créé | la liste des outils | 60 |
| `mobile/src/app/outils/tirage.jsx`, `groupes.jsx`, `minuteur.jsx` | créés | un écran par outil | 150 chacun |
| `mobile/src/enseignant/outils/tirage.js`, `groupes.js`, `minuteur.js` | créés | la logique, sans écran | 60 chacun |
| `mobile/src/enseignant/outils/ChoixClasse.jsx`, `textes.js` | créés | classe choisie, textes en français et en anglais | 80 |

## 6. Données et migration

Aucune table, aucune route, aucune migration.

## 7. Sécurité, isolation et exigences produit

- Les deux lectures utilisées vérifient déjà que la classe est celle du prof. Rien n'est envoyé au serveur.
- Aucun nom n'est écrit sur l'appareil. Changer de compte vide la mémoire.
- Durée, nombre et taille de groupe : entiers bornés, saisie refusée sinon.
- EP-20 : sans classe (école sans Planification), le minuteur marche seul.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| Tirage au sort et minuteur | `qje-19-quiz-complet.md`, § 2 et lot 5 | appliquée ailleurs | hors du quiz : ils servent à tout cours |

Public : le supérieur d'abord. Rien n'est propre à un niveau.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans appareil** | il est tiré et groupé comme les autres : seul le prof a un téléphone | test de la liste entière |
| **B. Connexion lente ou coupée** | la classe se charge une fois ; ensuite tout marche sans réseau, application ouverte | test réseau coupé après chargement |
| **C. Projecteur, ou rien** | rien à projeter : le prof lit le nom ou montre son écran | essai en salle |

## 8. Tests

- Tirage : personne deux fois dans un tour, absent jamais tiré, liste d'un seul étudiant, liste vide.
- Groupes : tous placés une fois, écart d'une personne au plus, plus de groupes que d'étudiants refusé.
- Minuteur : juste après une mise en veille, pause et reprise, bornes de la durée.
- Navigation : aucune tuile « Quiz » ; l'écran de quiz reste joignable depuis une classe.
- Lecteur d'écran, texte à 200 %, 320 px, thème sombre.

## 9. Étapes de livraison

1. Tuile « Outils » et minuteur, retrait de « Quiz ».
2. Tirage au sort.
3. Groupes.
4. Essai du chef sur son iPhone, puis fusion.
Les étapes 1 à 3 partent dans une seule PR.

## 10. Risques et retour arrière

- Un prof habitué à la tuile « Quiz » la cherche : la première ligne de « Mes classes » mène à la classe, puis à « Quiz ».
- La vue de tous les quiz en cours, toutes classes confondues, disparaît du téléphone. « Mes quiz », sur le site, n’en montre que le nombre.
- Retour arrière : remettre une ligne dans `rubriquesEnseignant.js`.

## 11. Hors périmètre

Télécommande d'un support (plan à part, dans la classe), points d'équipes, QR code d'un lien, bruit de la classe, outils sur le site, outils pour l'étudiant.
