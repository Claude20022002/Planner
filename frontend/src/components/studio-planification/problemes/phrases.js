/**
 * Mise en mots des problèmes du studio (EDT-09 P2), pure : titre, phrase grise, lignes du détail et compte d'une
 * section, d'après les codes rendus par le serveur. Une règle se nomme par le catalogue d'EDT-03 (`cleDuTexte` de
 * `raisons.js`) ; une entité par les libellés de la route ; une entité sans libellé par un mot neutre.
 */
import { cleDuTexte } from '../raisons.js';
import { formaterDate, nomDe } from '../formats.js';

const P = 'studioPlanification.problemes';

/** Nom d'une entité citée ; un enseignement se dit par son cours et sa nature (« Algorithmique · TD »). */
export const nomEntite = (type, id, { t, libelles }) => {
  if (type === 'enseignement') {
    const e = libelles?.enseignements?.[id];
    const cours = e && libelles?.cours?.[e.id_cours]?.nom;
    return cours ? [cours, e.type].filter(Boolean).join(' · ') : t(`${P}.inconnu.enseignement`);
  }
  return nomDe(libelles, type, id) ?? t(`${P}.inconnu.${type}`);
};

/** Libellé d'une règle (catalogue d'EDT-03, raisons du studio, sinon « motif non décrit »). */
export const regleDe = (code, { t, existe }) => t(`${cleDuTexte(code, existe)}.libelle`);
const solutionDe = (code, { t, existe }) => t(`${cleDuTexte(code, existe)}.solution`);

const jourDe = (date, langue) => formaterDate(date, langue, { weekday: 'long', day: 'numeric', month: 'long' });
const nomRessource = (p, ctx) => (p.ressource ? nomEntite(p.ressource.type, p.ressource.id, ctx) : null);
const seancesTouchees = (p) => p.seances.length + (p.hors_portee ?? 0);

/** Titre d'un problème. */
export const titreDe = (p, ctx) => {
  const { t, langue } = ctx;
  const nom = nomRessource(p, ctx);
  switch (p.section) {
    case 'seances_en_conflit': {
      const champ = { conflit_salle: 'salle', conflit_enseignant: 'enseignant' }[p.code] ?? 'groupe';
      return t(`${P}.titres.${p.code}`, { [champ]: nom, jour: p.date ? jourDe(p.date, langue) : '' });
    }
    case 'salles_trop_petites': return t(`${P}.titres.capacite`, { salle: nom });
    case 'charges_enseignants': return t(`${P}.titres.charge`, { enseignant: nom });
    case 'enseignants_indisponibles': return t(`${P}.titres.indisponible`, { enseignant: nom });
    case 'autres_regles': return t(`${P}.titres.autre`, { regle: regleDe(p.code, ctx) });
    case 'seances_sans_place':
      if (p.code === 'a_reprogrammer') {
        const enseignement = p.ressource?.type === 'enseignement' ? nom : t(`${P}.inconnu.enseignement`);
        return t(`${P}.titres.a_reprogrammer`, { enseignement, count: seancesTouchees(p) });
      }
      return t(`${P}.titres.heures_sans_place`, { enseignement: nom, heures: p.heures, prevues: p.heures_prevues });
    case 'enseignements_sans_enseignant': return t(`${P}.titres.sans_enseignant`, { enseignement: nom });
    case 'disponibilites_manquantes': return t(`${P}.titres.disponibilite_manquante`, { enseignant: nom });
    case 'demandes_report': return t(`${P}.titres.demande_report`, { enseignant: nom });
    case 'enseignements_en_retard':
      return t(`${P}.titres.en_retard`, { enseignement: nom, realisees: p.heures_realisees, attendues: p.heures_attendues });
    default: return regleDe(p.code, ctx);
  }
};

/** Phrase grise sous le titre : la solution de la règle, ou ce que dit la section ; puis les séances hors portée. */
export const phraseDe = (p, ctx) => {
  const { t } = ctx;
  let phrase;
  if (p.code === 'heures_sans_place') {
    phrase = p.creneaux
      ? t(`${P}.phrases.heures_sans_place`, { libres: p.creneaux.libres, total: p.creneaux.total })
      : t(`${P}.phrases.heures_sans_place_sans_analyse`);
  } else if (['a_reprogrammer', 'disponibilite_manquante', 'demande_report', 'en_retard'].includes(p.code)) {
    phrase = t(`${P}.phrases.${p.code}`);
  } else {
    phrase = solutionDe(p.code, ctx);
  }
  return p.hors_portee ? `${phrase} ${t(`${P}.phrases.hors_portee`, { count: p.hors_portee })}` : phrase;
};

/** Une ligne du détail par sous-groupe. */
export const lignesDetail = (p, ctx) => {
  const { t, langue } = ctx;
  return p.sous_groupes.map((sg) => {
    if (sg.cle === 'groupe' && sg.limite != null) {
      return t(`${P}.detail.effectif`, { groupe: nomEntite('groupe', sg.id, ctx), effectif: sg.effectif, limite: sg.limite });
    }
    if (sg.cle === 'groupe') return t(`${P}.detail.groupeSeances`, { groupe: nomEntite('groupe', sg.id, ctx), count: sg.seances?.length ?? 0 });
    if (sg.cle === 'date') return t(`${P}.detail.jour`, { jour: jourDe(sg.id, langue), regle: regleDe(sg.code, ctx) });
    if (sg.cle === 'cause') return t(`${P}.detail.cause`, { cause: regleDe(sg.code, ctx), count: sg.creneaux });
    if (sg.cle === 'etat') return t(`${P}.detail.etat.${sg.id}`);
    if (sg.cle === 'enseignement') return nomEntite('enseignement', sg.id, ctx);
    return '';
  }).filter(Boolean);
};

/** Les séances nommées d'un problème (« lundi 4 janvier, 09:00 – 10:45 · Algorithmique »). */
export const seancesDuDetail = (p, ctx) => {
  const { t, langue, libelles } = ctx;
  return p.seances.map((id) => libelles?.seances?.[id]).filter(Boolean).map((s) => t(`${P}.detail.seance`, {
    jour: jourDe(s.date, langue), debut: s.debut ?? '', fin: s.fin ?? '',
    cours: libelles?.cours?.[s.id_cours]?.nom ?? t(`${P}.inconnu.cours`),
  }));
};

/** Compte d'une section (« 2 problèmes · 5 séances · 12 h »). */
export const compteDe = (section, { t }) => [
  t(`${P}.compte.problemes`, { count: section.compte.problemes }),
  section.compte.seances ? t(`${P}.compte.seances`, { count: section.compte.seances }) : null,
  section.compte.heures ? t(`${P}.compte.heures`, { heures: section.compte.heures }) : null,
].filter(Boolean).join(' · ');

/** Tout le texte d'un problème, pour la recherche. */
export const texteDe = (p, ctx) => [titreDe(p, ctx), phraseDe(p, ctx), ...lignesDetail(p, ctx), ...seancesDuDetail(p, ctx)].join(' ');
