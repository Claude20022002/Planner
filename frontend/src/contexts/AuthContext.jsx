import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import i18n from '../i18n';
import { stockageAppelsUtilise } from '../services/appelHorsLigneStockage';
import { oublierLotsDuStudio } from '../components/studio-planification/oubliLot';
import { oublierBrouillons } from '../components/studio/joueur/brouillonQuestionnaire';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const compteAppel = isAuthenticated && user?.role === 'enseignant' ? String(user.id_user) : null;

    // Le lot du studio et les brouillons de questionnaire (sessionStorage) ne survivent pas à la déconnexion, d'où qu'elle vienne
    useEffect(() => {
        const oublier = () => {
            oublierLotsDuStudio();
            oublierBrouillons();
        };
        window.addEventListener('auth:logout', oublier);
        return () => window.removeEventListener('auth:logout', oublier);
    }, []);

    useEffect(() => {
        if (stockageAppelsUtilise()) import('../services/appelHorsLigne').then(({ appelsDuCompte }) => appelsDuCompte(null)).catch(() => {});
    }, []);

    useEffect(() => {
        if (!compteAppel) return undefined;
        let actif = true;
        let suivi;
        const demarrer = () => {
            if (!stockageAppelsUtilise() || suivi) return;
            suivi = import('../services/appelHorsLigne').then((appels) => actif && appels.suivreAppels(compteAppel));
        };
        const deconnexionDistante = () => {
            window.dispatchEvent(new CustomEvent('auth:logout'));
            setUser(null);
            setIsAuthenticated(false);
        };
        demarrer();
        window.addEventListener('planner:appels-hors-ligne', demarrer);
        window.addEventListener('storage', demarrer);
        window.addEventListener('auth:deconnexion-distante', deconnexionDistante);
        window.addEventListener('auth:session-appel-expiree', deconnexionDistante);
        return () => {
            actif = false;
            suivi?.then((arreter) => arreter && arreter());
            window.removeEventListener('planner:appels-hors-ligne', demarrer);
            window.removeEventListener('storage', demarrer);
            window.removeEventListener('auth:deconnexion-distante', deconnexionDistante);
            window.removeEventListener('auth:session-appel-expiree', deconnexionDistante);
        };
    }, [compteAppel]);

    // Vérifier si l'utilisateur est connecté au chargement
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const data = await authAPI.getMe();
            setUser(data.user);
            setIsAuthenticated(true);
            window.dispatchEvent(new CustomEvent('auth:payload', { detail: data }));
        } catch (error) {
            // Ne pas logger les erreurs de connexion pour éviter le spam
            // Un visiteur non connecté (401) n'est pas une erreur
            if (!error.isConnectionError && error.status !== 401) {
                console.error('Erreur de vérification auth:', error);
            }
            // Pas de session : on vide l'état local, sans appel de déconnexion inutile au serveur
            if (error.status === 401 || error.message?.includes('401')) {
                setUser(null);
                setIsAuthenticated(false);
            } else if (error.isConnectionError) {
                // Si erreur de connexion, garder le token mais marquer comme non authentifié
                // L'utilisateur pourra réessayer quand le serveur sera disponible
                setIsAuthenticated(false);
            }
        } finally {
            setLoading(false);
        }
    };

    const ouvrirSession = (data) => {
        setUser(data.user);
        setIsAuthenticated(true);
        window.dispatchEvent(new CustomEvent('auth:payload', { detail: data }));
    };

    // Second temps de la connexion (double authentification) : code de l'application ou de secours
    const verifierMfa = async (defi, code) => {
        try {
            const data = await authAPI.mfaVerifier(defi, code);
            ouvrirSession(data);
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const login = async (email, password) => {
        try {
            const data = await authAPI.login({ email, password });
            // Double authentification : pas encore de session, le code est demandé
            if (data.mfa_requis) return { success: false, mfa: true, defi: data.defi };
            setUser(data.user);
            setIsAuthenticated(true);
            window.dispatchEvent(new CustomEvent('auth:payload', { detail: data }));
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        try {
            if (compteAppel && stockageAppelsUtilise()) {
                const { quitterAppels } = await import('../services/appelHorsLigne');
                const quitter = await quitterAppels(compteAppel, () => window.confirm(i18n.t('appelHorsLigne.deconnexion')));
                if (!quitter) return false;
            }
        } catch {
            window.alert(i18n.t('appelHorsLigne.purgeImpossible'));
            return false;
        }
        try {
            await authAPI.logout();
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        } finally {
            localStorage.removeItem('token');
            window.dispatchEvent(new CustomEvent('auth:logout'));
            setUser(null);
            setIsAuthenticated(false);
        }
        return true;
    };

    const value = {
        user,
        loading,
        isAuthenticated,
        login,
        verifierMfa,
        logout,
        checkAuth,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

