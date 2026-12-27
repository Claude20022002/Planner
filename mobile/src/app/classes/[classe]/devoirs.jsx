// Rôle : écran Devoirs d'une classe de l'enseignant (MOB-25, lot A), derrière DEVOIRS_FICHIER_ACTIFS ; éteint, l'adresse revient à la page de la classe. `?ecrire=1` : arrivée par « Créer », le formulaire est ouvert.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../shared/fonctions.js';
import EcranClasse, { nomClasse } from '../../../classes/EcranClasse';
import { useClasse } from '../../../classes/useClasse';
import PartieDevoirs from '../../../enseignant/devoirs/PartieDevoirs';

export default function DevoirsDeLaClasse() {
  const { classe } = useLocalSearchParams();
  return DEVOIRS_FICHIER_ACTIFS ? <EcranDevoirs /> : <Redirect href={`/classes/${classe}`} />;
}

function EcranDevoirs() {
  const { t } = useTranslation();
  const { ecrire } = useLocalSearchParams();
  const classe = useClasse();
  return (
    <EcranClasse titre={t('app.devoirsEnseignant.partie')} sousTitre={nomClasse(classe.espace)} classe={classe} retour={`/classes/${classe.cle}`}>
      <PartieDevoirs idCours={classe.idCours} idGroupe={classe.idGroupe} nomGroupe={classe.espace?.classe?.nom_groupe} ouvertAuDepart={ecrire === '1'} />
    </EcranClasse>
  );
}
