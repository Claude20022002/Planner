// Rôle : ligne d'examen de la semaine du renouveau : l'heure à gauche comme une séance, la matière ou
// l'intitulé en gras, la salle en étiquette, et le mot « Examen » qui dit ce que c'est sans la couleur.
// Rien ne s'ouvre au toucher : l'application existante n'a pas d'écran d'examen.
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

/** `examen` : { id, titre, date, heure_debut, heure_fin, cours: { code, nom } | null, salles: [noms] } */
export default function Examen({ examen }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const debut = formatHeure(examen.heure_debut);
  const fin = formatHeure(examen.heure_fin);
  const salle = (examen.salles ?? []).join(', ');
  const matiere = examen.cours?.nom || examen.titre;
  const nom = [t('renouveau:semaine.types.examen'), matiere, debut ? `${debut}–${fin}` : null, salle || null].filter(Boolean).join(', ');
  return (
    <Fiche accessible accessibilityLabel={nom} style={{ minHeight: HAUTEURS.ligneSeance, flexDirection: 'row', gap: ESPACES[3] }}>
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
          <ICONES.ecole size={18} color={theme.lettreDouce} accessibilityElementsHidden importantForAccessibility="no" />
          <Texte variante="intertitre" numberOfLines={2} style={{ flex: 1 }}>
            {matiere}
          </Texte>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACES[2] }}>
          <Etiquette texte={t('renouveau:semaine.types.examen')} />
          {salle ? <Etiquette texte={t('renouveau:commun.salle', { salle })} /> : null}
        </View>
      </View>
    </Fiche>
  );
}
