// Rôle : absence de l'enseignant sur une période (MOB-23, lot 2, Q4), comme le bouton du site : du, au, motif exigé, effet dit avant l'envoi, reçu avec le nombre de séances touchées ; hors ligne, rien ne part.
import { useRef, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { aujourdhui } from '../../../../shared/dates.js';
import Ecran from '../../board/Ecran';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import { declarerAbsencePeriode } from '../../enseignant/service/api';
import { cleEchec, erreursAbsence, reseauCoupe } from '../../enseignant/service/regles';
import { textesService } from '../../enseignant/service/textes';
import BoutonEntete from '../../ui/BoutonEntete';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';

export default function AbsencePeriode() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const tx = textesService(i18n.language);
  const coupe = reseauCoupe(useNetworkState());
  const [absence, setAbsence] = useState(() => ({ date_debut: aujourdhui(), date_fin: aujourdhui(), motif: '' }));
  const [erreurs, setErreurs] = useState({});
  const [echec, setEchec] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState('');
  const enCours = useRef(false);

  const changer = (champ, cle) => (valeur) => {
    setAbsence((a) => ({ ...a, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [cle]: undefined }));
  };

  const declarer = async () => {
    if (enCours.current) return;
    const trouvees = erreursAbsence(absence);
    setErreurs(trouvees);
    const premiere = Object.values(trouvees)[0];
    if (premiere) {
      annoncer(tx[premiere]);
      return;
    }
    if (coupe) {
      setEchec(tx.horsLigne);
      annoncer(tx.horsLigne);
      return;
    }
    enCours.current = true;
    setEnvoi(true);
    setEchec('');
    try {
      const reponse = await declarerAbsencePeriode({ ...absence, motif: absence.motif.trim() });
      const phrase = tx.absenceEnregistree(Array.isArray(reponse?.seances) ? reponse.seances.length : 0);
      setRecu(phrase);
      annoncer(phrase);
    } catch (erreur) {
      const cle = cleEchec(erreur);
      setEchec(tx[cle]);
      annoncer(tx[cle]);
    } finally {
      enCours.current = false;
      setEnvoi(false);
    }
  };

  const retour = <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => router.back()} />;
  const libelleErreur = (cle) => (cle ? tx[cle] : '');

  return (
    <Ecran titre={tx.declarerAbsence} espaces={false} retour={retour}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingHorizontal: 16, paddingBottom: 24 }}>
        {recu ? (
          <Text className="font-demi text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{recu}</Text>
        ) : (
          <>
            <Text className="font-texte text-base leading-6 text-lettre">{tx.absenceIntro}</Text>
            <ChampDate libelle={tx.depuis} valeur={absence.date_debut} onChoisir={changer('date_debut', 'debut')} erreur={libelleErreur(erreurs.debut)} />
            <ChampDate libelle={tx.jusqua} valeur={absence.date_fin} min={absence.date_debut || undefined} onChoisir={changer('date_fin', 'fin')} erreur={libelleErreur(erreurs.fin)} />
            <ChampTexte libelle={tx.motif} value={absence.motif} onChangeText={changer('motif', 'motif')} erreur={libelleErreur(erreurs.motif)} accessibilityLabel={tx.motif} />
            {echec ? <ErreurAction>{echec}</ErreurAction> : null}
            <BoutonEnvoi titre={tx.declarer} onPress={declarer} envoi={envoi} raison={coupe ? tx.horsLigne : ''} />
          </>
        )}
      </ScrollView>
    </Ecran>
  );
}
