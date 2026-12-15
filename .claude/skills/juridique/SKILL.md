---
name: juridique
description: Relire ou concevoir, sur Planner, tout plan ou toute PR qui touche une page légale (mentions légales, confidentialité, sécurité, information des personnes), des CGU ou des CGV, un contrat de sous-traitance, une dépendance nouvelle et sa licence, un média (voix, musique, image, illustration, police, vidéo), un message de prospection ou une enquête, ou la propriété intellectuelle (licence du dépôt, code ou écran repris d'un autre, marque, comparaison avec un concurrent). À utiliser aussi pour le marketing et le site vitrine. Dit ce qui est décidé, ce qu'un agent peut faire seul et ce qui remonte au chef ou au juriste. Complète protection-donnees. Ce n'est pas un avis juridique.
---

# Questions juridiques sur Planner

> **Ce skill n'est pas un avis juridique.** Il rassemble les règles que le chef a déjà fixées et dit qui décide le reste. Un agent ne tranche jamais une question de droit : il la pose au chef, qui la soumet au juriste (`docs/plan/conformite.md`, § 1 ; décision C-1 du 11 déc.).

Les données personnelles ont leur skill, `protection-donnees`. Celui-ci couvre le reste : pages légales, contrats, licences, médias, prospection, propriété intellectuelle. Le dépôt est **public** : rien de réel n'y entre (ni nom d'école cliente, ni contact, ni adresse, ni contrat signé).

## 1. Ce qui est gelé, et qui décide

- **Le juridique est gelé**, sauf la loi 09-08 et Massar (Q-19, `docs/plan/decisions.md`). Les contrats (VEN-05) sont **gelés**, en attente d'un juriste (`docs/plan/modules/VEN-vente-modules.md`) ; la vente aussi.
- **Le chef décide** de tout ce qui est légal (AGENTS.md, « Qui décide ») : un texte qui engage, une licence douteuse, un média sans licence claire, une prospection. Le coordinateur ne tranche pas ces questions.
- **Un agent n'écrit aucun texte qui engage** (CGU, CGV, contrat, clause, page légale) sans demande du chef. Sur demande, il prépare une **trame** marquée en tête « Trame à faire relire par le juriste, sans valeur en l'état » (décision du chef du 11 déc., plan de QUA-17d, question 6).
- Une règle de ce skill qui manque ou qui gêne devient une **question numérotée, avec sa proposition**, dans le plan de la fonction.

## 2. Pages légales et information des personnes

| Page | Ce qui est décidé | Source |
|---|---|---|
| Mentions légales et confidentialité du **site vitrine** | chaque phrase est validée par le chef ; aucun pays ni loi nommés ; aucun lien vers un autre site ; aucun champ « à compléter » en ligne (le test reste rouge sans les valeurs du chef) | `docs/conception/vitrine/vit-12-pages-legales.md` ; `vitrine/tests/pages-legales.test.js` |
| Page Sécurité du site | elle ne nomme pas la loi 09-08 tant que Q-23 (hébergement au Maroc) n'est pas tranchée | `decisions.md`, Q-23 |
| Information des personnes **dans l'application** | n'existe pas encore : une mention par rôle, en trois langues, est une fonction proposée | `conformite.md`, § 5 et § 10 |
| Signalement d'une faille | `SECURITY.md` (7 jours pour l'accusé, 90 jours au plus) | QUA-08 |
| Envois sortants | liste publique, à jour dans chaque PR qui en ajoute un | `docs/envois-sortants.md` ; EP-13 |

**Grille.**
1. Un texte légal changé ou ajouté a le visa du chef, phrase par phrase ; le plan le cite.
2. Il ne promet rien que le code ne fasse (un chiffre, une durée, « aucun cookie ») : chaque promesse renvoie à un fichier ou à un test.
3. Il est en trois langues, ou la langue manquante retombe sur le français par le socle (EP-11, EP-16).
4. Il ne nomme ni école cliente, ni personne, ni adresse réelle (`scripts/verifier-neutre.mjs`).
5. Les mentions d'un site de l'UE suivent la loi du pays : pour la France, la loi pour la confiance dans l'économie numérique (article modifié en 2024, **à vérifier** à sa source). Point pour le juriste.

