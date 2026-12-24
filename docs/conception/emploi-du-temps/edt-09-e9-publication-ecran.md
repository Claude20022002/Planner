# EDT-09 E9 · Le site affiche l'issue de la publication d'une séance créée · plan court

| | |
|---|---|
| Module | [EDT](../../plan/modules/EDT-emploi-du-temps.md) · bloc C en pause ; suite de l'étape 9 |
| Plan parent | [EDT-09](edt-09-studio-planification.md), visé par le chef le 21 déc. 2026 (décision B, question 26) |
| Contrat | [REFERENCE_RAPIDE.md](../../api/REFERENCE_RAPIDE.md) : `POST /api/affectations` rend HTTP 201 avec `publication` (`faite`, `sans_objet`, `echec`) |
| Branche | `feat/edt-09-e9-publication-ecran`, depuis la tête d'E9 `43c0c821` (PR #626) ; dossier `edt-09-e9-ecrans` |
| Rédigé par | agent de Cursor (Grok 4.7), le 23 déc. 2026 |
| **Validé** | par le coordinateur le 2026-12-23 (lot S du site, sans migration ni droit nouveau ; délégation du chef, `AGENTS.md`), réponses 1 à 10 selon les propositions, avec les précisions V1 à V3 du § 12 ; les phrases décrivent un état et ne fixent aucun choix de produit, le chef peut les reprendre |

Aucun code avant la validation de ce plan. Le serveur, `shared/` et `docs/plan/suivi.md` restent hors de ce lot.

## 1. Objet et critère de « terminé »

Sur un mois déjà publié, créer une séance depuis l'écran actuel la publie aussitôt et prévient l'enseignant et les étudiants (décision B). Le serveur dit l'issue dans `publication`. Aujourd'hui le site ignore ce champ : il affiche toujours « Séance planifiée avec succès ».

À la fin :

1. chaque création lit `publication` dans la réponse 201 ;
2. `faite` et `sans_objet` gardent le message de réussite déjà affiché, sans alerte d'échec ;
3. `echec` affiche une alerte qui reste, avec la phrase proposée au § 3 et un lien pour publier les changements du mois ;
4. un test unitaire échoue sur le code actuel, puis passe après le changement ;
5. les textes nouveaux passent par la traduction, en français, anglais et arabe.

## 2. Ce qui existe

Recherche de `affectationAPI.create` et de `POST` vers `/affectations` dans `frontend/src`. Un seul appel crée une séance.

| Écran ou fichier | Appel | Ligne | Crée une séance |
|---|---|---|---|
| Liste des séances, `/gestion/affectations` | `affectationAPI.create({ ...dataToSend, ...extra })` | `frontend/src/pages/gestion/Affectations.jsx:132` | oui, si `editing` est vide |
| Client HTTP | `create: (data) => request('/affectations', { method: 'POST', body: data })` | `frontend/src/services/api.js:498` | l'appel part d'ici |
| Formulaire de séance | `SeanceDialog` envoie le `formik` de la page | `frontend/src/components/affectations/SeanceDialog.jsx:20` | non, le POST est dans la page |
| Gestion des emplois du temps, grille | lectures `affectationAPI.getAll` / `getByGroupe` / `getByEnseignant` | `frontend/src/pages/emploi-du-temps/EmploiDuTempsAdmin.jsx:45`, `:62-64` | non |
| Emploi du temps du mois | `PublicationMois` publie le mois | `frontend/src/pages/EdtMensuel.jsx:100` | non |
| Déplacer, imprévus, aperçu horaire | `affectationAPI.update` | `Affectations.jsx:323`, `Imprevus.jsx:45`, `useApercuHoraire.js:78` | non |
| Studio de planification | aucune page, aucun appel `studio-planification` dans `frontend/src` | | non |
| Génération | `POST /emplois-du-temps/generer` et `POST /generation-automatique/generer` | `frontend/src/services/api.js:548`, `:631` | autre route |
| Application mobile | aucun `/affectations` dans `mobile/` | | hors site |

Après création, `apresEnregistrement` pose le succès (`Affectations.jsx:133-141`) :

