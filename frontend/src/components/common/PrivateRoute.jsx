import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';
import { pageOuverte } from '../../utils/droits';
import { cheminSuivantSur } from '../../utils/redirection';
import { adresseArrivee } from '../../routes/arrivee';
import AccesRefuse from './AccesRefuse';

/**
 * Route protégée (ADM-01 lot d) : un compte connecté, puis les droits de la page.
 * @param {string|null} page - motif de la route dans DROITS_PAGES (layouts/navigation/droitsPages.js) ;
 *   null = tout compte connecté. Fermée : le message et le retour aux applications (Q4), sans monter la page.
 *   Le serveur applique les mêmes droits.
 */
export default function PrivateRoute({ children, page = null }) {
    const { isAuthenticated, loading, user } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '100vh',
                }}
            >
                <CircularProgress />
            </Box>
        );
    }

    if (!isAuthenticated) {
        // Retour après connexion, seulement vers un chemin autorisé (QR de l'appel…)
        const suivant = cheminSuivantSur(`${location.pathname}${location.search}`);
        return <Navigate to={suivant ? `/connexion?next=${encodeURIComponent(suivant)}` : '/connexion'} replace />;
    }

    // Mot de passe provisoire : rien d'autre tant qu'il n'est pas changé (le serveur bloque aussi)
    if (user?.must_change_password) {
        return <Navigate to="/changer-mot-de-passe" replace />;
    }

    // Administrateur sans double authentification : à configurer d'abord (le serveur bloque aussi)
    if (user?.mfa_a_configurer && location.pathname !== '/securite') {
        return <Navigate to="/securite" replace />;
    }

    if (!pageOuverte(user, page)) {
        // Page fermée à ce compte : le message, et le retour vers son adresse d'arrivée (la grille)
        return <AccesRefuse retour={adresseArrivee(user?.role)} />;
    }

    return children;
}
