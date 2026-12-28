# MOB-26 · Mesurer l'usage de l'application mobile, avec l'accord de chacun — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · demande du chef, 28 déc. 2026. Identifiant MOB-26 confirmé, inscription demandée le 28 déc. |
| Branche | `etude/mob-26-donnees-usage`, depuis `origin/main` `c003fa528` |
| Rédigé par | session Claude « Recettes du téléphone », le 2026-12-28 |
| **Validé** | par le chef le 28 déc. 2026 : « Oui à tout, je valide COU-17 et MOB-26 ». Les six propositions sont acceptées. L'avis du juriste reste dû avant toute donnée réelle |

Ce document n'est pas un avis juridique. Les points de droit sont des questions pour le juriste (§ 7).

## Questions au chef

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Comment les totaux arrivent-ils jusqu'à vous ? | l'administration de l'école les lit dans Suivi et les exporte ; l'école vous remet le fichier. **Aucun envoi automatique vers vous** : la promesse publique reste vraie | **oui** | tout |
| 2 | L'école a-t-elle aussi son interrupteur ? | oui, éteint au départ, comme pour COU-05 : elle est responsable des données de ses étudiants | **oui** | étape 2 |
| 3 | Les mineurs ? | ouvert au supérieur seulement. Fermé pour le primaire, le collège et le lycée. Pour un étudiant de 17 ans : réponse du juriste avant toute donnée réelle | **oui** | mise en service |
| 4 | Le type de téléphone, jusqu'où ? | « iPhone » ou « Android » et la version du système, sans le modèle : dans une petite école, un modèle rare désigne quelqu'un | **oui** | étape 2 |
| 5 | Après 90 jours, garde-t-on quelque chose ? | non : tout s'efface. Un total à garder s'exporte avant | **oui** | étape 2 |
| 6 | Propose-t-on la mesure à l'ouverture de l'application ? | non : une ligne dans Compte, sans fenêtre. Moins de gens diront oui, et les chiffres montreront une tendance, pas toute l'école | **oui** | étape 3 |

## 1. Objet et critère de « terminé »

Savoir ce qui sert, ce qui bloque et ce qui est lent dans l'application, pour choisir les améliorations sur des faits.

**Terminé quand :**
1. rien n'est mesuré tant que l'école **et** la personne n'ont pas dit oui ;
2. une personne qui dit oui voit exactement ce qui part, et peut dire non à tout moment ;
3. aucune ligne gardée ne désigne une personne, ni un téléphone ;
4. l'administration de l'école lit les totaux, et peut les exporter ; aucun chiffre lu ou exporté ne repose sur moins de 5 téléphones ;
5. une ligne de plus de 90 jours est effacée, école par école ;
6. le registre et la page publique des envois disent la même chose que le code.

**Ce que le chef a déjà validé le 28 déc.** (« JE valide tes propositions ») : mesurer les écrans, les actions réussies ou abandonnées, les erreurs et les lenteurs, jamais ce que les gens écrivent ni leurs notes ; sans nom ni compte, avec le rôle, la version et le type de téléphone ; sur le serveur de Planner, sans service extérieur ; un interrupteur éteint au départ dans Compte ; 90 jours de détail.

## 2. Ce qui existe

| Élément | Constat |
|---|---|
| Application | aucune mesure. `mobile/src/api/client.js` envoie avec chaque requête l'identifiant de l'installation (`X-Appareil`), qui sert à l'appel par QR |
| Serveur | `backend/services/statistiques/usage.js` : des totaux du mois tirés des tables existantes, « sans traceur ». Lus dans Suivi (`frontend/src/components/suivi/UsageDuMois.jsx`), avec un export |
| Interrupteurs d'école | modèle à reprendre : première ouverture des supports (COU-05), éteinte par défaut dans `ConfigurationEtablissement` |
| Purges par école | `backend/services/taches/periodiques.js` |
| Promesse publique | `docs/envois-sortants.md` : « Planner n'envoie rien à ses auteurs. Aucune télémétrie, aucune statistique d'usage, aucune tâche cachée. » |
| Réglages du téléphone | groupe « Réglages » de Compte, `mobile/src/compte/GroupeReglages.jsx` (branche `fix/mob-retours-essai-28-dec`) |

