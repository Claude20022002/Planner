// Rôle : feuille « Nouvelle section » ou « Modifier la section » (MOB-24, lot C) : titre, nature et objectif, gardés si l'envoi échoue ; une réponse perdue n'est jamais dite « pas enregistrée ».
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { corpsSection, NATURES_SECTION, OBJECTIF_SECTION_MAX, TITRE_SECTION_MAX } from '../../../../shared/cours/section.js';
import { creerSection, modifierSection } from '../../classes/api';
import { reponsePerdue } from '../../classes/depot';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { annoncer } from '../../ui/annoncer';
import ErreurAction from '../../ui/ErreurAction';
import Defilement from '../../verre/Defilement';
import Feuille from '../../verre/Feuille';

/** Réponse perdue : la section a pu être enregistrée. Recommencer une modification est sans effet ; recommencer une création ferait un doublon. */
const clePhrase = (erreur, section) => {
  if (!reponsePerdue(erreur)) return 'app.classes.sectionEchec';
  return section ? 'app.classes.modificationIncertaine' : 'app.classes.creationIncertaine';
};

/** `section` : celle à modifier, ou null pour en créer une dans la classe. `relire()` relit la classe, sans fermer la feuille. */
export default function FeuilleSection({ idCours, idGroupe, section = null, relire, fermer }) {
  const { t } = useTranslation();
  const [titre, setTitre] = useState(section?.titre ?? '');
  const [nature, setNature] = useState(section?.nature ?? null);
  const [objectif, setObjectif] = useState(section?.objectif ?? '');
  const [envoi, setEnvoi] = useState(false);
  const [manque, setManque] = useState('');
  const [echec, setEchec] = useState('');

  const enregistrer = async () => {
    const corps = corpsSection({ titre, nature, objectif });
    if (!corps.titre) {
      setManque(t('app.classes.titreSectionRequis'));
      annoncer(t('app.classes.titreSectionRequis'));
      return;
    }
    setEnvoi(true);
    setEchec('');
    try {
      if (section) await modifierSection(section.id_section, corps);
      else await creerSection(idCours, idGroupe, corps.titre, { nature: corps.nature, objectif: corps.objectif });
    } catch (erreur) {
      setEchec(t(clePhrase(erreur, section)));
      setEnvoi(false);
      // La liste relue montre au prof si sa section est arrivée
      if (!section && reponsePerdue(erreur)) relire?.();
      return;
    }
    annoncer(t('app.classes.sectionEnregistree', { section: corps.titre }));
    fermer();
    relire?.();
  };

  const natures = [{ id: null, nom: t('app.classes.natureAucune') }, ...NATURES_SECTION.map((id) => ({ id, nom: t(`app.classes.natures.${id}`) }))];
  return (
    <Feuille titre={t(section ? 'app.classes.modifierSection' : 'app.classes.nouvelleSection')} fermer={fermer} clavier style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ChampTexte
          libelle={t('app.classes.titreSection')}
          erreur={manque}
          value={titre}
          onChangeText={(texte) => { setTitre(texte); if (manque) setManque(''); }}
          maxLength={TITRE_SECTION_MAX}
        />
        <Choix libelle={t('app.classes.nature')} options={natures} valeur={nature} onChoisir={setNature} />
        <ChampTexte
          libelle={t('app.classes.objectif')}
          aide={t('app.classes.objectifAide')}
          value={objectif}
          onChangeText={setObjectif}
          maxLength={OBJECTIF_SECTION_MAX}
          multiline
          court
          compteur
        />
        {echec ? <ErreurAction>{echec}</ErreurAction> : null}
        <BoutonEnvoi titre={t(section ? 'app.classes.enregistrerSection' : 'app.classes.creerSection')} onPress={enregistrer} envoi={envoi} />
      </Defilement>
    </Feuille>
  );
}
