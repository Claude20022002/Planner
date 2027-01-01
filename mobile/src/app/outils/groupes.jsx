// Rôle : répartir une classe en groupes (MOB-30) : par nombre ou par taille, déplacer quelqu'un, envoyer la liste aux étudiants, la partager.
import { useRef, useState } from 'react';
import { Alert, Share, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ecrireAnnonceClasse } from '../../classes/annonces';
import BoutonOutil from '../../enseignant/outils/BoutonOutil';
import ChoixClasse from '../../enseignant/outils/ChoixClasse';
import EcranOutil from '../../enseignant/outils/EcranOutil';
import { dejaEnvoyee, empreinteGroupes, reponsePerdue, tropLong } from '../../enseignant/outils/envoiGroupes';
import { deplacer, nomComplet, nombreDeGroupes, repartir, texteGroupes } from '../../enseignant/outils/groupes';
import { garderListe, lireOutils } from '../../enseignant/outils/memoire';
import { textesOutils } from '../../enseignant/outils/textes';
import { textesTirage } from '../../enseignant/outils/textesTirage';
import useClasseOutils from '../../enseignant/outils/useClasseOutils';
import FeuilleChoix from '../../etudes/FeuilleChoix';
import ChampPas from '../../formulaire/ChampPas';
import Choix from '../../formulaire/Choix';
import Appui from '../../ui/Appui';
import EnvoiReussi from '../../ui/EnvoiReussi';
import ErreurAction from '../../ui/ErreurAction';
import Groupe from '../../ui/Groupe';
import PiedAction from '../../ui/PiedAction';
import confirmer from '../../ui/confirmer';

const DEPART = { nombre: 4, taille: 4 };

export default function Groupes() {
  const { i18n } = useTranslation();
  const tx = textesOutils(i18n.language);
  const jeu = textesTirage(i18n.language);
  const outil = useClasseOutils();
  const [mode, setMode] = useState('nombre');
  const [valeurs, setValeurs] = useState(DEPART);
  const [choisi, setChoisi] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  // { cle, texte } : le refus d'un envoi reste à la classe pour laquelle il est parti
  const [refus, setRefus] = useState(null);
  const occupe = useRef(false);
  const { eleves = [], groupes, garder, classe } = outil;
  const idClasse = classe?.id ?? null;
  const [idVu, setIdVu] = useState(idClasse);
  const liste = groupes?.liste ?? [];
  const valeur = Math.min(valeurs[mode], eleves.length);
  const nombre = nombreDeGroupes(eleves.length, mode, valeur);
  const envoye = dejaEnvoyee(groupes);
  const perdu = groupes?.envoi?.etat === 'perdu' && groupes.envoi.empreinte === empreinteGroupes(liste);

  if (idClasse !== idVu) {
    setIdVu(idClasse);
    setRefus(null);
    setChoisi(null);
  }

  const former = () => {
    if (envoi || occupe.current) return;
    setRefus(null);
    garder({ groupes: { liste: repartir(eleves, nombre), retouche: false } });
  };
  const demander = () => (groupes?.retouche
    ? confirmer({ titre: tx.refaire, message: tx.refaireAide, annuler: tx.annuler, action: tx.refaire, surAction: former })
    : former());
  const partager = () => Share.share({ message: texteGroupes(liste, tx.groupe) }).catch(() => {});
  const vers = (rang) => {
    if (envoi || occupe.current) return;
    setRefus(null);
    garder({ groupes: { liste: deplacer(liste, choisi.id_user, rang), retouche: true } });
  };

  const poserEnvoi = (cle, session, empreinte, etat) => {
    if (lireOutils().session !== session) return;
    const actuel = lireOutils().listes[cle]?.groupes;
    if (!actuel || empreinteGroupes(actuel.liste) !== empreinte) return;
    garderListe(cle, { groupes: { ...actuel, envoi: { empreinte, etat } } });
  };

  const publier = async (cle, idGroupe, session, listeFigee, titre, corps) => {
    if (occupe.current) return;
    occupe.current = true;
    setEnvoi(true);
    setRefus(null);
    const empreinte = empreinteGroupes(listeFigee);
    try {
      await ecrireAnnonceClasse({ idGroupe, titre, corps, envoyerEmail: false });
      poserEnvoi(cle, session, empreinte, 'ok');
    } catch (erreur) {
      if (reponsePerdue(erreur)) poserEnvoi(cle, session, empreinte, 'perdu');
      else if (lireOutils().session === session) setRefus({ cle, texte: jeu.echecEnvoi });
    }
    occupe.current = false;
    setEnvoi(false);
  };

  const demanderEnvoi = () => {
    if (!liste.length || envoye || envoi || occupe.current || !classe) return;
    const titre = jeu.titreAnnonce;
    const corps = texteGroupes(liste, tx.groupe);
    if (tropLong(corps)) {
      setRefus({ cle: classe.id, texte: jeu.tropLong });
      return;
    }
    const cle = classe.id;
    const idGroupe = classe.id_groupe;
    const session = lireOutils().session;
    const listeFigee = liste;
    Alert.alert(jeu.envoyerTitre(classe.nom), jeu.envoyerAide(liste.length), [
      { text: tx.annuler, style: 'cancel' },
      { text: jeu.envoyerAction, onPress: () => publier(cle, idGroupe, session, listeFigee, titre, corps) },
    ], { cancelable: true });
  };

  return (
    <EcranOutil titre={tx.outils.groupes.titre} pied={eleves.length ? <PiedAction libelle={liste.length ? tx.refaire : tx.former(nombre)} onPress={demander} raison={envoi ? jeu.envoiEnCours : undefined} /> : null}>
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
                <Appui key={e.id_user} onPress={() => { if (!envoi) setChoisi(e); }} accessibilityRole="button" accessibilityLabel={nomComplet(e)} accessibilityHint={tx.aideDeplacer} className="min-h-12 justify-center px-4 py-2">
                  <Text className="font-texte text-base text-lettre">{nomComplet(e)}</Text>
                </Appui>
              ))}
            </Groupe>
          </View>
        ))}
        {liste.length ? (
          <View className="gap-3 px-4">
            {envoye ? <EnvoiReussi>{jeu.envoyes}</EnvoiReussi> : null}
            {perdu ? <ErreurAction>{jeu.perdu}</ErreurAction> : null}
            {refus?.cle === idClasse ? <ErreurAction>{refus.texte}</ErreurAction> : null}
            {envoye ? null : envoi ? (
              <View accessibilityRole="button" accessibilityState={{ disabled: true, busy: true }} accessibilityLabel={jeu.envoiEnCours} className="min-h-12 items-center justify-center self-center rounded-petit border border-filet px-4">
                <Text className="font-demi text-base text-lettre">{jeu.envoiEnCours}</Text>
              </View>
            ) : <BoutonOutil libelle={jeu.envoyer} onPress={demanderEnvoi} />}
            <BoutonOutil libelle={tx.partager} onPress={partager} />
          </View>
        ) : null}
      </ChoixClasse>
      <FeuilleChoix
        visible={Boolean(choisi) && !envoi}
        titre={choisi ? tx.deplacer(nomComplet(choisi)) : ''}
        fermer={() => setChoisi(null)}
        options={liste.map((membres, i) => ({ cle: String(i), libelle: tx.groupe(i + 1), choisi: membres.some((e) => e.id_user === choisi?.id_user), onPress: () => vers(i) }))}
      />
    </EcranOutil>
  );
}
