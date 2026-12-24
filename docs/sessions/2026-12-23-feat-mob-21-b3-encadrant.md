# Session du 2026-12-23 · MOB-21 B3 · `feat/mob-21-b3-encadrant`

| | |
|---|---|
| Fait par | Claude (Opus 5.5), session de l'agent du téléphone |
| Chantier | MOB-21, tranche B, écrans du téléphone (étape 6 du plan) |
| Dossier de travail | `..\travaux-planner\mob-21-b3` |
| Dernier commit | `27122954` (code et tests ; la fiche et le fichier du module suivent dans le commit suivant) |

## Objectif de la session

Montrer à l'étudiant, dans « Mon stage », le référent de l'école de sa convention : une ligne « Référent de l'école » avec son nom, son e-mail et un bouton « Écrire ». Rien si le serveur n'en envoie pas.

## Plan

[Conception MOB-21](../conception/application/mob-21-retours-demo-hestim.md), § 4 (B3, référent de l'école), § 5, § 7 et § 9 (étape 6). Contrat du serveur : rapport de Codex dans sa boîte aux lettres (`sortie`), repris dans la section « Fait ». Les réponses du chef du 23 déc. (outil de questions) sont dans « Questions ».

## Fait

- `27122954` : écrans du téléphone de B3.
  - `stage/convention.js` : `referentDe(convention)` lit `referent: { nom, email }` par liste blanche (nom borné à 120 signes, tout autre champ ignoré) ; `null` si le champ vaut `null`, manque (ancienne copie hors ligne) ou n'a pas de nom. L'e-mail passe un contrôle strict : sans espace ni `? & # % , ; < > " ' \ /`, 254 signes au plus ; sinon `email` vaut `null`. `adresseEcrireReferent` fabrique `mailto:<adresse>?subject=<objet encodé>`.
  - `stage/ReferentEcole.jsx` (nouveau) : carte « Référent de l'école » (titre annoncé comme titre), nom et e-mail copiables, bouton « Écrire » de 48 px de haut, nommé « Écrire à <nom> » pour les lecteurs d'écran (le nom visible fait partie du nom lu). Le bouton ouvre la messagerie avec l'objet « Stage chez <entreprise> ». Si le téléphone n'a pas de messagerie, une phrase annoncée donne l'adresse. Un référent sans adresse sûre garde son nom, sans bouton.
  - `app/stage/moi/[id].jsx` : la carte est placée sous le tuteur, avant le suivi.
  - `i18n.js` : cinq clés (`referent`, `referentEcrire`, `referentEcrireA`, `referentObjet`, `referentSansMessagerie`), en français et en anglais.
- Contrat du serveur (rapport de Codex du 22 déc., 23 h 35) : `GET /api/conventions-stage/:id` renvoie `referent: { nom, email } | null` à la racine ; l'e-mail est celui du compte de l'école, `null` si le compte est désactivé ou anonymisé. Aucune migration.

## Vérifié

- Test `__tests__/convention-referent.test.js` : 6 tests, tous nouveaux.
- **Échec avant le code** (`stage/convention.js` remis à son état d'avant) : 5 tests sur 6 échouent avec `TypeError: (0 , _convention.referentDe) is not a function` ; le sixième, qui lit la place de la carte dans `[id].jsx`, passe, puisque ce fichier était gardé. Avec le code : 6 sur 6. Un premier passage avait échoué à tort : `Linking.openURL` est déjà un mock du préréglage Jest et gardait le compte d'appels du test précédent ; corrigé par `jest.clearAllMocks()` avant chaque test.
- Ce que couvrent les tests : nom, e-mail et bouton nommé ; cible de 48 px ; message préparé avec l'objet encodé ; rien si `referent` vaut `null`, manque, est vide ou n'est pas un objet ; **huit adresses piégées** (`?bcc=`, deux destinataires, `&cc=`, espace, sans point, vide, `null`, nombre) qui laissent le nom sans bouton et n'appellent jamais `openURL` ; refus de la messagerie et phrase annoncée ; liste blanche (téléphone et identifiant de compte ignorés).
- Jest du mobile, `--ci --maxWorkers=4 --forceExit` : **159 suites, 1 235 tests, tous réussis**. Au premier passage, quatre fichiers ont dépassé leur délai de 30 s sous la charge de trois suites simultanées (`alertes-ecran`, `formulaires-erreurs`, `lecture-reessayer`, `resultats`) ; relancés seuls : 42 sur 42. Le lot ne touche aucun de ces écrans.
- `npx eslint src` : 0 erreur, 3 avertissements qui existaient déjà (`src/i18n.js`). Fichiers sous 300 lignes, commentaire de rôle en tête. Le test existant `convention.test.js` interdit les mots « lien » et « jeton » dans `[id].jsx` : la carte vit donc dans son propre composant.
- Pas vérifié : aucun essai sur un téléphone ni dans un émulateur (320 px, 200 %, ouverture réelle de la messagerie).

## Questions

| N° | Question | Réponse | État |
|---|---|---|---|
| 1 | Que montre la ligne, et que prépare le bouton ? | **Nom, e-mail, bouton Écrire avec l'objet « Stage chez <entreprise> »** (chef, 23 déc.). Le plan disait « nom, e-mail de l'école, bouton pour écrire », la mission « nom et bouton Écrire » : le chef a retenu le plan. | Fait |
| 2 | Faut-il préciser T-16 du registre des traitements (le nom et l'e-mail du compte du référent, vus par l'étudiant de la convention) ? | Question de Codex au chef, reprise ici sans réponse. Le téléphone ne montre que ce que le serveur envoie, à l'étudiant de la convention seulement. | Au chef, avant la PR |

## Grille des 14 questions

| N° | Réponse |
|---|---|
| 1 | Oui : écrire au référent, un seul bouton, au bas de sa carte. |
| 2, 4 | Le bouton se prend au toucher, a un nom (« Écrire à Sam Martin ») ; le titre est un titre ; l'adresse se lit en texte, sans la couleur. Pas de test au clavier d'un téléphone. |
| 3 | Pas de parcours axe-core sur le téléphone ; rôles et noms vérifiés dans les tests. |
| 5 | 48 × 48 px au moins (`min-h-12 min-w-12`), vérifié par le test. |
| 6 | Sans objet : aucun glisser. |
| 7 | Écrire n'est pas irréversible côté Planner : la messagerie s'ouvre, rien n'est envoyé par l'application. Aucune confirmation ajoutée. |
| 8 | Sans référent : rien. Messagerie absente : une phrase donne l'adresse. Chargement, échec et hors ligne : ceux de l'écran. |
| 9 | « Aucune messagerie ne s'ouvre. Écrivez à <adresse> depuis votre application de messagerie. » : dit quoi faire, donne l'adresse. |
| 10 | Cinq clés en français et en anglais, avec les règles d'unslop 31 (mot simple), 33 (phrases entières), 29 (voix active), 13 (aucun tiret). « Écrire » nomme le bouton, « Référent de l'école » le titre : un seul nom pour la personne. |
| 11 | Sans objet : aucune attente ; la messagerie s'ouvre hors de l'application. |
| 12 | Nom et adresse passent à la ligne, aucune largeur fixe ; non mesuré sur appareil. |
| 13 | Aucune propriété gauche ou droite ; l'arabe n'est pas encore livré. |
| 14 | Aucune mesure prise : aucune requête de plus (le référent vient avec la convention déjà chargée). |

## Sécurité du lot

- Le serveur envoie au plus nom et e-mail du compte de l'école, à l'étudiant de la convention seulement. Le téléphone ne garde rien de plus que la convention déjà lue, et rien de nouveau n'est écrit sur l'appareil.
- Liste blanche à la lecture : seuls `nom` et `email` passent, le nom est borné.
- **Injection dans le message** : une adresse qui contiendrait `?`, `&`, `#`, `%`, une virgule, un point-virgule ou un espace pourrait ajouter un destinataire (`?bcc=`) ou un champ au `mailto:`. Elle est refusée : le nom reste, sans bouton. L'objet est encodé (`encodeURIComponent`) et borné à 150 signes.
- Le message part de la messagerie du téléphone, à la demande de l'étudiant : Planner n'envoie rien (EP-13).
## État laissé

- État de la fonction, pour `suivi.md` (le coordinateur le reporte) : MOB-21 B3, référent de l'école → écrans du téléphone codés et testés, à relire ; reste l'essai du chef sur son téléphone avec les comptes fictifs de la base de démo.
- Chantier MOB-21 : voir le plan, § 9. Le lot serveur et site de B3, référent de l'école est sur la branche, dans les commits de Codex.

## Reste à faire, dans l'ordre

1. Relecture par le coordinateur (`relecture-branche`) ; question 2 au chef.
2. Le chef essaie « Mon stage » avec un référent posé sur une convention de la base de démo, puis une convention sans référent (rien ne s'affiche).
3. L'arabe viendra plus tard (décision du 22 déc.) : les cinq clés sont à traduire à ce moment.

## Commandes pour le chef de projet

```powershell
git -C "..\travaux-planner\mob-21-b3" push -u origin feat/mob-21-b3-encadrant
gh pr create --base main --head feat/mob-21-b3-encadrant --title "MOB-21 B3 : B3, référent de l'école, serveur, site et téléphone" --fill
```

## Prompt de reprise

```text
Tu reprends MOB-21 B3 (écrans du téléphone : référent de l'école) du chantier MOB, sur la branche feat/mob-21-b3-encadrant,
dans le dossier ..\travaux-planner\mob-21-b3.
Lis d'abord AGENTS.md, docs/plan/README.md, docs/plan/suivi.md,
la conception docs/conception/application/mob-21-retours-demo-hestim.md (§ 4, B3) et cette fiche (docs/sessions/2026-12-23-feat-mob-21-b3-encadrant.md).
Fait : carte « Référent de l'école » dans Mon stage, bouton Écrire, tests, fiche, fichier du module.
Reste : relecture du coordinateur ; question 2 (registre T-16) au chef ; essai du chef sur son téléphone ; traduction arabe des cinq clés plus tard.
Questions en attente : la 2.
Règles : pas de code hors du plan validé ; questions avant toute supposition ;
fiche de session à jour en fin de session, suivi.md non modifié ; jamais de git push ; pas de co-auteur dans les commits.
```