## 3. Questions et réponses

Elles sont en tête de ce document.

## 4. Solution

Le téléphone **compte**, il ne raconte pas. Il additionne sur la journée (« écran Planning : 6 ouvertures »), puis envoie ses totaux une fois par jour. Le serveur les ajoute à ceux des autres. Aucun parcours, aucune heure, aucune ligne par personne.

```mermaid
sequenceDiagram
    actor P as Personne
    participant T as Téléphone
    participant S as Serveur de l'école
    participant A as Administration
    A->>S: ouvre la mesure pour l'école
    P->>T: dit oui dans Compte
    T->>T: additionne sur la journée
    T->>S: totaux des jours finis, une fois par jour
    S->>S: retire le compte, garde le rôle, ajoute une seule fois
    S-->>T: reçu : le téléphone efface les siens
    A->>S: lit et exporte les jours clos, 5 téléphones au moins par chiffre
    Note over S: chaque nuit, clôt un jour, efface les petites cases et au-delà de 90 jours
    P->>T: dit non : ce qui n'est pas parti est effacé
```

### Ce qui se mesure

Une **liste fermée**, écrite dans `shared/mesureMobile.js` et lue par le téléphone et par le serveur. Le serveur refuse tout nom hors de la liste.

| Mesure | Forme | Question à laquelle elle répond |
|---|---|---|
| Écran ouvert | le modèle de l'adresse, `/cours/[classe]`, jamais le numéro | quels écrans servent, lesquels ne servent pas |
| Action | réussie, abandonnée ou refusée, pour une douzaine d'actions : rendre une copie, déposer un support, valider sa présence, faire l'appel, poser une question… | où les gens s'arrêtent |
| Erreur | le code (404, 500) ou « coupure », et l'écran | ce qui casse |
| Lenteur | tranche d'attente : moins de 1 s, 1 à 3, 3 à 10, plus de 10 | ce qui est lent |
| Version du système | « iOS 26 », « Android 16 », comptée à part, jamais croisée avec un écran | quels téléphones prendre en charge |

Avec chaque total : le jour, le rôle, la version de l'application, « iPhone » ou « Android », et le **nombre de téléphones** qui y ont contribué ce jour-là.

**Jamais dans ces totaux** : nom, compte, identifiant de l'installation, adresse IP, position, texte écrit, recherche, note, présence, nom de cours ou de fichier, message d'erreur, heure exacte.

### Sur le téléphone

- L'interrupteur « Aider à améliorer l'application » est dans les Réglages de Compte, éteint. Il n'apparaît que si l'école a ouvert la mesure.
- Sous lui, une phrase : « Compte les écrans ouverts, les erreurs et les lenteurs, sans votre nom. Votre école lit les totaux. » Un lien « Voir ce qui part » montre les totaux du jour, tels qu'ils partiront.
- Éteint : rien ne se compte, rien ne s'écrit. Passer d'allumé à éteint efface ce qui attend. La déconnexion aussi : le choix ne passe pas au compte suivant.
- L'envoi suit une requête ordinaire, à la première ouverture du jour. Il pèse moins de 5 Ko, ne retarde aucun écran et se tait s'il échoue. Au-delà de 7 jours sans réseau, les plus vieux totaux sont oubliés.

### Sur le serveur

