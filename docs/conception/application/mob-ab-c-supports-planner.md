# MOB-ab-c · Ouvrir un support de cours rangé dans la Bibliothèque de Planner : plan court

| | |
|---|---|
| Module | [BIB](../../plan/modules/BIB-bibliotheque.md) (une tranche de BIB-07), pour [MOB](../../plan/modules/MOB-application.md) : version C (MOB-12) |
| Branche | `feat/mob-ab-c` (dossier `..\travaux-planner\mob-ab-c`, partagé avec l'agent de Cursor) |
| Rédigé par | Claude (session intégratrice de C), le 2026-12-10 |
| **Validé** | par Claude20022002 le 2026-12-10 (questions 1 et 2 selon les propositions) ; amendement du § 3 (document publié pour toute l'école) validé le même jour ; règle du § 3 resserrée par décision du chef du 2026-12-12 |

## 1. Le défaut

Sur l'iPhone, avec le compte de démo, « Mes cours » montre 7 cours et leurs supports. Les liens s'ouvrent. Les documents répondent « La Bibliothèque ne répond pas ».

La cause : `ouvrirSupport` ([supports.js](../../../backend/services/cours/supports.js), l. 141) demande toujours le lien d'un document à StudyLib (`lienDocument`, [studylib.js](../../../backend/services/cours/studylib.js)). StudyLib est arrêté depuis le 22 nov. ([decisions.md](../../plan/decisions.md)). Les documents de la démo sont rangés dans la Bibliothèque de Planner (`DocumentsBibliotheque`, BIB-05 et BIB-06) : le support garde leur `uid` dans `id_document`.

C'est le cas prévu par BIB-05 (§ 3.3) : un document repris de StudyLib garde son UUID comme `uid`, pour que chaque `SupportCours.id_document` reste valable. BIB-07 doit faire résoudre ces identifiants dans Planner. Ce plan n'en fait que la **lecture**.

## 2. Ce qui change

1. **Un nouveau fichier**, `backend/services/cours/fichierSupport.js` (une trentaine de lignes), avec `lienFichierSupport(support, user)` :
   - il cherche le document par son `uid` dans la base de l'école courante (`trouverParUid`, [documents.js](../../../backend/services/bibliotheque/documents.js)) ;
   - s'il le trouve et que le document est lisible (règle au § 3), il rend le lien signé de Planner : `lienSigne(cle_fichier, { nom, type_mime })` ([stockage.js](../../../backend/services/bibliotheque/stockage.js)), valable 5 minutes, avec le poids connu de la ligne ;
   - sinon, il fait comme aujourd'hui : `lienDocument` de StudyLib.
2. **`ouvrirSupport`** appelle `lienFichierSupport` à la place de `lienDocument`. Les contrôles d'avant restent tels quels : droits sur la classe, support et section ouverts pour l'étudiant (lot EC-1).
3. **Le poids** : pour un document de Planner, la taille vient de la ligne `DocumentsBibliotheque`. Le serveur ne la mesure pas par le réseau (`mesurerPoidsSupport` reste pour StudyLib).
4. **Les ouvertures** sont notées comme avant (`enregistrerOuverture`, COU-05). Une ouverture depuis un cours ne compte pas comme un téléchargement de la Bibliothèque. Le compteur `telechargements` ne bouge pas.

Pas de migration, pas de nouvelle route, rien à changer dans l'application : elle reçoit toujours `{ url }`.

## 3. Quand un document de Planner est lisible depuis un support

Le support ne s'ouvre déjà qu'à qui a les droits sur la classe. La règle dépend ensuite de la portée du document :

- **portée « école »** (`portee` « ecole ») : il ne s'ouvre que s'il est publié (`statut` « publie »), quel que soit son cours, **même depuis son propre cours** ;
- **portée « classe »** (`portee` « classe ») : il ne s'ouvre que depuis son propre cours (le même `id_cours` que la section du support), et s'il n'est pas `refuse` par la modération.

Le premier cas est l'épinglage du lot E-9 : un enseignant épingle dans son cours un document publié de la Bibliothèque, quel que soit son cours. Ce document, tout compte de l'école le voit déjà dans la Bibliothèque. En attente de modération ou refusé, personne ne le lit par un support.

Un document qui ne remplit pas ces conditions répond « Support introuvable » (404), comme un support fermé. Il ne passe pas à StudyLib.

*Amendement du 10 déc.* : la première version demandait toujours le même cours. L'essai avec le compte de démo l'a montré trop strict : 4 supports épinglés depuis un cours voisin restaient fermés, et un épinglage E-9 repris de StudyLib l'aurait été aussi.

*Décision du chef du 12 déc.* : avant, un document de portée « école » encore en attente de modération s'ouvrait depuis son propre cours. Il attend désormais sa publication, comme dans la Bibliothèque.

Le stockage garde sa seconde barrière : `lienSigne` refuse une clé hors du préfixe de l'école courante.

## 4. Tests

Dans `backend/tests/utils/fichierSupport.test.js`, avec le faux S3 (`tests/helpers/fauxS3.js`) et StudyLib simulé :

1. Un support dont l'`id_document` est l'`uid` d'un document de Planner : le lien rendu pointe vers le stockage de Planner, sous le préfixe de l'école ; StudyLib n'est pas appelé. **Ce test échoue sans le changement**, car le code appelle StudyLib : je le montre avant de coder.
2. Un `id_document` inconnu de Planner : StudyLib est appelé, comme avant.
3. Un document de classe d'un autre cours, puis un document refusé : 404, sans appel à StudyLib.
4. La taille vide d'un support est remplie d'après la ligne du document.
5. Un document publié pour toute l'école, d'un autre cours : il s'ouvre par Planner (amendement du § 3). Un document de l'école en attente de modération, d'un autre cours : 404.
6. Un document de l'école en attente de modération, **du même cours** : 404, sans appel à StudyLib (décision du 12 déc.). Un document de classe en attente, du même cours : il s'ouvre.

Avant le commit : la suite du serveur entière, et un essai sur l'iPhone avec le compte de démo (un plan de cours en PDF s'ouvre).

## 5. Hors de ce plan

- Le dépôt d'un fichier depuis la classe, l'épinglage et la publication passent encore par StudyLib. Ils restent à BIB-07, que la session « BIB » fera.
- Le bloc « De la Bibliothèque » dans un cours et S6 (rendre `id_document` dans la vue d'un support) restent au plan [mob-ab-c-cours-et-supports.md](mob-ab-c-cours-et-supports.md).
- Le coordinateur est prévenu par la fiche de session : cette tranche de BIB-07 est faite sur `feat/mob-ab-c`.

## 6. Questions au chef

1. La règle du § 3 (même cours, pas refusé) vous va-t-elle ? Proposition : oui. **Réponse du chef : oui**, puis élargie le même jour : même cours, ou document publié pour toute l'école (**validé**).
2. Une ouverture depuis un cours ne compte pas comme téléchargement de la Bibliothèque (§ 2, point 4). Proposition : oui, l'ouverture est déjà notée par COU-05. **Réponse du chef : oui.**
