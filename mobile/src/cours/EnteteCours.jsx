// Rôle : en-tête d'un cours (MOB-22, C2) : enseignants, prochaine séance, nombre de supports et de questions.
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';
import { dateLongue } from '../etudes/format';
import { heure } from '../quand';
import { nomsEnseignants } from './ficheCours';
import { Squelette } from '../ui/Squelette';

const remplir = (modele, valeurs) => Object.entries(valeurs).reduce((t, [k, v]) => t.replace(`{{${k}}}`, v), modele);

export default function EnteteCours({ cours, documents, langue, tx, onAPropos, chargement }) {
  if (chargement && !cours?.enseignants) {
    return (
      <View className="gap-2 px-4 pb-2">
        <Squelette className="h-4 w-2/5" />
        <Squelette className="h-4 w-3/5" />
      </View>
    );
  }
  const noms = nomsEnseignants(cours?.enseignants).join(', ');
  const seance = cours?.prochaine_seance;
  const jour = seance?.date ? dateLongue(seance.date, langue) : '';
  const horaire = seance?.heure_debut ? heure(seance.heure_debut, langue) : '';
  const ligneSeance = seance
    ? remplir(seance.salle ? tx.entete.seance : tx.entete.seanceSansSalle, { jour, heure: horaire, salle: seance.salle || '' })
    : '';
  const nbSupports = documents ?? 0;
  const nbQuestions = (cours?.classes ?? []).filter((c) => c.questions_actives).length;
  const supports = remplir(nbSupports > 1 ? tx.entete.supportsPluriel : tx.entete.supports, { nombre: String(nbSupports) });
  const questions = nbQuestions
    ? remplir(nbQuestions > 1 ? tx.entete.questionsPluriel : tx.entete.questions, { nombre: String(nbQuestions) })
    : '';
  return (
    <View className="gap-1 px-4 pb-2">
      {noms ? (
        <Appui onPress={onAPropos} accessibilityRole="button" accessibilityLabel={noms} className="min-h-12 justify-center">
          <Text className="font-demi text-base text-accent">{noms}</Text>
        </Appui>
      ) : null}
      {ligneSeance ? <Text className="font-texte text-sm text-lettre-attenuee">{ligneSeance}</Text> : null}
      <Text className="font-texte text-sm text-lettre-attenuee">{[supports, questions].filter(Boolean).join(' · ')}</Text>
    </View>
  );
}