- La route demande une session, pour qu'un inconnu ne fausse pas les chiffres. Le rôle vient de la session, pas du téléphone. Le compte et l'identifiant de l'installation ne sont **ni écrits ni gardés** avec les totaux.
- Une limite d'envois par compte protège la route, avec le limiteur existant (T-02) : son compteur ne contient aucun total.
- **Un jour, un envoi, compté une fois.** Le téléphone envoie chaque jour fini à part, avec un jeton tiré au hasard pour ce seul jour. Le serveur garde les jetons reçus 8 jours, dans une table à part, sans compte ni lien avec les totaux. Un renvoi porte le même jeton : il est reconnu et ignoré. Deux jours d'un même téléphone ont deux jetons : rien ne les relie.
- Un jour se **clôt au bout de 8 jours**. Avant, il ne s'affiche pas ; après, plus rien ne s'y ajoute.

### Le seuil de 5 téléphones

Une **case** est un chiffre au plus fin : un jour, un rôle, une version, iPhone ou Android, une mesure, un nom, un résultat. Un téléphone compte au plus une fois par case et par jour.

1. Une case de moins de 5 téléphones est **masquée**. Le seuil se juge jour par jour : dix jours d'un seul prof font dix cases à 1, toutes masquées.
2. La règle vaut pour **chaque découpage**, à l'écran et dans l'export : par rôle, par version, par système, par écran.
3. Un total ne s'additionne qu'à partir de cases visibles. Sinon, une soustraction rendrait le chiffre masqué.
4. L'écran dit « trop peu de téléphones », sans donner le nombre.
5. À la clôture du jour, les cases masquées sont **effacées** de la base. Elles y restent donc 8 jours au plus.
6. Afficher les seuls jours clos évite une autre fuite : comparer la lecture d'hier à celle d'aujourd'hui montrerait l'apport du dernier téléphone arrivé.

Deux limites, dites clairement : une personne qui a deux téléphones compte pour deux ; une petite école verra surtout des cases masquées. C'est voulu.

- Lecture dans Suivi, à côté de l'usage du mois, réservée aux mêmes droits.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/mesureMobile.js` | créé | la liste fermée | 80 |
| migration 0139, `backend/models/MesureMobile.js` et `EnvoiMesureMobile.js` | créés | les totaux du jour ; les jetons d'envoi | 60 et 25 |
| `backend/services/statistiques/mesuresMobile.js` | créé | ajouter, clore, masquer, lire, exporter, purger | 220 |
| `backend/routes/statistiquesRoutes.js` | modifié | envoi, lecture, export | — |
| `backend/services/taches/periodiques.js` | modifié | la purge, par école | — |
| `backend/services/etablissement/fonctionnalites.js` | modifié | l'interrupteur de l'école | — |
| `mobile/src/mesure/` | créé | compter, envoyer, « Voir ce qui part » | 3 fichiers de 100 |
| `mobile/src/app/_layout.jsx`, `mobile/src/compte/GroupeReglages.jsx` | modifiés | écran ouvert ; interrupteur | — |
| `frontend/src/components/suivi/UsageMobile.jsx` | créé | les totaux et l'export | 150 |
| `docs/conformite/registre-traitements.md`, `docs/envois-sortants.md` | modifiés avec le code, pas avant | § 7 | — |

## 6. Données et migration

Une première table, `MesuresMobile` : jour, rôle, version, système, mesure, nom, résultat ou tranche, total, nombre de téléphones. Une ligne par combinaison ; un envoi augmente le total, et le nombre de téléphones d'un. Aucune clé vers un compte. Une seconde table, `EnvoisMesureMobile`, garde les jetons d'envoi et leur date 8 jours. Une colonne de plus dans `ConfigurationEtablissement`, à « non » par défaut.

**Migration 0139**, inscription demandée le 28 déc. La migration n'ajoute que du neuf et ne touche à aucune donnée existante.

## 7. Sécurité, protection des données et exigences produit

