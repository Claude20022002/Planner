/**
 * La liste « Déjà pris en compte » à l'écran (ADM-02c) : ce que l'école peut faire de chaque règle, son
 * nom et sa phrase dans la langue de la personne, la raison d'une règle sans effet. Rien n'est recopié du
 * catalogue : la sorte se lit dans GET /contraintes/profil (`verrouillee`, `modifiable`, réponse 2) et dans
 * GET /reglages (règles réglables, cinq réglages). Fonctions pures.
 */
import { cleTexte } from './reglages.js';

const R = 'configuration.regles';

/**
 * Ce que l'école peut faire d'une règle :
 * fixee (verrouillée), reglable (quatre choix), valeur (un des cinq réglages), enseignant (vœux), aucune.
 * @param {object} regle une règle de GET /contraintes/profil
 * @param {object} o idsReglables (Set des `regles` de GET /reglages), idsReglages (Set des `reglages`)
 */
export const sorteDeRegle = (regle, { idsReglables, idsReglages }) => {
    if (regle.verrouillee) return 'fixee';
    if (idsReglables.has(regle.id)) return 'reglable';
    if (idsReglages.has(regle.id)) return 'valeur';
    if (regle.modifiable === 'personne') return 'enseignant';
    return 'aucune';
};

/** Nom de la règle : texte du site, sinon celui du serveur (règle que le site ne connaît pas encore). */
export const nomDeRegle = (regle, t) => t(`${R}.regle.${cleTexte(regle.id)}.nom`, { defaultValue: regle.nom ?? regle.id });

/** Phrase de la règle, avec le même repli. */
export const phraseDeRegle = (regle, t) => t(`${R}.regle.${cleTexte(regle.id)}.phrase`, { defaultValue: regle.description ?? '' });

const valeurLisible = (v, t) => {
    if (v === null || v === undefined) return t(`${R}.raison.valeurs.rien`);
    if (typeof v === 'string') return t(`${R}.raison.valeurs.${v}`, { defaultValue: v });
    return String(v);
};

/**
 * Pourquoi une règle est sans effet, dans la langue de la personne (réponse 17) ; null si elle a un effet.
 * Repli sur la phrase française du serveur pour une raison inconnue.
 */
export const raisonDe = (regle, t) => {
    if (regle.etat !== 'sans_effet') return null;
    if (regle.raison_code === 'aucune_valeur') return t(`${R}.raison.aucune_valeur`);
    if (regle.raison_code === 'condition_non_remplie' && regle.conditions?.length) {
        return regle.conditions
            .map((c) =>
                t(`${R}.raison.condition`, {
                    op: t(`${R}.raison.op.${c.op}`, { defaultValue: c.op }),
                    attendu: valeurLisible(c.attendu, t),
                    parametre: t(`${R}.raison.parametres.${cleTexte(c.parametre)}`, { defaultValue: c.parametre }),
                    actuelle: valeurLisible(c.actuelle, t),
                })
            )
            .join(' ');
    }
    return regle.raison ?? null;
};

/** Teinte de la pastille d'état. */
export const TEINTE_ETAT = { active: 'success', coupee: 'neutral', sans_effet: 'info' };
