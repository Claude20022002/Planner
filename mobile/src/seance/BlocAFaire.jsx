// Rôle : bloc « À rendre » du détail d'un cours : devoirs non rendus du cours, puce d'échéance ; suit les interrupteurs des devoirs (D-1, COU-02).
import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import FileUp from 'lucide-react-native/icons/file-up';
import { DEVOIRS_ACTIFS, DEVOIRS_FICHIER_ACTIFS } from '../../../shared/fonctions.js';
import { chargerDevoirs, chargerDevoirsFichier } from '../api/donnees';
import { useTheme } from '../theme';
import Icone from '../ui/Icone';
import Bloc, { LigneBloc, VideBloc, useBloc } from './Bloc';
import { devoirsDuCours, echeance } from './donnees';

const ACTIF = DEVOIRS_ACTIFS || DEVOIRS_FICHIER_ACTIFS;

/** Quiz et devoirs fichier ensemble ; une source coupée ou en échec n'empêche pas l'autre de s'afficher */
const chargerTout = async () => {
  const sources = [DEVOIRS_ACTIFS ? chargerDevoirs() : null, DEVOIRS_FICHIER_ACTIFS ? chargerDevoirsFichier() : null].filter(Boolean);
  const lus = await Promise.allSettled(sources);
  const reussis = lus.filter((r) => r.status === 'fulfilled');
  if (!reussis.length) throw lus[0].reason;
  return reussis.flatMap((r) => r.value);
};

function Puce({ dateLimite }) {
  const { t } = useTranslation();
  const e = echeance(dateLimite);
  const texte = t(`app.seance.${e.cle}`, { count: e.jours });
  return (
    <View className={`rounded-pilule px-3 py-1 ${e.urgent ? 'bg-accent' : 'bg-fond'}`}>
      <Text className={`font-demi text-xs ${e.urgent ? 'text-sur-accent' : 'text-lettre'}`}>{texte}</Text>
    </View>
  );
}

export default function BlocAFaire({ idCours }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { couleurs } = useTheme();
  const charger = useCallback(() => chargerTout(), []);
  const { etat, donnees, recharger } = useBloc(charger, ACTIF && Boolean(idCours));
  const devoirs = donnees ? devoirsDuCours(donnees, idCours) : [];
  return (
    <Bloc titre={t('app.seance.aRendre')} etat={etat} recharger={recharger}>
      {!devoirs.length ? <VideBloc>{t('app.seance.rienARendre')}</VideBloc> : null}
      {devoirs.map((d, i) => {
        const fichier = d.type === 'fichier';
        const e = echeance(d.date_limite);
        return (
          <LigneBloc
            key={`${d.type}-${d.id}`}
            premiere={i === 0}
            icone={<Icone de={fichier ? FileUp : ClipboardList} taille={20} couleur={couleurs.accent} />}
            titre={d.titre}
            // Dépôt d'un fichier depuis le téléphone : plus tard (réponse 36) ; le quiz s'ouvre ici
            detail={fichier ? t('app.seance.depotOrdinateur') : null}
            droite={
              <View className="flex-row items-center gap-1">
                <Puce dateLimite={d.date_limite} />
                {!fichier ? <Icone de={ChevronRight} taille={18} couleur={couleurs.lettreAttenuee} /> : null}
              </View>
            }
            onPress={fichier ? undefined : () => router.push(`/devoir/${encodeURIComponent(d.id)}`)}
            accessibilityLabel={`${d.titre}, ${t(`app.seance.${e.cle}`, { count: e.jours })}`}
          />
        );
      })}
    </Bloc>
  );
}
