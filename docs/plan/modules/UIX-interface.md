# UIX · Interface du site

**Objet** : ce qui vaut pour toutes les pages du site de l'application :
- système de design ;
- socle neutre ;
- accessibilité ;
- langues et écriture de droite à gauche ;
- vocabulaire selon le profil de l'école ;
- ton des textes.

**Hors module** : le site vitrine du produit (VIT).

## Ce qui existe

- **UIX-06a (pilote fusionné, PR #185, 16 novembre)** : dernier logo mosaïque et assemblage école ; connexion/récupération et accueil/navigation harmonisés ; Comptes, Enseignants et Étudiants avec recherche nommée, filtres existants, listes téléphone, formulaires et états communs. Plan validé par le chef le 15 novembre. Six contrôles verts et 49 parcours réussis ; recette validée par le chef. Le complément du 25 décembre, livré sur sa branche locale, alterne deux illustrations au chargement de la connexion sur ordinateur. Le formulaire occupe la colonne de droite sur ordinateur et toute la largeur disponible sur téléphone.

- **UIX-01a (PR #184 fusionnée, CI verte)** : accueil des applications après connexion, recherche FR/EN et navigation contextuelle par rôle ; conception validée par le chef le 15 novembre. Ce lot ne réalise pas la migration du socle neutre.

- **Site** : React 19, Vite 7, MUI. Les jetons sont dans [la charte](../../../shared/charte/README.md) ; les règles sont dans [regles-interface.md](../regles-interface.md). [DESIGN.md](../../../DESIGN.md) ne fait que renvoyer vers les deux.
- **Champs au toucher (RI-18)** : le thème pose `min-height: 44` sur `MuiInputBase` sous `@media (pointer: coarse)` ; à la souris, la hauteur MUI reste. Plan court : [fix-uix-champs-44-tactile](../../conception/interface/fix-uix-champs-44-tactile.md).
- **Textes** : `frontend/src/i18n/fr.js` compte 2 575 lignes ; il existe un `en.js` ; il n'y a pas d'arabe. 133 styles dépendent du sens de lecture, dans 81 fichiers.
- **Identité de l'école** : migration 0055 et `shared/couleurs.js`. Aucun nom d'école n'est écrit en dur (contrôle CI `scripts/verifier-neutre.mjs`).
- **Socle neutre** : la conception est fusionnée ([conception-socle-neutre](../../conception/interface/conception-socle-neutre.md)), **aucun code n'est écrit**. La migration 0060 est réservée.
- **Ton** : celui des écrans de l'administration est fait (#96). Les **messages du serveur** sont accordés le 25 novembre par `shared/accords.js` ; `scripts/verifier-ton.mjs` et son test le tiennent ([plan](../../conception/interface/uix-05-ton-messages.md)). Les branches `b/textes-enseignant` et `b/textes-coherence` sont déjà dans `main`, vides de différence : rien à reprendre (QUA-05).

## Fonctions

| ID | Fonction | Ancien nom | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| UIX-01 | Socle neutre : thème neutre, état « en configuration », école fictive, écriture de droite à gauche préparée | SN-1 à SN-5 | 2 | L | — | conçu, à coder |
| UIX-01a | Accueil des applications et navigation web inspirée d’Odoo, sur les fonctions existantes | — | exception du 15 nov. | M | — | fait : #184 fusionnée, 43 parcours réussis |
| UIX-02 | Vocabulaire des écrans selon le profil de l'école (classe et non groupe, matière et non cours, trimestre et non semestre…) | F-04 (écrans) | 5 | M | MOT-05 | à faire |
| UIX-03 | Accessibilité AA : axe-core sans violation dans les parcours | M-13 | 3 | M | — | en partie : vague 1, pages 4 à 10, audits écrits sur `test/uix-03-axe-parcours` ; CI de #633 : titres, sélecteurs axe, contrastes et EmptyState corrigés ; `text.disabled` du thème rendu à MUI ; parcours à relancer ; pages 1 à 3 après E3 ; correctifs rtl des quatre `secondaryAction` en local sur `fix/uix-03-secondaryaction-rtl` (actions dans le flux, sans réserve de place) |
| UIX-04 | Arabe complet : site, application et documents PDF, de droite à gauche ; **prouver d'abord le rendu arabe des PDF** (jsPDF) | F-16 | 6 | XL | UIX-01 | à faire |
| UIX-05 | Ton des messages du serveur ; notifications en anglais (m-7) ; reprendre `b/textes-enseignant` et `b/textes-coherence` | ton des textes | 3 | M | — | **fait** : #264 fusionnée le 26 nov. (34 messages accordés par `shared/accords.js`, test `tonMessages`) |
| UIX-06 | Style unifié entre les pages anciennes et récentes | P-5 | 3 | M | UIX-01 (pilote visuel découplé) | en partie : UIX-06a (#185), UIX-06b (#199) et UIX-06c (#245) fusionnées ; UIX-06d (Conflits, Affectations, Imprévus, Examens) à décider (chef) |
| UIX-06a | Pilote web : marque, connexion, navigation et Personnes | — | exception du 15 nov. | — | sans migration UIX-01 | fait : #185 fusionnée le 16 novembre, 49 parcours réussis |
| UIX-06b | Référentiel pédagogique : Filières, Groupes, Modules et Enseignements | — | exception validée | L | UIX-06a faite | fait : #199 fusionnée |
| UIX-06c | Ressources et temps : Salles, Campus, Créneaux et Calendrier, découpés au style de Personnes ([plan](../../conception/interface/uix-06c-ressources-temps.md)) | — | exception du 18 nov. | L | UIX-06b, UIX-10b | **fait** (#245, fusionnée le 21 nov.) : pages de 37 à 60 lignes, `EtatsGestion` commun ; l'écart EP-5 des fériés passe à ADM-10 |
| UIX-07 | Anglais complet : site, application, PDF et messages du serveur, au niveau du français | — | libre | L | — | à faire |
| UIX-08 | Contrôle des textes non traduits dans la CI : la liste des textes sans traduction en français, anglais ou arabe ; bloquant pour une langue dès qu'elle est déclarée complète (EP-16) | — | libre | M | — | à faire |
| UIX-09 | Grille d'applications façon iCloud : tuiles aux coins arrondis, icônes Lucide animées, apparition des tuiles, recherche ; catalogue et droits inchangés ([plan](../../conception/interface/uix-09-grille-applications.md)) | EP-2, EP-11, EP-16, EP-17 | libre | M | UIX-01a | implémentée, relecture et CI attendues |
| UIX-10 | Charte commune à toutes les plateformes (web et Studio quiz, mobile, jeux), d'après le site vitrine : une source de jetons (`shared/charte/`), un générateur, puis une fonction par plateforme, UIX-10a à UIX-10e (UIX-10g, ClassQuiz, retirée le 18 nov. ; **UIX-10f, StudyLib, sans objet le 22 nov.** : la Bibliothèque est reconstruite dans Planner, voie B, et ses écrans naissent à la charte avec BIB-09 et BIB-10) ([plan](../../conception/interface/uix-10-charte-commune.md)) | — | 3 | L | — | plan validé (chef, 18 nov.) ; UIX-10a faite (#207, fusionnée le 18 nov.) ; UIX-10b faite (#235, fusionnée le 21 nov., [plan court](../../conception/interface/uix-10b-web-charte.md)) : un seul thème tiré de la charte pour toutes les pages, Studio quiz compris ; Barlow et le choix de famille retirés ; panneau des départs en Inter ; le mobile ne bouge pas (10d). UIX-10d faite (#251, fusionnée le 22 nov., [plan court](../../conception/interface/uix-10d-mobile-charte.md)) : deux thèmes (clair, sombre) tirés de la charte, Inter seule, `shared/design-tokens.json` retiré. Ensuite 10c, 10e |
| UIX-11 | Tableau de bord de l'administration refait à la charte et complété des chiffres que la base contient déjà, chaque chiffre avec sa période et un volet de ses lignes ([plan court](../../conception/interface/uix-11-tableau-de-bord.md)) | — | 2 (hors chantier, chef, 18 nov.) | M | UIX-10b | **fait** (#240, puis le correctif #247 : volet, réponse 10, `?onglet=` ; fusionnées le 21 nov.) ; [suite accueil admin](../../conception/interface/uix-11-accueil-admin.md) réalisée localement : grille compacte, accès réciproques, mois pour les heures et usage, campus pour les prochaines séances |
| UIX-12 | DESIGN.md réduit à un renvoi vers la charte (`shared/charte/`) et les [règles d'interface](../regles-interface.md), sans nom ni photo d'école (décision du chef du 5 déc. ; constat de l'étude 18, § 12) | — | libre | S | — | fait (#388, fusionnée le 7 déc.) |
| UIX-13 | Guide animé dans les formulaires : composant de Planner (figurines de VIT-26 en planches d'images, sans dépendance), nommé par son rôle, masquable ; d'abord sur les candidatures (INS-01), puis le sondage EC-9 (étude 19, #389 ; chef, 6 déc. : inscrite, **pas ouverte**) | — | libre | S ou M | — | à faire, non ouverte |
| UIX-14 | Écrans de chaque rôle : une application par rôle d'ADM-01 § 4.5 (douze), une « Vue d'ensemble » courte chacune, le tableau de l'administration découpé entre les rôles dont il sert les tâches ; tâches des douze rôles, maquettes dans le dépôt, selon RI-01 à RI-59 et la charte (chef, 6 déc. ; numéro par le coordinateur) | EP-2, EP-17 | bloc B du pilote | L | le visa d'ADM-01 ; le lot d d'ADM-01 (navigation par application) ; EDT-10 pour le bloc « À décider » | **plan visé par le chef le 20 déc.**, relu par le coordinateur le 20 déc. (PR #577) : [plan](../../conception/interface/uix-14-ecrans-roles.md), [tâches par rôle](../../conception/interface/uix-14/taches-par-role.md), [maquettes](../../conception/interface/uix-14/maquettes/) (branche `doc/uix-14-ecrans-roles`) ; remplace le plan du 8 déc. (archivé : étiquette `archive/uix-14-modules-applications`) ; aucun code avant le lot d |
| UIX-15 | Accueil web des applications, tuiles carrées avec les logos Planner, recherche et navigation au clavier ([plan](../../conception/interface/uix-15-accueil-applications.md)) | — | bloc B du pilote | M | UIX-01a, UIX-09 | Accueil centré sur un fond illustré et nuageux. La barre affiche l’identité de l’école et le favicon au chapeau et à l’horloge apparaît en bas à gauche du fond. La barre affiche le lien vers l’autre écran et le filtre conserve son compteur. Recette et CI suivies sur #495. [Recette du lanceur](../../sessions/2026-12-11-feat-uix-15-accueil-applications-2.md) et [fond illustré](../../sessions/2026-12-11-feat-uix-15-accueil-applications-3.md). [Centrage](../../sessions/2026-12-11-feat-uix-15-accueil-applications-4.md). [Barre et filtre](../../sessions/2026-12-11-feat-uix-15-accueil-applications-6.md). [Nuages](../../sessions/2026-12-11-feat-uix-15-accueil-applications-7.md). [Identité de l’école](../../sessions/2026-12-12-feat-uix-15-accueil-applications.md). [Favicon](../../sessions/2026-12-12-feat-uix-15-accueil-applications-2.md). |

## Critères de « terminé »

- **UIX-12** : `DESIGN.md` ne nomme aucune école, ne recopie aucune couleur, et ne fait que renvoyer à la charte et aux règles d'interface.
- **UIX-01** :
  - une installation neuve n'affiche ni nom, ni couleur, ni photo d'HESTIM ;
  - le passage en `dir="rtl"` ne casse aucune page des parcours.
- **UIX-02** : une école fictive de collège parcourt toutes ses pages sans voir un mot propre au supérieur. Un parcours le prouve.
- **UIX-04** : un bulletin et un emploi du temps en PDF s'impriment en arabe, avec les lettres liées.
- **UIX-05** : `node scripts/verifier-ton.mjs` ne trouve aucune forme « (s) », « (e) », « (es) », « (x) » ni « pts » dans une chaîne de `backend/` hors tests, et le test unitaire le prouve : le `git grep "(s)"` littéral trouvait 153 paramètres de flèche `(s) => …`, qui ne sont pas des messages.
- **UIX-07** : aucun texte français ne reste visible en anglais, dans les parcours de la CI.
- **UIX-08** : un message d'erreur du serveur écrit en dur fait échouer la CI.

## Exigences produit

EP-2, EP-11.

## Références

- [Conception du socle neutre](../../conception/interface/conception-socle-neutre.md)
- Archives : [ton des textes](../../archives/plans/ton-des-textes.md), [plan du groupe B du 22 octobre](../../archives/plans/plan-groupe-b-2026-10-22.md)

### Conception du lot UIX-01a

[Accueil des applications et navigation](../../conception/interface/uix-01a-navigation.md), validé par Claude20022002 le 15 novembre. Exception de chantier limitée à ce lot.

### Pilote UIX-06a : marque et premières pages de gestion

[Conception du pilote Personnes](../../conception/interface/uix-06a-interface.md), validée par le chef le 15 novembre (« Valider », quatre propositions). L’exception et le découplage sans migration sont autorisés pour ce lot seulement. Implémentation locale terminée ; relecture et CI attendues. Le thème historique reste applicable aux autres pages et les documents imprimés conservent LogoEcole.


### Relecture et CI du pilote, 16 novembre

Coordinateur : prête sur le fond, PR #185 sortie du brouillon. La CI 43775905844 réussit cinq contrôles ; un parcours échoue sur une attente erronée du test de reprise réseau. Les traces montrent le tableau correctement rechargé. Le test contrôle maintenant les comptes de la vraie réponse, sans supposer que le compte connecté figure sur la première page. Aucun code produit modifié ; relance CI attendue après publication.


### UIX-06b en cours

[Plan du référentiel pédagogique](../../conception/interface/uix-06b-referentiel.md), validé par le chef le 16 novembre. Les quatre pages et leur outillage commun sont sur la branche de travail. R1 local (2feca82e) couvre les lectures après changement de filtre et les détails mobiles. Les audits axe-core sont intégrés aux parcours (c66967d5). Corrections de relecture vérifiées localement. Playwright collecte 20 parcours. Nouvelle relecture et recette en CI attendues.

Constat de clôture du pilote : #185 fusionnée, six contrôles verts et 49 parcours réussis ; les mentions d’attente précédentes relatent les étapes avant ce résultat.
