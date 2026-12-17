// Rôle : tuile de calendrier carrée (lot 13p) : le mois abrégé sur un bandeau de la couleur d'état, le jour en gros, une pastille d'état en bas ; décorative, le texte voisin dit la même chose.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { localeEcran } from '../../../shared/dates.js';
import { texteSurAction, useTheme } from '../theme';
import Icone from './Icone';

const TAILLE = 44;
const BANDEAU = 14;
const PASTILLE = 18;

/** Mois abrégé en capitales et numéro du jour d'une date ISO, sans passer par le fuseau du téléphone. */
export const moisEtJour = (dateIso, langue) => {
  const locale = localeEcran(langue);
  const jour = new Date(dateIso + 'T12:00:00Z');
  if (Number.isNaN(jour.getTime())) return null;
  return { mois: jour.toLocaleDateString(locale, { month: 'short', timeZone: 'UTC' }).toLocaleUpperCase(locale), jour: jour.getUTCDate() };
};

/**
 * `couleur` : la couleur d'état ; `pastille` : l'icône Lucide de la pastille ; `fondCarte` : le fond de la carte voisine,
 * pour le liseré de la pastille. Le texte de la tuile ne suit pas la taille du texte : la tuile ne se déforme pas.
 */
export default function TuileDate({ date, couleur, pastille: Pastille, fondCarte }) {
  const { i18n } = useTranslation();
  const { couleurs } = useTheme();
  const parties = moisEtJour(date, i18n.language);
  if (!parties) return null;
  return (
    <View style={{ width: TAILLE, height: TAILLE }} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ width: TAILLE, height: TAILLE, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: couleurs.filet, backgroundColor: couleurs.cellule }}>
        <View style={{ height: BANDEAU, backgroundColor: couleur }} className="items-center justify-center">
          <Text allowFontScaling={false} numberOfLines={1} style={{ fontSize: 9, lineHeight: 11, color: texteSurAction(couleur) }} className="font-demi">{parties.mois}</Text>
        </View>
        <View className="flex-1 items-center justify-center">
          <Text allowFontScaling={false} style={{ fontSize: 18, lineHeight: 22 }} className="font-demi text-lettre">{parties.jour}</Text>
        </View>
      </View>
      {Pastille ? (
        <View
          style={{ position: 'absolute', end: -5, bottom: -5, width: PASTILLE, height: PASTILLE, borderRadius: PASTILLE / 2, backgroundColor: couleur, borderWidth: 2, borderColor: fondCarte }}
          className="items-center justify-center"
        >
          <Icone de={Pastille} taille={10} couleur={texteSurAction(couleur)} epaisseur={2.5} />
        </View>
      ) : null}
    </View>
  );
}
