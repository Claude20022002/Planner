# VIT-28 · Rubrique Solveur du site, conception

<!-- Plan seul. Aucune ligne de code avant que la ligne "Validé" soit remplie par le chef. -->

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · chantier VIT ouvert par le chef le 2026-12-05 à 17 h 45 |
| Branche | `feat/vit-28-rubrique-solveur` |
| Rédigé par | agent de Cursor, le 2026-12-05 |
| **Validé** | **par le chef, le 5 déc. 2026 à 18 h 20** (outil de questions), avec les neuf propositions du § 3 ; code après la fusion de #368 |

## 1. Objet et critère de "terminé"

La rubrique présente Planner Solveur, le nom fixé par le chef le 5 décembre (MOT-15, question 1). Un éditeur ou un établissement lit, sur le site, ce que le solveur place, ce qu'il ne place pas, et les preuves déjà publiées.

Le travail est terminé quand les contrôles du § 8 passent, en français et en anglais. Chaque phrase affichée a une preuve nommée au § 4. Une section sans preuve n'est pas dans le HTML. Aucune politique n'est publiée avant la relecture prévue par MOT-15, question 9.

## 2. Ce qui existe

| Fait | Où |
|---|---|
| Neuf sections, politiques, style, ordre MOT-16b puis MOT-15 puis VIT-28 | [MOT-15](../moteur-planification/mot-15-solveur-vendu.md), § 6 et § 7. Validé par le chef le 5 décembre. |
| P-100 à P-104, et ce que la page ne reprend pas | [Étude 17](../../etude-marche/17-pages-solveurs.md). Quatre questions encore ouvertes, recopiées au § 3. |
| Adresses `/<langue>/<segment>/`, français et anglais publiés, arabe non publié | `vitrine/src/i18n/langues.js` |
| Menu Ressources, pied, barre légale du site (mentions et confidentialité du site) | `MenuRessources.astro`, `PiedDePage.astro` |
| Page de texte | `vitrine/src/components/textes/PageDeTexte.astro` |
| Ouverture sans visuel | `vitrine/src/components/socle/OuverturePage.astro` |
| Cadre, phrase au défilement, deux colonnes, FAQ | `feat/vit-29a-composants`, PR #368. Absents de cette branche. |
| EP-19, seuil 204 800 octets. Ici le script compte le premier candidat du `srcset`. | `vitrine/scripts/verifier-poids-ep19.mjs` |
| Le candidat le plus lourd du `srcset` est celui qui compte | branche VIT-29b, `vitrine/scripts/poids-srcset.mjs` |
| Socle mesuré à 134,7 Ko le 22 novembre. Emploi du temps, une capture de 1 440 px, 200 216 octets le 5 décembre sur VIT-29b. | fiches VIT-19 et VIT-29b |
| Plusieurs campus dans le noyau | `solver/src/test/java/ma/hestim/solver/contraintes/TrajetEntreCampusTest.java` |
| Double authentification des comptes `admin`, avec un interrupteur d'exploitation | `backend/services/mfa.js`, `mfaObligatoire` |
| API interne, un jeton partagé, pas de clé client | MOT-15, § 3 |

Le catalogue nomme les groupes emboîtés (`GRP.HIER.TD`, `GRP.HIER.TP`) et les cours mutualisés (`MAT.ID.MUTUALISEE`). Une phrase de la rubrique cite un test du noyau sur la branche de code.

## 3. Questions et réponses

