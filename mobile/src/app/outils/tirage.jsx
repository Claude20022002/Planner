// Rôle : tirage au sort d'un étudiant (MOB-30) : le nom est tiré d'abord, puis révélé par le défilement ; ceux qui restent, et la liste pour écarter ou remettre quelqu'un.
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import BoutonOutil from '../../enseignant/outils/BoutonOutil';
import ChoixClasse from '../../enseignant/outils/ChoixClasse';
import Confettis from '../../enseignant/outils/Confettis';
import DefileNoms from '../../enseignant/outils/DefileNoms';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { nomComplet } from '../../enseignant/outils/groupes';
import { textesOutils } from '../../enseignant/outils/textes';
import { textesTirage } from '../../enseignant/outils/textesTirage';
import { TOUR_VIDE, basculerAbsent, doitDefiler, presents, restants, tirer } from '../../enseignant/outils/tirage';
import useClasseOutils from '../../enseignant/outils/useClasseOutils';
import Appui from '../../ui/Appui';
import Groupe from '../../ui/Groupe';
import PiedAction from '../../ui/PiedAction';
import { annoncer } from '../../ui/annoncer';
import { reussir } from '../../ui/haptique';

export default function Tirage() {
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  const jeu = textesTirage(i18n.language);
  const reduire = useReducedMotion();
  const outil = useClasseOutils();
  const [liste, setListe] = useState(false);
  const [defile, setDefile] = useState(false);
  const [sauter, setSauter] = useState(false);
  const [fete, setFete] = useState(false);
  const [tourAvant, setTourAvant] = useState(null);
  const occupe = useRef(false);
  const dit = useRef(null);
  const { eleves = [], tour = TOUR_VIDE, garder, classe } = outil;
  const idClasse = classe?.id ?? null;
  const [idVu, setIdVu] = useState(idClasse);
  const tourMontre = defile && tourAvant ? tourAvant : tour;
  const presentsNoms = presents(eleves, tour).map(nomComplet);
  const la = presents(eleves, tourMontre).length;
  const encore = restants(eleves, tourMontre).length;
  const tire = eleves.find((e) => e.id_user === tour.courant);
  const nomTire = tire ? nomComplet(tire) : '';

  const arreter = () => {
    setDefile(false);
    setSauter(false);
    setTourAvant(null);
    setTimeout(() => { occupe.current = false; }, 0);
  };

  const reveler = (nom) => {
    if (dit.current === nom) {
      arreter();
      return;
    }
    dit.current = nom;
    arreter();
    if (!reduire) {
      reussir();
      setFete(true);
    }
    if (nom) annoncer(nom);
  };

  if (idClasse !== idVu) {
    setIdVu(idClasse);
    setFete(false);
    setDefile(false);
    setSauter(false);
    setTourAvant(null);
  } else if (defile && !nomTire) {
    setDefile(false);
    setSauter(false);
    setTourAvant(null);
  }

  useEffect(() => {
    occupe.current = false;
    dit.current = null;
  }, [idClasse]);

  useEffect(() => {
    if (!defile) occupe.current = false;
  }, [defile]);

  const tirerUn = () => {
    if (defile) {
      setSauter(true);
      return;
    }
    if (occupe.current) return;
    occupe.current = true;
    setFete(false);
    dit.current = null;
    const avant = tour;
    const suite = tirer(eleves, tour);
    garder({ tour: suite });
    const choisi = eleves.find((e) => e.id_user === suite.courant);
    const nom = choisi ? nomComplet(choisi) : '';
    const noms = presents(eleves, suite).map(nomComplet);
    if (!nom || reduire || !doitDefiler(noms)) {
      reveler(nom);
      return;
    }
    setTourAvant(avant);
    setSauter(false);
    setDefile(true);
  };

  const basculer = (id) => garder({ tour: basculerAbsent(tour, id) });
  const statut = (id) => {
    if (tourMontre.absents.includes(id)) return tx.absent;
    return tourMontre.passes.includes(id) ? tx.passe : '';
  };
  const action = defile ? jeu.voirResultat : (!tour.passes.length ? tx.tirer : encore ? tx.suivant : tx.nouveauTour);
  const montre = Boolean(tire) && !defile;

  return (
    <EcranOutil titre={tx.outils.tirage.titre} pied={eleves.length ? <PiedAction libelle={action} onPress={tirerUn} raison={la ? undefined : tx.tousAbsents} /> : null}>
      <ChoixClasse outil={outil} tx={tx}>
        <View className="min-h-48 items-center justify-center gap-3 px-4">
          {defile && nomTire ? (
            <DefileNoms noms={presentsNoms} tire={nomTire} sauter={sauter} onFin={() => reveler(nomTire)} libelleSauter={jeu.voirResultat} />
          ) : montre ? (
            <View>
              <Confettis jouer={fete} />
              <Text className="text-center font-gras text-3xl text-lettre" accessibilityRole="header">{nomTire}</Text>
            </View>
          ) : <Text className="text-center font-texte text-base leading-6 text-lettre">{tx.pretTirage}</Text>}
          <Text className="text-center font-texte text-sm text-lettre-attenuee">{tx.reste(encore, la)}</Text>
          {montre ? <BoutonOutil libelle={tx.marquerAbsent} onPress={() => basculer(tire.id_user)} /> : null}
        </View>
        <BoutonOutil libelle={liste ? tx.cacherListe : tx.voirListe} onPress={() => setListe(!liste)} />
        {liste ? (
          <View className="gap-2">
            <Text className="px-4 font-texte text-sm text-lettre-attenuee">{tx.aideListe}</Text>
            <Groupe>
              {eleves.map((e) => {
                const absent = tourMontre.absents.includes(e.id_user);
                return (
                  <Appui key={e.id_user} onPress={() => basculer(e.id_user)} accessibilityRole="switch" accessibilityState={{ checked: !absent }} accessibilityLabel={[nomComplet(e), statut(e.id_user)].filter(Boolean).join('. ')} className="min-h-12 flex-row items-center justify-between gap-3 px-4 py-2">
                    <Text className={`flex-1 font-texte text-base ${absent ? 'text-lettre-attenuee line-through' : 'text-lettre'}`}>{nomComplet(e)}</Text>
                    <Text className="font-texte text-sm text-lettre-attenuee">{statut(e.id_user)}</Text>
                  </Appui>
                );
              })}
            </Groupe>
          </View>
        ) : null}
      </ChoixClasse>
    </EcranOutil>
  );
}