## 3. CGU, CGV et contrat de sous-traitance

- **Rien n'existe**, et rien ne s'écrit sans le chef (§ 1). Le solveur vendu en API les demandera (`docs/conception/moteur-planification/mot-15-solveur-vendu.md`).
- Le **contrat de sous-traitance** est une condition avant toute donnée réelle de mineur (README du plan, fin du § 6). Ses clauses à faire écrire par le juriste sont listées dans `conformite.md` (§ 1, point 9 ; § 2) : instructions de l'école, sécurité, sous-traitants ultérieurs, fin du contrat, **24 heures** pour prévenir l'école d'une violation (§ 6). Le skill ne les recopie pas.
- Un écran qui fait **accepter** des conditions (case à cocher, bouton) est un choix de produit : plan au chef, avec le texte exact et sa version, et la trace de l'acceptation (qui, quand, quelle version).

## 4. Licences des dépendances

Le dépôt est **« tous droits réservés »** (`LICENSE`) ; Planner est hébergé pour d'autres. Une licence qui impose de publier le code de Planner ou interdit l'usage commercial est donc un vrai risque.

| Licence | Qui décide |
|---|---|
| MIT, BSD, ISC, Apache 2.0, CC0, 0BSD, Unlicense | l'agent, licence notée dans la PR |
| MPL 2.0 ; OFL (polices) | l'agent, **si le fichier n'est pas modifié** ; sinon le chef |
| GPL, LGPL, AGPL, SSPL, BUSL, « Commons Clause », toute clause « non commercial », licence absente ou illisible | **le chef** |

(Décision du chef du 11 déc., plan de QUA-17d, question 7.) De plus :
- Une **dépendance majeure** remonte au chef quelle que soit sa licence (AGENTS.md).
- La licence se lit dans le paquet lui-même (`license` de son `package.json`, fichier `LICENSE`), pas seulement sur sa page d'accueil.
- Un composant de tiers copié dans le dépôt garde **son fichier de licence à côté** (exemples : `shared/icones/LICENSE-lucide`, `mobile/assets/pdfjs/LICENSE`).
- **Code copié** d'un autre dépôt, d'un forum ou d'une réponse en ligne : seulement sous une licence de la première ligne, avec l'auteur et la licence en commentaire ; sinon, on reprend l'idée et on réécrit.
- Le quiz et la bibliothèque viennent d'autres dépôts, qui ont leur propre licence : modifier leur code se décide avec le chef.
- Un contrôle automatique des licences en CI est une fonction proposée (`conformite.md`, § 10, inventaire des composants) ; il n'existe pas encore.

## 5. Licences des médias

**Grille.** Pour chaque média qui entre dans le dépôt ou part en ligne, prouvez : la source, l'auteur, la licence, la date, et qu'elle permet l'usage commercial **et** la modification.

- **Images de banque** : Unsplash, Pexels, Pixabay, domaine public, CC0 ; CC BY avec crédit. Refusées : usage éditorial seul, CC BY-NC, CC BY-ND, licence illisible. Ni personne reconnaissable, ni marque, ni logo, ni œuvre protégée visible. Un **fichier de crédits** (source, auteur, licence, date), relu à chaque PR (`decisions.md`, règles de QJE-15 et QJE-18).
- **Icons8** : suspendu ; aucun fichier d'Icons8 n'entre dans le dépôt avant leur réponse écrite (VIT-26, chef, 30 nov.).
- **Images générées** : ni personne réelle, ni marque, ni logo, ni texte dans l'image ; inscrites dans un fichier de crédits avec l'outil et la date (modèle : `shared/jeux/images/credits.md`). On reprend une idée, jamais l'écran ou le personnage d'un autre (règle du chef du 6 déc.).
- **Voix de synthèse et musique** : la licence commerciale du fournisseur est lue et notée **avant** l'usage (module MKT) ; aucune voix qui imite une personne réelle ; la licence de chaque son est notée (MKT-05).
- **Polices** : servies par l'installation, jamais par un autre domaine (`docs/envois-sortants.md`, § 2). Inter vient des paquets `@fontsource` (OFL 1.1 : `frontend/src/main.jsx`, `vitrine/src/components/socle/Gabarit.astro`).
- **Logos** : ceux de Planner et des applications viennent du chef (`shared/charte/logos-officiels/`). Le logo d'une école reste dans sa base (D-11, D-21), jamais dans le dépôt.
- **Ce que produit une IA** pour un enseignant (image, voix, texte) : les conditions du fournisseur choisi par l'exploitant s'appliquent ; savoir si elles permettent l'usage par l'école est un point pour le juriste.

