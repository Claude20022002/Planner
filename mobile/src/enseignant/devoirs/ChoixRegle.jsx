// Rôle : ce qui se passe après la date limite d'un devoir (COU-02, lot 2) : copies en retard acceptées, acceptées jusqu'à une seconde date, ou dépôt fermé. L'effet du choix est écrit dessous.
import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Choix from '../../formulaire/Choix';
import ChoixEcheance from './ChoixEcheance';
import { REGLES } from './regle';

/** `valeur` : `{ regle, fermeture }` ; `regles` : celles encore possibles ; une seule ne se choisit pas. */
export default function ChoixRegle({ valeur, regles = REGLES, erreur, onChanger }) {
  const { t } = useTranslation();
  if (regles.length < 2) return null;
  return (
    <>
      <Choix
        libelle={t('app.devoirsEnseignant.apresLimite')}
        options={regles.map((r) => ({ id: r, nom: t(`app.devoirsEnseignant.regles.${r}`) }))}
        valeur={valeur.regle}
        onChoisir={(regle) => onChanger({ ...valeur, regle })}
      />
      <Text className="font-texte text-sm leading-5 text-lettre-attenuee">{t(`app.devoirsEnseignant.regles.${valeur.regle}Aide`)}</Text>
      {valeur.regle === 'delai' ? (
        <ChoixEcheance
          libelle={t('app.devoirsEnseignant.finDepots')}
          libelleHeure={t('app.devoirsEnseignant.heureFin')}
          valeur={valeur.fermeture}
          erreur={erreur}
          onChanger={(fermeture) => onChanger({ ...valeur, fermeture })}
        />
      ) : null}
    </>
  );
}
