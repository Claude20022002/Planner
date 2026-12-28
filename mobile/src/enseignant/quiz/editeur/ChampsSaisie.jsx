// Rôle : les réponses à écrire d'une question (MOB-25, lot B) : réponses acceptées, nombre, ordre, paires, texte à trous, réponse type. Les règles sont dans saisies.js.
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { LIMITES } from '../../../../../shared/quiz/studio/types.js';
import ChampTexte from '../../../formulaire/ChampTexte';
import Interrupteur from '../../../formulaire/Interrupteur';
import AjouterLigne from './AjouterLigne';
import LigneSaisie, { ChampLigne } from './LigneSaisie';
import { apercuTrous, idLibre } from './saisies';

const Aide = ({ children }) => <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{children}</Text>;
const Rang = ({ n }) => <Text className="w-8 text-center font-demi text-base text-lettre-attenuee" accessible={false}>{n}</Text>;

const remplacer = (liste, i, valeur) => liste.map((x, j) => (j === i ? valeur : x));
const sans = (liste, i) => liste.filter((_, j) => j !== i);

function ReponseCourte({ s, ecrire, t }) {
  return (
    <>
      <Aide>{t('app.quizProf.courteAide')}</Aide>
      {s.acceptees.map((texte, i) => (
        <LigneSaisie
          key={i}
          marque={<Rang n={i + 1} />}
          libelle={t('app.quizProf.acceptee', { n: i + 1 })}
          value={texte}
          onChangeText={(v) => ecrire({ ...s, acceptees: remplacer(s.acceptees, i, v) })}
          retirer={s.acceptees.length > 1 ? { libelle: t('app.quizProf.retirerOption', { n: i + 1 }), onPress: () => ecrire({ ...s, acceptees: sans(s.acceptees, i) }) } : null}
        />
      ))}
      {s.acceptees.length < LIMITES.acceptees ? <AjouterLigne libelle={t('app.quizProf.ajouterAcceptee')} onPress={() => ecrire({ ...s, acceptees: [...s.acceptees, ''] })} /> : null}
      <Interrupteur libelle={t('app.quizProf.fautes')} valeur={s.fautes} onChanger={(fautes) => ecrire({ ...s, fautes })} />
    </>
  );
}

function Nombre({ s, ecrire, t }) {
  return (
    <View className="flex-row flex-wrap gap-3">
      <View className="grow basis-32"><ChampTexte libelle={t('app.quizProf.valeur')} value={s.valeur} onChangeText={(valeur) => ecrire({ ...s, valeur })} keyboardType="numbers-and-punctuation" maxLength={20} /></View>
      <View className="grow basis-32"><ChampTexte libelle={t('app.quizProf.unite')} value={s.unite} onChangeText={(unite) => ecrire({ ...s, unite })} maxLength={20} /></View>
      <View className="w-full"><ChampTexte libelle={t('app.quizProf.tolerance')} aide={t('app.quizProf.toleranceAide')} value={s.tolerance} onChangeText={(tolerance) => ecrire({ ...s, tolerance })} keyboardType="decimal-pad" maxLength={20} /></View>
    </View>
  );
}

function Ordre({ s, ecrire, t }) {
  const { min, max } = LIMITES.elements;
  return (
    <>
      <Aide>{t('app.quizProf.ordreAide')}</Aide>
      {s.elements.map((e, i) => (
        <LigneSaisie
          key={e.id}
          marque={<Rang n={i + 1} />}
          libelle={t('app.quizProf.element', { n: i + 1 })}
          value={e.texte}
          onChangeText={(texte) => ecrire({ elements: remplacer(s.elements, i, { ...e, texte }) })}
          retirer={s.elements.length > min ? { libelle: t('app.quizProf.retirerElement', { n: i + 1 }), onPress: () => ecrire({ elements: sans(s.elements, i) }) } : null}
        />
      ))}
      {s.elements.length < max ? <AjouterLigne libelle={t('app.quizProf.ajouterElement')} onPress={() => ecrire({ elements: [...s.elements, { id: idLibre(s.elements, 'e'), texte: '' }] })} /> : null}
    </>
  );
}

function Association({ s, ecrire, t }) {
  const { min, max } = LIMITES.paires;
  const changer = (i, champ) => ecrire({ paires: remplacer(s.paires, i, { ...s.paires[i], ...champ }) });
  return (
    <>
      <Aide>{t('app.quizProf.associationAide')}</Aide>
      {s.paires.map((p, i) => (
        <LigneSaisie
          key={p.id}
          marque={<Rang n={i + 1} />}
          retirer={s.paires.length > min ? { libelle: t('app.quizProf.retirerPaire', { n: i + 1 }), onPress: () => ecrire({ paires: sans(s.paires, i) }) } : null}
        >
          <View className="flex-1 flex-row flex-wrap gap-x-3">
            <View className="grow basis-28 flex-row"><ChampLigne libelle={t('app.quizProf.gauche', { n: i + 1 })} value={p.gauche} onChangeText={(gauche) => changer(i, { gauche })} /></View>
            <View className="grow basis-28 flex-row"><ChampLigne libelle={t('app.quizProf.droite', { n: i + 1 })} value={p.droite} onChangeText={(droite) => changer(i, { droite })} /></View>
          </View>
        </LigneSaisie>
      ))}
      {s.paires.length < max ? <AjouterLigne libelle={t('app.quizProf.ajouterPaire')} onPress={() => ecrire({ paires: [...s.paires, { id: idLibre(s.paires, 'p'), gauche: '', droite: '' }] })} /> : null}
    </>
  );
}

function Trous({ s, ecrire, t }) {
  return (
    <>
      <ChampTexte libelle={t('app.quizProf.texteTrous')} aide={t('app.quizProf.trousAide')} value={s.texte} onChangeText={(texte) => ecrire({ texte })} multiline maxLength={LIMITES.enonce} />
      {/\[[^[\]]+\]/.test(s.texte) ? <Text className="font-texte text-base leading-6 text-lettre">{t('app.quizProf.trousApercu', { texte: apercuTrous(s.texte) })}</Text> : null}
    </>
  );
}

function Redigee({ s, ecrire, t }) {
  return <ChampTexte libelle={t('app.quizProf.corrige')} aide={t('app.quizProf.corrigeAide')} value={s.corrige} onChangeText={(corrige) => ecrire({ corrige })} multiline maxLength={LIMITES.explication} />;
}

const CHAMPS = { reponse_courte: ReponseCourte, numerique: Nombre, ordre: Ordre, association: Association, texte_trous: Trous, reponse_libre: Redigee };

export default function ChampsSaisie({ b, onEcrire }) {
  const { t } = useTranslation();
  const Champs = CHAMPS[b.type];
  return <View className="gap-1"><Champs s={b.saisie} ecrire={(saisie) => onEcrire({ ...b, saisie })} t={t} /></View>;
}
