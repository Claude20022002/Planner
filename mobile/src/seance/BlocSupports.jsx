// Rôle : bloc « Supports » du détail d'un cours : les trois derniers supports publiés pour la classe, et le lien vers tous.
import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import { chargerEspaceCours } from '../api/donnees';
import { ouvrirSupport } from '../cours/ouvrirSupport';
import { formatDe, formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import Icone from '../ui/Icone';
import EtatLecture from '../ui/EtatLecture';
import Bloc, { LigneBloc, VideBloc, useBloc } from './Bloc';
import { derniersSupports, routeTousSupports } from './donnees';

export default function BlocSupports({ classe, nomCours, code }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const [rate, setRate] = useState(null);
  const rouvrir = (s) => {
    setRate(null);
    ouvrirSupport(router, s, code).catch(() => setRate(s));
  };
  const charger = useCallback(() => chargerEspaceCours(classe.idCours, classe.idGroupe), [classe.idCours, classe.idGroupe]);
  const { etat, donnees, recharger } = useBloc(charger, Boolean(classe));
  const supports = derniersSupports(donnees);
  const tous = () => router.push(routeTousSupports(classe, nomCours, code));
  return (
    <Bloc titre={t('app.seance.supports')} etat={etat} recharger={recharger} action={supports.length ? { libelle: t('app.seance.tousSupports'), onPress: tous } : null}>
      {!supports.length ? <VideBloc>{t('app.seance.aucunSupport')}</VideBloc> : null}
      {supports.map((s, i) => {
        const lien = s.type === 'lien';
        const detail = lien ? t('app.bibliotheque.lien') : [formatDe(s.type_mime).format, formatTaille(s.taille)].filter(Boolean).join(', ');
        return (
          <LigneBloc
            key={s.id_support}
            premiere={i === 0}
            icone={<Icone de={lien ? Link : FileText} taille={20} couleur={couleurs.accent} />}
            titre={s.titre}
            detail={s.description ? `${detail}\n${s.description}` : detail}
            onPress={() => rouvrir(s)}
            accessibilityLabel={[s.titre, detail, s.description].filter(Boolean).join(', ')}
          />
        );
      })}
      {rate ? (
        <EtatLecture compact etat="echec" phrase={t('app.seance.lienIndisponible')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => rouvrir(rate)} />
      ) : null}
    </Bloc>
  );
}
