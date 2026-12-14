# MOB-ab-c · Lot 13p : le bandeau des changements d'Aujourd'hui, en rappel d'événement — plan court

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · version C (MOB-12, MOB-13), bloc D ; application seule |
| Branche | `feat/mob-ab-c` (#457), dossier `..\travaux-planner\mob-ab-c` |
| Origine | demande du chef relayée par le coordinateur, 14 déc. : la carte actuelle est peu esthétique |
| Taille | **S** ; client seul : ni migration, ni serveur, ni nouvelle dépendance, ni donnée de mineur |
| Rédigé | le 2026-12-14, session Claude, sur `8f947f50` |
| **Validé** | coordinateur, 14 déc. ; les six propositions du § 5 retenues, ainsi que la tuile `ui/TuileDate.jsx` décorative de 44 px et la pastille à `end` |

## 1. Objet et critère de « terminé »

Le bandeau des changements proches (séance annulée, reportée, changement de salle, séance modifiée) quitte la carte teintée à bordure orange de 2 px. Il devient une carte sur la surface normale, avec une tuile de calendrier à gauche, trois niveaux de texte au centre et un chevron atténué à droite. La couleur d'état ne sert plus que sur la tuile et sa pastille.

**Terminé quand :**
- la carte a le fond des cartes du thème, des coins arrondis, ni bordure ni fond teinté ;
- la tuile (44 px de côté) montre le mois abrégé dans un bandeau de la couleur d'état, le numéro du jour en dessous, et une pastille ronde d'état en bas à droite ;
- le centre montre le titre sur une ligne, le nom du cours sur une ligne, le message atténué sur deux lignes ;
- la cible tactile, l'étiquette d'accessibilité complète, l'annonce iPhone et la région polie sont inchangées ;
- lisible en clair, en sombre et à 200 % (la tuile garde sa forme, le texte passe à la ligne) ; fr et en ;
- tests des suites touchées (`-w 2`) et lint verts ; `node scripts/verifier-neutre.mjs` propre.

## 2. Ce qui existe (lu le 14 déc.)

**`alertes/BandeauChangements.jsx`** : un `Appui` par changement, `border-2` orange ou rouge, `fondStatut(theme, …)` en fond, une icône (`CalendarX` pour l'annulation, `TriangleAlert` sinon), le titre en demi-gras, puis `detail` en un bloc, puis un chevron. `libelle` (titre et détail) sert d'étiquette d'accessibilité et d'annonce iPhone.

**`alertes/bandeau.js`** : `changementsProches` rend `{ id, type, jour, detail, ecran }`. `detail` est `cours. message`, où `cours` est le texte après « : » du titre serveur (déjà découpé). Les dates `dateCible` et `dateOrigine` sont calculées, mais seul `jour` (`aujourdhui` ou `demain`) sort.

**Textes** : `app.alertes.bandeau.aujourdhui` et `.demain` valent « {{changement}} aujourd'hui » et « {{changement}} demain » (fr), « … today » et « … tomorrow » (en). Les quatre types ont leur libellé.

**Pastilles du fil 13o** : `alertes/icones.js` (`ICONES_PASTILLES` : `annulee`, `report`, `salle`, `modifiee`…), et le rond à pastille de `LigneFil.jsx`.

**Thème** : `cellule` (surface des cartes), `reporte` et `annule` (couleurs d'état, clair et sombre), `texteSurAction(fond)` (blanc ou foncé, le plus contrasté).

**Règle de texte** : `textes-humains.test.js` interdit le point médian entre deux mots dans les textes de l'application.

## 3. Ce qui change

### 3.1 `alertes/bandeau.js`
L'objet rendu gagne trois champs, sans nouvelle analyse du message :
- `date` : le jour ISO que dit le titre, `aujourd'hui` ou `demain` selon `jour` (déjà calculés) ;
- `cours` : le texte après « : » du titre, déjà découpé (chaîne vide s'il n'y en a pas) ;
- `message` : le message du serveur, seul.

`detail` reste, pour l'étiquette et les tests.

### 3.2 `ui/TuileDate.jsx` (neuf, une cinquantaine de lignes)
Tuile carrée de 44 px, décorative (masquée aux lecteurs d'écran : l'étiquette du bandeau dit tout).
- bandeau du haut dans la couleur d'état, mois abrégé en capitales (`Intl`, `localeEcran(langue)`, fuseau UTC sur midi, comme `dateDeReport`), texte par `texteSurAction` ;
- sous le bandeau, le numéro du jour en gros, sur `cellule` avec un filet `filet` ;
- pastille ronde en bas à droite, à `end` et non `right` (prête pour le droite-à-gauche), couleur d'état, icône de `ICONES_PASTILLES`, liseré de la couleur de la carte comme au fil ;
- le texte de la tuile ne suit pas la taille du texte (`allowFontScaling={false}`) : la tuile ne se déforme pas, et la même information est dans le texte à côté.

### 3.3 `alertes/BandeauChangements.jsx`
- `Appui` en `flex-row items-center gap-3 rounded-carte px-3 py-3`, fond `couleurs.cellule`, plus de bordure ni de `fondStatut` ;
- `TuileDate` à gauche, puis le centre :
  1. titre, demi-gras, `numberOfLines={1}` jusqu'à 1,3 puis libre (comme le fil) ;
  2. cours, texte normal, une ligne (absent s'il est vide) ;
  3. message, atténué, `numberOfLines={2}` jusqu'à 1,3, libre au-delà ;
- chevron atténué à droite, retourné en droite-à-gauche ;
- `accessibilityLabel` (titre, cours, message entier), `accessibilityHint`, `useAnnonceIphone` et `accessibilityLiveRegion="polite"` : inchangés.

### 3.4 Textes
Aucun texte neuf : le titre reste « Séance reportée demain » (le point médian du modèle est refusé par `textes-humains.test.js`, question 1). Le mois vient d'`Intl`, pas d'un tableau (question 5).

### 3.5 Tests
**`bandeau-changements.test.js`** (modifié, les mocks d'icônes suivent) :
- `changementsProches` rend `date`, `cours` et `message` : annulation d'aujourd'hui, report vers demain, salle ;
- le rendu : mois et jour de la tuile, ligne du cours présente ou absente, message limité à 2 lignes, étiquette complète ;
- régression (chef, 14 déc.) : plus de `border-2` ni de `fondStatut` dans le composant ;
- 200 % : plus de limite de lignes ;
- un cas en anglais pour le mois.

**`accueil.test.js`** : rien à changer si le bandeau garde sa place avant la vedette (test existant).

## 4. Hors périmètre
Serveur ; arabe et droite-à-gauche réel (lot 11 : la structure est prête, `end` et chevron retourné) ; le fil d'alertes (13o) ; tout autre écran.

## 5. Questions, avec ma proposition

| N° | Question | Proposition |
|---|---|---|
| 1 | Le modèle écrit « Séance reportée · demain », mais `textes-humains.test.js` refuse le point médian entre deux mots. | Garder les textes existants (« Séance reportée demain »). |
| 2 | Quel jour sur la tuile ? Pour un report dont le lien donne la nouvelle date (jeudi) et dont l'ancien créneau est demain, `dateCible` donnerait « 17 » sous le titre « demain ». | Le jour que dit le titre (aujourd'hui ou demain), donc le même que `jour`. |
| 3 | Couleur et icône des types « salle » et « modification », que la maquette ne cite pas. | Couleur `reporte` pour les deux, comme aujourd'hui ; icônes des pastilles du fil : report `CalendarClock`, annulation `CalendarX` (une croix dans un calendrier), salle `DoorOpen`, modification `Pencil`. |
| 4 | `bandeau.js` : la consigne dit « le champ date seulement ». Il faut aussi `cours` et `message` séparés (déjà découpés, sans nouvelle analyse) : sinon le composant devrait redécouper `detail`. | Ajouter les trois champs, garder `detail`. |
| 5 | Mois abrégé : `Intl` suffit-il ? | Oui (« DÉC. », « DEC ») ; pas de tableau dans `i18n.js`. |
| 6 | Limite des lignes à 200 % (la consigne dit « le texte passe à la ligne »). | Deux lignes pour le message jusqu'à 1,3, libre au-delà, comme le fil 13o ; l'étiquette dit déjà tout. |
