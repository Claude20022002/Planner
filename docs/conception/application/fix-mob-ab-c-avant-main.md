# Plan court : deux défauts de la version C à corriger avant `main` (#457)

| | |
|---|---|
| Demande | Chef, 18 déc. 2026 (prompt de reprise du coordinateur, points 4 et 6) |
| Branche | `fix/mob-ab-c-avant-main`, depuis `feat/mob-ab-c` (`acfd19ae`) |
| Taille | S ; ni serveur, ni migration, ni dépendance, ni donnée de mineur |
| Visa | Coordinateur, 18 déc. 2026, 23 h 45 (correctif S de l'application) |
| Agent | agent de Cursor |

Règle commune : **reproduire d'abord** chaque défaut par un test qui échoue, puis corriger. Un test de régression par défaut (AGENTS.md, point 8). Un commit par défaut. Si la cause trouvée n'est pas celle décrite ici, s'arrêter et l'écrire dans le rapport.

## 1. `alertes-ecran.test.js` échoue entre minuit et deux heures

- Constaté : le cas « à l'ouverture rien n'est marqué lu ; les non lues sont dans Nouvelles, le reste par jour » (`mobile/__tests__/alertes-ecran.test.js:52`) a échoué la nuit (16 déc.) et passe le jour.
- Cause, prouvée par le coordinateur le 18 déc. à 23 h 40 : les éléments déjà lus du test sont datés d'il y a 1 h et 2 h (`il(1)`, `il(2)`, ligne 17), à partir de l'heure réelle. Entre 0 h et 2 h, ils tombent dans « Hier » : « Aujourd'hui » n'est plus écrit et `indexOf` rend -1 (ligne 58). Avec une horloge réglée sur 0 h 30, le cas échoue (« Expected: < -1, Received: 36 ») ; avec 14 h 30, les 15 cas passent.
- L'écran a raison : un élément d'il y a une heure, à 0 h 30, est d'hier. **Le code de l'écran ne change pas.**
- Correction : le test fixe son heure. Seule `Date` est simulée (`jest.useFakeTimers({ now: …, doNotFake: [toutes les minuteries] })`, ou l'équivalent déjà utilisé dans la suite), à une heure de milieu de journée, et `MAINTENANT` en découle. Remettre l'horloge réelle après le fichier.
- Test de régression : un cas de plus qui règle l'horloge sur 0 h 30 et vérifie que l'élément lu d'il y a une heure est rangé sous « Hier ». Il échoue si l'écran se met à ranger par tranche de 24 h au lieu du jour calendaire.

## 2. L'œil du mot de passe sort du champ à 320 px

- Constaté le 18 déc. (rendu web, 320 px de large) : dans `ChampMotDePasse` (`mobile/src/auth/Formulaire.jsx:87`), l'œil dépasse à droite du cadre du champ.
- Cause supposée : le `TextInput` en `flex-1` n'a pas `minWidth: 0`. Sa largeur minimale vient de son contenu, et il pousse le `Pressable` de l'œil hors de la ligne.
- Correction : `minWidth: 0` sur le `TextInput`, `flexShrink: 0` sur le `Pressable`. La cible tactile de l'œil reste de `CIBLE_TACTILE + 4`.
- Test de régression : dans `formulaires-erreurs.test.js` ou `mise-en-page.test.js`, selon l'endroit où la suite vérifie déjà les styles. Le style du `TextInput` porte `minWidth: 0`, et le `Pressable` ne rétrécit pas. Capture à 320 px dans le rapport si le rendu web se lance ; sinon, le dire.

## Fin

- Suite mobile complète (`npx jest` dans `mobile`) : donner le compte. Les échecs connus par délai dépassé sous charge (`bandeau-changements`, `deposer-envoi-reel`) se relancent seuls.
- `npx expo lint` sans erreur.
- Fiche de session `docs/sessions/2026-12-19-fix-mob-ab-c-avant-main.md`.
- La PR vise `feat/mob-ab-c`. Elle n'a pas de CI sur GitHub, donc le coordinateur contrôle en local.
