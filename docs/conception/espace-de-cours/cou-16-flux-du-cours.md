# COU-16 · Le cours de l'étudiant : Flux, Travaux et devoirs — conception

| | |
|---|---|
| Module | [COU](../../plan/modules/COU-espace-de-cours.md), avec [MOB](../../plan/modules/MOB-application.md) pour les écrans du téléphone |
| Branche | `etude/cou-16-flux-du-cours` (ce plan) ; une branche par lot ensuite |
| Rédigé par | coordination de Cursor (session Claude), le 2026-12-27 |
| Maquette | [maquette.html](cou-16/maquette.html), [téléphone](cou-16/maquette-telephone.png), [site](cou-16/maquette-site.png) |
| Migration | celle de MOB-24, lot B (0135, réservée, pas encore écrite), avec une colonne changée (§ 6) |
| Identifiant | COU-16, à confirmer par la coordination de VS Code |
| **Validé** | par le chef (Claude20022002), le 2026-12-27 : « Oui pour les quatre propositions et la colonne dans la migration », après « Oui pour les trois propositions » (§ 3, A à C) |

## 1. Objet et critère de « terminé »

Demande du chef, le 27 décembre, avec trois captures d'un outil de classe en ligne : présenter à l'étudiant le flux du cours, les travaux et devoirs, et la liste des cours. La partie « Personnes » est exclue.

C'est terminé quand, sur le téléphone et sur le site :

- « Mes cours » montre une ligne par cours, avec une pastille à son initiale, et « À faire » en première ligne ;
- un cours s'ouvre sur deux onglets, « Flux » et « Travaux et devoirs » ;
- le Flux montre la prochaine séance, le prof, les devoirs à venir, puis les publications de la plus récente à la plus ancienne ;
- « Travaux et devoirs » range les supports et les devoirs par thème, avec la date ou l'état de chacun ;
- « À faire » réunit les devoirs de tous les cours ;
- chaque devoir s'ouvre sur sa fiche actuelle, seul lieu de dépôt ;
- les tests du § 8 passent, et le chef a vu les écrans sur son iPhone et sur le site.

## 2. Ce qui existe

- **Téléphone, la liste.** `mobile/src/app/cours/index.jsx` trie les cours par prochaine séance et montre une grande date à gauche. Aucun écran ne réunit les devoirs de tous les cours.
- **Téléphone, le cours.** `mobile/src/app/cours/[classe].jsx` est une seule page à défiler (MOB-24, lots A et D1). Elle a remplacé les onglets Flux, Supports et À propos, retirés à la demande du chef le 26 décembre.
- **Réutilisable.** `construireFlux` (`mobile/src/cours/donneesCours.js`) réunit déjà supports, liens et annonces par date, sans les devoirs. Il se limite à 30 jours et 20 éléments. `LigneFlux.jsx` sert encore au Fil du prof.
- **Site.** `frontend/src/pages/MesCours.jsx` montre une grille de cartes. `EspaceClasse.jsx` montre à l'étudiant ses supports par section et les sondages ouverts, sans annonce ni devoir. Ses devoirs se lisent dans Activités, dans Quiz et à une adresse directe (`ZoneDevoirsFichier.jsx`).
- **Serveur.** `GET /etudiant/cours`, `GET /classes/:idCours/:idGroupe/supports`, `GET /etudiant/cours/:idCours/annonces` et `GET /devoirs/fichiers` suffisent presque. La liste des devoirs de l'étudiant ne donne ni la date de publication ni l'auteur.
- **Thème d'un devoir.** `Devoirs` n'a aucun lien avec `SectionsCours`. Un devoir ne peut donc pas être rangé avec ses supports aujourd'hui.

## 3. Questions et réponses

Principes acceptés par le chef le 27 décembre (« Oui pour les trois propositions ») :

