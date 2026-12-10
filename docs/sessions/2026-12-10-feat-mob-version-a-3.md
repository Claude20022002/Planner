# Session du 2026-12-10 (3) · MOB-12a · `feat/mob-version-a`

| | |
|---|---|
| Fait par | Claude Code (Opus 5.5) |
| Chantier | MOB |
| Dossier de travail | `..\travaux-planner\mob-version-a` |
| Dernier commit de code | `a11d0a61` |

## Objectif de la session

Étapes 1 à 3 du prompt de reprise : barre à trois onglets, écran Moi, puis les améliorations du § 4.4 sur Maintenant (A1, A3 à A20, A23, A14), un commit et un rendu par groupe.

## Plan

[docs/conception/application/mob-version-a.md](../conception/application/mob-version-a.md), questions 1 à 20 et § 4.4 (A1 à A28), validé.

## Fait

- `f219effa` : barre à trois onglets (question 17) : Maintenant, Mes cours, Moi ; fond plein, icônes Lucide (Clock, BookOpen, UserRound) avec libellé ; onglets semaine et scan retirés ; `compte.jsx` devient `moi/reglages.jsx`, `bibliotheque.jsx` passe dans la pile ; liens d'alerte `/emploi-du-temps` et `?date=` vers Maintenant. Les textes de A sont coupés en `textesFr.js` et `textesEn.js`. Nouveaux cadres : `Page.jsx` (pages de la pile), `Ligne.jsx` (lignes et groupes).
- `c84bd928` : Moi (§ 4.2, A25) : initiales, nom et niveau ; cartes à grand chiffre (Nouveautés d'abord, Notes, Documents) ; Réglages ; « À l'école » (Bibliothèque, Offres de stage, Activités) ; déconnexion en dernière ligne, confirmée par une fenêtre à boutons verbes (RI-07, RI-26). Réglages et Notes refaits dans le style de A. Nouveaux : `useLecture.js` (copie puis réseau, générique), `useMoi.js`, `Initiales.jsx`, `CarteChiffre.jsx`, `Choix.jsx`, `Confirmation.jsx`, `moi/notes.jsx`.
- `34697a02` : carte du moment : barre de progression et « encore N min » (A1), lieu complet (A3), « Demain à 8 h 30 » (A4). Fond du moment teinté de la couleur de l'école, contrastes vérifiés (`teinte.js`).
- `473ff669` : fil du jour (A5 à A10) : pauses entre les séances, repère « maintenant », durée, lieu complet, noms en casse normale, bord d'accent sur la séance en cours (`fil.js`).
- `a7564e79` : jours et semaines (A11 à A13) : point sous les jours avec cours, plage « 7 – 13 décembre », bouton « Aujourd'hui ».
- `ef04012b` : en-tête (A15 à A17) : pastille du nombre de nouveautés, mois dans le titre, « mis à jour il y a N min ».
- `abf8e6e5` : couleurs et forme (A18 à A20) : ombre de carte de la charte (en clair seulement), rayons de la charte, couleur de l'école vérifiée en clair et en sombre.
- `0d162c58` : entrée du fil en cascade légère (A23), coupée si l'utilisateur réduit les animations.
- `a11d0a61` : glissé d'un jour à l'autre sur le fil (A14), PanResponder, sans dépendance ; sens inversé de droite à gauche (RI-42) ; la bande et les boutons restent (RI-40).

## Vérifié

- `npx jest` : 236 tests verts (44 suites). `npx expo lint` : 0 erreur, 3 avertissements déjà présents dans `i18n.js`.
- Rendu sur l'émulateur (Expo Go, compte fictif du jeu d'essai), à chaque groupe : les trois onglets ; Mes cours en clair, en sombre, à 200 % et à 320 dp ; Moi en clair, en sombre à 200 %, à 320 dp (fenêtre de déconnexion vue, puis « renoncer » : la session reste) ; Réglages et Notes ; carte du moment en cours (clair et sombre) ; fil (pause, durées, bord, lieu, « rez-de-chaussée », « déplacé ») ; bande des jours ; en-tête ; ombre et rayons (clair et sombre) ; cascade (aucune erreur au journal) ; glissé vers la gauche (jour suivant), vers la droite (retour), défilement vertical intact.
- Émulateur laissé à font_scale 1.0, densité d'origine, thème clair.
- `node scripts/verifier-neutre.mjs` : passe (aucun nom d'école écrit en dur).
- Non lancé : aucun essai sur iOS ni en arabe (le sens de droite à gauche est testé par Jest seulement).
- Fichier du module `MOB-application.md` non modifié : il décrit l'application de `main` (onglets `index`, `semaine`, `scan`…) ; il changera si la version A est retenue au test A/B/C.

## Écarts avec le plan

- Fichiers nouveaux hors de la liste du § 5 : `Page`, `Ligne`, `useLecture`, `useMoi`, `Initiales`, `CarteChiffre`, `Choix`, `Confirmation`, `teinte`, `fil`, `cascade`, `glisse`, `textesFr`/`textesEn`, `moi/notes`. Raison : composants partagés par plusieurs écrans, ou fichiers coupés pour rester sous 300 lignes.
- `src/documents/fichiers.js` modifié (`nombreDocumentsGardes()`, pour la carte Documents de Moi). Il n'est pas dans la liste du socle, mais il n'appartient pas à A : à faire relire par le coordinateur.
- A7 : une pause reste « pause », sans règle « pause déjeuner », pour ne pas supposer d'horaire.
- A18 : l'ombre vient du jeton de la charte : aucune couleur de la charte ne s'intercale entre le fond de l'écran et les cartes.
- A19 : seulement vérifié (la couleur de l'école tient en clair, et passe au bleu clair de la charte en sombre). Une teinte éclaircie de la couleur de l'école en sombre changerait la réponse à la question 3 : voir Q2.
- Moi montre le niveau sous le nom, pas le groupe : la connexion ne renvoie pas le groupe.
- La carte Documents compte les copies gardées sur le téléphone et ouvre la bibliothèque (pas de liste de titres).
- Restent dans le code, sans écran qui les montre : `semaine/CarteSeance`, `FicheSeance`, `GrilleSemaine`, `VueMois`. Ils seront retirés quand les pages de la pile seront faites, si aucune ne s'en sert.

## Questions

| N° | Question | Réponse proposée | État |
|---|---|---|---|
| 1 | Pause de midi : la nommer « pause déjeuner » (A7) ? À partir de quelle heure et de quelle durée ? | Garder « pause » tant que l'école ne donne pas la règle | à Whissy |
| 2 | En sombre, une teinte éclaircie de la couleur de l'école plutôt que le bleu clair de la charte (A19) ? | Garder le bleu clair de la charte (question 3 inchangée) | à Whissy |
| 3 | Le texte de la proposition d'alertes (« Vous pourrez changer d'avis dans Compte », dans `i18n.js`) cite un onglet qui n'existe plus. Le corriger en « Moi › Réglages » ? `i18n.js` est hors des fichiers de A | Le corriger dans une PR à part, ou avec l'accord du coordinateur | au coordinateur |
| 4 | Changer son mot de passe une fois connecté : l'application ne le permet pas (`changer-mot-de-passe.jsx` ne sert qu'au premier accès). Faut-il une ligne dans Réglages ? | Le demander au socle, hors de A | au chef |
| 5 | A22 (retour haptique) demande `expo-haptics` | Attendre l'accord du chef | au chef (déjà posée) |

## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-12a → en cours, branche `feat/mob-version-a`, PR brouillon #471.
- Étapes 1 à 3 du prompt de reprise faites ; A2 attend la PR du socle, A22 attend l'accord du chef.

## Reste à faire, dans l'ordre

1. Mes cours et fonctions (étape 4) : A24 (carré d'initiales dans Mes cours), A26 (recherche au-delà de 8 cours, avec l'état « aucun résultat »), A27 (rappel local 10 min avant, `expo-notifications`, désactivé par défaut, réglable dans Réglages), A28 (« Ajouter à mon calendrier » visible depuis Maintenant), puis A21 (point de couleur du cours).
2. Pages de la pile : `seance/[id]`, `nouveautes`, `cours/[classe]` ; écrans d'accès (question 15) ; un rendu à chaque écran ; retirer ensuite les composants `semaine/*` qui ne servent plus.
3. En attente d'autres : A2 et « supports nouveaux » (PR du socle), A22 (`expo-haptics`, accord du chef), absences, enseignant et mesures (lots 1 et 2).

## Commandes pour le chef de projet

La branche attend la relecture de la session qui coordonne la version A.

```powershell
git -C "..\travaux-planner\mob-version-a" push origin feat/mob-version-a
```

La PR brouillon #471 existe déjà : pas de `gh pr create`.

