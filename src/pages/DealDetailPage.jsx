import React, { useState, useEffect } from 'react';
// On importe 'deleteDeal'
import { getDealById, deleteDeal } from '../services/api.js';

/**
 * Affiche les détails complets d'un seul deal.
 * (Mis à jour pour afficher les boutons Modifier/Supprimer)
 */
// On récupère les nouvelles props : authToken, currentUserId, onNavigateToEdit
function DealDetailPage({ dealId, authToken, currentUserId, onBack, onNavigateToEdit }) {
  const [deal, setDeal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // --- AJOUT : État pour la suppression ---
  const [isDeleting, setIsDeleting] = useState(false);
  // --- FIN AJOUT ---

  useEffect(() => {
    if (!dealId) {
      setError("Aucun deal sélectionné.");
      setIsLoading(false);
      return;
    }
    const fetchDeal = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getDealById(dealId);
        setDeal(data);
      } catch (err) {
        setError("Impossible de charger ce deal. " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeal();
  }, [dealId]);

  // --- AJOUT : Gestion de la suppression ---
  const handleDelete = async () => {
    // On utilise un 'confirm' simple pour le MVP.
    // (Dans une v2, on utiliserait un modal personnalisé)
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce deal ? Cette action est irréversible.")) {
      return;
    }

    setIsDeleting(true);
    setError(null);
    try {
      await deleteDeal(dealId, authToken);
      // Si la suppression réussit, on retourne à l'accueil
      onBack(); 
    } catch (err) {
      setError(err.message || "Erreur lors de la suppression.");
    } finally {
      setIsDeleting(false);
    }
  };
  // --- FIN AJOUT ---

  // --- AJOUT : Vérification si l'utilisateur est l'auteur ---
  // On compare l'ID de l'auteur du deal (stocké en BDD)
  // avec l'ID de l'utilisateur connecté (qu'on a décodé du token)
  const isAuthor = deal && currentUserId && (deal.user_id === currentUserId);
  // --- FIN AJOUT ---


  // --- Affichages conditionnels ---
  if (isLoading) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        <p>Chargement du deal...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        {/* Affiche l'erreur de chargement OU de suppression */}
        <p style={{ color: 'red' }}>{error}</p>
      </div>
    );
  }
  if (!deal) {
    return (
      <div style={{ padding: '20px' }}>
        <button onClick={onBack} style={{ cursor: 'pointer' }}>&larr; Retour</button>
        <p>Deal non trouvé.</p>
      </div>
    );
  }

  // --- Formatage des dates ---
  const formattedCreatedAt = new Date(deal.created_at).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const formattedTargetDate = new Date(deal.target_date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  // --- Affichage principal ---
  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour à l'accueil
      </button>

      {/* --- AJOUT : Panneau d'administration (si auteur) --- */}
      {isAuthor && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '10px 15px', 
          background: '#fffbe6', 
          border: '1px solid #fde68a', 
          borderRadius: '8px', 
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '14px', color: '#713f12', fontWeight: '500' }}>Vous êtes l'auteur de ce deal.</span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => onNavigateToEdit(deal.id)} // Appelle la nav d'édition
              style={{ padding: '6px 12px', background: 'blue', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Modifier
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              style={{ padding: '6px 12px', background: 'red', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', opacity: isDeleting ? 0.5 : 1 }}
            >
              {isDeleting ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </div>
      )}
      {/* --- FIN AJOUT --- */}

      {/* Titre et Auteur */}
      <h1 style={{ marginTop: 0 }}>
        {deal.title}
        {deal.ticker && (
          <span style={{ fontWeight: 'normal', color: '#555', marginLeft: '12px', fontSize: '24px' }}>
            ({deal.ticker.toUpperCase()})
          </span>
        )}
      </h1>
      <p style={{ fontSize: '14px', color: '#555', marginTop: '-10px', lineHeight: '1.6' }}>
        Publié par <strong>{deal.author_name}</strong> le {formattedCreatedAt}
        <br />
        Date d'objectif : <strong>{formattedTargetDate}</strong>
      </p>

      {/* Valeurs */}
      <div style={{ display: 'flex', gap: '20px', background: '#f9f9f9', padding: '16px', borderRadius: '8px' }}>
        <div>
          <span style={{ fontSize: '12px', color: '#777' }}>Initiale</span>
          <p style={{ margin: 0, fontSize: '18px' }}>{deal.valeur_initiale} €</p>
        </div>
        <div>
          <span style={{ fontSize: '12px', color: '#777' }}>Actuelle</span>
          <p style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', color: 'green' }}>{deal.valeur_actuelle} €</p>
        </div>
        {deal.valeur_finale_prevue && (
          <div>
            <span style={{ fontSize: '12px', color: '#777' }}>Prévue</span>
            <p style={{ margin: 0, fontSize: '18px' }}>{deal.valeur_finale_prevue} €</p>
          </div>
        )}
      </div>

      {/* Description */}
      <div style={{ marginTop: '20px' }}>
        <h3>Description</h3>
        <p style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
          {deal.description || "Aucune description fournie."}
        </p>
      </div>

      {/* Documents */}
      {deal.documents && deal.documents.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Documents associés</h3>
          <ul style={{ listStyleType: 'none', paddingLeft: 0 }}>
            {deal.documents.map((doc, index) => (
              <li key={index} style={{ background: '#f0f0f0', padding: '8px 12px', borderRadius: '4px', marginBottom: '5px' }}>
                <a 
                  href={doc.file_url} 
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {doc.file_name} (Ouvrir)
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default DealDetailPage;