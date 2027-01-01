// Rôle : code d'accès et QR en très grand, lisibles depuis le fond d'une salle (MOB-23, lot 1, § 7 bis).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import DessinQr from './DessinQr';

const TAILLE_QR = 240;
const TAILLE_CODE = 48;

export default function CodeAcces({ code, lien }) {
  const { t } = useTranslation();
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
      {lien ? (
        <View accessible accessibilityLabel={t('app.pilotage.qr')} className="bg-cellule p-3">
          <DessinQr texte={lien} taille={TAILLE_QR} />
        </View>
      ) : null}
      <Text className="text-center font-texte text-base text-lettre">{t('app.pilotage.attente')}</Text>
    </View>
  );
}
