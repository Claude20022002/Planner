// Rôle : le classement d'un quiz en direct (MOB-25, lot B) : rang, nom, points et une barre ; les équipes quand la classe a des groupes de TP.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../theme';
import BarreAnimee, { partDe } from './BarreAnimee';

const MONTRES = 10;

function Liste({ titre, lignes }) {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const max = lignes.reduce((m, l) => Math.max(m, l.points), 0);
  return (
    <View className="gap-3 rounded-carte bg-cellule p-4">
      <Text className="font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{titre}</Text>
      {lignes.slice(0, MONTRES).map((l) => {
        const points = t('app.pilotage.points', { count: l.points, n: l.points.toLocaleString(i18n.language) });
        return (
          <View key={l.cle} className="gap-1" accessible accessibilityLabel={`${l.rang}. ${l.nom}, ${points}`}>
            <View className="flex-row items-center gap-3">
              <Text className="w-7 text-center font-gras text-lg text-lettre">{l.rang}</Text>
              <Text className="flex-1 font-demi text-base text-lettre">{l.nom}</Text>
              <Text className="font-texte text-sm text-lettre" style={{ fontVariant: ['tabular-nums'] }}>{points}</Text>
            </View>
            <BarreAnimee part={partDe(l.points, max)} couleur={l.rang <= 3 ? couleurs.accent : couleurs.lettreAttenuee} classe="ms-10 h-2" />
          </View>
        );
      })}
      {lignes.length > MONTRES ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.pilotage.autres', { count: lignes.length - MONTRES })}</Text> : null}
    </View>
  );
}

export default function Classement({ classement, equipes }) {
  const { t } = useTranslation();
  if (!classement?.length) return <Text className="font-texte text-base text-lettre">{t('app.pilotage.personne')}</Text>;
  return (
    <View className="gap-4">
      <Liste titre={t('app.pilotage.classementTitre')} lignes={classement.map((j) => ({ cle: j.id_user, rang: j.rang, nom: `${j.prenom} ${j.nom}`.trim(), points: j.points }))} />
      {equipes?.length ? <Liste titre={t('app.pilotage.equipes')} lignes={equipes.map((e) => ({ cle: e.id, rang: e.rang, nom: e.nom, points: e.points }))} /> : null}
    </View>
  );
}