| Point | Réponse du plan |
|---|---|
| **Finalité** | améliorer l'application. Interdit : évaluer un prof, suivre un étudiant, facturer |
| **Base légale**, à confirmer par l'école | le consentement (loi 09-08, art. 4, 1er alinéa ; RGPD, art. 6-1-a) : il se retire sans rien perdre |
| **Information** | la phrase de l'interrupteur et « Voir ce qui part », avant tout envoi |
| **Mineurs** | question 3. Aucune donnée réelle de mineur avant le contrat, le dossier CNDP et le test d'intrusion |
| **Durée** | 90 jours sur le serveur ; 8 jours pour les cases masquées et les jetons d'envoi ; 7 jours au plus sur le téléphone |
| **Accès et effacement** | les totaux gardés ne se rattachent plus à une personne : on ne peut ni les lui montrer ni les retirer après coup. La phrase d'information le dit ; « Voir ce qui part » donne l'accès avant l'envoi |
| **Registre** | un traitement nouveau (T-26 si le numéro est libre), et le modèle dans la table du § 4, dans la même PR que le code |
| **Journaux** | en production, le journal du serveur note l'adresse IP, l'heure et l'adresse appelée de **chaque** requête (`backend/middleware/loggerMiddleware.js`), donc aussi de cet envoi. On y lit qu'un téléphone a envoyé ses totaux, pas ce qu'ils contiennent. Un test prouve que ni les totaux ni le compte n'y entrent. **À trancher à l'étape 2** : exclure ou non cette route du journal. Recommandation : l'exclure quand l'envoi réussit, et garder les refus, utiles à la sécurité |
| **Isolation** | la table est dans la base de l'école ; lecture, écriture et purge passent par son contexte |
| **Analyse d'impact** | une trace d'usage est à examiner (`docs/plan/conformite.md`, § 7) : le plan donne la description, la nécessité, les risques (petits nombres, détournement) et les mesures |

**La promesse publique.** Avec la proposition 1, rien ne part vers les auteurs : la première phrase reste vraie. « Aucune statistique d'usage » se lirait pourtant mal. La page dira : « Planner n'envoie rien à ses auteurs. L'application mobile peut compter son usage si l'école l'ouvre et si la personne l'accepte ; ces totaux restent dans l'installation de l'école. » Même changement dans le résumé en anglais. Si le chef veut un envoi automatique jusqu'à lui, c'est un autre plan, et la promesse tombe.