- **A.** Le téléphone et le site.
- **B.** Deux onglets, « Flux » et « Travaux et devoirs », à la place de la longue page du téléphone.
- **C.** La prochaine séance et la fiche du prof en haut du Flux, sous le bandeau.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Comment ranger un devoir sous un thème ? | Le prof choisit le thème en créant le devoir, sans obligation. Un devoir sans thème va dans « Autres devoirs ». La colonne entre dans la migration 0135, déjà acceptée, à la place de `Devoirs.nature` : le thème dit déjà CM, TD ou TP. | oui, comme proposé (27 déc.) | lot 1 |
| 2 | Dans quel ordre lire les thèmes ? | Le thème où le prof a publié en dernier vient en tête. Dans un thème, les devoirs d'abord, puis les supports dans l'ordre du prof. | oui, comme proposé (27 déc.) | lots 2 et 3 |
| 3 | Où va la liste des devoirs de l'étudiant sur le site ? | Dans « À faire » seulement. Elle quitte Activités et Quiz, pour ne pas être à trois endroits. | oui, comme proposé (27 déc.) | lot 3 |
| 4 | Un devoir peut-il être sans date limite, comme sur les captures ? | Non, la date reste obligatoire : la règle de retard et les rappels en dépendent. | oui, comme proposé (27 déc.) | lot 1 |

## 4. Solution

### 4.1 Mes cours

- Première ligne : « À faire », avec le nombre de devoirs à rendre et de devoirs en retard. Sans devoir à rendre, la ligne dit « Aucun devoir à rendre » et s'ouvre quand même, car les devoirs rendus s'y lisent.
- Ensuite une ligne par cours : pastille, nom, prof et groupe, prochaine séance, puis une seule nouveauté. L'échéance passe avant les supports.
- L'ordre ne change pas : prochaine séance d'abord, puis « Sans séance prévue ».
- La couleur d'une pastille vient des couleurs `ligne-1` à `ligne-6` de la charte, choisie d'après le code du cours, comme dans l'emploi du temps (son identifiant s'il n'a pas de code). Un cours garde donc sa couleur partout. Le nom est toujours écrit à côté (RI-20).

### 4.2 Le cours

Le bandeau montre le nom du cours et le groupe, sur le bleu nuit de la charte, avec un motif dessiné dans la couleur du cours. Aucune image n'est téléchargée.

| Onglet | Contenu, dans l'ordre | Au toucher |
|---|---|---|
| **Flux** | prochaine séance | la fiche de la séance |
| | le prof, ou une ligne par prof | sa fiche |
| | questions et sondages ouverts, s'il y en a | comme aujourd'hui |
| | « À venir » : les devoirs non rendus dont le dépôt est ouvert, trois au plus | la fiche du devoir |
| | « Publications » : devoirs absents d'« À venir », supports, liens, annonces ; vingt, puis « Voir les publications plus anciennes » | l'objet publié |
| **Travaux et devoirs** | un bloc par thème : ses devoirs, puis ses supports | la fiche du devoir, ou le support |
| | « Autres devoirs », puis le projet du cours | la fiche du devoir ou du projet |

- La ligne du prof s'ouvre toujours, sur le téléphone et sur le site. Une fiche vide dit qu'elle n'est pas encore remplie (demande du chef après son essai, 28 décembre).
- Une partie vide ne s'affiche pas. Un cours sans rien dit : « Votre prof n'a encore rien publié dans ce cours. »
- Un devoir n'est écrit qu'une fois dans le Flux : dans « À venir », puis dans « Publications » une fois rendu ou fermé (accord du chef, 29 décembre).
- Une publication s'ouvre et ne se gère pas. Aucun bouton d'action n'est ajouté : le dépôt reste dans la fiche du devoir.
- « Nouveau » marque ce qui est arrivé depuis la dernière visite, sur le téléphone, comme aujourd'hui.
- Les anciens liens de notification s'ouvrent au bon endroit : `supports` ouvre « Travaux et devoirs » ; `flux`, `questions` et `aPropos` ouvrent le Flux.
- Sur le site, l'onglet est gardé dans l'adresse. Le Flux a deux colonnes sur un ordinateur, une seule sous 700 px.

