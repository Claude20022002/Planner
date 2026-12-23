// Rôle : code d'accès et QR en très grand, lisibles depuis le fond d'une salle (MOB-23, lot 1, § 7 bis).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Rect } from 'react-native-svg';
import { matriceQr } from './modulesQr';

const TAILLE_QR = 240;
const TAILLE_CODE = 48;

export default function CodeAcces({ code, lien }) {
  const { t } = useTranslation();
  const matrice = lien ? matriceQr(lien) : null;
  const n = matrice?.length ?? 0;
  const module = n ? TAILLE_QR / (n + 8) : 0;
  const marge = 4 * module;
  return (
    <View className="items-center gap-4 px-4 py-4">
      <Text className="font-demi text-sm text-lettre-attenuee">{t('app.pilotage.code')}</Text>
      <Text
        className="text-center font-gras text-lettre"
        style={{ fontSize: TAILLE_CODE }}
        accessibilityRole="text"
        accessibilityLabel={`${t('app.pilotage.code')} ${String(code ?? '').split('').join(' ')}`}
      >
        {code}
      </Text>
      {matrice ? (
        <View accessible accessibilityLabel={t('app.pilotage.qr')} className="bg-cellule p-3">
          <Svg width={TAILLE_QR} height={TAILLE_QR}>
            <Rect x={0} y={0} width={TAILLE_QR} height={TAILLE_QR} fill="#FFFFFF" />
            {matrice.flatMap((ligne, y) => ligne.map((noir, x) => (noir ? <Rect key={`${x}-${y}`} x={marge + x * module} y={marge + y * module} width={module} height={module} fill="#000000" /> : null)))}
          </Svg>
        </View>
      ) : null}
      <Text className="text-center font-texte text-base text-lettre">{t('app.pilotage.attente')}</Text>
    </View>
  );
}
