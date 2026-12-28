// Rôle : déclarer ses disponibilités en une fois (MOB-23) : une période, disponible ou non, vœu ou raison, puis plusieurs jours et leurs heures ; un seul envoi, on reste sur l'écran, et la saisie est gardée si l'envoi échoue.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { aujourdhui } from '../../../../shared/dates.js';
import { CRENEAUX_MAX } from '../../../../shared/disponibilites.js';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import RappelErreurs from '../../formulaire/RappelErreurs';
import useErreursChamps from '../../formulaire/useErreursChamps';
import { chargerAnnees, chargerCreneaux, chargerDeclarations, declarerCreneaux } from '../../enseignant/service/api';
import ChoixCreneaux from '../../enseignant/service/ChoixCreneaux';
import { VOEUX, cleEchec, corpsLot, creneauxParJour, declarationVide, erreursDeclaration, periodeProposee, reseauCoupe } from '../../enseignant/service/regles';
import { SELECTION_VIDE, dejaDeclares, retirerPris } from '../../enseignant/service/selection';
import { textesService } from '../../enseignant/service/textes';
import FeuilleChoix from '../../etudes/FeuilleChoix';
import BoutonEntete from '../../ui/BoutonEntete';
import ChampListe from '../../ui/ChampListe';
import ErreurAction from '../../ui/ErreurAction';
import EnvoiReussi from '../../ui/EnvoiReussi';
import EtatLecture from '../../ui/EtatLecture';
import { useAnnonceIphone } from '../../ui/annoncer';

