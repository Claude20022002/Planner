// Rôle : nouvelle déclaration de disponibilité (MOB-23, lot 2), le formulaire du site en plein écran : le jour, puis l'heure (chef, 27 déc.), du et au (période en cours proposée), disponible ou indisponible, vœu ou raison ; contrôles du site seulement, saisie gardée si l'envoi échoue.
import { useEffect, useRef, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useNetworkState } from 'expo-network';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { aujourdhui } from '../../../../shared/dates.js';
import { useAuth } from '../../auth/AuthContext';
import Ecran from '../../board/Ecran';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import ChampDate from '../../formulaire/ChampDate';
import ChampTexte from '../../formulaire/ChampTexte';
import Choix from '../../formulaire/Choix';
import { chargerAnnees, chargerCreneaux, creerDeclaration } from '../../enseignant/service/api';
import {
  VOEUX, cleEchec, corpsDeclaration, creneauxParJour, declarationVide, erreursDeclaration, periodeProposee, reseauCoupe,
} from '../../enseignant/service/regles';
import { textesService } from '../../enseignant/service/textes';
import { deA } from '../../quand';
import FeuilleChoix from '../../etudes/FeuilleChoix';
import BoutonEntete from '../../ui/BoutonEntete';
import ChampListe from '../../ui/ChampListe';
import ErreurAction from '../../ui/ErreurAction';
import EtatLecture from '../../ui/EtatLecture';
import { annoncer } from '../../ui/annoncer';

