// Rôle : onglet Services de Mon service (MOB-23, lot 2) : charge de l'année, « à accepter », sections Proposés, Acceptés, Refusés ; accepter part tout de suite, refuser passe par le motif ; hors ligne, rien ne part.
import { useRef, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import ErreurAction from '../../ui/ErreurAction';
import EtatLecture from '../../ui/EtatLecture';
import { annoncer } from '../../ui/annoncer';
import { repondreService } from './api';
import CarteService, { nombreCourt } from './CarteService';
import FeuilleRefus from './FeuilleRefus';
import { cleEchec, nombreATraiter, sectionsServices } from './regles';

/** À 320 dp ou texte à 200 %, les deux boutons passent l'un sous l'autre */
export const empiler = (largeur, fontScale) => largeur < 360 || fontScale >= 1.5;

function Charge({ charge, tx, langue }) {
  const valeurs = [
    [tx.acceptees, tx.heures(nombreCourt(charge.heures_acceptees, langue))],
    [tx.aConfirmer, tx.heures(nombreCourt(charge.heures_proposees, langue))],
    [tx.du, charge.service_du ? tx.heures(nombreCourt(charge.service_du, langue)) : '-'],
  ];
  return (
    <View className="mx-4 gap-2 rounded-petit border border-filet px-3 py-2">
      <Text className="font-texte text-sm text-lettre-attenuee">{tx.charge(charge.annee?.libelle ?? '')}</Text>
      <View className="flex-row flex-wrap gap-4">
        {valeurs.map(([libelle, valeur]) => (
          <View key={libelle} accessible accessibilityLabel={`${libelle} : ${valeur}`}>
            <Text className="font-gras text-lg text-lettre">{valeur}</Text>
            <Text className="font-texte text-sm text-lettre-attenuee">{libelle}</Text>
          </View>
        ))}
      </View>
      {!charge.service_du ? <Text className="font-texte text-sm text-lettre-attenuee">{tx.pasDeDu}</Text> : null}
    </View>
  );
}

export default function PartieServices({ services, charge, tx, langue, coupe, onRecharger }) {
  const { width, fontScale } = useWindowDimensions();
  const empile = empiler(width, fontScale);
  const [envoi, setEnvoi] = useState(null);
  const [refus, setRefus] = useState(null);
  const [echec, setEchec] = useState('');
  const [recu, setRecu] = useState('');
  const enCours = useRef(false);

  const repondre = async (service, statut, motif) => {
    if (enCours.current) return;
    setRecu('');
    if (coupe) {
      setEchec(tx.horsLigne);
      annoncer(tx.horsLigne);
      return;
    }
    enCours.current = true;
    setEnvoi(service.id_enseignement);
    setEchec('');
    try {
      await repondreService(service.id_enseignement, statut, motif);
      const phrase = statut === 'accepte' ? tx.accepte : tx.refuse;
      setRefus(null);
      setRecu(phrase);
      annoncer(phrase);
      onRecharger();
    } catch (erreur) {
      const cle = cleEchec(erreur);
      setEchec(tx[cle]);
      annoncer(tx[cle]);
      if (cle === 'refuse404') onRecharger();
    } finally {
      enCours.current = false;
      setEnvoi(null);
    }
  };

  const aTraiter = nombreATraiter(services);
  const sections = sectionsServices(services);

  return (
    <View className="gap-3 pb-4">
      {charge ? <Charge charge={charge} tx={tx} langue={langue} /> : null}
      <View className="gap-1 px-4">
        <Text className="font-demi text-base text-lettre">{aTraiter > 0 ? tx.aTraiter(aTraiter) : tx.toutTraite}</Text>
        <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{tx.intro}</Text>
      </View>
      {recu ? <Text className="px-4 font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {echec && !refus ? <View className="px-4"><ErreurAction>{echec}</ErreurAction></View> : null}
      {sections.length === 0 ? <EtatLecture etat="vide" phrase={tx.videServices} /> : null}
      {sections.map(({ statut, liste }) => (
        <View key={statut}>
          <Text className="px-4 pb-1 pt-2 font-demi text-sm uppercase text-lettre-attenuee" accessibilityRole="header">{`${tx.sections[statut]} · ${liste.length}`}</Text>
          {liste.map((service) => (
            <CarteService
              key={`${service.id_enseignement}-${service.id_user}`}
              service={service}
              tx={tx}
              langue={langue}
              empile={empile}
              envoi={envoi === service.id_enseignement}
              onAccepter={() => repondre(service, 'accepte')}
              onRefuser={() => { setEchec(''); setRefus(service); }}
            />
          ))}
        </View>
      ))}
      {refus ? (
        <FeuilleRefus
          service={refus}
          tx={tx}
          envoi={envoi === refus.id_enseignement}
          echec={echec}
          raison={coupe ? tx.horsLigne : ''}
          onEnvoyer={(motif) => repondre(refus, 'refuse', motif)}
          fermer={() => { setRefus(null); setEchec(''); }}
        />
      ) : null}
    </View>
  );
}
