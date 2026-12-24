// Rôle : partie Fil d'une classe de l'enseignant (MOB-16, lot 1a) : les supports ouverts aux étudiants, des 30 derniers jours, du plus récent au plus ancien ; chacun s'ouvre au toucher.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { aujourdhui } from '../../../shared/dates.js';
import { construireFlux } from '../cours/donneesCours';
import { ouvrirSupport } from '../cours/ouvrirSupport';
import LigneFlux from '../cours/LigneFlux';
import { textesCours } from '../cours/textes';
import EtatLecture, { classerLecture } from '../ui/EtatLecture';
import { espaceOuvert } from './ouverture';

/** `espace` : la réponse de chargerEspace, déjà lue par la fiche ; `maintenant` : pour les tests. */
export default function PartieFil({ espace, maintenant }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesCours(i18n.language);
  const [rate, setRate] = useState(null);
  // Ce que voient les étudiants aujourd'hui : ni brouillon, ni ce qui est programmé ou fermé (support ou section) ; l'enseignant voit le reste dans Supports
  const flux = espace ? construireFlux({ espaces: [espaceOuvert(espace, aujourdhui(maintenant))], documents: [], maintenant }) : [];
  const code = espace?.classe?.code_cours ?? '';

  // Un support qui ne s'ouvre pas (hors ligne, retiré) : le message dit quoi faire, et Réessayer relance (RI-34)
  const ouvrir = (support) => {
    setRate(null);
    ouvrirSupport(router, support, code).catch((erreur) => setRate({ support, etat: classerLecture(erreur) }));
  };

  return (
    <View className="gap-3 px-4 pt-4">
      {rate ? (
        <EtatLecture
          etat={rate.etat === 'horsLigne' ? 'horsLigne' : 'echec'}
          phrase={rate.etat === 'horsLigne' ? tx.supports.horsLigne : tx.supports.indisponible}
          libelleReessayer={t('app.tableau.reessayer')}
          onReessayer={() => ouvrir(rate.support)}
        />
      ) : null}
      {flux.map((e) => <LigneFlux key={e.cle} element={e} tx={tx.flux} langue={i18n.language} onPress={() => ouvrir(e.support)} />)}
      {!flux.length ? <Text className="font-texte text-base leading-6 text-lettre">{t('app.classes.filVide')}</Text> : null}
    </View>
  );
}
