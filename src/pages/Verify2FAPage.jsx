// Importe React et le hook "useState" pour gérer l'état du formulaire
import React, { useState } from 'react';
// Importe la fonction d'API que nous avons créée
import { verify2FA } from '../services/api';

// On définit le composant Verify2FAPage.
// On récupère le 'tempToken' et la fonction 'onVerificationSuccess' passés par App.jsx
function Verify2FAPage({ tempToken, onVerificationSuccess }) {
  
  // --- ÉTAT (Mémoire locale du composant) ---
  
  // Crée un état "otpCode" pour stocker la valeur du code à 6 chiffres
  const [otpCode, setOtpCode] = useState('');
  // Crée un état "error" pour stocker les messages d'erreur à afficher
  const [error, setError] = useState(null);
  // Crée un état "isLoading" pour savoir si une requête est en cours
  const [isLoading, setIsLoading] = useState(false);

  // --- COMPORTEMENT (Fonctions) ---

  // Cette fonction est appelée lorsque l'utilisateur soumet le formulaire
  const handleSubmit = async (event) => {
    // Empêche le navigateur de recharger la page
    event.preventDefault();

    // Vérification simple côté client
    if (!otpCode || otpCode.length !== 6) {
      setError("Veuillez entrer un code à 6 chiffres.");
      return;
    }

    // Réinitialise les erreurs et active l'état de chargement
    setError(null);
    setIsLoading(true);

    try {
      // Appelle la fonction verify2FA de notre service API
      // avec le token temporaire (passé en prop) et le code OTP (de l'état)
      const response = await verify2FA(tempToken, otpCode);

      // Si la vérification réussit, le backend renvoie le token FINAL
      if (response.token) {
        // On appelle la fonction "onVerificationSuccess" (qui vient de App.jsx)
        // en lui passant le token final. App.jsx s'occupera de stocker
        // le token et de nous rediriger vers le dashboard.
        onVerificationSuccess(response.token);
      } else {
        // Sécurité au cas où le backend renvoie un succès mais pas de token
        setError("La vérification a réussi mais aucun token n'a été reçu.");
      }
      
    } catch (err) {
      // Si l'API renvoie une erreur (ex: code invalide), on l'affiche.
      setError(err.message || 'Une erreur inconnue est survenue.');
    } finally {
      // Dans tous les cas, on désactive l'état de chargement.
      setIsLoading(false);
    }
  };

  // --- AFFICHAGE (JSX) ---

  return (
    <div>
      <h2>Vérification 2FA</h2>
      <p>Veuillez entrer le code à 6 chiffres de votre application d'authentification.</p>
      
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="otp-code">Code OTP :</label>
          <input
            id="otp-code"
            type="text"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            maxLength={6} // Limite la saisie à 6 caractères
            required
          />
        </div>
        
        {/* Affiche le message d'erreur s'il y en a un */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Vérification...' : 'Valider'}
        </button>
      </form>
    </div>
  );
}

export default Verify2FAPage;
