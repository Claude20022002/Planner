# Session du 2026-12-05 · étude du style mobile (UIX-10h proposé) · `etude/mob-style-application`

| | |
|---|---|
| Fait par | Whissy (`WhissyMt`), avec Claude Code (Claude Opus 5.5) |
| Chantier | MOB, avec UIX (étude demandée par Whissy le 5 déc. ; identifiant à attribuer par le coordinateur) |
| Dossier de travail | `..\travaux-planner\etude-style-mobile` (branche partie de `main` à `0d06663a`) |
| Dernier commit | `acdf26ec` (prototype), puis cette fiche avec les captures |

## Objectif de la session

Proposer un meilleur style pour l'application mobile, d'après le site vitrine et les applications d'emploi du temps du domaine ; trouver des skills, une bibliothèque d'icônes animées et une bibliothèque de composants ; puis montrer la proposition sur un prototype, dans une PR en brouillon.

## Plan

[docs/conception/application/etude-style-mobile.md](../conception/application/etude-style-mobile.md) : l'étude (§ 1 à 10) et le résultat du prototype (§ 11). **Non validée** : le chef tranche les questions du § 8. Le prototype a été construit avant ces réponses, à la demande de Whissy (« construire maintenant ») : il ne part pas en production. Les écarts avec le § 9 sont au § 11.3.

## Fait

- Plugin Expo de Claude Code installé (`expo@anthropic-plugin-directory`) ; méthode d'audit du skill `expo-design-system`.
- `8e69fa3e` l'étude : audit de l'application (tailles, espaces, rayons, couleurs écrites à la main), site vitrine à la largeur d'un téléphone, applications du domaine, bibliothèques (icônes : Lucide et `lucide-animated` ; composants : jeu maison plutôt que React Native Reusables, HeroUI Native, gluestack, Tamagui ou Paper), propositions, 8 questions, plan du prototype.
- `acdf26ec` le prototype : thème complété (texte, espaces, ombre, mouvement, fonds des pastilles), `mobile/src/ui/` (Icone, IconeVivante, Bouton, Choix, Pastille, Carte, EtatVide, Texte, mouvement, tons), barre d'onglets, Tableau, Semaine, Compte, Connexion ; `lucide-react-native` 1.88.0 ; `styleEtude.test.js`.
- Cette fiche, le § 11 de l'étude et les captures avant et après (`docs/conception/application/captures-style-mobile/`, 8 images, 1 Mo).

## Vérifié

- Tests de l'application : 103 réussis sur 103 (23 fichiers).
- `expo lint` : 0 erreur, 3 avertissements déjà présents (`i18n.js`).
- `expo export --platform android` : le paquet se construit ; 5 520 664 → 5 565 030 octets.
- Émulateur Android 15 (Expo Go, SDK 57) : Tableau, Semaine (liste, semaine suivante, grille, vide), Compte, en clair et en sombre ; déconnexion, puis connexion d'un étudiant de démonstration par le nouveau bouton, œil Lucide qui bascule.
- Non vérifié : téléphone physique, iOS, « réduire les animations » activé sur l'appareil.

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 à 6 | Questions au chef de l'étude (§ 8) : identifiant, Lucide, jeu maison, pilule, fond de la barre d'onglets, Lottie | reposées au chef dans un commentaire de la PR #383 (Whissy, 5 déc., 21 h) | en attente (chef) |
| 7 | Séances fictives dans la base locale | oui (Whissy) | réglée |
| 8 | Captures : école fictive | oui (Whissy) | réglée |

## État laissé

- État, pour `suivi.md` (le coordinateur le reporte) : étude du style mobile → étude et prototype faits, PR en brouillon, en attente des réponses du chef (§ 8) ; identifiant à attribuer (proposition UIX-10h).
- **Base locale `hestim_planner` modifiée pour l'essai, à remettre** (rien dans le dépôt) :
  - identité de l'école : « École Exemple » (sauvegarde de la ligne d'origine dans le dossier de travail de la session) ;
  - dix séances fictives (`Affectations.commentaire = 'essai-style'`) et la publication de décembre de la filière 1 (`EnvoiEdt`) ;
  - étudiant 83 : `email` et `identifiant` fictifs ;
  - comptes d'essai de MOB-11 (80 à 83, enseignant 3), voir la fiche de MOB-11.
- Serveurs encore lancés sur ce PC : serveur de développement (port 5000), Expo (8081), émulateur `essai_planner`, site vitrine (4321).

## Reste à faire, dans l'ordre

1. Le chef répond aux questions du § 8 de l'étude ; le coordinateur attribue l'identifiant (et la branche se renomme si besoin).
2. Si le style est retenu : mise en production en `feat/`, plan court, un commit par écran, l'audit du § 2.2 refait à chaque fois ; finir de remplacer Material par Lucide pour retirer `@expo/vector-icons`.
3. Remettre la base locale et arrêter les serveurs (liste ci-dessus).

## Commandes

Branche poussée par Whissy, PR en brouillon ouverte. Après une correction :

```powershell
git -C "C:\Users\Z_THINKBOOK\travaux-planner\etude-style-mobile" push origin etude/mob-style-application
```

Voir le prototype (même Wi-Fi ; adresse du PC donnée par `ipconfig`) :

```powershell
cd C:\Users\Z_THINKBOOK\travaux-planner\etude-style-mobile\mobile; $env:EXPO_PUBLIC_API_URL = "http://<ip-du-pc>:5000"; npx expo start
```

## Prompt de reprise

```text
Tu travailles pour Whissy (GitHub WhissyMt), collaboratrice de Planner (chef : Claude20022002).
Whissy pousse ses propres branches ; seul le chef fusionne sur main. gh est dans
C:\Users\Z_THINKBOOK\tools\gh\bin (connecté en WhissyMt).
Dossier : C:\Users\Z_THINKBOOK\travaux-planner\etude-style-mobile, branche
etude/mob-style-application. Lis d'abord AGENTS.md, docs/plan/README.md, l'étude
docs/conception/application/etude-style-mobile.md (§ 8 questions, § 11 résultat du prototype)
et cette fiche (docs/sessions/2026-12-05-etude-mob-style-application.md).

Fait : étude du style mobile d'après le site vitrine (8e69fa3e) ; prototype (acdf26ec) :
thème complété, composants mobile/src/ui/, icônes Lucide (lucide-react-native 1.88.0),
Tableau, Semaine, Compte, Connexion ; captures avant et après ; PR en brouillon.
Reste : réponses du chef au § 8 ; identifiant (proposition UIX-10h) ; si le style est retenu,
mise en production en feat/ écran par écran. Base locale à remettre (liste dans la fiche).
Pour commencer : lire les commentaires de la PR et les issues « pour:whissy ».

Règles : plan validé avant le code ; questions numérotées avec proposition avant toute
supposition ; jamais git add . ; rien de réel dans le dépôt (public) ; fiche de session
à jour en fin de session ; suivi.md non modifié ; tout écart avec le plan expliqué dans la PR.
```
