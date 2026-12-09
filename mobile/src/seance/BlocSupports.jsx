// Rôle : bloc « Supports » du détail d'un cours : les trois derniers supports publiés pour la classe, et le lien vers tous.
import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import FileText from 'lucide-react-native/icons/file-text';
import Link from 'lucide-react-native/icons/link';
import { chargerEspaceCours } from '../api/donnees';
import { ouvrirSupport } from '../cours/ouvrirSupport';
import { formatDe, formatTaille } from '../documents/fichiers';
import { useTheme } from '../theme';
import Icone from '../ui/Icone';
import Bloc, { LigneBloc, VideBloc, useBloc } from './Bloc';
import { derniersSupports } from './donnees';

export default function BlocSupports({ classe, nomCours, code }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const [echec, setEchec] = useState(false);
  const charger = useCallback(() => chargerEspaceCours(classe.idCours, classe.idGroupe), [classe.idCours, classe.idGroupe]);
  const { etat, donnees, recharger } = useBloc(charger, Boolean(classe));
  const supports = derniersSupports(donnees);
  const tous = () => router.push({ pathname: '/cours/[classe]', params: { classe: `${classe.idCours}-${classe.idGroupe}`, nom: nomCours ?? '', ligne: code ?? '' } });
  return (
    <Bloc titre={t('app.seance.supports')} etat={etat} recharger={recharger} action={supports.length ? { libelle: t('app.seance.tousSupports'), onPress: tous } : null}>
      {!supports.length ? <VideBloc>{t('app.seance.aucunSupport')}</VideBloc> : null}
      {supports.map((s, i) => {
        const lien = s.type === 'lien';
        const detail = lien ? t('app.bibliotheque.lien') : [formatDe(s.type_mime).format, formatTaille(s.taille)].filter(Boolean).join(' · ');
        return (
          <LigneBloc
            key={s.id_support}
            premiere={i === 0}
            icone={<Icone de={lien ? Link : FileText} taille={20} couleur={couleurs.accent} />}
            titre={s.titre}
            detail={detail}
            onPress={() => {
              setEchec(false);
              ouvrirSupport(router, s, code).catch(() => setEchec(true));
            }}
            accessibilityLabel={[s.titre, detail].filter(Boolean).join(', ')}
          />
        );
      })}
      {echec ? <Text className="text-lettre-attenuee font-texte text-sm px-4 pb-3">{t('app.seance.lienIndisponible')}</Text> : null}
    </Bloc>
  );
}
