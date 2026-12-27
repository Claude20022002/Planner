// Rôle : panneau des filtres d'offres. Une seule action pleine : voir les offres comptées.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { FILTRES_PERIODE, TRIS_OFFRES } from './offres';
import Appui from '../ui/Appui';
import Defilement from '../verre/Defilement';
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
              key={String(option.id ?? 'toutes')}
              onPress={() => onChoisir(option.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={option.nom}
              className={`min-h-12 justify-center rounded-pilule px-3 py-2 ${actif ? 'bg-accent' : 'border border-filet'}`}
            >
              <Text className={`font-demi text-base ${actif ? 'text-sur-accent' : 'text-lettre'}`}>{option.nom}</Text>
            </Appui>
          );
        })}
      </View>
    </View>
  );
}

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
        <Rangee
          etiquette={t('app.stages.ville')}
          options={[{ id: null, nom: t('app.stages.toutesVilles') }, ...villes.map((nom) => ({ id: nom, nom }))]}
          valeur={ville}
          onChoisir={onVille}
        />
        <Rangee
          etiquette={t('app.stages.niveau')}
          options={[{ id: null, nom: t('app.stages.tousNiveaux') }, ...niveaux.map((nom) => ({ id: nom, nom }))]}
          valeur={niveau}
          onChoisir={onNiveau}
        />
        <Rangee etiquette={t('app.stages.periodeFiltre')} options={puces(FILTRES_PERIODE, 'periodes')} valeur={periode} onChoisir={onPeriode} />
        <Rangee etiquette={t('app.stages.tri')} options={puces(TRIS_OFFRES, 'tris')} valeur={tri} onChoisir={onTri} />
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
