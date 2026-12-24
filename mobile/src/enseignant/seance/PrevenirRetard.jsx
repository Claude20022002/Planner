// Rôle : « Prévenir le groupe d'un retard » depuis les actions de la séance (MOB-16, lot 2, Q10) : heure d'arrivée au choix, annonce COU-12 préremplie au groupe, sans e-mail ni pièce, et son reçu.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Circle from 'lucide-react-native/icons/circle';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import { chargerCibles, groupePublie } from '../../classes/cibles';
import FormulaireAnnonce from '../../classes/FormulaireAnnonce';
import { Libelle } from '../../formulaire/ChampTexte';
import { heure } from '../../quand';
import { classeDeLaSeance } from '../../seance/donnees';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import Icone from '../../ui/Icone';
import { annoncer } from '../../ui/annoncer';
import { heuresArrivee, texteRetard } from './retard';
import { rappelSeance, textesSeance, titreSeance } from './textes';

const LIEN = 'min-h-12 items-center justify-center rounded-petit px-4';
const CRC = 'min-h-12 flex-row items-center gap-3 rounded-petit border px-3';

/**
 * Le groupe est celui de la séance ; le serveur dit s'il le propose (cibles). Cibles illisibles : le nom de
 * la séance sert à la confirmation et le serveur tranche à l'envoi. Changer d'heure refait le texte prérempli.
 */
export default function PrevenirRetard({ seance, onRetour }) {
  const { t, i18n } = useTranslation();
  const langue = i18n.language;
  const tx = textesSeance(langue);
  const { couleurs } = useTheme();
  // Même forme que la fiche de classe : un nombre (classeDeLaSeance rend des chaînes)
  const idGroupe = Number(classeDeLaSeance(seance)?.idGroupe) || undefined;
  const [cibles, setCibles] = useState(undefined);
  const [choix, setChoix] = useState('');
  const [recu, setRecu] = useState('');

  useEffect(() => {
    let fini = false;
    chargerCibles().then((c) => !fini && setCibles(c), () => {});
    return () => {
      fini = true;
    };
  }, []);

  const groupe = groupePublie(cibles, idGroupe);
  const nom = groupe?.nom || seance?.group || '';
  const retour = (
    <Appui onPress={onRetour} accessibilityRole="button" accessibilityLabel={tx.retour} exterieur="self-start" className={LIEN}>
      <Text className="font-demi text-base text-accent">{tx.retour}</Text>
    </Appui>
  );

  if (recu) {
    return (
      <View className="gap-4 px-4 pb-4">
        <Text className="font-demi text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{recu}</Text>
        {retour}
      </View>
    );
  }

  const prerempli = texteRetard(seance, choix, langue);
  return (
    <View className="gap-3 px-4 pb-4">
      <View className="gap-1">
        <Text className="font-demi text-base text-lettre">{titreSeance(seance)}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{rappelSeance(seance, langue)}</Text>
      </View>
      {groupe === null ? (
        <Text className="font-texte text-base text-lettre">{t('app.classes.refusGroupe')}</Text>
      ) : (
        <>
          <Libelle>{tx.heureArrivee}</Libelle>
          <View accessibilityRole="radiogroup" accessibilityLabel={tx.heureArrivee} className="gap-2">
            {heuresArrivee(seance).map((h) => {
              const actif = choix === h;
              return (
                <Appui
                  key={h}
                  onPress={() => setChoix(h)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: actif }}
                  accessibilityLabel={heure(h, langue)}
                  className={`${CRC} ${actif ? 'border-accent bg-accent/10' : 'border-filet bg-cellule'}`}
                >
                  <Icone de={actif ? CircleCheck : Circle} taille={20} couleur={actif ? couleurs.accent : couleurs.lettreAttenuee} />
                  <Text className="font-demi text-base text-lettre">{heure(h, langue)}</Text>
                </Appui>
              );
            })}
          </View>
          <FormulaireAnnonce
            key={choix || 'sans-heure'}
            idGroupe={idGroupe}
            nomGroupe={nom}
            titreInitial={prerempli.titre}
            corpsInitial={prerempli.corps}
            options={false}
            verifier={() => (choix ? '' : tx.heureRequise)}
            onPubliee={() => {
              const phrase = t('app.classes.annoncePubliee', { groupe: nom });
              setRecu(phrase);
              annoncer(phrase);
            }}
          />
        </>
      )}
      {retour}
    </View>
  );
}
