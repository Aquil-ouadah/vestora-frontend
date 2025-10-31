// Importe React et le hook "useState"
import React, { useState } from 'react';
// Importe la fonction d'API pour activer la 2FA
// Assurez-vous que le chemin est correct
// --- CORRECTION --- Ajout de l'extension .js au chemin d'importation
import { enable2FA } from '../services/api.js';

// On récupère les props "authToken" (le token final) et "onLogout" (la fonction de déconnexion)
function DashboardPage({ authToken, onLogout }) {

  // --- ÉTAT (Mémoire locale) ---
  
  // États pour stocker les informations 2FA (QR Code, secret)
  const [qrCode, setQrCode] = useState(null);
  const [secretManual, setSecretManual] = useState(null);
  
  // États pour les messages de feedback
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // --- COMPORTEMENT (Fonctions) ---
  
  // Fonction appelée lors du clic sur le bouton "Activer la 2FA"
  const handleEnable2FA = async () => {
    // Réinitialise les messages
    setError(null);
    setMessage(null);
    setQrCode(null);
    setSecretManual(null);

    try {
      // Appelle la fonction "enable2FA" de notre API, en lui passant le token JWT final
      const response = await enable2FA(authToken);

      // Si l'appel réussit, on met à jour les états pour afficher les infos
      setQrCode(response.qrCode);
      setSecretManual(response.secret_manual);
      setMessage(response.message || "2FA activée ! Scannez le QR Code.");

    } catch (err) {
      // Si une erreur se produit (ex: 2FA déjà activée), on l'affiche
      setError(err.message || 'Erreur lors de l\'activation de la 2FA.');
    }
  };

  // --- AFFICHAGE (JSX) ---

  return (
    <div>
      <h2>Tableau de Bord</h2>
      <p>Vous êtes connecté !</p>

      {/* Le bouton de déconnexion appelle la fonction "onLogout" (de App.jsx) */}
      <button onClick={onLogout}>
        Déconnexion
      </button>

      <hr style={{ margin: '20px 0' }} />

      {/* Section pour activer la 2FA */}
      <div>
        <h3>Activer la Double Authentification</h3>
        <p>Renforcez la sécurité de votre compte.</p>
        {/* Ce bouton appelle la fonction handleEnable2FA */}
        <button onClick={handleEnable2FA}>
          Activer la 2FA
        </button>

        {/* Affiche les messages d'erreur ou de succès */}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {message && <p style={{ color: 'green' }}>{message}</p>}

        {/* Si le QR Code a été généré, on l'affiche */}
        {qrCode && (
          <div style={{ marginTop: '20px' }}>
            <p>Veuillez scanner ce QR Code avec votre application d'authentification (Google Authenticator, Authy, etc.) :</p>
            {/* Affiche l'image du QR Code (reçue en Data URL) */}
            <img src={qrCode} alt="QR Code 2FA" />
            <p>Ou entrez ce code manuellement :</p>
            {/* Affiche le secret pour la saisie manuelle */}
            <code style={{ background: '#eee', padding: '5px', display: 'block' }}>
              {secretManual}
            </code>
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardPage;

