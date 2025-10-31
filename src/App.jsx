// On importe React, et les hooks "useState" et "useEffect"
import React, { useState, useEffect } from 'react';
// On commente le CSS car nous ne l'utilisons pas encore
// import './App.css';

// On importe les 4 pages que nous avons créées
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Verify2FAPage from './pages/Verify2FAPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';

// On importe la fonction de déconnexion de notre service API
// (Nous en aurons besoin pour le bouton de déconnexion)
// Note: Assurez-vous que le chemin './services/api.js' est correct.
import { logoutUser } from './services/api.js';

function App() {
  // --- ÉTAT (Mémoire du composant) ---
  
  // État pour savoir quelle page afficher
  const [currentPage, setCurrentPage] = useState('login'); // login, register, verify2fa, dashboard
  
  // État pour stocker le token JWT final.
  // On essaie de le récupérer depuis le localStorage au démarrage.
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  
  // État pour stocker le token JWT temporaire (pour le flux 2FA)
  const [tempToken, setTempToken] = useState(null);
  const [resetToken, setResetToken] = useState(null);

  // --- EFFET DE BORD (Action au démarrage) ---

  // Ce hook "useEffect" s'exécute une seule fois au chargement de l'application.
  // Il sert à vérifier si l'utilisateur est déjà connecté.
  useEffect(() => {
    // On vérifie l'URL actuelle pour voir si c'est une demande de réinitialisation
    const path = window.location.pathname; // ex: /reset-password/TOKEN...
    const parts = path.split('/');

    if (parts[1] === 'reset-password' && parts[2]) {
      // CAS 1: On est sur une URL de réinitialisation de mot de passe
      const tokenFromUrl = parts[2];
      setResetToken(tokenFromUrl);       // On stocke le token
      setCurrentPage('resetPassword'); // On affiche la page de réinitialisation
    
    } else if (authToken) {
      // CAS 2: L'utilisateur est déjà connecté (comportement normal)
      setCurrentPage('dashboard');
    
    } else {
      // CAS 3: L'utilisateur n'est ni en réinitialisation, ni connecté
      setCurrentPage('login');
      // (Optionnel) Si on arrive ici, on nettoie l'URL pour la remettre à "/"
      if (path !== '/') {
        window.history.replaceState({}, '', '/');
      }
    }
  }, [authToken]); // Cet effet se redéclenchera si 'authToken' change.

  // --- FONCTIONS DE GESTION (Callbacks) ---

  // Appelée par LoginPage ou Verify2FAPage après une connexion réussie
  const handleLoginSuccess = (finalToken) => {
    localStorage.setItem('authToken', finalToken); // 1. Stocke le token final dans le navigateur
    setAuthToken(finalToken); // 2. Met à jour l'état React (ce qui déclenche l'effet ci-dessus)
    setTempToken(null); // 3. Nettoie le token temporaire (s'il y en avait un)
    // setCurrentPage('dashboard'); // 4. L'effet "useEffect" s'occupe de changer la page
  };

  // Appelée par LoginPage si la 2FA est requise
  const handleRequires2FA = (receivedTempToken) => {
    setTempToken(receivedTempToken); // 1. Stocke le token temporaire
    setCurrentPage('verify2fa'); // 2. Affiche la page de vérification 2FA
  };

  // Appelée par DashboardPage pour se déconnecter
  const handleLogout = () => {
    // On pourrait appeler l'API de logout, mais ce n'est pas critique pour JWT
    // if (authToken) {
    //   logoutUser(authToken).catch(console.error);
    // }
    localStorage.removeItem('authToken'); // 1. Supprime le token du navigateur
    setAuthToken(null); // 2. Met à jour l'état (ce qui déclenche l'effet)
    // setCurrentPage('login'); // 3. L'effet "useEffect" s'occupe de changer la page
  };

  // --- RENDU (Ce qui s'affiche) ---

  // Fonction pour afficher la bonne page en fonction de l'état
  const renderPage = () => {
    switch (currentPage) {
      case 'register':
        // On passe une fonction "onRegisterSuccess" à la page d'inscription
        // pour qu'elle puisse nous dire de retourner au login après succès.
        return <RegisterPage onRegisterSuccess={() => setCurrentPage('login')} />;
      
      case 'verify2fa':
        // On passe le token temporaire et la fonction de succès à la page de vérification
        return <Verify2FAPage 
                 tempToken={tempToken} 
                 onVerificationSuccess={handleLoginSuccess} 
               />;
      
      case 'dashboard':
        // On passe la fonction de déconnexion à la page du tableau de bord
        return <DashboardPage 
                 authToken={authToken} 
                 onLogout={handleLogout} 
               />;
      case 'resetPassword':
      return <ResetPasswordPage 
                token={resetToken} // On lui passe le token de l'URL
                onResetSuccess={() => {
                  // Après succès, on nettoie tout et on va au login
                  setResetToken(null);
                  setCurrentPage('login');
                  window.history.replaceState({}, '', '/'); // Nettoie l'URL
                }}
              />;
      case 'forgotPassword':
            return <ForgotPasswordPage 
                        onNavigateToLogin={() => setCurrentPage('login')} 
                    />;
      case 'login':
      default:
        // On passe les fonctions de succès (normal et 2FA) et de navigation
        // à la page de connexion.
        return <LoginPage 
                 onLoginSuccess={handleLoginSuccess} 
                 onRequires2FA={handleRequires2FA} 
                 navigateToRegister={() => setCurrentPage('register')} 
                 navigateToForgotPassword={() => setCurrentPage('forgotPassword')}
               />;
    }
  };

  return (
    <div className="App">
      <h1>Vestora MVP</h1>
      
      {/* Affiche la page correspondante */}
      {renderPage()}
      
      {/* On garde les boutons de navigation temporaires pour le moment, 
          même si la logique de App.jsx gère déjà les transitions. */}
      <hr />
      <p>Navigation de test (temporaire) :</p>
      <button onClick={() => setCurrentPage('login')}>Aller à Connexion</button>
      <button onClick={() => setCurrentPage('register')}>Aller à Inscription</button>
      <button onClick={() => setCurrentPage('dashboard')}>Aller au Dashboard</button>
      <button onClick={() => setCurrentPage('verify2fa')}>Aller à Verify 2FA</button>
    </div>
  );
}

export default App;

