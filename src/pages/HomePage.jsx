import React, { useState, useEffect, useCallback } from 'react'; // <-- Ajout de useCallback
import { getDeals } from '../services/api.js';
import DealCard from '../components/DealCard.jsx';

/**
 * Page d'accueil (le nouveau "Dashboard")
 * (Mis à jour avec barre de recherche)
 */
function HomePage({ authToken, onLogout, onPublishClick, onDealClick, onNavigateToSettings }) {
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // --- AJOUT : État pour le champ de recherche ---
  const [searchTerm, setSearchTerm] = useState('');

  // --- MODIFICATION : On utilise useCallback pour mémoriser la fonction ---
  // Cela évite de re-créer la fonction à chaque rendu
  const fetchDeals = useCallback(async (searchQuery = '') => {
    setIsLoading(true);
    setError(null);
    try {
      // On passe le terme de recherche à la fonction de l'API
      const data = await getDeals(searchQuery);
      // Tri du plus récent au plus ancien (on le garde ici)
      const sortedData = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setDeals(sortedData);
    } catch (err) {
      setError("Impossible de charger les deals. " + err.message);
    } finally {
      setIsLoading(false);
    }
  }, []); // useCallback n'a pas de dépendances ici

  // Au chargement initial, on récupère tous les deals (inchangé)
  useEffect(() => {
    fetchDeals(); // Appelle fetchDeals('') par défaut
  }, [fetchDeals]); // L'effet dépend de la fonction mémorisée

  // --- AJOUT : Gère la soumission du formulaire de recherche ---
  const handleSearchSubmit = (event) => {
    event.preventDefault(); // Empêche la page de se recharger
    fetchDeals(searchTerm); // Lance une nouvelle recherche avec le terme
  };
  // --- FIN AJOUT ---

  // --- Fonction de mise à jour des votes (inchangée) ---
  const handleVoteSuccess = (dealId, newLikeCount, newDislikeCount) => {
    setDeals(currentDeals => 
      currentDeals.map(deal => {
        if (deal.id === dealId) {
          return { 
            ...deal, 
            like_count: newLikeCount, 
            dislike_count: newDislikeCount 
          };
        }
        return deal;
      })
    );
  };
  // --- FIN ---

  return (
    <div>
      <header style={{ 
        display: 'flex', 
        flexDirection: 'column', // Pour empiler sur mobile
        gap: '15px', 
        padding: '10px 20px', 
        borderBottom: '1px solid #ccc' 
      }}>
        
        {/* Ligne 1: Titre et Boutons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h2>Vestora - Fil d'actualité</h2>
          <div style={{ display: 'flex', flexShrink: 0, gap: '10px' }}>
            <button onClick={onPublishClick}>
              Publier un deal
            </button>
            <button onClick={onNavigateToSettings} style={{ background: '#eee', color: '#333', border: '1px solid #ccc' }}>
              Mon Compte / 2FA
            </button>
            <button onClick={onLogout}>
              Déconnexion
            </button>
          </div>
        </div>
        
        {/* --- AJOUT : Ligne 2: Barre de Recherche --- */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', width: '100%', maxWidth: '600px', margin: '0 auto' }}>
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un deal (par titre, description ou ticker)..."
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box', border: '1px solid #ccc', borderRadius: '4px 0 0 4px' }}
          />
          <button
            type="submit"
            style={{ padding: '8px 12px', background: 'blue', color: 'white', border: 'none', borderRadius: '0 4px 4px 0', cursor: 'pointer' }}
          >
            Rechercher
          </button>
        </form>
        {/* --- FIN AJOUT --- */}
        
      </header>

      <main style={{ padding: '20px' }}>
        {isLoading && <p style={{ textAlign: 'center' }}>Chargement des deals...</p>}
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        
        {!isLoading && !error && (
          <div>
            {deals.length === 0 ? (
              // --- MODIFICATION : Message si aucun résultat ---
              <p style={{ textAlign: 'center', fontStyle: 'italic' }}>
                {searchTerm ? `Aucun résultat trouvé pour "${searchTerm}".` : "Aucun deal n'a été publié pour le moment."}
              </p>
              // --- FIN MODIFICATION ---
            ) : (
              <div className="deal-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {deals.map(deal => (
                  <DealCard 
                    key={deal.id} 
                    deal={deal} 
                    authToken={authToken} 
                    onVoteSuccess={handleVoteSuccess}
                    onClick={() => onDealClick(deal.id)} 
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default HomePage;