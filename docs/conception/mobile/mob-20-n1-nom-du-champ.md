# MOB-20 · N1 · Le nom du champ annoncé par TalkBack — plan court (correctif)

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · correctif d'un défaut de la recette MOB-20 |
| Branche | `fix/mob-20-n1-nom-du-champ`, depuis `origin/main` `f969fc74` |
| Rédigé par | session Claude MOB-20, le 2026-12-25 |
| **Validé** | visé par la coordination de Cursor le 25 déc. vers 13 h 10 (correctif S, sans migration, sécurité ni donnée de mineur) |

## 1. Le défaut

Recette MOB-20, grille `docs/recette/mob-20-accessibilite.md` (branche `feat/mob-20-accessibilite`, `0c7c7c2c`), défaut **N1**, majeur (accepté par le coordinateur le 25 déc.). Critères WCAG 4.1.2 et 2.5.3.

Sur l'émulateur (Android 15, TalkBack 15), le champ vide de l'écran « Adresse de l'école » est annoncé « planner.exemple.org. Zone d'édition. Par exemple : planner.exemple.org ». Son nom, « Adresse de l'école », n'est pas dit. La raison : quand un `EditText` vide a un texte indicatif (`placeholder`, soit `hint` sous Android), TalkBack lit ce texte et ne lit pas la `contentDescription`, que React Native tire d'`accessibilityLabel`.

Le composant en cause est `mobile/src/auth/Formulaire.jsx` :

- `Libelle` (l. 58-60) est un `Text` sans identifiant ;
- `Champ` (l. 68-85) et `ChampMotDePasse` (l. 87-123) nomment le `TextInput` par `accessibilityLabel={libelle}` seulement.

Six écrans s'en servent : `installation`, `connexion`, `mot-de-passe-oublie`, `changer-mot-de-passe`, `reinitialiser-mot-de-passe`, `compte/fiche-enseignant`. Seul `installation.jsx:125` passe un `placeholder` aujourd'hui, mais le correctif vaut pour les six : un `placeholder` ajouté plus tard ne cassera plus le nom.

## 2. La correction

Dans `mobile/src/auth/Formulaire.jsx` seulement :

1. `Libelle` reçoit un `nativeID` et le pose sur son `Text`.
2. `Champ` et `ChampMotDePasse` fabriquent cet identifiant par `useId()`, nettoyé comme dans `bibliotheque/CarteDocument.jsx:29` (`libelle-${useId().replace(/[^\w-]/g, '')}`). Ils le donnent au `Libelle`, et au `TextInput` sous la forme `accessibilityLabelledBy={id}`. Sous Android, React Native en fait `setLabelFor`, et TalkBack dit alors le libellé, puis « zone d'édition ». C'est l'usage que la documentation de React Native donne pour un formulaire.
3. On garde `accessibilityLabel={libelle}` pour iOS et pour les tests, qui trouvent les champs par lui (`formulaires-erreurs.test.js`, fonction `champ`). On garde aussi `accessibilityHint`.

Aucune autre prop ne bouge, et aucun écran n'est touché. Le fichier passe de 171 à environ 180 lignes.

## 3. Test de régression

Un nouveau fichier, `mobile/__tests__/champ-nom-annonce.test.js`, rendu par `react-test-renderer` avec les aides des tests d'écran (`aides-test/ecrans`), sur deux cas :

- **`Champ` avec un `placeholder`** (comme `installation`) : le `TextInput` porte `accessibilityLabelledBy`, égal au `nativeID` d'un `Text` dont le contenu est le libellé ; son `accessibilityLabel` reste le libellé.
- **`ChampMotDePasse`** : même vérification. En plus, deux champs sur un même écran (connexion) ont deux identifiants différents.

Ce test échoue avant le correctif (pas d'`accessibilityLabelledBy`) et passe après. Il faut aussi que la suite du mobile passe (`--runInBand`, avec le verrou de tests), `formulaires-erreurs.test.js` compris.

## 4. Vérification sur l'émulateur

Elle se fait à la prochaine APK qui contient le correctif. Il faut en principe une construction (environ 18 min), et la mémoire du poste ne la permet pas aujourd'hui. Proposition : la vérification ne bloque pas la fusion. Elle entre dans la reprise de la recette MOB-20, colonne « Entendue » de la ligne N1. L'annonce attendue est « Adresse de l'école, zone d'édition », suivie de l'aide.

## 5. Fichiers

| Fichier | Créé / modifié |
|---|---|
| `docs/conception/mobile/mob-20-n1-nom-du-champ.md` | créé (ce plan) |
| `mobile/src/auth/Formulaire.jsx` | modifié |
| `mobile/__tests__/champ-nom-annonce.test.js` | créé |
| `docs/sessions/2026-12-25-fix-mob-20-n1-nom-du-champ.md` | créé (fiche) |

Aucune migration ni donnée, et rien dans `semaine/` ni `enseignant/`. EP-18 est sans objet : rien ne change hors ligne ni sur papier.
