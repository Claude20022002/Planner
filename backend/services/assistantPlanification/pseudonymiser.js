/**
 * Pseudonymisation d'une demande avant tout envoi au fournisseur d'IA (IAG-02, étape 1, questions 3
 * et 19). Module pur : il reçoit le texte et l'annuaire de l'école, et rend le texte qui partira.
 *  - Un nom d'étudiant (prénom et nom dans les deux ordres, ou nom de famille seul écrit avec une
 *    majuscule, s'il n'est pas aussi celui d'un enseignant) **bloque** l'envoi : rien ne part. Espace et
 *    trait d'union sont un même séparateur, qui peut manquer (« YanisBelkacemi », « Dupont Martin » pour
 *    « Dupont-Martin ») ; un nom collé à des chiffres (« BELKACEMI1842 ») bloque aussi.
 *  - L'identifiant de connexion ou le numéro d'un étudiant (lus sur le serveur, jamais envoyés)
 *    **bloque** l'envoi s'il figure dans la demande, même dans un courriel.
 *  - Les noms d'enseignants (avec ou sans civilité), de groupes et de filières deviennent des
 *    repères (ENS-1, GRP-1, FIL-1). Un nom porté par plusieurs donne un seul repère, avec tous les
 *    identifiants : la résolution (étape 3) posera la question. La table repère → identifiants
 *    reste sur le serveur.
 *  - Courriels et numéros de téléphone sont retirés.
 *  - Les séances choisies dans le studio (étape 2) reçoivent un repère SEA-1, SEA-2 : il est donné
 *    par le contexte, jamais tiré du texte, et rien d'autre de la séance ne part.
 * Le prénom seul d'un étudiant ne bloque pas (trop de faux positifs) ; le reste de la phrase part
 * tel quel, ce que l'aperçu dit à la personne.
 */

export const TEXTE_MAX = 2000;
const TYPES = { ENS: "enseignant", GRP: "groupe", FIL: "filière", SEA: "séance" };
const CIVILITE = "(?:(?:m|mr|mme|mlle|monsieur|madame|pr|dr|professeur|prof)\\.?\\s+)?";
const COURRIEL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*/gu; // « yanis@localhost » aussi
const TELEPHONE = /(?:\+|00)?\d(?:[\s.-]?\d){8,}/g; // neuf chiffres ou plus : une date ISO n'en a que huit

/** Minuscules sans accents, caractère par caractère : le texte plié garde les positions du texte. */
export const plier = (texte) =>
    String(texte)
        .split("")
        .map((c) => c.normalize("NFD")[0].toLowerCase()[0])
        .join("");
const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Espace et trait d'union : un même séparateur, qui peut aussi manquer (« Dupont-Martin », « Dupont Martin », « DupontMartin »)
const SEPARATEUR = "[\\s-]*";
const motif = (s) => plier(s).trim().split(/[\s-]+/).filter(Boolean).map(echapper).join(SEPARATEUR);
const borne = (corps) => new RegExp(`(?<![\\p{L}\\p{N}])${corps}(?![\\p{L}\\p{N}])`, "gu");
// Pour un nom d'étudiant, seules les lettres bornent : un nom collé à des chiffres (« BELKACEMI1842 ») est trouvé
const borneLettres = (corps) => new RegExp(`(?<!\\p{L})${corps}(?!\\p{L})`, "gu");
const IDENTIFIANT_MIN = 4; // plus court, un identifiant ou un numéro se confondrait avec une salle ou une heure
const toutes = (regex, texte) => [...texte.matchAll(regex)].map((m) => ({ debut: m.index, fin: m.index + m[0].length }));

/** Positions d'un étudiant cité : nom complet partout ; nom seul s'il commence par une majuscule. */
const etudiantsCites = (texte, plie, etudiants, nomsEnseignants) => {
    const trouves = [];
    for (const e of etudiants) {
        if (!e.nom) continue;
        const complets = e.prenom ? [`${e.prenom} ${e.nom}`, `${e.nom} ${e.prenom}`] : [];
        for (const c of complets) trouves.push(...toutes(borneLettres(motif(c)), plie));
        if (plier(e.nom).length < 3 || nomsEnseignants.has(plier(e.nom).trim())) continue;
        const seuls = toutes(borneLettres(motif(e.nom)), plie).filter(({ debut }) => /\p{Lu}/u.test(texte[debut]));
        trouves.push(...seuls);
    }
    return trouves;
};

/** Un identifiant de connexion ou un numéro d'étudiant écrit dans la demande, sans tenir compte de la casse. */
const identifiantCite = (plie, etudiants) =>
    etudiants
        .flatMap((e) => [e.identifiant, e.numero])
        .map((v) => plier(v ?? "").trim())
        .some((v) => v.length >= IDENTIFIANT_MIN && borne(echapper(v)).test(plie));

