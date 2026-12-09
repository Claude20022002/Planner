// Rôle : blocs « À venir » (examens, jours sans cours, vacances) et « Annonces » sous la journée, sur l'accueil (démo du 9 déc.).
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Megaphone from 'lucide-react-native/icons/megaphone';
import { ouvrirSeance } from '../seance/ouvrir';
import { useTheme } from '../theme';
import Apparition from '../ui/Apparition';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import { textesAccueil } from './textes';

const locale = (langue) => (langue === 'en' ? 'en-GB' : 'fr-FR');
const enDate = (iso) => {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(a, m - 1, j);
};

/** Tuile de date : le jour en grand, le mois abrégé dessous */
function TuileDate({ iso, langue, accent }) {
  const date = enDate(iso);
  return (
    <View className={accent ? 'h-14 w-14 items-center justify-center rounded-petit bg-accent' : 'h-14 w-14 items-center justify-center rounded-petit bg-fond'}>
      <Text className={accent ? 'font-gras text-xl text-sur-accent' : 'font-gras text-xl text-lettre'}>{date.getDate()}</Text>
      <Text className={accent ? 'font-moyen text-xs uppercase text-sur-accent' : 'font-moyen text-xs uppercase text-lettre-attenuee'}>
        {date.toLocaleDateString(locale(langue), { month: 'short' }).replace('.', '')}
      </Text>
    </View>
  );
}

function Titre({ children, action }) {
  return (
    <View className="flex-row items-end px-4 pb-1.5 pt-6">
      <Text className="flex-1 font-demi text-sm text-lettre-attenuee" accessibilityRole="header">{children}</Text>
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
    l.fin ? tx.jusquAu.replace('{{date}}', enDate(l.fin).toLocaleDateString(locale(langue), { day: 'numeric', month: 'long' })) : null,
    l.heure,
    l.lieu,
  ].filter(Boolean).join(', ');

  return (
    <View>
      {elements.length > 0 ? (
        <View>
          <Titre>{tx.aVenir}</Titre>
          {elements.map((l, i) => (
            <Apparition key={l.cle} cle={cascade} rang={rang + i}>
              <Appui onPress={() => ouvrir(l)} accessibilityRole="button" accessibilityLabel={`${l.titre}. ${detail(l)}`} className="mx-4 mb-2 min-h-[72px] flex-row items-center gap-3 rounded-petit bg-cellule p-3">
                <TuileDate iso={l.date} langue={langue} accent={l.type === 'examen'} />
                <View className="flex-1">
                  <Text className="font-demi text-base text-lettre" numberOfLines={2}>{l.titre}</Text>
                  <Text className="mt-0.5 font-texte text-sm text-lettre-attenuee" numberOfLines={2}>{detail(l)}</Text>
                </View>
                <Icone de={ChevronRight} taille={18} couleur={couleurs.lettreAttenuee} />
              </Appui>
            </Apparition>
          ))}
        </View>
      ) : null}

      {annonces.length > 0 ? (
        <View>
          <Titre
            action={(
              <Appui onPress={() => router.push('/alertes')} accessibilityRole="link" className="min-h-[32px] justify-center">
                <Text className="font-demi text-sm text-accent">{tx.toutVoir}</Text>
              </Appui>
            )}
          >
            {tx.annonces}
          </Titre>
          {annonces.map((a, i) => (
            <Apparition key={a.id} cle={cascade} rang={rang + elements.length + i}>
              <Appui onPress={() => router.push(`/annonce/${a.id}`)} accessibilityRole="button" accessibilityLabel={`${a.titre}${a.lu_le ? '' : `. ${tx.nonLue}`}`} className="mx-4 mb-2 min-h-[64px] flex-row items-center gap-3 rounded-petit bg-cellule p-3">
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
        </View>
      ) : null}
    </View>
  );
}