### 4.3 À faire

Trois groupes : « En retard », « À rendre », « Rendus ». Un devoir en retard dit jusqu'à quand le dépôt reste ouvert. Un devoir fermé sans copie dit « Non rendu, dépôt fermé » et va à la fin de « En retard ». Il n'est pas compté dans la première ligne de « Mes cours ».

```mermaid
flowchart LR
    L[Mes cours] --> F[Cours : Flux]
    L --> A[À faire]
    F <--> T[Cours : Travaux et devoirs]
    F --> D[Fiche du devoir, seul lieu de dépôt]
    T --> D
    A --> D
    T --> S[Support]
    F --> S
```

### 4.4 Ce que ce plan change dans MOB-24

- Il remplace la page du § 4.2 de MOB-24, et son lot D2.
- Il garde ses lots B et C : titre du prof, nature et objectif d'une séance. La nature et l'objectif s'affichent dans l'en-tête du thème.
- Il garde la fiche du prof, la photo et les deux groupes de Projets.

## 5. Lots et fichiers

| Lot | Contenu | Taille | Dépend de |
|---|---|---|---|
| **1. Serveur** | migration 0135 avec `Devoirs.id_section` ; thème lu et écrit ; date de publication et auteur dans la liste de l'étudiant | M | #722, #719, questions 1 et 4 ; fusion par le chef |
| **2. Téléphone** | liste, bandeau, deux onglets, À faire ; choix du thème dans le formulaire du prof | M | lot 1, question 2 |
| **3. Site** | les mêmes écrans ; choix du thème dans le formulaire du prof | M | lot 1, questions 2 et 3 |

Les lots 2 et 3 peuvent se faire en même temps : ils ne partagent aucun fichier, sauf les règles de tri du § 5.1.

| Fichier | Lot | Rôle |
|---|---|---|
| `backend/migrations/0135-*.js` (créé), `backend/models/Devoir.js` | 1 | colonne du thème, avec celles de MOB-24 lot B |
| `backend/services/devoirs/themes.js` (créé), `listeFichier.js`, `rendusFichier.js` | 1 | `theme`, `auteur`, `donne_le` |
| `backend/services/cours/sections.js` | 1 | `nature` et `objectif` d'une section |
| `shared/cours/flux.js` (créé) | 2 | règles communes (§ 5.1) |
| `mobile/src/app/cours/index.jsx`, `mobile/src/cours/CarteCours.jsx` | 2 | la liste |
| `mobile/src/app/cours/[classe].jsx` | 2 | bandeau et onglets |
| `mobile/src/cours/OngletFlux.jsx`, `OngletTravaux.jsx`, `Bandeau.jsx`, `Pastille.jsx` (créés) | 2 | un rôle par fichier |
| `mobile/src/app/cours/a-faire.jsx` (créé) | 2 | À faire |
| `mobile/src/cours/BlocSupports.jsx`, `BlocARendre.jsx`, `BlocAnnonces.jsx`, `mobile/src/app/cours/supports/` | 2 | retirés s'ils n'ont plus d'usage |
| `frontend/src/pages/MesCours.jsx`, `CoursEtudiant.jsx` et `AFaire.jsx` (créés) | 3 | les pages de l'étudiant ; `EspaceClasse.jsx` reste au prof |
| `frontend/src/components/coursEtudiant/` (créé), `frontend/src/hooks/useCoursEtudiant.js`, `frontend/src/services/coursEtudiant.js` (créés) | 3 | les parties des trois pages, leurs lectures et leurs calculs |
| `frontend/src/routes/etudiant.jsx`, `frontend/src/i18n/coursEtudiant.*.js` (créés) | 3 | les adresses ; les textes en français, anglais et arabe |
| `frontend/src/components/devoirsFichier/FormulaireDevoir.jsx` | 3 | le choix du thème par le prof |
| `frontend/src/pages/jeux/Jeux.jsx`, `frontend/src/pages/studio/Quiz.jsx` | 3 | la liste de l'étudiant en est retirée |

