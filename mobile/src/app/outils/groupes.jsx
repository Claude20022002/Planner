// Rôle : répartir une classe en groupes (MOB-30) : par nombre ou par taille, déplacer quelqu'un, partager la liste.
import { useState } from 'react';
import { Share, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChoixClasse from '../../enseignant/outils/ChoixClasse';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { deplacer, nomComplet, nombreDeGroupes, repartir, texteGroupes } from '../../enseignant/outils/groupes';
import { textesOutils } from '../../enseignant/outils/textes';
import useClasseOutils from '../../enseignant/outils/useClasseOutils';
import FeuilleChoix from '../../etudes/FeuilleChoix';
import ChampPas from '../../formulaire/ChampPas';
import Choix from '../../formulaire/Choix';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import PiedAction from '../../ui/PiedAction';
import confirmer from '../../ui/confirmer';

const DEPART = { nombre: 4, taille: 4 };

export default function Groupes() {
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  const outil = useClasseOutils();
  const [mode, setMode] = useState('nombre');
  const [valeurs, setValeurs] = useState(DEPART);
  const [choisi, setChoisi] = useState(null);
  const { eleves = [], groupes, garder } = outil;
  const liste = groupes?.liste ?? [];
  const valeur = Math.min(valeurs[mode], eleves.length);
  const nombre = nombreDeGroupes(eleves.length, mode, valeur);

  const former = () => garder({ groupes: { liste: repartir(eleves, nombre), retouche: false } });
  const demander = () => (groupes?.retouche
    ? confirmer({ titre: tx.refaire, message: tx.refaireAide, annuler: tx.annuler, action: tx.refaire, surAction: former })
    : former());
  const partager = () => Share.share({ message: texteGroupes(liste, tx.groupe) }).catch(() => {});
  const vers = (rang) => garder({ groupes: { liste: deplacer(liste, choisi.id_user, rang), retouche: true } });

  return (
    <EcranOutil titre={tx.outils.groupes.titre} pied={eleves.length ? <PiedAction libelle={liste.length ? tx.refaire : tx.former(nombre)} onPress={demander} /> : null}>
      <ChoixClasse outil={outil} tx={tx}>
        <View className="gap-4 px-4">
          <Choix libelle={tx.repartirPar} options={['nombre', 'taille'].map((id) => ({ id, nom: tx.modes[id] }))} valeur={mode} onChoisir={setMode} />
          <ChampPas libelle={tx.modes[mode]} valeur={valeur} min={1} max={eleves.length} onChanger={(n) => setValeurs((v) => ({ ...v, [mode]: n }))} />
        </View>
        {liste.length ? <Text className="px-4 font-texte text-sm text-lettre-attenuee">{tx.aideDeplacer}</Text> : null}
        {liste.map((membres, i) => (
          <View key={tx.groupe(i + 1)} className="gap-1">
            <Text className="px-4 font-demi text-base text-lettre" accessibilityRole="header">{`${tx.groupe(i + 1)} · ${tx.effectif(membres.length)}`}</Text>
            <Groupe>
              {membres.map((e) => (
                <Appui key={e.id_user} onPress={() => setChoisi(e)} accessibilityRole="button" accessibilityLabel={nomComplet(e)} accessibilityHint={tx.aideDeplacer} className="min-h-12 justify-center px-4 py-2">
                  <Text className="font-texte text-base text-lettre">{nomComplet(e)}</Text>
                </Appui>
              ))}
            </Groupe>
          </View>
        ))}
        {liste.length ? (
          <Appui onPress={partager} accessibilityRole="button" accessibilityLabel={tx.partager} exterieur="self-center" className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
            <Text className="font-demi text-base text-lettre">{tx.partager}</Text>
          </Appui>
        ) : null}
      </ChoixClasse>
      <FeuilleChoix
        visible={Boolean(choisi)}
        titre={choisi ? tx.deplacer(nomComplet(choisi)) : ''}
        fermer={() => setChoisi(null)}
        options={liste.map((membres, i) => ({ cle: String(i), libelle: tx.groupe(i + 1), choisi: membres.some((e) => e.id_user === choisi?.id_user), onPress: () => vers(i) }))}
      />
    </EcranOutil>
  );
}
