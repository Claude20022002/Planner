# SUI · Suivi

**Module vendu, utilisable seul, sur un emploi du temps saisi ou importé** (décisions du chef du 4 déc. ; [parcours et applications](../parcours-et-applications.md), § 1, point 2, et § 5). Il lit la planification. Les fonctions venues d'autres modules gardent leur numéro ; les nouvelles prennent `SUI-`.

**Objet** : ce qui se passe réellement dans les séances :
- appel, présences, retards et signalements ;
- visas des séances ;
- heures réalisées ;
- assiduité par classe et par élève, alertes, justificatifs.

**L'appel est une action gratuite** (§ 4 du document) : l'enseignant fait l'appel (QR code, après coup, hors ligne) et l'étudiant scanne, même sans ce module. Le module vend à l'administration le suivi de l'assiduité, les alertes, les justificatifs, les visas et les heures réalisées.

**Hors module** :
- l'emploi du temps lui-même : [Planification](EDT-emploi-du-temps.md) ;
- le relevé des heures des vacataires et la paie : [RHP](RHP-personnel-paie.md) (« Vacataires et heures », vendu avec Suivi), qui lit les visas ;
- les absences prévenues aux familles : [VSC](VSC-vie-scolaire.md) (Vie scolaire et familles) ;
- l'application mobile, qui est un canal : [MOB](MOB-application.md).

**Tables possédées** (venues d'EDT le 4 déc.) : `VisaSeance`, `AppelSeance`, `Presence`, `SignalementPresence`, `AppareilEtudiant`, `DemandeTelephone`, `AppelHorsLigne` (ce dernier n'était déclaré par aucun module).

## Ce qui existe

- **Serveur** : routes `presence`, `suivi`, `appelHorsLigne` ; services `services/presences/*`, `services/planning/visaSeances.js` et `services/planning/suivi.js` (les fichiers ne sont pas déplacés).
- **Appel** (décrit jusqu'ici dans VSC) :
  - par QR code et à trois statuts (présent, en retard, absent) ;
  - signalements, téléphone de l'étudiant, projection ;
  - écrans `Appel`, `AppelProjection`, `Presence` ; dans l'application mobile, `scan` et `scanner`.
- **Liste d'appel imprimable et appel saisi après coup** (M-1, correctif de l'étude EP-18, 22 nov., [plan](../../conception/emploi-du-temps/edt-feuille-appel.md) ; décrit jusqu'ici dans EDT) :
  - une séance passée devient « réalisée » toute seule (`marquerRealisees`, `services/planning/suivi.js`) ; ce qui manquait, c'est de **terminer l'appel** d'une séance passée ;
  - la liste d'appel de chaque séance s'imprime (`components/appel/feuilleAppel.js`), à l'avance aussi : l'onglet « Appel » d'une classe montre les 7 prochains jours ;
  - l'appel fait sur papier se saisit, puis se termine du lendemain au 7e jour inclus (`services/presences/apresCoup.js`, `POST /api/presences/seances/:id/apres-coup`). Il compte (taux de présence, heures payées) et se voit : son visa est « appel saisi après coup », distinct de l'appel validé (réponse du chef). L'action est journalisée (`appel_saisi_apres_coup`).
- **Visa du pilote MOB-08** ([conception](../../conception/application/mob-08-appel-hors-ligne.md)) : une clôture hors ligne garde sa provenance et l'heure serveur de réception. Après le jour de la séance, elle compte comme M-1 et apparaît dans le suivi sous « Appel hors ligne reçu après coup ». La provenance subsiste après la purge du reçu et de ses choix.
- **Visa des séances** par l'administration : `VisaSeance`, migration 0039 (décrit jusqu'ici dans RHP).
- **Règle déjà posée** : un appel validé est un indice, pas une preuve ; le visa est exigé avant tout export pour la paie (RHP).

## Actions par rôle

Recopié du [parcours et applications](../parcours-et-applications.md), § 5, validé par le chef le 4 déc. Ce que le module apporte à l'administration est vendu ; les actions des rôles sont gratuites pour la personne. ★ : l'action existe aussi sans le module, sous sa forme simple (§ 4 du document).

- **Vendu** : oui, sur un emploi du temps saisi ou importé.
- **Scolarité, administration** : assiduité par classe et par élève, alertes, justificatifs, visas, heures réalisées.
- **Enseignant** : ★ faire l'appel ; viser sa séance ; voir l'assiduité de sa classe.
- **Étudiant** : ★ scanner l'appel ; voir ses absences ; déposer un justificatif.
- **Parent** : voir les absences ; justifier (avec Vie scolaire).

## Fonctions

| ID | Fonction | Origine | Étape | Taille | Dépend de | État |
|---|---|---|---|---|---|---|
| SUI-01 | Alertes d'assiduité, par classe et par élève (§ 5 du document) ; seuils, destinataires et canal à fixer au plan | nouvelle (§ 5, 4 déc.) | — | — | — | à concevoir |

**Fonctions liées, restées dans leur module** (réponse 19 du chef, 4 déc.) :
- [MOB-08](MOB-application.md), appel à la main sans réseau : la fonction relève du suivi, MOB en est le canal ;
- [VSC-03](VSC-vie-scolaire.md), absences prévenues aux parents et justificatifs ;
- [VSC-06](VSC-vie-scolaire.md), assiduité pour les bourses (formation professionnelle) ;
- [RHP-01](RHP-personnel-paie.md), relevé mensuel des vacataires, qui part des séances visées.

## Critères de « terminé »

- **SUI-01** : à écrire avec son plan de conception.

## Références

- [Parcours et applications](../parcours-et-applications.md), § 1, § 4 et § 5.
- Décisions du chef du 4 déc. (« Planification et Suivi ») dans [decisions.md](../decisions.md).
