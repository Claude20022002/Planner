// Rôle : feuille d'un lien à déposer : son adresse et son titre ; la même sert à corriger un lien refusé.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import { annoncer } from '../../ui/annoncer';
import Defilement from '../../verre/Defilement';
import Feuille from '../../verre/Feuille';
import { adresseComplete } from './adresse';

export default function SaisieLien({ lien, fermer, enregistrer }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState(lien?.titre ?? '');
  const [url, setUrl] = useState(lien?.url ?? '');
  const [erreur, setErreur] = useState('');

  const valider = () => {
    const adresse = adresseComplete(url);
    if (!adresse) {
      setErreur(t('app.classes.lienInvalide'));
      annoncer(t('app.classes.lienInvalide'));
      return;
    }
    enregistrer({ titre: titre.trim(), url: adresse });
    fermer();
  };

  return (
    <Feuille titre={t(lien ? 'app.classes.corrigerLien' : 'app.classes.ajouterLien')} fermer={fermer} clavier style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ChampTexte
          libelle={t('app.classes.adresseLien')}
          aide={t('app.classes.adresseLienAide')}
          erreur={erreur}
          value={url}
          onChangeText={(texte) => { setUrl(texte); if (erreur) setErreur(''); }}
          autoCapitalize="none"
          autoCorrect={false}
          inputMode="url"
          maxLength={2048}
        />
        <ChampTexte libelle={t('app.classes.titreLien')} aide={t('app.classes.titreLienAide')} value={titre} onChangeText={setTitre} maxLength={200} />
        <BoutonEnvoi titre={t(lien ? 'app.classes.enregistrerLien' : 'app.classes.poserLien')} onPress={valider} />
      </Defilement>
    </Feuille>
  );
}
