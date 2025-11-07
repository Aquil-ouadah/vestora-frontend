import React, { useState, useEffect } from 'react';

// Import des pages d'authentification (Sprint 1)
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Verify2FAPage from './pages/Verify2FAPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';

// --- AJOUT (SPRINT 2) ---
// On remplace l'ancien DashboardPage par les nouvelles pages
import HomePage from './pages/HomePage.jsx';
import PublishDealPage from './pages/PublishDealPage.jsx';
import DealDetailPage from './pages/DealDetailPage.jsx';
// --- FIN AJOUT ---

// On importe logoutUser (on garde celui du Sprint 1)
import { logoutUser } from './services/api.js';

function App() {
  // --- ÉTATS (Mis à jour) ---
  // On garde les états du Sprint 1
  const [currentPage, setCurrentPage] = useState('login');
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [tempToken, setTempToken] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  
  // --- AJOUT (SPRINT 2) ---
  // Nouvel état pour savoir quel deal afficher en détail
  const [selectedDealId, setSelectedDealId] = useState(null);
  // --- FIN AJOUT ---

  // --- EFFET DE BORD (Mis à jour) ---
  // Gère la page à afficher au chargement (gestion du token, URL de reset)
  useEffect(() => {
    const path = window.location.pathname;
    const parts = path.split('/');

    if (parts[1] === 'reset-password' && parts[2]) {
      // Cas 1: L'URL est pour réinitialiser le mot de passe
      setResetToken(parts[2]);
      setCurrentPage('resetPassword');
    } else if (authToken) {
      // Cas 2: L'utilisateur est connecté
      // MODIFIÉ : Le "dashboard" est maintenant la "home" (fil d'actualité)
      setCurrentPage('home'); 
      if (path !== '/') {
         window.history.replaceState({}, '', '/');
      }
    } else {
      // Cas 3: L'utilisateur n'est pas connecté
      setCurrentPage('login');
      if (path !== '/') {
         window.history.replaceState({}, '', '/');
      }
    }
  }, [authToken]); // Se redéclenche si l'utilisateur se connecte/déconnecte

  // --- GESTIONNAIRES (Callbacks Sprint 1) ---

  const handleLoginSuccess = (finalToken) => {
    localStorage.setItem('authToken', finalToken);
    setAuthToken(finalToken);
    setTempToken(null);
  };

  const handleRequires2FA = (receivedTempToken) => {
    setTempToken(receivedTempToken);
    setCurrentPage('verify2fa');
  };

  const handleLogout = () => {
    if (authToken) {
      logoutUser(authToken).catch(console.error);
    }
    localStorage.removeItem('authToken');
    setAuthToken(null);
    setSelectedDealId(null); // Nettoie l'ID du deal en cours
    setCurrentPage('login'); // Force le retour au login
  };

  // --- NOUVEAUX GESTIONNAIRES (SPRINT 2) ---
  const navigateToPublish = () => {
    setCurrentPage('publishDeal');
  };

  const navigateToHome = () => {
    setSelectedDealId(null); // Nettoie l'ID
    setCurrentPage('home');
  };

  const navigateToDetail = (dealId) => {
    setSelectedDealId(dealId); // Stocke l'ID du deal à voir
    setCurrentPage('dealDetail'); // Change de page
  };
  // --- FIN AJOUTS ---

  // --- RENDU (Mis à jour) ---
  const renderPage = () => {
    switch (currentPage) {
      // --- PAGES SPRINT 1 (Inchangées) ---
      case 'register':
        return <RegisterPage 
                  onRegisterSuccess={() => setCurrentPage('login')} 
                  navigateToLogin={() => setCurrentPage('login')}
               />;
      case 'verify2fa':
        return <Verify2FAPage 
                  tempToken={tempToken} 
                  onVerificationSuccess={handleLoginSuccess} 
               />;
      case 'resetPassword':
        return <ResetPasswordPage 
                  token={resetToken}
                  onResetSuccess={() => {
                    setResetToken(null);
                    setCurrentPage('login');
                    window.history.replaceState({}, '', '/');
                  }}
               />;
      case 'forgotPassword':
        return <ForgotPasswordPage 
                  onNavigateToLogin={() => setCurrentPage('login')} 
               />;
      
      // --- PAGES SPRINT 2 (Nouvelles) ---
      case 'home':
        // C'est la nouvelle page principale
        return <HomePage
                  onLogout={handleLogout}
                  onPublishClick={navigateToPublish}
                  onDealClick={navigateToDetail} // Pour aller au détail
               />;
      
      case 'publishDeal':
        // La page de formulaire
        return <PublishDealPage
                  authToken={authToken}
                  onBack={navigateToHome} // Pour retourner à l'accueil
                  onPublishSuccess={navigateToHome} // Retour à l'accueil après succès
               />;
               
      case 'dealDetail':
        // La page de détail
        return <DealDetailPage
                  dealId={selectedDealId}
                  onBack={navigateToHome} // Pour retourner à l'accueil
               />;

      // --- Page de Login (default) ---
      case 'login':
      default:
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
      {/* On n'affiche que la page active */}
      {renderPage()}
    </div>
  );
}

export default App;