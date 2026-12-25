// Rôle : d'où l'IA tire le quiz (MOB-23 lot 5, chef, Q5) : un sujet écrit, un support d'une de ses classes ou un fichier du téléphone.
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { chargerEspace, chargerMesClasses } from '../../classes/api';
import Choix from '../../formulaire/Choix';
import { phraseRefus } from '../../refus/phrase';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import { choisirFichierIa, supportsLisibles } from './sourcesFichier';

export const SOURCES = ['sujet', 'support', 'fichier'];

const Ligne = ({ libelle, actif, onPress }) => (
  <Appui onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: actif }} className={`min-h-12 justify-center rounded-petit px-4 py-2 ${actif ? 'bg-accent' : 'border border-filet'}`}>
    <Text className={`font-texte text-base ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{libelle}</Text>
  </Appui>
);

/** `onCible(cible)` : { support } ou { fichier } choisi, ou null tant que rien n'est choisi. */
export default function ChoixSource({ source, onSource, onCible, desactive = false }) {
  const { t } = useTranslation();
  const { couleurs } = useTheme();
  const [classes, setClasses] = useState(null);
  const [classe, setClasse] = useState(null);
  const [supports, setSupports] = useState(null);
  const [choisi, setChoisi] = useState(null);
  const [refus, setRefus] = useState('');

  /** Changer de source oublie le support ou le fichier choisi ; les classes se lisent une fois. */
  const changerSource = (id) => {
    if (desactive || id === source) return;
    setChoisi(null);
    onCible(null);
    setRefus('');
    onSource(id);
    if (id === 'support' && classes === null) chargerMesClasses().then((l) => setClasses(Array.isArray(l) ? l : []), (e) => setRefus(phraseRefus(t, e, 'app.quizProf.echec')));
  };

  const ouvrirClasse = (c) => {
    setClasse(c);
    setSupports(null);
    setChoisi(null);
    onCible(null);
    chargerEspace(c.id_cours, c.id_groupe).then((e) => setSupports(supportsLisibles(e)), (e) => setRefus(phraseRefus(t, e, 'app.quizProf.echec')));
  };

  const prendre = (s) => {
    setChoisi(s.id_support);
    onCible({ support: s });
  };

  const choisirFichier = async () => {
    const f = await choisirFichierIa().catch(() => null);
    if (!f) return;
    setChoisi(f.nom);
    onCible({ fichier: f });
  };

  return (
    <View className="gap-3">
      <Choix libelle={t('app.quizProf.ia.source')} options={SOURCES.map((id) => ({ id, nom: t(`app.quizProf.ia.sources.${id}`) }))} valeur={source} onChoisir={changerSource} />
      {source === 'support' ? (
        <View className="gap-2" accessibilityRole="radiogroup">
          <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.ia.choisirClasse')}</Text>
          {classes === null && !refus ? <ActivityIndicator color={couleurs.accent} /> : null}
          {classes?.length === 0 ? <Text className="font-texte text-sm text-lettre">{t('app.quizProf.aucuneClasse')}</Text> : null}
          {(classes ?? []).map((c) => (
            <Ligne key={`${c.id_cours}-${c.id_groupe}`} libelle={`${c.nom_cours} · ${c.nom_groupe}`} actif={classe === c} onPress={() => ouvrirClasse(c)} />
          ))}
          {classe ? <Text className="pt-2 font-texte text-sm text-lettre-attenuee">{t('app.quizProf.ia.choisirSupport')}</Text> : null}
          {classe && supports === null && !refus ? <ActivityIndicator color={couleurs.accent} /> : null}
          {supports?.length === 0 ? <Text className="font-texte text-sm text-lettre">{t('app.quizProf.ia.aucunSupport')}</Text> : null}
          {(supports ?? []).map((s) => (
            <Ligne key={s.id_support} libelle={s.section ? `${s.titre} · ${s.section}` : s.titre} actif={choisi === s.id_support} onPress={() => prendre(s)} />
          ))}
        </View>
      ) : null}
      {source === 'fichier' ? (
        <View className="gap-2">
          <Appui onPress={choisirFichier} accessibilityRole="button" className="min-h-12 justify-center rounded-petit border border-filet px-4">
            <Text className="font-demi text-base text-accent">{choisi ? t('app.quizProf.ia.autreFichier') : t('app.quizProf.ia.choisirFichier')}</Text>
          </Appui>
          {choisi ? <Text className="font-texte text-sm text-lettre">{choisi}</Text> : null}
          <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.ia.formats')}</Text>
        </View>
      ) : null}
      {source !== 'sujet' ? <Text className="font-texte text-sm text-lettre-attenuee">{t('app.quizProf.ia.envoiSupport')}</Text> : null}
      {refus ? <Text className="font-texte text-sm text-lettre" accessibilityLiveRegion="polite">{refus}</Text> : null}
    </View>
  );
}
