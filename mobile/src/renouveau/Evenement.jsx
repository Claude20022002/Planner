// Rôle : ligne d'événement de la semaine du renouveau : vacances, jour férié, stage… Elle prend la place
// d'une ligne de séance dans la journée, avec le même gabarit de fiche (RI-10) : la colonne d'heure reste
// vide quand l'événement n'a pas d'heure, le type est une étiquette, et la date à confirmer est dite.
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatHeure } from '../../../shared/session.js';
import Etiquette from './Etiquette';
import Fiche from './Fiche';
import Texte from './Texte';
import { ICONES } from './icones';
import { ESPACES, HAUTEURS } from './jetons';
import { useTheme } from './Theme';

const LARGEUR_HEURE = 56;
const ICONES_TYPE = { vacances: 'palmier', ferie: 'drapeau', examen: 'ecole', ramadan: 'lune', stage: 'valise', autre: 'coeurCalendrier' };

/**
 * `evenement` : { id, titre, type, date_debut, date_fin, heure_debut, heure_fin, date_confirmee } ;
 * `surAppui` : la fiche devient une zone touchable qui rend l'événement.
 */
export default function Evenement({ evenement, surAppui }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const type = evenement.type || 'autre';
  // Un type que cette proposition ne nomme pas (réunion, formation) est montré comme « autre »
  const typeTexte = t(`renouveau:semaine.types.${type}`, { defaultValue: t('renouveau:semaine.types.autre') });
  const Icone = ICONES[ICONES_TYPE[type]] ?? ICONES.coeurCalendrier;
  const debut = formatHeure(evenement.heure_debut);
  const fin = formatHeure(evenement.heure_fin);
  const aConfirmer = evenement.date_confirmee === false ? t('renouveau:semaine.aConfirmer') : null;
  const nom = surAppui ? [evenement.titre, typeTexte, debut ? `${debut}–${fin}` : null, aConfirmer].filter(Boolean).join(', ') : undefined;
  return (
    <Fiche
      appuyer={surAppui ? () => surAppui(evenement) : undefined}
      accessibilityRole={surAppui ? 'button' : undefined}
      accessibilityLabel={nom}
      style={{ minHeight: HAUTEURS.ligneSeance, flexDirection: 'row', gap: ESPACES[3] }}
    >
      <View style={{ width: LARGEUR_HEURE, gap: ESPACES[1] }}>
        {debut ? <Texte variante="heure">{debut}</Texte> : null}
        {fin ? (
          <Texte variante="legende" role="lettreDouce">
            {fin}
          </Texte>
        ) : null}
      </View>
      <View style={{ flex: 1, gap: ESPACES[2] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: ESPACES[2] }}>
          <Icone size={18} color={theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" />
          <Texte variante="intertitre" numberOfLines={2} style={{ flex: 1 }}>
            {evenement.titre}
          </Texte>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACES[2] }}>
          <Etiquette texte={typeTexte} />
          {aConfirmer ? <Etiquette texte={aConfirmer} /> : null}
        </View>
      </View>
    </Fiche>
  );
}
