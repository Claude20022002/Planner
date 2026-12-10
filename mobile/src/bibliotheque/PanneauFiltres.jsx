// Rôle : panneau des filtres de la Bibliothèque. Type et filière. Une action pleine : voir les documents comptés.
import { ScrollView, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { TYPES_DOCUMENT } from './lire';
import Appui from '../ui/Appui';
import Feuille from '../verre/Feuille';

function Rangee({ etiquette, options, valeur, onChoisir }) {
  if (options.length < 2) return null;
  return (
    <View className="gap-2">
      <Text className="font-texte text-sm text-lettre-attenuee">{etiquette}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const actif = option.id === valeur;
          return (
            <Appui
              key={String(option.id ?? 'tous')}
              onPress={() => onChoisir(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={option.nom}
              className={`min-h-12 justify-center rounded-pilule px-3.5 py-2 ${actif ? 'bg-accent' : 'border border-filet'}`}
            >
              <Text className={`font-demi text-base ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{option.nom}</Text>
            </Appui>
          );
        })}
      </View>
    </View>
  );
}

export default function PanneauFiltres({ visible, fermer, filieres, type, idFiliere, onType, onFiliere, onEffacer, nombre }) {
  const { t } = useTranslation();
  const types = [{ id: null, nom: t('app.bibliotheque.tousTypes') }, ...TYPES_DOCUMENT.map((id) => ({ id, nom: t(`app.bibliotheque.types.${id}`) }))];
  const programmes = [{ id: null, nom: t('app.bibliotheque.toutesFilieres') }, ...filieres.map((f) => ({ id: f.id, nom: f.nom }))];
  const voir = t('app.bibliotheque.voir', { count: nombre });
  return (
    <Feuille visible={visible} fermer={fermer} style={{ maxHeight: '88%' }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Text className="font-demi text-lg text-lettre" accessibilityRole="header">{t('app.bibliotheque.filtres')}</Text>
        <Rangee etiquette={t('app.bibliotheque.type')} options={types} valeur={type} onChoisir={onType} />
        <Rangee etiquette={t('app.bibliotheque.filiere')} options={programmes} valeur={idFiliere} onChoisir={onFiliere} />
        <Appui onPress={onEffacer} accessibilityRole="button" accessibilityLabel={t('app.bibliotheque.effacerFiltres')} className="min-h-12 justify-center">
          <Text className="font-demi text-base text-lettre">{t('app.bibliotheque.effacerFiltres')}</Text>
        </Appui>
        <Appui onPress={fermer} accessibilityRole="button" accessibilityLabel={voir} className="mb-2 min-h-12 items-center justify-center rounded-pilule bg-accent px-4">
          <Text className="font-demi text-base text-sur-accent">{voir}</Text>
        </Appui>
      </ScrollView>
    </Feuille>
  );
}
