// Rôle : le dessin d'un QR code, noir sur blanc quel que soit le thème, avec sa marge de quatre modules (MOB-23, COU-22).
import { memo } from 'react';
import Svg, { Rect } from 'react-native-svg';
import { matriceQr } from './modulesQr';

/** Mémoïsé : plusieurs centaines de carrés, à ne redessiner que si le texte ou la taille change. */
export default memo(function DessinQr({ texte, taille }) {
  const matrice = matriceQr(texte);
  const module = taille / (matrice.length + 8);
  const marge = 4 * module;
  return (
    <Svg width={taille} height={taille}>
      <Rect x={0} y={0} width={taille} height={taille} fill="#FFFFFF" />
      {matrice.flatMap((ligne, y) => ligne.map((noir, x) => (noir ? <Rect key={`${x}-${y}`} x={marge + x * module} y={marge + y * module} width={module} height={module} fill="#000000" /> : null)))}
    </Svg>
  );
});
