import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

// Import des pages
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import Verify2FAPage from './pages/Verify2FAPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import HomePage from './pages/HomePage.jsx';
import PublishDealPage from './pages/PublishDealPage.jsx';
import DealDetailPage from './pages/DealDetailPage.jsx';
// --- AJOUT : Import de la nouvelle page ---
import SettingsPage from './pages/SettingsPage.jsx';
// --- FIN AJOUT ---

import { logoutUser } from './services/api.js';

function App() {
  // --- ÉTATS ---
  const [currentPage, setCurrentPage] = useState('login');
  const [authToken, setAuthToken] = useState(localStorage.getItem('authToken'));
  const [tempToken, setTempToken] = useState(null);
  const [resetToken, setResetToken] = useState(null);
  const [selectedDealId, setSelectedDealId] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // --- EFFET DE BORD (Inchangé) ---
  useEffect(() => {
    const path = window.location.pathname;
    const parts = path.split('/');

    if (authToken) {
      try {
        const decodedToken = jwtDecode(authToken);
        setIsAdmin(decodedToken.isAdmin || false); 
      } catch (error) {
        console.error("Token invalide:", error);
        handleLogout(); 
      }
    } else {
      setIsAdmin(false); 
    }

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
  }, [authToken]); 

  // --- GESTIONNAIRES (Callbacks) ---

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
    setSelectedDealId(null); 
    setCurrentPage('login'); 
  };

  // --- GESTIONNAIRES DE NAVIGATION ---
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

  // --- AJOUT : Navigation vers les paramètres ---
  const navigateToSettings = () => {
    setCurrentPage('settings');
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
                  onNavigateToSettings={navigateToSettings} // <-- On passe la nouvelle fonction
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
                  authToken={authToken} 
                  isAdmin={isAdmin} 
                  onBack={navigateToHome} 
               />;
      
      // --- AJOUT : Cas pour la page des paramètres ---
      case 'settings':
        return <SettingsPage
                  authToken={authToken}
                  onBack={navigateToHome}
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