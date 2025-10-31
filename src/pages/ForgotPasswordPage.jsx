// On importe React et le hook "useState"
import React, { useState } from 'react';
// On importe la future fonction d'API (que nous allons créer à l'étape 2)
import { forgotPassword } from '../services/api.js';

// On définit le composant
function ForgotPasswordPage({ onNavigateToLogin }) {
  // --- ÉTAT ---
  const [email, setEmail] = useState('');
  // État pour les messages (succès ou erreur)
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- COMPORTEMENT ---
  const handleSubmit = async (event) => {
    event.preventDefault(); // Empêche le rechargement de la page
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      // On appelle la fonction de l'API (que nous allons créer)
      const response = await forgotPassword(email);
      // On affiche le message de succès (sécurisé) renvoyé par le backend
      setMessage(response.message);
    } catch (err) {
      // En cas d'erreur, on affiche l'erreur
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- AFFICHAGE ---
  return (
    <div>
      <h2>Mot de Passe Oublié</h2>
      <p>Entrez votre email pour recevoir un lien de réinitialisation.</p>
      
      {/* Affiche le message de succès (ex: "Si un compte existe...") */}
      {message && <p style={{ color: 'green' }}>{message}</p>}

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="forgot-email">Email :</label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {/* Affiche le message d'erreur */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Envoi...' : 'Envoyer le lien'}
        </button>
      </form>

      <button type="button" onClick={onNavigateToLogin}>
        Retour à la connexion
      </button>
    </div>
  );
}

export default ForgotPasswordPage;
