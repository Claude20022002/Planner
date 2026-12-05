/**
 * MOB-09 : pdf.js est embarqué dans l'application, sans appel à un tiers.
 *  - les fichiers versionnés dans assets/pdfjs/ sont ceux de pdf.js 3.11.174 (empreintes) ;
 *  - ils peuvent être insérés dans une balise <script> sans la fermer ;
 *  - le lecteur et son chargeur ne contiennent aucune adresse externe.
 */
const fs = require('fs');
const path = require('path');
const { DOSSIER, FICHIERS, VERSION, empreinte } = require('../scripts/pdfjs');

const documents = path.resolve(__dirname, '../src/documents');

describe('pdf.js embarqué (MOB-09)', () => {
    it('vise la version 3.11.174', () => {
        expect(VERSION).toBe('3.11.174');
    });

    it.each(FICHIERS)('$nom a l\'empreinte de pdf.js 3.11.174', ({ nom, empreinte: attendue }) => {
        expect(empreinte(fs.readFileSync(path.join(DOSSIER, nom)))).toBe(attendue);
    });

    it.each(FICHIERS)('$nom ne contient pas « </script »', ({ nom }) => {
        expect(fs.readFileSync(path.join(DOSSIER, nom), 'utf8').toLowerCase()).not.toContain('</script');
    });

    it('la licence de pdf.js accompagne les fichiers', () => {
        expect(fs.readFileSync(path.join(DOSSIER, 'LICENSE'), 'utf8')).toContain('Apache License');
    });

    it.each(['Lecteur.jsx', 'pdfjs.js'])('%s ne contient aucune adresse externe', (fichier) => {
        expect(fs.readFileSync(path.join(documents, fichier), 'utf8')).not.toMatch(/https?:\/\//);
    });
});
