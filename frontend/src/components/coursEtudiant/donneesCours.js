/**
 * Données pures du cours de l'étudiant sur le site (COU-16, lot 3) : une ligne par cours, ordre par prochaine
 * séance, devoirs allégés, projets du cours, fiche du prof. L'état d'un devoir, l'ordre des publications et des
 * thèmes, « À faire » et la couleur d'un cours viennent de shared/cours/flux.js, commun avec le téléphone.
 */
import { estNouveau, etatDevoir, trierDevoirs } from '../../../../shared/cours/flux.js';

const parId = (listes) => [...new Map(listes.flat().filter((e) => e?.id_user != null).map((e) => [e.id_user, e])).values()];
const quand = (s) => `${s.date} ${s.heure_debut}`;
const plusProche = (a, b) => (!a || !b ? a ?? b ?? null : quand(a) <= quand(b) ? a : b);

/** Les lignes de GET /etudiant/cours (une par cours et groupe) réunies en une par cours, par ordre alphabétique. */
export const regrouperParCours = (classes) => {
  const parCours = new Map();
  for (const c of classes ?? []) {
    const cours = parCours.get(c.id_cours) ?? { id_cours: c.id_cours, code_cours: c.code_cours, nom_cours: c.nom_cours, classes: [], enseignants: [], prochaine_seance: null };
    if (!cours.classes.some((k) => k.id_groupe === c.id_groupe)) cours.classes.push({ id_groupe: c.id_groupe, nom_groupe: c.nom_groupe, ...(c.mes_classes && { mes_classes: c.mes_classes }), questions_actives: c.questions_actives === true });
    cours.enseignants = parId([cours.enseignants, c.enseignants ?? []]);
    cours.prochaine_seance = plusProche(cours.prochaine_seance, c.prochaine_seance);
    parCours.set(c.id_cours, cours);
  }
  return [...parCours.values()].sort((a, b) => String(a.nom_cours).localeCompare(String(b.nom_cours)));
};

/** La prochaine séance du cours, ou null si sa date est passée. `jour` : aujourd'hui à l'école, AAAA-MM-JJ. */
export const seanceAVenir = (cours, jour) => (cours?.prochaine_seance?.date >= jour ? cours.prochaine_seance : null);

/** `{ avec, sans }` : les cours qui ont une séance à venir, la plus proche en tête, puis les autres. */
export const classerParSeance = (cours, jour) => ({
  avec: (cours ?? []).filter((c) => seanceAVenir(c, jour)).sort((a, b) => quand(a.prochaine_seance).localeCompare(quand(b.prochaine_seance))),
  sans: (cours ?? []).filter((c) => !seanceAVenir(c, jour)),
});

/** L'adresse d'un cours : elle porte l'une de ses classes, comme les notifications déjà envoyées. */
export const adresseCours = (cours) => `/mes-cours/${cours.id_cours}/${cours.classes[0].id_groupe}`;

/**
 * Le cours d'une adresse, avec toutes mes classes de ce cours. Un lien de notification vers une classe absente de
 * la liste ouvre au moins cette classe : le serveur dit si elle est à moi. Adresse illisible : null.
 */
export const coursDeLAdresse = (cours, idCours, idGroupe) => {
  const [id, groupe] = [Number(idCours), Number(idGroupe)];
  if (!Number.isInteger(id) || !Number.isInteger(groupe) || id < 1 || groupe < 1) return null;
  return (cours ?? []).find((c) => c.id_cours === id)
    ?? { id_cours: id, code_cours: null, nom_cours: '', classes: [{ id_groupe: groupe, nom_groupe: '', questions_actives: false }], enseignants: [], prochaine_seance: null };
};

/** Un devoir de GET /devoirs/fichiers, avec le cours à plat, comme l'attendent la pastille et les filtres. */
export const lireDevoir = (d) => ({
  ...d,
  id_cours: d.module?.id_cours ?? d.id_cours ?? null,
  code_cours: d.module?.code ?? null,
  nom_cours: d.module?.nom ?? '',
});

/** La fiche du devoir, seul lieu de dépôt. */
export const adresseDevoir = (d) => `/jeux/devoirs-fichier/${d.id}`;

export const devoirsDuCours = (devoirs, idCours) => (devoirs ?? []).filter((d) => d.id_cours === idCours);

/** La prochaine date limite du cours, ou null ; une date passée ne compte pas. */
export const prochaineEcheance = (devoirs, idCours, maintenant = new Date()) =>
  trierDevoirs(devoirsDuCours(devoirs, idCours), maintenant).find((d) => etatDevoir(d, maintenant) === 'aRendre')?.date_limite ?? null;

/** Combien de supports sont arrivés dans ces espaces depuis ma dernière visite. */
export const compterNouveaux = (espaces, vuLe) =>
  (espaces ?? []).flatMap((e) => e.sections.flatMap((s) => s.supports)).filter((s) => estNouveau(s.createdAt, vuLe)).length;

export const projetsDuCours = (projets, idCours) => (projets ?? []).filter((p) => p.rattachement?.id_cours === idCours);

/** Prénom et nom, précédés du titre si le prof en a choisi un : le titre ne se devine pas. */
export const nomDe = (personne) => [personne?.titre, personne?.prenom, personne?.nom].filter(Boolean).join(' ');

export const initialesDe = (personne) => [personne?.prenom, personne?.nom].map((mot) => mot?.trim()[0] ?? '').join('').toLocaleUpperCase();

const IMAGE = /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i;
/** La photo que le prof montre à ses étudiants, ou null. */
export const photoDe = (personne) => (typeof personne?.avatar_url === 'string' && IMAGE.test(personne.avatar_url) ? personne.avatar_url : null);

/** Une adresse web saisie par le prof ne devient un lien qu'en https. */
export const lienHttps = (valeur) => (typeof valeur === 'string' && /^https:\/\/[^/\\]/i.test(valeur) ? valeur : null);

// Aucun signe qui ajouterait un destinataire ou un champ au message
const COURRIEL = /^[^\s@?&#%,;<>"'\\/]+@[^\s@?&#%,;<>"'\\/]+\.[^\s@?&#%,;<>"'\\/]{2,}$/;
export const lienCourriel = (valeur) => {
  const adresse = typeof valeur === 'string' ? valeur.trim() : '';
  return adresse.length <= 254 && COURRIEL.test(adresse) ? `mailto:${adresse}` : null;
};

const CHAMPS_FICHE = ['email_contact', 'lien_linkedin', 'lien_site', 'presentation', 'bureau', 'horaires_reception'];
/** Sa fiche dit-elle plus que son nom ? Sinon elle s'ouvre quand même, et le dit. */
export const aUneFiche = (prof) => prof?.cv === true || CHAMPS_FICHE.some((champ) => Boolean(prof?.[champ]));
