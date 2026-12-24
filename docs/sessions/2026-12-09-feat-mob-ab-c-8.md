# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (8)

| | |
|---|---|
| Fait par | Claude Code ; l'agent de Cursor en parallèle dans le même dossier (sa part n'est pas relue) |
| Chantier | MOB, bloc D du pilote ; test A/B/C, version C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit de Claude | `14434dca` ; cette fiche est le commit suivant |

Suite de la fiche [2026-12-09-feat-mob-ab-c-7.md](2026-12-09-feat-mob-ab-c-7.md). Le plan est le § 10 de `docs/conception/application/mob-ab-c-etude-parcours.md` (validé le 9 déc.).

## Objectif

Mes trois chantiers du § 10 : socle, Planning, Aujourd'hui, avec les textes et les animations qui s'y rattachent. Cursor prend Ressources, Compte et les écrans d'action (consigne du 9 déc. 10 h 26 dans `..\boites\cursor\entree\`).

## Fait (commits de Claude)

| Commit | Contenu |
|---|---|
| `85c2c8f8` | **Socle** : barre d'onglets flottante en pilule (`navigation/BarreOnglets.jsx`, mesures et règles dans `barre.js`), en-tête `board/Ecran` sans bandeau (titre sur le fond, badge de l'école sur les écrans racine, bouton retour à gauche des écrans de détail), `ui/BadgeEcole.jsx` (nom court et logo lus sur le serveur, rien sinon), feuille des espaces en Lucide |
| `9a0c8008` | **Planning** : Jour à l'ouverture (dernière vue gardée), barre de vues en pilules, carte de séance (pastille de couleur, séance en cours repérée), grille avec curseur « maintenant » et blocs arrondis, mois à points de couleur, `usePlanning`, `Apparition` (cascade de 40 ms au premier affichage) |
| `984ee5f7` | **Aujourd'hui** : prochaine séance en carte, changements, reste de la journée ; la vedette n'est plus répétée dans la liste ; panneau à volets et lignes de départ retirés |
| `73de31b7` | **Ouverture** : l'école garde 1,3 s (logo plus grand, nom dessous) contre 1,1 s pour Planner ; **2,4 s au total** ; **poussée native** pour toute page de détail, fondu pour `(onglets)`, `scanner` et la connexion |
| `14434dca` | **Textes** : plus de point médian entre deux mots dans `app.*` (français et anglais), anglais recalé sur le sens du français (erreurs de connexion, hors connexion), « Reportée, date à venir » |

Vérifié à la fin : **51 suites, 356 tests verts** ; `eslint src` 0 erreur (3 avertissements existants dans `i18n.js`) ; `verifier-neutre` OK ; `expo export --platform android` compile (bundle de 6,6 Mo). **Rien n'a été vu sur un téléphone ni un émulateur** : la pilule n'est pas mesurée à 320 px (le test ne fait qu'une estimation de largeur de libellé), les animations ne sont pas jugées.

## Écarts et décisions de la session

- **Ouverture : 2,4 s au lieu de 1,8 s.** Le chef a dit que l'école n'apparaît pas assez ; l'exception à RI-22 était de 1,8 s. Constantes dans `intro/sequence.js`, réversibles. **À confirmer par le chef.**
- **Humanizer** : le français était déjà court et concret ; l'apport est surtout la suppression des points médians et le recalage de l'anglais. Pas de réécriture de masse.
- **Hors de mon périmètre** : `shared/i18n` (libellés `board.*` et `status.*` partagés avec le site) et `shared/simulations/i18n.js` (textes des jeux, avec des points médians) ne sont pas touchés ; seul `status.a_reprogrammer` est surchargé dans `i18n.js` du mobile.
- `Appui` a une prop `exterieur` (place de la zone dans sa rangée).
- J'ai remis en forme `etudes/salle.js`, `etudes/examens.jsx`, les écrans de questions et `seance/*` pour retirer le point médian (fichiers de Cursor d'avant ce chantier, hors de sa liste actuelle).

## Reste à faire

1. **Relire le travail de Cursor** (Ressources, Compte, écrans d'action) quand son rapport arrive dans `..\boites\cursor\sortie\` : skill `relecture-branche`, périmètre de la consigne du 10 h 26.
2. **Essai sur téléphone** par le chef : barre flottante (320 px, texte à 200 %), Planning (Jour, Liste, Semaine, Mois), Aujourd'hui, ouverture ; corriger ce qui sort mal.
3. Cascade (`Apparition`) dans les listes des écrans de Cursor, si le chef la veut ; transition des feuilles (fondu) à vérifier.
4. Six icônes animées maison (réponse 23), section 0 de `comparaison-abc.md`, mesure MOB-03, étape 4 (tâches chronométrées, tableau A/B/C).
5. Dépôt d'un fichier depuis le téléphone (`expo-document-picker`) : plus tard.

## Pour le coordinateur

- **Au chef (serveur)** : `GET /api/examens/mes-examens` renvoie aussi les noms des surveillants à l'étudiant (non lus par l'application). « Passés » n'a pas de borne de date.
- `shared/` : points médians restants (`status.a_reprogrammer` côté site, textes des simulations) à traiter avec le propriétaire du site.
- `.agents/` et `skills-lock.json` restent non suivis ; `i18n.js` dépasse 300 lignes ; SDK 58 contre A/B en 57 ; conflit possible avec la version A sur `connexion.jsx` et `Formulaire.jsx` (j'ai changé une ligne de `textesInstallation.js`).
- Rien poussé. Le chef pousse.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

> Tu reprends la version C du Planner mobile (test A/B/C), branche `feat/mob-ab-c`, dossier `..\travaux-planner\mob-ab-c`. Je suis la session qui n'est pas la coordination. Lis `AGENTS.md`, `CLAUDE.md`, la fiche `docs/sessions/2026-12-09-feat-mob-ab-c-8.md` et le § 10 de `docs/conception/application/mob-ab-c-etude-parcours.md`. Règles : jamais `git push` ; `git add <fichiers>` ; fichiers ≤ 300 lignes ; un test par correctif ; `suivi.md` non modifié ; données fictives, aucun nom d'école ; `node scripts/verifier-neutre.mjs` passe ; pièges : CRLF dans le dossier (vérifier avec `od -c`), commits par pathspec (`git commit -- <fichiers>`) car Cursor commite dans le même dossier. Socle, Planning, Aujourd'hui, ouverture et textes sont faits et commités (non vus sur téléphone). Commence par lire les rapports de Cursor dans `..\boites\cursor\sortie\`, relis son travail (`relecture-branche`, périmètre : Ressources, Compte, écrans d'action, `src/ui/` en ajouts seulement), dépose ses corrections dans `..\boites\cursor\entree\`. Puis les retours du chef après son essai sur téléphone.
