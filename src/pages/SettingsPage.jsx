// Importe React et le hook "useState"
import React, { useState } from 'react';
// Importe la fonction d'API pour activer la 2FA
import { enable2FA } from '../services/api.js';

// On récupère les props "authToken" et "onBack" (pour retourner à l'accueil)
function SettingsPage({ authToken, onBack }) {

  // --- ÉTAT (Mémoire locale) ---
  const [qrCode, setQrCode] = useState(null);
  const [secretManual, setSecretManual] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  // --- COMPORTEMENT (Fonctions) ---
  
  // Fonction appelée lors du clic sur le bouton "Activer la 2FA"
  const handleEnable2FA = async () => {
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
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour à l'accueil
      </button>
      
      <h2>Paramètres du Compte</h2>

      <hr style={{ margin: '20px 0' }} />

      {/* Section pour activer la 2FA */}
      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px' }}>
        <h3>Activer la Double Authentification</h3>
        <p>Renforcez la sécurité de votre compte.</p>
        
        <button onClick={handleEnable2FA} style={{ padding: '8px 12px', background: '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Activer la 2FA
        </button>

        {/* Affiche les messages d'erreur ou de succès */}
        {error && <p style={{ color: 'red', fontSize: '12px' }}>{error}</p>}
        {message && <p style={{ color: 'green', fontSize: '12px' }}>{message}</p>}

        {/* Si le QR Code a été généré, on l'affiche */}
        {qrCode && (
          <div style={{ marginTop: '20px' }}>
            <p>Veuillez scanner ce QR Code avec votre application d'authentification (Google Authenticator, Authy, etc.) :</p>
            <img src={qrCode} alt="QR Code 2FA" />
            <p>Ou entrez ce code manuellement :</p>
            <code style={{ background: '#eee', padding: '5px', display: 'block' }}>
              {secretManual}
            </code>
          </div>
        )}
      </div>
      
      {/* (On pourra ajouter d'autres paramètres ici plus tard, ex: changer le mot de passe) */}
      
    </div>
  );
}

export default SettingsPage;