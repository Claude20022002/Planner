// Rôle : écran de connexion du renouveau : un seul écran, trois temps — l'adresse de l'école, le compte,
// puis le code de double authentification s'il est demandé. Il appelle les mêmes fonctions que l'écran
// existant (auth/AuthContext, installation.js) et n'en modifie aucune.
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ErreurConnexion, useAuth } from '../../auth/AuthContext';
import { origine } from '../../config';
import { identiteEcole } from '../../ecole';
import { domaineDe } from '../../installation';
import Bouton from '../../renouveau/Bouton';
import Champ from '../../renouveau/Champ';
import ChoixEcole from '../../renouveau/ChoixEcole';
import Ecran from '../../renouveau/Ecran';
import EnTete from '../../renouveau/EnTete';
import Fiche from '../../renouveau/Fiche';
import Texte from '../../renouveau/Texte';
import { ESPACES } from '../../renouveau/jetons';
import { useTheme } from '../../renouveau/Theme';

export default function Connexion() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const { etat, connexion, verifierCode, deconnexion } = useAuth();
  const [ecoleChoisie, setEcoleChoisie] = useState(() => Boolean(origine()));
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [defi, setDefi] = useState(null);
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  if (etat === 'chargement') return null;

  const retour = { surPress: () => (router.canGoBack() ? router.back() : router.replace('/renouveau')), nom: t('renouveau:commun.retour') };
  const message = erreur ? (
    <Texte variante="secondaire" teinte={theme.statuts.annule.texte}>
      {erreur}
    </Texte>
  ) : null;

  const tenter = async (action) => {
    setErreur('');
    setEnvoi(true);
    try {
      await action();
    } catch (e) {
      if (e instanceof ErreurConnexion && e.cle === 'app.code.expire') setDefi(null);
      setErreur(t(e instanceof ErreurConnexion ? e.cle : 'app.connexion.erreurReseau'));
    } finally {
      setEnvoi(false);
    }
  };

  const valider = () => {
    if (!identifiant.trim() || !motDePasse) return setErreur(t('renouveau:connexion.champs'));
    return tenter(async () => {
      try {
        const { defi: nouveau } = await connexion(identifiant.trim(), motDePasse);
        if (nouveau) {
          setDefi(nouveau);
          setCode('');
        }
      } finally {
        setMotDePasse('');
      }
    });
  };

  const validerCode = () => {
    if (!code.trim()) return undefined;
    return tenter(async () => {
      try {
        await verifierCode(defi, code.trim());
      } finally {
        setCode('');
      }
    });
  };

  // Session déjà ouverte : l'adresse de l'école ne se change pas connecté, et l'écran n'a rien à demander
  if (etat !== 'deconnecte') {
    const aChanger = etat === 'motDePasseAChanger';
    return (
      <Ecran defiler>
        <EnTete titre={t('renouveau:connexion.session')} retour={retour} />
        <Texte variante="corps">{t(aChanger ? 'renouveau:connexion.motDePasseAChanger' : 'renouveau:connexion.sessionTexte')}</Texte>
        <Bouton titre={t('renouveau:connexion.ouvrir')} onPress={() => router.replace(aChanger ? '/changer-mot-de-passe' : '/')} />
        <Bouton variante="secondaire" titre={t('renouveau:connexion.deconnecter')} onPress={deconnexion} />
      </Ecran>
    );
  }

  if (defi) {
    return (
      <Ecran defiler>
        <EnTete titre={t('renouveau:connexion.code')} sousTitre={t('renouveau:connexion.codeAide')} retour={retour} />
        <Champ
          libelle={t('renouveau:connexion.code')}
          value={code}
          onChangeText={setCode}
          autoFocus
          autoCapitalize="characters"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={12}
          returnKeyType="go"
          onSubmitEditing={validerCode}
          editable={!envoi}
        />
        {message}
        <Bouton titre={t('renouveau:connexion.validerCode')} onPress={validerCode} charge={envoi} />
        <Bouton variante="discret" titre={t('renouveau:connexion.recommencer')} onPress={() => { setDefi(null); setErreur(''); }} />
      </Ecran>
    );
  }

  if (!ecoleChoisie) {
    return (
      <Ecran defiler>
        <EnTete titre={t('renouveau:connexion.titre')} sousTitre={t('renouveau:connexion.ecoleAide')} retour={retour} />
        <ChoixEcole surChoisie={() => setEcoleChoisie(true)} />
      </Ecran>
    );
  }

  return (
    <Ecran defiler>
      <EnTete titre={t('renouveau:connexion.titre')} sousTitre={t('renouveau:connexion.sousTitre')} retour={retour} />
      <Fiche style={{ gap: ESPACES[2] }}>
        <Texte variante="secondaire">{t('renouveau:connexion.ecoleCourante', { ecole: identiteEcole().nom })}</Texte>
        <Texte variante="legende" role="lettreDouce">
          {domaineDe(origine())}
        </Texte>
        <Bouton variante="discret" titre={t('renouveau:connexion.changer')} onPress={() => setEcoleChoisie(false)} />
      </Fiche>
      <Champ
        libelle={t('renouveau:connexion.identifiant')}
        aide={t('renouveau:connexion.identifiantAide')}
        value={identifiant}
        onChangeText={setIdentifiant}
        autoCapitalize="none"
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        editable={!envoi}
      />
      <Champ
        libelle={t('renouveau:connexion.motDePasse')}
        secret
        afficher={t('renouveau:connexion.afficher')}
        masquer={t('renouveau:connexion.masquer')}
        value={motDePasse}
        onChangeText={setMotDePasse}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={valider}
        editable={!envoi}
      />
      {message}
      <Bouton titre={t('renouveau:connexion.valider')} onPress={valider} charge={envoi} />
      <Bouton variante="discret" titre={t('app.connexion.oublie')} onPress={() => router.push('/mot-de-passe-oublie')} />
    </Ecran>
  );
}