Les questions 1 à 4 sont celles de l'étude 17, inchangées.

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Les prix indexés des concurrents doivent-ils figurer sur la page publique ? | Les garder dans l'étude. La grille publique décrit l'offre Planner. | | le code |
| 2 | Faut-il garder FET et Untis dans le périmètre de la future page ? | Les garder comme références de conception. Réserver les comparaisons chiffrées aux moteurs prévus par MOT-16. | | le code |
| 3 | La page publique nomme-t-elle Timefold 1.35 et OR-Tools CP-SAT 9.15 comme adversaires ? | Oui, à la publication des résultats MOT-16, avec les versions mesurées. | | le code |
| 4 | Un montant Planner figure-t-il sur la page avant VEN-02 ? | Présenter les conditions de l'essai et les offres prévues. Publier les montants après VEN-02. | | le code |
| 5 | L'adresse anglaise garde-t-elle le segment `solveur` ? | Oui. `/en/solveur/`, sur le modèle de `/en/securite/`. | | le code |
| 6 | Tant que MOT-15 ne crée pas de clé d'essai, quel bouton l'en-tête montre-t-il ? | Aucun. "Demander une démonstration" reste le bouton de l'établissement, sur l'accueil. | | le code |
| 7 | Comment s'affiche une section dont la preuve n'existe pas ? | Elle est absente du HTML. Ces pages n'utilisent pas le mot "Bientôt". | | le code |
| 8 | Une première mise en ligne peut-elle précéder le benchmark ? | Oui. Sections 1, 2, 7 et 9, plus la section 6 sans montant si la question 4 est acceptée. | | le code |
| 9 | Où le menu place-t-il Solveur ? | Dans Ressources, après Comparer. Le pied reprend la même liste. | | le code |

## 4. Solution

La règle d'affichage est la proposition de la question 7. La section est absente. Le mot "Bientôt" n'est pas écrit sur ces pages. Une phrase qui annoncerait un chiffre absent est omise. L'ordre des neuf sections reste celui de MOT-15. Les sections présentes se suivent dans cet ordre.

La rubrique réunit les sections qui ont une phrase vraie. Le tableau complet, la référence d'API et les politiques ont leur propre adresse, pour rester sous le seuil d'EP-19. Les deux langues partagent le segment français.

| Page | Français | Anglais | Paraît |
|---|---|---|---|
| Rubrique | `/fr/solveur/` | `/en/solveur/` | première sortie, après validation |
| Benchmark | `/fr/solveur/benchmark/` | `/en/solveur/benchmark/` | avec les fichiers de MOT-16b |
| API | `/fr/solveur/api/` | `/en/solveur/api/` | avec le service MOT-15 |
| Six politiques | voir le tableau suivant | même segment | après relecture juridique |

