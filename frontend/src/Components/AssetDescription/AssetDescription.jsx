import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./AssetDescription.css";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const AssetDescription = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    fetchAssetDetails();
  }, [id]);

  const fetchAssetDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/marketplace/assets/get/${id}`);
      setAsset(response.data);
      setError(null);
    } catch (error) {
      console.error("Error fetching asset details:", error);
      setError("Failed to load asset details");
    } finally {
      setLoading(false);
    }
  };

  const handleImageNavigation = (direction) => {
    if (!asset?.images?.length) return;

    if (direction === 'next') {
      setCurrentImageIndex((prev) =>
        prev === asset.images.length - 1 ? 0 : prev + 1
      );
    } else {
      setCurrentImageIndex((prev) =>
        prev === 0 ? asset.images.length - 1 : prev - 1
      );
    }
  };

  const getDefaultImage = (assetId) => {
    const defaultImages = [
      'beachfront-temp.jpg',
      'condo-temp.jpg',
      'loft-temp.jpg',
      'temp-img.jpg',
      'temp-img2.jpg',
      'temp-img3.jpg',
      'temp-img4.png',
      'temp-img5.png'
    ];

    // Use asset ID to consistently select the same image for each property
    const imageIndex = assetId % defaultImages.length;
    return defaultImages[imageIndex];
  };

  if (loading) {
    return (
      <div className="asset-details-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="asset-details-container">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h2>Unable to Load Property</h2>
          <p>{error || "Property not found"}</p>
          <button
            onClick={fetchAssetDetails}
            className="retry-btn"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const propertyDetails = asset.property_details || {};
  const images = asset.images || [asset.property_image].filter(Boolean) || [];

  return (
    <div className="asset-details-container">
      {/* Hero Section with Image Gallery */}
      <div className="property-hero-section">
        <div className="hero-image-gallery">
          <div className="main-image-container">
            <img
              src={`/images/${getDefaultImage(asset.id)}`}
              alt={asset.title}
              className="main-property-image"
              onError={(e) => {
                e.target.src = '/images/temp-img.jpg';
              }}
            />

            {/* Image Navigation */}
            <button
              className="image-nav-btn prev-btn"
              onClick={() => handleImageNavigation('prev')}
            >
              ‹
            </button>
            <button
              className="image-nav-btn next-btn"
              onClick={() => handleImageNavigation('next')}
            >
              ›
            </button>

            {/* Image Counter */}
            {images.length > 1 && (
              <div className="image-counter-badge">
                {currentImageIndex + 1} / {images.length}
              </div>
            )}
          </div>

          {/* Thumbnail Strip */}
          <div className="image-thumbnails">
            {[0, 1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                onClick={() => setCurrentImageIndex(index)}
              >
                <img
                  src={`/images/${getDefaultImage(asset.id)}`}
                  alt={`View ${index + 1}`}
                  onError={(e) => {
                    e.target.src = '/images/temp-img.jpg';
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Property Info Sidebar */}
        <div className="property-info-sidebar">
          <div className="property-header">
            <h1 className="property-title">{asset.title}</h1>
            <div className="property-address">
              <span className="address-icon">📍</span>
              <span>{asset.address}</span>
            </div>
            <div className="property-type-badge">
              {propertyDetails.property_type || asset.asset_type}
            </div>
          </div>

          {/* Pricing Section */}
          <div className="pricing-section">
            <div className="price-main">
              <span className="price-amount">${Math.round(asset.total_price)?.toLocaleString()}</span>
              <span className="price-label">Total Value</span>
            </div>
            <div className="price-breakdown">
              <div className="price-item">
                <span className="price-item-label">Per Share</span>
                <span className="price-item-value">${Math.round(asset.price_per_share)?.toLocaleString()}</span>
              </div>
              <div className="price-item">
                <span className="price-item-label">Available Shares</span>
                <span className="price-item-value">{asset.shares_available}/{asset.total_shares}</span>
              </div>
            </div>
          </div>

          {/* Investment Progress */}
          <div className="investment-progress">
            <div className="progress-header">
              <span>Funding Progress</span>
              <span className="progress-percentage">{Math.round((asset.shares_sold / asset.total_shares) * 100)}%</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${(asset.shares_sold / asset.total_shares) * 100}%` }}
              ></div>
            </div>
            <div className="progress-stats">
              <span>{asset.shares_sold} shares funded</span>
              <span>{asset.shares_available} remaining</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button className="invest-btn" onClick={() => navigate(`/groups/${id}`)}>
              <span className="btn-icon">💰</span>
              Invest Now
            </button>
            <button className="contact-btn">
              <span className="btn-icon">📞</span>
              Contact Agent
            </button>
            <button className="share-btn">
              <span className="btn-icon">📤</span>
              Share
            </button>
          </div>
        </div>
      </div>

      {/* Property Details Grid */}
      <div className="property-details-grid">
        {/* Basic Information */}
        <div className="detail-section">
          <h2 className="section-title">🏠 Property Details</h2>
          <div className="details-grid">
            {propertyDetails.bedrooms && (
              <div className="detail-item">
                <span className="detail-icon">🛏️</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.bedrooms}</span>
                  <span className="detail-label">Bedrooms</span>
                </div>
              </div>
            )}
            {propertyDetails.bathrooms && (
              <div className="detail-item">
                <span className="detail-icon">🛁</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.bathrooms}</span>
                  <span className="detail-label">Bathrooms</span>
                </div>
              </div>
            )}
            {propertyDetails.square_footage && (
              <div className="detail-item">
                <span className="detail-icon">📐</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.square_footage.toLocaleString()}</span>
                  <span className="detail-label">Sq Ft</span>
                </div>
              </div>
            )}
            {propertyDetails.year_built && (
              <div className="detail-item">
                <span className="detail-icon">📅</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.year_built}</span>
                  <span className="detail-label">Year Built</span>
                </div>
              </div>
            )}
            {propertyDetails.lot_size && (
              <div className="detail-item">
                <span className="detail-icon">🌳</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.lot_size}</span>
                  <span className="detail-label">Lot Size</span>
                </div>
              </div>
            )}
            {propertyDetails.garage_spaces && (
              <div className="detail-item">
                <span className="detail-icon">🚗</span>
                <div className="detail-content">
                  <span className="detail-value">{propertyDetails.garage_spaces}</span>
                  <span className="detail-label">Garage</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Financial Information */}
        <div className="detail-section">
          <h2 className="section-title">💰 Financial Information</h2>
          <div className="financial-details">
            {propertyDetails.hoa_fees && (
              <div className="financial-item">
                <span className="financial-label">HOA Fees</span>
                <span className="financial-value">${propertyDetails.hoa_fees}/month</span>
              </div>
            )}
            {propertyDetails.property_taxes && (
              <div className="financial-item">
                <span className="financial-label">Property Taxes</span>
                <span className="financial-value">${propertyDetails.property_taxes}/year</span>
              </div>
            )}
            {propertyDetails.financing_available && (
              <div className="financial-item">
                <span className="financial-label">Financing</span>
                <span className="financial-value">Available</span>
              </div>
            )}
          </div>
        </div>

        {/* Location & Walkability */}
        <div className="detail-section">
          <h2 className="section-title">📍 Location & Walkability</h2>
          <div className="location-scores">
            {propertyDetails.walk_score && (
              <div className="score-item">
                <div className="score-visual">
                  <div className="score-circle" style={{backgroundColor: propertyDetails.walk_score >= 70 ? '#10b981' : propertyDetails.walk_score >= 50 ? '#f59e0b' : '#ef4444'}}>
                    {propertyDetails.walk_score}
                  </div>
                  <div className="score-bar">
                    <div className="score-fill" style={{width: `${propertyDetails.walk_score}%`, backgroundColor: propertyDetails.walk_score >= 70 ? '#10b981' : propertyDetails.walk_score >= 50 ? '#f59e0b' : '#ef4444'}}></div>
                  </div>
                </div>
                <div className="score-info">
                  <h4>Walk Score</h4>
                  <p>{propertyDetails.walk_score >= 70 ? 'Very Walkable' : propertyDetails.walk_score >= 50 ? 'Somewhat Walkable' : 'Car Dependent'}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Property Features */}
        <div className="detail-section">
          <h2 className="section-title">✨ Property Features</h2>
          <div className="features-grid">
            {propertyDetails.interior_features?.map((feature, index) => (
              <span key={index} className="feature-tag">{feature}</span>
            ))}
            {propertyDetails.exterior_features?.map((feature, index) => (
              <span key={index} className="feature-tag">{feature}</span>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="detail-section full-width">
          <h2 className="section-title">📝 About This Property</h2>
          <div className="property-description">
            <p>{asset.description}</p>
            {propertyDetails.neighborhood_description && (
              <div className="neighborhood-desc">
                <h3>About the Neighborhood</h3>
                <p>{propertyDetails.neighborhood_description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Agent Information */}
        {propertyDetails.listing_agent && (
          <div className="detail-section full-width">
            <h2 className="section-title">👤 Listing Agent</h2>
            <div className="agent-card">
              <div className="agent-info">
                <h3>{propertyDetails.listing_agent}</h3>
                {propertyDetails.listing_office && (
                  <p className="agent-office">{propertyDetails.listing_office}</p>
                )}
                <div className="agent-contact">
                  {propertyDetails.agent_phone && (
                    <div className="contact-item">
                      <span className="contact-icon">📞</span>
                      <span>{propertyDetails.agent_phone}</span>
                    </div>
                  )}
                  {propertyDetails.agent_email && (
                    <div className="contact-item">
                      <span className="contact-icon">✉️</span>
                      <span>{propertyDetails.agent_email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetDescription;
