# Un guide animé dans les formulaires : Visme Forms, ses alternatives et notre prototype

<!-- Rôle : étude comparative pour le chef, avant toute décision sur un guide animé (personnage qui accompagne un formulaire) dans Planner. -->

| | |
|---|---|
| Demande | Whissy (WhissyMt), 6 décembre 2026 : « la même chose que Visme Forms », avec nos avatars, et chercher des alternatives qui **ne récupèrent aucune donnée** |
| Rédigé par | Claude Code (Opus 5.5), avec Whissy, le 6 décembre 2026 |
| Pour qui | le chef, qui a tranché les questions du § 7 |
| Nature | étude, sans code de produit. Le prototype du § 4 est versé dans `docs/maquettes/guide-formulaire/` (question 8) |
| État | **tranchée** : le chef le 6 déc. vers 0 h 45 (questions 1 à 5), le coordinateur (questions 6 à 9). Réponses au § 7 |

## 0. En bref

- **Visme Forms** guide la personne qui remplit un formulaire avec un personnage 3D animé : il salue, montre la question et réagit. L'idée est bonne, mais **les réponses sont stockées chez Visme**. Ses personnages se composent à partir de ses propres éléments : nous n'avons trouvé aucune source qui permette d'importer les nôtres. C'est contraire à EP-13 (« Aucun envoi caché ») dès qu'un élève ou un parent répond.
- **Aucun autre outil de formulaire ne propose de personnage animé.** C'est ce que montre notre recherche du 6 décembre. Les moteurs libres qu'on héberge soi-même (LimeSurvey, HeyForm, OpnForm, Formbricks) gardent les données chez nous, mais n'ont pas de guide. Ils ajouteraient aussi un service de plus, alors que Planner a déjà ses sondages (EC-9).
- **Notre prototype fait la même chose que Visme**, avec les figurines Blender de VIT-26, sans aucun envoi, sans dépendance et sans abonnement.
- **Recommandation** : écarter Visme et les moteurs externes, et faire du guide animé un **composant de Planner**, ajouté aux formulaires qui existent déjà.
- **Décision** : le chef a suivi la recommandation. La fonction est inscrite sous le nom `UIX-13`, mais elle n'est pas ouverte (§ 7).

## 1. Ce que fait Visme Forms