```133:141:frontend/src/pages/gestion/Affectations.jsx
                const apresEnregistrement = async (reponse) => {
                    const base = reponse.force ? t('rules.forced') : editing ? 'Séance modifiée avec succès' : 'Séance planifiée avec succès';
                    setSuccess(succesSeance(base, reponse.violations));
                    setViolations(null);
                    formik.resetForm();
                    setOpen(false);
                    setEditing(null);
                    setSearchParams({}); // Nettoyer les paramètres URL
                    await loadAffectations();
```

Le succès passe par un `Snackbar` qui se ferme après 4 s (`Affectations.jsx:265-273`). L'erreur de saisie utilise le même motif, 6 s (`:254-262`). `request` rend le JSON entier (`api.js:149`), donc `reponse.publication` est disponible. `succesSeance` ajoute les avertissements non bloquants (`margeAffichage.js:47-50`).

Le parcours `frontend/tests/parcours/affectations.spec.cjs:50` attend `/Séance planifiée avec succès/`.

Côté serveur, déjà dans #626 : `createAffectation` pose `publication` (`backend/controllers/affectationController.js:115-121`). `publierNouvelleSeance` rend `echec` si la mise à jour du mois publié échoue, et dans ce cas aucune alerte de création n'est envoyée (`backend/services/calendrier/publicationCreation.js:19-32`). Si la publication réussit et que l'envoi des avis échoue ensuite, le serveur journalise et rend quand même `faite` (`:27-32`).

La page `Affectations.jsx` fait 336 lignes, au-dessus du repère de 300. Le lot n'allonge pas ce fichier : la lecture de `publication` et l'alerte vont dans des fichiers à part.

## 3. Questions et réponses

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Quels textes pour les trois issues ? | Voir le tableau ci-dessous. `faite` et `sans_objet` gardent le succès actuel. `echec` a une alerte à part, avec un verbe d'action. | | oui, formulation produit |
| 2 | `faite` doit-il remplacer « Séance planifiée avec succès » par une phrase qui dit que le mois publié et les avis sont à jour ? | Non. Le coordinateur demande de garder le message de réussite déjà affiché. Le parcours actuel le cherche. | | non |
| 3 | `sans_objet` doit-il dire que le mois n'est pas publié ? | Non. Rien n'a échoué. Le succès actuel suffit. Aucune alerte. | | non |
| 4 | Sur `echec`, le succès de création reste-t-il affiché ? | Oui. La séance est enregistrée. L'alerte dit ensuite que le mois publié n'a pas suivi. | | oui |
| 5 | L'alerte d'`echec` propose-t-elle d'ouvrir le mois pour publier les changements ? | Oui. Lien vers `/emploi-du-temps/mensuel?mois=AAAA-MM&groupe=<id_groupe>`, libellé « Publier les changements », le même mot que `monthly.envoi.publierChangements`. | | oui |
| 6 | L'alerte d'`echec` reste-t-elle jusqu'à fermeture ? | Oui. Pas de `Snackbar` à 4 s. `Alert` `severity="warning"` dans la page, bouton Fermer, `role="alert"`. | | oui |
| 7 | Que faire si `publication` manque (réponse ancienne) ? | Traiter comme aujourd'hui : succès seul, aucune alerte. | | non |
| 8 | Les textes nouveaux sont-ils aussi en arabe ? | Oui. RI-28 est bloquante. Dictionnaires `publicationSeance.fr.js`, `.en.js`, `.ar.js`. | | non |
| 9 | Traduire aussi les chaînes déjà en dur de `Affectations.jsx` ? | Non dans ce lot. Seuls les textes ajoutés ou changés passent par i18n (RI-28, RI-60). | | non |
| 10 | Un avis non parti après une publication réussie (`faite`) doit-il être dit à l'écran ? | Non. Le contrat de #626 ne distingue pas ce cas. L'écran suit `publication`. | | non |

### Phrases proposées

Le coordinateur fait valider la formulation par le chef si elle engage le produit.

| Issue | Où | Français | English | العربية (proposé) |
|---|---|---|---|---|
| `faite` | snackbar de succès, déjà là | Séance planifiée avec succès | Session scheduled successfully | تم تخطيط الحصة بنجاح |
| `sans_objet` | snackbar de succès, déjà là | Séance planifiée avec succès | Session scheduled successfully | تم تخطيط الحصة بنجاح |
| `echec` | alerte qui reste | La séance est enregistrée. L'emploi du temps publié n'a pas été mis à jour. Personne n'a été prévenu. Publiez les changements du mois. | The session is saved. The published timetable was not updated. Nobody was notified. Publish the month's changes. | الحصة محفوظة. لم يُحدَّث جدول الحصص المنشور. لم يُبلَّغ أحد. انشروا تغييرات الشهر. |
| `echec`, lien | bouton de l'alerte | Publier les changements | Publish the changes | نشر التغييرات |
| `echec`, fermer | bouton de l'alerte | Fermer | Close | إغلاق |

