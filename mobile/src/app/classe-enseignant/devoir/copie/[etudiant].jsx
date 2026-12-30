// Rôle : lire et noter les copies d'un devoir une à une, sans revenir à la liste entre deux. L'ordre est celui de la liste à l'ouverture : une copie traitée ne le change pas.
import { useCallback, useEffect, useState } from 'react';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { DEVOIRS_FICHIER_ACTIFS } from '../../../../../../shared/fonctions.js';
import Ecran from '../../../../board/Ecran';
import { chargerDevoir, devoirsFermes } from '../../../../enseignant/devoirs/api';
import { aTraiter, nomDe, trierCopies } from '../../../../enseignant/devoirs/etats';
import UneCopie from '../../../../enseignant/devoirs/UneCopie';
import { annoncer } from '../../../../ui/annoncer';
import BoutonEntete from '../../../../ui/BoutonEntete';
import EtatLecture, { classerLecture } from '../../../../ui/EtatLecture';

/** La prochaine copie reçue et pas encore traitée : après celle-ci, puis depuis le début. */
const trouverSuivante = (copies, idUser) => {
  const ici = copies.findIndex((c) => c.id_user === idUser);
  return [...copies.slice(ici + 1), ...copies.slice(0, Math.max(ici, 0))].find(aTraiter) ?? null;
};

function CopiesUneAUne() {
  const { t } = useTranslation();
  const router = useRouter();
  const { devoir: idDevoir, etudiant } = useLocalSearchParams();
  const [fiche, setFiche] = useState(null); // `{ devoir, copies }`, copies dans l'ordre de l'ouverture
  const [lecture, setLecture] = useState('chargement');
  const [courant, setCourant] = useState(Number(etudiant));

  const charger = useCallback(async () => {
    try {
      const lue = await chargerDevoir(idDevoir);
      setFiche((avant) => {
        const copies = trierCopies(lue.copies);
        if (!avant) return { devoir: lue.devoir, copies };
        const relues = new Map(copies.map((c) => [c.id_user, c]));
        return { devoir: lue.devoir ?? avant.devoir, copies: avant.copies.map((c) => relues.get(c.id_user) ?? c) };
      });
      setLecture(lue.devoir ? null : 'introuvable');
    } catch (erreur) {
      setLecture((l) => (l === null ? null : devoirsFermes(erreur) ? 'ferme' : classerLecture(erreur))); // une relecture manquée garde la copie à l'écran
    }
  }, [idDevoir]);
  useEffect(() => { charger(); }, [charger]);

  const copie = fiche?.copies.find((c) => c.id_user === courant);
  const etat = lecture ?? (copie ? null : 'introuvable');
  const revenir = () => (router.canGoBack() ? router.back() : router.replace(`/classe-enseignant/devoir/${idDevoir}`));

  // Sans relire le devoir : la suite se trouve même si le réseau tombe après la note
  const notee = ({ note, commentaire, mode }) => setFiche((f) => ({
    ...f,
    copies: f.copies.map((c) => (c.id_user === courant ? { ...c, rendu: { ...c.rendu, note, commentaire, traite: true, mode_rendu: mode ?? c.rendu?.mode_rendu ?? null } } : c)),
  }));
  const suivante = copie ? trouverSuivante(fiche.copies, courant) : null;
  const suite = suivante
    ? { libelle: t('app.devoirsEnseignant.copieSuivante'), aller: () => { setCourant(suivante.id_user); annoncer(nomDe(suivante)); } }
    : { libelle: t('app.devoirsEnseignant.retourCopies'), aller: revenir };

  return (
    <Ecran titre={copie ? nomDe(copie) : t('app.devoirsEnseignant.copies')} espaces={false} retour={<BoutonEntete icone={ArrowLeft} libelle={t('app.commun.retour')} onPress={revenir} />}>
      {etat === 'chargement' ? <EtatLecture etat="chargement" /> : null}
      {etat === 'ferme' ? <EtatLecture etat="vide" phrase={t('app.devoirsEnseignant.ferme')} /> : null}
      {etat === 'introuvable' ? <EtatLecture etat="introuvable" phrase={t('app.devoirsEnseignant.copieIntrouvable')} /> : null}
      {etat && !['chargement', 'ferme', 'introuvable'].includes(etat) ? (
        <EtatLecture etat={etat} phrase={t('app.devoirsEnseignant.echec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => { setLecture('chargement'); charger(); }} />
      ) : null}
      {etat ? null : <UneCopie key={courant} devoir={fiche.devoir} copie={copie} suite={suite} onNotee={notee} onDelai={charger} />}
    </Ecran>
  );
}

export default function EcranCopieEtudiant() {
  if (!DEVOIRS_FICHIER_ACTIFS) return <Redirect href="/" />;
  return <CopiesUneAUne />;
}
