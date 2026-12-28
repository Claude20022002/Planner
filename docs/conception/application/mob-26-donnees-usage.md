# MOB-26 · Mesurer l'usage de l'application mobile, avec l'accord de chacun — conception

| | |
|---|---|
| Module | [MOB](../../plan/modules/MOB-application.md) · demande du chef, 28 déc. 2026. **Identifiant MOB-26 à confirmer par la coordination de VS Code** |
| Branche | `etude/mob-26-donnees-usage`, depuis `origin/main` `c003fa528` |
| Rédigé par | session Claude « Recettes du téléphone », le 2026-12-28 |
| **Validé** | **en attente, par le chef seul** ; aucun code avant |

Ce document n'est pas un avis juridique. Les points de droit sont des questions pour le juriste (§ 7).

## Questions au chef

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Comment les totaux arrivent-ils jusqu'à vous ? | l'administration de l'école les lit dans Suivi et les exporte ; l'école vous remet le fichier. **Aucun envoi automatique vers vous** : la promesse publique reste vraie | | tout |
| 2 | L'école a-t-elle aussi son interrupteur ? | oui, éteint au départ, comme pour COU-05 : elle est responsable des données de ses étudiants | | étape 2 |
| 3 | Les mineurs ? | ouvert au supérieur seulement. Fermé pour le primaire, le collège et le lycée. Pour un étudiant de 17 ans : réponse du juriste avant toute donnée réelle | | mise en service |
| 4 | Le type de téléphone, jusqu'où ? | « iPhone » ou « Android » et la version du système, sans le modèle : dans une petite école, un modèle rare désigne quelqu'un | | étape 2 |
| 5 | Après 90 jours, garde-t-on quelque chose ? | non : tout s'efface. Un total à garder s'exporte avant | | étape 2 |
| 6 | Propose-t-on la mesure à l'ouverture de l'application ? | non : une ligne dans Compte, sans fenêtre. Moins de gens diront oui, et les chiffres montreront une tendance, pas toute l'école | | étape 3 |

## 1. Objet et critère de « terminé »

Savoir ce qui sert, ce qui bloque et ce qui est lent dans l'application, pour choisir les améliorations sur des faits.

**Terminé quand :**
1. rien n'est mesuré tant que l'école **et** la personne n'ont pas dit oui ;
2. une personne qui dit oui voit exactement ce qui part, et peut dire non à tout moment ;
3. aucune ligne gardée ne désigne une personne, ni un téléphone ;
4. l'administration de l'école lit les totaux, et peut les exporter ;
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
    S->>S: retire le compte, garde le rôle, ajoute aux totaux
    S-->>T: reçu : le téléphone efface les siens
    A->>S: lit et exporte les totaux
    Note over S: chaque nuit, efface au-delà de 90 jours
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
| Téléphones | un par envoi, sans numéro | combien de téléphones derrière un chiffre |

Avec chaque total : le jour, le rôle, la version de l'application, le système.

**Jamais dans ces totaux** : nom, compte, identifiant de l'installation, adresse IP, position, texte écrit, recherche, note, présence, nom de cours ou de fichier, message d'erreur, heure exacte.

### Sur le téléphone

- L'interrupteur « Aider à améliorer l'application » est dans les Réglages de Compte, éteint. Il n'apparaît que si l'école a ouvert la mesure.
- Sous lui, une phrase : « Compte les écrans ouverts, les erreurs et les lenteurs, sans votre nom. Votre école lit les totaux. » Un lien « Voir ce qui part » montre les totaux du jour, tels qu'ils partiront.
- Éteint : rien ne se compte, rien ne s'écrit. Passer d'allumé à éteint efface ce qui attend. La déconnexion aussi : le choix ne passe pas au compte suivant.
- L'envoi suit une requête ordinaire, à la première ouverture du jour. Il pèse moins de 5 Ko, ne retarde aucun écran et se tait s'il échoue. Au-delà de 7 jours sans réseau, les plus vieux totaux sont oubliés.

### Sur le serveur