| Section | Contenu publié | Composant | Preuve | Avant la preuve |
|---|---|---|---|---|
| 1. En-tête | Une phrase. Planner Solveur place les séances d'un emploi du temps. | `OuverturePage` sans image. `PhraseDefilement` pour cette phrase. `BoutonPrincipal` seulement si la cible existe. | La phrase décrit le placement des séances. | "Essayer" absent avant la clé MOT-15. "Lire le benchmark" absent avant la page benchmark. |
| 2. Ce qu'il sait faire | Supérieur d'abord, secondaire ensuite, raisons de refus ensuite. Une ligne par capacité prouvée. | `SectionDeuxColonnes` | Un test du noyau sur la branche de code. Le trajet entre campus a son test. La raison affichée est celle que le code renvoie (P-90). | La ligne sans test est absente. |
| 3. Benchmark | Synthèse par jeu et par limite de temps. Lien vers le protocole et vers les fichiers. Même budget sur la ligne (P-100). Défaites comprises. | `SectionDeuxColonnes` sur la rubrique, tableau court. Tableau complet sur la page benchmark. | Fichiers publiés par MOT-16b. Médiane, limite, verdict du validateur officiel. | Section absente. Page benchmark non construite. |
| 4. Comment ça marche | Requête, puis réponse. Extrait JSON avec une séance non placée et sa raison (P-102). Durée typique seulement si elle est mesurée, avec sa limite. | `SectionDeuxColonnes`. `CadreOrdinateur` au plus une fois sur la page, et seulement si la mesure EP-19 passe. | L'extrait est celui du schéma publié. | Section absente avant l'exemple de MOT-15. |
| 5. Documentation de l'API | Référence, schéma, validateur, codes d'erreur, limites. | Page API. Le schéma complet est un fichier lié, pas une image. | Le texte suit le service en ligne et le schéma versionné. | Page absente avant MOT-15. |
| 6. Prix | Trois offres déjà décidées. Essai limité, offre mensuelle, offre sur devis. Gratuit pour l'enseignement et la recherche. Montant et unité quand VEN-02 les fixe (P-101). | `SectionDeuxColonnes` | MOT-15, question 8, pour les noms d'offres. VEN-02 pour chaque chiffre. MOT-15 en service pour chaque quota. | Si le chef écarte la question 4, la section est absente. S'il l'accepte, la section nomme les offres et n'affiche ni montant ni quota. |
| 7. Ce qu'il ne fait pas | Limites déjà décidées. Pas de bibliothèque à installer. Pas de paiement en ligne au début. Le benchmark public ne mesure pas les logiciels commerciaux d'emploi du temps. | `SectionDeuxColonnes` | MOT-15, § 4 et § 5, validés. | Une limite qui décrit l'API encore fermée est absente. Conservation de 30 jours et identifiants opaques arrivent avec MOT-15. |
| 8. Sécurité | Ce qui est en service. Pour l'application, rôles lus dans le code, et double authentification des administrateurs avec son interrupteur (`mfa.js`). Pour l'API, protections et durée de conservation réellement ouvertes (P-103). | `SectionDeuxColonnes` | Fichier et comportement cités dans la phrase. | Le volet API est absent avant l'ouverture du service. Aucun badge ISO ni SOC. |
| 9. Questions fréquentes | Cinq questions au plus, plafond déjà fixé pour les pages de module (VIT-25, 29 novembre). Appel à l'action seulement vers une page qui existe. | `Faq` | Chaque réponse reprend une décision validée ou un fait de code. Aucune question identique à `faq.json`. | Une question sur un prix, un quota ou un résultat absent est omise. |

Politiques. Ce plan ne rédige aucune d'elles. MOT-15, question 9, est déjà validée. Une session désignée plus tard peut écrire un brouillon marqué comme brouillon. Un juriste ou un avocat relit avant publication. Le composant est `PageDeTexte`. Le lien n'existe que lorsque le texte relu est dans le dépôt. Ces liens sont sur la rubrique. Ils ne rejoignent pas la barre légale de toutes les pages. Cette barre garde les mentions et la confidentialité du site (VIT-12).

| Politique | Adresse | Moment du lien |
|---|---|---|
| Conditions générales de vente et d'utilisation de l'API, licence d'usage du service | `/<langue>/solveur/conditions/` | avec MOT-15, après relecture |
| Utilisation acceptable | `/<langue>/solveur/usage/` | avec MOT-15, après relecture |
| Engagement de service | `/<langue>/solveur/engagement/` | avec MOT-15, après relecture. Disponibilité écrite seulement avec une mesure. |
| Confidentialité et sous-traitance de l'API | `/<langue>/solveur/donnees/` | avec MOT-15, après relecture. Page distincte de `/<langue>/confidentialite/`. |
| Remboursement, résiliation, réversibilité | `/<langue>/solveur/resiliation/` | avec MOT-15, après relecture |
| Règles de publication du benchmark | `/<langue>/solveur/benchmark/regles/` | avec la page benchmark, après relecture |

Ce que la rubrique ne reprend pas des pages lues pour l'étude 17 :

- aucune phrase, aucun prix, aucun badge, aucune image de ces pages ;
- aucune ligne qui met deux limites de temps différentes face à face ;
- aucun pourcentage de disponibilité sans mesure ;
- les captures de nOS restent hors du dépôt ;
- les grilles de prix lues dans l'étude restent dans l'étude (question 1) ;
- FET et Untis restent hors des tableaux chiffrés (question 2).

