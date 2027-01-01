// Rôle : onglet Supports d'une classe, avec dépôt de fichiers, ajout de liens et gestion des sections.
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { creerSection, TITRES_SECTIONS } from './api';
import ActionSupport from '../enseignant/supports/ActionSupport';
import CopieSections from '../enseignant/supports/CopieSections';
import FeuilleSection from '../enseignant/supports/FeuilleSection';
import FormulaireSupport from '../enseignant/supports/FormulaireSupport';
import ListeSupports from '../enseignant/supports/ListeSupports';
import LotSupports from '../enseignant/supports/LotSupports';
import useLotSupports from '../enseignant/supports/useLotSupports';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import EnvoiReussi from '../ui/EnvoiReussi';
import EtatLecture from '../ui/EtatLecture';

export default function PartieSupportsEnseignant(props) {
  return <SupportsDeLaClasse key={`${props.idCours}/${props.idGroupe}`} {...props} />;
}

function SupportsDeLaClasse({ idCours, idGroupe, espace, lecture, onReessayer }) {
  const { t } = useTranslation();
  const actions = useLotSupports({ idCours, idGroupe, relire: onReessayer });
  const [lien, setLien] = useState(false);
  const [recu, setRecu] = useState('');
  const [edition, setEdition] = useState(null);
  const [refusSections, setRefusSections] = useState(false);
  const creationEnCours = useRef(false);
  const sections = espace?.sections ?? [];

  const creerTrois = async () => {
    if (creationEnCours.current) return;
    creationEnCours.current = true;
    setRefusSections(false);
    try {
      for (const titre of TITRES_SECTIONS) await creerSection(idCours, idGroupe, titre);
    } catch {
      setRefusSections(true);
    } finally {
      creationEnCours.current = false;
      onReessayer?.();
    }
  };

  return (
    <View className="gap-3 pb-10">
      {lecture ? <EtatLecture etat={lecture} phrase={t('app.classes.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={onReessayer} /> : null}
      {!lecture && !actions.lot && !lien ? (
        <View className="gap-2 px-4">
          {!sections.length ? <Text className="font-texte text-base text-lettre">{t('app.classes.classeSansSection')}</Text> : null}
          <BoutonEnvoi titre={t('app.classes.choisirFichiers')} onPress={() => { setRecu(''); return actions.choisir(sections[0]); }} />
          {actions.erreurChoix ? <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">{t('app.classes.choixFichiersEchec')}</Text> : null}
          <ActionSupport titre={t('app.classes.ajouterLien')} onPress={() => { setRecu(''); setLien(true); }} />
          <ActionSupport titre={t('app.classes.nouvelleSection')} onPress={() => setEdition({ section: null })} />
          {!sections.length ? <ActionSupport titre={t('app.classes.creerSections')} onPress={creerTrois} /> : null}
          {refusSections ? <Text accessibilityLiveRegion="polite" className="font-texte text-sm text-lettre">{t('app.classes.sectionEchec')}</Text> : null}
        </View>
      ) : null}
      {actions.lot ? <LotSupports actions={actions} sections={sections} /> : null}
      {lien ? (
        <FormulaireSupport
          idCours={idCours}
          idGroupe={idGroupe}
          sections={sections}
          relire={onReessayer}
          fermer={() => setLien(false)}
          confirmer={(message) => { setRecu(message); setLien(false); onReessayer?.(); }}
        />
      ) : null}
      {recu ? <View className="px-4"><EnvoiReussi>{recu}</EnvoiReussi></View> : null}
      {!lecture ? <ListeSupports espace={espace} onModifierSection={(s) => setEdition({ section: s })} /> : null}
      {!actions.lot && !lien && sections.length ? <CopieSections idCours={idCours} idGroupe={idGroupe} /> : null}
      {edition ? <FeuilleSection idCours={idCours} idGroupe={idGroupe} section={edition.section} relire={onReessayer} fermer={() => setEdition(null)} /> : null}
    </View>
  );
}
