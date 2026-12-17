# MOB-ab-c, version C : tous les écrans, leur contenu et leur propriétaire

| | |
|---|---|
| **Validé** | **par le chef, 9 déc., vers 13 h 45** (« oui pour tout » : cet inventaire, la vue Liste gardée, `expo-document-picker` gardé) |
| Plan parent | § 10 de [mob-ab-c-etude-parcours.md](mob-ab-c-etude-parcours.md) (style, effets, contraintes) |
| Équipe | Claude (intégrateur), Cursor (boîte `boites\cursor`), Whissy (issue #459, PR vers `feat/mob-ab-c`) |

Un écran n'a qu'**un propriétaire** : lui seul écrit son fichier et ses composants. Un besoin dans le fichier d'un autre passe par l'intégrateur. **P0** : avant la démo du 9 déc. vers 14 h. **P1** : après.

Règles communes à tous les écrans (§ 10) : NativeWind et Lucide, `ui/Appui`, cartes `bg-cellule`, squelette pendant le chargement, message clair hors connexion, aucun point médian, 320 px et texte à 200 %, mouvement réduit respecté, **aucune redondance** (une information n'a qu'une place).

## 1. Onglets

| Écran | Fichier | Contenu attendu | État | Propriétaire | Priorité |
|---|---|---|---|---|---|
| Aujourd'hui | `(onglets)/index.jsx` | prochaine séance, changements, reste du jour, prochain jour de cours, **À venir** (examens, événements, vacances), **Annonces** | fait (`45e116d9`) | Claude | P0 |
| Planning | `(onglets)/semaine.jsx`, `src/semaine/*` | Semaine (à l'ouverture), Mois avec ses trois cartes (un événement du jour ouvre son écran), Liste (gardée, chef, 9 déc.) ; vue Jour retirée | fait (PR #460) | Whissy | P0 |
| Scanner | `(onglets)/scan.jsx`, `scanner.jsx` | présence, rejoindre un quiz ou un jeu diffusé | fait (Cursor) | Cursor | — |
| Études | `(onglets)/etudes.jsx` | cours et supports, absences, examens, calendrier | fait | Cursor | P1 : cascade |
| Ressources | `(onglets)/ressources.jsx` | offres de stage, partager mon stage, bibliothèque | fait | Cursor | P1 : cascade |
| Compte | `(onglets)/compte.jsx`, `src/compte/*` | photo, identité, **Carrière** (CV, LinkedIn), alertes, téléphone, langue, thème, sur le web, mot de passe, déconnexion | fait (`58e6f113`, `68c4c306`) | Cursor | P0 |

## 2. Pages de détail et d'action

| Écran | Fichier | Contenu attendu | Propriétaire | Priorité |
|---|---|---|---|---|
| Séance | `seance/[id].jsx` | cours, salle, enseignant, supports, questions de classe | Claude | — |
| **Événement** (nouveau) | `evenement/[id].jsx` | titre, date et horaires, lieu, programme, **S'inscrire** (lien), date limite d'inscription ; affiche si l'annonce liée en a une (après la migration) | Claude | fait (`8ccaa9d6`) |
| Alertes et annonces | `alertes.jsx`, `annonce/[id].jsx` | annonces de l'école puis alertes de planning ; une annonce, sa pièce jointe (affiche) | Claude (repris de Cursor) | P0 : relecture |
| Offre de stage | `stage/offres/[id].jsx` | offre, postuler, **retours d'anciens stagiaires de la même entreprise** | Claude | fait |
| Offres de stage | `stage/offres/index.jsx` | liste filtrée par filière, recherche | Cursor | — |
| Partager mon stage | `stage/partager.jsx` | retour d'expérience, note, photo | Cursor | — |
| Bibliothèque, module, document | `(onglets)/bibliotheque.jsx`, `module/[code].jsx`, `document/[id].jsx` | supports, avis de stage, idées de projets | Cursor | — |
| Cours d'une classe, questions | `cours/[classe].jsx`, `questions/[classe]/*` | supports du cours, questions de classe | Cursor | — |
| Absences, examens, calendrier | `etudes/*.jsx` | taux d'absence, convocations, année ; toucher un événement ouvre son écran | Cursor | P1 |
| Quiz, jeux, résultats | `quiz.jsx`, `quiz-direct/[id].jsx`, `jeu-direct/[id].jsx`, `partie/[id].jsx`, `resultats/[id].jsx`, `simulation.jsx`, `terminal.jsx`, `(onglets)/jeux.jsx` | ouverts par le scan seulement | Cursor | — |
| Devoir | `devoir/[id].jsx` | caché (`DEVOIRS_ACTIFS`) | Cursor | — |
| Téléphone | `telephone.jsx` | appareil de présence | Cursor | — |

## 3. Parcours de connexion

| Écran | Fichier | État | Propriétaire | Priorité |
|---|---|---|---|---|
| Installation (adresse de l'école) | `installation.jsx` | ancien style (`auth/Formulaire.jsx` en feuille de style) | Whissy, après le Planning | P1 |
| Connexion | `connexion.jsx` | refaite à l'avenant 1, formulaire à reprendre | Whissy | P1 |
| Mot de passe oublié, réinitialiser, changer | `mot-de-passe-oublie.jsx`, `reinitialiser-mot-de-passe.jsx`, `changer-mot-de-passe.jsx` | ancien style | Whissy | P1 |

Conflit possible avec la version A sur `connexion.jsx` et `auth/Formulaire.jsx` : à signaler dans la PR.

## 4. Écrans nouveaux qui demandent le serveur (décision du chef)

| Écran | Ce qu'il faut côté serveur | Proposition |
|---|---|---|
| **Mes demandes de documents** et **suivi d'une demande** (attestation, relevé, certificat) | aujourd'hui le serveur **délivre** un document (DOC-01) mais ne connaît pas de **demande** de l'étudiant. Il faut une table de demandes avec un état (envoyée, en cours, **bloquée** avec motif, prête, retirée), les routes et l'écran de l'administration : **migration** | plan de conception à part (DOC), après la démo ; l'écran mobile : liste des demandes, frise des états, motif d'un blocage (« situation financière à régulariser »), document prêt à ouvrir |
| **Événement avec affiche, lieu et inscription** | l'événement n'a ni affiche, ni lieu, ni lien d'inscription, ni date limite. Pour la démo : lieu, programme, lien et date limite dans la **description** ; l'affiche dans une **annonce** liée | après la démo : colonnes `lieu`, `lien_inscription`, `inscription_avant`, `id_annonce` (migration) |
| **Photo et CV sur le serveur** | aujourd'hui sur le téléphone seulement | après la démo, avec la question des données personnelles |

## 5. Ordre de travail

1. **P0, avant la démo** : Whissy finit le Planning (PR à 13 h 30) ; Cursor finit le Compte et Carrière (rapport à 13 h 15) ; Claude écrit l'écran Événement, relit Alertes et Annonces, intègre.
2. **P1, après la démo** : Whissy, parcours de connexion ; Cursor, cascade et états vides d'Études et de Ressources ; Claude, plan des demandes de documents (avec le chef) et icônes animées.
