// Rôle : état du CV sur la fiche du Compte, dépôt si le sélecteur existe, retrait (MOB-22).
import { useState } from 'react';
import { Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { deposerMonCv, lireMaFiche, retirerMonCv } from '../api/ficheCours';
import { cleErreurCv, cvDepuisServeur, dateDepotCv, deposerCvApresAvis, retirerCvPuisRelire } from './cvFiche';
import Appui from '../ui/Appui';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import ProgressionEnvoi from '../ui/ProgressionEnvoi';
import { effacerCopie } from '../fichiers/copies';

const SELECTEUR_PRESENT = typeof DocumentPicker.getDocumentAsync === 'function';

export default function CvCompte({ cv, langue, tx, onCv }) {
  const [erreur, setErreur] = useState('');
  const [recu, setRecu] = useState(''); // CV déposé : la coche ; `succes` : CV retiré, une phrase seule
  const [succes, setSucces] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const depose = Boolean(cv?.depose_le);
  const date = dateDepotCv(cv?.depose_le, langue);

  const deposer = async () => {
    setErreur('');
    setSucces('');
    setRecu('');
    let choix;
    try {
      choix = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true, multiple: false });
    } catch {
      setErreur(tx.erreurs.cvEchec);
      return;
    }
    if (choix?.canceled || !choix?.assets?.[0]) return;
    const asset = choix.assets[0];
    setEnvoi(true);
    try {
      const resultat = await deposerCvApresAvis(
        { uri: asset.uri, octets: asset.size, type: asset.mimeType, nom: asset.name },
        deposerMonCv,
      );
      if (!resultat.ok) {
        setErreur(tx.erreurs[resultat.avis] ?? tx.erreurs.cvInvalide);
        return;
      }
      onCv(resultat.cv);
      setRecu(tx.cvSucces);
    } catch (e) {
      setErreur(tx.erreurs[cleErreurCv(e)] ?? tx.erreurs.cvEchec);
    } finally {
      effacerCopie(asset.uri);
      setEnvoi(false);
    }
  };

  const retirer = async () => {
    setEnvoi(true);
    setErreur('');
    setSucces('');
    setRecu('');
    try {
      const fiche = await retirerCvPuisRelire(retirerMonCv, lireMaFiche);
      onCv(cvDepuisServeur(fiche));
      setSucces(tx.cvRetire);
    } catch (e) {
      setErreur(tx.erreurs[cleErreurCv(e)] ?? tx.erreurs.cvEchec);
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <View className="mt-4 gap-2">
      <Text className="font-demi text-base text-lettre">{tx.cv}</Text>
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.cvAide}</Text>
      <Text className="font-texte text-base text-lettre">{depose ? tx.cvDeposeLe.replace('{{date}}', date) : tx.cvAucun}</Text>
      {SELECTEUR_PRESENT ? (
        <Appui onPress={deposer} disabled={envoi} accessibilityRole="button" accessibilityLabel={depose ? tx.cvRemplacer : tx.cvDeposer} className="min-h-12 justify-center">
          <Text className="font-demi text-base text-accent">{depose ? tx.cvRemplacer : tx.cvDeposer}</Text>
        </Appui>
      ) : (
        <Text className="font-texte text-base text-lettre">{tx.cvDepuisSite}</Text>
      )}
      {depose ? (
        <Appui onPress={retirer} disabled={envoi} accessibilityRole="button" accessibilityLabel={tx.cvRetirer} className="min-h-12 justify-center">
          <Text className="font-demi text-base text-annule">{tx.cvRetirer}</Text>
        </Appui>
      ) : null}
      {erreur ? <ErreurAnnoncee>{erreur}</ErreurAnnoncee> : null}
      <ProgressionEnvoi pourcent={null} recu={recu} />
      {succes ? <Text className="font-texte text-base text-lettre">{succes}</Text> : null}
    </View>
  );
}
