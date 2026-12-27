// Rôle : projets de filière (lot 13m) : liste et fiche lues et nettoyées d'après docs/api/projets-filiere.md ; jalons triés par date, pièces filtrées, rattachement au cours ou au projet annuel.

const RANG_PIECE_MAX = 5;
const DATE_CIVILE = /^\d{4}-\d{2}-\d{2}$/;

const estObjet = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const texte = (v) => (typeof v === 'string' ? v.trim() : '');
const identifiant = (v) => (Number.isInteger(v) && v > 0 ? v : null);
const dateCivile = (v) => (typeof v === 'string' && DATE_CIVILE.test(v.slice(0, 10)) ? v.slice(0, 10) : null);

/** `{ type: 'cours', nom, idCours }` ou `{ type: 'annuel', nom }`, ou null : les deux formes s'excluent, le projet annuel l'emporte s'il est nommé. */
export const lireRattachement = (r) => {
  if (!estObjet(r)) return null;
  if (texte(r.nom_projet_annuel)) return { type: 'annuel', nom: texte(r.nom_projet_annuel) };
  if (identifiant(r.id_cours)) return { type: 'cours', nom: texte(r.nom_cours), idCours: r.id_cours };
  return null;
};

/** « Nom du cours », ou « Projet annuel · Nom » ; '' sans rattachement lisible. `t` traduit `app.projets.annuel`. */
export const libelleRattachement = (rattachement, t) => {
  if (!rattachement) return '';
  if (rattachement.type === 'annuel') return t('app.projets.annuel', { nom: rattachement.nom });
  return rattachement.nom;
};

/** Les projets rattachés à ce cours, dans l'ordre de la liste */
export const projetsDuCours = (projets, idCours) => (projets ?? []).filter((p) => p.rattachement?.type === 'cours' && p.rattachement.idCours === idCours);

/** Les groupes de « Mes projets » : ceux des cours, ceux de l'année, puis sans titre ceux dont le rattachement est illisible. Un groupe vide ne paraît pas. */
export const grouperProjets = (projets) => ['cours', 'annuel', 'autres']
  .map((cle) => ({ cle, projets: projets.filter((p) => (p.rattachement?.type ?? 'autres') === cle) }))
  .filter((g) => g.projets.length);

const lireJalon = (j) => {
  if (!estObjet(j)) return null;
  const id = identifiant(j.id_jalon);
  const date = dateCivile(j.date_jalon);
  const titre = texte(j.titre);
  if (!id || !date || !titre) return null;
  return { id, titre, date, consigne: texte(j.description) };
};

/** Par date, puis par identifiant, comme le serveur : défense si l'ordre reçu change. */
export const trierJalons = (jalons) => [...jalons].sort((a, b) => (a.date === b.date ? a.id - b.id : a.date < b.date ? -1 : 1));

const lirePiece = (p) => {
  if (!estObjet(p)) return null;
  const valide = Number.isInteger(p.rang) && p.rang >= 1 && p.rang <= RANG_PIECE_MAX && texte(p.nom) !== '' && Number(p.taille) > 0;
  return valide ? { rang: p.rang, nom: p.nom, type: typeof p.type === 'string' ? p.type : '', taille: Number(p.taille) } : null;
};

const lireResume = (p) => {
  if (!estObjet(p)) return null;
  const id = identifiant(p.id_projet);
  const titre = texte(p.titre);
  if (!id || !titre) return null;
  const prochain = estObjet(p.prochain_jalon) ? lireJalon({ description: '', ...p.prochain_jalon }) : null;
  return { id, titre, rattachement: lireRattachement(p.rattachement), prochainJalon: prochain && { titre: prochain.titre, date: prochain.date } };
};

/** Réponse `{ page, limite, total, projets }` → `{ projets, page, suite }` ; toute forme inattendue donne la liste vide. */
export const lireListe = (reponse, page = 1) => {
  if (!estObjet(reponse) || !Array.isArray(reponse.projets)) return { projets: [], page, suite: false };
  const projets = reponse.projets.map(lireResume).filter(Boolean);
  const [p, limite, total] = [reponse.page, reponse.limite, reponse.total].map(Number);
  const suite = [p, limite, total].every(Number.isFinite) && p * limite < total;
  return { projets, page: Number.isFinite(p) && p > 0 ? p : page, suite };
};

/** La fiche d'un projet, ou null si elle est illisible. */
export const lireProjet = (reponse) => {
  const resume = lireResume(reponse);
  if (!resume) return null;
  const e = reponse.encadrant_principal;
  const encadrant = estObjet(e) && (texte(e.nom) || texte(e.prenom)) ? { nom: texte(e.nom), prenom: texte(e.prenom) } : null;
  const jalons = Array.isArray(reponse.jalons) ? trierJalons(reponse.jalons.map(lireJalon).filter(Boolean)) : [];
  const pieces = Array.isArray(reponse.pieces_jointes)
    ? reponse.pieces_jointes.map(lirePiece).filter(Boolean).sort((a, b) => a.rang - b.rang)
    : [];
  return {
    id: resume.id,
    titre: resume.titre,
    rattachement: resume.rattachement,
    description: typeof reponse.description === 'string' ? reponse.description.trim() : '',
    encadrant,
    jalons,
    pieces,
  };
};
