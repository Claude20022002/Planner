# Où en est Planner : compte rendu du 30 décembre 2026

Demandé par le chef le 30 décembre. Il couvre le travail de la coordination de Cursor et de ses sessions depuis le 27 décembre. Relevé à 14 h.

**D'où viennent ces comptes rendus.** Aucune des quatorze sessions n'était ouverte le 30 décembre, elles n'ont donc pas pu répondre. Leurs parties viennent de leurs fiches, de leurs commits et de leurs derniers messages. Celle de la coordination est écrite par elle-même.

## 1. En bref

- **Application mobile** : le code des deux rôles, étudiant et enseignant, est écrit pour l'essentiel. Il manque surtout les essais sur de vrais téléphones.
- **`main`** est à `e9e36517d`. Les PR #752, #753 et #754 y sont entrées le 30 décembre à 13 h 47, tous contrôles verts. La CI de `main` tourne encore.
- **Production** : version `c29a33e22`, mise en ligne le 29 décembre à 12 h 16. Les trois PR du 30 n'y sont pas.
- **Démonstration pour des testeurs** : installée sur le serveur, à part de la production, et ouverte depuis le 29 décembre pour l'essai du chef. Sa première remise à zéro de nuit a réussi.
- **Quatre PR ouvertes le 30 décembre** : #755, #756, #757 et #758. Elles sont relues, leurs contrôles tournent.
- **Point le plus urgent** : la production n'a aucune sauvegarde automatique (§ 5).

## 2. Ce qui attend le chef

