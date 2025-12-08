import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useParams, useNavigate } from 'react-router-dom';
import './AssetDetails.css';

const AssetDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [purchaseShares, setPurchaseShares] = useState(1);
  const [userBalance, setUserBalance] = useState(0);
  const [purchasing, setPurchasing] = useState(false);

  const API_BASE_URL = 'http://127.0.0.1:8000';
  const token = Cookies.get('jwt_token');

  const axiosConfig = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  // Helper function to get property-specific placeholder image
  const getPropertyPlaceholderImage = (propertyType) => {
    const placeholders = {
      'APARTMENT': '/images/apartment-placeholder.svg',
      'HOUSE': '/images/house-placeholder.svg',
      'LAND': '/images/land-placeholder.svg',
      'COMMERCIAL': '/images/commercial-placeholder.svg',
      'OTHER': '/images/other-placeholder.svg'
    };
    return placeholders[propertyType] || placeholders['OTHER'];
  };

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    fetchAssetDetails();
    if (token) {
      fetchUserWallet();
    }
  }, [id]);

  const fetchAssetDetails = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/marketplace/assets/get/${id}`, axiosConfig);
      setAsset(response.data);
    } catch (err) {
      setError('Failed to load asset details');
      console.error('Error fetching asset:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserWallet = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/marketplace/wallet/get`, axiosConfig);
      setUserBalance(response.data.balance);
    } catch (err) {
      console.error('Error fetching wallet:', err);
    }
  };

  const handlePurchase = async () => {
    if (!token) {
      alert('Please log in to purchase shares');
      return;
    }

    if (purchaseShares <= 0) {
      alert('Please enter a valid number of shares');
      return;
    }

    if (purchaseShares > asset.shares_available) {
      alert('Not enough shares available');
      return;
    }

    const totalCost = purchaseShares * parseFloat(asset.price_per_share);
    if (totalCost > userBalance) {
      alert('Insufficient funds. Please add money to your wallet.');
      return;
    }

    setPurchasing(true);
    try {
      await axios.post(`${API_BASE_URL}/marketplace/trading/buy`, {
        asset_id: asset.id,
        shares: purchaseShares
      }, axiosConfig);

      alert(`Successfully purchased ${purchaseShares} shares!`);
      fetchAssetDetails();
      fetchUserWallet();
      setPurchaseShares(1);
    } catch (err) {
      alert('Error purchasing shares: ' + (err.response?.data?.error || 'Unknown error'));
    } finally {
      setPurchasing(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getPropertyTypeDisplay = (propertyType) => {
    const types = {
      'APARTMENT': 'Apartment',
      'HOUSE': 'House',
      'LAND': 'Land',
      'COMMERCIAL': 'Commercial',
      'OTHER': 'Other'
    };
    return types[propertyType] || propertyType;
  };

  if (loading) {
    return (
      <div className="asset-details-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading asset details...</p>
        </div>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="asset-details-container">
        <div className="error-state">
          <h2>Error</h2>
          <p>{error || 'Asset not found'}</p>
          <button onClick={() => navigate('/listings')} className="btn btn-primary">
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  const totalCost = purchaseShares * parseFloat(asset.price_per_share);
  const canPurchase = asset.status === 'ACTIVE' && asset.shares_available > 0 && token;

  return (
    <div className="asset-details-container">
      <div className="asset-details-wrapper">
        <div className="asset-details-header">
          <button onClick={() => navigate('/listings')} className="back-button">
            ← Back to Listings
          </button>
          <h1 className="asset-title">{asset.title}</h1>
          <div className="asset-status">
            <span className={`status-badge status-${asset.status.toLowerCase()}`}>
              {asset.status}
            </span>
          </div>
        </div>

        <div className="asset-details-content">
          {/* Asset Image */}
          <div className="asset-image-section">
            {asset.property_image ? (
              <img 
                src={asset.property_image} 
                alt={asset.title}
                className="property-image"
              />
            ) : (
              <img 
                src={getPropertyPlaceholderImage(asset.property_type)} 
                alt={`${asset.property_type} placeholder`}
                className="property-image placeholder"
              />
            )}
          </div>

          <div className="asset-info-grid">
            {/* Basic Information */}
            <div className="info-section">
              <h3>Property Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Property Type:</label>
                  <span>{getPropertyTypeDisplay(asset.property_type)}</span>
                </div>
                <div className="info-item">
                  <label>Address:</label>
                  <span>{asset.address}</span>
                </div>
                <div className="info-item">
                  <label>Total Value:</label>
                  <span>{formatCurrency(asset.total_price)}</span>
                </div>
                <div className="info-item">
                  <label>Price per Share:</label>
                  <span>{formatCurrency(asset.price_per_share)}</span>
                </div>
              </div>
            </div>

            {/* Property Details */}
            {(asset.property_type === 'APARTMENT' || asset.property_type === 'HOUSE') && (
              <div className="info-section">
                <h3>Property Details</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Bedrooms:</label>
                    <span>{asset.bedrooms}</span>
                  </div>
                  <div className="info-item">
                    <label>Bathrooms:</label>
                    <span>{asset.bathrooms}</span>
                  </div>
                  <div className="info-item">
                    <label>Square Feet:</label>
                    <span>{asset.sqft.toLocaleString()} sq ft</span>
                  </div>
                </div>
              </div>
            )}

            {asset.property_type === 'LAND' && (
              <div className="info-section">
                <h3>Land Details</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <label>Land Area:</label>
                    <span>{asset.sqft.toLocaleString()} sq ft</span>
                  </div>
                </div>
              </div>
            )}

            {/* Investment Information */}
            <div className="info-section">
              <h3>Investment Details</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Total Shares:</label>
                  <span>{asset.total_shares}</span>
                </div>
                <div className="info-item">
                  <label>Shares Available:</label>
                  <span>{asset.shares_available}</span>
                </div>
                <div className="info-item">
                  <label>Shares Sold:</label>
                  <span>{asset.shares_sold}</span>
                </div>
                <div className="info-item">
                  <label>Completion:</label>
                  <span>{asset.completion_percentage.toFixed(1)}%</span>
                </div>
              </div>
            </div>

            {/* Creator Information */}
            <div className="info-section">
              <h3>Listing Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Listed by:</label>
                  <span>{asset.created_by_username}</span>
                </div>
                <div className="info-item">
                  <label>Listed on:</label>
                  <span>{new Date(asset.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="asset-description">
            <h3>Description</h3>
            <p>{asset.description}</p>
          </div>

          {/* Purchase Section */}
          {canPurchase && (
            <div className="purchase-section">
              <h3>Purchase Shares</h3>
              <div className="purchase-form">
                <div className="wallet-balance">
                  <span>Your wallet balance: {formatCurrency(userBalance)}</span>
                </div>
                <div className="purchase-controls">
                  <div className="shares-input">
                    <label htmlFor="shares">Number of shares:</label>
                    <input
                      type="number"
                      id="shares"
                      min="1"
                      max={asset.shares_available}
                      value={purchaseShares}
                      onChange={(e) => setPurchaseShares(parseInt(e.target.value) || 1)}
                      disabled={purchasing}
                    />
                  </div>
                  <div className="total-cost">
                    <span>Total cost: {formatCurrency(totalCost)}</span>
                  </div>
                  <button
                    onClick={handlePurchase}
                    disabled={purchasing || totalCost > userBalance}
                    className="btn btn-purchase"
                  >
                    {purchasing ? 'Processing...' : 'Purchase Shares'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!token && asset.status === 'ACTIVE' && (
            <div className="login-prompt">
              <p>Please log in to purchase shares of this asset.</p>
              <button onClick={() => navigate('/login')} className="btn btn-primary">
                Log In
              </button>
            </div>
          )}

          {asset.status !== 'ACTIVE' && (
            <div className="status-message">
              <p>
                {asset.status === 'PENDING' && 'This asset is pending approval.'}
                {asset.status === 'SOLD_OUT' && 'This asset is sold out.'}
                {asset.status === 'INACTIVE' && 'This asset is currently inactive.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetDetails;
