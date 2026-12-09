// Rôle : états communs des écrans Études (hors ligne avec l'heure, squelette, échec avec « Réessayer »).
import { Text, View } from 'react-native';
import Appui from '../ui/Appui';
import { Message } from '../board/Ecran';
import { SqueletteListe } from '../ui/Squelette';
import { heureCourte } from './format';
import { remplir } from './textes';

/** `tx` : les textes de l'écran (chargement, echec, reessayer, horsLigne) */
export default function EtatsEcran({ etat, donnees, tx, langue, onReessayer }) {
  return (
    <>
      {etat.horsLigne && donnees?.misAJour ? (
        <Message discret>{remplir(tx.horsLigne, { heure: heureCourte(donnees.misAJour, langue) })}</Message>
      ) : null}
      {etat.chargement && !donnees ? <SqueletteListe nombre={3} libelle={tx.chargement} /> : null}
      {etat.erreur && !donnees ? (
        <View className="gap-3">
          <Message>{tx.echec}</Message>
          <Appui
            onPress={onReessayer}
            haptique
            accessibilityRole="button"
            accessibilityLabel={tx.reessayer}
            className="self-start bg-accent rounded-pilule px-5 py-3"
          >
            <Text className="text-sur-accent font-demi text-base">{tx.reessayer}</Text>
          </Appui>
        </View>
      ) : null}
    </>
  );
}
