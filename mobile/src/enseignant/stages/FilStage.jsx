// Rôle : le fil entre le référent et l'étudiant d'un stage (MOB-23, lot 3) : les derniers messages d'abord, les précédents à la demande, puis le champ tant que le serveur laisse écrire.
import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { jourEtHeure } from '../../quand';
import Appui from '../../ui/Appui';
import { annoncer } from '../../ui/annoncer';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import { chargerFinDuFil, chargerPageFil, fusionnerMessages } from './api';
import EcrireMessage from './EcrireMessage';

const DATE = { day: 'numeric', month: 'short', year: 'numeric' };

export default function FilStage({ id, sujet }) {
  const { t, i18n } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const [fil, setFil] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [recu, setRecu] = useState('');
  const [suiteEchec, setSuiteEchec] = useState(false);
  const numero = useRef(0);

  const charger = useCallback(async () => {
    const ici = ++numero.current;
    try {
      const lu = await chargerFinDuFil(id);
      if (ici !== numero.current) return;
      setFil(lu);
      setLecture(null);
    } catch (e) {
      if (ici !== numero.current) return;
      const etat = classerLecture(e);
      // Le stage n'est plus confié : rien de l'étudiant ne reste à l'écran
      if (etat === 'introuvable') setFil(null);
      setLecture(etat);
    }
  }, [id]);
  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const precedents = async () => {
    setSuiteEchec(false);
    try {
      const page = await chargerPageFil(id, fil.page - 1);
      setFil((f) => ({ ...f, page: page.page, messages: fusionnerMessages(f.messages, page.messages) }));
    } catch {
      setSuiteEchec(true);
    }
  };

  const envoye = (message) => {
    setFil((f) => ({ ...f, messages: fusionnerMessages(f.messages, [message]) }));
    setRecu(tx('envoye'));
    annoncer(tx('envoye'));
  };
  const refuse = (cle) => {
    setRecu('');
    if (cle !== 'nonConfie') return;
    setFil(null);
    setLecture('introuvable');
  };

  if (lecture === 'introuvable') return <EtatLecture etat="introuvable" phrase={tx('nonConfie')} />;
  if (!fil) return <EtatLecture etat={lecture} phrase={tx('filEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={charger} />;
  return (
    <View className="gap-4 px-4">
      {fil.page > 1 ? (
        <Appui onPress={precedents} accessibilityRole="button" accessibilityLabel={tx('precedents')} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{tx('precedents')}</Text>
        </Appui>
      ) : null}
      {suiteEchec ? <Text className="font-texte text-sm text-lettre" accessibilityRole="alert">{tx('filEchec')}</Text> : null}
      {!fil.messages.length ? <Text className="font-texte text-base leading-6 text-lettre">{tx('filVide')}</Text> : null}
      {fil.messages.map((m) => (
        <View key={m.id} accessible className="gap-1 rounded-petit bg-cellule p-4">
          <Text className="font-texte text-sm text-lettre-attenuee">{[tx(`auteurs.${m.role}`), jourEtHeure(m.date, i18n.language, DATE)].filter(Boolean).join(', ')}</Text>
          <Text className="font-texte text-base leading-6 text-lettre">{m.texte}</Text>
        </View>
      ))}
      {recu ? <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {fil.lectureSeule ? (
        <Text className="font-texte text-base leading-6 text-lettre">{tx('filClos')}</Text>
      ) : (
        <EcrireMessage id={id} amorce={sujet ? tx(`sujets.${sujet}`) : ''} onEnvoye={envoye} onRefus={refuse} />
      )}
    </View>
  );
}
