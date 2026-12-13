// Rôle : blocs « À venir » (examens, événements, jours sans cours, vacances), une couleur et une icône par type, et « Annonces » sous la journée, sur l'accueil (démo du 9 déc.).
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Briefcase from 'lucide-react-native/icons/briefcase';
import CalendarOff from 'lucide-react-native/icons/calendar-off';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Flag from 'lucide-react-native/icons/flag';
import Megaphone from 'lucide-react-native/icons/megaphone';
import Moon from 'lucide-react-native/icons/moon';
import PartyPopper from 'lucide-react-native/icons/party-popper';
import School from 'lucide-react-native/icons/school';
import TreePalm from 'lucide-react-native/icons/tree-palm';
import { couleurType } from './aVenir';
import { tuileLisible } from '../etudes/couleursFrise';
import { ouvrirSeance } from '../seance/ouvrir';
import { heure, jour } from '../quand';
import { useTheme } from '../theme';
import Apparition from '../ui/Apparition';
import Appui from '../ui/Appui';
import Groupe from '../ui/Groupe';
import Icone from '../ui/Icone';
import { textesAccueil } from './textes';

const locale = (langue) => (langue === 'en' ? 'en-GB' : 'fr-FR');
const enDate = (iso) => {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(a, m - 1, j);
};

const ICONE_TYPE = { examen: School, evenement: PartyPopper, ferie: Flag, vacances: TreePalm, stage: Briefcase, ramadan: Moon, autre: CalendarOff };

/** Tuile de date : le jour en grand, le mois abrégé dessous, lisibles à 4,5:1 */
function TuileDate({ iso, langue, couleur }) {
  const date = enDate(iso);
  const { fond, texte } = tuileLisible(couleur);
  return (
    <View className="h-14 w-14 items-center justify-center rounded-petit" style={{ backgroundColor: fond }}>
      <Text className="font-gras text-xl" style={{ color: texte }}>{date.getDate()}</Text>
      <Text className="font-demi text-xs" style={{ color: texte }}>
        {date.toLocaleDateString(locale(langue), { month: 'short' }).replace('.', '')}
      </Text>
    </View>
  );
}

function Titre({ children, action }) {
  return (
    <View className="flex-row items-center px-4 pb-1.5 pt-6">
      <Text className="flex-1 font-moyen text-sm text-lettre-attenuee" accessibilityRole="header">{children}</Text>
      {action}
    </View>
  );
}

export default function BlocAVenir({ elements, annonces, cascade, rang = 0 }) {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const tx = textesAccueil(i18n.language);
  const langue = i18n.language;

  const ouvrir = (l) => {
    if (l.seance) ouvrirSeance(router, l.seance);
    else if (l.idEvenement) router.push(`/evenement/${l.idEvenement}`);
    else router.push(l.type === 'examen' ? '/etudes/examens' : '/etudes/calendrier');
  };
  const detail = (l) => [
    tx.types[l.type] ?? tx.types.autre,
    l.fin ? tx.jusquAu.replace('{{date}}', jour(l.fin, langue, { day: 'numeric', month: 'long' })) : null,
    heure(l.heure, langue),
    l.lieu,
  ].filter(Boolean).join(', ');

  return (
    <View>
      {elements.length > 0 ? (
        <View>
          <Titre>{tx.aVenir}</Titre>
          <Groupe>
            {elements.map((l, i) => (
              <Apparition key={l.cle} cle={cascade} rang={rang + i}>
                <Appui onPress={() => ouvrir(l)} accessibilityRole="button" accessibilityLabel={`${l.titre}. ${detail(l)}`} className="min-h-[72px] flex-row items-center gap-3 px-4 py-3">
                  <TuileDate iso={l.date} langue={langue} couleur={couleurType(l.type)} />
                  <View className="flex-1">
                    <Text className="font-demi text-base text-lettre" numberOfLines={2}>{l.titre}</Text>
                    <View className="mt-0.5 flex-row items-center gap-1.5">
                      <Icone de={ICONE_TYPE[l.type] ?? CalendarOff} taille={15} couleur={couleurType(l.type)} />
                      <Text className="flex-1 font-texte text-sm text-lettre-attenuee" numberOfLines={2}>{detail(l)}</Text>
                    </View>
                  </View>
                  <Icone de={ChevronRight} taille={18} couleur={couleurs.lettreAttenuee} />
                </Appui>
              </Apparition>
            ))}
          </Groupe>
        </View>
      ) : null}

      {annonces.length > 0 ? (
        <View>
          <Titre
            action={(
              <Appui onPress={() => router.push('/annonces')} accessibilityRole="link" className="min-h-[44px] justify-center">
                <Text className="font-demi text-sm text-accent">{tx.toutVoir}</Text>
              </Appui>
            )}
          >
            {tx.annonces}
          </Titre>
          <Groupe>
            {annonces.map((a, i) => (
              <Apparition key={a.id} cle={cascade} rang={rang + elements.length + i}>
                <Appui onPress={() => router.push(`/annonce/${a.id}`)} accessibilityRole="button" accessibilityLabel={`${a.titre}${a.lu_le ? '' : `. ${tx.nonLue}`}`} className="min-h-[64px] flex-row items-center gap-3 px-4 py-3">
                  <View className="h-10 w-10 items-center justify-center rounded-pilule bg-fond">
                    <Icone de={Megaphone} taille={20} couleur={couleurs.accent} />
                  </View>
                  <View className="flex-1">
                    <Text className={a.lu_le ? 'font-texte text-base text-lettre' : 'font-demi text-base text-lettre'} numberOfLines={2}>{a.titre}</Text>
                    {a.corps ? <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={1}>{a.corps}</Text> : null}
                  </View>
                  {a.lu_le ? null : <View className="h-2.5 w-2.5 rounded-pilule bg-accent" />}
                </Appui>
              </Apparition>
            ))}
          </Groupe>
        </View>
      ) : null}
    </View>
  );
}