| Point | Constat | Source |
|---|---|---|
| Le personnage | personnage 3D animé, à côté du formulaire ; on choisit ses gestes, ou on le masque (option « Interactive ») | [aide Visme : personnages](https://support.visme.co/customizing-and-animating-characters/), [FAQ Visme Forms](https://support.visme.co/visme-forms-faqs/) |
| Personnaliser | coiffure, lunettes, vêtements et chaussures, **choisis parmi les éléments de Visme**. Aucune source trouvée sur l'import de son propre personnage | [blog Visme](https://visme.co/blog/typeform-alternatives/) |
| Intégration | code d'intégration : dans une page, en fenêtre ou en barre latérale | [Maximizing Visme Forms](https://support.visme.co/maximizing-visme-forms/) |
| Effet annoncé | jusqu'à 40 % de conversion en plus. **Chiffre de l'éditeur**, tiré de ses propres essais | [blog Visme](https://visme.co/blog/google-forms-alternatives/) |
| Prix | gratuit (limité), environ 12,25 $ puis 24,75 $ par mois, offre Équipes sur devis, remise éducation. **Chiffres de comparateurs**, à revérifier | [blog Visme](https://visme.co/blog/best-online-form-builders/) |
| Résultats complets, personnage sur mesure | réservés aux offres payantes selon **un avis d'utilisateur**, non confirmé par Visme | [Product Hunt](https://www.producthunt.com/p/visme/visme-forms) |
| Données | Visme stocke les réponses, en partie chez des sous-traitants comme AWS. C'est le **créateur du formulaire** qui en répond : la personne qui répond doit s'adresser à lui pour accéder à ses réponses ou les faire effacer | [politique de confidentialité Visme](https://www.visme.co/privacy/) |

Le code est fermé : on ne peut régler que ce que l'éditeur de Visme propose.

## 2. Ce que Planner exige déjà

- **EP-13, « Aucun envoi caché »** (décision du 15 nov.). Tout envoi hors de l'installation figure dans [envois-sortants.md](../envois-sortants.md), et Planner **n'envoie rien à ses auteurs**. Un formulaire Visme rempli par un élève serait un envoi de plus, vers un tiers que l'école n'a pas choisi.
- **Données de mineurs.** Elles relèvent du chef (AGENTS.md, « sécurité et légal »).
- **EC-9 a déjà écarté ce cas de figure.** La [conception du sondage](../conception/espace-de-cours/conception-ec9-sondage.md) part du constat qu'avec un formulaire Google « des données d'étudiants partent chez un tiers ». Visme reproduirait ce problème.
- **Planner a ses propres formulaires** : sondage de classe (EC-9), sondage papier (EP-18), candidatures (INS-01). Ce qui manque n'est pas un moteur de formulaires, c'est **le guide**.

## 3. Les alternatives cherchées

### 3.1 Formulaires avec personnage animé

Nous n'avons trouvé **aucun autre outil de formulaire avec un personnage animé** : les résultats ne renvoyaient qu'à Visme lui-même (recherche du 6 déc.). Typeform et Jotform n'en ont pas, d'après les comparatifs consultés.

### 3.2 Moteurs de formulaires libres, hébergés chez nous

Ils gardent les réponses sur notre serveur, mais **aucun n'a de guide animé**.

| Outil | Licence | Télémétrie | Remarque | Source |
|---|---|---|---|---|
| LimeSurvey CE | GPL v2 (« ou ultérieure » selon le manuel) | pas d'information trouvée | très répandu dans l'enseignement ; l'hébergeur porte seul le RGPD | [conditions](https://www.limesurvey.org/terms-conditions), [CE et Cloud](https://www.limesurvey.org/manual/LimeSurvey_Cloud_vs_LimeSurvey_CE/en) |
| HeyForm | AGPL v3 | pas d'information trouvée | formulaire conversationnel façon Typeform ; Docker, Node et React | [dépôt](https://github.com/heyform/heyform), [licence](https://docs.heyform.net/open-source/license) |
| OpnForm | AGPL v3 (fonctions Entreprise sous licence à part) | **active par défaut**, coupée par `OPNFORM_TELEMETRY_DISABLED` (source non officielle) | | [licence](https://docs.opnform.com/deployment/self-hosted-license), [note de version](https://community-scripts.org/scripts/opnform) |
| Formbricks | AGPL v3, avec un dossier `ee` propriétaire | **active par défaut**, coupée par `TELEMETRY_DISABLED=1`, sauf si une licence Entreprise est active | | [variables](https://formbricks.com/docs/self-hosting/configuration/environment-variables), [dépôt](https://github.com/formbricks/formbricks) |
| Typebot | **FSL**, pas libre au sens strict ; passe en Apache 2.0 au bout de deux ans | pas d'information trouvée | conversation façon messagerie ; avatar du robot non vérifié | [hébergement](https://docs.typebot.io/self-hosting) |

Tous ajoutent **un service et une base à exploiter**, ce qui relève de la pile (décision du chef), pour un besoin que Planner couvre déjà.

### 3.3 Technologies pour animer le personnage

| Technologie | Ce qu'elle apporte | Données | Coût, licence | Source |
|---|---|---|---|---|
| **Planches d'images** (notre prototype) | rendus Blender de nos figurines, joués image par image | aucune | aucune dépendance | § 4 |
| Rive | animations à états, plus fluides | aucune à l'exécution | lecteur sous MIT ; **un export sans offre payante affiche l'écran de démarrage de Rive** | [lecteurs](https://rive.app/docs/runtimes), [prix](https://rive.app/pricing) |
| Lottie | animations vectorielles légères | aucune | licence de `lottie-web` non vérifiée dans cette étude | — |
| TalkingHead | avatar 3D qui parle, avec mouvement des lèvres | **la voix passe par Google Cloud TTS par défaut** (envoi sortant). Une voix locale existe (HeadTTS) | licence MIT d'après un miroir, **non confirmée** sur le dépôt officiel | [README](https://unpkg.com/@met4citizen/talkinghead@1.7.0/README.md) |

## 4. Le prototype

Fait le 6 décembre 2026, hors du dépôt, sur le poste de Whissy. Il comprend une page HTML sans dépendance, trois planches WebP et les deux scripts qui les produisent. Sa version planches est versée dans [`docs/maquettes/guide-formulaire/`](../maquettes/guide-formulaire/) (question 8), avec les guides nommés par leur rôle (question 5).

- **Les personnages** sont les figurines de VIT-26 (administration, enseignant, élève). Un script appelle les modules de `vitrine/outils/personnages`, sans les modifier, et rend six états avec les poses et les expressions qui existent déjà :

  | État | Pose | Expression |
  |---|---|---|
  | saluer, puis agiter la main | accueillir | grand sourire |
  | montrer le champ | montrer | sourire, sourcils levés |
  | réfléchir pendant la saisie | réfléchir | concentré |
  | « oups » | paume ouverte | sourcils levés |
  | bravo | bras levé | clin d'œil |

- **Le formulaire** pose une question par écran, avec une barre de progression. On peut tout faire au clavier (Entrée, A à D, 1 à 5). Le guide parle dans une bulle dont le texte s'écrit lettre par lettre, et un lecteur d'écran lit ce texte. Il relance la personne au bout de 12 s d'inactivité. La page s'adapte au mobile et respecte le réglage « mouvement réduit ».
- **Mesures.** 117 images rendues, à environ 1,2 s chacune avec Blender 5.3 (Cycles sur processeur, carte graphique Intel intégrée). Chaque planche pèse environ 320 Ko. Un parcours complet dans Chrome, piloté par Playwright, passe sur ordinateur et sur mobile **sans erreur dans la console**.
- **Limites.** Il n'y a que 7 images par geste : c'est moins fluide que Visme. Il n'y a ni clignement des yeux ni mouvement des lèvres. Le formulaire est un exemple fictif, sans serveur.

| Accueil et choix du guide | Erreur de saisie : « oups » | Bonne note : bravo | Mobile : relance |
|---|---|---|---|
| ![Accueil](captures-guide/accueil.webp) | ![Oups](captures-guide/oups.webp) | ![Bravo](captures-guide/bravo.webp) | ![Mobile](captures-guide/mobile-relance.webp) |

## 5. Comparaison

| Critère | Visme Forms | Moteur libre hébergé (LimeSurvey…) | Guide Planner (prototype) |
|---|---|---|---|
| Réponses hors de l'école | **oui** (Visme et ses sous-traitants) | non | non |
| Respect d'EP-13 | non, sauf déclaration et accord de l'école | oui, si la télémétrie est coupée | oui, aucun envoi |
| Guide animé | oui | **non** | oui |
| Nos personnages | non (éléments de Visme) | sans objet | oui (VIT-26) |
| Réponses dans les données de Planner | non (export à part) | non (autre base) | oui, dans les formulaires existants |
| Coût | abonnement par compte | serveur et maintenance en plus | temps de développement seulement |
| Nouvelle dépendance | service externe | service et base à exploiter | aucune |
| Fluidité | la meilleure | sans objet | correcte (7 images par geste), améliorable |

## 6. Recommandation

1. **Ne pas utiliser Visme Forms** pour un formulaire que remplissent des élèves, des parents ou des personnels. Un usage marketing sur le site vitrine, sans donnée d'élève, resterait possible, mais il faudrait le déclarer dans `envois-sortants.md`.
2. **Ne pas ajouter de moteur de formulaires externe** : Planner a déjà les siens.
3. **Faire du guide animé un composant de Planner**, sur le web puis sur mobile, branché sur les formulaires existants. Le prototype montre que nos figurines et le poste de l'équipe suffisent.

## 7. Questions et réponses

Le chef a répondu aux questions 1 à 5 le 6 décembre 2026 vers 0 h 45, et le coordinateur aux questions 6 à 9. Les réponses sont sur la PR #389 et tracées dans `docs/plan/decisions.md`, sur la branche `doc/etude-planificateurs`.

| N° | Question | Proposition | Réponse |
|---|---|---|---|
| 1 | Écarte-t-on Visme Forms pour tout formulaire rempli par des élèves, des parents ou des personnels ? | Oui (§ 2). | **Chef : oui.** |
| 2 | Écarte-t-on les moteurs de formulaires externes (LimeSurvey, HeyForm, OpnForm, Formbricks, Typebot) ? | Oui : ils n'ont pas de guide, et Planner a ses propres formulaires. | **Chef : oui.** Planner garde ses formulaires. |
| 3 | Ouvre-t-on une fonction « guide animé » ? Sous quel identifiant et dans quel chantier ? | Oui, une fonction S ou M, sans migration. Identifiant attribué par le chef ou le coordinateur. | **Chef : inscrite sous le nom `UIX-13`, mais pas ouverte maintenant**, car trois chantiers sont déjà ouverts. Aucun code de `UIX-13` avant son ouverture. |
| 4 | Sur quel formulaire commencer ? | Les candidatures (INS-01) : c'est un public extérieur, là où un guide aide le plus à aller au bout. Puis le sondage EC-9. | **Chef : selon la proposition.** |
| 5 | Les guides portent-ils un prénom ? Le prototype les appelait Sarah, Karim et Léo. | Non : on les nomme par leur rôle (« l'accueil », « un enseignant », « un élève »), comme sur la vitrine. | **Chef : selon la proposition.** Le prototype versé au dépôt est corrigé. |
| 6 | Le poids : environ 320 Ko par planche. | Ne charger que le guide affiché, viser moins de 150 Ko par planche (hauteur réduite, WebP plus compressé), et mesurer sur la page. | **Coordinateur : selon la proposition.** |
| 7 | La personne peut-elle masquer le guide ? | Oui, avec un bouton « Masquer le guide » qui garde le texte de la bulle. Le mouvement réduit est déjà respecté. | **Coordinateur : selon la proposition.** |
| 8 | Ajoute-t-on le prototype au dépôt pour l'essayer ? | Oui, dans `docs/maquettes/guide-formulaire/` (environ 1 Mo, données fictives), sur cette branche. | **Coordinateur : oui**, en données fictives, sans chemin du poste, et `verifier-neutre` doit passer. Fait sur cette branche. |
| 9 | Plus fluide (Rive) ou planches d'images ? | Les planches d'abord : aucune dépendance, aucun coût. Rive seulement si la fluidité gêne en recette, car il faut une offre payante pour retirer l'écran de démarrage. | **Coordinateur : les planches d'abord.** Rive ne reviendrait qu'en recette, sur décision du chef (dépendance, offre payante). |

## Sources

Consultées le 6 décembre 2026. Les prix et les fonctions changent vite.

- Visme : [personnages](https://support.visme.co/customizing-and-animating-characters/), [FAQ Visme Forms](https://support.visme.co/visme-forms-faqs/), [Maximizing Visme Forms](https://support.visme.co/maximizing-visme-forms/), [confidentialité](https://www.visme.co/privacy/), [blog : formulaires en ligne](https://visme.co/blog/best-online-form-builders/), [blog : alternatives à Typeform](https://visme.co/blog/typeform-alternatives/), [blog : alternatives à Google Forms](https://visme.co/blog/google-forms-alternatives/), [Product Hunt](https://www.producthunt.com/p/visme/visme-forms)
- LimeSurvey : [conditions](https://www.limesurvey.org/terms-conditions), [CE et Cloud](https://www.limesurvey.org/manual/LimeSurvey_Cloud_vs_LimeSurvey_CE/en)
- HeyForm : [dépôt](https://github.com/heyform/heyform), [licence](https://docs.heyform.net/open-source/license)
- OpnForm : [licence auto-hébergée](https://docs.opnform.com/deployment/self-hosted-license), [note de version (non officielle)](https://community-scripts.org/scripts/opnform)
- Formbricks : [variables d'environnement](https://formbricks.com/docs/self-hosting/configuration/environment-variables), [dépôt](https://github.com/formbricks/formbricks)
- Typebot : [auto-hébergement](https://docs.typebot.io/self-hosting)
- Rive : [lecteurs](https://rive.app/docs/runtimes), [prix](https://rive.app/pricing)
- TalkingHead : [README du paquet](https://unpkg.com/@met4citizen/talkinghead@1.7.0/README.md)
