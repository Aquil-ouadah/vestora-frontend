// Importe React et le hook "useState" pour gérer l'état du formulaire
import React, { useState } from 'react';
// Importe la fonction d'API que nous avons créée
// Assurez-vous que le chemin est correct depuis le dossier 'pages'
// --- CORRECTION --- Retrait de l'extension .js, Vite devrait la résoudre automatiquement
import { registerUser } from '../services/api';

// On définit le composant RegisterPage.
// On récupère les fonctions passées par App.jsx en tant que "props".
// 'onRegisterSuccess' sera appelée après une inscription réussie (pour naviguer vers le login).
// 'navigateToLogin' sera appelée si l'utilisateur clique sur le bouton "Déjà un compte ?".
function RegisterPage({ onRegisterSuccess, navigateToLogin }) {
  
  // --- ÉTAT (Mémoire locale du composant) ---
  
  // Crée un état "name" pour stocker la valeur du champ nom
  const [name, setName] = useState('');
  // Crée un état "email" pour stocker la valeur du champ email
  const [email, setEmail] = useState('');
  // Crée un état "password" pour stocker la valeur du champ mot de passe
  const [password, setPassword] = useState('');
  // Crée un état "error" pour stocker les messages d'erreur à afficher
  const [error, setError] = useState(null);
  // Crée un état "isLoading" pour savoir si une requête est en cours
  const [isLoading, setIsLoading] = useState(false);

  // --- COMPORTEMENT (Fonctions) ---

  // Cette fonction est appelée lorsque l'utilisateur soumet le formulaire
  const handleSubmit = async (event) => {
    // Empêche le navigateur de recharger la page
    event.preventDefault();

    // Réinitialise les erreurs et active l'état de chargement
    setError(null);
    setIsLoading(true);

    try {
      // Appelle la fonction registerUser de notre service API avec les données du formulaire
      // (Rappel : notre backend attend "name", "email", "password")
      await registerUser(name, email, password);

      // Si l'inscription réussit (pas d'erreur levée par apiFetch)...
      // On appelle la fonction "onRegisterSuccess" (qui vient de App.jsx)
      // pour dire à App.jsx de changer la page (typiquement, vers 'login').
      onRegisterSuccess();
      
    } catch (err) {
      // Si l'API renvoie une erreur (ex: email déjà pris), on l'affiche.
      setError(err.message || 'Une erreur inconnue est survenue lors de l\'inscription.');
    } finally {
      // Dans tous les cas (succès ou échec), on désactive l'état de chargement.
      setIsLoading(false);
    }
  };

  // --- AFFICHAGE (JSX) ---

  return (
    <div>
      <h2>Page d'Inscription</h2>
      {/* Le formulaire appelle handleSubmit lors de la soumission */}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="register-name">Nom :</label>
          <input
            id="register-name"
            type="text"
            value={name} // Lie la valeur du champ à l'état "name"
            onChange={(e) => setName(e.target.value)} // Met à jour l'état "name"
            required // Champ requis
          />
        </div>
        <div>
          <label htmlFor="register-email">Email :</label>
          <input
            id="register-email"
            type="email"
            value={email} // Lie la valeur du champ à l'état "email"
            onChange={(e) => setEmail(e.target.value)} // Met à jour l'état "email"
            required
          />
        </div>
        <div>
          <label htmlFor="register-password">Mot de passe :</label>
          <input
            id="register-password"
            type="password"
            value={password} // Lie la valeur du champ à l'état "password"
            onChange={(e) => setPassword(e.target.value)} // Met à jour l'état "password"
            required
          />
        </div>
        
        {/* Affiche le message d'erreur s'il y en a un */}
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Inscription...' : "S'inscrire"}
        </button>
      </form>
      
      {/* Bouton pour naviguer vers la page de connexion */}
      <p>Déjà un compte ?</p>
      <button type="button" onClick={navigateToLogin}>
        Aller à la connexion
      </button>
    </div>
  );
}

export default RegisterPage;

