// Rôle : une question de la classe, côté enseignant (MOB-16, lot 4) : la question, la réponse publiée, ou « Répondre » ;
// le reçu après publication, le fil relu ; « accès perdu » sur 403 ou 404. Adresse : `/classes/question?classe=<cours>-<groupe>&fil=<id>`.
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Ecran from '../../board/Ecran';
import { classerLectureClasse } from '../../classes/lecture';
import Repondre from '../../enseignant/questions/Repondre';
import { chargerFil } from '../../questions/api';
import { idValide, libelleAuteur, libelleEtat, lireClasse, parametre } from '../../questions/logique';
import { textesQuestions } from '../../questions/textes';
import Appui from '../../ui/Appui';
import BoutonEntete from '../../ui/BoutonEntete';
import EtatLecture from '../../ui/EtatLecture';
import { annoncer } from '../../ui/annoncer';

export default function QuestionDeLaClasse() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesQuestions(i18n.language).questions;
  const params = useLocalSearchParams();
  const classe = lireClasse(parametre(params.classe));
  const idQuestion = parametre(params.fil);
  const valide = Boolean(classe) && idValide(idQuestion);
  const [fil, setFil] = useState(null);
  const [lecture, setLecture] = useState(valide ? null : 'introuvable');
  const [redaction, setRedaction] = useState(false);
  const [conflit, setConflit] = useState(false);
  const [recu, setRecu] = useState('');
  const [essai, setEssai] = useState(0);
  const idCours = classe?.idCours;
  const idGroupe = classe?.idGroupe;

  // Lecture du fil ; une réponse arrivée après un changement de fil ou un démontage est ignorée
  useEffect(() => {
    if (!valide) return undefined;
    let fini = false;
    chargerFil(idCours, idGroupe, idQuestion).then(
      (lu) => { if (!fini) { setFil(lu); setLecture(null); } },
      (erreur) => { if (!fini) setLecture(classerLectureClasse(erreur)); },
    );
    return () => { fini = true; };
  }, [valide, idCours, idGroupe, idQuestion, essai]);

  // Pour Repondre : relit le fil, l'affiche et le rend (null si la lecture échoue)
  const relire = async () => {
    try {
      const lu = await chargerFil(idCours, idGroupe, idQuestion);
      setFil(lu);
      return lu;
    } catch {
      return null;
    }
  };

  const publiee = () => {
    const phrase = t('app.questionsClasse.publiee');
    setRedaction(false);
    setConflit(false);
    setRecu(phrase);
    annoncer(phrase);
    relire();
  };

  const retour = <BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/classes'))} />;
  const auteur = (bloc) => libelleAuteur(bloc.auteur, tx);

  return (
    <Ecran titre={fil?.titre ? Array.from(fil.titre).slice(0, 40).join('') : t('app.questionsClasse.partie')} retour={retour} espaces={false}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }}>
        {lecture === 'introuvable' || lecture === 'accesPerdu' ? <EtatLecture etat="introuvable" phrase={t('app.classes.accesPerdu')} /> : null}
        {lecture && lecture !== 'introuvable' && lecture !== 'accesPerdu' ? (
          <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? tx.fil.horsLigne : tx.fil.echec} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => setEssai((n) => n + 1)} />
        ) : null}
        {fil ? (
          <>
            <Text className="font-texte text-sm text-lettre-attenuee">{tx.confidentialite}</Text>
            <View className="gap-2 rounded-carte bg-cellule p-4">
              <Text className="font-texte text-sm text-lettre-attenuee">{[libelleEtat(fil.etat, tx), auteur(fil)].filter(Boolean).join(', ')}</Text>
              <Text className="font-demi text-lg text-lettre">{fil.titre}</Text>
              <Text className="font-texte text-base leading-6 text-lettre">{fil.texte}</Text>
            </View>
            {recu ? <Text className="font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
            {fil.reponse ? (
              <View className="gap-2 rounded-carte bg-cellule p-4">
                <Text className="font-demi text-sm text-lettre-attenuee">{tx.fil.reponse}</Text>
                <Text className="font-texte text-base leading-6 text-lettre">{fil.reponse.texte}</Text>
                <Text className="font-texte text-sm text-lettre-attenuee">{auteur(fil.reponse)}</Text>
              </View>
            ) : null}
            {!fil.reponse && !redaction ? (
              <Appui onPress={() => { setRecu(''); setRedaction(true); }} accessibilityRole="button" accessibilityLabel={t('app.questionsClasse.repondre')} className="min-h-12 items-center justify-center rounded-petit bg-accent px-4">
                <Text className="font-demi text-base text-sur-accent">{t('app.questionsClasse.repondre')}</Text>
              </Appui>
            ) : null}
            {(!fil.reponse && redaction) || conflit ? (
              <Repondre idCours={idCours} idGroupe={idGroupe} idQuestion={idQuestion} onRelire={relire} onPubliee={publiee} onConflit={() => setConflit(true)} />
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </Ecran>
  );
}
