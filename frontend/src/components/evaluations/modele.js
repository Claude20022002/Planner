// Prépare les écritures de saisie et les données utilisées dans les écrans d'évaluations.
export const ETATS_NOTE = ['a_saisir', 'absent', 'note'];
export const DECISIONS = ['valide', 'non_valide', 'ajourne'];

export const nouvelleEpreuve = () => ({
  cle: crypto.randomUUID(), libelle: '', bareme: '', coefficient: '', obligatoire: true, regle_rattrapage: null,
});
export const nouveauModule = () => ({
  cle: crypto.randomUUID(), id_cours: '', coefficient: '', credits: '', epreuves: [nouvelleEpreuve()],
});

export function notePourTentative(notes, tentative) {
  const note = notes.find((ligne) => ligne.tentative === tentative);
  return {
    etat: note?.etat ?? 'a_saisir',
    valeur: note?.valeur ?? '',
    motif_absence: note?.motif_absence ?? '',
  };
}

export function corpsNote(champs, revision, tentative, bareme) {
  const { etat, valeur, motif_absence } = champs;
  if (!ETATS_NOTE.includes(etat)) return null;
  const corps = { revision, tentative, etat };
  if (etat === 'note') {
    const decimal = String(valeur).trim().replace(',', '.');
    if (!/^\d{1,8}(?:\.\d{1,6})?$/.test(decimal) || Number(decimal) > Number(bareme)) return null;
    corps.valeur = decimal;
  }
  if (etat === 'absent' && motif_absence.trim()) corps.motif_absence = motif_absence.trim();
  return corps;
}

export function decisionsCompletes(dossiers, choix) {
  if (!dossiers.length) return null;
  const decisions = dossiers.map(({ id_inscription }) => ({ id_inscription, decision: choix[id_inscription] }));
  const valides = decisions.every(({ decision }, index) =>
    DECISIONS.includes(decision) && (dossiers[index].etat !== 'incomplet' || decision === 'ajourne'));
  return valides ? decisions : null;
}

export const estInterruption = (erreur) => !erreur?.status || erreur.status >= 500 ||
  erreur.response?.data?.code === 'revision_obsolete';

export const nomPersonne = ({ prenom, nom }) => [prenom, nom].filter(Boolean).join(' ');

export const dateLocale = (valeur, langue) => new Intl.DateTimeFormat(langue, { dateStyle: 'medium' }).format(new Date(valeur));
