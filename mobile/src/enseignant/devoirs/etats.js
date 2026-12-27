// Rôle : règles des copies d'un devoir (MOB-16, lot 5b) : état d'une copie (rendu, en retard, rendu papier, non rendu), saisie de la note sur 20 (virgule ou point, deux décimales), commentaire de 2 000 caractères.

export const COMMENTAIRE_MAX = 2000;

/**
 * 'papier' : noté sans fichier ; 'retard' : fichier remis après la date limite ; 'rendu' : fichier remis ;
 * 'nonRendu' : rien. Une copie notée garde son état de remise.
 */
export const etatCopie = (copie) => {
  const rendu = copie?.rendu;
  if (rendu?.mode_rendu === 'papier') return 'papier';
  if (!copie?.fichier && !rendu) return 'nonRendu';
  if (rendu?.en_retard) return 'retard';
  return copie?.fichier ? 'rendu' : 'nonRendu';
};

/** Les copies déposées, pour savoir si le devoir en a reçu au moins une. */
export const copiesRecues = (copies) => (copies ?? []).filter((c) => etatCopie(c) !== 'nonRendu').length;

/** Combien d'étudiants ont rendu, sur combien, et combien en retard. */
export const bilanCopies = (copies) => ({
  rendus: copiesRecues(copies),
  attendus: (copies ?? []).length,
  retards: (copies ?? []).filter((c) => etatCopie(c) === 'retard').length,
});

/** « 3 copies rendues sur 22, dont 1 en retard » ; sans effectif connu, seulement les copies. */
export const direBilan = ({ rendus, attendus, retards }, t) => [
  t(attendus ? 'app.devoirsEnseignant.rendusSur' : 'app.devoirsEnseignant.rendus', { count: rendus, total: attendus }),
  retards ? t('app.devoirsEnseignant.dontRetard', { count: retards }) : null,
].filter(Boolean).join(', ');

/** Ordre de la liste : à noter d'abord (remis, pas encore noté), puis le reste, par nom. */
export const trierCopies = (copies) => [...(copies ?? [])].sort((a, b) => {
  const aNoter = (c) => (c.fichier && c.rendu?.note == null ? 0 : 1);
  return aNoter(a) - aNoter(b) || `${a.nom} ${a.prenom}`.localeCompare(`${b.nom} ${b.prenom}`, 'fr');
});

/** « 12,5 » ou « 12.5 » → `{ note: 12.5 }` ; sinon `{ erreur: 'noteBornes' }` (vide, illisible, hors de 0 à 20, plus de deux décimales). */
export const lireNote = (saisie) => {
  const propre = String(saisie ?? '').trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(propre)) return { erreur: 'noteBornes' };
  const note = Number(propre);
  return note >= 0 && note <= 20 ? { note } : { erreur: 'noteBornes' };
};

/** Note écrite à la française pour la saisie et la liste : 12,5. */
export const noteEcrite = (note, langue = 'fr') => (note == null ? '' : String(note).replace('.', String(langue).startsWith('en') ? '.' : ','));
