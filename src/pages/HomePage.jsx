import React, { useState, useEffect } from 'react';
import { getDeals } from '../services/api.js';
import DealCard from '../components/DealCard.jsx';

/**
 * Page d'accueil (le nouveau "Dashboard")
 * (Mis à jour pour ajouter le bouton Paramètres)
 */
// On récupère la nouvelle prop onNavigateToSettings
function HomePage({ authToken, onLogout, onPublishClick, onDealClick, onNavigateToSettings }) {
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Au chargement de la page, récupérer les deals (inchangé)
  useEffect(() => {
    const fetchDeals = async () => {
      try {
        setIsLoading(true);
        const data = await getDeals();
        const sortedData = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setDeals(sortedData);
      } catch (err) {
        setError("Impossible de charger les deals. " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeals();
  }, []); 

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
      {/* --- MODIFICATION : Ajout du bouton "Mon Compte" --- */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid #ccc' }}>
        <h2>Vestora - Fil d'actualité</h2>
        <div>
          <button onClick={onPublishClick} style={{ marginRight: '10px' }}>
            Publier un deal
          </button>
          {/* Le nouveau bouton qui mène à la page des paramètres / 2FA */}
          <button onClick={onNavigateToSettings} style={{ marginRight: '10px', background: '#eee', color: '#333', border: '1px solid #ccc' }}>
            Mon Compte / 2FA
          </button>
          <button onClick={onLogout}>
            Déconnexion
          </button>
        </div>
      </header>
      {/* --- FIN MODIFICATION --- */}


      <main style={{ padding: '20px' }}>
        {isLoading && <p>Chargement des deals...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        
        {!isLoading && !error && (
          <div>
            {deals.length === 0 ? (
              <p>Aucun deal n'a été publié pour le moment.</p>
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