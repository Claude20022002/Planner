// Rôle : nouveau formulaire à une classe (MOB-23 lot 5, sondage EC-9) : une question, de 2 à 6 choix, une date de fin, contrôlés comme sur le serveur.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import X from 'lucide-react-native/icons/x';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import ListeChoix from '../../formulaire/ListeChoix';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { FINS_PROPOSEES, SONDAGE, creerSondage, finDans, verifier } from './api';

/** `onEnvoye` : appelé quand le serveur a créé le sondage. */
export default function NouveauSondage({ idCours, idGroupe, onEnvoye, onAnnuler }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [question, setQuestion] = useState('');
  const [choix, setChoix] = useState(['', '']);
  const [fin, setFin] = useState('aucune');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const envoyer = async () => {
    const r = verifier({ question, choix, ferme_le: finDans(fin === 'aucune' ? null : Number(fin)) });
    if (r.motif) {
      setErreur(t(`app.formulairesProf.motifs.${r.motif}`));
      return;
    }
    setErreur('');
    setEnvoi(true);
    try {
      await creerSondage(idCours, idGroupe, r.sondage);
      onEnvoye();
    } catch (e) {
      setErreur(phraseRefus(t, e, 'app.formulairesProf.envoiEchec'));
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <View className="mx-4 mb-3 gap-3 rounded-carte bg-cellule p-4">
      <ChampTexte libelle={t('app.formulairesProf.question')} aide={t('app.formulairesProf.questionAide')} value={question} onChangeText={setQuestion} maxLength={SONDAGE.questionMax} multiline />
      {choix.map((c, i) => (
        <View key={i} className="flex-row items-end gap-2">
          <View className="flex-1">
            <ChampTexte libelle={t('app.formulairesProf.choix', { n: i + 1 })} value={c} onChangeText={(v) => setChoix(choix.map((x, j) => (j === i ? v : x)))} maxLength={SONDAGE.libelleMax} />
          </View>
          {choix.length > SONDAGE.choixMin ? (
            <Appui onPress={() => setChoix(choix.filter((_, j) => j !== i))} accessibilityRole="button" accessibilityLabel={t('app.formulairesProf.retirerChoix', { n: i + 1 })} className="min-h-12 min-w-12 items-center justify-center">
              <Icone de={X} taille={20} couleur={couleurs.lettreAttenuee} />
            </Appui>
          ) : null}
        </View>
      ))}
      {choix.length < SONDAGE.choixMax ? (
        <Appui onPress={() => setChoix([...choix, ''])} accessibilityRole="button" className="min-h-12 justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-sm text-accent">{t('app.formulairesProf.ajouterChoix')}</Text>
        </Appui>
      ) : null}
      <ListeChoix libelle={t('app.formulairesProf.fin')} options={FINS_PROPOSEES.map((j) => ({ id: j === null ? 'aucune' : String(j), nom: t(`app.formulairesProf.fins.${j === null ? 'aucune' : j}`) }))} valeur={fin} onChoisir={setFin} />
      <Text className="font-texte text-sm text-lettre-attenuee">{t('app.formulairesProf.envoyerAide')}</Text>
      {erreur ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{erreur}</Text> : null}
      <BoutonEnvoi titre={t('app.formulairesProf.envoyer')} onPress={envoyer} envoi={envoi} />
      <Appui onPress={onAnnuler} accessibilityRole="button" className="min-h-12 items-center justify-center">
        <Text className="font-demi text-sm text-lettre-attenuee">{t('app.formulairesProf.annuler')}</Text>
      </Appui>
    </View>
  );
}
