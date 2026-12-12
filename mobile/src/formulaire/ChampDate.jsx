// Rôle : choisir une date dans un calendrier, sans la taper (RI-10) : le champ montre « 3 févr. 2027 », une feuille ouvre le mois.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { toLocalISODate } from '../../../shared/session.js';
import { joursGrilleMois } from '../semaine/mois';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';
import Feuille from '../verre/Feuille';
import { Libelle, SousChamp } from './ChampTexte';

/** « 2027-02-03 » en date locale ; rien d'autre n'est lu */
export const dateDe = (iso) => {
  const lu = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  return lu ? new Date(Number(lu[1]), Number(lu[2]) - 1, Number(lu[3])) : null;
};

const locale = (langue) => (langue === 'en' ? 'en-GB' : 'fr-FR');
export const dateEcrite = (iso, langue) => dateDe(iso)?.toLocaleDateString(locale(langue), { day: 'numeric', month: 'short', year: 'numeric' }) ?? '';

const Fleche = ({ icone, libelle, onPress }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} style={{ width: 48, height: 48 }} className="items-center justify-center">
    <Icone de={icone} taille={24} />
  </Appui>
);

function Calendrier({ valeur, min, depart, choisir }) {
  const { t, i18n } = useTranslation();
  const langue = locale(i18n.language);
  const [mois, setMois] = useState(() => {
    const d = dateDe(valeur) ?? dateDe(depart) ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const jours = joursGrilleMois(mois);
  const avancer = (n) => setMois((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  return (
    <View className="px-1.5 pb-2 pt-2">
      <View className="flex-row items-center">
        <Fleche icone={ChevronLeft} libelle={t('app.semaine.moisPrecedent')} onPress={() => avancer(-1)} />
        <Text className="flex-1 text-center font-demi text-base text-lettre" accessibilityRole="header" accessibilityLiveRegion="polite">{mois.toLocaleDateString(langue, { month: 'long', year: 'numeric' })}</Text>
        <Fleche icone={ChevronRight} libelle={t('app.semaine.moisSuivant')} onPress={() => avancer(1)} />
      </View>
      <View className="flex-row" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {jours.slice(0, 7).map((j, i) => <Text key={i} className="flex-1 py-2 text-center font-demi text-sm text-lettre-attenuee" maxFontSizeMultiplier={1.2}>{j.toLocaleDateString(langue, { weekday: 'narrow' })}</Text>)}
      </View>
      {Array.from({ length: 6 }, (_, rang) => (
        <View key={rang} className="flex-row">
          {jours.slice(rang * 7, rang * 7 + 7).map((j) => {
            const iso = toLocalISODate(j);
            const choisi = iso === valeur;
            const hors = j.getMonth() !== mois.getMonth();
            const interdit = Boolean(min) && iso < min;
            // Les jours des mois voisins ne se montrent pas : chaque date n'a qu'une place
            if (hors) return <View key={iso} className="flex-1" style={{ height: 44 }} />;
            return (
              <Appui
                key={iso}
                exterieur="flex-1"
                onPress={() => choisir(iso)}
                disabled={interdit}
                accessibilityRole="button"
                accessibilityState={{ selected: choisi, disabled: interdit }}
                accessibilityLabel={j.toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                style={{ height: 44 }}
                className={`items-center justify-center rounded-pilule ${choisi ? 'bg-accent' : ''}`}
              >
                <Text className={`text-base ${choisi ? 'font-gras text-sur-accent' : interdit ? 'font-texte text-lettre-attenuee line-through' : 'font-texte text-lettre'}`} style={{ fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.2}>{j.getDate()}</Text>
              </Appui>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** `min` : première date permise (la fin ne précède pas le début) ; `depart` : mois ouvert quand rien n'est choisi */
export default function ChampDate({ libelle, aide, valeur, onChoisir, min, depart, erreur, surPlace }) {
  const { t, i18n } = useTranslation();
  const { couleurs } = useTheme();
  const [ouvert, setOuvert] = useState(false);
  const ecrite = dateEcrite(valeur, i18n.language);
  return (
    <View className="gap-1.5" onLayout={surPlace}>
      <Libelle>{libelle}</Libelle>
      <Appui
        onPress={() => setOuvert(true)}
        accessibilityRole="button"
        accessibilityLabel={`${libelle}, ${ecrite || t('app.formulaire.choisirDate')}`}
        accessibilityHint={erreur || aide}
        className={`min-h-12 flex-row items-center gap-2 rounded-commande border bg-cellule px-3 ${erreur ? 'border-annule' : 'border-filet'}`}
      >
        <Text className={`flex-1 font-texte text-base ${ecrite ? 'text-lettre' : 'text-lettre-attenuee'}`}>{ecrite || t('app.formulaire.choisirDate')}</Text>
        <Icone de={CalendarDays} taille={20} couleur={couleurs.lettreAttenuee} />
      </Appui>
      <SousChamp aide={aide} erreur={erreur} />
      {ouvert ? (
        <Feuille fermer={() => setOuvert(false)}>
          <Text className="px-4 pt-3 font-demi text-lg text-lettre" accessibilityRole="header">{libelle}</Text>
          <Calendrier valeur={valeur} min={min} depart={depart ?? min} choisir={(iso) => { onChoisir(iso); setOuvert(false); }} />
        </Feuille>
      ) : null}
    </View>
  );
}
