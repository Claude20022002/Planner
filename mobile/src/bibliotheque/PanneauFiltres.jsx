// Rôle : panneau des filtres de la Bibliothèque. Type et filière. Une action pleine : voir les documents comptés.
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TYPES_DOCUMENT } from './lire';
import ListeChoix from '../formulaire/ListeChoix';
import Appui from '../ui/Appui';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';

/** Un filtre à un seul choix ne filtre rien : il ne se montre pas */
const Filtre = (props) => (props.options.length < 2 ? null : <ListeChoix {...props} />);

export default function PanneauFiltres({ visible, fermer, filieres, type, idFiliere, onType, onFiliere, onEffacer, nombre }) {
  const { t } = useTranslation();
  const types = [{ id: null, nom: t('app.bibliotheque.tousTypes') }, ...TYPES_DOCUMENT.map((id) => ({ id, nom: t(`app.bibliotheque.types.${id}`) }))];
  const programmes = [{ id: null, nom: t('app.bibliotheque.toutesFilieres') }, ...filieres.map((f) => ({ id: f.id, nom: f.nom }))];
  const voir = t('app.bibliotheque.voir', { count: nombre });
  return (
    <Feuille visible={visible} titre={t('app.bibliotheque.filtres')} fermer={fermer} style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Filtre libelle={t('app.bibliotheque.type')} options={types} valeur={type} onChoisir={onType} />
        <Filtre libelle={t('app.bibliotheque.filiere')} options={programmes} valeur={idFiliere} onChoisir={onFiliere} />
        <Appui onPress={onEffacer} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacerFiltres')} className="min-h-12 justify-center rounded-petit">
          <Text className="font-demi text-base text-lettre">{t('app.bibliotheque.effacerFiltres')}</Text>
        </Appui>
        <Appui onPress={fermer} accessibilityRole="button" accessibilityLabel={voir} className="mb-2 min-h-12 items-center justify-center rounded-petit bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{voir}</Text>
        </Appui>
      </Defilement>
    </Feuille>
  );
}
