// Importe React et le hook "useState"
import React, { useState } from 'react';
// Importe la *nouvelle* fonction d'API que nous allons créer
import { resetPassword } from '../services/api.js'; // Le chemin correct est 'services'

// On définit le composant
// Il reçoit le 'token' (de l'URL) et 'onResetSuccess' (pour naviguer)
function ResetPasswordPage({ token, onResetSuccess }) {
  // --- ÉTAT ---
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // --- COMPORTEMENT ---
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setMessage(null);

    // Vérification simple que les mots de passe correspondent
    if (password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return; // Arrête l'exécution
    }

    // On active le chargement
    setIsLoading(true);

    try {
      // On appelle la nouvelle fonction de l'API (que nous allons créer à l'étape 2)
      // On lui passe le token (de l'URL) et le nouveau mot de passe
      const response = await resetPassword(token, password);
      
      // On affiche le message de succès
      setMessage(response.message);

      // On attend 2 secondes puis on exécute la fonction de succès
      // (pour que l'utilisateur ait le temps de lire le message)
      setTimeout(() => {
        onResetSuccess();
      }, 2000);

    } catch (err) {
      // En cas d'erreur (ex: token invalide, mdp trop faible...)
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- AFFICHAGE ---
  return (
    <div>
      <h2>Réinitialiser votre mot de passe</h2>
      
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="reset-password">Nouveau mot de passe :</label>
          <input
            id="reset-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength="12" // On peut ajouter les validations ici aussi
          />
        </div>
        <div>
          <label htmlFor="reset-confirm-password">Confirmer le mot de passe :</label>
          <input
            id="reset-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength="12"
          />
        </div>

        {/* Affiche le message de succès (ex: "Mot de passe réinitialisé !") */}
        {message && <p style={{ color: 'green' }}>{message}</p>}
        
        {/* Affiche le message d'erreur */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading || message}>
          {/* Si un message de succès est affiché, on désactive aussi */}
          {isLoading ? 'Réinitialisation...' : 'Changer le mot de passe'}
        </button>
      </form>
    </div>
  );
}

export default ResetPasswordPage;

