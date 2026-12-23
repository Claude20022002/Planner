// Rôle : matrice du QR d’accès (MOB-23, lot 1), tirée de qrcode, correction M.
import QRCode from 'qrcode/lib/core/qrcode';

/** Matrice carrée de booléens : vrai = module noir. */
export const matriceQr = (texte) => {
  const { modules } = QRCode.create(String(texte), { errorCorrectionLevel: 'M' });
  const n = modules.size;
  const grille = [];
  for (let ligne = 0; ligne < n; ligne += 1) {
    const rangee = [];
    for (let colonne = 0; colonne < n; colonne += 1) rangee.push(Boolean(modules.get(ligne, colonne)));
    grille.push(rangee);
  }
  return grille;
};
