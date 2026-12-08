# VIT-02 · Formulaire de contact, lot 1 : le formulaire sans serveur — conception

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · fonction « libre », hors chantier : **accord du chef à obtenir** |
| Branche | `feat/vit-02-formulaire-contact`, depuis `feat/vit-16-contact-a-propos` (le formulaire va sur la page de VIT-16) |
| Rédigé par | Claude Code (Opus 5.5), le 3 décembre 2026, à la demande d'un membre de l'équipe |
| **Validé** | en attente du chef (données personnelles et sécurité : le coordinateur ne peut pas valider) |

## 1. Objet et critère de « terminé »

VIT-02 (fichier du module) : une page et un formulaire de contact ; un accusé de réception ; des demandes enregistrées et suivies ; une
catégorie « faille de sécurité » vue du chef seul. Le site est statique, sans serveur : **la réception des messages est mise de côté**
(demande du 3 déc.). VIT-02 se fait donc en deux lots :

- **lot 1, ce plan** : le formulaire sur `/<langue>/contact/`, en version courte, qui ne garde ni n'envoie rien lui-même ;
- **lot 2, plus tard** : la réception (enregistrement, accusé de réception, suivi, faille en privé). Plan à part, après le choix du chef
  sur l'endroit qui reçoit les messages (serveur, sécurité : décision du chef).

Le lot 1 est terminé quand :

- la page Contact montre le formulaire en français et en anglais (arabe : textes vides, repli sur le français), à 390 et 1440 px ;
- les champs requis sont contrôlés par le navigateur, avec des messages lisibles ;
- l'envoi fait **seulement** ce qui est écrit sous le bouton (question 1) : aucune promesse au-delà de ce qui existe ;
- sans JavaScript, la page reste utile : l'adresse e-mail est affichée à côté du formulaire ;
- axe-core sans violation, contraste AA (M14) ; `verifier-neutre.mjs`, build et tests verts ; poids sous 200 Ko (VIT-19).

## 2. Ce qui existe

| Élément | Où | Ce qu'on en fait |
|---|---|---|
| Page Contact, sans formulaire | VIT-16, `pages/[lang]/contact.astro` (à coder) | le formulaire s'y ajoute, après les canaux |
| Test « pas de formulaire » | VIT-16, `tests/contact-a-propos.test.js` | levé pour la seule page Contact |
| Adresse e-mail du site | `i18n/*/commun.json` → `contact.email` | reprise, jamais recopiée |
| Politique CSP | `nginx/generer-csp.py` : `form-action 'none'`, scripts `'self'` et empreintes calculées à la construction | inchangée : le formulaire n'est jamais soumis (question 1) ; le script est haché comme celui de l'en-tête |
| Confidentialité | `pages/[lang]/confidentialite.astro` (VIT-12) | lien depuis la case de consentement |
| Procédure des failles | `SECURITY.md` (QUA-08) | lien pour le motif « faille » (question 3) |

## 3. Questions et réponses

| N° | Question | Proposition | Réponse du chef | Bloque |
|---|---|---|---|---|
| 1 | Sans serveur, que fait le bouton « Envoyer » ? | **Il prépare un e-mail** : un petit script remplit l'objet (le motif) et le corps (nom, message), puis ouvre la messagerie du visiteur vers `contact.email`. Le visiteur relit et envoie lui-même. Sous le bouton : « Votre messagerie s'ouvre avec votre message ; il part quand vous l'envoyez. » Autres choix : formulaire affiché mais grisé avec « Bientôt » ; ou attendre le lot 2 | | oui |
| 2 | Champs ? | **Version courte** (choix du 3 déc.) : nom, e-mail, motif, message, consentement. Tous requis. Pas de téléphone, d'école, de ville ni d'effectif : ils reviennent au lot 2 si le chef les veut | | oui |
| 3 | Motif « Signaler une faille » : l'e-mail irait à l'adresse commune, donc pas au chef seul (critère de VIT-02) | ce motif **ne prépare pas d'e-mail** : il affiche la procédure de `SECURITY.md` (signalement privé de GitHub) jusqu'au lot 2 | | oui |
| 4 | Données personnelles : la politique de confidentialité doit-elle changer pour le lot 1 ? | **non** : le site ne garde ni ne transmet rien, l'e-mail part de la messagerie du visiteur. Une phrase sous le formulaire le dit. Le juriste relit au lot 2, qui recueille vraiment des données (loi 09-08) | | oui |
| 5 | Longueur du message ? | 2 000 caractères au plus (une adresse `mailto:` trop longue échoue dans certaines messageries) | | non |
| 6 | Motifs, dans l'ordre ? | ceux de VIT-16 : démonstration, question sur votre école, partenariat, signaler une faille, puis **« Autre »** (demande du 3 déc. : un visiteur dont la demande n'entre dans aucun sujet choisit « Autre » et écrit son message ; objet « Autre demande » / "Other request") | | non |

