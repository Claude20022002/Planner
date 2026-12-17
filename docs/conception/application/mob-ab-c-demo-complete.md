# MOB-ab-c · Démo complète de la version C (compte étudiant Hamza) — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · chantier MOB ouvert ; version C (MOB-12, test A/B/C) |
| Branche | `feat/mob-ab-c` (dossier `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor) |
| Rédigé par | Claude (session intégratrice de C), le 2026-12-10 |
| **Validé** | par Claude20022002 le 2026-12-10 (questions 1 à 7 selon les propositions ; 8 et 9 renvoyées aux lots B et C) |

## 1. Objet et critère de « terminé »

Le chef veut **montrer toute l'application mobile avec un seul compte étudiant**, sur la base de démo de son PC (`planner_mobabc`), sans écran vide. Demande du 10 déc. : « tout le contenu pour chaque écran », des absences, les endroits où l'étudiant justifie, et le suivi des demandes de documents.

Décisions du chef, le 10 déc. :

- le compte n° 763 (`etudiant@exemple.org`) est **renommé** Hamza BENALI, `hamza.benali@exemple.org`, et garde ses données (fait le 10 déc., base locale seulement) ;
- on reste **en local** ; la Debian n'est pas utilisée pour la démo ;
- l'emploi du temps de **novembre** s'ajoute à celui de décembre (fait le 10 déc. : 50 séances, 4 jours particuliers, fichier privé `prive\demo-mobile\edt-4a-cyb-novembre-2026.json`) ;
- **ni quiz ni jeu** dans le script : ils arrivent quand l'enseignant diffuse un QR code et que l'étudiant le scanne ;
- le contenu réel de l'école est lu dans des fichiers de `prive\`, hors du dépôt ; le script commité n'en contient aucun.

**Terminé** quand, connecté avec Hamza sur l'iPhone du chef, chaque écran du tableau du § 4.1 montre le contenu prévu, et qu'une relance du script ne double rien.

## 2. Ce qui existe

- Scripts de démo : `backend/demo/edtDemo.js` (séances, événements), `annoncesDemo.js`, `stagesDemo.js` ; parties pures testées sans base (`edtFichier.js`, `annoncesFichier.js`, tests dans `backend/tests/demo/`). Le nouveau script suit ce modèle.
- Base locale, groupe « 4A IIIA » (n° 10), relevé le 10 déc. : 72 séances passées, 23 événements, 6 annonces, 4 offres de stage, 9 supports. **Vides** : présences, devoirs, questions de classe, sondages, sessions d'examen ; 2 périodes, mais la frise reste vide. Le groupe n'a qu'un étudiant, Hamza.
- Absences : l'application les déduit des séances terminées sans présence (`mobile/src/etudes/absences.js`, `GET /api/presences/miennes`, 100 présences au plus). `Presences` : `id_affectation`, `id_user`, `source` (`qr` ou `manuel`), `marque_le`, `statut`, `motif`. Aucun statut « justifié » n'est servi à l'application (conception du 9 déc., § 2).
- Examens : `GET /api/examens/mes-examens` (épreuves publiées des groupes de l'étudiant) ; tables `SessionsExamen`, `SessionExamenGroupes`, `PlacementsExamen`.
- Calendrier : `GET /api/calendrier/annees` (année active, `Periodes` S1 et S2) et `GET /api/evenements` sur les bornes de l'année (`mobile/src/etudes/calendrierAnnee.js`).
- Devoirs : `Devoirs.type` vaut `quiz` ou `fichier` ; `DevoirsRendus` porte la note et le commentaire ; écran `app/devoir/[id].jsx`.
- **Demandes de documents** : serveur fait sur `feat/doc-03-demandes` (**PR #464 ouverte**, migration 0113, routes `/api/demandes-documents`) ; les trois écrans mobiles (plan DOC-03, § 4.2) ne sont **pas codés**.
- **Justificatifs d'absence** : rien, ni serveur ni écran. VSC-03 est « à faire » ; le lot 1b de C attend le plan VSC-03a, qui revient au chef.
- Sources réelles, hors du dépôt : `prive\element_demo\` (calendrier académique 2026-2027 de la 4A, examen de l'an dernier, documents de stage), `prive\demo-mobile\carte-des-contenus.md`.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Combien d'absences, et où ? | 7 absences sur 72 séances (taux d'environ 90 %) : 2 en NoSQL, 2 en Robotique, 1 en Théorie des langages, 2 en Anglais ; une semaine sans absence au milieu, pour que le diagramme des semaines ait du relief | oui (10 déc.) | oui |
| 2 | Les séances en distanciel (Coursera) comptent-elles ? | oui, avec une présence `manuel` : sinon elles apparaissent comme des absences | oui (10 déc.) | oui |
| 3 | Des camarades dans le groupe 4A IIIA ? Sans eux, les questions de classe et le sondage n'ont que Hamza | rattacher 12 étudiants fictifs existants (`@hestim.ma`, sans groupe 4A) au groupe ; ils ne se connectent pas | oui (10 déc.) | oui |
| 4 | Le calendrier de l'année | je transcris le PDF académique 2026-2027 de la 4A en JSON dans `prive\demo-mobile\` (semestres, vacances, fériés, périodes d'examens), et le script le charge ; tu le relis avant | oui (10 déc.) | oui |
| 5 | Les examens | les 3 examens écrits de décembre (14, 19 et 24 déc.) et le contrôle continu du 17 nov., publiés pour le groupe, avec une place pour Hamza | oui (10 déc.) | non |
| 6 | Les devoirs (type `fichier` seulement) | 3 devoirs : un rendu et noté (note et commentaire), un rendu en attente de note, un à rendre avant le 18 déc. ; textes fictifs | oui (10 déc.) | non |
| 7 | Les alertes | une par élément récent : devoir noté, nouvel examen publié, rappel du devoir à rendre (en plus des 9 actuelles) | oui (10 déc.) | non |
| 8 | Justificatifs d'absence : quand ? | lot C, après le plan VSC-03a (§ 9) ; un justificatif médical est une donnée de santé, ce qui en fait une décision de sécurité et de légal | | oui pour le lot C |
| 9 | Suivi des demandes de documents : quand ? | lot B : #464 dans `main` puis dans C, puis les trois écrans de DOC-03 (§ 4.2 de son plan), puis 3 demandes de démo (envoyée, bloquée avec « Ce qu'il faut faire », prête) | | oui pour le lot B |
| 10 | Garde-fou du script | il refuse de tourner si `NODE_ENV` vaut `production`, ou si la base ne s'appelle pas `planner_mob…` | oui (10 déc., posée comme question 7) | non |

## 4. Solution

Un script `backend/demo/demoComplete.js`, relancé autant de fois qu'on veut, remplit d'un coup ce qui manque aux écrans existants pour le compte Hamza. Il lit un fichier privé (`prive\demo-mobile\demo-complete.json` : calendrier de l'année, examens, textes des devoirs) ; ce qui est fictif et sans nom réel (choix des absences, notes) est calculé par une partie pure, testée sans base.

```mermaid
sequenceDiagram
    participant C as Chef (PowerShell)
    participant S as demo/demoComplete.js
    participant P as demoCompleteFichier.js (pur)
    participant B as Base planner_mobabc
    C->>S: node demo/demoComplete.js <fichier privé> --etudiant hamza.benali@exemple.org
    S->>S: garde-fou (production, nom de la base)
    S->>B: séances passées du groupe, année active
    S->>P: séances, fichier
    P-->>S: présences à créer, absences choisies, devoirs, examens, périodes
    S->>B: une transaction : findOrCreate de chaque ligne
    S-->>C: bilan (présences, absences, devoirs, examens, périodes, alertes)
```

### 4.1 Écran par écran

| Écran | Ce qu'il montrera | D'où vient le contenu | Lot |
|---|---|---|---|
| Ouverture, connexion | logo de l'école, compte Hamza | existant | fait |
| Aujourd'hui, Planning, fiche de séance, événement | novembre et décembre, jours fériés, Job Day, Découverte | `edtDemo.js` (fait) | fait |
| Études › Mes absences | taux, absences par cours, par semaine | présences du script (Q1, Q2) | A |
| Études › Mes examens | 4 épreuves, dont 3 à venir, avec salle et place | sessions d'examen du script (Q5) | A |
| Études › Calendrier de l'année | frise S1 et S2, vacances, fériés, examens | périodes et événements du script (Q4) | A |
| Études › Mes cours et supports | cours du groupe et leurs supports | existant (#468) ; supports déjà déposés | fait |
| Devoir | 3 devoirs dans trois états | script (Q6) | A |
| Questions de classe, sondage | 2 fils avec réponses, 1 sondage ouvert | script (Q3) | A |
| Alertes, annonces | 6 annonces, 9 + 3 alertes | annonces existantes, alertes du script (Q7) | A |
| Ressources › Offres, Partager, Mon stage, Anciens, Bibliothèque | existant | `stagesDemo.js`, dépôts du chef | fait |
| Mes documents, demande, suivi d'une demande | 3 demandes dans trois états | après #464 et les écrans de DOC-03 (Q9) | B |
| Justifier une absence | — | après VSC-03a (Q8) | C |
| Scanner : présence, quiz, jeu | lancé par l'enseignant pendant la démo | hors script (décision du chef) | — |

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `backend/demo/demoCompleteFichier.js` | créé | partie pure : contrôle du fichier, choix des absences, devoirs, examens, périodes | 200 lignes |
| `backend/demo/demoComplete.js` | créé | écriture en base, garde-fou, bilan | 250 lignes |
| `backend/tests/demo/demoCompleteFichier.test.js` | créé | tests de la partie pure | 200 lignes |
| `docs/conception/application/mob-ab-c-demo-complete.md` | créé | ce plan | — |
| `prive\demo-mobile\demo-complete.json` | créé, **hors du dépôt** | calendrier de l'année, examens, textes | — |

Aucun fichier de `mobile/` n'est touché par le lot A.

## 6. Données et migration

Aucune migration. Le script n'écrit que dans des tables existantes (`Presences`, `Devoirs`, `DevoirsRendus`, `SessionsExamen`, `SessionExamenGroupes`, `PlacementsExamen`, `Periodes`, `Evenements`, `QuestionsClasse`, `Sondages`, `Notifications`, `Appartenir`), et seulement sur la base de démo (Q10). Une sauvegarde de la base précède chaque premier lancement (celle du 10 déc. est dans `prive\demo-mobile\sauvegardes\`). Le lot B attend la migration 0113 de #464.

## 7. Sécurité, isolation et exigences produit

- Le dépôt est public : ni nom d'école, ni nom réel, ni calendrier réel dans le script ou ses tests ; les étudiants fictifs gardent leurs noms du jeu de données.
- Le garde-fou (Q10) empêche tout lancement en production.
- Aucune donnée de santé : le lot C est hors de ce plan.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| — | registre `docs/etude-marche/14-reprendre-et-depasser.md` | sans objet | un script de démo ne change aucune fonction ; il remplit les écrans déjà conçus et étudiés |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| A. Élève sans appareil | sans objet : le script ne sert qu'à la démo | — |
| B. Réseau lent ou coupé | le préchargement existant met en cache ce que le script remplit ; montré en mode avion pendant la démo | essai sur l'iPhone |
| C. Ordinateur et projecteur, ou rien | sans objet | — |

## 8. Tests

- `backend/tests/demo/demoCompleteFichier.test.js` : fichier refusé s'il manque une clé ; 7 absences exactement, aucune sur une séance à venir ; aucune séance en distanciel sans présence ; une semaine sans absence ; dates des devoirs autour de la date du lancement ; relance sans doublon (même entrée, même sortie).
- Essai réel : lancement deux fois sur la base locale, bilan identique la deuxième fois (rien d'ajouté), puis chaque écran du § 4.1 sur l'émulateur, puis sur l'iPhone.
- `npm test -- tests/demo` et `npx eslint .` (backend).

## 9. Étapes de livraison

1. Ce plan, validé par le chef, puis commité seul.
2. Lot A : transcription du calendrier académique dans `prive\` (relue par le chef), partie pure et ses tests, script, lancement, écrans vus.
3. Lot B : le chef fusionne #464 dans `main` ; `main` entre dans C ; les trois écrans de DOC-03 (plan à part, validé) ; le script crée alors les 3 demandes.
4. Lot C : plan VSC-03a (justificatifs) écrit et validé par le chef ; écran « Justifier » ; le script ajoute un justificatif accepté et un en attente.

## 10. Risques et retour arrière

- Retour arrière : restaurer la sauvegarde de la base (`mysql … < prive\demo-mobile\sauvegardes\…sql`).
- Les dates « à venir » vieillissent : le script calcule les échéances des devoirs à partir du jour du lancement ; le relancer avant une démo suffit.

## 11. Hors périmètre

Quiz et jeux (QR code de l'enseignant), écrans enseignant (lot 2 d'Alexis), archives de la Bibliothèque (migration du lot 4), la Debian.