Fichiers du lot 3 ajoutés au plan, acceptés par la coordination le 28 décembre :

| Fichier | Changement |
|---|---|
| `frontend/src/components/layouts/navigation/droitsPages.js` | la ligne de `/mes-cours/a-faire`, pour l'étudiant ; aucun autre droit |
| `frontend/src/pages/jeux/DevoirFichier.jsx` | le retour de l'étudiant mène à « À faire » ; celui du prof ne change pas |
| `frontend/src/pages/jeux/DevoirsFichier.jsx`, `frontend/src/components/devoirsFichier/ZoneDevoirsFichier.jsx` | l'ancienne adresse de l'étudiant mène à « À faire » ; la liste ne sert plus qu'au prof |
| `frontend/src/hooks/useOuvrirSupport.js` (créé), `useEspaceCours.js` | l'ouverture d'un support, sortie telle quelle pour servir aux deux rôles |
| `frontend/src/components/aide/fiches.js` et ses textes | une fiche d'aide sur « À faire », cachée si les devoirs sont éteints |

### 5.1 Règles communes

`shared/cours/flux.js` porte ce qui doit être identique partout : l'ordre des publications, l'ordre des thèmes, les groupes d'« À faire » et la couleur d'un cours. Ce sont des calculs sans écran, testés une fois.

## 6. Données et migration

| Table | Colonne | Changement |
|---|---|---|
| `Devoirs` | `id_section` | ajoutée : entier, nul permis, clé vers `SectionsCours`, remise à nul si la section est supprimée |
| `Devoirs` | `nature` | prévue par MOB-24, **retirée du plan** : elle vient du thème |
| `FicheEnseignant`, `SectionsCours` | `titre`, `nature`, `objectif` | inchangées, voir MOB-24, § 6 |

La migration ajoute des colonnes vides et ne modifie aucune ligne. Les devoirs déjà donnés vont dans « Autres devoirs ». Son `down` retire les colonnes ; il refuse tant qu'une valeur y est écrite, comme celui de la 0136.

Le lot 1 écrit et lit `Devoirs.id_section`, `SectionsCours.nature` et `SectionsCours.objectif`. La colonne `FicheEnseignant.titre` est créée, mais son écriture et sa lecture restent au lot B de MOB-24.

Un thème appartient à une classe (cours et groupe). Un devoir donné à tout le module n'a pas de groupe : il reste donc sans thème, dans « Autres devoirs ».

## 7. Sécurité, isolation et exigences produit

- **Droits.** Aucun droit nouveau. Le serveur vérifie que le thème choisi est de la même classe que le devoir et que le prof le gère (`sectionGeree`).
- **Thème caché.** Si le thème n'est pas encore ouvert à l'étudiant, le devoir reste visible dans « Autres devoirs ». Le nom du thème caché n'est pas envoyé.
- **Isolation.** L'étudiant ne reçoit que ses devoirs et l'état de sa propre copie, comme aujourd'hui.
- **Interrupteur.** Devoirs éteints : ni « À faire », ni « À venir », ni devoir dans les onglets.
- **Panne partielle.** Si une lecture échoue, les autres parties s'affichent et la partie manquante propose de réessayer.

## 7 bis. Ce que disent les études

| Ligne | Appliquée ou écartée | Comment |
|---|---|---|
| N3, R10 (poids avant un téléchargement) | appliquée | le poids reste écrit sur chaque support |
| M10 (menus qui submergent) | appliquée | deux onglets, une seule liste des devoirs |

