// Rôle : projets de filière côté enseignant (MOB-23, lot 4) : liste avec « gérable », fiche avec état, référentiels du formulaire (filières qu'il gère, années, cours, groupes), création en brouillon, publication, livrables d'un jalon. Rien n'est gardé hors ligne : l'enseignant écrit en ligne (MOB-16, réponse 5).
import { planner } from '../../api/client';
import { chargerFilieres } from '../../api/donnees';
import { lireProjet, lireRattachement } from '../../projets/lire';

export const LIMITE = 20;
export const ETATS_RENDUS = ['rendu', 'en_retard', 'a_rendre', 'sans_equipe'];

const estObjet = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const identifiant = (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);
const texte = (v) => (typeof v === 'string' ? v.trim() : '');
const suiteDe = (r) => [r?.page, r?.limite, r?.total].map(Number).every(Number.isFinite) && r.page * r.limite < r.total;

const lireResume = (p) => {
  if (!estObjet(p) || !identifiant(p.id_projet) || !texte(p.titre)) return null;
  const prochain = estObjet(p.prochain_jalon) && texte(p.prochain_jalon.titre) ? { titre: texte(p.prochain_jalon.titre), date: String(p.prochain_jalon.date_jalon ?? '').slice(0, 10) } : null;
  return { id: identifiant(p.id_projet), titre: texte(p.titre), rattachement: lireRattachement(p.rattachement), gerable: p.gerable === true, prochainJalon: prochain };
};

/** Une page : `{ projets, page, suite }`. */
export const chargerProjetsEnseignant = async (page = 1) => {
  const r = await planner(`/projets-filiere?page=${page}&limite=${LIMITE}`);
  return { projets: (Array.isArray(r?.projets) ? r.projets : []).map(lireResume).filter(Boolean), page, suite: suiteDe(r) };
};

/**
 * Un livrable est-il attendu pour ce jalon ? Le serveur n'envoie `livrables` et `type_livrable` que si le projet a un mode
 * de livrable : sans eux, rien n'est demandé. `null` : réponse hors contrat, l'écran garde le bouton.
 */
const livrableDemande = (reponse, id) => {
  const type = (Array.isArray(reponse.jalons) ? reponse.jalons : []).find((j) => j?.id_jalon === id)?.type_livrable;
  if (type !== undefined) return Boolean(type);
  return estObjet(reponse.livrables) ? null : false;
};

/** La fiche, lue comme chez l'étudiant, plus l'état, le nombre de groupes que le gestionnaire voit et le livrable attendu par jalon. */
export const chargerProjetEnseignant = async (id) => {
  const r = await planner(`/projets-filiere/${encodeURIComponent(id)}`);
  const projet = lireProjet(r);
  if (!projet) return null;
  const groupes = Array.isArray(r?.gestion?.groupes) ? r.gestion.groupes : [];
  const jalons = projet.jalons.map((j) => ({ ...j, livrableDemande: livrableDemande(r, j.id) }));
  return { ...projet, jalons, etat: r.etat === 'publie' ? 'publie' : r.etat === 'brouillon' ? 'brouillon' : null, gerable: Boolean(r.gestion) || r.gerable === true, nbGroupes: groupes.length };
};

/** Filières où l'enseignant peut créer, comme le site (accesProjets.js) : responsable, ou portée de planification école ou filière. Le serveur tranche. */
export const filieresDeCreation = (utilisateur, filieres) => {
  const responsable = new Set((utilisateur?.responsabilites ?? []).map(Number));
  const portees = (utilisateur?.droits ?? []).includes('planning.ecrire') ? (utilisateur?.portees ?? []).filter((p) => p.role === 'resp_planification') : [];
  return filieres.filter((f) => responsable.has(Number(f.id)) || portees.some((p) => p.type === 'ecole' || (p.type === 'filiere' && Number(p.id_filiere) === Number(f.id))));
};

