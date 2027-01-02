# IAG-02 · Lot P6 (le panneau de l'assistant d'après les vidéos) · Plan de travail

| | |
|---|---|
| Module | [IAG](../../plan/modules/IAG-ia.md) (et [EDT](../../plan/modules/EDT-emploi-du-temps.md)) · bloc C · lot P6 de l'[avenant 2 d'EDT-09](../emploi-du-temps/edt-09-avenant-videos.md), § 9 et § 12 |
| Plans qu'il exécute | [avenant 2 d'EDT-09](../emploi-du-temps/edt-09-avenant-videos.md), § 9 (branche `etude/edt-09-avenant-videos`, visé par le chef le 25 déc. à 11 h 51) ; [IAG-02](iag-02-assistant-planification.md) (visé le 21 déc.), § 4 « Interface », q. 11, 12, 22, 27 ; [avenant de l'étape 4](iag-02-etape-4-report-panneau.md) (visé le 25 déc.), § 4 « Le panneau » |
| Branche | `doc/iag-02-p6-plan-travail`, depuis `origin/main` (`9af441bb`) ; dossier `travaux-planner\iag-02-p6-plan` |
| Rédigé par | session Claude de VS Code « Panneau de l'assistant IAG-02 », le 25 déc. 2026 vers 11 h 55, à la demande du coordinateur |
| Taille | trois PR de taille M au plus (P6a, P6b, P6c, § 6) ; aucune migration ; aucune route nouvelle dans P6a |
| État | **Validé : coordinateur, 25 déc. 2026, 12 h 43** (fonction M, sans migration) : questions 1 à 6, 8 et 10 comme proposé ; q. 2 : S1 pose l'emplacement et le bouton « Assistant », P6a se code après S1 et 4b ; q. 5 : les lignes de `GET /etat` passent par l'équipe 6. L'avenant 2 est visé par le chef (11 h 51, `1a40bc31`). **Questions 7 et 9 tranchées par le chef le 25 déc. 2026 vers 12 h 14** (outil de questions), comme proposé (§ 5) |

Ce document ne change pas les plans visés. Il dit ce que P6 livre, dans quel ordre, dans quels fichiers, et ce qu'il reste à trancher. Si ce document et les plans visés se contredisent, les plans visés l'emportent, puis `regles-interface.md`, puis `DESIGN.md`.

## 1. Point de départ

P6 se code **après 4a** (#687, ouverte) **et après 4b** (le panneau minimal, pas encore commencé : il attend la fusion d'EDT-09 E4a). 4b livre `PanneauAssistant.jsx`, `useAssistant.js`, `ApercuEnvoi.jsx`, `ListePropositions.jsx`, `OptionsReport.jsx`, `messagesAssistant.js`, `services/assistantPlanification.js` et les textes `assistantPlanification.{fr,en,ar}.js`. P6 **reprend ces fichiers** et en ajoute.

Ce que le § 9 de l'avenant 2 demande, comparé à ce qui existera après 4b :

| Demande du § 9 | Après 4b | Ce qui manque | Lot |
|---|---|---|---|
| Moitié de la largeur, 420 px au moins ; la page rétrécit ; par-dessus sous 1 100 px | panneau dans la colonne du volet, au-dessus de `VoletLot` ; plein écran sous 700 px | la mise en page du studio, qui appartient à **S1** (§ 3.2 : le volet ne sert plus qu'à l'assistant) | P6a, avec un emplacement posé par S1 (q. 2) |
| En-tête : icône, « Assistant », Nouvelle conversation, « … », croix | titre et « Fermer » | Nouvelle conversation ; menu « … » (ce que l'assistant lit, l'effacer) | P6a |
| État vide : une phrase, **trois suggestions propres à la page** | une phrase, trois exemples fixes | la table des suggestions par page | P6a |
| Champ « Demander à l'assistant… » ; Envoyer devient « Arrêter » ; **pas de micro** | champ, Aperçu, Envoyer ; « Arrêter » après 10 s | le bouton unique Envoyer / Arrêter ; le trombone (P6c) | P6a, P6c |
| **Ligne de contexte** repliable : « École · Semestre 2 · emploi du temps du 10 janv., 20 h 20 » | rien | la date de la version lue par l'assistant, rendue par le serveur | P6a (+ serveur, q. 4) |
| « **L'assistant réfléchit…** » en `role="status"` | « l'assistant réfléchit », indicateur après 1 s | le texte exact et le `role="status"` vérifié | P6a |
| **Noms en liens** vers les fiches | libellés en texte | des liens, si le studio sait ouvrir une fiche (P3) | P6a |
| Carte « **Faire ces changements** » (étapes confirmées ensemble ; Revoir · Annuler · Confirmer ; puis « Dans Changements, pas encore appliqué », Retirer, Revoir dans Changements) | une proposition par ligne, « Ajouter au lot » | le regroupement en une carte ; le lien vers le tiroir des Changements (**S1**) | P6a |
| Carte « **Ajouter des règles** » (Obligatoire ou Préférence) | rien | une intention de règle, la lecture des six modèles (**P4**, MOT-13c), l'écriture par MOT-13d | P6b |
| Carte « **Et si** » : « Essayé sur une copie. Rien n'a changé. », chiffres avant et après, « En faire une règle », « Laisser comme c'est » | rien | l'intention `et_si` côté serveur (plan parent : étapes 7 et 8) | P6b |
| **Pièces jointes** : puce « nom · 40 mots » et sa croix, jusqu'à quatre fichiers, « Faire un plan à partir de ce fichier » | rien | l'étape 10 du plan parent : texte, PDF, DOCX, tableur | P6c |

Le § 9 cite aussi la carte « **Ajouter une séance** » (et les deux autres ajouts). Elle n'est pas dans la consigne de P6 : elle reste avec P4 (q. 8).

## 2. Ce que livre chaque lot, et quand il est fini

### P6a · le cadre et la carte « Faire ces changements » (M, navigateur, une petite part de serveur)

Fini quand (chaque point a son test, § 4) :

1. **Largeur** : ouvert, le panneau prend `max(420 px, 50 %)` de la largeur, du côté de la fin (à gauche en `dir="rtl"`) ; la page rétrécit sans être cachée. Sous 1 100 px, il passe **par-dessus** la page, avec Échap et la croix pour le fermer. Sous 700 px, il prend tout l'écran (plan parent, q. 22). Le focus revient au bouton « Assistant » de l'en-tête commun (S1, § 3.1) à la fermeture.
2. **En-tête** : icône, « Assistant », **Nouvelle conversation** (vide la conversation du navigateur ; rien n'est stocké sur le serveur, plan parent q. 11), menu **« … »** avec « Ce que l'assistant lit » (la semaine, les séances choisies, plus tard les pièces jointes) et « Effacer » (retire ces éléments du contexte), croix.
3. **État vide** : « Posez une question sur l'emploi du temps, ou demandez un changement. », puis **trois suggestions de la page**, prises dans une table `suggestionsParPage.js` (studio, construire, résultats, recueillir ; textes du § 9, en trois langues). Un clic **remplit le champ** et n'envoie rien : l'aperçu de l'envoi reste l'étape d'accord (plan parent, § 4). Seul le studio monte le panneau aujourd'hui ; les autres pages le monteront avec leur lot (T1 à T7).
4. **Champ** « Demander à l'assistant… » ; un seul bouton, **Envoyer**, qui devient **Arrêter** pendant la réponse ; **aucun micro**, ni bouton éteint à sa place.
5. **Ligne de contexte**, montrée au premier message, repliable (`aria-expanded`) : « *École* · *période* · emploi du temps du *date, heure* ». La date est celle de la version que l'assistant a lue : le serveur la rend dans la réponse de `/message` (q. 4).
6. **Attente** : « L'assistant réfléchit… » dans une zone `role="status"` qui existe avant le message (sinon les lecteurs d'écran ne l'annoncent pas).
7. **Noms en liens** : dans une réponse, un enseignant, une salle, un groupe ou un enseignement est un **lien** qui ouvre sa fiche, par une fonction `ouvrirFiche({ type, id })` que le studio passe au panneau (P3, puis S2). Sans cette fonction, le nom reste du texte (EP-20 : le panneau marche seul). Les repères (`ENS-1`, `SEA-1`) ne s'affichent jamais (avenant de l'étape 4, q. 14).
8. **Carte « Faire ces changements »** : les propositions de séance d'une même réponse (étape 2) forment **une carte** : titre, nombre d'étapes, « confirmées ensemble ». **Revoir** déplie les étapes ; **Annuler** écarte la carte ; **Confirmer** (bouton plein, seul dans la carte) met toutes les étapes dans le lot du studio par `useGlisser.ajouter`, posé par 4b. La carte montre alors les étapes cochées, « Dans Changements, pas encore appliqué », **Retirer** (les retire du lot) et **Revoir dans Changements** (ouvre le tiroir des changements de S1 par `ouvrirChangements()` ; absent si le studio ne la passe pas). Les options de report de 4b gardent « Proposer à l'enseignant » : ce n'est pas un changement du lot.
9. La grille de relecture d'écran (§ 7) est tenue ; axe-core passe à 1 280, 1 100 et 390 px ; arabe en `dir="rtl"` ; le poids du morceau du panneau est mesuré (EP-19).

### P6b · les cartes « Ajouter des règles » et « Et si » (M, serveur et navigateur)

1. **« Et si »** : l'intention `et_si`, déjà dans la liste fermée, enveloppe d'abord **les trois intentions de séance qui existent** (déplacer, changer de salle, changer d'enseignant) : le serveur joue le changement **en mémoire** sur le jeu du cache, comme l'étape 2, et rend les chiffres avant et après (séances placées, conflits, sans place). La carte dit « Essayé sur une copie. Rien n'a changé. », puis les chiffres, puis deux choix en lignes : « En faire une règle » (ouvre la carte de règle) et « Laisser comme c'est » (ferme). Un test compte les lignes de la base avant et après (rien n'est écrit). L'indisponibilité et l'effectif s'ajouteront à « Et si » avec les étapes 7 et 8 du plan parent.
2. **« Ajouter des règles »** : une phrase de règle reçue par l'assistant rend une carte **par règle**, avec son modèle (l'un des six de MOT-13c), ce que Planner a lu, et le choix **Obligatoire** ou **Préférence** (un groupe de boutons radio, le mot écrit). L'écriture passe par la route des contraintes déclarées (MOT-13c), au geste du planificateur ; **l'assistant n'écrit rien**. Ce lot dépend de P4 (lecture locale, `shared/planning/lecture-regles/`) et touche la frontière de MOT-13d (q. 7).

### P6c · les pièces jointes (M, l'étape 10 du plan parent)

1. Un **trombone** dans le champ ; **jusqu'à quatre fichiers** ; chacun devient une puce « nom · *n* mots » avec sa croix ; la suggestion « Faire un plan à partir de ce fichier » remplace les trois de la page tant qu'une pièce est jointe.
2. Formats : texte collé, PDF et DOCX par `extraction.js` (serveur, déjà là), tableur lu dans le navigateur (SheetJS, déjà là). **Le `.eml` du § 9 demande une décision** (q. 9).
3. Le contenu passe par le **détecteur de noms d'étudiants** et paraît dans l'aperçu exact de l'envoi ; un envoi bloqué garde les pièces et dit quoi retirer (`role="alert"`).

## 3. Fichiers

**Seulement ceux d'IAG-02**, plus les deux accroches que le studio expose (q. 2 et q. 3).

| Fichier | Lot | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|---|
| `frontend/src/components/assistant-planification/PanneauAssistant.jsx` | P6a | modifié (4b) | cadre, largeur, états | ≤ 200 |
| `…/assistant-planification/EnTetePanneau.jsx` | P6a | créé | titre, Nouvelle conversation, menu « … », croix | ≤ 120 |
| `…/assistant-planification/EtatVide.jsx`, `suggestionsParPage.js` | P6a | créés | phrase et trois suggestions par page | ≤ 80, ≤ 60 |
| `…/assistant-planification/LigneContexte.jsx` | P6a | créé | ligne repliable | ≤ 80 |
| `…/assistant-planification/TexteAvecLiens.jsx` | P6a | créé | réponse dont les noms sont des liens | ≤ 100 |
| `…/assistant-planification/CarteChangements.jsx` | P6a | créé | carte « Faire ces changements » et son état confirmé | ≤ 200 |
| `…/assistant-planification/ListePropositions.jsx`, `useAssistant.js`, `messagesAssistant.js` | P6a | modifiés (4b) | regroupement en carte ; Envoyer / Arrêter ; textes | ±40 chacun |
| `…/assistant-planification/panneauAssistant.css` (ou le fichier de styles de 4b) | P6a | créé ou modifié | largeurs, seuils de 1 100 et 700 px, propriétés logiques | — |
| `frontend/src/i18n/assistantPlanification.{fr,en,ar}.js` | P6a, b, c | modifiés (4b) | textes du § 9 en trois langues | — |
| `backend/services/assistantPlanification/tour.js`, `cache.js` | P6a | modifiés | `contexte.version_le` dans la réponse de `/message` (q. 4) | +10, +5 |
| `…/assistant-planification/CarteEtSi.jsx`, `CarteRegles.jsx` ; `backend/services/assistantPlanification/etSi.js` ; `intentions.js`, `tour.js` | P6b | créés, modifiés | § 2, P6b | ≤ 150 chacun |
| `…/assistant-planification/PiecesJointes.jsx`, `lirePiece.js` ; `backend/services/assistantPlanification/pseudonymiser.js` | P6c | créés, modifié | § 2, P6c | ≤ 150 chacun |
| tests unitaires voisins ; `frontend/tests/parcours/assistantPlanification.spec.cjs` et `fausseIa.mjs` (4b) | P6a, b, c | créés, modifiés | § 4 | — |
| `docs/plan/modules/IAG-ia.md` | chaque lot | modifié | ligne IAG-02 | +1 |

Aucun fichier de la piste S (`ZonesStudio.jsx`, `BandeauStudio.jsx`, `BarreSuivi.jsx`, `VoletLot.jsx`, `RangeeIndicateurs.jsx`, `lotStudio.js`), ni de P1 à P5, ni `api.js`, ni `routes.declarees` n'est écrit par P6 (q. 2).

## 4. Tests

- **Unitaires** : `suggestionsParPage.js` (trois par page, chacune dans les trois langues) ; `TexteAvecLiens` (lien quand `ouvrirFiche` existe, texte sinon, jamais un repère) ; `CarteChangements` (Confirmer ajoute toutes les étapes, Retirer les retire, Ctrl+Z du lot les retire aussi) ; `useAssistant` (Envoyer devient Arrêter, la phrase reste après une erreur, Nouvelle conversation vide tout) ; `LigneContexte` (date et heure isolées en `<bdi>`).
- **Serveur (P6a)** : `version_le` est la date de la dernière mise à jour des séances lues ; un second message sans changement rend la même date ; rien n'est écrit.
- **Parcours** (fausse IA, serveur des parcours seul, q. 11 de l'avenant de l'étape 4) : ouvrir, la page rétrécit à 1 280 px et le panneau passe par-dessus à 1 024 px ; une suggestion remplit le champ ; envoyer, « L'assistant réfléchit… » est annoncé ; une carte « Faire ces changements », Confirmer, puis « Revoir dans Changements » ; un nom en lien ouvre sa fiche quand P3 est branché ; clavier seul ; axe-core à 1 280, 1 100 et 390 px ; arabe.
- **Mesure** : poids du morceau du panneau et du morceau principal, avant et après (`vite build`, gzip), dans la PR.
- **Les tests mordent** : retirer `role="status"`, le seuil de 1 100 px ou l'ajout groupé fait échouer leur test (preuve dans la fiche de session).

## 5. Questions (au visa, chacune avec sa proposition)

Au coordinateur, sauf 7 et 9.

1. **4b et le § 9.** 4b n'est pas commencée. *Proposition : 4b écrit déjà les textes du § 9 pour ce qu'elle livre (phrase vide, champ, « L'assistant réfléchit… »), sans en changer le périmètre ; P6a reprend le reste. Cela évite de récrire deux fois les mêmes textes.*
2. **Qui pose l'emplacement du panneau dans le studio ?** La largeur et le rétrécissement de la page sont de la mise en page, dans les fichiers de la piste S. *Proposition : S1 pose, dans son cadre, un emplacement à droite (vide sans panneau) et le bouton « Assistant » de l'en-tête (§ 3.1, `aria-pressed`) ; P6a ne fait que le remplir. Sinon, P6a pose elle-même une accroche d'une dizaine de lignes, relue avec la piste S, comme 4b (q. 8 de l'avenant de l'étape 4).* P6a se code donc **après S1**.
3. **Les fonctions que le studio passe au panneau.** *Proposition : trois props, toutes facultatives : `ouvrirFiche({ type, id })` (P3, branchée par S2), `ouvrirChangements()` (S1), `ajouter(carte)` (4b). Le panneau expose en retour `ouvrirAssistant({ texte, seances })`, pour « Demander à l'assistant » du panneau après dépose (P1) et des fiches (P3).*
   **Contrat avec S1, relu avec la piste S et retenu par le coordinateur le 25 déc. vers 14 h 38** (plan court de S1, § 4.5, `feat/edt-09-s1`, à jour dans `d5c82c46`) :
   - **Branchement** : `assistantStudio.js` (fichier de S1) exporte `PanneauAssistant`, `null` dans S1. P6 y change une ligne (`lazy(() => import(…))`), relue par la piste S. Le bouton « Assistant » (`aria-pressed`) n'existe que si le panneau n'est pas `null`. S1 pose le `<Suspense>`, avec un repli court en `role="status"`.
   - **Largeurs** : à partir de 1 100 px, à droite en `max(420px, 50%)`, et la page rétrécit ; de 700 à 1 100 px, **par-dessus la page, non modal** : sans piège du focus, la grille reste utilisable, F6 l'atteint ; sous 700 px, plein écran dans un `<dialog>` modal, dont la fermeture native est empêchée (`cancel` → `preventDefault`), pour que toute fermeture passe par `onFermer`.
   - **Focus** : à l'ouverture, **le panneau le pose lui-même** dans le champ (sur son titre dans les états « non activé » et « quota atteint ») ; S1 ne le déplace pas. À la fermeture, S1 le rend au bouton « Assistant ». `ouvrirChangements()` ouvre le tiroir et y porte le focus. F6 : l'assistant est la dernière zone.
   - **Croix et Échap au panneau** : la croix est dans `EnTetePanneau.jsx` ; Échap ferme d'abord le menu « … », sinon il appelle `onFermer`. S1 ne dessine pas de croix.
   - **Propriétés**, toutes facultatives, le panneau marche sans :
     - de S1 : `idTitre` (S1 enveloppe le panneau dans `role="region"` `aria-labelledby`, ou dans le `<dialog>`), `onFermer`, `ouvrirChangements`, `page: 'studio'` ;
     - pour le lot : `ajouter(cartes)`, les cartes en un seul pas d'Annuler comme `echanger` (`ajouterCartes`, puis `revalider`), qui rend `true` ou `false` comme lui, et `retirer(idCarte)` ;
     - pour la demande et la ligne de contexte : `seancesChoisies` (5 au plus, identifiants et libellés ; dans S1, la séance choisie ou rien, la grille n'en choisissant qu'une), `semaine` (lundi ISO), `libelles` (pour remplacer les repères par les noms), `contexte: { ecole, periode }` ;
     - pour les liens : `ouvrirFiche` (S2, avec P3) ;
     - pour le sens inverse : `demande: { texte, seances, n }`. S1 expose `ouvrirAssistant({ texte, seances })`, qui ouvre le panneau et passe `demande` ; le panneau remplit le champ et n'envoie rien.
   - **Ordre avec 4b** : la PR qui fusionne en second s'adapte. Si 4b passe en second, elle se branche directement par `assistantStudio.js` ; si S1 passe en second, S1 reprend le montage de 4b dans `StudioPlanification.jsx`.
4. **La date de la ligne de contexte.** *Proposition : le serveur rend `contexte: { version_le }`, la plus récente mise à jour des séances lues par le cache pour la réponse ; le nom de l'école et la période viennent de ce que le studio sait déjà. Ce n'est ni une route ni un champ envoyé au fournisseur.*
5. **Suggestions qu'aucune intention ne sait encore traiter.** « Que corriger d'abord ? » ou « Un enseignant a-t-il deux séances en même temps ? » demandent `signaler` (étape 9). *Proposition : chaque suggestion déclare son intention ; `GET /etat` rend la liste des intentions prises en charge (+3 lignes) ; une suggestion sans intention prise est remplacée par un exemple d'un geste qui marche (« Déplace la séance choisie à jeudi »), jusqu'à ce que son étape arrive. On ne montre jamais une suggestion qui finirait en « je ne sais pas faire ».*
6. **L'aperçu exact de l'envoi.** Le § 9 ne le montre pas. *Proposition : il reste, tel qu'il est visé (plan parent, § 4 ; règle des données) : Envoyer montre d'abord ce qui part, puis l'envoie. Le retirer serait une décision du chef ; ce plan ne la demande pas.*
7. **« Ajouter des règles » par l'assistant. Au chef.** Le plan parent (§ 4, « Ce que l'assistant ne peut pas faire ») exclut « changer des règles ou des contraintes (c'est MOT-13d) » ; le § 9 de l'avenant 2 ajoute la carte. *Proposition : le visa de l'avenant 2 par le chef vaut accord ; la carte ne fait que préremplir la route des contraintes de MOT-13c, au geste du planificateur ; P6b attend P4 et ce visa.* **Chef, 25 déc. vers 12 h 14 : comme proposé** (carte qui préremplit, enregistrée par MOT-13c au geste du planificateur ; l'assistant n'écrit rien).
8. **« Ajouter une séance » (et les deux autres ajouts).** Hors de la consigne de P6. *Proposition : avec P4, qui porte les trois ajouts et leurs droits (avenant 1, § 4.6) ; P6b n'en fait pas.*
9. **Le `.eml`. Au chef** (plan parent, q. 12 : `mailparser` est une dépendance nouvelle). L'exemple du § 9 est un `.eml`. *Proposition : P6c sans `.eml` ; le courriel s'y colle en texte. Le `.eml` vient ensuite si le chef accepte la dépendance.* **Chef, 25 déc. vers 12 h 14 : comme proposé** (pas de `.eml` ni de `mailparser` pour l'instant).
10. **Découpage.** *Proposition : trois PR, P6a puis P6b puis P6c ; P6a après 4b et S1 ; P6b après P6a, P4 et la q. 7 ; P6c après P6a. Chacune a son plan de travail court si ce document ne suffit pas, et sa fiche de session.*

## 6. Ordre et dépendances

```mermaid
flowchart LR
    A4a[4a · #687] --> A4b[4b · panneau minimal]
    E4a[EDT-09 E4a] --> A4b
    A4b --> P6a
    S1[S1 · en-tête, Changements] --> P6a
    P6a --> P6b
    P4[P4 · règles] --> P6b
    Q7[q. 7 · tranchée] --> P6b
    P6a --> P6c
        P3[P3 · fiches] -.->|liens| P6a
```

Le visa du chef sur l'avenant 2 est un préalable aux trois lots.

## 7. Grille de relecture d'écran (`regles-interface.md`, § 9), pour P6a

| Question | Réponse |
|---|---|
| 1. Une action principale | Envoyer avant la réponse ; Confirmer dans une carte ; jamais deux boutons pleins dans la même zone |
| 2. Clavier, focus | l'ouverture met le focus dans le champ ; Échap ferme et rend le focus au bouton « Assistant » ; F6 passe au panneau en dernier (§ 10 de l'avenant 2) ; les suggestions et les étapes d'une carte sont des listes à un arrêt, parcourues aux flèches |
| 4. Pas la couleur seule | étapes cochées avec le mot ; Obligatoire et Préférence écrits |
| 5. Cibles | 44 px pour Envoyer, Arrêter, Confirmer ; 24 px au moins ailleurs |
| 7. Annuler plutôt que confirmer | Annuler et Retirer ; rien n'est appliqué sans « Appliquer » dans la barre des changements |
| 8. Quatre états | vide (suggestions), chargement (« L'assistant réfléchit… »), aucune proposition, erreur (phrase gardée, Réessayer) ; plus « non activé » et « reprise demain » (4b) |
| 11. Attente | indicateur après 1 s ; Arrêter tout de suite |
| 12. 700 px, 200 % | plein écran, une colonne ; par-dessus entre 700 et 1 100 px |
| 13. Droite à gauche | panneau du côté de la fin, propriétés logiques, dates en `<bdi>` |
| 14. Mesures | poids du panneau dans la PR |

## 8. Risques et retour arrière

| Risque | Parade |
|---|---|
| P6a écrit dans un fichier de la piste S | q. 2 : S1 pose l'emplacement ; sinon accroche courte, relue avec elle |
| Une suggestion promet ce que l'assistant ne sait pas faire | q. 5 |
| La moitié de l'écran gêne le tableau à 1 280 px | mesure au parcours ; le panneau se ferme d'un clic et la page reprend sa largeur |
| Retour arrière | chaque lot est une PR seule ; le panneau reste derrière `ASSISTANT_PLANIFICATION_ACTIF` et la clé `planification_v2` (avenant 2, § 13) ; aucune donnée à défaire |
