// Rôle : frise verticale de l'année. Le temps descend, mois par mois ; la nature est écrite à côté de sa couleur. Aucun libellé n'est coupé.
import { useRef } from 'react';
import { Text, View } from 'react-native';
import { couleurNature } from './couleursFrise';
import { dateCourte, moisLibelle } from './format';
import Appui from '../ui/Appui';

const plage = (debut, fin, langue) => {
  if (!debut) return '';
  if (!fin || fin === debut) return dateCourte(debut, langue);
  return `${dateCourte(debut, langue)} – ${dateCourte(fin, langue)}`;
};

function Bande({ nature, theme }) {
  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      style={{ width: 8, alignSelf: 'stretch', borderRadius: 4, backgroundColor: couleurNature(nature, theme) }}
    />
  );
}

function Ligne({ ligne, langue, tx, theme, ouvert, onOuvrir, avecBande = true }) {
  const nature = tx.natures?.[ligne.nature] || '';
  const quand = plage(ligne.date_debut, ligne.date_fin, langue);
  const nom = [nature, ligne.titre, quand].filter(Boolean).join(', ');
  return (
    <View className="flex-row gap-3">
      {avecBande ? <Bande nature={ligne.nature} theme={theme} /> : null}
      <Appui
        onPress={() => onOuvrir(ligne)}
        accessibilityRole="button"
        accessibilityLabel={nom}
        accessibilityState={ligne.genre === 'semestre' ? { expanded: ouvert } : undefined}
        className="min-h-12 flex-1 justify-center py-2"
      >
        {nature ? <Text className="font-texte text-sm text-lettre-attenuee">{nature}</Text> : null}
        {ligne.titre ? <Text className="font-demi text-base leading-6 text-lettre">{ligne.titre}</Text> : null}
        {quand ? <Text className="font-texte text-sm text-lettre-attenuee">{quand}</Text> : null}
      </Appui>
    </View>
  );
}

function TraitAujourdhui({ tx, theme }) {
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={tx.aujourdhui} className="min-h-12 justify-center gap-1">
      <View style={{ height: 2, backgroundColor: theme.couleurs.accent }} />
      <Text className="font-demi text-base text-lettre">{tx.aujourdhui}</Text>
    </View>
  );
}

function Mois({ mois, langue, tx, theme, panneauCle, onOuvrir, onMois }) {
  const vue = useRef(null);
  const titre = moisLibelle(mois.cle, langue);
  const avant = mois.jour ? mois.lignes.filter((ligne) => ligne.date_debut < mois.jour) : mois.lignes;
  const apres = mois.jour ? mois.lignes.filter((ligne) => ligne.date_debut >= mois.jour) : [];
  const poser = (ligne, avecBande) => (
    <Ligne
      key={`${mois.cle}-${ligne.cle}`}
      ligne={ligne}
      langue={langue}
      tx={tx}
      theme={theme}
      ouvert={panneauCle === ligne.cle}
      onOuvrir={onOuvrir}
      avecBande={avecBande}
    />
  );
  return (
    <View
      ref={vue}
      collapsable={false}
      className="flex-row gap-3"
      onLayout={() => onMois?.(mois.cle, vue.current)}
    >
      <View
        accessible={false}
        importantForAccessibility="no"
        style={{
          width: 8,
          alignSelf: 'stretch',
          borderRadius: 4,
          backgroundColor: mois.semestres.length ? couleurNature('semestre', theme) : 'transparent',
        }}
      />
      <View className="flex-1 gap-3">
        {titre ? <Text className="font-demi text-lg text-lettre" accessibilityRole="header">{titre}</Text> : null}
        {mois.semestres.map((ligne) => poser(ligne, false))}
        {avant.map((ligne) => poser(ligne, true))}
        {mois.aujourdhui ? <TraitAujourdhui tx={tx} theme={theme} /> : null}
        {apres.map((ligne) => poser(ligne, true))}
      </View>
    </View>
  );
}

/** `onMois(cle, noeud)` sert à ouvrir l'écran sur le mois en cours. */
export default function FriseVerticale({ pose, langue, tx, theme, panneauCle, onOuvrir, onMois }) {
  if (!pose?.mois?.length) return null;
  return (
    <View className="gap-8">
      {pose.mois.map((mois) => (
        <Mois
          key={mois.cle}
          mois={mois}
          langue={langue}
          tx={tx}
          theme={theme}
          panneauCle={panneauCle}
          onOuvrir={onOuvrir}
          onMois={onMois}
        />
      ))}
    </View>
  );
}