/** Repères à poser : chaque libellé connu, puis les plus longs d'abord, sans chevauchement. */
const reperesAPoser = (plie, annuaire) => {
    const candidats = [];
    const ajouter = (prefixe, libelle, id, { avecCivilite = false, cle = null } = {}) => {
        if (!libelle || plier(libelle).trim().length < 2) return;
        const regex = borne(`${avecCivilite ? CIVILITE : ""}${motif(libelle)}`);
        for (const p of toutes(regex, plie)) candidats.push({ ...p, prefixe, cle: cle ?? `${prefixe}|${plier(libelle).trim()}`, ids: [id] });
    };
    const enseignants = annuaire.enseignants ?? [];
    const porteurs = (nom) => enseignants.filter((e) => plier(e.nom ?? "").trim() === plier(nom).trim());
    for (const e of enseignants) {
        // Un enseignant garde un seul repère, nommé en entier ou par son nom seul (s'il est le seul à le porter)
        const options = { avecCivilite: true, cle: `ENS|id|${e.id_user}` };
        ajouter("ENS", `${e.prenom ?? ""} ${e.nom ?? ""}`, e.id_user, options);
        ajouter("ENS", `${e.nom ?? ""} ${e.prenom ?? ""}`, e.id_user, options);
        if (plier(e.nom ?? "").trim().length < 3) continue;
        const unique = porteurs(e.nom).length === 1;
        ajouter("ENS", e.nom, e.id_user, { avecCivilite: true, cle: unique ? options.cle : `ENS|nom|${plier(e.nom).trim()}` });
    }
    for (const g of annuaire.groupes ?? []) ajouter("GRP", g.nom_groupe, g.id_groupe);
    for (const f of annuaire.filieres ?? []) {
        ajouter("FIL", f.code_filiere, f.id_filiere);
        ajouter("FIL", f.nom_filiere, f.id_filiere);
    }
    candidats.sort((a, b) => b.fin - b.debut - (a.fin - a.debut) || a.debut - b.debut);
    const retenus = [];
    for (const c of candidats) {
        // Le même libellé au même endroit pour plusieurs porteurs (homonymes) : un repère, tous les identifiants
        const meme = retenus.find((r) => r.debut === c.debut && r.fin === c.fin && r.cle === c.cle);
        if (meme) meme.ids.push(...c.ids.filter((id) => !meme.ids.includes(id)));
        else if (!retenus.some((r) => c.debut < r.fin && r.debut < c.fin)) retenus.push(c);
    }
    return retenus.sort((a, b) => a.debut - b.debut);
};

/**
 * @param {string} texte la demande telle que la personne l'a écrite
 * @param {{ enseignants?: object[], etudiants?: object[], groupes?: object[], filieres?: object[] }} annuaire
 * @param {{ seances?: number[] }} [contexte] identifiants des séances choisies, déjà contrôlés (portée, gardes)
 * @returns {{ bloque: boolean, raisons: string[], texte: string|null, jetons: {jeton,type}[],
 *   table: Map<string,{type:string, ids:number[]}>, retires: { courriels: number, telephones: number } }}
 */
export const pseudonymiser = (texte, annuaire = {}, { seances = [] } = {}) => {
    const brut = String(texte ?? "").trim();
    if (!brut) throw new RangeError("Demande vide");
    if (brut.length > TEXTE_MAX) {
        const [longueur, plafond] = [brut.length, TEXTE_MAX].map((n) => n.toLocaleString("fr-FR"));
        throw new RangeError(`La demande fait ${longueur} caractères : ${plafond} au plus. Raccourcissez-la.`);
    }
    const retires = { courriels: 0, telephones: 0 };
    const vide = { texte: null, jetons: [], table: new Map(), retires };
    // Avant le retrait des courriels : un identifiant qui a la forme d'une adresse bloque aussi
    if (identifiantCite(plier(brut), annuaire.etudiants ?? [])) return { bloque: true, raisons: ["identifiant_etudiant"], ...vide };
    const nettoye = brut
        .replace(COURRIEL, () => (retires.courriels++, "[courriel retiré]"))
        .replace(TELEPHONE, () => (retires.telephones++, "[téléphone retiré]"));
    const plie = plier(nettoye);

    const nomsEnseignants = new Set((annuaire.enseignants ?? []).map((e) => plier(e.nom ?? "").trim()).filter(Boolean));
    if (etudiantsCites(nettoye, plie, annuaire.etudiants ?? [], nomsEnseignants).length) {
        return { bloque: true, raisons: ["nom_etudiant"], ...vide };
    }

    const parCle = new Map(); // libellé plié → repère
    const table = new Map(); // repère → { type, ids }
    const compteurs = { ENS: 0, GRP: 0, FIL: 0 };
    let sortie = "";
    let curseur = 0;
    for (const r of reperesAPoser(plie, annuaire)) {
        if (!parCle.has(r.cle)) {
            const jeton = `${r.prefixe}-${++compteurs[r.prefixe]}`;
            parCle.set(r.cle, jeton);
            table.set(jeton, { type: TYPES[r.prefixe], ids: [] });
        }
        const jeton = parCle.get(r.cle);
        for (const id of r.ids) if (!table.get(jeton).ids.includes(id)) table.get(jeton).ids.push(id);
        sortie += nettoye.slice(curseur, r.debut) + jeton;
        curseur = r.fin;
    }
    sortie += nettoye.slice(curseur);
    seances.forEach((id, i) => table.set(`SEA-${i + 1}`, { type: TYPES.SEA, ids: [id] }));
    const jetons = [...table.entries()].map(([jeton, { type }]) => ({ jeton, type }));
    return { bloque: false, raisons: [], texte: sortie, jetons, table, retires };
};
