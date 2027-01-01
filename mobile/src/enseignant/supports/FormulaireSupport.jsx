// Rôle : ajouter un lien à une section et permettre le masquage sur un ancien serveur.
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { publierSupport } from '../../classes/api';
import { cleRefusDepot, deposerLien, reponsePerdue } from '../../classes/depot';
import ChampTexte from '../../formulaire/ChampTexte';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ActionSupport from './ActionSupport';
import DestinationSupport from './DestinationSupport';
import { cleRecu } from './recu';

export default function FormulaireSupport({ idCours, idGroupe, sections, relire, fermer, confirmer }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState('');
  const [url, setUrl] = useState('');
  const [section, setSection] = useState(sections[0]?.id_section ?? null);
  const [refus, setRefus] = useState('');
  const [aMasquer, setAMasquer] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const verrou = useRef(false);

  const nomSection = sections.find((item) => item.id_section === section)?.titre ?? t('app.classes.sectionGenerale');

  const enregistrer = async (publier) => {
    if (verrou.current) return;
    verrou.current = true;
    setEnvoi(true);
    try {
      if (aMasquer) await publierSupport(aMasquer, false);
      else await deposerLien({ idSection: section, idCours, idGroupe, titre, url, publier });
      confirmer(t(cleRecu(publier), { section: nomSection }));
    } catch (erreur) {
      if (erreur?.name === 'BrouillonNonMasque' || aMasquer) {
        setAMasquer(erreur.id_support ?? aMasquer);
        setRefus(t('app.classes.masqueEchoue'));
        relire?.();
      } else if (reponsePerdue(erreur)) {
        setRefus(t('app.classes.lienIncertain'));
        relire?.();
      } else {
        setRefus(t(cleRefusDepot(erreur, 'lien')));
      }
    } finally {
      verrou.current = false;
      setEnvoi(false);
    }
  };

  return (
    <View className="gap-3 px-4">
      {!aMasquer ? (
        <>
          <ChampTexte libelle={t('app.classes.titreLien')} value={titre} onChangeText={setTitre} editable={!envoi} />
          <ChampTexte libelle={t('app.classes.adresseLien')} value={url} onChangeText={setUrl} editable={!envoi} autoCapitalize="none" />
          <DestinationSupport section={section} sections={sections} onChoisir={envoi ? undefined : (item) => setSection(item.id_section)} />
        </>
      ) : null}
      {refus ? <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">{refus}</Text> : null}
      <BoutonEnvoi titre={t(aMasquer ? 'app.classes.masquerLien' : 'app.classes.publierLien')} onPress={() => enregistrer(!aMasquer)} envoi={envoi} />
      {!aMasquer ? <ActionSupport titre={t('app.classes.brouillon')} onPress={() => enregistrer(false)} disabled={envoi} /> : null}
      <ActionSupport titre={t('app.commun.annuler')} onPress={fermer} disabled={envoi} />
    </View>
  );
}
