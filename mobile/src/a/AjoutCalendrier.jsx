import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import CalendarPlus from 'lucide-react-native/icons/calendar-plus';
import { ajouterAuCalendrier } from '../agenda';
import { useTheme } from '../theme';
import Pilule from './Pilule';
import { ESPACE, useStyleA } from './style';

/**
 * « Ajouter à mon calendrier » sous la bande des jours de Maintenant (A28 du plan mob-version-a.md ;
 * réponse de Whissy du 12 déc.) : abonne le calendrier du téléphone à l'agenda de l'étudiant
 * (agenda.js, la même fonction que dans Réglages). Pendant l'ouverture, la pilule attend ; en
 * échec, une phrase le dit, lue par le lecteur d'écran.
 */
export default function AjoutCalendrier() {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const { textes } = useStyleA();
  const [attente, setAttente] = useState(false);
  const [erreur, setErreur] = useState(false);

  const ajouter = async () => {
    setErreur(false);
    setAttente(true);
    try {
      await ajouterAuCalendrier(couleurs);
    } catch {
      setErreur(true);
    } finally {
      setAttente(false);
    }
  };

  return (
    <View style={styles.bloc}>
      <Pilule variante="secondaire" petite icone={CalendarPlus} libelle={t('app.compte.agendaAjouter')} attente={attente} onPress={ajouter} />
      {erreur ? (
        <Text style={textes.attenue} accessibilityLiveRegion="polite">
          {t('app.compte.agendaErreur')}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: 'flex-start', gap: ESPACE.xs },
});
