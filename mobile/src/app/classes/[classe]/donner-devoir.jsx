// Rôle : écran « Donner un devoir » d'une classe de l'enseignant, derrière DEVOIRS_FICHIER_ACTIFS ; le devoir publié, il revient à la liste, qui affiche le reçu.
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import { useClasse } from '../../../classes/useClasse';
import FormulaireDevoir from '../../../enseignant/devoirs/FormulaireDevoir';
import { laisserMessage } from '../../../ui/messageLaisse';

export default function DonnerDevoir() {
  const { classe } = useLocalSearchParams();
  return DEVOIRS_FICHIER_ACTIFS ? <EcranDonner /> : <Redirect href={`/classes/${classe}`} />;
}

function EcranDonner() {
  const { t } = useTranslation();
  const router = useRouter();
  const classe = useClasse();
  const groupe = classe.espace?.classe?.nom_groupe;
  const liste = `/classes/${classe.cle}/devoirs`;
  const publie = ({ sansEnonce, affiche }) => {
    laisserMessage(`devoirs-${classe.cle}`, t(sansEnonce ? 'app.devoirsEnseignant.publieSansEnonce' : 'app.devoirsEnseignant.publie', { groupe: groupe || '' }));
    if (!affiche) return; // l'enseignant est déjà parti pendant l'envoi : rien à refermer
    if (router.canGoBack()) router.back();
    else router.replace(liste);
  };
  return (
    <EcranClasse titre={t('app.devoirsEnseignant.donner')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={liste}>
      <View className="px-4 pb-10">
        <FormulaireDevoir idCours={classe.idCours} idGroupe={classe.idGroupe} nomGroupe={groupe} themes={classe.espace?.sections} onPublie={publie} />
      </View>
    </EcranClasse>
  );
}
