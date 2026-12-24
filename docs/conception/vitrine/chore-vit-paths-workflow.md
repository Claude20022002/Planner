# Tâche · Le job de la vitrine voit ce que ses tests lisent hors de `vitrine/` — plan court

| | |
|---|---|
| Module | [VIT](../../plan/modules/VIT-site-vitrine.md) · tâche à part, suite de [fix-vit-25-boucles-edt-11.md](fix-vit-25-boucles-edt-11.md) |
| Branche | `chore/vit-paths-workflow`, depuis `origin/main` (`f6ecfc11`) |
| Dossier | `..\travaux-planner\vit-paths-workflow` |
| Rédigé par | session Claude de Cursor (Opus 5.5), à la demande du coordinateur de Cursor, le 24 décembre 2026 |
| Taille | S, sans migration ; touche un workflow de CI, sans toucher à la publication |
| **Validé** | coordinateur de Cursor, 24 déc. 2026, 20 h (plan `65ae02c5`, option A ; pas de visa du chef, qui est informé) |

## 1. Objet et critère de « terminé »

Le 24 déc., le test `presentation-emploi` de la vitrine était rouge sur main depuis EDT-11 (#636), et personne ne l'a vu avant que #667 touche `vitrine/`. La cause est le filtre `paths` de `.github/workflows/vitrine.yml` : le job ne tourne que si `vitrine/**`, `shared/charte/**` ou quelques fichiers de déploiement changent, alors que ses tests lisent bien d'autres fichiers du dépôt (§ 2).

À la fin :

- toute PR vers `main` lance « Construire le site vitrine », quels que soient les fichiers qu'elle touche ;
- la publication sur Docker Hub ne change pas : elle ne part que d'un push sur `main` qui touche les chemins actuels ;
- la PR de cette tâche passe la CI, et une PR suivante qui ne touche que `frontend/` lance bien le job (à constater après la fusion).

## 2. Ce qui existe

**Le filtre**, `vitrine.yml` l. 5-10, identique pour `push` et `pull_request` : `vitrine/**`, `shared/charte/**`, `scripts/verifier-neutre.mjs`, le workflow lui-même, `docker-compose.yml`, `deploy/vps/docker-compose.vps.yml`, `.env.docker.example`. Les étapes de publication (l. 122, 127, 138) ne partent que de `push` sur `main`.

**Ce que le job lit hors de `vitrine/`** : relevé exact, le 24 déc., en traçant les lectures de fichiers et les imports (`fs` et chargeur ESM) pendant les étapes du job (`audit.mjs vitrine`, `test:unit`, `build`, `*.rendu.cjs`, `verifier-poids-ep19.mjs`) : 188 fichiers, dont :

| Dossier | Fichiers | Lus par |
|---|---|---|
| `backend/routes/`, `backend/services/`, `backend/controllers/`, un test d'intégration | 42 | tests des preuves du site (ce que la page affirme existe dans le code) |
| `frontend/src/` (pages, composants, `i18n/`), un parcours Playwright | 22 | mêmes tests, et l'empreinte de la démonstration Emploi du temps |
| `mobile/src/` | 5 | tests des preuves |
| `solver/src/main/` | 2 | tests des preuves |
| `shared/` (icônes, `i18n/`, jeux, quiz) | 65 | tests et construction |
| `docs/conception/vitrine/`, `docs/plan/` (dont `suivi.md` et deux fichiers de module) | 11 | textes visés, fonctions « bientôt » |
| `docs/presentation/video/` (scripts, composition, captures) | 39 | empreinte de la démonstration |
| `deploy/audit-exceptions.json`, `scripts/audit.mjs` | 2 | audit des dépendances |

Le filtre n'en couvre qu'une petite partie (`shared/charte/`). Chaque changement des autres peut rendre la vitrine rouge sans que la PR le montre.

**Coût** : le job a duré 40 s sur #669 (construction, tests, image Nginx comprises).

## 3. Questions

| N° | Question | Proposition | Réponse | Bloque |
|---|---|---|---|---|
| 1 | Comment couvrir ces lectures ? | **A** : retirer le filtre `paths` de `pull_request` seulement. Le job tourne sur toute PR (40 s), et le `push` garde son filtre, donc la publication ne change pas. **B** (écartée) : élargir le filtre aux dossiers du § 2. Il faudrait le tenir à jour à chaque test qui lit un nouveau fichier, ce qui ferait revenir le même angle mort, et chaque fusion presque republierait l'image. **C** (écartée) : retirer aussi le filtre du `push`. L'image serait alors republiée à chaque fusion | **A**, coordinateur de Cursor, 24 déc. | oui |
| 2 | Le `push` sur `main` garde-t-il son filtre actuel ? | **Oui** : avec A, chaque PR est vérifiée contre sa base. Le seul cas qui reste est une fusion de deux PR vertes chacune, mais rouges ensemble. Il est rare, et la PR suivante le montre | **Oui**, coordinateur de Cursor, 24 déc. | non |
| 3 | Faut-il que le chef vise ce changement de CI ? | Non, à mon sens : la publication et les secrets ne changent pas, et seul le déclenchement d'un job de test s'élargit. Le coordinateur en décide | **Non**, coordinateur de Cursor, 24 déc. : secrets, permissions et publication inchangés, retour arrière d’une ligne ; le chef est informé | non |

## 4. Solution

Dans `.github/workflows/vitrine.yml`, sous `pull_request`, retirer la ligne `paths:` ; garder `branches: [main]`. Le commentaire de tête ne change pas. À la place, un commentaire d'une ligne, juste au-dessus de `pull_request:`, comme le coordinateur l'a demandé au visa :

```yaml
  # Sans paths : les tests lisent aussi frontend, backend, mobile, shared et docs (188 fichiers, relevé du 24 déc.).
```

**Contrôles** :

- le YAML se lit (`node -e` avec le paquet `yaml` du dépôt, ou `actionlint` s'il est sur le poste) ;
- la CI de la PR de cette tâche est verte (elle touche le workflow, donc le job tourne) ;
- après la fusion, la première PR qui ne touche pas `vitrine/` montre « Construire le site vitrine » dans ses contrôles, ce que le coordinateur relève.

**Retour arrière** : un commit inverse.

## 5. Fichiers créés ou modifiés

| Fichier | Rôle |
|---|---|
| `docs/conception/vitrine/chore-vit-paths-workflow.md` | ce plan |
| `.github/workflows/vitrine.yml` | le filtre de `pull_request` retiré, et un commentaire d'une ligne au-dessus de `pull_request:` |
| `docs/sessions/2026-12-24-chore-vit-paths-workflow.md` | la fiche |

`docs/plan/suivi.md` n'est pas modifié.

## 6. Données et migration

Aucune.

## 7. Sécurité

Aucun changement des droits (`permissions`), des secrets ni des conditions de publication. Le job tourne déjà sur les PR ; il tournera plus souvent. Les PR venues de forks sont traitées comme aujourd'hui (`pull_request`, sans secrets).

## 8. Tests

Pas de test unitaire pour un déclencheur de CI. La preuve est la PR suivante (§ 4).

## 9. Hors périmètre

- Les autres workflows et leurs filtres (backend, mobile, frontend) : un relevé du même genre pourrait montrer d'autres angles morts. À proposer à part si le coordinateur le veut.
- Rendre les tests de la vitrine moins dépendants du reste du dépôt.
