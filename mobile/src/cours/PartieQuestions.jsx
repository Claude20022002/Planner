// Rôle : partie « Questions » d'un cours : une entrée par classe dont les questions sont ouvertes, vers les écrans de COU-04 (non modifiés).
import { View } from 'react-native';
import MessagesSquare from 'lucide-react-native/icons/messages-square';
import LigneMenu from '../ui/LigneMenu';

/** Les classes du cours dont l'école a ouvert les questions (`questions_actives`) */
export const classesAvecQuestions = (cours) => (cours?.classes ?? []).filter((c) => c.questions_actives);

export default function PartieQuestions({ cours, tx, onOuvrir }) {
  const classes = classesAvecQuestions(cours);
  const plusieurs = classes.length > 1;
  return (
    <View className="gap-3 px-4 pt-4">
      {classes.map((c) => (
        <LigneMenu
          key={c.id_groupe}
          icone={MessagesSquare}
          titre={tx.questions.titre}
          aide={plusieurs ? tx.questions.aideGroupe.replace('{{groupe}}', c.nom_groupe) : tx.questions.aide}
          onPress={() => onOuvrir(c)}
        />
      ))}
    </View>
  );
}