Aujourd'hui le succès de création est encore en français en dur dans la page. Ce lot ne le traduit que s'il est changé. La proposition le laisse tel quel pour `faite` et `sans_objet`.

Ce que l'utilisateur peut faire après `echec` : ouvrir le mois, puis « Publier les changements ». La séance est déjà dans la liste de travail.

## 4. Solution

Après HTTP 201, la page lit `reponse.publication`.

- `faite` ou `sans_objet` ou champ absent : même succès qu'aujourd'hui. Pas d'alerte d'échec. On ferme une alerte d'échec encore ouverte.
- `echec` : même succès de création, et l'alerte d'échec s'affiche. Elle reste. Elle ne prend pas le focus (RI-21 : `role="alert"` pour l'urgent).
- Une modification (`PUT`) n'a pas ce champ. Le lot ne la touche pas.

```mermaid
sequenceDiagram
    participant Page as Affectations.jsx
    participant Aide as publicationCreation.js
    participant API as POST /api/affectations
    participant Alerte as AlertePublicationEchec
    Page->>API: créer la séance
    API-->>Page: 201 { publication }
    Page->>Aide: lire publication
    alt faite ou sans_objet
        Aide-->>Page: succès actuel, pas d'alerte
    else echec
        Aide-->>Page: succès actuel
        Page->>Alerte: phrase, lien du mois, role=alert
    end
```

Annonce :

- succès : le `Snackbar` actuel. On lui donne `role="status"` pour que la réussite n'utilise pas le canal urgent.
- `echec` : `Alert` dans le flux de la page, sous les snackbars, `severity="warning"`, `role="alert"`, `aria-live="assertive"`. RI-03 : l'avertissement sert à un état. RI-20 : le texte porte le sens, pas seulement la couleur.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `docs/conception/emploi-du-temps/edt-09-e9-publication-ecran.md` | créé | ce plan | |
| `frontend/src/components/affectations/publicationCreation.js` | créé | lit `publication`, dit s'il faut l'alerte, construit l'adresse du mois | ≤ 40 |
| `frontend/src/components/affectations/publicationCreation.test.js` | créé | trois issues, champ absent, adresse du mois | ≤ 80 |
| `frontend/src/components/affectations/AlertePublicationEchec.jsx` | créé | alerte qui reste, lien, fermeture | ≤ 40 |
| `frontend/src/pages/gestion/Affectations.jsx` | modifié | après création, appelle l'aide et pose l'alerte | 336, sans grossir |
| `frontend/src/i18n/publicationSeance.fr.js` | créé | phrases de l'alerte | ≤ 20 |
| `frontend/src/i18n/publicationSeance.en.js` | créé | mêmes clés | ≤ 20 |
| `frontend/src/i18n/publicationSeance.ar.js` | créé | mêmes clés | ≤ 20 |
| `frontend/src/i18n/index.js` | modifié | branche les trois dictionnaires | +6 |
| `frontend/tests/parcours/affectations.spec.cjs` | modifié seulement si le succès de création change | le parcours actuel reste vrai si la question 2 est non | |
| `docs/sessions/2026-12-23-feat-edt-09-e9-publication-ecran.md` | créé | fiche de session | |

`backend/`, `shared/`, `docs/api/` et `docs/plan/suivi.md` ne sont pas dans la liste.

## 6. Données et migration

Aucune table. Aucune migration. Le champ `publication` existe déjà dans la réponse 201 de #626.

## 7. Sécurité, isolation et exigences produit

Aucun droit nouveau. La création reste gardée comme aujourd'hui. L'écran n'envoie rien de plus. EP-4 : l'échec dit ce qui s'est passé et quoi faire. EP-16 et RI-28 : textes traduits. EP-19 : quelques lignes ajoutées, poids à mesurer dans la PR de code. EP-10 : pas d'appel réseau de plus.

## 7 bis. Ce que disent les études

