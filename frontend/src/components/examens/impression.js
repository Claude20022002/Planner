/**
 * Ouverture d'une impression d'EDT-06 dans le navigateur : identité et logo de l'école (en data:, comme le
 * PDF de l'emploi du temps, pour éviter le blocage de la fenêtre d'impression), puis la page construite par
 * utils/imprimerConvocations.js. Rend false si le navigateur a bloqué la fenêtre.
 */
import { ds } from '../../design-system/tokens';
import { adresseLogo, identiteEcole } from '../../services/etablissement';

/** Logo de l'école en data:, ou '' (l'en-tête montre alors le nom de l'école). */
const logoEnDonnees = async () => {
  try {
    const adresse = adresseLogo();
    const reponse = adresse ? await fetch(adresse) : null;
    if (!reponse?.ok) return '';
    const blob = await reponse.blob();
    return await new Promise((resolve, reject) => {
      const lecteur = new FileReader();
      lecteur.onload = () => resolve(lecteur.result);
      lecteur.onerror = reject;
      lecteur.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
};

/**
 * Construit la page avec l'école, son logo et sa couleur, et l'ouvre pour l'impression.
 * @param {(ecole: {ecole: object, logo: string, couleur: string}) => string} construire
 * @returns {Promise<boolean>}
 */
export const ouvrirImpression = async (construire) => {
  const html = construire({ ecole: identiteEcole(), logo: await logoEnDonnees(), couleur: ds.brand.navy });
  const fenetre = window.open('', '_blank');
  if (!fenetre) return false;
  fenetre.document.open();
  fenetre.document.write(html);
  fenetre.document.close();
  fenetre.onload = () => setTimeout(() => { try { fenetre.print(); } catch { /* l'utilisateur imprime à la main */ } }, 400);
  return true;
};