## 4. Solution

Un composant `contact/FormulaireContact.astro`, placé par `contact.astro` après les canaux. HTML simple : `<form>` sans `action`,
`<label>` pour chaque champ, `required`, `type="email"`, `maxlength`. Un `<script>` (environ 30 lignes) arrête la soumission, lit les
champs et ouvre `mailto:` avec l'objet et le corps encodés (`encodeURIComponent`). Le motif « faille » montre la procédure à la place.

```mermaid
sequenceDiagram
    participant V as Visiteur
    participant F as Formulaire (page statique)
    participant M as Messagerie du visiteur
    V->>F: remplit nom, e-mail, motif, message, coche le consentement
    V->>F: Envoyer
    F->>F: contrôle du navigateur (requis, e-mail, longueur)
    alt motif « Signaler une faille »
        F-->>V: procédure de SECURITY.md (signalement privé)
    else autre motif
        F->>M: ouvre mailto:contact.email?subject=…&body=…
        V->>M: relit et envoie lui-même
    end
```

## 5. Fichiers créés ou modifiés

| Fichier | Créé / modifié | Rôle | Taille visée |
|---|---|---|---|
| `vitrine/src/components/contact/FormulaireContact.astro` | créé | formulaire, script, styles | 150 lignes |
| `vitrine/src/pages/[lang]/contact.astro` | modifié | place le formulaire | +2 lignes |
| `vitrine/src/i18n/{fr,en,ar}/contact.json` | modifié (ar : vide) | libellés, aides, erreurs, motifs | +20 clés |
| `vitrine/tests/formulaire-contact.test.js` | créé | § 8 | 80 lignes |
| `vitrine/tests/contact-a-propos.test.js` | modifié | « pas de formulaire » sauf sur Contact | 2 lignes |
| `docs/plan/modules/VIT-site-vitrine.md` | modifié | ligne VIT-02 : lot 1 | 1 ligne |

## 6. Données et migration

Aucune table, aucune migration. Le site ne garde rien : ni cookie, ni stockage local, ni requête réseau.

## 7. Sécurité, isolation et exigences produit

- CSP inchangée : `form-action 'none'` reste, puisque le formulaire n'est jamais soumis ; le script est haché à la construction.
- Aucune donnée ne quitte la page sans geste du visiteur dans sa propre messagerie. EP-13 (aucun envoi caché) : tenu.
- Faille : jamais par l'adresse commune (question 3).
- EP-2, EP-11 : libellés visibles, erreurs liées aux champs (`aria-describedby`), focus visible, contraste AA.

## 7 bis. Ce que disent les études

| Ligne | Étude | Appliquée ou écartée | Comment, ou pourquoi |
|---|---|---|---|
| M14 | formulaire de vente inaccessible chez Go4School | appliquée | axe-core sans violation, contraste AA, test |
| R1 | contact complet : canaux, délai, étapes | appliquée par VIT-16 | le formulaire s'ajoute aux canaux, sans délai chiffré tant que R3 de VIT-16 n'est pas tranchée |
| Relevé OpenEduCat, § 2 | formulaire nom, e-mail, téléphone, sujet, message | appliquée en plus court | sans téléphone (choix du 3 déc.) |
| N1, EP-19 | page légère sur connexion lente | appliquée | poids mesuré, page sous 200 Ko |

Public : les établissements de tous types qui découvrent Planner ; rien n'est propre au supérieur.

## 7 ter. EP-18 : tous les contextes

| Contexte | Ce que fait la fonction | Preuve ou test |
|---|---|---|
| **A. Sans téléphone ni ordinateur** | sans objet pour un élève : le formulaire s'adresse à une école. Une école sans appareil écrit par le canal de son choix | — |
| **B. Connexion lente ou coupée** | page statique légère ; aucun envoi réseau par le site ; l'e-mail part quand la messagerie retrouve le réseau | poids mesuré dans la PR |
| **C. Ce qu'a l'école** | sans objet : page publique, lue sur un ordinateur ou un téléphone | — |

