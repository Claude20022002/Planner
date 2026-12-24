# MOB-16 · lot 2 : les annonces du groupe, depuis la classe et depuis la séance — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · plan parent [mob-16-prof-mobile.md](mob-16-prof-mobile.md) (visé, #559) ; avenant au § 5, ligne « 2. Annonces du groupe » |
| Branche | `feat/mob-16-2-annonces`, depuis `origin/feat/mob-16-1b-actions-seance` à `87e028e3` (#637, pas encore sur `main`) |
| Rédigé par | session Claude (équipe 1, Mobile et PR), le 2026-12-24 à 10 h 05, à la demande du chef |
| Migration | aucune. Aucun changement du serveur |
| **Validé** | **oui, par Claude20022002 le 2026-12-24 à 10 h 14**, avec les propositions des questions 1, 2 et 3 |

## 1. Objet et critère de « terminé »

Le plan parent prévoit pour le lot 2 : publier un texte à son groupe après confirmation, le lire avec un compte de ce groupe (§ 5), le raccourci « Écrire au groupe » et l'avis « Prévenir le groupe d'un retard » depuis la carte de séance (§ 5, ligne 1b ; Q10). Q2 du chef : « groupe affiché et confirmation de ses destinataires ».

MOB-23 lot 1 (sur `main`) a déjà livré l'onglet **Annonces** de la fiche de classe : liste des envois, « Écrire à la classe », e-mail facultatif, plafond des 20 courriels, pièce jointe. **Ce lot ne crée donc pas `src/enseignant/annonces/`** (fichiers pressentis du § 5 du parent) : il réutilise `classes/annonces.js` et `classes/PartieAnnoncesClasse.jsx`, et n'ajoute que ce qui manque.

**Terminé quand :**
1. **Confirmation du public** : avant l'envoi, le formulaire dit « Les étudiants du groupe {{groupe}} pourront lire cette annonce. », avec le nom du groupe tel que le serveur le renvoie dans ses cibles (`GET /api/annonces/cibles`).
2. **Groupe non proposé** : si les cibles du serveur ne contiennent pas ce groupe, ou n'autorisent pas le public étudiant, le bouton d'écriture est remplacé par « Vous ne pouvez pas publier d'annonce pour ce groupe. ». La liste des annonces reste lisible.
3. **Reçu** : après l'envoi, « Annonce publiée pour le groupe {{groupe}}. » s'affiche et est annoncé au lecteur d'écran (il remplace « Annonce envoyée à la classe. »).
4. **Erreurs** : un 403 à l'envoi donne la phrase du point 2 ; une réponse perdue (réseau, délai, 5xx) donne « La publication de l'annonce n'a pas été confirmée. ». Dans les deux cas, la saisie reste. Après une réponse perdue, l'écran relit les envois : si l'annonce y est (même titre, même groupe, moins de 10 minutes), il affiche le reçu au lieu de l'erreur, pour éviter une double publication (§ 7 ter, B, du parent). Un champ vide donne « Écrivez un titre. » ou « Écrivez un message. ».
5. **« Écrire au groupe »** dans les actions de la séance (#637) : visible quand la séance donne son cours et son groupe (`classeDeLaSeance`). Le toucher ferme la feuille et ouvre la fiche de la classe sur **Annonces**, formulaire ouvert.
6. **« Prévenir le groupe d'un retard »** dans les actions de la séance : visible pour l'enseignant de la séance, le jour de la séance, tant qu'elle n'est ni annulée ni terminée, et si son groupe est connu. Il ouvre un petit formulaire : l'heure d'arrivée prévue à choisir (question 2), un texte prérempli et modifiable, et « Publier l'annonce ». Il publie une annonce COU-12 au groupe, sans e-mail ni pièce jointe. Mêmes confirmation, reçu et erreurs que les points 1 à 4 ; sans heure choisie : « Indiquez l'heure d'arrivée prévue. ».
7. Les tests du § 8 passent, et chacun échoue sur le code d'avant ; la suite mobile complète est verte.

## 2. Ce qui existe

- **Fiche de classe** : `app/classes/[classe].jsx` lit `classe` = `<id_cours>-<id_groupe>`, charge espace, élèves et annonces envoyées ; la partie de départ est fixe (`useState('supports')`). #650 (`feat/mob-16-1a-fil`) y ajoute le Fil et la garde de dernière demande : les deux branches touchent ce fichier (§ 9).
- **Annonces** : `classes/annonces.js` : `chargerAnnoncesClasse` (`GET /annonces/envoyees`, filtre sur le libellé `cible`), `ecrireAnnonceClasse` (`POST /annonces`, `portee: 'groupe'`, `id_cible`, `public: 'etudiants'`), `joindrePieceAnnonce`, plafond des courriels. `PartieAnnoncesClasse.jsx` (84 lignes) : bouton « Écrire à la classe », formulaire, envoi, liste avec lectures. Aucune lecture des cibles ; aucune confirmation ; reçu « Annonce envoyée à la classe. » ; refus par `phraseRefus`.
- **Serveur** : `GET /annonces/cibles` (`annonceRoutes.js:50`) renvoie `{ portees, publics, groupes: [{ id, nom, … }], … }` ; `publics` est `["etudiants"]` pour l'enseignant seulement quand l'interrupteur serveur COU-12 est ouvert. `POST /annonces` renvoie `{ id, destinataires }`. Rien n'est à changer.
- **Actions de la séance** (#637) : `enseignant/seance/ActionsSeance.jsx` (115 lignes) : feuille à modes (`actions`, `absence`, `report`), boutons Appel, Report, Absence ; `titulaire` comparé à `seance.teacherId`. Le choix d'un créneau dans `DemanderReport.jsx` est un `radiogroup` nommé : le choix de l'heure d'arrivée suivra ce modèle.
- **Classe d'une séance** : `seance/donnees.js:7`, `classeDeLaSeance(seance)` lit `seance.raw` (cours et groupe), déjà utilisé par `app/seance/[id].jsx`.
- **Textes** : `classes/textes.js` (fr, en) ; `enseignant/seance/textes.js` (fr, en). L'application mobile est en français et en anglais seulement : les colonnes arabes du § 12 du parent ne s'appliquent pas ici.

## 3. Questions

| N° | Question | Proposition | Bloque |
|---|---|---|---|
| 1 | **(chef : proposition retenue)** Libellés de l'onglet : MOB-23 lot 1 a livré « Écrire à la classe » et « Envoyer » ; le § 12 du parent fixe « Nouvelle annonce » et « Publier l'annonce » | prendre le § 12 du parent (étudié, visé) : « Nouvelle annonce » pour ouvrir le formulaire, « Publier l'annonce » pour l'envoi. « Écrire au groupe » reste le nom du raccourci de la séance | oui (texte montré) |
| 2 | **(chef : proposition retenue)** Comment choisir l'heure d'arrivée sans sélecteur d'heure (le téléphone n'en a pas) ? | une liste de choix, comme les créneaux du report : début de la séance + 5, 10, 15, 20 et 30 minutes, sans dépasser la fin ; l'heure s'affiche au format de l'école | oui |
| 3 | **(chef : proposition retenue)** Texte prérempli de l'avis de retard | titre « Retard : {{cours}} » ; message « J'arriverai vers {{heure}} pour la séance de {{debut}}. Merci de m'attendre. » (en : « Late: {{cours}} » ; « I'll arrive around {{heure}} for the {{debut}} class. Please wait for me. »). Modifiable avant l'envoi | oui (texte montré) |
| 4 | Pièce jointe et e-mail : Q2 du parent les gardait sur le site, MOB-23 lot 1 les a livrés dans l'onglet | les garder dans l'onglet (décision plus récente, déjà sur `main`) ; l'avis de retard n'a ni l'un ni l'autre (il doit partir vite, la notification suffit) | non |
| 5 | Portée d'une annonce commune à plusieurs cours du même groupe (le § 4 du parent demande de l'afficher) | posée au chef par le coordinateur Cursor ; **hors de ce lot** : la liste garde son filtre actuel sur le libellé du groupe | non |
| 6 | Qui peut prévenir d'un retard : le titulaire seul, ou tout enseignant qui voit la séance ? | le titulaire (`seance.teacherId`), comme le report ; le serveur décide de toute façon par les cibles | non |
| 7 | Cibles illisibles (hors ligne, erreur) à l'ouverture de l'onglet | garder le bouton ; la confirmation prend le nom du groupe de la fiche ; le serveur tranche à l'envoi (403 → phrase du point 2) | non |

