// Reconnaissance de Word et PowerPoint binaires par le catalogue du conteneur OLE.
const ENTETE = Buffer.from("d0cf11e0a1b11ae1", "hex");
const FIN_CHAINE = 0xfffffffe;
const SECTEUR_LIBRE = 0xffffffff;
const MAX_SECTEURS_CATALOGUE = 4096;

const catalogueOle = (octets) => {
    if (octets.length < 512 || !octets.subarray(0, 8).equals(ENTETE) || octets.readUInt16LE(28) !== 0xfffe) return null;
    const version = octets.readUInt16LE(26);
    const decalage = octets.readUInt16LE(30);
    if (!((version === 3 && decalage === 9) || (version === 4 && decalage === 12))) return null;
    const tailleSecteur = 2 ** decalage;
    const nbSecteurs = Math.floor(octets.length / tailleSecteur) - 1;
    const nbFat = octets.readUInt32LE(44);
    const nbDifat = octets.readUInt32LE(72);
    if (!nbFat || nbFat > nbSecteurs || nbDifat > nbSecteurs) return null;

    const secteur = (numero) => {
        if (numero >= nbSecteurs) throw new Error("Secteur OLE absent");
        const debut = (numero + 1) * tailleSecteur;
        return octets.subarray(debut, debut + tailleSecteur);
    };
    const construireFat = (bloc, debut, fin, zones) => {
        for (let i = debut; i < fin && zones.length < nbFat; i += 4) {
            const id = bloc.readUInt32LE(i);
            if (id !== SECTEUR_LIBRE) zones.push(secteur(id));
        }
    };
    const zones = [];
    construireFat(octets, 76, 512, zones);
    const vusDifat = new Set();
    let difat = octets.readUInt32LE(68);
    for (let i = 0; i < nbDifat && zones.length < nbFat; i++) {
        if (vusDifat.has(difat)) return null;
        vusDifat.add(difat);
        const bloc = secteur(difat);
        construireFat(bloc, 0, tailleSecteur - 4, zones);
        difat = bloc.readUInt32LE(tailleSecteur - 4);
    }
    if (zones.length !== nbFat) return null;
    const suivant = (id) => {
        const parZone = tailleSecteur / 4;
        return zones[Math.floor(id / parZone)]?.readUInt32LE((id % parZone) * 4);
    };
    const noms = new Set();
    const vus = new Set();
    let id = octets.readUInt32LE(48);
    let racine = false;
    while (id !== FIN_CHAINE) {
        if (id === undefined || vus.has(id) || vus.size >= MAX_SECTEURS_CATALOGUE) return null;
        const bloc = secteur(id);
        for (let entree = 0; entree < bloc.length; entree += 128) {
            const type = bloc[entree + 66];
            if (!racine && vus.size === 0 && entree === 0) racine = type === 5;
            if (type !== 2) continue;
            const longueur = bloc.readUInt16LE(entree + 64);
            if (longueur < 2 || longueur > 64 || longueur % 2 || bloc.readUInt16LE(entree + longueur - 2) !== 0) return null;
            if (bloc.readUInt32LE(entree + 120) > 0) noms.add(bloc.toString("utf16le", entree, entree + longueur - 2));
        }
        vus.add(id);
        id = suivant(id);
    }
    return racine ? noms : null;
};

/** Renvoie la famille binaire Office quand les flux caractéristiques appartiennent au catalogue. */
export const familleOleOffice = (octets) => {
    try {
        const noms = catalogueOle(octets);
        if (!noms) return null;
        const word = noms.has("WordDocument") && (noms.has("0Table") || noms.has("1Table"));
        const powerpoint = noms.has("PowerPoint Document") && noms.has("Current User");
        if (word === powerpoint) return null;
        return word ? "doc" : "ppt";
    } catch {
        return null;
    }
};
