/**
 * Copie pdf.js (lecteur de PDF sur Android) dans assets/pdfjs/ : `npm run pdfjs`.
 *
 * Le paquet npm pdfjs-dist est récupéré par `npm pack` dans un dossier temporaire, sans être
 * installé ni exécuté : il n'entre pas dans les dépendances (il entraînerait `canvas`, module
 * natif). Les fichiers copiés sont versionnés ; leurs empreintes sont vérifiées ici et par le
 * test pdfjs.test.js. Plan : docs/conception/application/mob-09-pdfjs-local.md.
 */
const crypto = require('crypto');
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');

const VERSION = '3.11.174';
const DOSSIER = path.resolve(__dirname, '../assets/pdfjs');

// Fichier du paquet → nom dans assets/pdfjs/, et empreinte sha512 (celles de cdnjs, identiques)
const FICHIERS = [
    {
        source: 'package/build/pdf.min.js',
        nom: 'pdf.min.pdfjs',
        empreinte: 'sha512-q+4liFwdPC/bNdhUpZx6aXDx/h77yEQtn4I1slHydcbZK34nLaR3cAeYSJshoxIOq3mjEf7xJE8YWIUHMn+oCQ==',
    },
    {
        source: 'package/build/pdf.worker.min.js',
        nom: 'pdf.worker.min.pdfjs',
        empreinte: 'sha512-BbrZ76UNZq5BhH7LL7pn9A4TKQpQeNCHOo65/akfelcIBbcVvYWOFQKPXIrykE3qZxYjmDX573oa4Ywsc7rpTw==',
    },
];
const LICENCE = { source: 'package/LICENSE', nom: 'LICENSE' };

const empreinte = (octets) => `sha512-${crypto.createHash('sha512').update(octets).digest('base64')}`;

/** Lit une archive .tgz (format tar) et rend { chemin: octets } pour les chemins demandés. */
const extraire = (tgz, chemins) => {
    const tar = zlib.gunzipSync(fs.readFileSync(tgz));
    const trouves = {};
    for (let pos = 0; pos + 512 <= tar.length; ) {
        const entete = tar.subarray(pos, pos + 512);
        const nom = entete.toString('utf8', 0, 100).replace(/\0.*$/s, '');
        if (!nom) break;
        const taille = parseInt(entete.toString('utf8', 124, 136).replace(/\0.*$/s, '').trim(), 8) || 0;
        if (chemins.includes(nom)) trouves[nom] = Buffer.from(tar.subarray(pos + 512, pos + 512 + taille));
        pos += 512 + Math.ceil(taille / 512) * 512;
    }
    return trouves;
};

const copier = () => {
    const temporaire = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfjs-'));
    try {
        execSync(`npm pack pdfjs-dist@${VERSION} --ignore-scripts --silent --pack-destination "${temporaire}"`, { stdio: 'inherit' });
        const tgz = path.join(temporaire, `pdfjs-dist-${VERSION}.tgz`);
        const contenu = extraire(tgz, [...FICHIERS, LICENCE].map((f) => f.source));
        for (const f of FICHIERS) {
            if (!contenu[f.source]) throw new Error(`${f.source} absent du paquet`);
            if (empreinte(contenu[f.source]) !== f.empreinte) throw new Error(`${f.source} : empreinte inattendue`);
        }
        fs.mkdirSync(DOSSIER, { recursive: true });
        for (const f of [...FICHIERS, LICENCE]) fs.writeFileSync(path.join(DOSSIER, f.nom), contenu[f.source]);
        console.log(`pdf.js ${VERSION} copié dans ${DOSSIER}`);
    } finally {
        fs.rmSync(temporaire, { recursive: true, force: true });
    }
};

if (require.main === module) copier();

module.exports = { VERSION, DOSSIER, FICHIERS, empreinte };