Un média sans licence lisible **n'entre pas** dans le dépôt.

## 6. Prospection et enquêtes

**Règle en attendant le juriste** (chef, 11 déc., plan de QUA-17d, question 9) : la plus stricte.

- **Aucun envoi automatisé** de prospection (courriel, SMS, appel automatique, messagerie) à une **personne physique** sans son **accord préalable**. Sources : loi 09-08, art. 10 ; directive 2002/58/CE, art. 13. La loi 09-08 admet une exception pour un client qui a donné son adresse lors d'une vente ; la règle de Planner ne s'en sert pas sans l'avis du juriste.
- Chaque message dit **qui l'envoie** et donne un moyen simple et gratuit de **ne plus rien recevoir** (art. 10, derniers alinéas). L'objet du message dit ce qu'il contient.
- Le cas de l'adresse **professionnelle** d'une école (plus souple en France, code des postes et des communications électroniques, **à vérifier**) est un **point pour le juriste**.
- **Listes de contacts** : hors du dépôt, toujours ; leur source et la date de l'accord sont notées hors du dépôt.
- **Enquêtes et questionnaires** : la règle du 3 déc. (aucune adresse demandée, responsable nommé dans le script seulement, réponses gardées 12 mois, messages 30 jours, question à la CNDP avant l'envoi général) ; `conformite.md`, § 11.
- **Nom, logo ou témoignage d'une école ou d'une personne** dans une publicité, sur le site ou dans une vidéo : seulement avec son accord, que le chef confirme ; jamais dans ce dépôt, qui ne nomme aucune école cliente (décision du 7 nov.).

## 7. Propriété intellectuelle

- **Le dépôt** : `LICENSE` fait foi (lecture seule, aucune licence accordée). Changer la licence est une décision du chef.
- **Reprendre une idée, jamais un écran** : aucun écran, texte, nom, personnage ou visuel d'un autre produit repris, même renommé (règle du chef du 6 déc.).
- **Comparaison avec la concurrence** : par approche, **sans nommer de produit** ; chaque case est vérifiable et validée par le chef (page `/comparer/`, VIT-14).
- **Marque** : « Planner » dans les magasins, sauf conflit de marque (Q-18) ; une vérification de la marque, au Maroc et dans chaque pays visé, est un point pour le juriste.
- **Contributions** : du code écrit par d'autres personnes que le chef (développeurs, amis du projet) ; à qui appartiennent ses droits ? C'est un **point pour le juriste**, pas pour un agent.
- **Logiciel libre repris** (exemple : le solveur et Timefold, Apache 2.0, `decisions.md`, 5 déc.) : on garde l'avis de licence et les mentions de l'auteur dans les fichiers repris.

## 8. Ce qu'on rend

- Un **verdict** : « bloquant », « à corriger après fusion » ou « bon ».
- **Bloquant** : un texte qui engage écrit sans demande du chef ; une page légale changée sans son visa ; une dépendance sous une licence de la dernière ligne du § 4 sans son accord ; un média sans licence lisible ou sous une licence refusée ; une liste de contacts ou un accord signé dans le dépôt ; un concurrent nommé ; un écran ou un visuel repris d'un autre produit.
- Chaque défaut : `fichier:ligne`, la règle et sa source, le correctif en une ligne.
- Les **points pour le juriste**, numérotés, avec le numéro du § 1 de `conformite.md` qu'ils touchent ou « nouveau ».
- Ce qui a été vérifié et tient.
- Le dernier mot revient **au chef**.
