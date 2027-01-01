// Rôle : feuille du descriptif d'un support : ce que les étudiants lisent sous le titre, facultatif.
import { useState } from 'react';
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import Defilement from '../../verre/Defilement';
import Feuille from '../../verre/Feuille';
import { DESCRIPTIF_MAX } from './lotDepot';

/** Une balise serait refusée par le serveur : autant le dire pendant la saisie. */
const BALISE = /<(?:\/?[a-z]|[!?])/i;

export default function SaisieDescriptif({ nom, valeur, fermer, enregistrer }) {
  const { t } = useTranslation();
  const [texte, setTexte] = useState(valeur ?? '');
  const [erreur, setErreur] = useState('');

  const valider = () => {
    if (BALISE.test(texte)) {
      setErreur(t('app.classes.descriptifBalise'));
      return;
    }
    enregistrer(texte);
    fermer();
  };

  return (
    <Feuille titre={t('app.classes.descriptif')} fermer={fermer} clavier style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Text className="font-texte text-base text-lettre">{nom}</Text>
        <ChampTexte
          libelle={t('app.classes.descriptifLibelle')}
          aide={t('app.classes.descriptifAide')}
          erreur={erreur}
          value={texte}
          onChangeText={(suite) => { setTexte(suite); if (erreur) setErreur(''); }}
          maxLength={DESCRIPTIF_MAX}
          multiline
          court
          compteur
        />
        <BoutonEnvoi titre={t('app.classes.enregistrerDescriptif')} onPress={valider} />
      </Defilement>
    </Feuille>
  );
}
