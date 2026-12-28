// Rôle : créer un projet de filière en brouillon depuis le téléphone (MOB-23, lot 4) : filière parmi celles qu'il gère, année, titre, cours ou projet annuel, groupes, premier jalon facultatif ; refus et réponse perdue gardent la saisie. Encadrant, livrables, équipes et pièces restent au site.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import ChampTexte, { Libelle } from '../../formulaire/ChampTexte';
import ChampDate from '../../formulaire/ChampDate';
import Choix from '../../formulaire/Choix';
import ListeChoix from '../../formulaire/ListeChoix';
import BoutonEnvoi from '../../formulaire/BoutonEnvoi';
import Appui from '../../ui/Appui';
import EtatLecture, { classerLecture } from '../../ui/EtatLecture';
import ErreurAction from '../../ui/ErreurAction';
import { annoncer } from '../../ui/annoncer';
import { phraseRefus } from '../../refus/phrase';
import { chargerChoix, chargerReferentiel, creerProjetFiliere } from './api';
import { CHAMPS_VIDES, corpsProjet, validerProjet } from './formulaire';

const reponsePerdue = (erreur) => !erreur?.statut || erreur.statut >= 500 || erreur.statut === 408;

/** `utilisateur` : le compte (responsabilités, portées) ; `onCree(id)` : le brouillon existe. */
export default function FormulaireProjet({ utilisateur, onCree }) {
  const { t } = useTranslation();
  const tx = (cle) => t(`app.projetsEnseignant.${cle}`);
  const [base, setBase] = useState(null);
  const [lecture, setLecture] = useState('chargement');
  const [choix, setChoix] = useState({ cours: [], groupes: [] });
  const [champs, setChamps] = useState(CHAMPS_VIDES);
  const [erreurs, setErreurs] = useState({});
  const [refus, setRefus] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [essai, setEssai] = useState(0);

  useEffect(() => {
    let actif = true;
    chargerReferentiel(utilisateur).then(
      (lu) => {
        if (!actif) return;
        setBase(lu);
        setLecture(null);
        setChamps((c) => ({ ...c, idFiliere: lu.filieres.length === 1 ? lu.filieres[0].id : c.idFiliere, idAnnee: lu.annees[0]?.id ?? null }));
      },
      (e) => actif && setLecture(classerLecture(e)),
    );
    return () => { actif = false; };
  }, [utilisateur, essai]);

  useEffect(() => {
    let actif = true;
    if (!champs.idFiliere || !champs.idAnnee) return undefined;
    chargerChoix(champs.idFiliere, champs.idAnnee).then((lu) => actif && setChoix(lu), () => actif && setChoix({ cours: [], groupes: [] }));
    return () => { actif = false; };
  }, [champs.idFiliere, champs.idAnnee]);

  const changer = (cle, valeur, erreur) => {
    setChamps((c) => ({ ...c, [cle]: valeur, ...(cle === 'idFiliere' || cle === 'idAnnee' ? { idCours: null, groupes: [] } : {}) }));
    if (erreur && erreurs[erreur]) setErreurs((e) => ({ ...e, [erreur]: '' }));
  };
  const basculerGroupe = (id) => changer('groupes', champs.groupes.includes(id) ? champs.groupes.filter((g) => g !== id) : [...champs.groupes, id]);

  const enregistrer = async () => {
    if (envoi) return undefined;
    setRefus('');
    const fautes = validerProjet(champs, base?.annees);
    const lues = Object.fromEntries(Object.entries(fautes).map(([k, v]) => [k, tx(v)]));
    setErreurs(lues);
    const premiere = Object.values(lues)[0];
    if (premiere) return annoncer(premiere);
    setEnvoi(true);
    try {
      const id = await creerProjetFiliere(corpsProjet(champs));
      setEnvoi(false);
      return onCree?.(id);
    } catch (e) {
      setEnvoi(false);
      return setRefus(reponsePerdue(e) ? tx('nonConfirme') : phraseRefus(t, e, 'app.projetsEnseignant.nonConfirme'));
    }
  };

  if (lecture === 'chargement') return <EtatLecture etat="chargement" />;
  if (lecture) return <EtatLecture etat={lecture} phrase={tx('referentielEchec')} libelleReessayer={t('app.tableau.reessayer')} onReessayer={() => { setLecture('chargement'); setEssai((n) => n + 1); }} />;
  if (!base.filieres.length || !base.annees.length) return <EtatLecture etat="vide" phrase={tx('sansReferentiel')} />;

  const annee = base.annees.find((a) => a.id === champs.idAnnee);
  return (
    <View className="gap-4">
      <ListeChoix libelle={tx('filiere')} options={base.filieres} valeur={champs.idFiliere} onChoisir={(id) => changer('idFiliere', id, 'filiere')} erreur={erreurs.filiere} />
      <ListeChoix libelle={tx('annee')} options={base.annees} valeur={champs.idAnnee} onChoisir={(id) => changer('idAnnee', id, 'annee')} erreur={erreurs.annee} />
      <ChampTexte libelle={tx('titreProjet')} value={champs.titre} maxLength={255} erreur={erreurs.titre} onChangeText={(v) => changer('titre', v, 'titre')} />
      <ChampTexte libelle={tx('description')} value={champs.description} multiline maxLength={5000} onChangeText={(v) => changer('description', v)} />
      <Choix libelle={tx('rattachement')} options={[{ id: 'cours', nom: tx('auCours') }, { id: 'annuel', nom: tx('annuel') }]} valeur={champs.type} onChoisir={(v) => changer('type', v, 'rattachement')} />
      {champs.type === 'cours'
        ? <ListeChoix libelle={tx('cours')} options={choix.cours} valeur={champs.idCours} onChoisir={(id) => changer('idCours', id, 'rattachement')} erreur={erreurs.rattachement} />
        : <ChampTexte libelle={tx('nomAnnuel')} value={champs.nomAnnuel} maxLength={255} erreur={erreurs.rattachement} onChangeText={(v) => changer('nomAnnuel', v, 'rattachement')} />}
      <View className="gap-1" accessibilityLabel={tx('groupes')}>
        <Libelle>{tx('groupes')}</Libelle>
        {!choix.groupes.length ? <Text className="font-texte text-sm text-lettre-attenuee">{tx('aucunGroupe')}</Text> : null}
        <View className="flex-row flex-wrap gap-2">
          {choix.groupes.map((g) => {
            const coche = champs.groupes.includes(g.id);
            return (
              <Appui key={g.id} onPress={() => basculerGroupe(g.id)} accessibilityRole="checkbox" accessibilityState={{ checked: coche }} accessibilityLabel={g.nom} className={`min-h-12 justify-center rounded-pilule px-3 ${coche ? 'bg-accent' : 'border border-filet'}`}>
                <Text className={`font-demi text-sm ${coche ? 'text-sur-accent' : 'text-lettre'}`}>{g.nom}</Text>
              </Appui>
            );
          })}
        </View>
      </View>
      <Text className="font-demi text-base text-lettre" accessibilityRole="header">{tx('jalon')}</Text>
      <ChampTexte libelle={tx('titreJalon')} value={champs.jalonTitre} maxLength={255} erreur={erreurs.jalon} onChangeText={(v) => changer('jalonTitre', v, 'jalon')} />
      <ChampDate libelle={tx('dateJalon')} valeur={champs.jalonDate} min={annee?.debut} depart={annee?.debut} onChoisir={(iso) => changer('jalonDate', iso, 'jalon')} />
      {refus ? <ErreurAction>{refus}</ErreurAction> : null}
      <BoutonEnvoi titre={tx('enregistrer')} onPress={enregistrer} envoi={envoi} />
    </View>
  );
}
