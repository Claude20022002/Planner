// Rôle : ouvrir une passation d'un quiz prêt (MOB-16 lot 6) : la raison si le quiz n'est pas prêt, la fermeture, puis la classe.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Choix from '../../formulaire/Choix';
import { phraseRefus } from '../../refus/phrase';
import Appui from '../../ui/Appui';
import { ouvrirPassation } from './api';
import { compte } from './compte';
import { DELAIS_FERMETURE, estRefusRelecture, etatOuverture, fermetureDans } from './passation';

/** `classes` : les couples cours et groupe de l'enseignant ; `onOuverte(session)` reçoit la passation créée. */
export default function OuvrirPassation({ quiz, classes, onOuverte, onRefusRelecture }) {
  const { t } = useTranslation();
  const [delai, setDelai] = useState('aucun');
  const [envoi, setEnvoi] = useState(false);
  const [refus, setRefus] = useState('');
  const etat = etatOuverture(quiz);

  if (!etat.pret) {
    const phrase = etat.motif === 'relire' ? compte(t, 'app.quizProf.nonPret.relire', etat.nombre) : t(`app.quizProf.nonPret.${etat.motif}`);
    return (
      <Text className="mx-4 mb-3 font-texte text-sm text-lettre" accessibilityLiveRegion="polite">
        {phrase}
      </Text>
    );
  }

  const ouvrir = async (classe) => {
    setRefus('');
    setEnvoi(true);
    try {
      const heures = delai === 'aucun' ? null : Number(delai);
      onOuverte(await ouvrirPassation(quiz.id_questionnaire, { idGroupe: classe.id_groupe, fermeture: fermetureDans(heures) }));
    } catch (e) {
      // Une question de l'IA non relue ailleurs (le site) : le quiz se relit
      if (estRefusRelecture(e)) onRefusRelecture?.();
      setRefus(phraseRefus(t, e, 'app.quizProf.ouvrirEchec'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <View className="mx-4 mb-3 gap-3 rounded-carte bg-cellule p-4">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{t('app.quizProf.ouvrir')}</Text>
      <Choix
        libelle={t('app.quizProf.fermeture')}
        options={DELAIS_FERMETURE.map((h) => ({ id: h === null ? 'aucun' : String(h), nom: t(`app.quizProf.delais.${h === null ? 'aucun' : h}`) }))}
        valeur={delai}
        onChoisir={setDelai}
      />
      <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.choisirGroupe')}</Text>
      {!classes.length ? <Text className="font-texte text-sm text-lettre">{t('app.quizProf.aucuneClasse')}</Text> : null}
      {classes.map((c) => (
        <Appui
          key={`${c.id_cours}-${c.id_groupe}`}
          onPress={() => ouvrir(c)}
          disabled={envoi}
          accessibilityRole="button"
          accessibilityLabel={`${t('app.quizProf.ouvrir')} : ${c.nom_cours}, ${c.nom_groupe}`}
          accessibilityState={{ disabled: envoi, busy: envoi }}
          className="min-h-12 justify-center rounded-petit border border-filet px-4"
        >
          <Text className="font-texte text-base text-lettre">
            {c.nom_cours} · {c.nom_groupe}
          </Text>
        </Appui>
      ))}
      {refus ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
    </View>
  );
}
