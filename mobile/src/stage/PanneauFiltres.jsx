// Rôle : panneau des filtres d'offres. Une seule action pleine : voir les offres comptées.
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FILTRES_PERIODE, TRIS_OFFRES } from './offres';
import ListeChoix from '../formulaire/ListeChoix';
import Appui from '../ui/Appui';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';

/** Un filtre à un seul choix ne filtre rien : il ne se montre pas */
const Filtre = (props) => (props.options.length < 2 ? null : <ListeChoix {...props} />);

export default function PanneauFiltres({
  visible,
  fermer,
  villes,
  niveaux,
  ville,
  niveau,
  periode,
  tri,
  onVille,
  onNiveau,
  onPeriode,
  onTri,
  onEffacer,
  nombre,
}) {
  const { t } = useTranslation();
  const puces = (ids, cleTexte) => ids.map((id) => ({ id, nom: t(`app.stages.${cleTexte}.${id}`) }));
  const voir = nombre === 1 ? t('app.stages.voirUneOffre') : t('app.stages.voirOffres', { count: nombre });
  return (
    <Feuille visible={visible} titre={t('app.stages.filtres')} fermer={fermer} style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Filtre
          libelle={t('app.stages.ville')}
          options={[{ id: null, nom: t('app.stages.toutesVilles') }, ...villes.map((nom) => ({ id: nom, nom }))]}
          valeur={ville}
          onChoisir={onVille}
        />
        <Filtre
          libelle={t('app.stages.niveau')}
          options={[{ id: null, nom: t('app.stages.tousNiveaux') }, ...niveaux.map((nom) => ({ id: nom, nom }))]}
          valeur={niveau}
          onChoisir={onNiveau}
        />
        <Filtre libelle={t('app.stages.periodeFiltre')} options={puces(FILTRES_PERIODE, 'periodes')} valeur={periode} onChoisir={onPeriode} />
        <Filtre libelle={t('app.stages.tri')} options={puces(TRIS_OFFRES, 'tris')} valeur={tri} onChoisir={onTri} />
        <Appui onPress={onEffacer} accessibilityRole="button" accessibilityLabel={t('app.stages.effacer')} className="min-h-12 justify-center">
          <Text className="font-demi text-base text-lettre">{t('app.stages.effacer')}</Text>
        </Appui>
        <Appui onPress={fermer} accessibilityRole="button" accessibilityLabel={voir} className="mb-2 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{voir}</Text>
        </Appui>
      </Defilement>
    </Feuille>
  );
}