Public : le supérieur d'abord. Rien n'y est propre : une école sans CM, TD ni TP laisse la nature vide.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone** | la même information se lit sur le site ; un rendu papier se note sans fichier (COU-02) | parcours du site |
| **B. Connexion lente ou coupée** | le téléphone affiche la dernière copie avec son heure ; le bandeau ne télécharge rien ; un dépôt demande le réseau | test hors ligne, poids écrit dans la PR |
| **C. Ordinateur et projecteur, ou rien** | sans objet : écran personnel de l'étudiant | |

## 8. Tests

- **Règles communes** : ordre des publications à date égale, ordre des thèmes, thème sans contenu, groupes d'« À faire », couleur stable d'un cours.
- **Serveur** : thème d'une autre classe refusé ; thème supprimé, devoir gardé ; thème fermé non révélé ; auteur et date dans la liste ; migration aller et retour sur une base avec des devoirs.
- **Téléphone** : contenu de chaque onglet, partie vide absente, anciens liens, copie hors ligne, interrupteur éteint, aucun devoir affiché deux fois dans un onglet.
- **Site** : onglet gardé dans l'adresse, retour vers le cours, clavier, axe-core sans violation, 320 px et texte à 200 %.
- **Partout** : français, anglais, arabe de droite à gauche, clair et sombre, grille du § 9 de `regles-interface.md`.

## 9. Étapes de livraison

1. Ce plan et la maquette, validés par le chef.
2. Lot 1, fusionné par le chef après #722 et #719.
3. Lots 2 et 3, puis essai sur l'iPhone du chef avant leur fusion.

## 10. Risques et retour arrière

- **Troisième forme de la page en quelques jours.** Elle a eu des onglets, puis une seule page, et reprend deux onglets. L'essai sur l'iPhone se fait donc avant la fusion.
- **Publications nombreuses.** Le Flux trie des données déjà lues. Il n'ajoute aucune requête par publication.
- **Retour.** Les lots 2 et 3 se retirent en revenant sur leur commit. La colonne du lot 1 est facultative : l'ancien code continue de marcher avec elle.

## 11. Hors périmètre

La partie « Personnes », les commentaires sous une publication (COU-03), les devoirs sans date limite et la page d'une classe côté prof, sauf le choix du thème.

## 12. Avenant 1 : l'étudiant ne lit que sa classe

| | |
|---|---|
| Demandé par | le chef, le 2 janvier 2027, après son essai sur iPhone |
| Branche | `fix/cou-16-sa-classe` |
| **Validé** | par la coordination de Cursor, le 2 janvier 2027 : taille S, sans migration ni droit changé, comportement fixé par le chef |

**Défaut.** Le bandeau d'un cours écrit deux classes, par exemple « 3A Info, Info-3B ». L'étudiant est inscrit dans la seconde. La première est sa promotion, que le serveur ajoute parce que des séances et des supports sont donnés à toute la promotion.

**Règle.** L'étudiant lit le nom de sa classe, jamais celui de la promotion. Il garde tout ce qui est donné à la promotion : supports, devoirs, séances, sondages.

**Solution**

- Serveur : chaque ligne de `GET /etudiant/cours` reçoit `mes_classes`, les noms des classes où l'étudiant est inscrit et qui dépendent de ce groupe. Une promotion où il est aussi inscrit ne compte pas si sa classe en dépend. Aucune lecture de plus en base.
- Téléphone et site : la liste des cours et le bandeau écrivent ces noms, sans doublon. Dans le Flux et dans « Travaux et devoirs », le groupe n'est écrit que si l'étudiant a vraiment deux classes dans ce cours.
- Un ancien serveur ou une ancienne copie hors ligne n'a pas `mes_classes` : l'affichage d'avant reste.
- Exception : si les questions sont ouvertes à la fois pour la classe et pour la promotion, les deux entrées gardent leur nom. Ce sont deux fils différents.

**Tests** : classe et promotion donnent un seul nom ; cours donné à la seule promotion : le nom de la classe ; inscription directe aux deux ; étudiant de deux classes ; réponse sans `mes_classes` ; les contenus de la promotion restent lus.
