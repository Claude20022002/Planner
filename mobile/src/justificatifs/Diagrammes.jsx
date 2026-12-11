// Rôle : comptes par cours et par semaine. Le taux de présence n'est pas dessiné.
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { dateCourte } from '../etudes/format';

function Piste({ part, couleurs }) {
  const [largeur, setLargeur] = useState(0);
  const plein = Math.min(largeur, largeur * Math.max(0, Math.min(1, part || 0)));
  return (
    <View
      className="h-3 w-full"
      onLayout={(e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        setLargeur((ancien) => (ancien === w ? ancien : w));
      }}
    >
      {largeur > 0 ? (
        <Svg width={largeur} height={12} accessible={false} importantForAccessibility="no-hide-descendants">
          <Rect x={0} y={0} width={largeur} height={12} rx={6} fill={couleurs.lettre} fillOpacity={0.18} />
          {plein > 0 ? <Rect x={0} y={0} width={plein} height={12} rx={6} fill={couleurs.accent} /> : null}
        </Svg>
      ) : null}
    </View>
  );
}

function Ligne({ nom, chiffre, part, couleurs, empile }) {
  const barre = <Piste part={part} couleurs={couleurs} />;
  const nombre = <Text className="shrink-0 text-lg font-gras text-lettre">{chiffre}</Text>;
  return (
    <View className="gap-1">
      <Text className="font-texte text-base text-lettre">{nom}</Text>
      {empile ? (
        <View className="gap-1">{barre}{nombre}</View>
      ) : (
        <View className="flex-row items-center gap-3">
          <View className="flex-1">{barre}</View>
          {nombre}
        </View>
      )}
    </View>
  );
}

function Cadre({ nom, children }) {
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={nom} className="gap-3 rounded-petit bg-cellule px-4 py-3">
      {children}
    </View>
  );
}

const nomMatiere = (cours, repli) => cours.nom || cours.code || repli;

export default function Diagrammes({ figures, tx, langue, couleurs, empile }) {
  if (!figures?.matieres?.length && !figures?.semaines?.length) return null;
  const nomCours = figures.matieres.length
    ? [tx.parCours, ...figures.matieres.map((cours) => `${nomMatiere(cours, tx.seance)} ${cours.nombre}`)].join(', ')
    : '';
  const nomSemaines = figures.semaines.length
    ? [tx.parSemaine, ...figures.semaines.map((semaine) => `${semaine.debut ? dateCourte(semaine.debut, langue) : tx.seance} ${semaine.nombre}`)].join(', ')
    : '';
  return (
    <>
      {figures.matieres.length ? (
        <Cadre nom={nomCours}>
          <Text className="font-demi text-base text-lettre">{tx.parCours}</Text>
          {figures.matieres.map((cours, index) => (
            <Ligne
              key={`${cours.code}-${cours.nom}-${index}`}
              nom={nomMatiere(cours, tx.seance)}
              chiffre={cours.nombre}
              part={cours.part}
              couleurs={couleurs}
              empile={empile}
            />
          ))}
        </Cadre>
      ) : null}
      {figures.semaines.length ? (
        <Cadre nom={nomSemaines}>
          <Text className="font-demi text-base text-lettre">{tx.parSemaine}</Text>
          {figures.semaines.map((semaine, index) => (
            <Ligne
              key={`${semaine.debut || 'inconnu'}-${index}`}
              nom={semaine.debut ? dateCourte(semaine.debut, langue) : tx.seance}
              chiffre={semaine.nombre}
              part={semaine.part}
              couleurs={couleurs}
              empile={empile}
            />
          ))}
        </Cadre>
      ) : null}
    </>
  );
}