## 4. Solution

- `classes/cibles.js` (créé, pur sauf l'appel) : `chargerCibles()` (`GET /annonces/cibles`) et `groupePublie(cibles, idGroupe)` → `{ nom }` si le groupe est dans `cibles.groupes` et `publics` contient `etudiants`, `null` s'il n'y est pas, `undefined` si les cibles n'ont pas pu être lues (question 7). `retrouverPublication(envoyees, { titre, nomGroupe, maintenant })` pour le contrôle après une réponse perdue.
- `PartieAnnoncesClasse.jsx` : reçoit `groupe` (le résultat de `groupePublie`) et `ouvertAuDepart` ; affiche la confirmation au-dessus de « Publier l'annonce », le reçu, les erreurs du point 4. Le formulaire et l'envoi sortent dans `classes/FormulaireAnnonce.jsx` (créé), réutilisé par l'avis de retard, pour que les deux suivent les mêmes règles et que la partie reste sous 200 lignes.
- `app/classes/[classe].jsx` : lit `partie` et `ecrire` dans les paramètres (`?partie=annonces&ecrire=1`) pour la partie de départ et l'ouverture du formulaire ; ajoute `chargerCibles()` au chargement, sans bloquer les autres lectures si elle échoue.
- `enseignant/seance/ActionsSeance.jsx` : deux boutons de plus et un mode `retard`. « Écrire au groupe » : `fermer()` puis `router.push('/classes/<cours>-<groupe>?partie=annonces&ecrire=1')`. « Prévenir le groupe d'un retard » : `setMode('retard')`.
- `enseignant/seance/PrevenirRetard.jsx` (créé) : le `radiogroup` des heures, puis `FormulaireAnnonce` prérempli (sans e-mail ni pièce). `enseignant/seance/retard.js` (créé, pur) : `heuresArrivee(seance)`, `peutPrevenirRetard(seance, idUtilisateur, maintenant)`, `texteRetard(seance, heure, langue)`.

```mermaid
sequenceDiagram
    participant P as Enseignant
    participant A as Actions de la séance
    participant F as Formulaire d'annonce
    participant S as Serveur (COU-12)
    P->>A: Prévenir le groupe d'un retard
    A->>S: GET /annonces/cibles
    S-->>A: groupes et publics autorisés
    P->>A: choisit 9 h 15
    A->>F: titre et message préremplis, groupe confirmé
    F-->>P: « Les étudiants du groupe G pourront lire cette annonce. »
    P->>F: Publier l'annonce
    F->>S: POST /annonces (groupe, étudiants, sans e-mail)
    alt réponse reçue
        S-->>F: { id, destinataires }
        F-->>P: « Annonce publiée pour le groupe G. »
    else réponse perdue
        F->>S: GET /annonces/envoyees
        F-->>P: reçu si elle y est, sinon « n'a pas été confirmée », saisie gardée
    end
```

## 5. Fichiers

Chemins relatifs à `mobile/`.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `src/classes/cibles.js` | créé | cibles du serveur, groupe publiable, contrôle après réponse perdue | 50 |
| `src/classes/FormulaireAnnonce.jsx` | créé | titre, message, (e-mail, pièce), confirmation, envoi, reçu, erreurs | 150 |
| `src/classes/PartieAnnoncesClasse.jsx` | modifié | liste, plafond, bouton ou refus, formulaire | 100 |
| `src/classes/textes.js` | modifié | textes du § 12 du parent (lot 2), fr et en | +20 |
| `src/app/classes/[classe].jsx` | modifié | paramètres `partie` et `ecrire`, lecture des cibles | +15 |
| `src/enseignant/seance/ActionsSeance.jsx` | modifié | deux boutons, mode `retard` | 150 |
| `src/enseignant/seance/PrevenirRetard.jsx` | créé | heure d'arrivée, formulaire prérempli | 110 |
| `src/enseignant/seance/retard.js` | créé | heures proposées, condition, texte prérempli | 50 |
| `src/enseignant/seance/textes.js` | modifié | textes du retard et du raccourci, fr et en | +20 |
| `__tests__/annonces-classe-enseignant.test.js` | créé | § 8, onglet et raccourci | 250 |
| `__tests__/retard-seance.test.js` | créé | § 8, avis de retard | 200 |
| `docs/conception/application/mob-16-prof-mobile.md` | modifié (avenant, 1er commit après visa) | § 5, ligne 2 : renvoi à ce plan | +3 |
| `docs/plan/modules/MOB-application.md` | modifié | état du module | +2 |

## 6. Données et migration

Aucune. Aucune route nouvelle, aucun champ nouveau : `cibles`, `POST /annonces` et `envoyees` existent.

## 7. Sécurité, isolation et exigences produit

- Le serveur reste seul juge : `verifierCible` refuse un groupe hors portée, quel que soit l'affichage. Le téléphone n'élargit rien : un seul groupe, public étudiant (Q2 du parent).
- Isolation des écoles : inchangée (les routes de COU-12 filtrent déjà) ; les tests d'intégration `annonces.test.js` couvrent le refus.
- Aucune donnée de personne n'est affichée de plus. Le texte de retard ne contient que le cours et des heures.
- Interrupteur COU-12 fermé côté serveur : `publics` est vide, le groupe n'est pas publiable, l'écran affiche la phrase du point 2 et la lecture reste (§ 4, interrupteurs, du parent).

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| R12 | Canal officiel ciblé, accusé de lecture | appliquée | réutilise COU-12 et le compteur de lectures déjà affiché ; aucune relance depuis le téléphone (reste sur le site) |
| M18 | Supérieur et groupes emboîtés | appliquée | le groupe est celui de la séance ou de la fiche, nommé par le serveur ; CM, TD et TP gardent leur groupe propre |
| M12, N1 | Poids | appliquée | une requête de plus (`cibles`) à l'ouverture de la fiche ; mesurée et écrite dans la PR |

Public servi d'abord : l'enseignant du supérieur (étape 3). Rien n'est propre à un niveau : le texte de retard dit « la séance ».

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | l'annonce lui parvient par le site ou par un camarade ; pour un retard, l'enseignant le dit à son arrivée. Rien ne change pour lui | sans objet pour le téléphone de l'enseignant |
| **B. Connexion lente ou coupée** | publier demande le réseau (Q5 du parent). Coupure : saisie gardée, « n'a pas été confirmée », relecture des envois avant toute nouvelle tentative, aucune publication différée. Poids : une requête `cibles` (quelques Ko), mesurée en Slow 3G | tests « réponse perdue » et « annonce retrouvée » ; mesure dans la PR |
| **C. Projecteur, ou rien dans la salle** | sans objet : l'avis part du téléphone de l'enseignant, avant la séance | — |

Aucun fuseau ni format d'heure en dur : les heures viennent de la séance et du format de l'école (`deA`, `heure`).

## 8. Tests

`npx jest -w 2 --testTimeout=60000`, puis la suite mobile complète sous le verrou de tests.

**Onglet et raccourci** (`annonces-classe-enseignant.test.js`) :
- le formulaire montre la confirmation avec le nom du groupe des cibles ;
- groupe absent des cibles, ou `publics` vide : pas de bouton, phrase du refus, liste visible ;
- cibles illisibles : bouton présent, nom du groupe de la fiche ;
- envoi réussi : `POST /annonces` avec `portee: 'groupe'`, `id_cible`, `public: 'etudiants'` ; reçu affiché et annoncé ;
- 403 : phrase du refus, saisie gardée ; réponse perdue : « n'a pas été confirmée », saisie gardée ; réponse perdue mais annonce retrouvée dans les envois : reçu, pas de second envoi ;
- titre vide, message vide : les deux phrases ;
- `?partie=annonces&ecrire=1` : Annonces ouverte, formulaire ouvert ;
- « Écrire au groupe » : présent quand la séance a cours et groupe, absent sinon ; ouvre la bonne adresse et ferme la feuille.

**Avis de retard** (`retard-seance.test.js`, heure figée) :
- `heuresArrivee` : + 5, 10, 15, 20, 30 min, bornées à la fin ;
- `peutPrevenirRetard` : faux pour un autre enseignant, un autre jour, une séance annulée ou terminée, sans groupe ;
- texte prérempli en français et en anglais ;
- sans heure : « Indiquez l'heure d'arrivée prévue. » ; envoi sans e-mail ni pièce, au bon groupe ; reçu ; erreur avec saisie gardée.

Chaque test échoue sur le code de `87e028e3`. Lint (`npx eslint` sur les fichiers touchés). `node scripts/verifier-neutre.mjs` avant la remise.

## 9. Étapes et dépendances

1. Après visa : commit de l'avenant au parent (§ 5, ligne 2).
2. `cibles.js` et `FormulaireAnnonce.jsx`, puis l'onglet et ses tests.
3. Le raccourci « Écrire au groupe ».
4. `retard.js`, `PrevenirRetard.jsx`, ses tests.
5. Suite complète sous verrou, fiche de session.

**Dépendances** : la branche part de #637, qui doit être fusionnée avant elle (la PR de ce lot aura #637 pour base tant qu'elle ne l'est pas). #650 modifie aussi `app/classes/[classe].jsx` : si elle est fusionnée avant, ce lot reprend `main` avant l'étape 2 (le conflit attendu est petit : la partie de départ et la liste des lectures).

## 10. Retour arrière

Le lot ne touche que le téléphone. Retirer les deux boutons d'`ActionsSeance` et revenir à l'ancienne `PartieAnnoncesClasse` suffit ; aucune donnée n'est à reprendre.

## 11. Hors périmètre

- La portée « annonce commune à plusieurs cours du groupe » (question 5).
- L'enregistrement d'un retard de l'enseignant auprès de la scolarité (Q10 du parent : contrat EDT à part).
- Les annonces de filière, à plusieurs groupes, et la relance des non-lecteurs : sur le site.