**Pour le juriste** : ce plan touche les points 5 (mineurs), 7 (bases), 10 (information) et 13 (traces d'usage) de `docs/plan/conformite.md`, § 1. Une question s'ajoute : un total sans compte, reçu par une session identifiée, reste-t-il une donnée personnelle ?

Exigences : EP-13 (envois publics), EP-15 (chaque route testée), EP-18, EP-19 (poids mesuré).

### Entrées : contrôle strict

Règle du chef du 28 déc. : « Il faut des contrôle toute les entrer utilisateurs de façon stricte (zero trust) ». Ajout à faire viser par la coordination avant le code. La route d'envoi est neuve : tout écart refuse l'envoi **entier** (400), et rien ne s'écrit.

| Entrée | Contrôle du serveur |
|---|---|
| Corps | 16 Ko au plus ; les seuls champs `jour`, `jeton`, `version`, `systeme`, `mesures` ; un champ en trop est refusé |
| `jour` | une date qui existe, déjà finie dans le fuseau de l'école, et de moins de 8 jours |
| `jeton` | 32 caractères hexadécimaux |
| `version`, `systeme` | formes strictes : trois nombres pour l'une, « iPhone » ou « Android » et un nombre pour l'autre |
| `mesures` | 200 au plus, sans doublon ; mesure, nom et résultat pris dans `shared/mesureMobile.js` ; total entier de 1 à 10 000 |
| Rôle, compte, école | lus dans la session. S'ils sont dans le corps, l'envoi est refusé |
| Lecture et export | période, découpage et format pris dans une liste ; 90 jours au plus |

Un téléphone peut mentir sur ses propres totaux : on ne peut pas l'empêcher. Les bornes, un seul envoi par jour et la limite par compte réduisent ce qu'il peut fausser.

Tests en plus : pour chaque ligne, un champ en trop, un mauvais type, une valeur trop longue ou hors bornes ; après chaque refus, les tables n'ont pas changé.

## 7 bis. Ce que disent les études

Public servi d'abord : le supérieur.

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M6 | données envoyées à l'éditeur en cachette | appliquée | deux accords, contenu visible, aucun envoi à l'éditeur, page publique à jour |
| M11 | application lente ou qui plante | appliquée | lenteurs et erreurs par écran : on répare ce qui gêne vraiment |
| M15 | promesses sans preuve | appliquée | la promesse publique change en même temps que le code |
| M4 | route ouverte sans connexion | appliquée | l'envoi et la lecture demandent une session |

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Élève sans téléphone ni ordinateur** | sans objet pour lui : il ne perd rien. Les chiffres ne parlent que des téléphones, et l'écran le dit | texte de l'écran |
| **B. Connexion lente ou coupée** | l'envoi attend le réseau, pèse moins de 5 Ko et ne bloque rien | poids mesuré dans la PR ; test sans réseau |
| **C. Ordinateur et projecteur, ou rien dans la salle** | sans objet : aucun usage en salle | — |

## 8. Tests

- Téléphone : éteint, rien n'est compté ni envoyé ; éteindre ou se déconnecter efface ; l'adresse envoyée n'a aucun numéro ; « Voir ce qui part » montre exactement le corps envoyé.
- Serveur : école fermée, refus ; nom hors liste, refus ; rôle pris dans la session ; aucune colonne ne désigne une personne ; ni compte, ni installation, ni totaux dans le journal.
- Purge : 91 jours, effacé ; 89 jours, gardé ; dans chaque école.
- Seuil : 4 téléphones, masqué ; 5, affiché. **Un prof seul pendant 10 jours reste masqué**, à l'écran et dans l'export. **Une version portée par un seul téléphone reste masquée**, même si son rôle passe le seuil. Le total ne permet pas de la retrouver par soustraction.
- Renvoi : le même jeton deux fois, l'un après l'autre puis en même temps, ne compte qu'une fois, pour le total comme pour le nombre de téléphones.
- Jour non clos : ni affiché, ni exporté. Jour clos : un envoi tardif est refusé, les cases masquées sont effacées.
- Lecture : droits par rôle ; export protégé contre les formules.
- Deux écoles : les totaux de l'une n'apparaissent pas dans l'autre.

## 9. Étapes de livraison

1. Ce plan, validé par le chef, avec ses réponses aux six questions.
2. Serveur : table, envoi, lecture, purge, interrupteur de l'école ; registre et page publique dans la même PR.
3. Téléphone : interrupteur, « Voir ce qui part », comptage, envoi.
4. Site : les totaux dans Suivi.
5. Essai avec des comptes fictifs, puis avis du juriste, puis première école.

## 10. Risques et retour arrière

| Risque | Parade |
|---|---|
| peu de personnes disent oui | c'est le prix d'un vrai choix ; les chiffres donnent une tendance, à croiser avec les retours directs |
| les chiffres servent à juger un prof | seuil de 5 téléphones par jour et par case, totaux sans les cases masquées, aucun détail par classe ou par cours, finalité écrite |
| la liste s'allonge sans contrôle | liste fermée ; tout ajout passe par une PR et le registre |
| la mesure ralentit l'application | addition en mémoire, un envoi par jour, silence en cas d'échec |

Retour arrière : éteindre l'interrupteur de l'école arrête tout sans nouvelle version de l'application. La table se vide sans toucher au reste.

## 11. Hors périmètre

Le site web ; les plantages complets avec leur détail technique ; tout service extérieur ; l'enregistrement de l'écran ; les essais comparés ; l'envoi automatique à l'éditeur.
