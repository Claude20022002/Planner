// Rôle : les supports déposés dans une classe (COU-21, avenant 1) : par date à l'ouverture, ou par section pour gérer les sections. Le dépôt a son écran (EcranDepot).
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { compterSupports, creerSection, TITRES_SECTIONS } from './api';
import ActionSupport from '../enseignant/supports/ActionSupport';
import CopieSections from '../enseignant/supports/CopieSections';
import FeuilleSection from '../enseignant/supports/FeuilleSection';
import ListeParDate from '../enseignant/supports/ListeParDate';
import ListeSupports from '../enseignant/supports/ListeSupports';
import useLecteurs from '../enseignant/supports/useLecteurs';
import Choix from '../formulaire/Choix';
import EnvoiReussi from '../ui/EnvoiReussi';
import EtatLecture from '../ui/EtatLecture';

/** `recu` : la phrase laissée par l'écran de dépôt ; elle ramène au rangement par date, où le dépôt est en haut. */
export default function PartieSupportsEnseignant({ idCours, idGroupe, espace, recu = '', onReessayer }) {
  const { t } = useTranslation();
  const [vue, setVue] = useState('date');
  const [recuVu, setRecuVu] = useState(recu);
  const lecteurs = useLecteurs(espace);

  if (recu !== recuVu) {
    setRecuVu(recu);
    if (recu) setVue('date');
  }

  const vues = [{ id: 'date', nom: t('app.classes.parDate') }, { id: 'section', nom: t('app.classes.parSection') }];
  return (
    <View className="gap-4 pb-10">
      {recu ? <EnvoiReussi classe="px-4">{recu}</EnvoiReussi> : null}
      <View className="px-4"><Choix libelle={t('app.classes.rangement')} options={vues} valeur={vue} onChoisir={setVue} /></View>
      {!compterSupports(espace) ? <EtatLecture etat="vide" phrase={t('app.classes.aucunSupport')} /> : null}
      {vue === 'date' ? <ListeParDate espace={espace} lecteurs={lecteurs} /> : (
        <Sections idCours={idCours} idGroupe={idGroupe} espace={espace} lecteurs={lecteurs} relire={onReessayer} />
      )}
    </View>
  );
}

function Sections({ idCours, idGroupe, espace, lecteurs, relire }) {
  const { t } = useTranslation();
  const [edition, setEdition] = useState(null);
  const [refus, setRefus] = useState(false);
  const creationEnCours = useRef(false);
  const vide = !(espace?.sections ?? []).length;

  const creerTrois = async () => {
    if (creationEnCours.current) return;
    creationEnCours.current = true;
    setRefus(false);
    try {
      for (const titre of TITRES_SECTIONS) await creerSection(idCours, idGroupe, titre);
    } catch {
      setRefus(true);
    } finally {
      creationEnCours.current = false;
      relire?.();
    }
  };

  return (
    <>
      <View className="gap-2 px-4">
        {vide ? <Text className="font-texte text-base text-lettre">{t('app.classes.classeSansSection')}</Text> : null}
        <ActionSupport titre={t('app.classes.nouvelleSection')} onPress={() => setEdition({ section: null })} />
        {vide ? <ActionSupport titre={t('app.classes.creerSections')} onPress={creerTrois} /> : null}
        {refus ? <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">{t('app.classes.sectionEchec')}</Text> : null}
      </View>
      <ListeSupports espace={espace} lecteurs={lecteurs} onModifierSection={(s) => setEdition({ section: s })} />
      {vide ? null : <CopieSections idCours={idCours} idGroupe={idGroupe} />}
      {edition ? <FeuilleSection idCours={idCours} idGroupe={idGroupe} section={edition.section} relire={relire} fermer={() => setEdition(null)} /> : null}
    </>
  );
}
