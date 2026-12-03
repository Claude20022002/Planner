/**
 * La phrase d'une contrainte déclarée, composée par le site dans la langue de la personne (ADM-02,
 * réponse 6). Le français reproduit mot pour mot celui du serveur (backend/services/moteur/contraintes/
 * phrases.js), un test le vérifie ; seule différence voulue : un rythme est nommé par son libellé.
 * Les noms des cibles viennent des listes du référentiel. Fonctions pures.
 */
import { localeEcran } from '../../utils/dates.js';

const P = 'configuration.regles.phrase';
const R = 'configuration.regles';

/** Clé d'une cible dans la table des noms : « groupe:12 », « rythme:initiale » (comme le serveur). */
export const cleDeNom = (type, id) => (id === undefined || id === null ? type : `${type}:${id}`);

/** « a, b et c » / « a, b and c », dans la langue de la personne. */
export const liste = (mots, langue) => new Intl.ListFormat(localeEcran(langue), { type: 'conjunction' }).format(mots);

const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** La table des noms, tirée des listes du référentiel (useCibles). */
export const nomsDesCibles = ({ filieres = [], groupes = [], matieres = [], salles = [], enseignants = [], rythmes = [] }, t) =>
    new Map([
        ...filieres.map((f) => [cleDeNom('filiere', f.id_filiere), f.nom_filiere]),
        ...groupes.map((g) => [cleDeNom('groupe', g.id_groupe), g.nom_groupe]),
        ...matieres.map((c) => [cleDeNom('matiere', c.id_cours), c.nom_cours]),
        ...salles.map((s) => [cleDeNom('salle', s.id_salle), s.nom_salle]),
        ...enseignants.map((e) => [cleDeNom('enseignant', e.id_user), `${e.user?.prenom ?? e.prenom ?? ''} ${e.user?.nom ?? e.nom ?? ''}`.trim()]),
        ...rythmes.map((r) => [cleDeNom('rythme', r), t(`ref.regimes.${r}`, { defaultValue: r })]),
    ]);

// Ces cibles ont déjà leur mot dans la phrase (« le groupe … ») : une cible inconnue n'y ajoute que son numéro
const AVEC_SON_MOT = new Set(['groupe', 'filiere', 'salle', 'rythme']);

/** Nom d'une cible ; une cible inconnue (supprimée depuis) : « le groupe n° 12 », « matière n° 5 ». */
export const nomDe = (noms, type, id, t) =>
    noms.get(cleDeNom(type, id)) ?? (AVEC_SON_MOT.has(type) ? t(`${P}.qui.numero`, { id }) : t(`${P}.qui.inconnu`, { type: t(`${P}.qui.type.${type}`), id }));

const estEcole = (cibles) => !cibles.length || cibles.some((c) => c.type === 'ecole');

/** « les cours de Mathématiques pour le groupe 6e A », « toute l'école »… Les matières passent en tête. */
export const qui = (cibles = [], { noms, t, langue }) => {
    if (estEcole(cibles)) return t(`${P}.qui.ecole`);
    const parType = new Map();
    for (const c of cibles) parType.set(c.type, [...(parType.get(c.type) ?? []), nomDe(noms, c.type, c.id, t)]);
    const reste = [...parType]
        .filter(([type]) => type !== 'matiere')
        .map(([type, n]) => {
            if (type === 'enseignant') return liste(n, langue);
            const mots = type === 'rythme' ? n.map((nom) => t(`${P}.qui.guillemets`, { nom })) : n;
            return t(`${P}.qui.${type}`, { count: n.length, noms: liste(mots, langue) });
        });
    const matieres = parType.get('matiere');
    if (!matieres) return liste(reste, langue);
    const cours = t(`${P}.qui.cours`, { matieres: liste(matieres, langue) });
    return reste.length ? t(`${P}.qui.coursPour`, { cours, reste: liste(reste, langue) }) : cours;
};

/** « 8 h », « 12 h 30 » ; « 8:00 », « 12:30 ». */
export const heure = (h, t) => {
    const [heures, minutes] = String(h).split(':');
    return Number(minutes) ? t(`${P}.heureMinutes`, { h: Number(heures), mm: minutes.padStart(2, '0') }) : t(`${P}.heure`, { h: Number(heures) });
};

const plage = (p, t, langue) => {
    const jours = t(`${P}.jours`, { liste: liste(p.jours.map((j) => t(`${P}.jour`, { jour: t(`${R}.jours.${j}`) })), langue) });
    return t(`${P}.plage`, { jours, debut: heure(p.debut, t), fin: heure(p.fin, t) });
};

const matieresDe = (ids, noms, t, langue) => liste((ids ?? []).map((id) => nomDe(noms, 'matiere', id, t)), langue);

const PHRASES = {
    plage_interdite: (c, q, o) => o.t(`${P}.plage_interdite`, { qui: q, plage: plage(c.parametres, o.t, o.langue) }),
    plage_a_eviter: (c, q, o) => o.t(`${P}.plage_a_eviter`, { qui: q, plage: plage(c.parametres, o.t, o.langue) }),
    moment_de_la_journee: (c, q, o) => o.t(`${P}.moment.${c.parametres.moment}`, { Qui: majuscule(q) }),
    plafond_par_jour: (c, q, o) => o.t(`${P}.plafond`, { quoi: o.t(`${P}.quoi.${c.parametres.quoi}`, { count: c.parametres.seuil }), qui: q }),
    repartition: (c, q, o) => {
        const n = c.parametres.ecart_jours;
        return n > 1 ? o.t(`${P}.repartition.ecart`, { Qui: majuscule(q), count: n }) : o.t(`${P}.repartition.memeJour`, { Qui: majuscule(q) });
    },
    ensemble_ou_separe: (c, q, o) => {
        const a = matieresDe(c.parametres.matieres_a, o.noms, o.t, o.langue);
        const b = matieresDe(c.parametres.matieres_b, o.noms, o.t, o.langue);
        const pour = estEcole(c.cibles ?? []) ? '' : o.t(`${P}.ensemble.pour`, { qui: q });
        return o.t(`${P}.ensemble.${c.parametres.relation}`, { a, b, pour });
    },
};

/**
 * @param {object} contrainte { gabarit, cibles, parametres }
 * @param {object} o noms (Map, par cleDeNom), t (traduction), langue
 * @returns {string} la phrase, ou une phrase générique pour un modèle inconnu
 */
export const composerPhrase = (contrainte, { noms = new Map(), t, langue }) => {
    const faire = PHRASES[contrainte?.gabarit];
    if (!faire) return t(`${P}.inconnu`);
    const o = { noms, t, langue };
    return faire(contrainte, qui(contrainte.cibles ?? [], o), o);
};
