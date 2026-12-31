// Rôle : tirage au sort d'un étudiant (MOB-30) : le nom en grand, ceux qui restent, et la liste pour écarter ou remettre quelqu'un.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import ChoixClasse from '../../enseignant/outils/ChoixClasse';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { nomComplet } from '../../enseignant/outils/groupes';
import { textesOutils } from '../../enseignant/outils/textes';
import { TOUR_VIDE, basculerAbsent, presents, restants, tirer } from '../../enseignant/outils/tirage';
import useClasseOutils from '../../enseignant/outils/useClasseOutils';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import PiedAction from '../../ui/PiedAction';
import { annoncer } from '../../ui/annoncer';
import { DUREE_MS } from '../../ui/mouvement';

const Bouton = ({ libelle, onPress }) => (
  <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} exterieur="self-center" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
    <Text className="font-demi text-base text-lettre">{libelle}</Text>
  </Appui>
);

export default function Tirage() {
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  const reduire = useReducedMotion();
  const outil = useClasseOutils();
  const [liste, setListe] = useState(false);
  const { eleves = [], tour = TOUR_VIDE, garder } = outil;
  const la = presents(eleves, tour).length;
  const encore = restants(eleves, tour).length;
  const tire = eleves.find((e) => e.id_user === tour.courant);

  const tirerUn = () => {
    const suite = tirer(eleves, tour);
    garder({ tour: suite });
    const choisi = eleves.find((e) => e.id_user === suite.courant);
    if (choisi) annoncer(nomComplet(choisi));
  };
  const basculer = (id) => garder({ tour: basculerAbsent(tour, id) });
  const statut = (id) => {
    if (tour.absents.includes(id)) return tx.absent;
    return tour.passes.includes(id) ? tx.passe : '';
  };
  const action = !tour.passes.length ? tx.tirer : encore ? tx.suivant : tx.nouveauTour;

  return (
    <EcranOutil titre={tx.outils.tirage.titre} pied={eleves.length ? <PiedAction libelle={action} onPress={tirerUn} raison={la ? undefined : tx.tousAbsents} /> : null}>
      <ChoixClasse outil={outil} tx={tx}>
        <View className="min-h-48 items-center justify-center gap-3 px-4">
          {tire ? (
            <Animated.View key={`${tire.id_user}-${tour.passes.length}`} entering={reduire ? undefined : FadeIn.duration(DUREE_MS)}>
              <Text className="text-center font-gras text-3xl text-lettre" accessibilityRole="header">{nomComplet(tire)}</Text>
            </Animated.View>
          ) : <Text className="text-center font-texte text-base leading-6 text-lettre">{tx.pretTirage}</Text>}
          <Text className="text-center font-texte text-sm text-lettre-attenuee">{tx.reste(encore, la)}</Text>
          {tire ? <Bouton libelle={tx.absent} onPress={() => basculer(tire.id_user)} /> : null}
        </View>
        <Bouton libelle={liste ? tx.cacherListe : tx.voirListe} onPress={() => setListe(!liste)} />
        {liste ? (
          <View className="gap-2">
            <Text className="px-4 font-texte text-sm text-lettre-attenuee">{tx.aideListe}</Text>
            <Groupe>
              {eleves.map((e) => {
                const absent = tour.absents.includes(e.id_user);
                return (
                  <Appui key={e.id_user} onPress={() => basculer(e.id_user)} accessibilityRole="switch" accessibilityState={{ checked: !absent }} accessibilityLabel={[nomComplet(e), statut(e.id_user)].filter(Boolean).join('. ')} className="min-h-12 flex-row items-center justify-between gap-3 px-4 py-2">
                    <Text className={`flex-1 font-texte text-base ${absent ? 'text-lettre-attenuee line-through' : 'text-lettre'}`}>{nomComplet(e)}</Text>
                    <Text className="font-texte text-sm text-lettre-attenuee">{statut(e.id_user)}</Text>
                  </Appui>
                );
              })}
            </Groupe>
          </View>
        ) : null}
      </ChoixClasse>
    </EcranOutil>
  );
}
