import { useEffect, useState } from 'react';
import { Switch, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import AlarmClock from 'lucide-react-native/icons/alarm-clock';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Choix from './Choix';
import Ligne from './Ligne';
import { DELAIS, REGLAGE_DEFAUT } from './rappels';
import { actualiserRappels, autoriserRappels, ecrireReglageRappel, lireReglageRappel, rappelsDisponibles } from './rappelsTelephone';
import { useStyleA } from './style';

/**
 * Réglage du rappel avant chaque cours, dans Réglages (A27 ; réponses de Whissy du 12 déc.) :
 * un interrupteur, éteint par défaut ; allumé, le choix du délai (5, 10 ou 15 min). L'autorisation
 * des notifications n'est demandée qu'à l'allumage ; refusée, une phrase dit où la donner. Là où
 * les notifications ne sont pas chargées, l'interrupteur est inactif et une phrase le dit.
 * En dessous, une ligne à part pour les rappels avant un examen (A30), éteinte par défaut, avec
 * la même demande d'autorisation.
 */
export default function ReglageRappel() {
  const { t } = useTranslation();
  const { palette, textes } = useStyleA();
  const [reglage, setReglage] = useState(REGLAGE_DEFAUT);
  const [occupe, setOccupe] = useState(false);
  const [refuse, setRefuse] = useState(false);

  useEffect(() => {
    lireReglageRappel().then(setReglage);
  }, []);

  const changer = async (nouveau) => {
    setOccupe(true);
    setRefuse(false);
    try {
      const allume = (nouveau.actif && !reglage.actif) || (nouveau.examens && !reglage.examens);
      if (allume && !(await autoriserRappels())) {
        setRefuse(true);
        return;
      }
      setReglage(nouveau);
      await ecrireReglageRappel(nouveau);
      await actualiserRappels(t);
    } catch {
      setReglage(await lireReglageRappel());
    } finally {
      setOccupe(false);
    }
  };

  const detail = !rappelsDisponibles ? t('a.rappel.indisponible') : reglage.actif ? t('a.rappel.aide', { minutes: reglage.delai }) : t('a.rappel.aideEteint');

  return (
    <>
      <Ligne
        icone={AlarmClock}
        libelle={t('a.rappel.titre')}
        detail={detail}
        fin={
          <Switch
            value={reglage.actif}
            disabled={occupe || !rappelsDisponibles}
            onValueChange={(actif) => changer({ ...reglage, actif })}
            trackColor={{ true: palette.accent, false: palette.filet }}
            accessibilityLabel={t('a.rappel.titre')}
          />
        }
      />
      {refuse ? (
        <Text style={textes.attenue} accessibilityLiveRegion="polite">
          {t('a.rappel.refuse')}
        </Text>
      ) : null}
      {reglage.actif && rappelsDisponibles ? (
        <Choix
          libelle={t('a.rappel.delai')}
          valeur={reglage.delai}
          onChoisir={(delai) => changer({ ...reglage, delai })}
          options={DELAIS.map((d) => ({ valeur: d, libelle: t('a.rappel.minutes', { minutes: d }) }))}
        />
      ) : null}
      <Ligne
        icone={GraduationCap}
        libelle={t('a.rappel.examens')}
        detail={rappelsDisponibles ? t('a.rappel.examensAide') : t('a.rappel.indisponible')}
        fin={
          <Switch
            value={reglage.examens}
            disabled={occupe || !rappelsDisponibles}
            onValueChange={(examens) => changer({ ...reglage, examens })}
            trackColor={{ true: palette.accent, false: palette.filet }}
            accessibilityLabel={t('a.rappel.examens')}
          />
        }
      />
    </>
  );
}
