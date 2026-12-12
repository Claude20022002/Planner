/**
 * Pages imprimées d'EDT-06 : convocations (une par page A4) et listes d'émargement (une par salle), sur le
 * patron du PDF de l'emploi du temps (EDT-04) : du HTML ouvert dans une fenêtre d'impression, au logo et à
 * la couleur de l'école. Fonctions pures : la langue est choisie à l'impression (question 11), l'arabe
 * s'écrit de droite à gauche, les nombres restent en chiffres latins, les noms tels qu'ils sont écrits.
 */
import fr from '../i18n/convocations.fr.js';
import en from '../i18n/convocations.en.js';
import ar from '../i18n/convocations.ar.js';
import { directionDe } from '../i18n/langues.js';

const TEXTES = { fr, en, ar };
const LOCALES = { fr: 'fr-FR', en: 'en-GB', ar: 'ar-u-nu-latn' };

/** Langues proposées dans le menu d'impression. */
export const LANGUES_IMPRESSION = ['fr', 'en', 'ar'];

/** Langue d'impression : celle demandée si elle est écrite, le français sinon. */
export const langueImpression = (langue) => (TEXTES[String(langue || '').slice(0, 2)] ? String(langue).slice(0, 2) : 'fr');

/** Échappe le HTML (guillemets compris : le nom de l'école sert aussi d'attribut alt). */
export const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Date AAAA-MM-JJ en toutes lettres, lue à midi UTC (le fuseau du navigateur ne décale pas le jour). */
export const dateEnLettres = (date, langue) =>
  new Intl.DateTimeFormat(LOCALES[langue], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${String(date).slice(0, 10)}T12:00:00Z`));

const STYLE = (couleur) => `
  @page { size: A4 portrait; margin: 14mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; color: #1f2937; margin: 0; font-size: 11pt; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: auto; }
  header { display: flex; align-items: center; gap: 12px; border-bottom: 3px solid ${couleur}; padding-bottom: 8px; margin-bottom: 14px; }
  header img { max-height: 48px; max-width: 160px; }
  header .ecole { font-weight: 700; font-size: 13pt; color: ${couleur}; }
  h1 { font-size: 16pt; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #9ca3af; padding: 6px 8px; text-align: start; vertical-align: top; }
  th { background: #f3f4f6; }
  .fiche th { width: 38%; }
  .chiffre { font-variant-numeric: tabular-nums; unicode-bidi: isolate; direction: ltr; }
  .signature { width: 28%; }
  footer { margin-top: 16px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  footer .case { border: 1px solid #9ca3af; padding: 8px; min-height: 48px; }
  footer .large { grid-column: 1 / -1; min-height: 72px; }
`;

const enTete = (ecole, logo) => `<header>${logo ? `<img src="${esc(logo)}" alt="${esc(ecole?.nom)}">` : ''}<span class="ecole">${esc(ecole?.nom || ecole?.nom_court)}</span></header>`;

const documentHtml = ({ langue, titre, couleur, pages }) =>
  `<!DOCTYPE html><html lang="${langue}" dir="${directionDe(langue)}"><head><meta charset="utf-8"><title>${esc(titre)}</title><style>${STYLE(couleur)}</style></head><body>${pages.join('')}</body></html>`;

const nombre = (v) => `<span class="chiffre">${esc(v)}</span>`;

/**
 * Convocations d'une épreuve, une par page.
 * @param {object} p
 * @param {object} p.examen en-tête rendu par le serveur (titre, cours, date, heures, heure_convocation)
 * @param {Array<{nom, prenom, numero, salle, place}>} p.convocations
 * @param {object} p.ecole identité de l'école (nom, nom_court) ; p.logo adresse ou data: du logo ; p.couleur couleur principale
 */
export const pageConvocations = ({ examen, convocations, ecole, logo = '', couleur = '#1f2937', langue }) => {
  const l = langueImpression(langue);
  const d = TEXTES[l].document;
  const module = examen.cours ? `${examen.cours.code} — ${examen.cours.nom}` : '';
  const pages = convocations.map((c) => `<section class="page">${enTete(ecole, logo)}
    <h1>${esc(d.convocation)} — ${esc(c.prenom)} ${esc(c.nom)}</h1>
    <table class="fiche"><tbody>
      <tr><th>${esc(d.epreuve)}</th><td>${esc(examen.titre)}</td></tr>
      ${module ? `<tr><th>${esc(d.module)}</th><td>${esc(module)}</td></tr>` : ''}
      <tr><th>${esc(d.date)}</th><td>${esc(dateEnLettres(examen.date, l))}</td></tr>
      <tr><th>${esc(d.heureConvocation)}</th><td>${nombre(examen.heure_convocation)}</td></tr>
      <tr><th>${esc(d.horaires)}</th><td>${nombre(`${examen.heure_debut} – ${examen.heure_fin}`)}</td></tr>
      <tr><th>${esc(d.salle)}</th><td>${esc(c.salle)}</td></tr>
      <tr><th>${esc(d.place)}</th><td>${nombre(c.place)}</td></tr>
      ${c.numero ? `<tr><th>${esc(d.numero)}</th><td>${nombre(c.numero)}</td></tr>` : ''}
    </tbody></table></section>`);
  return documentHtml({ langue: l, titre: `${d.convocation} — ${examen.titre}`, couleur, pages });
};

/**
 * Listes d'une épreuve, une par salle : d'émargement (avec signature et pied à remplir), ou « à afficher »
 * à la porte (sans signature ni pied ; proposée au supérieur seulement, question 9).
 */
export const pageEmargement = ({ examen, salles, ecole, logo = '', couleur = '#1f2937', langue, affichage = false }) => {
  const l = langueImpression(langue);
  const d = TEXTES[l].document;
  const titre = affichage ? d.affichage : d.emargement;
  const pages = salles.map((s) => {
    const surveillants = s.surveillants.map((x) => `${x.prenom} ${x.nom}`.trim()).join(', ');
    const lignes = s.etudiants.map((e) => `<tr><td>${nombre(e.place)}</td><td>${esc(e.nom)}</td><td>${esc(e.prenom)}</td><td>${nombre(e.numero ?? '')}</td>${affichage ? '' : '<td class="signature"></td>'}</tr>`).join('');
    const pied = affichage ? '' : `<footer>
      <div class="case">${esc(d.inscrits)} : ${nombre(s.etudiants.length)}</div><div class="case">${esc(d.presents)} :</div><div class="case">${esc(d.absents)} :</div>
      <div class="case large">${esc(d.signaturesSurveillants)}</div></footer>`;
    return `<section class="page">${enTete(ecole, logo)}
      <h1>${esc(titre)} — ${esc(d.salle)} ${esc(s.salle)}</h1>
      <table class="fiche"><tbody>
        <tr><th>${esc(d.epreuve)}</th><td>${esc(examen.titre)}</td></tr>
        <tr><th>${esc(d.date)}</th><td>${esc(dateEnLettres(examen.date, l))}</td></tr>
        <tr><th>${esc(d.horaires)}</th><td>${nombre(`${examen.heure_debut} – ${examen.heure_fin}`)}</td></tr>
        ${surveillants ? `<tr><th>${esc(d.surveillants)}</th><td>${esc(surveillants)}</td></tr>` : ''}
      </tbody></table>
      <table style="margin-top:12px"><thead><tr><th>${esc(d.place)}</th><th>${esc(d.nom)}</th><th>${esc(d.prenom)}</th><th>${esc(d.numero)}</th>${affichage ? '' : `<th class="signature">${esc(d.signature)}</th>`}</tr></thead>
      <tbody>${lignes}</tbody></table>${pied}</section>`;
  });
  return documentHtml({ langue: l, titre: `${titre} — ${examen.titre}`, couleur, pages });
};
