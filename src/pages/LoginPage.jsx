// Importe React et le hook "useState" pour gérer l'état du formulaire
import React, { useState } from 'react';
// Importe la fonction d'API que nous avons créée à l'étape 3
// --- CORRECTION --- Rétablissement du bon chemin d'importation
import { loginUser } from '../services/api.js';

// On définit le composant LoginPage.
// On ajoute la nouvelle prop "navigateToForgotPassword"
function LoginPage({ onLoginSuccess, onRequires2FA, navigateToRegister, navigateToForgotPassword }) {
  
  // --- ÉTAT (Mémoire locale du composant) ---
  
  // Crée un état "email" pour stocker la valeur du champ email
  const [email, setEmail] = useState('');
  // Crée un état "password" pour stocker la valeur du champ mot de passe
  const [password, setPassword] = useState('');
  // Crée un état "error" pour stocker les messages d'erreur à afficher
  const [error, setError] = useState(null);
  // Crée un état "isLoading" pour savoir si une requête est en cours (pour désactiver le bouton)
  const [isLoading, setIsLoading] = useState(false);

  // --- COMPORTEMENT (Fonctions) ---

  // Cette fonction est appelée lorsque l'utilisateur soumet le formulaire
  const handleSubmit = async (event) => {
    // Empêche le navigateur de recharger la page (comportement par défaut des formulaires)
    event.preventDefault();

    // Réinitialise les erreurs et active l'état de chargement
    setError(null);
    setIsLoading(true);

    try {
      // Appelle la fonction loginUser de notre service API avec les données du formulaire
      const response = await loginUser(email, password);

      // Le serveur a répondu. On vérifie la réponse.
      if (response.requires2FA) {
        // CAS 1: La 2FA est requise.
        // On appelle la fonction "onRequires2FA" (qui vient de App.jsx)
        // en lui passant le token temporaire reçu.
        onRequires2FA(response.tempToken);
      } else if (response.token) {
        // CAS 2: Connexion réussie (pas de 2FA).
        // On appelle la fonction "onLoginSuccess" (qui vient de App.jsx)
        // en lui passant le token final reçu.
        onLoginSuccess(response.token);
      }
      
    } catch (err) {
      // Si l'API renvoie une erreur (gérée par apiFetch), on l'attrape ici.
      // On met à jour l'état "error" pour afficher le message à l'utilisateur.
      setError(err.message || 'Une erreur inconnue est survenue.');
    } finally {
      // Que ce soit un succès ou un échec, on désactive l'état de chargement.
      setIsLoading(false);
    }
  };

  // --- NOUVELLE FONCTION ---
  // Gère le clic sur "Mot de passe oublié"
  const handleForgotPasswordClick = (event) => {
    event.preventDefault(); // Empêche le lien de recharger la page
    if (navigateToForgotPassword) {
      navigateToForgotPassword(); // Appelle la fonction passée par App.jsx
    } else {
      console.warn("La prop 'navigateToForgotPassword' n'a pas été fournie à LoginPage.");
    }
  };

  // --- AFFICHAGE (JSX) ---

  return (
    <div>
      <h2>Connexion VESTORA</h2>
      {/* Le formulaire appelle handleSubmit lors de la soumission */}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email">Email :</label>
          <input
            id="login-email"
            type="email"
            value={email} // Lie la valeur du champ à l'état "email"
            // Met à jour l'état "email" à chaque frappe
            onChange={(e) => setEmail(e.target.value)}
            required // Champ requis par le navigateur
          />
        </div>
        <div>
          <label htmlFor="login-password">Mot de passe :</label>
          <input
            id="login-password"
            type="password"
            value={password} // Lie la valeur du champ à l'état "password"
            // Met à jour l'état "password" à chaque frappe
            onChange={(e) => setPassword(e.target.value)}
            required // Champ requis
          />
        </div>
        
        {/* Affiche le message d'erreur s'il y en a un */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading}>
          {/* Affiche "Connexion..." si la requête est en cours */}
          {isLoading ? 'Connexion...' : 'BOUTON MODIFIE'}
        </button>
      </form>
      
      {/* --- AJOUT DU LIEN "MOT DE PASSE OUBLIÉ" --- */}
      <a 
        href="#" 
        onClick={handleForgotPasswordClick} 
        style={{ display: 'inline-block', marginTop: '10px', color: 'blue', cursor: 'pointer' }}
      >
        Mot de passe oublié ?
      </a>
      
      {/* Bouton pour naviguer vers la page d'inscription */}
      <p style={{ marginTop: '20px' }}>Pas encore de compte ?</p>
      <button type="button" onClick={navigateToRegister}>
        Aller à l'inscription
      </button>
    </div>
  );
}

export default LoginPage;

