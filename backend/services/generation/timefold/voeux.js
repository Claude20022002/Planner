/**
 * Vœux et indisponibilités d'un enseignant dans la semaine type (étude des vœux, lot V1). La semaine
 * type se répète sur toute la période : un vœu daté n'y compte que s'il en couvre au moins la moitié
 * (réponse du chef, 28 déc.). Fonctions pures : aucune lecture de la base.
 */

const JOUR_MS = 86_400_000;
const numero = (iso) => Date.parse(`${String(iso).slice(0, 10)}T00:00:00Z`) / JOUR_MS;

/** Jours de la période couverts par des déclarations ; deux qui se chevauchent ne comptent un jour qu'une fois. */
export const joursCouverts = (declarations, periode) => {
    const [debut, fin] = [numero(periode.date_debut), numero(periode.date_fin)];
    let total = 0;
    let dernier = debut - 1;
    const bornes = declarations.map((d) => [Math.max(numero(d.date_debut), debut), Math.min(numero(d.date_fin), fin)]).sort((a, b) => a[0] - b[0]);
    for (const [de, a] of bornes) {
        if (a <= dernier) continue;
        total += a - Math.max(de, dernier + 1) + 1;
        dernier = a;
    }
    return total;
};

/**
 * Le vœu d'un créneau, d'après ses seules déclarations « disponible ». Les deux vœux couvrent la moitié :
 * « à éviter » l'emporte, il pèse déjà plus dans le calcul. `court` : un vœu existe, aucun ne couvre assez.
 * @returns {{ type: "EVITER" | "PREFERE" | null, court: boolean }}
 */
export const voeuDuCreneau = (declarations, periode) => {
    const moitie = joursCouverts([periode], periode) / 2;
    const de = (preference) => declarations.filter((d) => d.preference === preference);
    const compte = (preference) => de(preference).length > 0 && joursCouverts(de(preference), periode) >= moitie;
    const type = compte("eviter") ? "EVITER" : compte("prefere") ? "PREFERE" : null;
    return { type, court: !type && (de("eviter").length > 0 || de("prefere").length > 0) };
};

/**
 * Vacataires en opt-in, indisponibilités couvrant toute la période, vœux.
 * @returns {{ voeux: { enseignantId, creneauId, type }[], voeuxCourts: number }}
 */
export const voeuxDeLaSemaineType = ({ enseignants, declarations, creneaux, periode }) => {
    const voeux = [];
    let voeuxCourts = 0;
    for (const e of enseignants) {
        const parCreneau = new Map();
        for (const d of declarations) {
            if (d.id_user_enseignant !== e.id_user) continue;
            if (!parCreneau.has(d.id_creneau)) parCreneau.set(d.id_creneau, []);
            parCreneau.get(d.id_creneau).push(d);
        }
        for (const c of creneaux) {
            const siennes = parCreneau.get(c.id) ?? [];
            const disponibles = siennes.filter((d) => d.disponible);
            // Une indisponibilité ponctuelle ne bloque pas la semaine type : le déploiement saute la date
            const bloquante = siennes.some((d) => !d.disponible && d.date_debut <= periode.date_debut && d.date_fin >= periode.date_fin);
            if (bloquante || (e.statut === "vacataire" && !disponibles.length)) {
                voeux.push({ enseignantId: e.id_user, creneauId: c.id, type: "INDISPONIBLE" });
                continue;
            }
            const { type, court } = voeuDuCreneau(disponibles, periode);
            if (type) voeux.push({ enseignantId: e.id_user, creneauId: c.id, type });
            if (court) voeuxCourts += 1;
        }
    }
    return { voeux, voeuxCourts };
};