Aucun pays supposé : aucun format de téléphone (pas de champ téléphone), aucune loi nommée sur la page.

## 8. Tests

`vitrine/tests/formulaire-contact.test.js`, sur le site construit :

- la page Contact contient un seul `<form>`, sans attribut `action`, avec cinq champs requis et un `<label>` chacun ;
- aucune autre page ne contient de `<form>` ;
- l'adresse du `mailto:` vient de `commun.json` → `contact.email` ;
- la fonction qui compose l'adresse encode l'objet et le corps, et coupe le message à 2 000 caractères ;
- le motif « faille » ne compose aucun `mailto:` ;
- aucun texte à compléter (`[`…`]`) ; les clés FR et EN sont les mêmes.

Puis : build, `npm run test:unit`, `npm run test:poids`, `node scripts/verifier-neutre.mjs`, axe-core sur `/fr/contact/` et
`/en/contact/` à 390 et 1440 px.

## 9. Étapes de livraison

1. Ce plan, commité seul.
2. Le chef valide le plan et répond aux questions 1 à 4.
3. Après le code de VIT-16 : code et tests du lot 1, ligne du module, fiche de session.
4. Lot 2 (réception) : plan à part, après le choix du chef sur le serveur.

## 10. Code du 6 décembre, avant le « validé » du chef

Sur demande d'un membre de l'équipe, la page Contact (VIT-16, § 10.4 de son plan) et le formulaire sont codés **dans cette branche
locale, avant le « validé » du chef** : **rien ne se pousse sans lui**. La branche reprend le code de VIT-16, jamais commité sur
`feat/vit-16-contact-a-propos`. Les propositions du § 3 sont prises, comme dans la maquette (hors du dépôt, `atelier-contact`) :
Q1 le bouton prépare un e-mail ; Q2 cinq champs ; Q3 la faille montre le signalement privé de GitHub ; Q4 la confidentialité ne
change pas ; Q5 2 000 caractères ; Q6 les cinq sujets, « Autre » en dernier.

Écarts au plan :

- la composition du `mailto:` est dans `components/contact/courriel.js` (fonctions pures, testées seules), importée par le script ;
- le lien du signalement reste écrit une seule fois, dans `contact.astro`, et passe au composant ;
- l'encadré « faille » reprend le délai de `SECURITY.md` (« accusé de réception sous 7 jours ») ;
- le compteur de caractères n'est pas annoncé à chaque frappe (pas d'`aria-live`) : il est lié au champ par `aria-describedby` ;
- ~~le bord rouge d'un champ invalide (`#B3261E`) reste dans le composant~~ : retiré le 8 déc. (§ 10.1) ;
- `contact-a-propos.test.js` admet un `<form>` sur la seule page Contact.

### 10.1 Corrections du 8 décembre (grille RI § 9 de la PR #448)

La grille de `regles-interface.md` (§ 9), remplie pour la PR, a trouvé trois règles [B] non tenues. Corrigées, à la demande d'un
membre de l'équipe, toujours avant le « validé » du chef :

- **RI-16 (focus)** : le composant retirait le contour de la charte (`outline: none`, halo à 25 %, environ 1,4:1). Le contour de
  `base.css` s'applique de nouveau aux champs et à la case ; le bord passe en plus au bleu.
- **RI-20 et RI-15 (couleur)** : un champ faux n'était signalé que par un bord rouge hors charte. Le rouge est retiré, **sans
  nouveau jeton dans la charte** ; le champ en erreur a un bord foncé épaissi (`--encre`), toujours avec une icône et un texte dessous.
- **RI-31 (messages)** : **écart au § 1** (« contrôlés par le navigateur ») : les bulles du navigateur (une à la fois, éphémères,
  dans la langue du navigateur) sont remplacées par un message traduit sous chaque champ (`formulaire.erreurs`, six textes en FR et
  EN, clés vides en arabe), relié par `aria-describedby` et `aria-invalid`. Il apparaît à la sortie d'un champ déjà rempli ou à
  l'envoi, jamais sur un champ juste ouvert, et s'efface dès la correction (RI-30) ; à l'envoi, le focus va au premier champ en
  erreur. Le script met `noValidate` : sans script, le navigateur garde son contrôle. La règle de chaque erreur est dans
  `components/contact/verification.js` (fonctions pures).
- Tests : `tests/formulaire-erreurs.test.js` (cinq tests de régression).
