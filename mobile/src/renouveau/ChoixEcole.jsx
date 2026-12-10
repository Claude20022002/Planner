// Rôle : choix de l'école du renouveau : l'adresse saisie est vérifiée sur le serveur de l'école, puis
// confirmée par l'utilisateur avant que quoi que ce soit d'autre n'y parte. Ce composant appelle les mêmes
// fonctions que l'écran existant (installation.js) et n'en modifie aucune.
import { useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { adopterIdentite } from '../ecole';
import { nommerEcole } from '../i18n';
import { choisirInstallation, domaineDe, normaliserAdresse, verifierInstallation } from '../installation';
import Bouton from './Bouton';
import Champ from './Champ';
import Fiche from './Fiche';
import Texte from './Texte';
import { ESPACES, RAYONS } from './jetons';
import { useTheme } from './Theme';
import { couleurs } from '../../../shared/charte/index.js';

const CLES_ERREUR = { invalide: 'invalide', http: 'http', 'pas-planner': 'pasPlanner', injoignable: 'injoignable', enregistrement: 'enregistrement' };

/** `surChoisie` : appelée une fois l'école enregistrée ; l'écran passe alors au compte. */
export default function ChoixEcole({ surChoisie }) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [adresse, setAdresse] = useState('');
  const [verifiee, setVerifiee] = useState(null);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const tentative = useRef(0);

  const message = (code) => t(`app.installation.erreurs.${CLES_ERREUR[code] ?? 'invalide'}`);

  const verifier = async () => {
    const { origine: saisie, erreur: refus } = normaliserAdresse(adresse);
    if (refus) return setErreur(message(refus === 'vide' ? 'invalide' : refus));
    const numero = ++tentative.current;
    setErreur('');
    setEnvoi(true);
    const resultat = await verifierInstallation(saisie);
    // Une vérification dépassée par une autre est ignorée
    if (numero !== tentative.current) return undefined;
    setEnvoi(false);
    if (resultat.erreur) return setErreur(message(resultat.erreur));
    return setVerifiee({ origine: saisie, ...resultat });
  };

  const utiliser = async () => {
    setEnvoi(true);
    try {
      await choisirInstallation(verifiee.origine);
      nommerEcole(await adopterIdentite(verifiee.identite));
      setErreur('');
      return surChoisie();
    } catch {
      return setErreur(message('enregistrement'));
    } finally {
      setEnvoi(false);
    }
  };

  const erreurTexte = erreur ? <Texte variante="secondaire" teinte={theme.statuts.annule.texte}>{erreur}</Texte> : null;

  if (verifiee) {
    return (
      <View style={{ gap: ESPACES[4] }}>
        <Fiche style={{ alignItems: 'center', gap: ESPACES[3] }}>
          {verifiee.logo ? (
            <View style={{ backgroundColor: couleurs.blanc, borderRadius: RAYONS.fiche, paddingHorizontal: ESPACES[3], paddingVertical: ESPACES[2] }}>
              <Image source={{ uri: verifiee.logo }} style={{ width: 200, height: 44 }} resizeMode="contain" accessibilityIgnoresInvertColors accessibilityLabel={verifiee.nom} />
            </View>
          ) : null}
          <Texte variante="titre" style={{ textAlign: 'center' }}>
            {verifiee.nom}
          </Texte>
          <Texte variante="secondaire" role="lettreDouce">
            {t('app.installation.domaine', { domaine: domaineDe(verifiee.origine) })}
          </Texte>
        </Fiche>
        <Texte variante="secondaire" role="lettreDouce">
          {t('app.installation.confirmerAide')}
        </Texte>
        {erreurTexte}
        <Bouton titre={t('renouveau:connexion.utiliser')} onPress={utiliser} charge={envoi} />
        <Bouton variante="discret" titre={t('renouveau:connexion.modifier')} onPress={() => { setVerifiee(null); setErreur(''); }} />
      </View>
    );
  }

  return (
    <View style={{ gap: ESPACES[4] }}>
      <Champ
        libelle={t('renouveau:connexion.ecole')}
        value={adresse}
        onChangeText={(texte) => { setAdresse(texte); setErreur(''); }}
        placeholder={t('app.installation.exemple')}
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        textContentType="URL"
        maxLength={2048}
        returnKeyType="go"
        onSubmitEditing={verifier}
        editable={!envoi}
      />
      {erreurTexte}
      <Bouton titre={t('renouveau:connexion.ecoleVerifier')} onPress={verifier} charge={envoi} desactive={!adresse.trim()} />
    </View>
  );
}