/** Les années, l'active d'abord. */
export const chargerAnnees = async () => {
  const r = await planner('/calendrier/annees');
  return (Array.isArray(r) ? r : [])
    .filter((a) => identifiant(a?.id_annee))
    .map((a) => ({ id: identifiant(a.id_annee), nom: texte(a.libelle), debut: String(a.date_debut ?? '').slice(0, 10), fin: String(a.date_fin ?? '').slice(0, 10), active: a.active === true }))
    .sort((a, b) => Number(b.active) - Number(a.active));
};

/** Référentiel du formulaire : `{ filieres, annees }`, filières limitées à celles qu'il gère. */
export const chargerReferentiel = async (utilisateur) => {
  const [filieres, annees] = await Promise.all([chargerFilieres(), chargerAnnees()]);
  return { filieres: filieresDeCreation(utilisateur, filieres), annees };
};

/** Cours de la filière et groupes de la filière pour l'année (100 au plus chacun). */
export const chargerChoix = async (idFiliere, idAnnee) => {
  const [cours, groupes] = await Promise.all([
    planner(`/cours?id_filiere=${idFiliere}&limit=100`),
    planner(`/groupes?id_filiere=${idFiliere}&id_annee=${idAnnee}&limit=100`),
  ]);
  return {
    cours: (cours?.data ?? []).filter((c) => identifiant(c?.id_cours)).map((c) => ({ id: c.id_cours, nom: texte(c.nom_cours) || texte(c.code_cours) })),
    groupes: (groupes?.data ?? []).filter((g) => identifiant(g?.id_groupe)).map((g) => ({ id: g.id_groupe, nom: texte(g.nom_groupe) })),
  };
};

/** Crée le projet en brouillon ; rend son identifiant. */
export const creerProjetFiliere = async (corps) => identifiant((await planner('/projets-filiere', { method: 'POST', body: corps }))?.id_projet);

/** Publie un brouillon qui a au moins un groupe et un jalon. */
export const publierProjet = (id) => planner(`/projets-filiere/${encodeURIComponent(id)}`, { method: 'PATCH', body: { etat: 'publie' } });

const nomDe = (p) => (estObjet(p) ? [texte(p.prenom), texte(p.nom)].filter(Boolean).join(' ') : '');

const lireRendu = (r) => (estObjet(r) && identifiant(r.id_rendu) ? {
  id: identifiant(r.id_rendu),
  etat: ETATS_RENDUS.includes(r.etat) ? r.etat : 'rendu',
  papier: r.canal === 'papier',
  retard: r.retard === true || r.etat === 'en_retard',
  equipe: identifiant(r.id_equipe),
  deposant: nomDe(r.deposant),
  lien: typeof r.lien === 'string' && r.lien.startsWith('https://') ? r.lien : null,
  fichier: estObjet(r.fichier) ? { nom: texte(r.fichier.nom), type_mime: texte(r.fichier.type_mime), taille: Number(r.fichier.taille) || null } : null,
} : null);

/**
 * Livrables d'un jalon : `{ rendus, attendus, page, suite }`. Avec `rendu` ou `en_retard`, des rendus ; avec
 * `a_rendre` ou `sans_equipe`, les étudiants ou équipes attendus (`attendus` : leurs noms).
 */
export const chargerRendus = async (idProjet, idJalon, { page = 1, etat = 'rendu' } = {}) => {
  const r = await planner(`/projets-filiere/${encodeURIComponent(idProjet)}/jalons/${encodeURIComponent(idJalon)}/rendus?page=${page}&limite=${LIMITE}&etat=${etat}`);
  const etudiants = (Array.isArray(r?.etudiants) ? r.etudiants : []).filter((e) => identifiant(e?.id_etudiant)).map((e) => ({ cle: `e${e.id_etudiant}`, nom: nomDe(e), equipe: null }));
  const equipes = (Array.isArray(r?.equipes) ? r.equipes : []).filter((e) => identifiant(e?.id_equipe)).map((e) => ({ cle: `q${e.id_equipe}`, nom: '', equipe: identifiant(e.id_equipe) }));
  return {
    rendus: (Array.isArray(r?.rendus) ? r.rendus : []).map(lireRendu).filter(Boolean),
    attendus: [...etudiants, ...equipes],
    page,
    suite: suiteDe(r),
  };
};
