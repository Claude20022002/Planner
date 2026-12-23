// Signatures des médias du Studio, avec distinction des pistes audio et vidéo des conteneurs.
const ascii = (b, position, taille) => b.toString("latin1", position, position + taille);

function* boitesMp4(b, debut, fin) {
    for (let p = debut, nombre = 0; p + 8 <= fin && nombre++ < 4096;) {
        let taille = b.readUInt32BE(p);
        const type = ascii(b, p + 4, 4);
        let entete = 8;
        if (taille === 1 && p + 16 <= fin) {
            taille = Number(b.readBigUInt64BE(p + 8));
            entete = 16;
        } else if (taille === 0) taille = fin - p;
        if (taille < entete || taille > fin - p) return;
        yield { type, debut: p + entete, fin: p + taille };
        p += taille;
    }
}

const premiereBoite = (b, source, type) => {
    for (const boite of boitesMp4(b, source.debut, source.fin)) if (boite.type === type) return boite;
    return null;
};

const pisteMp4 = (b) => {
    if (ascii(b, 4, 4) !== "ftyp") return null;
    const film = premiereBoite(b, { debut: 0, fin: b.length }, "moov");
    if (!film) return null;
    let audio = false;
    for (const piste of boitesMp4(b, film.debut, film.fin)) {
        if (piste.type !== "trak") continue;
        const media = premiereBoite(b, piste, "mdia");
        const info = media && premiereBoite(b, media, "hdlr");
        if (!info || info.fin - info.debut < 12) continue;
        const type = ascii(b, info.debut + 8, 4);
        if (type === "vide") return "video";
        if (type === "soun") audio = true;
    }
    return audio ? "audio" : null;
};

const entierEbml = (b, debut, fin, identifiant) => {
    const premier = b[debut];
    if (!premier) return null;
    const largeur = 9 - (32 - Math.clz32(premier));
    if (debut + largeur > fin || (identifiant && largeur > 4)) return null;
    let valeur = BigInt(identifiant ? premier : premier & (0xff >> largeur));
    for (let i = 1; i < largeur; i++) valeur = (valeur << 8n) | BigInt(b[debut + i]);
    return { largeur, valeur, inconnue: !identifiant && valeur === (1n << BigInt(7 * largeur)) - 1n };
};

function* elementsEbml(b, debut, fin) {
    for (let p = debut, nombre = 0; p < fin && nombre++ < 4096;) {
        const id = entierEbml(b, p, fin, true);
        const taille = id && entierEbml(b, p + id.largeur, fin, false);
        if (!taille) return;
        const contenu = p + id.largeur + taille.largeur;
        if (taille.inconnue && id.valeur !== 0x18538067n) return;
        const finElement = taille.inconnue ? fin : contenu + Number(taille.valeur);
        if (finElement > fin) return;
        yield { id: Number(id.valeur), debut: contenu, fin: finElement };
        p = finElement;
    }
}

const premierElement = (b, source, id) => {
    for (const element of elementsEbml(b, source.debut, source.fin)) if (element.id === id) return element;
    return null;
};

const pisteWebm = (b) => {
    const racine = { debut: 0, fin: b.length };
    const entete = premierElement(b, racine, 0x1a45dfa3);
    const format = entete && premierElement(b, entete, 0x4282);
    if (!format || b.toString("ascii", format.debut, format.fin) !== "webm") return null;
    const segment = premierElement(b, racine, 0x18538067);
    const pistes = segment && premierElement(b, segment, 0x1654ae6b);
    if (!pistes) return null;
    let audio = false;
    for (const piste of elementsEbml(b, pistes.debut, pistes.fin)) {
        if (piste.id !== 0xae) continue;
        const type = premierElement(b, piste, 0x83);
        if (!type || type.fin - type.debut !== 1) continue;
        if (b[type.debut] === 1) return "video";
        if (b[type.debut] === 2) audio = true;
    }
    return audio ? "audio" : null;
};

const wav = (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 4) === "WAVE";
const mp3 = (b) => ascii(b, 0, 3) === "ID3" || (b.length > 1 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 6) !== 0);

export const SIGNATURES_MEDIAS = {
    "image/gif": (b) => /^GIF8[79]a$/.test(ascii(b, 0, 6)),
    "audio/mpeg": mp3,
    "audio/ogg": (b) => ascii(b, 0, 4) === "OggS",
    "audio/wav": wav,
    "audio/x-wav": wav,
    "audio/mp4": (b) => pisteMp4(b) === "audio",
    "audio/x-m4a": (b) => pisteMp4(b) === "audio",
    "audio/webm": (b) => pisteWebm(b) === "audio",
    "video/mp4": (b) => pisteMp4(b) === "video",
    "video/webm": (b) => pisteWebm(b) === "video",
};
