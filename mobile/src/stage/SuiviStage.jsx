// Rôle : suivi d'un stage signé, en lecture : taux de présence en tête, jalons, puis demi-journées par semaine ; chaque état en mot et en icône (G9-8).
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Circle from 'lucide-react-native/icons/circle';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import CircleX from 'lucide-react-native/icons/circle-x';
import Clock from 'lucide-react-native/icons/clock';
import FileCheck from 'lucide-react-native/icons/file-check';
import { jour } from '../quand';
import { useTheme } from '../theme';
import Groupe from '../ui/Groupe';
import Icone from '../ui/Icone';
import { etatJalon, semainesDePresence } from './suivi';

const PRESENCES = { present: [CircleCheck, 'enCours'], absent: [CircleX, 'annule'], justifie: [FileCheck, 'lettreAttenuee'] };
const JALONS = { fait: [CircleCheck, 'enCours'], enRetard: [CircleAlert, 'annule'], prevu: [Clock, 'lettreAttenuee'], sansDate: [Circle, 'lettreAttenuee'] };

/** Titre à gauche, détail dessous, l'état à droite : son icône et son mot */
function LigneEtat({ titre, detail, etat, dessin }) {
  const { couleurs } = useTheme();
  const [icone, couleur] = dessin ?? [Circle, 'lettreAttenuee'];
  return (
    <View accessible accessibilityLabel={[titre, detail, etat].filter(Boolean).join(', ')} className="min-h-12 flex-row items-center gap-3 px-4 py-2">
      <View className="flex-1">
        <Text className="font-texte text-base text-lettre">{titre}</Text>
        {detail ? <Text className="font-texte text-sm text-lettre-attenuee">{detail}</Text> : null}
      </View>
      <View className="flex-row items-center gap-1.5">
        <Icone de={icone} taille={18} couleur={couleurs[couleur]} />
        <Text className="font-demi text-sm text-lettre">{etat}</Text>
      </View>
    </View>
  );
}

const avecMajuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

function Titre({ children }) {
  return <Text className="pb-2 pt-5 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{children}</Text>;
}

export default function SuiviStage({ suivi }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language;
  const { taux, jalons = [], presences = [] } = suivi;
  const semaines = semainesDePresence(presences);
  const detailJalon = (j) => (j.fait_le ? t('app.convention.fait', { date: jour(j.fait_le, langue) }) : j.prevu_le ? t('app.convention.prevu', { date: jour(j.prevu_le, langue) }) : null);

  return (
    <View>
      <View className="rounded-petit bg-cellule p-4">
        <Text className="font-texte text-sm text-lettre-attenuee" accessibilityRole="header">{t('app.convention.suivi')}</Text>
        {taux?.taux == null ? (
          <Text className="mt-1 font-texte text-base leading-6 text-lettre">{t('app.convention.tauxVide')}</Text>
        ) : (
          <>
            <Text className="mt-1 font-gras text-2xl text-lettre">{t('app.convention.taux', { taux: Number(taux.taux).toLocaleString(langue === 'en' ? 'en-GB' : 'fr-FR') })}</Text>
            {taux.declarees ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.convention.declarees', { count: taux.declarees })}</Text> : null}
          </>
        )}
      </View>

      {jalons.length ? <Titre>{t('app.convention.jalonsTitre')}</Titre> : null}
      <Groupe classe="">
        {jalons.map((j) => {
          const etat = etatJalon(j);
          return <LigneEtat key={j.type} titre={t(`app.convention.jalons.${j.type}`, { defaultValue: j.type })} detail={detailJalon(j)} etat={t(`app.convention.etatsJalon.${etat}`)} dessin={JALONS[etat]} />;
        })}
      </Groupe>

      {semaines.map((s) => (
        <View key={s.lundi}>
          <Titre>{t('app.convention.semaineDu', { date: jour(s.lundi, langue, { day: 'numeric', month: 'long' }) })}</Titre>
          <Groupe classe="">
            {s.presences.map((p) => (
              <LigneEtat
                key={p.id}
                titre={t('app.convention.demiJournee', { jour: avecMajuscule(jour(p.date, langue, { weekday: 'long', day: 'numeric' })), demi: t(`app.convention.demi.${p.demi_journee}`, { defaultValue: p.demi_journee }).toLowerCase() })}
                detail={p.motif}
                etat={t(`app.convention.presences.${p.statut}`, { defaultValue: p.statut })}
                dessin={PRESENCES[p.statut]}
              />
            ))}
          </Groupe>
        </View>
      ))}
    </View>
  );
}