```mermaid
flowchart TD
  rubrique["Rubrique /solveur/"]
  bench["Benchmark"]
  api["API"]
  pol["Politiques relues"]
  rubrique -->|"après MOT-16b"| bench
  rubrique -->|"après MOT-15"| api
  bench --> pol
  api --> pol
```

## 5. Fichiers créés ou modifiés

Aucun fichier de ce tableau n'est écrit dans la session du plan. La branche de code part d'une base qui contient les quatre composants de #368 et le décompte du candidat le plus lourd. Le coordinateur désigne cette base.

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `vitrine/src/pages/[lang]/solveur/index.astro` | créé | rubrique | 150 lignes |
| `vitrine/src/pages/[lang]/solveur/benchmark/index.astro` | créé | tableau complet | 120 lignes |
| `vitrine/src/pages/[lang]/solveur/benchmark/regles.astro` | créé | règles du benchmark | 80 lignes |
| `vitrine/src/pages/[lang]/solveur/api.astro` | créé | référence | 150 lignes |
| `vitrine/src/pages/[lang]/solveur/conditions.astro` et les quatre autres politiques | créé | `PageDeTexte` | 40 lignes chacune |
| `vitrine/src/i18n/fr/` et `en/`, un JSON par page | créé | textes, politiques comprises quand le texte relu existe | fichiers de textes |
| `vitrine/src/i18n/langues.js` | modifié | segments et entrée Ressources | quelques lignes |
| `vitrine/src/components/navigation/MenuRessources.astro`, `vitrine/src/components/socle/PiedDePage.astro` | modifié | libellé Solveur | quelques lignes |
| `vitrine/tests/solveur.test.js` | créé | rendus, absences, liens | 200 lignes |

Les composants de #368 sont réutilisés tels quels.

## 6. Données et migration

Aucune table. Aucune migration. Les exemples JSON utilisent des identifiants opaques fictifs.

## 7. Sécurité, isolation et exigences produit

La rubrique ne collecte rien. Elle n'ajoute pas de formulaire. Elle ne change aucun canal d'isolation de l'application. L'instance séparée de l'API relève de MOT-15.

EP-5. Aucun pays, aucune devise et aucun fuseau écrits dans le composant. Le montant et l'unité affichés sont ceux que VEN-02 aura enregistrés. EP-16. Un JSON français et un JSON anglais. EP-18. Voir le § 7 ter. EP-19. Voir le tableau qui suit. Le garde de VIT-18b s'applique aux JSON nouveaux (`contenu.test.js`).

Poids estimé, à remplacer par `npm run test:poids` dans la PR. Seuil 204 800 octets. Le script compte le candidat le plus lourd de chaque `srcset`. Le français et l'anglais sont mesurés. Le plus lourd des deux doit passer.

| Page | Estimation | Base de l'estimation |
|---|---|---|
| Rubrique, sans image | 150 Ko | socle à 134,7 Ko le 22 novembre, plus le HTML des sections |
| Benchmark, tableau HTML, sans WebP | 160 Ko | même socle |
| API, extrait dans la page, fichier complet en lien | 160 Ko | même socle |
| Chaque politique | 145 Ko | même socle qu'une page de texte |
| Toute page avec une capture de 1 440 px | hors première sortie | Emploi du temps est déjà à 200 216 octets avec une capture |

Un lien `<a>` vers un fichier n'entre pas dans le décompte actuel du script. Le texte du lien indique la taille du fichier. La première sortie ne pose aucune capture. Si une page dépasse le seuil, elle perd d'abord sa capture, puis elle est coupée.

## 7 bis. Ce que disent les études

