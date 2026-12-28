// Rôle : feuille des filtres de l'annuaire (promotion, filière, secteur) ; le bouton dit combien de fiches attendent (G9-18).
import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { chargerAnciens } from '../api/donnees';
import BoutonEnvoi from '../formulaire/BoutonEnvoi';
import ChampTexte from '../formulaire/ChampTexte';
import ListeChoix from '../formulaire/ListeChoix';
import { annoncer } from '../ui/annoncer';
import Appui from '../ui/Appui';
import Defilement from '../verre/Defilement';
import Feuille from '../verre/Feuille';

const ATTENTE_MS = 400;
const SANS_FILTRE = { promotion: '', filiere: '', secteur: '' };

/** Une année se lit entière, ou pas du tout */
const promotionLisible = (promotion) => !promotion || /^\d{4}$/.test(promotion);

/** Rien ne change dans la liste avant « Voir » ; toucher le fond laisse les filtres comme ils étaient. */
export default function FiltresAnciens({ filtres, filieres, appliquer, fermer }) {
  const { t } = useTranslation();
  const { recherche } = filtres;
  const [brouillon, setBrouillon] = useState({ promotion: filtres.promotion, filiere: filtres.filiere, secteur: filtres.secteur });
  const [compte, setCompte] = useState({ cle: '', total: null });
  const [erreur, setErreur] = useState('');
  const { promotion, filiere, secteur } = brouillon;
  const cle = JSON.stringify([recherche, promotion, filiere, secteur]);

  useEffect(() => {
    if (!promotionLisible(promotion)) return undefined;
    let vivant = true;
    const minuterie = setTimeout(() => {
      chargerAnciens({ recherche, promotion, filiere, secteur }).then((lot) => { if (vivant) setCompte({ cle, total: lot.total }); }).catch(() => {});
    }, ATTENTE_MS);
    return () => {
      vivant = false;
      clearTimeout(minuterie);
    };
  }, [cle, recherche, promotion, filiere, secteur]);

  const maj = (champ) => (valeur) => setBrouillon((b) => ({ ...b, [champ]: valeur }));
  const voir = () => {
    if (!promotionLisible(promotion)) {
      setErreur(t('app.anciens.champs.promotion'));
      annoncer(t('app.anciens.champs.promotion'));
      return;
    }
    appliquer(brouillon);
  };
  // Le nombre ne s'écrit que s'il répond aux filtres affichés
  const connu = compte.cle === cle && compte.total !== null;
  const options = [{ id: '', nom: t('app.anciens.filiereToutes') }, ...filieres.map((f) => ({ id: f.id, nom: f.nom || f.code }))];

  return (
    <Feuille titre={t('app.anciens.filtres')} fermer={fermer} clavier style={{ maxHeight: '88%' }}>
      <Defilement contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, gap: 16 }} keyboardShouldPersistTaps="handled">
        <ChampTexte
          libelle={t('app.anciens.promotion')}
          aide={t('app.anciens.promotionAide')}
          erreur={erreur}
          value={promotion}
          onChangeText={(v) => { maj('promotion')(v); setErreur(''); }}
          keyboardType="number-pad"
          maxLength={4}
        />
        <ChampTexte libelle={t('app.anciens.secteur')} value={secteur} onChangeText={maj('secteur')} maxLength={100} returnKeyType="done" />
        {filieres.length ? <ListeChoix libelle={t('app.anciens.filiere')} options={options} valeur={filiere} onChoisir={maj('filiere')} /> : null}
        {promotion || filiere || secteur ? (
          <Appui onPress={() => { setBrouillon(SANS_FILTRE); setErreur(''); }} accessibilityRole="button" className="min-h-12 justify-center">
            <Text className="font-demi text-base text-lettre">{t('app.anciens.effacerFiltres')}</Text>
          </Appui>
        ) : null}
        <BoutonEnvoi titre={connu ? t('app.anciens.voir', { count: compte.total }) : t('app.anciens.voirResultats')} onPress={voir} classe="mb-2" />
      </Defilement>
    </Feuille>
  );
}
