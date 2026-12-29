// Rôle : les deux remises d'un stage pour le référent (MOB-23, lot 3) : chacune avec son état (stage/EtatRemise.jsx), et « Commenter », qui ouvre le fil avec l'étudiant.
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import EtatRemise, { BoutonRemise } from '../../stage/EtatRemise';

export default function RemisesStage({ fiche }) {
  const { t } = useTranslation();
  const tx = (cle, options) => t(`app.stagesEncadres.${cle}`, options);
  const router = useRouter();

  if (!fiche.conserves) return <Text className="font-texte text-base leading-6 text-lettre">{tx('effaces')}</Text>;
  return (
    <View className="gap-3">
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{tx('remises')}</Text>
      {fiche.remises.map((r) => (
        <EtatRemise key={r.type} idStage={fiche.id} remise={r} lisible={fiche.peut.telecharger}>
          {fiche.peut.ecrire ? (
            <BoutonRemise
              libelle={tx('commenter')}
              lu={tx(`commenterQuoi.${r.type}`)}
              onPress={() => router.push({ pathname: '/stages-encadres/echanges', params: { id: String(fiche.id), sujet: r.type } })}
            />
          ) : null}
        </EtatRemise>
      ))}
    </View>
  );
}