Public servi d'abord. Les éditeurs de logiciels scolaires d'Afrique francophone, puis les établissements qui ont déjà un logiciel (MOT-15, question 3, validée). Le texte de la page ne nomme pas de pays. Il reste utilisable pour un autre public.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| P-100 | 17 | appliquée | même budget par ligne, médiane, protocole, défaites publiées |
| P-101 | 17 | appliquée | montant et unité après VEN-02, pas avant |
| P-102 | 17 | appliquée | l'extrait JSON montre une séance non placée et la raison P-90 |
| P-103 | 17 | appliquée | phrases limitées au code en service, interrupteur compris |
| P-104 | 17 | appliquée | l'exemple de MOT-15 couvre les cas du supérieur, sinon la page API est absente |
| P-90, P-91, P-92 | 03 | appliquées | raison renvoyée par le code, écart seulement s'il est calculé, limites et sécurité sans affirmation non vérifiée |
| P-94 | 03 | appliquée | composants de #368 et charte déjà en place, sans image ni texte de nOS |
| M18 | 14 | appliquée | le supérieur est cité avant le secondaire |
| N1, M12 | 14 | appliquées | seuil d'EP-19, candidat le plus lourd |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Au moins un élève sans téléphone ni ordinateur** | La rubrique s'adresse à un éditeur ou à un établissement. L'élève sans appareil est servi par l'application, hors de cette page. | Le test refuse un parcours élève sur la rubrique. |
| **B. Connexion lente ou coupée** | Page statique, sous 204 800 octets. Rien à enregistrer. Un fichier du benchmark est un lien, avec sa taille écrite à côté. | Chiffre de `npm run test:poids` dans la PR. |
| **C. Projecteur, ou salle sans écran** | La page se lit projetée et à 390 px. L'impression est celle du navigateur. Elle ne remplace pas un support de salle. | Rendu aux deux largeurs, axe-core. |

## 8. Tests

- `vitrine/tests/solveur.test.js`. Les deux adresses répondent. Une section en attente n'a pas de titre dans le HTML. Aucun lien vers une politique absente. Aucun des montants lus dans l'étude 17. Aucune question recopiée de `faq.json`.
- `vitrine/tests/contenu.test.js`. Le garde des superlatifs parcourt les JSON nouveaux.
- `npm run test:poids`. Chaque page nouvelle sous 204 800 octets. Le candidat le plus lourd est compté. Le chiffre entre dans la PR.
- `node scripts/verifier-neutre.mjs`.
- Parcours axe-core des pages nouvelles, à 390 px et à 1 440 px.
- Le test de liens résout chaque `href` interne des pages construites.

## 9. Étapes de livraison

1. Ce plan. Le chef le valide. Pas de code avant cette ligne.
2. Première sortie, si le chef confirme la question 8. Rubrique française et anglaise, menu, tests. Sections 1, 2, 7 et 9. Section 6 seulement selon la question 4. Pas de page benchmark, pas de page API, pas de politique.
3. Benchmark. Quand les fichiers de MOT-16b sont publiés et que les règles ont été relues. Page benchmark, page des règles, section 3.
4. API et offre. Quand MOT-15 est en service. Page API, sections 4, 5 et volet API des sections 7 et 8, bouton d'essai, quotas. Montants quand VEN-02 les a fixés. Les cinq autres politiques quand elles ont été relues.

`suivi.md` est mis à jour par le coordinateur, pas sur cette branche.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| Une phrase décrit une capacité que le noyau ne place pas. | La phrase cite un test. Sans test, elle n'est pas écrite. |
| Une page dépasse 204 800 octets. | Pas de capture à la première sortie. Sinon, retrait de la capture, puis découpage. |
| Une politique paraît avant relecture. | Aucun fichier de politique dans l'étape 2. Le lien naît avec le texte relu. |
| La base de code n'a pas les composants de #368. | L'étape 2 attend cette base. Le coordinateur la désigne. |

Retirer les pages et l'entrée de menu ramène le site à son état précédent. Il n'y a pas de migration à défaire.

## 11. Hors périmètre

La rédaction des politiques. Le code de MOT-15 et de MOT-16. Le paiement en ligne. Le seuil d'EP-19. La publication de l'arabe. `suivi.md` et `decisions.md`. Toute reprise d'un texte ou d'une image lus pour l'étude 17.
