// Rôle : carte d'une offre. Poste, entreprise, ville, étiquettes, et le signet « Garder ».
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { carteOffre, etiquettesOffre } from './offres';
import Appui from '../ui/Appui';

const texteEtiquette = (etiquette, t) => {
  if (etiquette.cle === 'gratification') return t('app.stages.gratificationMontant', { montant: etiquette.valeur });
  if (etiquette.cle === 'niveau') return etiquette.valeur;
  return t('app.stages.nouvelle');
};

export default function CarteOffre({ offre, quand, gardee, onOuvrir, onGarder }) {
  const { t } = useTranslation();
  const carte = carteOffre(offre);
  const etiquettes = etiquettesOffre(offre, quand);
  const textes = etiquettes.map((etiquette) => texteEtiquette(etiquette, t));
  const nom = [carte.titre, carte.entreprise, carte.ville, ...textes].filter(Boolean).join(', ');
  return (
    <View className="mx-4 mb-3 flex-row items-start gap-2 rounded-petit bg-cellule p-4">
      <Appui onPress={onOuvrir} accessibilityRole="button" accessibilityLabel={nom} exterieur="flex-1" className="min-h-12 gap-1">
        <Text className="font-demi text-base leading-6 text-lettre">{carte.titre}</Text>
        {carte.entreprise ? <Text className="font-texte text-sm text-lettre-attenuee">{carte.entreprise}</Text> : null}
        {carte.ville ? <Text className="font-texte text-sm text-lettre-attenuee">{carte.ville}</Text> : null}
        {etiquettes.length ? (
          <View className="mt-1 flex-row flex-wrap gap-2">
            {etiquettes.map((etiquette, index) => (
              <View key={etiquette.cle} className="rounded-pilule border border-filet px-3 py-1">
                <Text className="font-texte text-sm text-lettre">{textes[index]}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Appui>
      <Appui
        onPress={onGarder}
        exterieur="shrink-0"
        accessibilityRole="button"
        accessibilityState={{ selected: gardee }}
        accessibilityLabel={gardee ? t('app.stages.retirerGardee') : t('app.stages.garder')}
        className="min-h-12 justify-center px-1"
      >
        <Text className="font-demi text-base text-accent">{gardee ? t('app.stages.gardee') : t('app.stages.garder')}</Text>
      </Appui>
    </View>
  );
}
