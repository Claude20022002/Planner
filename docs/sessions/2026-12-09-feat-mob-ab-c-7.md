# Session du 2026-12-09 · MOB-ab-c · `feat/mob-ab-c` (7)

| | |
|---|---|
| Fait par | Claude Code ; l'agent de Cursor dans le même dossier |
| Chantier | MOB, bloc D du pilote ; test A/B/C, version C |
| Dossier de travail | `..\travaux-planner\mob-ab-c` |
| Dernier commit | `55c7cfaa` ; cette fiche est le commit suivant |

Suite de la fiche [2026-12-09-feat-mob-ab-c-5.md](2026-12-09-feat-mob-ab-c-5.md). La fiche 6 est celle de Cursor (corrections de relecture).

## Objectif de la session

Relire le travail de Cursor (Études, questions de classe), puis répondre au retour du chef après son essai sur téléphone : barre inchangée, pages en ancien style, éléments mal placés, animations, textes à humaniser, planning à améliorer, école à identifier.

## Fait

| Commit | Par | Contenu |
|---|---|---|
| `1a9babd2`, `1e244158` | Cursor | corrections Études (convocation par `mes-examens`, borne des 100 présences, crochet `useEcranEtudes`, cache allégé, mois lisibles) |
| `5924a5e4`, `9cbe162b`, `9ebf2879` | Cursor | écran des questions de classe : liste, fil, poser, signaler, retirer |
| `8ff0590e` | Cursor | corrections de ma relecture : « Signaler » seulement sur le message d'un autre, bouton inactif sans motif, « depuis » au lendemain, examens reclassés à l'affichage, vingt passés, pages gardées au retour sur la liste, dates à l'heure de l'école |
| `06a223ec` | Claude | **avenant 2, § 10 validé** : reprise visuelle, questions 38 à 46 |
| `73ae0624` | Claude | skill `humanizer` (blader/humanizer 4.0.0, MIT, `SKILL.md` seul), note de Planner en tête, `SOURCES.md` |
| `508ded29` | Claude | rubriques Absences, Mes examens, Calendrier dans l'onglet Études ; **rubrique Jeux retirée de Ressources** (les jeux s'ouvrent par le scan) ; test |
| `55c7cfaa` | Claude | `ECRAN_QUESTIONS = true` : le détail du cours mène aux trois écrans de questions |

**Verdict de relecture** : à corriger (neuf points d'Études, puis cinq points et trois finitions) ; tout est corrigé et relu. Relancé par moi : suite complète 46 suites, 291 tests verts ; `eslint src` 0 erreur (3 avertissements existants dans `i18n.js`) ; `verifier-neutre` OK. Non relancé : rien sur téléphone ni émulateur.

## Plan § 10 (validé par le chef le 9 déc.)

Décisions : barre flottante en pilule (38) ; quatre chantiers (39) ; jeux et quiz par le scan seulement (40) ; animations écran à écran, listes et cartes, ouverture (41) ; textes humanisés FR puis EN, sans point médian (42) ; Planning s'ouvre sur Jour (43) ; badge de l'école en haut de chaque onglet (44) ; l'école doit mieux apparaître à l'ouverture (45) ; moi socle, planning, accueil, Cursor le reste (46).

**Constat qui motive le plan** : seuls la barre, le détail du cours, Études et questions sont au style de l'avenant 2. Planning, Aujourd'hui, Ressources, Compte, scanner, quiz, jeux, devoirs, annonces, stages sont en ancien style (feuilles de style maison, `MaterialCommunityIcons`, capitales espacées, police « panneau »).

## Reste à faire (ordre du § 10)

1. **Socle** : barre flottante en pilule (`(onglets)/_layout.jsx`, `verre/`), en-tête commun `board/Ecran` au nouveau style, badge de l'école (logo et nom court de `GET /api/etablissement`, copie dans `src/ecole.js`), règle « pas de point médian » dans les composants communs, mesure de la pilule à 320 px.
2. **Planning** : Jour par défaut (dernière vue gardée), barre de vues en pilules, `CarteSeance` refaite, grille avec curseur « maintenant », mois à points de couleur ; `MaterialCommunityIcons` retirée.
3. **Aujourd'hui** (moi) ; **Ressources, Compte** (Cursor, après le socle).
4. **Écrans d'action** (Cursor) : scanner, quiz, jeux, résultats, devoirs, annonces, stages, bibliothèque.
5. **Textes** : `humanizer` en mode fichier sur `i18n.js` et les `textes.js` (français, puis anglais recalé) ; retirer les 43 points médians ; ne rien changer au sens des phrases de confidentialité.
6. **Animations** : poussée native pour les pages de détail, fondu pour ce qui se pose par-dessus, cascade de 40 ms au premier affichage, ouverture au lancement avec l'école plus présente (durée bornée, jamais plus de 2,5 s d'attente du serveur) ; `useReducedMotion` partout.
7. Six icônes animées maison (réponse 23), section 0 de `comparaison-abc.md`, mesure MOB-03, étape 4 (tâches chronométrées, tableau A/B/C).
8. Dépôt d'un fichier depuis le téléphone (`expo-document-picker`) : plus tard, à l'étape Études.

