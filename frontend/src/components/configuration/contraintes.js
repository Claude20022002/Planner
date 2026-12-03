/**
 * Les contraintes de l'école à l'écran (ADM-02c) : la contrainte que l'assistant remplit, les natures
 * permises, les refus rangés sous leur champ, le texte d'un manque de place et d'une contradiction.
 * Les modèles viennent de GET /api/moteur/gabarits ; le serveur refait tous les contrôles. Fonctions pures.
 */
import { liste, nomDe } from './phrases.js';

const R = 'configuration.regles';

/** Contrainte vide d'un modèle : sans cible, nature par défaut (la première), insistance « normal » d'un souhait. */
export const contrainteVide = (gabarit) => {
    const nature = gabarit.natures[0];
    return { gabarit: gabarit.code, cibles: [], parametres: {}, nature, insistance: nature === 'souhait' ? 'normal' : null };
};

/**
 * Natures permises avec ces champs (question 3), comme natureAdmise du serveur (contraintes/gabarits.js) :
 * « impossible » seulement pour un plafond d'heures et pour « en même temps ».
 */
export const naturesPossibles = (gabarit, parametres = {}) =>
    gabarit.natures.filter((n) => {
        if (n !== 'impossible') return true;
        if (gabarit.code === 'plafond_par_jour') return parametres.quoi === 'heures';
        if (gabarit.code === 'ensemble_ou_separe') return parametres.relation === 'en_meme_temps';
        return true;
    });

/** Remet nature et insistance d'accord avec les champs : une nature devenue interdite repasse en souhait. */
export const ajusterNature = (c, gabarit) => {
    const permises = naturesPossibles(gabarit, c.parametres);
    const nature = permises.includes(c.nature) ? c.nature : permises[0];
    const insistance = nature === 'souhait' ? c.insistance ?? 'normal' : null;
    return { ...c, nature, insistance };
};

/** « Toute l'école » : cochée, elle remplace les autres cibles ; décochée, plus aucune cible. */
export const basculerEcole = (c, coche) => ({ ...c, cibles: coche ? [{ type: 'ecole', id: null }] : [] });

/** Les cibles d'un type remplacées par ces identifiants (« toute l'école » sort). */
export const poserCibles = (c, type, ids) => ({ ...c, cibles: [...c.cibles.filter((x) => x.type !== type && x.type !== 'ecole'), ...ids.map((id) => ({ type, id }))] });

/** Les cibles qu'un type propose, tirées des listes du référentiel (R-8) : { id, nom }, par nom. */
export const optionsDe = (type, listes, t) => {
    const l = listes ?? {};
    const parType = {
        rythme: () => (l.rythmes ?? []).map((r) => ({ id: r, nom: t(`ref.regimes.${r}`, { defaultValue: r }) })),
        filiere: () => (l.filieres ?? []).map((f) => ({ id: f.id_filiere, nom: f.nom_filiere })),
        groupe: () => (l.groupes ?? []).map((g) => ({ id: g.id_groupe, nom: g.nom_groupe })),
        matiere: () => (l.matieres ?? []).map((c) => ({ id: c.id_cours, nom: c.nom_cours })),
        enseignant: () => (l.enseignants ?? []).map((e) => ({ id: e.id_user, nom: `${e.user?.prenom ?? ''} ${e.user?.nom ?? ''}`.trim() })),
        salle: () => (l.salles ?? []).map((s) => ({ id: s.id_salle, nom: s.nom_salle })),
    };
    return (parType[type]?.() ?? []).sort((a, b) => String(a.nom).localeCompare(String(b.nom)));
};

/** Un champ permet-il au moins de composer la phrase ? */
const rempli = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '');

/** Le modèle est-il assez rempli pour sa phrase et sa vérification ? */
export const estComplete = (c, gabarit) => Boolean(gabarit) && c.cibles.length > 0 && gabarit.champs.filter((ch) => ch.obligatoire).every((ch) => rempli(c.parametres[ch.cle]));

/** Ce qui part au serveur : la contrainte sans sa clé locale. */
export const pourLeServeur = ({ gabarit, cibles, parametres, nature, insistance }) => ({ gabarit, cibles, parametres, nature, insistance });

/** Refus rangés par champ ; un refus sans champ connu va sous « general ». */
export const refusParChamp = (violations = [], champs = []) => {
    const connus = new Set(['cibles', 'nature', 'insistance', ...champs.map((c) => c.cle)]);
    const parChamp = new Map();
    for (const v of violations) {
        const cle = connus.has(v.champ) ? v.champ : 'general';
        parChamp.set(cle, [...(parChamp.get(cle) ?? []), v]);
    }
    return parChamp;
};

const citer = (phrase, t) => t(`${R}.place.citation`, { phrase: String(phrase).replace(/\.$/, '') });

/**
 * Un manque de place, dans la langue de la personne (réponse 14 ; matieres et par_disponibilites : réponse 1).
 * @param {object} m un manque de `place` ({ type, id, besoin, libres, contraintes, contraintes_en_plus, matieres, par_disponibilites })
 * @param {object} o noms (Map), phrasesParId (Map id_contrainte → phrase), phrasesEnPlus (phrases des contraintes envoyées, par index), t, langue
 */
export const texteDuManque = (m, { noms, phrasesParId = new Map(), phrasesEnPlus = [], t, langue }) => {
    let qui;
    if (m.type === 'salle') qui = t(`${R}.place.salle`, { nom: t(`ref.roomTypes.${m.id}`, { defaultValue: m.id }) });
    else if (m.matieres?.length) qui = t(`${R}.place.coursDuGroupe`, { matieres: liste(m.matieres.map((id) => nomDe(noms, 'matiere', id, t)), langue), nom: nomDe(noms, 'groupe', m.id, t) });
    else qui = t(`${R}.place.groupe`, { nom: nomDe(noms, 'groupe', m.id, t) });
    const phrases = [...(m.contraintes ?? []).map((id) => phrasesParId.get(id)), ...(m.contraintes_en_plus ?? []).map((i) => phrasesEnPlus[i])].filter(Boolean);
    const dispos = m.par_disponibilites ? t(`${R}.place.dispos`) : '';
    return t(`${R}.place.manque`, { qui, besoin: m.besoin, libres: m.libres, causes: liste(phrases.map((p) => citer(p, t)), langue), dispos });
};

/** Une contradiction : les deux phrases du site ; sinon la phrase du serveur. */
export const texteDeLaContradiction = (x, { phrasesEnPlus = [], phrasesParId = new Map(), t }) => {
    const phrases = [...(x.contraintes ?? []).map((i) => phrasesEnPlus[i]), ...(x.en_vigueur ?? []).map((id) => phrasesParId.get(id))].filter(Boolean);
    if (phrases.length < 2) return x.message;
    const [a, b] = phrases.map((p) => String(p).replace(/\.$/, ''));
    return t(`${R}.verification.contradiction`, { a, b });
};
