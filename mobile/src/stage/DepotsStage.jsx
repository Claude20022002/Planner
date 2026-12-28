// Rôle : « Dépôts » de Mon stage (STA-05, lot D1) : le rapport et la présentation de l'étudiant. Il choisit, lit le poids, puis dépose ; la coche ne paraît qu'après la réponse du serveur, et un échec garde le fichier choisi.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import useEnvoiSuivi from '../api/useEnvoiSuivi';
import { formaterPoids } from '../apercu/signatures';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import { effacerCopie } from '../justificatifs/depot';
import { jour } from '../quand';
import ErreurAnnoncee from '../ui/ErreurAnnoncee';
import ProgressionEnvoi from '../ui/ProgressionEnvoi';
import EtatRemise, { BoutonRemise } from './EtatRemise';
import { choisirRemise, deposerRemise } from './depots';

const DATE = { day: 'numeric', month: 'short', year: 'numeric' };
/** Après ces refus, renvoyer le même fichier ne sert à rien : il est oublié. */
const SANS_RETOUR = ['format', 'lecture', 'papier', 'clos', 'interdit', 'tropLourd'];

function DepotRemise({ idStage, remise, onVue }) {
  const { t } = useTranslation();
  const { type } = remise;
  const tx = (cle, options) => t(`app.monStage.${cle}`, options);
  const [fichier, setFichier] = useState(null);
  const [erreur, setErreur] = useState('');
  const [recu, setRecu] = useState(''); // seulement après la réponse du serveur
  const depot = useEnvoiSuivi(deposerRemise);
  const copie = useRef(null);

  const garder = (choisi) => {
    if (copie.current && copie.current !== choisi?.uri) effacerCopie(copie.current);
    copie.current = choisi?.uri ?? null;
    setFichier(choisi);
  };
  // Un envoi en cours a déjà lu tout le fichier : effacer la copie ne l'arrête pas
  useEffect(() => () => { if (copie.current) effacerCopie(copie.current); }, []);

  const dire = (raison) => setErreur(tx(raison === 'format' ? `raisons.format.${type}` : `raisons.${raison}`));

  const choisir = async () => {
    setErreur('');
    setRecu(''); // jamais la coche d'avant à côté d'une erreur
    const choisi = await choisirRemise(type);
    if (choisi.ok) garder(choisi);
    else if (choisi.raison !== 'annule') dire(choisi.raison);
  };

  const deposer = async () => {
    setErreur('');
    setRecu('');
    const fait = await depot.envoyer(idStage, remise, fichier);
    if (fait.ok) setRecu(tx(`arrive.${type}`));
    else dire(fait.raison);
    if (fait.ok || SANS_RETOUR.includes(fait.raison)) garder(null);
    onVue(fait.vue ?? null, fait.ok);
  };

  return (
    <View className="mt-1 gap-3">
      {fichier ? (
        <>
          <Text className="font-texte text-base leading-6 text-lettre">{tx('choisi', { nom: fichier.nom, poids: formaterPoids(fichier.taille) })}</Text>
          <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
          <BoutonEnvoi titre={tx(`deposer.${type}`)} onPress={deposer} envoi={depot.envoi} />
          {depot.envoi ? null : <BoutonRemise libelle={tx('autre')} onPress={choisir} />}
        </>
      ) : (
        <>
          <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx(`format.${type}`)}</Text>
          <ErreurAnnoncee>{erreur}</ErreurAnnoncee>
          <BoutonRemise libelle={tx(`${remise.version > 0 ? 'remplacer' : 'choisir'}.${type}`)} onPress={choisir} />
        </>
      )}
      <ProgressionEnvoi pourcent={depot.pourcent} onArreter={depot.arretable ? depot.arreter : undefined} recu={recu} />
    </View>
  );
}

/** `vue` : la fiche lue au serveur. `onVue(vue, depose)` : la fiche relue après un envoi, ou null si elle n'a pas pu l'être. */
export default function DepotsStage({ idStage, vue, onVue }) {
  const { t, i18n } = useTranslation();
  if (!vue.conserves) return <Text className="font-texte text-base leading-6 text-lettre">{t('app.stagesEncadres.effaces')}</Text>;
  const limite = vue.peut.deposer ? vue.cloture : vue.effacement;
  return (
    <View className="gap-3">
      {limite ? (
        <Text className="font-texte text-sm leading-5 text-lettre-attenuee">
          {t(`app.monStage.${vue.peut.deposer ? 'ouvertJusquau' : 'lisibleJusquau'}`, { date: jour(limite, i18n.language, DATE) })}
        </Text>
      ) : null}
      {vue.remises.map((r) => (
        <EtatRemise key={r.type} idStage={idStage} remise={r} lisible={vue.peut.telecharger}>
          {vue.peut.deposer && r.canal !== 'papier' ? <DepotRemise idStage={idStage} remise={r} onVue={onVue} /> : null}
        </EtatRemise>
      ))}
    </View>
  );
}