- La route demande une session, pour qu'un inconnu ne fausse pas les chiffres. Le rôle vient de la session, pas du téléphone. Le compte et l'identifiant de l'installation ne sont **ni écrits ni gardés** avec les totaux.
- Une limite d'envois par compte protège la route, avec le limiteur existant (T-02) : son compteur ne contient aucun total.
- Une réponse perdue peut faire compter un jour deux fois. On l'accepte : l'éviter demanderait un numéro par téléphone.
- **Petits nombres** : un rôle représenté par moins de 5 téléphones sur la période s'affiche « trop peu de téléphones ». Sans cela, les chiffres de trois profs parleraient de chacun d'eux.
- Lecture dans Suivi, à côté de l'usage du mois, réservée aux mêmes droits.

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `shared/mesureMobile.js` | créé | la liste fermée | 80 |
| migration (numéro à réserver) et `backend/models/MesureMobile.js` | créés | les totaux du jour | 60 |
| `backend/services/statistiques/mesuresMobile.js` | créé | ajouter, lire, exporter, purger | 180 |
| `backend/routes/statistiquesRoutes.js` | modifié | envoi, lecture, export | — |
| `backend/services/taches/periodiques.js` | modifié | la purge, par école | — |
| `backend/services/etablissement/fonctionnalites.js` | modifié | l'interrupteur de l'école | — |
| `mobile/src/mesure/` | créé | compter, envoyer, « Voir ce qui part » | 3 fichiers de 100 |
| `mobile/src/app/_layout.jsx`, `mobile/src/compte/GroupeReglages.jsx` | modifiés | écran ouvert ; interrupteur | — |
| `frontend/src/components/suivi/UsageMobile.jsx` | créé | les totaux et l'export | 150 |
| `docs/conformite/registre-traitements.md`, `docs/envois-sortants.md` | modifiés avec le code, pas avant | § 7 | — |

## 6. Données et migration

Une table, `MesuresMobile` : jour, rôle, version, système, mesure, nom, résultat ou tranche, total. Une ligne par combinaison ; un envoi augmente les totaux. Aucune clé vers un compte. Une colonne de plus dans `ConfigurationEtablissement`, à « non » par défaut.

**Numéro de migration : à réserver.** La migration n'ajoute que du neuf et ne touche à aucune donnée existante.

## 7. Sécurité, protection des données et exigences produit

| Point | Réponse du plan |
|---|---|
| **Finalité** | améliorer l'application. Interdit : évaluer un prof, suivre un étudiant, facturer |
| **Base légale**, à confirmer par l'école | le consentement (loi 09-08, art. 4, 1er alinéa ; RGPD, art. 6-1-a) : il se retire sans rien perdre |
| **Information** | la phrase de l'interrupteur et « Voir ce qui part », avant tout envoi |
| **Mineurs** | question 3. Aucune donnée réelle de mineur avant le contrat, le dossier CNDP et le test d'intrusion |
| **Durée** | 90 jours sur le serveur, 7 jours au plus sur le téléphone |
| **Accès et effacement** | les totaux gardés ne se rattachent plus à une personne : on ne peut ni les lui montrer ni les retirer après coup. La phrase d'information le dit ; « Voir ce qui part » donne l'accès avant l'envoi |
| **Registre** | un traitement nouveau (T-26 si le numéro est libre), et le modèle dans la table du § 4, dans la même PR que le code |
| **Journaux** | en production, le journal du serveur note l'adresse IP, l'heure et l'adresse appelée de **chaque** requête (`backend/middleware/loggerMiddleware.js`), donc aussi de cet envoi. On y lit qu'un téléphone a envoyé ses totaux, pas ce qu'ils contiennent. Un test prouve que ni les totaux ni le compte n'y entrent. Au choix de la coordination : exclure cette route du journal |
| **Isolation** | la table est dans la base de l'école ; lecture, écriture et purge passent par son contexte |
| **Analyse d'impact** | une trace d'usage est à examiner (`docs/plan/conformite.md`, § 7) : le plan donne la description, la nécessité, les risques (petits nombres, détournement) et les mesures |

**La promesse publique.** Avec la proposition 1, rien ne part vers les auteurs : la première phrase reste vraie. « Aucune statistique d'usage » se lirait pourtant mal. La page dira : « Planner n'envoie rien à ses auteurs. L'application mobile peut compter son usage si l'école l'ouvre et si la personne l'accepte ; ces totaux restent dans l'installation de l'école. » Même changement dans le résumé en anglais. Si le chef veut un envoi automatique jusqu'à lui, c'est un autre plan, et la promesse tombe.

**Pour le juriste** : ce plan touche les points 5 (mineurs), 7 (bases), 10 (information) et 13 (traces d'usage) de `docs/plan/conformite.md`, § 1. Une question s'ajoute : un total sans compte, reçu par une session identifiée, reste-t-il une donnée personnelle ?

Exigences : EP-13 (envois publics), EP-15 (chaque route testée), EP-18, EP-19 (poids mesuré).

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
- Lecture : 4 téléphones, masqué ; 5, affiché ; droits par rôle ; export protégé contre les formules.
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
| les chiffres servent à juger un prof | seuil de 5 téléphones, aucun détail par classe ou par cours, finalité écrite |
| la liste s'allonge sans contrôle | liste fermée ; tout ajout passe par une PR et le registre |
| la mesure ralentit l'application | addition en mémoire, un envoi par jour, silence en cas d'échec |

Retour arrière : éteindre l'interrupteur de l'école arrête tout sans nouvelle version de l'application. La table se vide sans toucher au reste.

## 11. Hors périmètre

Le site web ; les plantages complets avec leur détail technique ; tout service extérieur ; l'enregistrement de l'écran ; les essais comparés ; l'envoi automatique à l'éditeur.
