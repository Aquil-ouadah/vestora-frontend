import React, { useState } from 'react';
import { publishDeal } from '../services/api.js';
import { fetchStockPrice } from '../services/api.js';

/**
 * Page contenant le formulaire pour publier un nouveau deal.
 * (Modifiée pour gérer la DEVISE)
 */
function PublishDealPage({ authToken, onBack, onPublishSuccess }) {
  // --- États ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ticker, setTicker] = useState('');
  const [valeurFinale, setValeurFinale] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [files, setFiles] = useState(null); 
  
  // --- MODIFICATION : On stocke le prix ET la devise ---
  const [fetchedPrice, setFetchedPrice] = useState(null); 
  const [fetchedCurrency, setFetchedCurrency] = useState(null); // <-- AJOUT
  // --- FIN MODIFICATION ---
  
  const [isFetchingPrice, setIsFetchingPrice] = useState(false);
  const [priceError, setPriceError] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  /**
   * Appelé quand l'utilisateur clique sur "Rechercher le prix".
   */
  const handleFetchPrice = async () => {
    if (!ticker) {
      setPriceError("Veuillez entrer un symbole d'action (ex: AAPL).");
      return;
    }
    if (!authToken) {
      setPriceError("Erreur d'authentification. Veuillez vous reconnecter.");
      return;
    }

    setIsFetchingPrice(true);
    setPriceError(null);
    setFetchedPrice(null);
    setFetchedCurrency(null); // <-- On réinitialise la devise

    try {
      // Notre backend renvoie maintenant { price: ..., currency: ... }
      const response = await fetchStockPrice(ticker.toUpperCase(), authToken);
      
      if (response.price && response.currency) {
        // --- MODIFICATION : On stocke les deux ---
        setFetchedPrice(response.price); 
        setFetchedCurrency(response.currency); // <-- AJOUT
        // --- FIN MODIFICATION ---
      } else {
        setPriceError(response.error || "Action non trouvée.");
      }
    } catch (err) {
      setPriceError(err.message);
    } finally {
      setIsFetchingPrice(false);
    }
  };

  /**
   * Appelé quand l'utilisateur soumet le formulaire final.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!fetchedPrice || !fetchedCurrency) {
      setSubmitError("Veuillez d'abord rechercher et obtenir un prix valide pour l'action.");
      return;
    }
    if (!targetDate) {
      setSubmitError("Veuillez sélectionner une date d'objectif.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('ticker', ticker.toUpperCase());
    formData.append('valeur_finale_prevue', valeurFinale);
    formData.append('valeur_initiale', fetchedPrice);
    formData.append('valeur_actuelle', fetchedPrice);
    formData.append('target_date', targetDate);
    formData.append('currency', fetchedCurrency); // <-- AJOUT : On envoie la devise

    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        formData.append('documents', files[i]);
      }
    }

    try {
      await publishDeal(authToken, formData);
      onPublishSuccess(); 

    } catch (err) {
      setSubmitError("Échec de la publication : " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- JSX (Modifié pour afficher la devise) ---
  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: 'auto' }}>
      <button onClick={onBack} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        &larr; Retour à l'accueil
      </button>
      
      <h2>Publier une nouvelle opportunité</h2>
      
      {/* Étape 1: Recherche du Ticker */}
      <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', background: '#f9f9f9' }}>
        <h4 style={{marginTop: 0}}>1. Rechercher l'action</h4>
        <div style={{display: 'flex', gap: '10px', alignItems: 'flex-start'}}>
          <input
            type="text"
            placeholder="Symbole (ex: AAPL, TSLA...)"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
          />
          <button type="button" onClick={handleFetchPrice} disabled={isFetchingPrice} style={{ padding: '8px 12px', background: '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isFetchingPrice ? 'Recherche...' : 'Rechercher le prix'}
          </button>
        </div>
        {priceError && <p style={{ color: 'red', fontSize: '12px' }}>{priceError}</p>}
        {/* On affiche le prix ET la devise */}
        {fetchedPrice && fetchedCurrency && (
          <p style={{ color: 'green', fontWeight: 'bold' }}>
            Prix actuel trouvé ({ticker.toUpperCase()}) : {fetchedPrice} {fetchedCurrency}
          </p>
        )}
      </div>

      {/* Étape 2: Formulaire de publication */}
      {fetchedPrice && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
          <h4>2. Compléter le deal</h4>
          
          <div>
            <label htmlFor="title">Titre *</label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>
          
          <div>
            <label htmlFor="description">Description (Votre analyse)</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="4"
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1, background: '#eee', padding: '8px', borderRadius: '4px' }}>
              <label>Valeur Actuelle (VI/VA)</label>
              {/* On affiche la devise ici aussi */}
              <p style={{margin: '5px 0', fontWeight: 'bold'}}>{fetchedPrice} {fetchedCurrency}</p>
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="valeurFinale">Valeur Finale Prévue *</label>
              <input
                id="valeurFinale"
                type="number"
                step="0.01"
                placeholder={`Objectif de prix (en ${fetchedCurrency})`}
                value={valeurFinale}
                onChange={(e) => setValeurFinale(e.target.value)}
                required
                style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
              />
            </div>
          </div>
          
          <div>
            <label htmlFor="targetDate">Date d'objectif *</label>
            <input
              id="targetDate"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>

          <div>
            <label htmlFor="documents">Documents (PDF, Images...)</label>
            <input
              id="documents"
              type="file"
              multiple 
              onChange={(e) => setFiles(e.target.files)}
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginTop: '5px' }}
            />
          </div>

          {submitError && <p style={{ color: 'red' }}>{submitError}</p>}

          <button type="submit" disabled={isSubmitting} style={{ padding: '12px', background: 'blue', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {isSubmitting ? 'Publication...' : 'Publier le Deal'}
          </button>
        </form>
      )}
    </div>
  );
}

export default PublishDealPage;