export default function NouvelleDeclaration() {
  const router = useRouter();
  const { i18n } = useTranslation();
  const tx = textesService(i18n.language);
  const { utilisateur } = useAuth() ?? {};
  const coupe = reseauCoupe(useNetworkState());
  const [jours, setJours] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [form, setForm] = useState(() => declarationVide(utilisateur?.statut, null));
  const [erreurs, setErreurs] = useState({});
  const [echec, setEchec] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [feuille, setFeuille] = useState(null);
  const enCours = useRef(false);

  // La lecture pose l'état à sa réponse seulement ; « Réessayer » repasse d'abord en chargement
  const lire = () =>
    Promise.all([chargerCreneaux(), chargerAnnees().catch(() => [])]).then(
      ([creneaux, annees]) => {
        setJours(creneauxParJour(creneaux));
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

  const changer = (champ) => (valeur) => {
    setForm((f) => ({ ...f, [champ]: valeur }));
    setErreurs((e) => ({ ...e, [champ === 'id_creneau' ? 'creneau' : champ === 'date_debut' ? 'debut' : champ === 'date_fin' ? 'fin' : champ]: undefined }));
  };

  const enregistrer = async () => {
    if (enCours.current) return;
    const trouvees = erreursDeclaration(form);
    setErreurs(trouvees);
    const premiere = Object.values(trouvees)[0];
    if (premiere) {
      annoncer(tx[premiere]);
      return;
    }
    if (coupe) {
      setEchec(tx.horsLigne);
      annoncer(tx.horsLigne);
      return;
    }
    enCours.current = true;
    setEnvoi(true);
    setEchec('');
    try {
      await creerDeclaration(corpsDeclaration(form));
      annoncer(tx.enregistree);
      router.back();
    } catch (erreur) {
      const cle = cleEchec(erreur);
      setEchec(tx[cle]);
      annoncer(tx[cle]);
    } finally {
      enCours.current = false;
      setEnvoi(false);
    }
  };

  const heures = (jours ?? []).find((j) => j.jour === form.jour)?.liste ?? [];
  const nomHeure = (c) => deA(c.heure_debut, c.heure_fin, i18n.language, { majuscule: true });
  const heureChoisie = heures.find((c) => c.id_creneau === form.id_creneau);
  // Un autre jour a d'autres heures : l'heure choisie est à reprendre
  const choisirJour = (jour) => {
    setForm((f) => (f.jour === jour ? f : { ...f, jour, id_creneau: null }));
    setErreurs((e) => ({ ...e, creneau: undefined }));
  };
  const FEUILLES = {
    jour: { titre: tx.jour, options: (jours ?? []).map(({ jour }) => ({ cle: jour, libelle: tx.jours[jour] ?? jour, choisi: jour === form.jour, onPress: () => choisirJour(jour) })) },
    heure: { titre: tx.heure, options: heures.map((c) => ({ cle: c.id_creneau, libelle: nomHeure(c), choisi: c.id_creneau === form.id_creneau, onPress: () => changer('id_creneau')(c.id_creneau) })) },
    voeu: { titre: tx.voeu, options: VOEUX.map((v) => ({ cle: v, libelle: tx.voeux[v], choisi: v === form.preference, onPress: () => changer('preference')(v) })) },
  };

  const retour = <BoutonEntete icone={ArrowLeft} libelle={tx.retour} onPress={() => router.back()} />;
  const libelleErreur = (cle) => (cle ? tx[cle] : '');

  return (
    <Ecran titre={tx.titreAjout} espaces={false} retour={retour}>
      {lecture === 'chargement' ? <EtatLecture etat="chargement" libelleChargement={tx.chargement} /> : null}
      {lecture === 'horsLigne' || lecture === 'echec' ? (
        <EtatLecture etat={lecture} phrase={lecture === 'horsLigne' ? tx.horsLigneLecture : tx.echecLecture} libelleReessayer={tx.reessayer} onReessayer={charger} />
      ) : null}
      {lecture === null ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 16, paddingHorizontal: 16, paddingBottom: 24 }}>
          <ChampListe
            libelle={tx.jour}
            valeur={form.jour ? tx.jours[form.jour] ?? form.jour : ''}
            placeholder={tx.choisirJour}
            onPress={() => setFeuille('jour')}
            erreur={form.jour ? '' : libelleErreur(erreurs.creneau)}
          />
          <ChampListe
            libelle={tx.heure}
            valeur={heureChoisie ? nomHeure(heureChoisie) : ''}
            placeholder={tx.choisirHeure}
            onPress={() => setFeuille('heure')}
            desactive={!form.jour}
            aide={form.jour ? '' : tx.jourAvant}
            erreur={form.jour ? libelleErreur(erreurs.creneau) : ''}
          />
          <ChampDate libelle={tx.depuis} valeur={form.date_debut} onChoisir={changer('date_debut')} erreur={libelleErreur(erreurs.debut)} />
          <ChampDate libelle={tx.jusqua} valeur={form.date_fin} min={form.date_debut || undefined} onChoisir={changer('date_fin')} erreur={libelleErreur(erreurs.fin)} />
          <Choix
            libelle={tx.jeSuis}
            options={[{ id: 'oui', nom: tx.disponible }, { id: 'non', nom: tx.indisponible }]}
            valeur={form.disponible ? 'oui' : 'non'}
            onChoisir={(v) => setForm((f) => ({ ...f, disponible: v === 'oui' }))}
          />
          {form.disponible ? (
            <ChampListe libelle={tx.voeu} valeur={tx.voeux[form.preference]} onPress={() => setFeuille('voeu')} />
          ) : (
            <ChampTexte
              libelle={tx.raison}
              aide={tx.raisonAide}
              value={form.raison_indisponibilite}
              onChangeText={changer('raison_indisponibilite')}
              accessibilityLabel={tx.raison}
            />
          )}
          {echec ? <ErreurAction>{echec}</ErreurAction> : null}
          <BoutonEnvoi titre={tx.enregistrer} onPress={enregistrer} envoi={envoi} raison={coupe ? tx.horsLigne : ''} />
        </ScrollView>
      ) : null}
      {feuille ? <FeuilleChoix visible fermer={() => setFeuille(null)} {...FEUILLES[feuille]} /> : null}
    </Ecran>
  );
}