## Pour le coordinateur

- **Au chef (serveur)** : `GET /api/examens/mes-examens` renvoie aussi les noms et prénoms des surveillants à l'étudiant (l'application ne les lit pas). Faut-il les retirer côté serveur ?
- **Aussi** : « Passés » de `mes-examens` n'a pas de borne de date côté serveur (l'écran en montre vingt).
- `.agents/` et `skills-lock.json` restent non suivis ; `i18n.js` dépasse 300 lignes ; les `textes.js` d'Études et de questions sont lus directement par leurs écrans, sans passer par `i18n.js`.
- SDK 58 contre A/B en 57 ; conflit possible avec la version A sur `connexion.jsx` et `Formulaire.jsx` ; les présences demandent un filtre de date côté serveur ; une demande d'e-mail de l'enseignant au serveur.
- Les skills `conception-mobile` et `humanizer` du dépôt ne sont pas chargés comme skills dans une session ouverte sur `mot-14-tableau` : lire leur `SKILL.md` depuis le dossier de travail.
- Rien poussé. Le chef pousse.

## Commandes pour le chef

```powershell
git -C "..\travaux-planner\mob-ab-c" push origin feat/mob-ab-c
```

## Prompt de reprise

> Tu reprends la version C du test A/B/C de l'application mobile de Planner (branche `feat/mob-ab-c`, dossier `..\travaux-planner\mob-ab-c`). Lis `AGENTS.md`, `mobile/AGENTS.md`, la fiche `docs/sessions/2026-12-09-feat-mob-ab-c-7.md` et le **§ 10** de `docs/conception/application/mob-ab-c-etude-parcours.md` (validé par le chef le 9 déc. : barre flottante en pilule, un seul style, planning amélioré, école visible, textes humanisés). Règles : jamais `git push` ; `git add <fichiers>` ; fichiers de 300 lignes au plus ; un test par correctif ; `suivi.md` non modifié ; données fictives, aucun nom d'école dans le dépôt (`node scripts/verifier-neutre.mjs` doit passer) ; ne touche pas MOB-02, MOB-08, MOB-01, ADM-03, `backend/tests/**`. Lis `.claude/skills/conception-mobile/SKILL.md` avant tout écran, puis `expo-design-system`, `expo-animation`, `expo-router` et `react-native-best-practices` selon le besoin, et `.claude/skills/humanizer/SKILL.md` pour les textes. Commence par le **socle** (chantier 1 du § 10) : barre flottante en pilule, en-tête `board/Ecran`, badge de l'école ; mesure la pilule à 320 px et à 200 % de texte. Puis le Planning (Jour par défaut). Cursor reçoit Ressources, Compte et les écrans d'action après le socle commité et relu (boîte : `..\boites\cursor\entree\`). Pièges : CRLF (éditer avec Python, `newline=""`), `$'\r'` ne passe pas dans le shell de l'outil, `MSYS_NO_PATHCONV=1` pour `git show ref:chemin`, chemins absolus pour les fichiers temporaires.
