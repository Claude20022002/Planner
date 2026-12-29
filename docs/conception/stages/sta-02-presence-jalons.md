# STA-02 · Présence en entreprise et jalons — conception du lot 2

**Auteur** : session Planner, 6 décembre 2026.
**Cadre** : module [STA](../../plan/modules/STA-stages-alternance.md), fonction STA-02. Le lot 1 (convention et tuteur, [plan](sta-02-conventions.md)) est livré : PR #400, migration 0105. Ce document livre la seconde moitié du critère de « terminé » du module : « la présence en entreprise alimente l'assiduité de l'apprenant sans ressaisie ». Il répond aussi, en § 11, à la question qui tenait ce lot en attente : faut-il une séance de formation pour exister.

| | |
|---|---|
| **Validé** | par le chef de projet, le 6 décembre 2026, sur les quatre questions du § 12 : présence **autonome** ; référent **posé par l'administration à la signature** ; saisie de **la semaine en cours** ; **note de stage hors STA**. Le code suit ce plan tel qu'il est écrit. |
| Migration | 0106 |

## 1. Objet et critère de « terminé »

Une présence en entreprise est un fait simple : untel était là, le 3 mars, le matin. Le tuteur le constate en fin de semaine ; le référent enseignant le saisit d'après le carnet quand le tuteur n'a pas le lien sous la main.

Le stage n'a pas de séance dans l'emploi du temps : un jour en entreprise n'est pas une `Affectation`, et c'est là tout le nœud. L'assiduité de classe (`Presence`) compte des séances ; un stage compte des demi-journées. Les confondre donnerait un taux faux dans les deux sens.

Le critère se lit donc en trois morceaux vérifiables :

1. **une demi-journée se déclare une seule fois** — par le tuteur, par son lien, ou par le référent — et se corrige ; jamais de doublon ;
2. **l'apprenant et son référent la lisent sans rien ressaisir** : l'écran d'assiduité de l'apprenant gagne une section « En entreprise » qui lit cette table, à côté de ses séances de classe ;
3. **les deux taux restent séparés** : le taux de classe garde son dénominateur (les séances), le taux de stage a le sien (les demi-journées déclarées).

## 2. Ce qui existe

