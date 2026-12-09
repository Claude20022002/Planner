// Rôle : un bloc du détail d'un cours (À rendre, Supports, Questions) : titre, lien « Tout voir », et ses états chargés seuls.
import { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Squelette } from '../ui/Squelette';
import Appui from '../ui/Appui';
import { etatDErreur } from './donnees';

/** Charge un bloc : `charger` doit être stable (useCallback) ; `actif` faux : le bloc n'existe pas */
export function useBloc(charger, actif = true) {
  const [etat, setEtat] = useState(actif ? 'chargement' : 'absent');
  const [donnees, setDonnees] = useState(null);
  const [essai, setEssai] = useState(0);
  useEffect(() => {
    if (!actif) return undefined;
    let fini = false;
    charger().then(
      (d) => {
        if (fini) return;
        setDonnees(d);
        setEtat('pret');
      },
      (e) => !fini && setEtat(etatDErreur(e))
    );
    return () => {
      fini = true;
    };
  }, [charger, actif, essai]);
  // « Réessayer » : le squelette revient, puis la relecture
  const recharger = useCallback(() => {
    setEtat('chargement');
    setEssai((n) => n + 1);
  }, []);
  return { etat, donnees, recharger };
}

/** `action` : { libelle, onPress } à droite du titre, une fois chargé */
export default function Bloc({ titre, etat, recharger, action, children }) {
  const { t } = useTranslation();
  if (etat === 'absent') return null;
  return (
    <View className="mx-4 mt-6 gap-2">
      <View className="flex-row items-center justify-between min-h-[32px]">
        <Text className="text-lettre font-gras text-lg" accessibilityRole="header">{titre}</Text>
        {action && etat === 'pret' ? (
          <Appui onPress={action.onPress} accessibilityRole="link" className="min-h-[44px] justify-center pl-3">
            <Text className="text-accent font-demi text-sm">{action.libelle}</Text>
          </Appui>
        ) : null}
      </View>
      {etat === 'chargement' ? (
        <View className="bg-cellule rounded-carte p-4 gap-3" accessible accessibilityRole="progressbar" accessibilityLabel={t('app.commun.chargement')}>
          <Squelette className="h-5 w-3/4" />
          <Squelette className="h-5 w-1/2" />
        </View>
      ) : null}
      {etat === 'horsLigne' ? <Text className="text-lettre-attenuee font-texte text-sm">{t('app.seance.horsLigne')}</Text> : null}
      {etat === 'erreur' ? (
        <View className="bg-cellule rounded-carte p-4 gap-3">
          <Text className="text-lettre font-texte text-base">{t('app.seance.erreur')}</Text>
          <Appui onPress={recharger} accessibilityRole="button" className="self-start min-h-[44px] px-5 justify-center rounded-pilule border border-bord">
            <Text className="text-lettre font-demi text-sm">{t('app.tableau.reessayer')}</Text>
          </Appui>
        </View>
      ) : null}
      {etat === 'pret' ? <View className="bg-cellule rounded-carte overflow-hidden">{children}</View> : null}
    </View>
  );
}

/** Une ligne touchable d'un bloc : icône, titre, détail, et un élément à droite (puce, chevron) */
export function LigneBloc({ icone, titre, detail, droite, onPress, premiere = false, accessibilityLabel }) {
  const contenu = (
    <>
      {icone}
      <View className="flex-1">
        <Text className="text-lettre font-demi text-base" numberOfLines={2}>{titre}</Text>
        {detail ? <Text className="text-lettre-attenuee font-texte text-sm mt-0.5" numberOfLines={2}>{detail}</Text> : null}
      </View>
      {droite}
    </>
  );
  const classe = `flex-row items-center gap-3 px-4 py-3 min-h-[56px] ${premiere ? '' : 'border-t border-filet'}`;
  if (!onPress) return <View className={classe} accessible accessibilityLabel={accessibilityLabel}>{contenu}</View>;
  return (
    <Appui onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel} className={classe}>
      {contenu}
    </Appui>
  );
}

/** Phrase d'un bloc vide, dans sa cellule */
export function VideBloc({ children }) {
  return <Text className="text-lettre-attenuee font-texte text-base px-4 py-4">{children}</Text>;
}
