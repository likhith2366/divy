import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./PropertyListings.css";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const PropertyListings = () => {
  const navigate = useNavigate();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const handleAssetClick = (assetId) => {
    navigate(`/assetdescription/${assetId}`);
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/marketplace/assets/list`);
      setAssets(response.data);
      setError(null);
    } catch (error) {
      console.error("Error fetching assets:", error);
      setError("Failed to load listings");
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAssets = () => {
    let filtered = assets;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter((asset) =>
        asset.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        asset.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at) - new Date(a.created_at);
        case "oldest":
          return new Date(a.created_at) - new Date(b.created_at);
        case "price-high":
          return b.total_price - a.total_price;
        case "price-low":
          return a.total_price - b.total_price;
        case "completion":
          return b.completion_percentage - a.completion_percentage;
        default:
          return 0;
      }
    });

    return filtered;
  };


  const getStatusColor = (status) => {
    switch (status) {
      case "ACTIVE":
        return "#10b981";
      case "PENDING":
        return "#f59e0b";
      case "SOLD_OUT":
        return "#ef4444";
      case "INACTIVE":
        return "#6b7280";
      default:
        return "#6b7280";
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

  const getGridClass = (count) => {
    // Always use 3x3 grid layout for consistent appearance
    return "grid-3x3";
  };

  if (loading) {
    return (
      <div className="property-listings-container">
        <div className="loading-skeleton">
          <div className="skeleton-header"></div>
          <div className="skeleton-filters"></div>
          <div className="skeleton-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="property-listings-container">
        <div className="error-state-modern">
          <div className="error-icon">⚠️</div>
          <h2>Oops! Something went wrong</h2>
          <p>{error}</p>
          <button onClick={fetchAssets} className="retry-btn-modern">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const filteredAssets = getFilteredAssets();

  return (
    <div className="property-listings-container">
      {/* Search and Filters */}
      <div className="filters-section">
        <div className="search-bar">
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search properties by title, address, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="search-icon">🔍</div>
          </div>
        </div>

        <div className="filters-row">
          <div className="filter-group">
            <label className="filter-label">Sort by</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-high">Price: High to Low</option>
              <option value="price-low">Price: Low to High</option>
              <option value="completion">Completion %</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-summary">
        <p>
          Showing <strong>{filteredAssets.length}</strong> of <strong>{assets.length}</strong> properties
          {searchTerm && ` matching "${searchTerm}"`}
        </p>
      </div>

      {/* Properties Grid */}
      {filteredAssets.length === 0 ? (
        <div className="empty-state-modern">
          <div className="empty-icon-modern">🏠</div>
          <h3>No properties found</h3>
          <p>
            {searchTerm
              ? `No properties match your search "${searchTerm}". Try different keywords.`
              : "No properties have been listed yet."}
          </p>
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm("");
              }}
              className="clear-filters-btn"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className={`properties-grid ${getGridClass(filteredAssets.length)}`}>
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="property-card-modern"
            >
              {/* Property Image */}
              <div className="property-image-container">
                <img
                  src={`/images/${getDefaultImage(asset.id)}`}
                  alt={asset.title}
                  className="property-image"
                  onError={(e) => {
                    e.target.src = '/images/temp-img.jpg';
                  }}
                />

                {/* Status Badge */}
                <div
                  className="status-badge-modern"
                  style={{ backgroundColor: getStatusColor(asset.status) }}
                >
                  {asset.status.replace("_", " ")}
                </div>

                {/* Favorite Button */}
                <button className="favorite-btn" onClick={(e) => {
                  e.stopPropagation();
                  // Add favorite logic here
                }}>
                  ❤️
                </button>
              </div>

              {/* Property Content */}
              <div className="property-content">
                <div className="property-header">
                  <h3 className="property-title">{asset.title}</h3>
                  <div className="property-location">
                    📍 {asset.address}
                  </div>
                </div>

                {/* Property Specs */}
                {asset.property_details && (
                  <div className="property-specs-modern">
                    {asset.property_details.bedrooms && (
                      <div className="spec-modern">
                        <span className="spec-icon">🛏️</span>
                        <span>{asset.property_details.bedrooms} BR</span>
                      </div>
                    )}
                    {asset.property_details.bathrooms && (
                      <div className="spec-modern">
                        <span className="spec-icon">🛁</span>
                        <span>{asset.property_details.bathrooms} BA</span>
                      </div>
                    )}
                    {asset.property_details.square_footage && (
                      <div className="spec-modern">
                        <span className="spec-icon">📐</span>
                        <span>{asset.property_details.square_footage.toLocaleString()} sq ft</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Property Description */}

                {/* Property Stats */}
                <div className="property-stats-modern">
                  <div className="stat-modern">
                    <span className="stat-value-modern">${Math.round(asset.total_price)?.toLocaleString()}</span>
                    <span className="stat-label-modern">Total Value</span>
                  </div>
                  <div className="stat-modern">
                    <span className="stat-value-modern">${Math.round(asset.price_per_share)?.toLocaleString()}</span>
                    <span className="stat-label-modern">Per Share</span>
                  </div>
                  <div className="stat-modern">
                    <span className="stat-value-modern">
                      {asset.shares_available}/{asset.total_shares}
                    </span>
                    <span className="stat-label-modern">Available</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="progress-section">
                  <div className="progress-info">
                    <span>Funding Progress</span>
                    <span>{asset.completion_percentage}%</span>
                  </div>
                  <div className="progress-bar-modern">
                    <div
                      className="progress-fill-modern"
                      style={{ width: `${asset.completion_percentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="property-actions">
                  <button
                    className="invest-btn-modern"
                    onClick={() => navigate(`/groups/${asset.id}`)}
                  >
                    <span className="btn-icon">💰</span>
                    Invest Now
                  </button>
                  <button
                    className="view-details-btn-modern"
                    onClick={() => handleAssetClick(asset.id)}
                  >
                    <span className="btn-icon">👁️</span>
                    View Details
                  </button>
                </div>

                {/* Creator Info */}
                <div className="property-footer">
                  <span className="creator-info-modern">
                    Listed by <strong>{asset.created_by_username}</strong>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyListings;
