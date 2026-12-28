// Rôle : copier les sections de la classe vers les autres groupes du prof dans ce module (MOB-24) : un bouton sous les sections et sa feuille ; rien ne s'affiche sans autre groupe.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Check from 'lucide-react-native/icons/check';
import { autresGroupes, GROUPES_COPIE_MAX } from '../../../../shared/cours/section.js';
import { chargerMesClasses, copierSections } from '../../classes/api';
import { reponsePerdue } from '../../classes/depot';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { useTheme } from '../../theme';
import { annoncer } from '../../ui/annoncer';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import Icone from '../../ui/Icone';
import Defilement from '../../verre/Defilement';
import Feuille from '../../verre/Feuille';

function Groupe({ nom, coche, desactive, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} disabled={desactive} accessibilityRole="checkbox" accessibilityState={{ checked: coche, disabled: desactive }} accessibilityLabel={nom} className="min-h-12 flex-row items-center gap-3 py-2">
      <Text className={`flex-1 font-texte text-base ${desactive ? 'text-lettre-attenuee' : 'text-lettre'}`}>{nom}</Text>
      <View className={`h-6 w-6 items-center justify-center rounded-petit border-2 ${coche ? 'border-accent bg-accent' : 'border-lettre-attenuee'}`}>
        {coche ? <Icone de={Check} taille={16} couleur={couleurs.surAccent} /> : null}
      </View>
    </Appui>
  );
}

export default function CopieSections({ idCours, idGroupe }) {
  const { t } = useTranslation();
  // « Mes classes », lues une fois ; un échec ne propose rien
  const [lus, setLus] = useState(null);
  const [ouverte, setOuverte] = useState(false);
  const [choisis, setChoisis] = useState([]);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState('');
  const [bilan, setBilan] = useState('');

  useEffect(() => {
    let vivant = true;
    chargerMesClasses().then((classes) => { if (vivant) setLus(classes); }).catch(() => {});
    return () => { vivant = false; };
  }, []);
  const groupes = autresGroupes(lus, idCours, idGroupe);

  if (!groupes.length) return null;

  const ouvrir = () => { setChoisis([]); setEchec(''); setBilan(''); setOuverte(true); };
  const basculer = (id) => setChoisis((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  const copier = async () => {
    if (!choisis.length) {
      setEchec(t('app.classes.copie.aucunGroupe'));
      return;
    }
    setEnvoi(true);
    setEchec('');
    try {
      const { creees, completees } = await copierSections(idCours, idGroupe, choisis);
      const phrase = creees || completees ? t('app.classes.copie.faite', { creees, completees }) : t('app.classes.copie.rien');
      setBilan(phrase);
      annoncer(phrase);
      setOuverte(false);
    } catch (erreur) {
      // Recommencer après une réponse perdue est sans risque : la copie ne double rien
      setEchec(t(reponsePerdue(erreur) ? 'app.classes.copie.nonConfirmee' : 'app.classes.copie.echec'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <View className="gap-2 px-4">
      <Appui onPress={ouvrir} accessibilityRole="button" accessibilityLabel={t('app.classes.copie.titre')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
        <Text className="font-demi text-base text-lettre">{t('app.classes.copie.titre')}</Text>
      </Appui>
      {bilan ? <Text className="font-texte text-sm leading-5 text-lettre">{bilan}</Text> : null}
      {ouverte ? (
        <Feuille titre={t('app.classes.copie.titre')} fermer={() => setOuverte(false)} style={{ maxHeight: '88%' }}>
          <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}>
            <Text className="font-texte text-base leading-6 text-lettre">{t('app.classes.copie.aide')}</Text>
            <View>
              {groupes.map((g) => {
                const coche = choisis.includes(g.id);
                return <Groupe key={g.id} nom={g.nom} coche={coche} desactive={!coche && choisis.length >= GROUPES_COPIE_MAX} onPress={() => basculer(g.id)} />;
              })}
            </View>
            {echec ? <ErreurAction>{echec}</ErreurAction> : null}
            <BoutonEnvoi titre={t('app.classes.copie.copier')} onPress={copier} envoi={envoi} />
          </Defilement>
        </Feuille>
      ) : null}
    </View>
  );
}
