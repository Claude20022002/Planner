import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

/**
 * Image du QR code d'une adresse, ou null le temps de la dessiner. Il reste noir sur blanc dans les deux
 * thèmes : c'est ce que les appareils photo lisent le mieux.
 */
export default function useQrCode(lien, largeur) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    let actif = true;
    QRCode.toDataURL(lien, { errorCorrectionLevel: 'M', margin: 2, width: largeur, color: { dark: '#000000', light: '#FFFFFF' } })
      .then((url) => actif && setImage(url))
      .catch(() => actif && setImage(null));
    return () => {
      actif = false;
    };
  }, [lien, largeur]);
  return image;
}
