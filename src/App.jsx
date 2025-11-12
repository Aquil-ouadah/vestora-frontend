import React, { useState, useEffect } from 'react';
// --- AJOUT : Import de jwt-decode ---
import { jwtDecode } from 'jwt-decode';
// --- FIN AJOUT ---

// Import des pages
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Verify2FAPage from './pages/Verify2FAPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import PublishDealPage from './pages/PublishDealPage.jsx';
import DealDetailPage from './pages/DealDetailPage.jsx';
import EditDealPage from './pages/EditDealPage.jsx'; // <-- AJOUT

import { logoutUser } from './services/api.js';

function App() {
  // --- ÉTATS ---
  const [currentPage, setCurrentPage] = useState('login');
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [tempToken, setTempToken] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const [selectedDealId, setSelectedDealId] = useState(null);
  
  // --- AJOUT : Nouvel état pour l'ID de l'utilisateur ---
  const [currentUserId, setCurrentUserId] = useState(null);
  // --- FIN AJOUT ---

  // --- EFFET DE BORD (Mis à jour pour décoder le token) ---
  useEffect(() => {
    const path = window.location.pathname;
    const parts = path.split('/');

    // --- AJOUT : Logique de décodage du token ---
    if (authToken) {
      try {
        const decodedToken = jwtDecode(authToken);
        setCurrentUserId(decodedToken.userId); // Stocke l'ID de l'utilisateur
      } catch (error) {
        console.error("Token invalide:", error);
        handleLogout(); // Si le token est corrompu, on déconnecte
      }
    } else {
      setCurrentUserId(null); // Pas de token, pas d'ID
    }
    // --- FIN AJOUT ---

    if (parts[1] === 'reset-password' && parts[2]) {
      setResetToken(parts[2]);
      setCurrentPage('resetPassword');
    } else if (authToken) {
      setCurrentPage('home'); 
      if (path !== '/') {
         window.history.replaceState({}, '', '/');
      }
    } else {
      setCurrentPage('login');
      if (path !== '/') {
         window.history.replaceState({}, '', '/');
      }
    }
  }, [authToken]); // Se redéclenche si l'authToken change

  // --- GESTIONNAIRES (Callbacks) ---

  const handleLoginSuccess = (finalToken) => {
    localStorage.setItem('authToken', finalToken);
    setAuthToken(finalToken); // Le "useEffect" ci-dessus va s'activer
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
    setAuthToken(null); // Le "useEffect" va s'activer
    setSelectedDealId(null); 
    setCurrentPage('login'); 
  };

  // --- GESTIONNAIRES DE NAVIGATION (Sprint 2) ---
  const navigateToPublish = () => {
    setCurrentPage('publishDeal');
  };

  const navigateToHome = () => {
    setSelectedDealId(null);
    setCurrentPage('home');
  };

  const navigateToDetail = (dealId) => {
    setSelectedDealId(dealId); 
    setCurrentPage('dealDetail');
  };

  // --- AJOUT : Navigation vers la page d'édition ---
  const navigateToEdit = (dealId) => {
    setSelectedDealId(dealId);
    setCurrentPage('editDeal');
  };
  // --- FIN AJOUT ---

  // --- RENDU (Mis à jour) ---
  const renderPage = () => {
    switch (currentPage) {
      // --- PAGES SPRINT 1 ---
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
      
      // --- PAGES SPRINT 2 ---
      case 'home':
        return <HomePage
                  authToken={authToken}
                  onLogout={handleLogout}
                  onPublishClick={navigateToPublish}
                  onDealClick={navigateToDetail}
               />;
      
      case 'publishDeal':
        return <PublishDealPage
                  authToken={authToken}
                  onBack={navigateToHome} 
                  onPublishSuccess={navigateToHome}
               />;
               
      case 'dealDetail':
        return <DealDetailPage
                  dealId={selectedDealId}
                  authToken={authToken} // <-- On passe le token (pour delete)
                  currentUserId={currentUserId} // <-- On passe l'ID (pour afficher les boutons)
                  onBack={navigateToHome} 
                  onNavigateToEdit={navigateToEdit} // <-- On passe la fonction d'édition
               />;
      
      // --- AJOUT : Cas pour la page d'édition ---
      case 'editDeal':
        return <EditDealPage
                  dealId={selectedDealId}
                  authToken={authToken}
                  onEditSuccess={() => navigateToDetail(selectedDealId)} // Retourne au détail après succès
                  onBack={() => navigateToDetail(selectedDealId)} // Retourne au détail si on annule
                />;
      // --- FIN AJOUT ---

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
      {renderPage()}
    </div>
  );
}

export default App;