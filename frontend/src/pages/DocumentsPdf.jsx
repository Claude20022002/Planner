/**
 * Impression d'un document délivré (DOC-01) : une fenêtre d'impression HTML, au logo et aux couleurs
 * de l'école, avec le code de vérification en clair et son QR (plan, Q9 et EP-18). Même procédé que
 * l'export de l'emploi du temps (utils/exportEmploiDuTemps.js), sans second moteur : le serveur a
 * figé le contenu et son sceau, cette page ne fait que l'imprimer tel qu'il est enregistré.
 *
 * L'adresse du QR est relative au site (/verifier-document?code=…) : aucun domaine écrit en dur.
 */
import QRCode from 'qrcode';
import { htmlReleveAcademique } from '../../../shared/releveAcademique.js';
import { adresseLogo, identiteEcole } from '../services/etablissement';

const esc = (valeur) =>
  String(valeur ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Adresse encodée dans le QR et imprimée sous le code. */
export const lienVerification = (code) => `${window.location.origin}/verifier-document?code=${encodeURIComponent(code)}`;

/** Date AAAA-MM-JJ écrite selon la langue du document, lue à midi UTC pour ne pas décaler le jour. */
const dateDocument = (date, langue) => {
  if (!date) return '';
  const jour = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);
  const locale = langue === 'en' ? 'en-GB' : 'fr-FR';
  return Number.isNaN(jour.getTime()) ? String(date) : jour.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });
};

/** Le logo de l'école en base64 pour la fenêtre d'impression ; absent, le document s'imprime sans. */
const logoEnBase64 = async (ecole) => {
  const adresse = adresseLogo(ecole);
  if (!adresse) return null;
  try {
    const reponse = await fetch(adresse, { credentials: 'include' });
    if (!reponse.ok) return null;
    const blob = await reponse.blob();
    return await new Promise((resoudre) => {
      const lecteur = new FileReader();
      lecteur.onloadend = () => resoudre(typeof lecteur.result === 'string' ? lecteur.result : null);
      lecteur.onerror = () => resoudre(null);
      lecteur.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

export const pageDocument = ({ document, ecole, logo, qr, lien, libelles, couleur }) => `<!DOCTYPE html>
<html lang="${esc(libelles.langue ?? 'fr')}" dir="${libelles.direction === 'rtl' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<title>${esc(document.titre)} — ${esc(document.code)}</title>
<style>
  @page { size: A4 portrait; margin: 18mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Inter", "Segoe UI", system-ui, sans-serif; color: #111; font-size: 11.5pt; line-height: 1.55; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .logo { max-height: 22mm; max-width: 60mm; object-fit: contain; }
  .ecole { text-align: right; }
  .ecole-nom { font-size: 14pt; font-weight: 700; letter-spacing: .2px; }
  .ecole-court { font-size: 9pt; color: #555; text-transform: uppercase; letter-spacing: 1.5px; }
  .filet { height: 3px; margin: 6mm 0 10mm; background: ${couleur}; }
  h1 { margin: 0 0 8mm; font-size: 16pt; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; }
  .texte { white-space: pre-line; text-align: justify; min-height: 70mm; }
  .preuve { display: flex; align-items: center; gap: 6mm; margin-top: 12mm; padding-top: 5mm; border-top: 1px solid #bbb; page-break-inside: avoid; }
  .qr { width: 30mm; height: 30mm; }
  .etiquette { margin: 0; font-size: 8pt; text-transform: uppercase; letter-spacing: 1px; color: #555; }
  .code { margin: 1mm 0 1.5mm; font-family: ui-monospace, Consolas, monospace; font-size: 17pt; font-weight: 700; letter-spacing: 2px; unicode-bidi: isolate; direction: ltr; }
  .periode { margin: 0 0 6mm; }
  .lien { margin: 0; font-size: 8.5pt; color: #333; word-break: break-all; }
  footer { margin-top: 14mm; text-align: right; font-size: 9pt; color: #555; }
  footer span { display: inline-block; padding-top: 12mm; border-top: 1px solid #999; min-width: 70mm; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
  <header>
    ${logo ? `<img class="logo" src="${logo}" alt="">` : ''}
    <div class="ecole">
      <div class="ecole-nom">${esc(ecole.nom)}</div>
      <div class="ecole-court">${esc(ecole.nom_court)}</div>
    </div>
  </header>
  <div class="filet"></div>
  <h1>${esc(document.titre)}</h1>
  ${document.periode_debut && document.periode_fin ? `<p class="periode">${esc(libelles.periode ?? '')} ${esc(dateDocument(document.periode_debut, libelles.langue))} ${esc(libelles.periodeAu ?? '')} ${esc(dateDocument(document.periode_fin, libelles.langue))}</p>` : ''}
  <div class="texte">${esc(document.texte)}</div>
  ${htmlReleveAcademique(document.releve_academique, { libelles: libelles.releve, langue: libelles.langue })}
  <section class="preuve">
    <img class="qr" src="${qr}" alt="">
    <div>
      <p class="etiquette">${esc(libelles.code)}</p>
      <p class="code"><bdi dir="ltr">${esc(document.code)}</bdi></p>
      <p class="lien">${esc(lien)}</p>
      <p class="etiquette">${esc(libelles.delivreLe)} ${esc(dateDocument(document.delivre_le, libelles.langue))}</p>
    </div>
  </section>
  <footer><span>${esc(libelles.signature)}</span></footer>
</body>
</html>`;

/**
 * Ouvre la fenêtre d'impression du document. `libelles` porte les textes déjà traduits
 * (impression.code, impression.delivreLe, impression.signature). Lève « FENETRE_BLOQUEE » si le
 * navigateur refuse la fenêtre : la page le dit et propose de relancer.
 */
export const imprimerDocument = async (document, libelles) => {
  if (document?.statut === 'revoque') throw new Error('DOCUMENT_REVOQUE');
  const ecole = identiteEcole();
  const lien = lienVerification(document.code);
  const [logo, qr] = await Promise.all([
    logoEnBase64(ecole),
    QRCode.toDataURL(lien, { errorCorrectionLevel: 'M', margin: 1, width: 640, color: { dark: '#000000', light: '#FFFFFF' } }),
  ]);

  const fenetre = window.open('', '_blank');
  if (!fenetre) throw new Error('FENETRE_BLOQUEE');
  fenetre.document.open();
  // Couleur de l'école en filet de tête ; une valeur illisible retombe sur le bleu nuit de la charte
  const couleur = /^#[0-9a-f]{3,8}$/i.test(String(ecole.couleur_principale ?? '')) ? ecole.couleur_principale : '#001861';
  const ecoleFigee = document.ecole && (document.ecole.nom || document.ecole.nom_court) ? document.ecole : null;
  const ecoleImprimee = document.releve_academique || ecoleFigee ? { ...ecole, ...document.ecole } : ecole;
  fenetre.document.write(pageDocument({ document, ecole: ecoleImprimee, logo, qr, lien, libelles, couleur }));
  fenetre.document.close();
  // Déclenche l'impression après le rendu complet (logo et QR inclus), comme l'export de l'emploi du temps
  fenetre.onload = () => setTimeout(() => {
    try {
      fenetre.print();
    } catch {
      // Fenêtre déjà fermée : sans conséquence
    }
  }, 600);
};