export default function DeclarerDisponibilites() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const tx = textesService(i18n.language);
  const margeBas = useSafeAreaInsets().bottom;
  const { utilisateur } = useAuth() ?? {};
  const idEnseignant = utilisateur?.id_user;
  const coupe = reseauCoupe(useNetworkState());
  const [grille, setGrille] = useState([]);
  const [declarations, setDeclarations] = useState([]);
  const [lecture, setLecture] = useState('chargement');
  const [form, setForm] = useState(() => declarationVide(utilisateur?.statut, null));
  const [selection, setSelection] = useState(SELECTION_VIDE);
  const [echec, setEchec] = useState('');
  const [recu, setRecu] = useState('');
  const [sansAjout, setSansAjout] = useState(''); // le serveur a répondu, mais rien n'a été ajouté : ni coche ni vibration
  useAnnonceIphone(sansAjout);
  const effacerBilan = () => { setRecu(''); setSansAjout(''); };
  const [envoi, setEnvoi] = useState(false);
  const [voeuOuvert, setVoeuOuvert] = useState(false);
  const { erreurs, nombre, montrer, corriger, placer, defile } = useErreursChamps();
  const enCours = useRef(false);
  // Une relecture en retard n'efface pas ce qu'un envoi plus récent vient d'ajouter
  const envois = useRef(0);

  // La lecture pose l'état à sa réponse seulement ; « Réessayer » repasse d'abord en chargement
  const lire = () =>
    Promise.all([chargerCreneaux(), chargerDeclarations(idEnseignant), chargerAnnees().catch(() => [])]).then(
      ([creneaux, existantes, annees]) => {
        setGrille(creneauxParJour(creneaux));
        setDeclarations(existantes);
        const periode = periodeProposee(annees, aujourdhui());
        setForm((f) => (f.date_debut || f.date_fin ? f : { ...f, date_debut: periode?.date_debut ?? '', date_fin: periode?.date_fin ?? '' }));
        setLecture(null);
      },
      () => setLecture(coupe ? 'horsLigne' : 'echec')
    );
  const charger = () => {
    setLecture('chargement');
    lire();
  };
  useEffect(() => { lire(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pris = dejaDeclares(grille, declarations, form);
  const total = selection.heures.length;

  const changer = (champ) => (valeur) => {
    const suivant = { ...form, [champ]: valeur };
    setForm(suivant);
    setSelection((s) => retirerPris(s, dejaDeclares(grille, declarations, suivant)));
    effacerBilan();
    corriger(champ);
  };
  const choisir = (suivante) => {
    setSelection(suivante);
    effacerBilan();
  };

  const enregistrer = async () => {
    if (enCours.current) return;
    const trouvees = Object.entries(erreursDeclaration(form)).map(([champ, cle]) => [champ, tx[cle]]);
    montrer(Object.fromEntries(trouvees), t('app.formulaire.aCorriger', { count: trouvees.length }));
    if (trouvees.length) return;
    enCours.current = true;
    setEnvoi(true);
    setEchec('');
    effacerBilan();
    try {
      const corps = corpsLot(form, selection.heures);
      const reponse = await declarerCreneaux(corps);
      envois.current += 1;
      const ce = envois.current;
      const phrase = tx.bilan(reponse?.creees ?? 0, reponse?.deja ?? 0, reponse?.contraires?.length ?? 0);
      if (reponse?.creees) setRecu(phrase);
      else setSansAjout(phrase);
      setForm((f) => ({ ...f, raison_indisponibilite: '' }));
      // Marqués tout de suite, puis relus : la relecture peut échouer sans rien perdre
      const { id_creneaux: ids, ...commun } = corps;
      setSelection((s) => ({ ...s, heures: s.heures.filter((id) => !ids.includes(id)), manques: {} }));
      const ecrits = ids.filter((id) => !reponse?.contraires?.includes(id));
      setDeclarations((d) => [...d, ...ecrits.map((id_creneau) => ({ ...commun, id_creneau }))]);
      chargerDeclarations(idEnseignant).then((lues) => { if (ce === envois.current) setDeclarations(lues); }, () => {});
    } catch (erreur) {
      setEchec(tx[cleEchec(erreur)]);
    } finally {
      enCours.current = false;
      setEnvoi(false);
    }
  };

  let raison = '';
  if (coupe) raison = tx.horsLigne;
  else if (!selection.jours.length) raison = tx.jourRequis;
  else if (!total) raison = tx.heureRequise;
  else if (total > CRENEAUX_MAX) raison = tx.tropDeCreneaux(CRENEAUX_MAX);

  const retour = <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => router.back()} />;
  const suivi = (champ) => ({ erreur: erreurs[champ], surPlace: placer(champ) });

  return (
    <Ecran titre={tx.titreAjout} espaces={false} retour={retour}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" libelleChargement={tx.chargement} /> : null}
      {lecture === 'horsLigne' || lecture === 'echec' ? (
        <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? tx.horsLigneLecture : tx.echecLecture} libelleReessayer={tx.reessayer} onReessayer={charger} />
      ) : null}
      {lecture === null ? (
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView ref={defile} className="flex-1" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
            <View className="gap-4 px-4">
              <RappelErreurs nombre={nombre} />
              <ChampDate libelle={tx.depuis} valeur={form.date_debut} onChoisir={changer('date_debut')} {...suivi('date_debut')} />
              <ChampDate libelle={tx.jusqua} valeur={form.date_fin} min={form.date_debut || undefined} onChoisir={changer('date_fin')} {...suivi('date_fin')} />
              <Choix
                libelle={tx.jeSuis}
                options={[{ id: 'oui', nom: tx.disponible }, { id: 'non', nom: tx.indisponible }]}
                valeur={form.disponible ? 'oui' : 'non'}
                onChoisir={(v) => changer('disponible')(v === 'oui')}
              />
              {form.disponible ? (
                <ChampListe libelle={tx.voeu} valeur={tx.voeux[form.preference]} onPress={() => setVoeuOuvert(true)} />
              ) : (
                <ChampTexte libelle={tx.raison} aide={tx.raisonAide} value={form.raison_indisponibilite} onChangeText={changer('raison_indisponibilite')} />
              )}
              <ChoixCreneaux grille={grille} selection={selection} pris={pris} tx={tx} langue={i18n.language} onChanger={choisir} />
            </View>
          </ScrollView>
          <View className="gap-2 border-t border-filet bg-fond px-4 pt-3" style={{ paddingBottom: margeBas + 12 }}>
            {echec ? <ErreurAction>{echec}</ErreurAction> : null}
            <EnvoiReussi>{recu}</EnvoiReussi>
            {sansAjout ? <Text className="font-texte text-base leading-6 text-lettre" accessibilityLiveRegion="polite">{sansAjout}</Text> : null}
            <BoutonEnvoi titre={tx.enregistrerCreneaux(total)} onPress={enregistrer} envoi={envoi} raison={raison} />
          </View>
        </KeyboardAvoidingView>
      ) : null}
      {voeuOuvert ? (
        <FeuilleChoix
          visible
          fermer={() => setVoeuOuvert(false)}
          titre={tx.voeu}
          options={VOEUX.map((v) => ({ cle: v, libelle: tx.voeux[v], choisi: v === form.preference, onPress: () => changer('preference')(v) }))}
        />
      ) : null}
    </Ecran>
  );
}
