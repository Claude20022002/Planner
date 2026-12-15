# Code moderne et sécurité : les références communes

<!-- Rôle : dire à tout agent et à toute personne où vérifier qu'un code est à jour et sûr (chef, 12 déc. 2026). -->

Demande du chef du 12 déc. 2026, pour **tous les agents** : écrire du code moderne et propre, à jour, et appliquer les normes de sécurité actuelles.

## 1. Le site (HTML, CSS, JavaScript du navigateur)

Avant d'écrire ou de refaire un composant, une animation, un formulaire ou une fenêtre : chercher le guide dans **[Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance)** (Google Chrome, avec Edge, Firefox et MDN ; licence Apache 2.0).

```powershell
$env:DISABLE_TELEMETRY = "1"
npx -y modern-web-guidance@1.0.4 search "light dismiss dialog"
npx -y modern-web-guidance@1.0.4 retrieve "animate-to-from-top-layer"
```

- **Version fixée** (1.0.4, fixée le 12 déc.), jamais `@latest` : le coordinateur la change après avoir lu ce qui a changé.
- **Télémétrie coupée** par le fichier `.mwgrc` du dépôt. Les recherches se font en anglais, avec des mots généraux : jamais un nom d'école, de personne ou un texte de Planner.
- Codex, sans réseau, lit la copie locale `..\travaux-planner\outils\modern-web-guidance`.
- Une fonction du navigateur qui n'est pas « largement disponible » (Baseline) garde le repli que donne le guide.

**L'ordre de priorité** : décisions du chef, [règles d'interface](regles-interface.md), charte, puis le guide. Un guide ne justifie ni une dépendance nouvelle, ni la réécriture d'un écran qui marche.

## 2. Le mobile (React Native, Expo)

Ces guides ne s'y appliquent pas. Suivre `mobile/AGENTS.md` et les skills `expo-*`, `react-native-best-practices` et `conception-mobile`.

## 3. Focus, mouvement, couleur des boutons

Demande du chef du 12 déc. Les règles existent ; elles se vérifient dans chaque PR d'interface.

| Ce que veut le chef | Règle | Ce que cela demande |
|---|---|---|
| L'élément actif se voit bien | RI-16 | contour de la charte, sur tout ce qui prend le focus, jamais caché par une barre |
| Transitions fluides | RI-35, RI-36, RI-51 | une animation explique un changement (entrée, sortie, déplacement) ; courte (repère : 150 à 250 ms), sur `transform` et `opacity` ; coupée si la personne demande moins d'animations |
| Couleurs de bouton stratégiques | RI-01, RI-03 | **une** action pleine par zone, les autres en contour ou en texte ; le rouge pour une action destructrice seulement ; la couleur ne porte jamais seule le sens |
| Pas de doublon, ce qui va ensemble est groupé | RI-02 | une information a un seul endroit ; un portail ne montre que ce que son rôle utilise |

## 4. Sécurité

La référence est **OWASP ASVS 5.0.0, niveau 2** (chef, 11 déc.) : [grille des 253 exigences](../conformite/asvs-5.0-niveau-2.md), [plan de conformité](conformite.md). Toute route, tout fichier déposé et tout droit passent par le skill `securite-droits`. Le contrôle est côté serveur ; un bouton caché ne protège rien. EXP-08 (test d'intrusion) vérifie le tout avant une école extérieure.
