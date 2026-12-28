// Rôle : les réponses d'une question à choix ou d'un vrai ou faux (MOB-25, lot B) : on touche le rond, ou la case, de la bonne réponse.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Check from 'lucide-react-native/icons/check';
import { useTheme } from '../../../theme';
import Appui from '../../../ui/Appui';
import Icone from '../../../ui/Icone';
import { OPTIONS, ajouterOption, basculerBonne, ecrireOption, retirerOption } from '../question';
import AjouterLigne from './AjouterLigne';
import LigneSaisie from './LigneSaisie';

/** Rond ou case : la coche dit la bonne réponse, pas la couleur seule */
function Marque({ bonne, plusieurs, libelle, onPress }) {
  const { couleurs } = useTheme();
  return (
    <Appui onPress={onPress} accessibilityRole={plusieurs ? 'checkbox' : 'radio'} accessibilityState={{ checked: bonne }} accessibilityLabel={libelle} className="h-12 w-12 items-center justify-center">
      <View className={`h-7 w-7 items-center justify-center border-2 ${plusieurs ? 'rounded-commande' : 'rounded-pilule'} ${bonne ? 'border-accent bg-accent' : 'border-lettre-attenuee'}`}>
        {bonne ? <Icone de={Check} taille={18} epaisseur={3} couleur={couleurs.surAccent} /> : null}
      </View>
    </Appui>
  );
}

function VraiFaux({ b, onEcrire }) {
  const { t } = useTranslation();
  return [true, false].map((valeur) => {
    const nom = t(valeur ? 'app.quizProf.vrai' : 'app.quizProf.faux');
    const bonne = b.reponse === valeur;
    const choisir = () => onEcrire({ ...b, reponse: valeur });
    return (
      <LigneSaisie key={nom} marque={<Marque bonne={bonne} libelle={t('app.quizProf.bonneNommee', { reponse: nom })} onPress={choisir} />}>
        <Text onPress={choisir} accessible={false} className={`flex-1 py-3 text-base text-lettre ${bonne ? 'font-demi' : 'font-texte'}`}>{nom}</Text>
      </LigneSaisie>
    );
  });
}

export default function ChampsChoix({ b, onEcrire }) {
  const { t } = useTranslation();
  const plusieurs = b.type === 'choix_multiple';
  return (
    <View>
      <Text className="font-texte text-sm text-lettre-attenuee">{t(plusieurs ? 'app.quizProf.toucherCases' : 'app.quizProf.toucherRond')}</Text>
      {b.type === 'vrai_faux' ? <VraiFaux b={b} onEcrire={onEcrire} /> : b.options.map((o, i) => {
        const nom = t('app.quizProf.option', { n: i + 1 });
        const bonne = b.bonnes.includes(o.id);
        return (
          <LigneSaisie
            key={o.id}
            marque={<Marque bonne={bonne} plusieurs={plusieurs} libelle={t('app.quizProf.bonneNommee', { reponse: nom })} onPress={() => onEcrire(basculerBonne(b, o.id))} />}
            libelle={nom}
            gras={bonne}
            value={o.texte}
            onChangeText={(texte) => onEcrire(ecrireOption(b, o.id, texte))}
            retirer={b.options.length > OPTIONS.min ? { libelle: t('app.quizProf.retirerOption', { n: i + 1 }), onPress: () => onEcrire(retirerOption(b, o.id)) } : null}
          />
        );
      })}
      {b.type !== 'vrai_faux' && b.options.length < OPTIONS.max ? <AjouterLigne libelle={t('app.quizProf.ajouterOption')} onPress={() => onEcrire(ajouterOption(b))} /> : null}
    </View>
  );
}