Public d'abord : l'administration du supérieur, qui planifie une séance à la main. Les phrases restent neutres pour une école scolaire.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M2 | [14](../../etude-marche/14-reprendre-et-depasser.md) | appliquée | l'échec nomme l'état et propose de publier les changements |
| M9 | 14 | appliquée | textes nouveaux dans les dictionnaires |
| M18 | 14 | appliquée | l'écran sert déjà le supérieur |
| 1.8 | [18](../../etude-marche/18-regles-interface.md) | appliquée | la fin de la création dit l'issue réelle |
| N1 | 14 | appliquée | poids mesuré dans la PR de code |
| R9, N2 | 14 | écartées | hors ligne de l'appel, hors de cet écran |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | sans objet : l'écran est celui de l'administration. L'étudiant voit le mois publié, ou rien de nouveau si la publication a échoué | contrat #626 |
| **B. Connexion lente ou coupée** | pas d'appel de plus. Si le POST n'aboutit pas, l'erreur actuelle reste. Le poids ajouté se mesure dans la PR | mesure EP-19 |
| **C. Ordinateur et projecteur, ou rien dans la salle** | l'alerte se lit à l'écran. Rien à imprimer | relecture |

Aucun pays, aucune devise, aucun fuseau écrit dans les phrases.

## 8. Tests

Le site n'a pas de DOM en test unitaire (`node --test`, `src/**/*.test.js`). Les preuves :

1. **Unitaire, aide.** `publicationCreation.test.js` : `echec` demande l'alerte ; `faite` et `sans_objet` ne la demandent pas ; un champ absent non plus ; l'adresse du mois reprend `date_seance` et `id_groupe`.
2. **Unitaire, source, échoue sur le code actuel.** Le même fichier lit `Affectations.jsx` et exige l'appel à l'aide et le rendu de `AlertePublicationEchec`. Aujourd'hui ces noms sont absents : le test échoue. Après le code, il passe.
3. **Unitaire, dictionnaires.** Mêmes clés en français, anglais et arabe.
4. **Parcours existant.** `affectations.spec.cjs` crée une séance et attend encore « Séance planifiée avec succès ». Il ne simule pas `echec`.
5. **Parcours d'`echec`.** Hors de ce lot si la CI ne peut pas forcer l'échec serveur. L'unitaire 1 et 2 suffisent pour le critère demandé.

Ordre après validation : écrire d'abord les tests 1 et 2, constater l'échec du test 2, puis le code.

## 9. Étapes de livraison

1. Ce plan, commité seul. Validation du coordinateur, et du chef si la formulation engage le produit.
2. Tests qui échouent, puis code du site, puis fiche.
3. Le chef pousse. La PR s'empile sur #626.

## 10. Risques et retour arrière

Si #626 n'est pas encore dans la branche de code, `publication` manque et l'écran garde le comportement actuel (question 7). Retour arrière : retirer l'aide, l'alerte et les dictionnaires. Aucune donnée à défaire.

`Affectations.jsx` dépasse déjà 300 lignes. Extraire l'alerte évite de l'allonger.

## 11. Hors périmètre

- Serveur, contrat, notifications, `PUT` et `DELETE`.
- Studio de planification, génération, application mobile.
- Traduction de toute la page des séances.
- Distinguer un avis non parti après `faite`.
- Republier le mois depuis l'alerte elle-même. Le lien ouvre l'écran du mois, où la confirmation existe déjà.

## 12. Précisions du coordinateur (validation du 23 déc.)

- **V1, phrase d'`echec`.** Écrire « n'a pas pu être mis à jour » au lieu de « n'a pas été mis à jour » : l'écran constate un échec, il ne sait pas si une partie du mois a suivi. En anglais : « could not be updated ». En arabe : « تعذّر تحديث جدول الحصص المنشور ». Le reste suit le tableau du § 3.
- **V2, lien du mois.** `mois` = les sept premiers caractères de `date_seance` envoyée. `groupe` = l'`id_groupe` de la séance envoyée ; si la séance n'a pas de groupe, le lien s'ouvre sans `groupe`, et l'écran du mois choisit sa classe comme aujourd'hui (`EdtMensuel.jsx:36` et `:54`). Le test de l'aide couvre les deux cas.
- **V3, fin de l'alerte.** L'alerte se ferme par son bouton, à la création réussie suivante sans `echec`, et quand on quitte la page (état local). Elle ne se rouvre pas après une modification (`PUT`).