- **Lot 1 livré** (#400, `7b9b0d4f`) : `ConventionsStage` et `TuteursStage`, quatre états, signature qui fige, écran `/conventions-stage`, parcours `conventions.spec.cjs`. Une convention porte l'apprenant, la filière, l'entreprise, le poste, les dates et le tuteur.
- **Assiduité de classe** : `Presence` (une ligne par séance et par étudiant, accrochée à une `Affectation`) et `AppelSeance` ; `backend/services/presences/historique.js` calcule les taux par cours et par groupe, sur les appels fermés. Côté téléphone, `mesPresences(user)` rend les scans de l'étudiant.
- **Lien partagé déjà en place** : le jeton d'offre de stage, `crypto.randomBytes(16).toString("hex")`, vérifié par `/^[0-9a-f]{32}$/`, route publique montée **avant** `csrfProtection` (`backend/app.js`). Ce jeton-là ne fait que lire ; celui du suivi reprend la forme et ajoute une écriture, bornée à une convention (§ 8).
- **Absent** : toute présence en entreprise, tout jalon, tout référent enseignant sur la convention, et FOR-01 (sessions et cohortes), qui n'est pas commencé.

## 3. Décisions

1. **Présence autonome, sans séance.** Une table propre, `PresencesStage`, accrochée à la convention. La solution « séance planifiée » est écartée : elle obligerait l'école à planifier chaque jour en entreprise dans l'emploi du temps — ce que personne ne fait — et ferait dépendre le tuteur d'un outil de planification. **Conséquence assumée : ce lot ne dépend pas de FOR-01.**
2. **La demi-journée est l'unité**, matin ou après-midi, avec trois états : `present`, `absent`, `justifie` (motif de 200 caractères au plus, obligatoire pour `justifie`). Pas d'heures : le tuteur ne pointe pas, il constate.
3. **Le tuteur saisit par un lien signé**, sur le modèle du partage d'offre : `jeton_suivi` de 16 octets, tiré à la demande, révocable, qui ne donne que **sa** convention et que **l'écriture** de la présence. Aucune lecture d'un autre stagiaire, aucun accès au reste de Planner.
4. **Un référent enseignant est posé sur la convention** (`referent_id_user`, nullable, choisi par l'administration à la signature). Sans lui, « l'enseignant suit et note ses stagiaires » n'a pas de destinataire ; c'est la seule modification d'une table déjà livrée, et elle est additive.
5. **Trois jalons** : démarrage, mi-parcours, bilan. Chacun a une date prévue (facultative), une date faite (posée par le serveur), un validateur et un commentaire. Un jalon en retard **s'affiche** en retard ; il ne bloque ni la convention ni la saisie de présence.
6. **Deux taux, jamais un seul.** « Sans ressaisie » veut dire une seule saisie et deux lectures (l'apprenant, son référent) — pas un troisième calcul. Additionner jours d'entreprise et heures de cours produirait un chiffre que personne ne peut défendre devant un financeur.
7. **La note de stage reste dehors** : elle relève du bulletin (VSC, EDT), et une note posée ici sans filiation au bulletin serait une seconde vérité. Question 4 au chef.
8. **Aucune fenêtre de saisie imposée** : le tuteur déclare ce qu'il veut, l'école relit et corrige. Pas de règle de week-end ni de jour férié en dur — le calendrier de l'école (ADM-11) est déjà la seule autorité sur les jours non ouvrés, et ce lot ne la duplique pas.
9. **Une convention non signée ne se suit pas** : la présence n'existe qu'à partir de `signee` (409 `CONVENTION_NON_SIGNEE`). C'est la même règle que le dépôt : on ne constate pas un stage qui n'a pas commencé contractuellement.

## 4. Modèle de données (migration 0106)

- `PresencesStage` : `id_presence_stage`, `id_convention` (FK `ConventionsStage`, CASCADE), `date` (DATEONLY), `demi_journee` ENUM(`matin`, `apres_midi`), `statut` ENUM(`present`, `absent`, `justifie`), `motif` (200, facultatif), `source` ENUM(`tuteur`, `referent`, `admin`), `saisi_par` (facultatif, l'identifiant du compte quand il y en a un), `saisi_le`, `modifie_le`. **Unique** (`id_convention`, `date`, `demi_journee`) : la contrainte fait la règle « une seule fois », pas le code.
- `JalonsStage` : `id_jalon`, `id_convention` (FK, CASCADE), `type` ENUM(`demarrage`, `mi_parcours`, `bilan`), `prevu_le` (DATEONLY, facultatif), `fait_le` (DATE, facultatif), `commentaire` (500, facultatif), `valide_par` (facultatif). **Unique** (`id_convention`, `type`).
- `ConventionsStage` gagne trois colonnes : `referent_id_user` (FK `Users`, SET NULL), `jeton_suivi` (CHAR(32), unique, nullable), `jeton_revoque_le` (DATE, nullable).
- Index : `date`, `statut` sur `PresencesStage` ; `referent_id_user` sur `ConventionsStage`.
- Retour arrière : les trois colonnes, puis `JalonsStage`, puis `PresencesStage` ; aucune autre table n'est touchée.

## 5. Règles partagées (`shared/presenceStage.js`)

`PRESENCE_STAGE` (bornes de date et de motif), `DEMI_JOURNEES`, `STATUTS_PRESENCE_STAGE`, `JALONS_STAGE`, `verifierPresence`, `verifierJalon`, `tauxPresenceStage({ presences })`. Le taux compte les demi-journées **déclarées** ; `justifie` compte comme présent, exactement comme `retard` dans `historique.js`. Le site valide avant l'envoi avec les mêmes fonctions que le serveur.

## 6. Routes

| Méthode | Adresse | Qui | Effet |
|---|---|---|---|
| GET | `/api/conventions-stage/:id/suivi` | mêmes droits que la convention | présence, jalons, taux du stage |
| POST | `/api/conventions-stage/:id/presences` | référent, administration | déclare une demi-journée ; si elle existe, la met à jour |
| DELETE | `/api/conventions-stage/:id/presences/:idPresence` | référent, administration | retire une déclaration |
| POST | `/api/conventions-stage/:id/jalons/:type` | référent, administration | pose `fait_le` et le commentaire |
| POST | `/api/conventions-stage/:id/lien-suivi` | administration, référent | tire ou renouvelle `jeton_suivi` |
| DELETE | `/api/conventions-stage/:id/lien-suivi` | administration, référent | révoque le lien |
| GET | `/api/suivi-stage/p/:jeton` | public, par le jeton | la convention en bref et les demi-journées de la semaine |
| PUT | `/api/suivi-stage/p/:jeton/presences` | public, par le jeton | déclare une demi-journée |

Le routeur public `suiviStagePubliques` est monté **avant** `csrfProtection`, comme `offreStagePubliques` : la route ne lit aucun cookie de session, donc il n'y a pas de requête à protéger d'un tiers ; le jeton de 128 bits, révocable et limité à une convention, est la seule autorisation. Il porte le même limiteur de débit que les autres routes publiques.

Codes : 400 `PRESENCE_STAGE_INVALIDE`, 400 `MOTIF_REQUIS` (un `justifie` sans motif), 404 `JETON_INVALIDE` (même réponse pour un jeton inconnu et un jeton révoqué), 409 `CONVENTION_NON_SIGNEE`, 403 hors de ses droits. Depuis le 28 décembre : 400 `PRESENCE_A_VENIR`, 400 `PRESENCE_HORS_SEMAINE` (le tuteur, pour un jour d'avant le lundi en cours), 409 `PRESENCE_NOTEE_PAR_ECOLE` et 409 `PRESENCE_RETIREE`.

## 7. Écrans

- **`/conventions-stage`** gagne une vue « Suivi », ouverte depuis la carte d'une convention signée : les jalons en tête, la grille des demi-journées par semaine (deux cases par jour), le taux du stage, et le bouton « Lien du tuteur » (copier, révoquer).
- **Apprenant** : la même vue, en lecture seule, plus sa section « En entreprise » dans son assiduité — c'est le « sans ressaisie » du critère.
- **Page publique `/suivi-stage/p/:jeton`**, pensée pour un téléphone : le nom abrégé de l'apprenant (« prénom + initiale », comme l'annuaire), l'entreprise, les dates, la semaine en cours, deux boutons par jour, et un bouton d'envoi. Rien d'autre ne s'affiche.
- Trois dictionnaires `suiviStage.{fr,en,ar}.js` (namespace `suiviStage`), pluriels arabes, `dir="auto"` sur les textes libres.

## 8. Sécurité et vie privée

- Le jeton fait 128 bits, ne sert qu'à une convention, ne écrit que la présence, se révoque en un geste. Aucune énumération possible : un jeton faux et un jeton révoqué rendent la même 404.
- La page publique ne montre ni courriel, ni téléphone, ni identifiant de compte — ni du tuteur, ni de l'apprenant ; le nom de l'apprenant reste abrégé.
- Le limiteur de débit s'applique aux deux routes publiques ; la saisie est journalisée (auteur, convention, date) comme dans les autres services STA.
- Neutralité : aucun libellé d'école, de pays ou de diplôme en dur ; « tuteur » reste le mot générique du module.

## 9. Tests

- **Unitaire** : bornes, `justifie` sans motif refusé, taux (avec et sans `justifie`), un jalon par type, mises à jour sans doublon.
- **Intégration** : saisie par le jeton (200), jeton révoqué (404), jeton d'une autre convention qui ne lit ni n'écrit la sienne, double saisie qui met à jour, convention en brouillon (409), référent limité à ses conventions, apprenant qui ne lit que la sienne, administration.
- **Site** : parité fr/en/ar, six pluriels arabes, `dir="auto"`, aucune propriété physique, clés employées toutes définies.
- **Parcours de démonstration** : `suiviStage.spec.cjs` — le référent ouvre le lien du tuteur, le tuteur déclare une demi-journée, l'apprenant la voit, le jalon de mi-parcours se valide.

## 10. Étapes de livraison

1. Migration 0106, modèles, règles partagées.
2. Service, routes, tests serveur.
3. Vue « Suivi », page publique du tuteur, dictionnaires, routes du site.
4. Parcours de démonstration, session, PR.

## 11. Si le chef préfère rattacher la présence à une séance

Alors ce que STA demanderait à FOR-01, et rien de plus :

- `Session(id_session, id_user_ou_cohorte, date_debut, date_fin)` et la liste de ses apprenants ;
- une manière de poser une demi-journée dans une session (émargement FOR-02).

Le coût est réel : chaque jour en entreprise devient une ligne d'emploi du temps à planifier, l'école doit la créer avant que le tuteur puisse déclarer quoi que ce soit, et le tuteur dépend d'un compte. C'est ce qui a fait reporter ce lot depuis le 21 novembre ; la présence autonome supprime les trois.

## 12. Questions au chef — répondues le 6 décembre 2026

1. **Présence autonome** (recommandé) plutôt que rattachée à une séance de formation. FOR-01 n'est plus une porte pour ce lot.
2. **Le référent est choisi à la signature par l'administration** : `referent_id_user` est posé au moment où la convention devient `signee`, et l'administration peut le corriger ensuite.
3. **Le tuteur saisit la semaine en cours**, sept jours, deux demi-journées par jour. Pas de grille de plusieurs semaines ; une semaine oubliée se corrige par le référent ou l'administration.
4. **La note de stage reste hors de STA** : elle relève du bulletin (VSC, EDT), et ce lot ne crée aucune seconde saisie de note.

### Décisions du chef, 28 décembre 2026

1. **L'école a le dernier mot** : le tuteur corrige ses propres déclarations, jamais une demi-journée notée par le référent ou l'administration. Il ne déclare pas une demi-journée à venir.
2. **La page du tuteur** montre la date, la demi-journée et « présent » ou « absent », jamais un motif. Son taux suit ce qu'elle montre.
3. **Changer de référent coupe le lien du tuteur** : l'écran invite l'administration à créer le nouveau lien et à l'envoyer. Désigner le premier référent ne coupe rien.

## 13. Risques et retour arrière

- **Deux tables neuves et trois colonnes** : `down` retire les colonnes, puis les tables ; aucune table existante n'est modifiée en profondeur.
- **Un tuteur qui saisit faux** : corrigeable par le référent ou l'administration, journalisé ; rien n'est figé comme l'est une convention signée.
- **Un lien qui fuite** : révocable en un geste, 128 bits, limité à l'écriture de la présence d'une seule convention, et le limiteur de débit borne les tentatives.
- **Un jalon jamais validé** : il s'affiche en retard et n'empêche rien — c'est une information pour la visite de mi-parcours, pas une condition d'accès.
