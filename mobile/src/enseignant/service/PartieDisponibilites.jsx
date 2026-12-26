// Rôle : onglet Disponibilités de Mon service (MOB-23, lot 2) : texte selon le statut, « Déclarer » et « Déclarer une absence », déclarations triées comme le site avec raison et vœu, suppression confirmée ; hors ligne, rien ne part.
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Trash2 from 'lucide-react-native/icons/trash-2';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import { useTheme } from '../../theme';
import Appui from '../../ui/Appui';
import ErreurAction from '../../ui/ErreurAction';
import EtatLecture from '../../ui/EtatLecture';
import Icone from '../../ui/Icone';
import { annoncer } from '../../ui/annoncer';
import { duAu } from '../../quand';
import Feuille from '../../verre/Feuille';
import { supprimerDeclaration } from './api';
import { cleEchec, trierDeclarations } from './regles';
import { libelleCreneau } from './textes';

const introDe = (statut, tx) => (statut === 'vacataire' ? tx.introVacataire : statut === 'permanent' ? tx.introPermanent : tx.introInconnu);

/** « du 5 janv. au 30 juin », ou un seul jour */
export const periodeDe = (d, langue) => duAu(d.date_debut, d.date_fin, langue, { majuscule: true, options: { day: 'numeric', month: 'short', year: 'numeric' } });

function Ligne({ declaration, tx, langue, onSupprimer }) {
  const { couleurs } = useTheme();
  const creneau = libelleCreneau(declaration.creneau, tx, langue);
  const voeu = declaration.disponible && declaration.preference !== 'neutre' ? tx.voeux[declaration.preference] : '';
  return (
    <View className="flex-row items-start gap-2 border-b border-filet px-4 py-3">
      <View className="flex-1 gap-1">
        <Text className="font-demi text-base text-lettre">{creneau}</Text>
        <Text className="font-texte text-sm text-lettre-attenuee">{periodeDe(declaration, langue)}</Text>
        <View className="flex-row flex-wrap items-center gap-2">
          {declaration.disponible
            ? <Text className="font-texte text-base text-lettre">{tx.disponible}</Text>
            : <Text className="rounded-pilule bg-cellule px-2 py-1 font-demi text-sm text-annule">{tx.indisponible}</Text>}
          {!declaration.disponible && declaration.raison_indisponibilite ? <Text className="font-texte text-sm text-lettre-attenuee">{declaration.raison_indisponibilite}</Text> : null}
          {voeu ? <Text className="rounded-pilule bg-cellule px-2 py-1 font-demi text-sm text-lettre">{voeu}</Text> : null}
        </View>
      </View>
      <Appui onPress={onSupprimer} accessibilityRole="button" accessibilityLabel={tx.supprimerQuoi(creneau)} className="min-h-12 min-w-12 items-center justify-center rounded-petit">
        <Icone de={Trash2} taille={20} couleur={couleurs.annule} />
      </Appui>
    </View>
  );
}

export default function PartieDisponibilites({ declarations, statut, tx, langue, coupe, onAjouter, onAbsence, onRecharger }) {
  const [aSupprimer, setASupprimer] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState('');
  const [recu, setRecu] = useState('');
  const enCours = useRef(false);
  const triees = trierDeclarations(declarations);

  const supprimer = async () => {
    if (enCours.current) return;
    if (coupe) {
      setEchec(tx.horsLigne);
      annoncer(tx.horsLigne);
      return;
    }
    enCours.current = true;
    setEnvoi(true);
    setEchec('');
    try {
      await supprimerDeclaration(aSupprimer.id_disponibilite);
      setASupprimer(null);
      setRecu(tx.supprimee);
      annoncer(tx.supprimee);
      onRecharger();
    } catch (erreur) {
      const cle = cleEchec(erreur);
      setEchec(tx[cle]);
      annoncer(tx[cle]);
      if (cle === 'refuse404') onRecharger();
    } finally {
      enCours.current = false;
      setEnvoi(false);
    }
  };

  return (
    <View className="gap-3 pb-4">
      <Text className="px-4 font-texte text-sm leading-5 text-lettre-attenuee">{introDe(statut, tx)}</Text>
      <View className="gap-2 px-4">
        <BoutonEnvoi titre={tx.ajouter} onPress={onAjouter} raison={coupe ? tx.horsLigne : ''} />
        <Appui onPress={onAbsence} accessibilityRole="button" accessibilityLabel={tx.declarerAbsence} className="min-h-12 items-center justify-center rounded-petit border border-filet px-4">
          <Text className="font-demi text-base text-lettre">{tx.declarerAbsence}</Text>
        </Appui>
      </View>
      {recu ? <Text className="px-4 font-demi text-base text-lettre" accessibilityLiveRegion="polite">{recu}</Text> : null}
      {triees.length === 0 ? <EtatLecture etat="vide" phrase={statut === 'vacataire' ? tx.videVacataire : tx.videPermanent} /> : null}
      <View>
        {triees.map((d) => (
          <Ligne key={d.id_disponibilite} declaration={d} tx={tx} langue={langue} onSupprimer={() => { setEchec(''); setRecu(''); setASupprimer(d); }} />
        ))}
      </View>
      {aSupprimer ? (
        <Feuille titre={tx.supprimerQuoi(libelleCreneau(aSupprimer.creneau, tx, langue))} fermer={() => { setASupprimer(null); setEchec(''); }}>
          <View className="gap-4 px-4 pb-4">
            <Text className="font-texte text-base leading-6 text-lettre">{tx.confirmerSuppression(libelleCreneau(aSupprimer.creneau, tx, langue))}</Text>
            {echec ? <ErreurAction>{echec}</ErreurAction> : null}
            <BoutonEnvoi titre={tx.supprimer} onPress={supprimer} envoi={envoi} raison={coupe ? tx.horsLigne : ''} />
            <Appui onPress={() => { setASupprimer(null); setEchec(''); }} accessibilityRole="button" accessibilityLabel={tx.annuler} className="min-h-12 items-center justify-center rounded-petit px-4">
              <Text className="font-demi text-base text-lettre">{tx.annuler}</Text>
            </Appui>
          </View>
        </Feuille>
      ) : null}
    </View>
  );
}
