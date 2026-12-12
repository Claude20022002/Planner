// Rôle : sondages ouverts d'une classe, en cartes du style UIX-10h, en tête de l'écran du cours (lot EC-9 ; avenant 2, § 15.1).
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Circle from 'lucide-react-native/icons/circle';
import CircleDot from 'lucide-react-native/icons/circle-dot';
import Vote from 'lucide-react-native/icons/vote';
import { repondreSondage } from '../api/donnees';
import { phraseRefus } from '../refus/phrase';
import { useTheme } from '../theme';
import Appui from '../ui/Appui';
import Icone from '../ui/Icone';

/** Un sondage ouvert : les choix, « Répondre », puis le merci (réponse anonyme et définitive). */
function Sondage({ sondage, onRecharger }) {
  const { couleurs } = useTheme();
  const { t } = useTranslation();
  const [choix, setChoix] = useState(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(null);
  const inactif = !choix || enCours;

  const repondre = async () => {
    setEnCours(true);
    setErreur(null);
    try {
      await repondreSondage(sondage.id_sondage, choix);
    } catch (e) {
      // Fermé ou déjà répondu ailleurs : la phrase du refus le dit, la liste se met à jour
      setErreur(phraseRefus(t, e, 'app.sondages.echec'));
    } finally {
      setEnCours(false);
      onRecharger();
    }
  };

  return (
    <View className="mx-4 mt-4 gap-2 rounded-carte bg-cellule p-4">
      <View className="flex-row">
        <View className="flex-row items-center gap-1.5 rounded-pilule bg-fond px-3 py-1">
          <Icone de={Vote} taille={14} couleur={couleurs.accent} />
          <Text className="font-demi text-xs text-accent">{t('app.sondages.etiquette')}</Text>
        </View>
      </View>
      <Text className="font-gras text-base text-lettre" accessibilityRole="header">{sondage.question}</Text>
      {sondage.a_repondu ? (
        <Text className="font-gras text-sm text-en-cours">{t('app.sondages.dejaRepondu')}</Text>
      ) : (
        <>
          <View accessibilityRole="radiogroup" className="gap-2">
            {sondage.choix.map((c) => {
              const coche = choix === c.id_choix;
              return (
                <Appui
                  key={c.id_choix}
                  onPress={() => setChoix(c.id_choix)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: coche }}
                  accessibilityLabel={c.libelle}
                  className={`min-h-12 flex-row items-center gap-3 rounded-carte border px-3 ${coche ? 'border-accent' : 'border-filet'}`}
                >
                  <Icone de={coche ? CircleDot : Circle} couleur={coche ? couleurs.accent : couleurs.lettreAttenuee} />
                  <Text className="flex-1 py-2 font-texte text-base text-lettre">{c.libelle}</Text>
                </Appui>
              );
            })}
          </View>
          <Appui
            onPress={repondre}
            disabled={inactif}
            accessibilityRole="button"
            accessibilityState={{ disabled: inactif }}
            className={`mt-1 min-h-12 items-center justify-center rounded-pilule bg-accent px-4 ${inactif ? 'opacity-45' : ''}`}
          >
            <Text className="font-gras text-base text-sur-accent">{t('app.sondages.repondre')}</Text>
          </Appui>
          <Text className="font-texte text-xs text-lettre-attenuee">{t('app.sondages.anonyme')}</Text>
        </>
      )}
      {erreur ? <Text className="font-texte text-sm text-annule">{erreur}</Text> : null}
    </View>
  );
}

/**
 * Sondages ouverts d'une classe (lot EC-9), en tête de l'écran du cours. Rien quand l'école ne les a
 * pas allumés, ou quand aucun n'attend de réponse.
 */
export default function SondagesOuverts({ sondages, onRecharger }) {
  if (!sondages?.length) return null;
  return sondages.map((s) => <Sondage key={s.id_sondage} sondage={s} onRecharger={onRecharger} />);
}