## Prompt de reprise

```text
Tu reprends MOB-12a, la version A de l'application mobile de Planner (test A/B/C, A = Whissy),
chantier MOB, branche feat/mob-version-a, dossier ..\travaux-planner\mob-version-a (PR brouillon #471).
Une autre session Claude coordonne la version A et relit tes commits ; tu ne pousses jamais.

Lis d'abord : AGENTS.md, CLAUDE.md, mobile/AGENTS.md (lire la doc de la SDK installée), le plan validé
docs/conception/application/mob-version-a.md (questions 1 à 20, § 4.4 : A1 à A28),
docs/plan/regles-interface.md, le skill conception-mobile, et la fiche
docs/sessions/2026-12-10-feat-mob-version-a-3.md (cette session : fait, écarts, questions).

Où en est le travail : barre à trois onglets (Maintenant, Mes cours, Moi), Moi, Réglages et Notes faits ;
sur Maintenant, A1, A3 à A20, A23 et A14 (glissé) faits, chacun rendu sur l'émulateur. 236 tests verts,
lint sans erreur. Cadres réutilisables dans mobile/src/a/ : Page.jsx (pages de la pile), Ligne.jsx,
useLecture.js (copie puis réseau), Choix.jsx, Confirmation.jsx, Initiales.jsx, CarteChiffre.jsx ;
textes de A dans textesFr.js et textesEn.js (mêmes clés, testé).

Reste, dans l'ordre :
1. Mes cours et fonctions : A24 (carré d'initiales), A26 (recherche au-delà de 8 cours, état « aucun
   résultat »), A27 (rappel local 10 min avant, expo-notifications, désactivé par défaut, réglable dans
   Réglages), A28 (« Ajouter à mon calendrier » visible depuis Maintenant), puis A21 (point de couleur) ;
2. pages de la pile (seance/[id], nouveautes, cours/[classe]) et écrans d'accès (question 15), un rendu
   à chaque écran ; puis retirer semaine/CarteSeance, FicheSeance, GrilleSemaine, VueMois s'ils ne
   servent plus.
En attente : A2 et « supports nouveaux » (PR du socle), A22 (expo-haptics, accord du chef), absences,
enseignant et mesures (lots 1 et 2). Questions de la fiche : pause déjeuner (A7) et couleur de l'école
en sombre (A19) à Whissy ; texte « changer d'avis dans Compte » de i18n.js au coordinateur ;
changement de mot de passe connecté au chef.

Pour l'essai sur l'émulateur essai_planner (ANDROID_HOME = C:\Users\Z_THINKBOOK\tools\android-sdk) :
Docker Desktop puis docker start planner_mysql ; serveur local du dépôt principal (cd backend && npm run dev) ;
Metro : d'abord curl http://localhost:8083/status ; s'il ne répond pas, dans mobile/ :
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000 npx expo start --port 8083 --go --clear (sans CI=1) ;
ouvrir par adb shell am start -a android.intent.action.VIEW -d exp://10.0.2.2:8083 host.exp.exponent ;
connexion : premier étudiant fictif du jeu d'essai, vérifié d'abord par une seule requête à
/api/auth/login du serveur local, jamais d'essais au hasard ; pas de lien direct vers une route ;
s'il se bloque (écran noir, sans barre d'état) : adb reboot ; une capture avant chaque appui ;
jamais la touche retour sur l'écran de connexion ; après un essai à 200 % ou à 320 dp, remettre
font_scale 1.0 et wm density reset. Captures dans le scratchpad, jamais dans le dépôt.

Règles : ne pas copier les écrans de la version C ; ne pas toucher au socle (api/donnees.js, cache.js,
auth/regles.js, appel/*, backend/, shared/) : ce qui manque se demande en PR à part ; pas de code hors
du plan validé ; fichiers de moins de 300 lignes avec commentaire de rôle, noms en français ;
ne jamais lancer prettier (pas de configuration dans le projet) ; npm test et npx expo lint avant
chaque commit ; git add <fichiers>, jamais git add . ; jamais de git push ; suivi.md non modifié ;
fiche de session en fin de session (skill fin-de-session).
```
