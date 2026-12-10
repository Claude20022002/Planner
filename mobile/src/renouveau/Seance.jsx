// Rôle : gabarit unique de séance du renouveau : l'heure à gauche en chiffres tabulaires, la matière en gras,
// la salle et le type en étiquettes neutres, l'état en étiquette colorée. Le même gabarit sert au tableau de
// bord, à la semaine et à la galerie : une séance n'a jamais deux apparences (RI-10).
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Etiquette from './Etiquette';
import Fiche from './Fiche';
import Texte from './Texte';
import { ESPACES, HAUTEURS } from './jetons';

const LARGEUR_HEURE = 56;

/**
 * `seance` : { startLabel, endLabel, course, room, courseType, status } ; `surAppui` : la fiche devient une
 * zone touchable qui rend la séance.
 */
export default function Seance({ seance, surAppui, style }) {
  const { t } = useTranslation();
  const statut = seance.status ?? 'planifie';
  const salle = seance.room ? t('renouveau:commun.salle', { salle: seance.room }) : null;
  const etat = t(`status.${statut}`);
  const nom = surAppui ? `${seance.startLabel} ${seance.course}${salle ? `, ${salle}` : ''}, ${etat}` : undefined;
  return (
    <Fiche
      appuyer={surAppui ? () => surAppui(seance) : undefined}
      accessibilityRole={surAppui ? 'button' : undefined}
      accessibilityLabel={nom}
      style={[{ minHeight: HAUTEURS.ligneSeance, flexDirection: 'row', gap: ESPACES[3] }, style]}
    >
      <View style={{ width: LARGEUR_HEURE, gap: ESPACES[1] }}>
        <Texte variante="heure">{seance.startLabel}</Texte>
        <Texte variante="legende" role="lettreDouce">
          {seance.endLabel}
        </Texte>
      </View>
      <View style={{ flex: 1, gap: ESPACES[2] }}>
        <Texte variante="intertitre" numberOfLines={2}>
          {seance.course}
        </Texte>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: ESPACES[2] }}>
          {salle ? <Etiquette texte={salle} /> : null}
          {seance.courseType ? <Etiquette texte={seance.courseType} /> : null}
          <Etiquette statut={statut} texte={etat} />
        </View>
      </View>
    </Fiche>
  );
}