| N° | Ce qui est attendu | Proposition | Ce que cela débloque |
|---|---|---|---|
| 1 | Sauvegardes : déposer sur le serveur la clé publique GPG et le réglage de `rclone` vers le stockage choisi. Le plan est déjà visé (#587) | le faire en premier | la mise en marche par la coordination |
| 2 | Essayer la démonstration sur iPhone, puis donner ou non l'accord pour les testeurs | essai d'abord | le test à distance de MOB-14 |
| 3 | Fusionner #709, les réponses aux questionnaires (migration 0085), puis la mettre en production | oui | QJE-14c, et deux branches qui la suivent |
| 4 | Fixer l'heure d'envoi des deux lots de l'audit gardés en local | la même fenêtre que #709 | la fin des correctifs de l'audit |
| 5 | Répondre aux dix questions de QJE-19, l'expérience des quiz en direct (#750) | « oui à tout », la question 1 d'abord | le code des lots A et B |
| 6 | Garder le bouton « Garder cet ordre » sous une remise en ordre ? | oui | la clôture du lot sur les quiz |
| 7 | Écrans d'un devoir du site en arabe : ils n'existent qu'en français et en anglais | une tâche à part, sans retarder COU-18 | COU-18, étape 3 |
| 8 | Rapport d'incident du téléphone, et suppression ou archivage d'un quiz depuis le téléphone | un plan court pour chacun | deux demandes du chef du 29 décembre |
| 9 | Autoriser la lecture des noms des réglages du stockage de production, sans leurs valeurs | oui | l'ouverture des copies en fichier et des supports |

## 3. Comptes rendus par session

### Coordination de Cursor

**Fait**

- Du 27 au 30 décembre : relecture et fusion des PR de l'équipe de Cursor, liste au § 4.
- 29 décembre : neuf correctifs réunis dans #751, fusionnés, puis mis en production avec l'accord du chef. Migrations 0135, 0136 et 0138 appliquées.
- 29 décembre : #752 réunit neuf branches du téléphone, dont la copie en photo, l'écran « Donner un devoir », les copies lues une à une et les retours de l'essai iPhone.
- 29 décembre : démonstration de MOB-14 conçue, codée (#753), installée et ouverte pour le chef. Contrôles faits par les adresses publiques.
- 30 décembre : #752, #753 et #754 fusionnées. Quatre branches ramenées sur `main` et envoyées (#755 à #758). Suivi, décisions et ce bilan écrits.

**Reste** : suivre les quatre PR, la CI de `main` et la démonstration, puis le § 6.

### Sessions de l'espace de cours

| Session | Fait | Reste |
|---|---|---|
| Cours de l'étudiant (COU-16) | Flux, Travaux et devoirs, À faire, sur le téléphone (#724) et le site (#725) ; clôture (#746) ; deux correctifs, partis dans #751 | le chef regarde les écrans du site ; #725 a laissé un choix de thème côté enseignant, retiré par `fix/cou-16-devoir-sans-theme`, à envoyer après #757 |
| Points à vérifier (COU-17) | serveur (#734), téléphone (#741), site écrit | #757 ; voir les écrans ; aligner les textes du téléphone ; allumer la fonction |
| Copie validée sans note (COU-18) | serveur (#754), téléphone et site écrits, 2 104 tests du téléphone et 644 du site verts | #755 et #756 ; voir les écrans |
| Titre et sections de l'enseignant (MOB-24) | serveur (#740), saisie (#744), copie des sections écrite | #758 ; voir les écrans |
| Écrans à finir | #709 terminée et relue, COU-17 pour le site, copie des sections | #709 attend le chef |

### Sessions des quiz

| Session | Fait | Reste |
|---|---|---|
| Quiz en direct (QJE-19, lot 1a) | historique et résultats (#710) ; un correctif, parti dans #751 | lot 1b, vote sans nom, à coder |
| Types en direct (QJE-19, lot 2) | étape 1 sur le serveur, 2 539 tests verts, relue | envoi après #709, puis téléphone, site et ouverture des trois types |
| Expérience des quiz (QJE-19) | plan, maquette à jouer et images (#750), relus | les dix réponses du chef ; aucun code avant |
| Règles d'un quiz donné à une classe | étapes 1 à 4 écrites et relues, deux tests ajoutés | envoi après #709 ; étape 5, les textes du téléphone, maintenant que #752 est fusionnée |

### Sessions des enseignants, de la sécurité et des contrôles

| Session | Fait | Reste |
|---|---|---|
| Recettes du téléphone | vacataires (#739), vœux datés (#733), confirmation des envois (#743), plan MOB-26 validé | les recettes sur appareil n'ont pas eu lieu ; une vraie génération avec un vacataire partiel |
| Absences des enseignants | règles écrites et relues ; 2 399 tests du serveur sans base, 302 avec MySQL ; plan EDT-12 accepté par le chef | envoi à l'heure du chef ; code d'EDT-12 ensuite |
| PR à terminer | #714, #727, #728 et #729 fusionnées, dont les deux correctifs des dates ; deux correctifs, partis dans #751 | #711 et #707, arrêtées par le manque de mémoire du poste |
| Correctifs à finir | six correctifs terminés, partis dans #751 ; envoi d'un énoncé écran fermé, parti dans #752 | l'essayer sur un vrai téléphone |
| Audit de sécurité | audit du 28 décembre, relecture de tous les correctifs et de la démonstration | relire les deux lots gardés en local et #579 ; plan de MOB-26 corrigé |

## 4. PR fusionnées du 27 au 30 décembre

| Sujet | PR |
|---|---|
| Téléphone, étudiant | #701, #702, #717, #718, #724, #726, #731, #732, #737, #741, #752 |
| Téléphone, enseignant | #694, #698, #712, #714, #730, #735, #738, #743, #744 |
| Devoirs et cours, serveur et site | #719, #721, #722 (0136), #723 (0135), #725, #734 (0138), #740, #746, #754 |
| Quiz | #703, #710, #736, #748 |
| Emploi du temps | #706, #733, #739 |
| Contrôle des entrées et droits | #705, #742, #751, plan #745 |
| CI, tests et documentation | #697, #708, #713, #727, #728, #729, #747, #749 |
| Publication et démonstration | #699, #700, #753 |

## 5. Problèmes rencontrés et solutions

| Problème | Solution | État |
|---|---|---|
| **Production sans sauvegarde automatique.** `cron` n'est pas installé. Le 30 décembre, le serveur n'a ni clé publique GPG ni réglage de `rclone`, alors que le suivi les disait faits. Les seules copies sont celles des mises en ligne, sur le même disque | plan #587 visé le 21 décembre, à lancer par une minuterie `systemd` au lieu de `cron` | **ouvert**, § 2, n° 1 |
| Stockage des fichiers absent en production | copies en fichier et supports laissés éteints, avec l'accord du chef | ouvert ; la mémoire de `minio-init` est à augmenter avant l'installation |
| Photo d'une copie refusée sur un vrai iPhone, alors que les tests passaient : ils simulaient la lecture du fichier | lecture directe des octets ; ne plus se fier à un module natif simulé | corrigé (#752) |
| Mémoire du poste : 0,2 à 1 Go libre | tests en parts, un seul à la fois sous un verrou, tests MySQL et parcours joués par la CI | permanent |
| Parcours de la CI en échec selon la date du jour | dates calculées à partir du jour du passage (#728, #729) | corrigé ; CI de `main` à relancer le 4 janvier pour le vérifier |
| Dossier de travail relié à ses modules par « c: » au lieu de « C: » : 28 échecs sans rapport avec le code | relier avec « C: » | corrigé |
| Emploi du temps vide dans la démonstration : les mois n'étaient pas publiés | mois publiés dans les données fictives | corrigé |
| Minuteries de la démonstration muettes au premier essai, faute de `cron` | minuteries `systemd` | corrigé, première nuit réussie |
| Une branche fusionnée avant un autre changement de la même partie : `main` rouge le 28 décembre | #735 ; relire la date des contrôles avant de fusionner | corrigé |
| Skills lancés dans 7 sessions sur 15 | règle dans `AGENTS.md` et contrôle dans la CI (#749) | corrigé |
| Le suivi de `main` datait du 14 décembre | branche de #557 réunie avec celle-ci | corrigé par cette PR |

## 6. Ce qui reste, dans l'ordre

1. **Sauvegardes** de la production (§ 2, n° 1).
2. **Fusionner** #755, #756, #757 et #758 quand elles sont vertes, puis `fix/cou-16-devoir-sans-theme`.
3. **Essai du chef** sur la démonstration, corrections, puis testeurs pendant 7 jours. Ensuite, fermeture et retrait. L'APK Android reste à construire.
4. **Fenêtre de #709** : fusion par le chef, mise en production, puis les branches qui attendent.
5. **QJE-19** : lot 1b, lot 2 étapes 2 à 4, et l'expérience après les réponses du chef.
6. **Plans validés, pas commencés** : étape 1 de QUA-21, lot 1 d'ADM-12, EDT-12, lots D2 à D4 de STA-05, MOB-26.
7. **PR anciennes du téléphone** : #579 (appel hors ligne, conflit à reprendre), #711 (séance « Reportée » partout), #707 (catalogue des jeux).
8. **Essais sur de vrais téléphones** : MOB-01, MOB-03, MOB-20 et tous les écrans des § 3, en 320 px, texte à 200 %, clair et sombre, avec un lecteur d'écran.
9. **Documents** : modèles manquants au § 4 du registre des traitements ; questions ouvertes pour la version 1.5 du cahier des charges.

Le studio de planification (EDT-09) dépend de la coordination de VS Code. Son dernier rapport date du 28 décembre : trois propositions de correction validées par le chef, aucun envoi avant l'essai local complet.
