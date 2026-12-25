// Rôle : onglet À propos d'un cours (MOB-22, C3) : une carte par enseignant, copie hors ligne.
import { Text, View } from 'react-native';
import CarteEnseignant from './CarteEnseignant';
import { SqueletteListe } from '../ui/Squelette';

export default function PartieAPropos({ enseignants, seances, tx, langue, chargement, idCours, horsLigne }) {
  if (chargement && !(enseignants ?? []).length) {
    return (
      <View className="px-4 pt-4">
        <SqueletteListe nombre={1} />
      </View>
    );
  }
  return (
    <View className="gap-3 px-4 pt-4">
      {(enseignants ?? []).map((e) => (
        <CarteEnseignant key={e.id_user} enseignant={e} seances={seances} tx={tx.aPropos} langue={langue} idCours={idCours} horsLigne={horsLigne} />
      ))}
      {!(enseignants ?? []).length ? <Text className="font-texte text-base text-lettre">{tx.aPropos.aucunEnseignant}</Text> : null}
    </View>
  );
}
