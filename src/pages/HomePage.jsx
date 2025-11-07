import React, { useState, useEffect } from 'react';
import { getDeals } from '../services/api.js'; // Importe la nouvelle fonction
import DealCard from '../components/DealCard.jsx'; // Le composant que nous allons créer

/**
 * Page d'accueil (le nouveau "Dashboard")
 * Affiche la liste de tous les deals.
 */
function HomePage({ onLogout, onPublishClick, onDealClick }) {
  const [deals, setDeals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Au chargement de la page, récupérer les deals
  useEffect(() => {
    const fetchDeals = async () => {
      try {
        setIsLoading(true);
        const data = await getDeals();
        // Tri du plus récent au plus ancien
        const sortedData = data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setDeals(sortedData);
      } catch (err) {
        setError("Impossible de charger les deals. " + err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDeals();
  }, []); // [] = s'exécute une seule fois

  return (
    <div>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', borderBottom: '1px solid #ccc' }}>
        <h2>Vestora - Fil d'actualité</h2>
        <div>
          <button onClick={onPublishClick} style={{ marginRight: '10px' }}>
            Publier un deal
          </button>
          <button onClick={onLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main style={{ padding: '20px' }}>
        {isLoading && <p>Chargement des deals...</p>}
        {error && <p style={{ color: 'red' }}>{error}</p>}
        
        {!isLoading && !error && (
          <div>
            {deals.length === 0 ? (
              <p>Aucun deal n'a été publié pour le moment.</p>
            ) : (
              // Grille basique pour les cartes
              <div className="deal-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {deals.map(deal => (
                  <DealCard 
                    key={deal.id} 
                    deal={deal} 
                    // Passe la fonction de App.jsx au composant enfant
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