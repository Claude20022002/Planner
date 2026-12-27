// Rôle : actions rares d'une question (G5-14) : signaler, retirer la sienne. Derrière « Plus » dans l'en-tête, pour laisser la page à la lecture.
import { useState } from 'react';
import { Text, View } from 'react-native';
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical';
import { Message } from '../board/Ecran';
import Appui from '../ui/Appui';
import BoutonEntete from '../ui/BoutonEntete';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import { Filet } from '../ui/Groupe';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';
import { MOTIFS, peutRetirer, peutSignaler } from './logique';

function Action({ libelle, onPress, destructif = false }) {
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={libelle} className="min-h-12 justify-center px-4 py-3">
      <Text className={`font-texte text-base ${destructif ? 'text-annule' : 'text-lettre'}`}>{libelle}</Text>
    </Appui>
  );
}

function ChoixMotif({ tx, envoi, erreur, onEnvoyer }) {
  const [motif, setMotif] = useState(null);
  const ts = tx.fil.signalement;
  return (
    <View className="gap-3 px-4 pt-1">
      <Text className="font-texte text-sm text-lettre-attenuee">{ts.aide}</Text>
      <View className="gap-2" accessibilityRole="radiogroup" accessibilityLabel={ts.titre}>
        {MOTIFS.map((m) => {
          const actif = motif === m;
          return (
            <Appui key={m} onPress={() => setMotif(m)} accessibilityRole="radio" accessibilityLabel={ts.motifs[m]} accessibilityState={{ checked: actif }} className={`min-h-12 flex-row items-center gap-3 rounded-petit border px-4 py-3 ${actif ? 'border-accent' : 'border-bord'}`}>
              <View className={`h-5 w-5 rounded-pilule border-2 ${actif ? 'border-accent bg-accent' : 'border-bord'}`} />
              <Text className="shrink font-texte text-base text-lettre">{ts.motifs[m]}</Text>
            </Appui>
          );
        })}
      </View>
      <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
      <BoutonEnvoi titre={ts.envoyer} envoi={envoi} raison={motif ? '' : ts.choisir} onPress={() => onEnvoyer(motif)} />
    </View>
  );
}

/**
 * `onSignaler(cible, motif)` : promesse, rejetée avec la phrase à montrer ; `onRetirer` : confirme, puis retire.
 * Un contenu déjà signalé n'est plus proposé. Sans action possible, pas de bouton.
 */
export default function MenuFil({ fil, tx, onSignaler, onRetirer }) {
  const [vue, setVue] = useState(null); // null : fermé ; « actions », « question », « reponse » ou « transmis »
  const [signales, setSignales] = useState([]);
  const [envoi, setEnvoi] = useState({ enCours: false, erreur: '' });
  const signalables = ['question', 'reponse'].filter((cible) => peutSignaler(fil, cible) && !signales.includes(cible));
  const retirable = peutRetirer(fil);
  if (!vue && !signalables.length && !retirable) return null;

  const fermer = () => setVue(null);
  const choisir = (cible) => {
    setEnvoi({ enCours: false, erreur: '' });
    setVue(cible);
  };
  const envoyer = async (motif) => {
    setEnvoi({ enCours: true, erreur: '' });
    try {
      await onSignaler(vue, motif);
      setSignales((s) => [...s, vue]);
      setEnvoi({ enCours: false, erreur: '' });
      // Une feuille fermée pendant l'envoi reste fermée
      setVue((v) => (v ? 'transmis' : v));
    } catch (erreur) {
      setEnvoi({ enCours: false, erreur: erreur.message });
    }
  };

  const signalement = vue === 'question' || vue === 'reponse';
  return (
    <>
      <BoutonEntete icone={EllipsisVertical} libelle={tx.fil.plus} onPress={() => setVue('actions')} />
      {vue ? (
        <Feuille titre={signalement ? tx.fil.signalement.titre : tx.fil.plus} fermer={fermer} style={{ maxHeight: '88%' }}>
          <Defilement>
            {vue === 'actions' ? (
              <View>
                {signalables.map((cible, i) => (
                  <View key={cible}>
                    {i > 0 ? <Filet /> : null}
                    <Action libelle={cible === 'question' ? tx.fil.signaler : tx.fil.signalerReponse} onPress={() => choisir(cible)} />
                  </View>
                ))}
                {signalables.length && retirable ? <Filet /> : null}
                {retirable ? <Action libelle={tx.fil.retirer} destructif onPress={() => onRetirer(fermer)} /> : null}
              </View>
            ) : null}
            {signalement ? <ChoixMotif key={vue} tx={tx} envoi={envoi.enCours} erreur={envoi.erreur} onEnvoyer={envoyer} /> : null}
            {vue === 'transmis' ? <View accessibilityLiveRegion="polite"><Message>{tx.fil.signalement.envoye}</Message></View> : null}
          </Defilement>
        </Feuille>
      ) : null}
    </>
  );
}
