// Rôle : bloc « Cette séance » : date, heures, enseignant, groupe, salle (BlocSalle) et visio, la seule action principale de l'écran.
import { Linking, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Calendar from 'lucide-react-native/icons/calendar';
import Clock from 'lucide-react-native/icons/clock';
import UserRound from 'lucide-react-native/icons/user-round';
import Users from 'lucide-react-native/icons/users';
import Video from 'lucide-react-native/icons/video';
import VideoOff from 'lucide-react-native/icons/video-off';
import { domaineDuLien, lienVisioValide } from '../../../shared/lienVisio.js';
import BlocSalle from '../etudes/BlocSalle';
import { deA, heure } from '../quand';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { dateLongue } from './EnteteSeance';

function Ligne({ icone, children, barre = false }) {
  const { couleurs } = useTheme();
  return (
    <View className="flex-row items-center gap-3 min-h-[32px]">
      <Icone de={icone} taille={20} couleur={couleurs.lettreAttenuee} />
      <Text className={`flex-1 font-texte text-base ${barre ? 'text-lettre-attenuee line-through' : 'text-lettre'}`}>{children}</Text>
    </View>
  );
}

/** `misAJour` : heure de la copie gardée, montrée hors ligne (MOB-06) ; `sansEnseignant` : son propre nom ne lui est pas redit (MOB-02) */
export default function InfosSeance({ seance: s, misAJour, sansEnseignant = false }) {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const annulee = s.status === 'annule';
  const visio = s.lienVisio && lienVisioValide(s.lienVisio) && !annulee;
  return (
    <View className="mx-4 mt-6 gap-2">
      <Text className="text-lettre font-gras text-lg" accessibilityRole="header">{t('app.seance.cetteSeance')}</Text>
      {misAJour ? (
        <Text className="text-lettre-attenuee font-texte text-sm">
          {t('app.fiche.misAJour', { heure: heure(misAJour, i18n.language) })}
        </Text>
      ) : null}
      <View className="bg-cellule rounded-carte px-4 py-3 gap-1">
        <Ligne icone={Calendar} barre={annulee}>{dateLongue(s.date, i18n.language)}</Ligne>
        <Ligne icone={Clock} barre={annulee}>{deA(s.startLabel, s.endLabel, i18n.language, { majuscule: true })}</Ligne>
        {s.distanciel ? <Ligne icone={Video}>{[t('app.distanciel'), s.mention].filter(Boolean).join(', ')}</Ligne> : null}
        {s.teacher && !sansEnseignant ? <Ligne icone={UserRound}>{s.teacher}</Ligne> : null}
        {s.group ? <Ligne icone={Users}>{s.group}</Ligne> : null}
        {s.aDistance && !s.lienVisio && !annulee ? <Ligne icone={VideoOff}>{t('app.fiche.visioPasEncore')}</Ligne> : null}
      </View>
      {!s.distanciel ? <BlocSalle seance={s} /> : null}
      {/* Lien de visio (lot EC-11) : le domaine dit où l'on va ; seule une adresse https valide s'ouvre */}
      {visio ? (
        <Appui onPress={() => Linking.openURL(s.lienVisio)} haptique accessibilityRole="link" className="flex-row items-center justify-center gap-2 mt-2 min-h-[52px] rounded-petit bg-accent px-4">
          <Icone de={Video} taille={20} couleur={couleurs.surAccent} />
          <Text className="text-sur-accent font-demi text-base">{t('app.fiche.rejoindre', { domaine: domaineDuLien(s.lienVisio) })}</Text>
        </Appui>
      ) : null}
    </View>
  );
}
