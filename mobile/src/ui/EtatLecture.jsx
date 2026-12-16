// Rôle : les cinq états de lecture (leçon L3). « Introuvable » seulement quand le serveur a répondu 404.
import { Text, View } from 'react-native';
import { Message } from '../board/Ecran';
import Appui from './Appui';
import { SqueletteListe } from './Squelette';

/** Classe une erreur de lecture. Seul un 404 donne « introuvable ». */
export const classerLecture = (erreur) => {
  if (!erreur) return null;
  const statut = Number(erreur.statut ?? erreur.status);
  if (statut === 404) return 'introuvable';
  if (erreur.code === 'RESEAU' || statut === 0) return 'horsLigne';
  return 'echec';
};

function Phrase({ children, discret, compact }) {
  if (compact) {
    return <Text className={discret ? 'font-texte text-sm text-lettre-attenuee' : 'font-texte text-base leading-6 text-lettre'}>{children}</Text>;
  }
  return <Message discret={discret}>{children}</Message>;
}

function BoutonBord({ libelle, onPress, compact }) {
  return (
    <Appui
      onPress={onPress}
      haptique
      accessibilityRole="button"
      accessibilityLabel={libelle}
      exterieur={compact ? 'self-start' : 'mx-4 self-start'}
      className="min-h-12 items-center justify-center rounded-pilule border border-filet px-4"
    >
      <Text className="font-demi text-base text-lettre">{libelle}</Text>
    </Appui>
  );
}

/**
 * `etat` : chargement, echec, horsLigne, vide, filtre, introuvable.
 * Le hors ligne dit l'heure de la copie (`heure`) ; sans heure, il propose « Réessayer ».
 * « Introuvable » n'a pas de « Réessayer ». `compact` : le bloc a déjà ses marges.
 */
export default function EtatLecture({
  etat,
  phrase,
  heure,
  discret = false,
  compact = false,
  libelleReessayer,
  libelleEffacer,
  libelleChargement,
  action,
  onReessayer,
  onEffacer,
  nombreSquelette = 3,
}) {
  if (etat === 'chargement') {
    return (
      <View className="px-4 pt-2">
        <SqueletteListe nombre={nombreSquelette} libelle={libelleChargement} />
      </View>
    );
  }
  if (!etat) return null;

  const reessayer = onReessayer && libelleReessayer && !(etat === 'horsLigne' && heure) && etat !== 'introuvable' && etat !== 'vide' && etat !== 'filtre';
  return (
    <View className={compact ? 'gap-3 px-4 pb-3' : 'gap-3'}>
      {phrase ? <Phrase discret={discret || etat === 'horsLigne'} compact={compact}>{phrase}</Phrase> : null}
      {reessayer ? <BoutonBord libelle={libelleReessayer} onPress={onReessayer} compact={compact} /> : null}
      {etat === 'filtre' && onEffacer && libelleEffacer ? <BoutonBord libelle={libelleEffacer} onPress={onEffacer} compact={compact} /> : null}
      {action ? <BoutonBord libelle={action.libelle} onPress={action.onPress} compact={compact} /> : null}
    </View>
  );
}
