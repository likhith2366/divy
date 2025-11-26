import React, { useState, useEffect } from "react";
import "./Listings.css";
import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

const Listings = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL"); // ALL, ACTIVE, PENDING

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
    if (filter === "ALL") return assets;
    return assets.filter((asset) => asset.status === filter);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "ACTIVE":
        return "status-active";
      case "PENDING":
        return "status-pending";
      case "SOLD_OUT":
        return "status-sold-out";
      case "INACTIVE":
        return "status-inactive";
      default:
        return "status-default";
    }
  };

  if (loading) {
    return (
      <div className="listings-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading listings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="listings-container">
        <div className="error-state">
          <h2>Error Loading Listings</h2>
          <p>{error}</p>
          <button onClick={fetchAssets} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const filteredAssets = getFilteredAssets();

  return (
    <div className="listings-container">
      {/* Header */}
      <div className="listings-header">
        <h1 className="listings-title">Asset Listings</h1>
        <p className="listings-subtitle">Browse and invest in fractional ownership opportunities</p>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === "ALL" ? "active" : ""}`}
            onClick={() => setFilter("ALL")}
          >
            All ({assets.length})
          </button>
          <button
            className={`filter-btn ${filter === "ACTIVE" ? "active" : ""}`}
            onClick={() => setFilter("ACTIVE")}
          >
            Active ({assets.filter((a) => a.status === "ACTIVE").length})
          </button>
          <button
            className={`filter-btn ${filter === "PENDING" ? "active" : ""}`}
            onClick={() => setFilter("PENDING")}
          >
            Pending ({assets.filter((a) => a.status === "PENDING").length})
          </button>
          <button
            className={`filter-btn ${filter === "SOLD_OUT" ? "active" : ""}`}
            onClick={() => setFilter("SOLD_OUT")}
          >
            Sold Out ({assets.filter((a) => a.status === "SOLD_OUT").length})
          </button>
        </div>
      </div>

      {/* Assets Grid */}
      {filteredAssets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No listings found</h3>
          <p>
            {filter === "ALL"
              ? "No assets have been created yet."
              : `No assets with status "${filter}" found.`}
          </p>
        </div>
      ) : (
        <div className="assets-grid" data-count={filteredAssets.length}>
          {filteredAssets.map((asset) => (
            <div key={asset.id} className="asset-card">
              {/* Asset Image Placeholder */}
              <div className="asset-image">
                {asset.property_image ? (
                  <img src={asset.property_image} alt={asset.title} />
                ) : (
                  <div className="image-placeholder">
                    <span className="placeholder-icon">🏢</span>
                  </div>
                )}
                <div className={`status-badge ${getStatusBadgeClass(asset.status)}`}>
                  {asset.status.replace("_", " ")}
                </div>
              </div>

              {/* Asset Details */}
              <div className="asset-content">
                <h3 className="asset-title">{asset.title}</h3>
                <p className="asset-address">{asset.address}</p>
                <p className="asset-description">{asset.description}</p>

                {/* Property Details */}
                {asset.property_details && (
                  <div className="property-details">
                    <div className="property-specs">
                      {asset.property_details.bedrooms && (
                        <span className="spec-item">
                          🏠 {asset.property_details.bedrooms} BR
                        </span>
                      )}
                      {asset.property_details.bathrooms && (
                        <span className="spec-item">
                          🛁 {asset.property_details.bathrooms} BA
                        </span>
                      )}
                      {asset.property_details.square_footage && (
                        <span className="spec-item">
                          📐 {asset.property_details.square_footage.toLocaleString()} sq ft
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Asset Stats */}
                <div className="asset-stats">
                  <div className="stat-item">
                    <span className="stat-label">Total Value</span>
                    <span className="stat-value">${asset.total_price?.toLocaleString()}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Price per Share</span>
                    <span className="stat-value">${asset.price_per_share?.toLocaleString()}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Available Shares</span>
                    <span className="stat-value">
                      {asset.shares_available}/{asset.total_shares}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Progress</span>
                    <span className="stat-value">{asset.completion_percentage}%</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${asset.completion_percentage}%` }}
                  ></div>
                </div>

                {/* Asset Actions */}
                <div className="asset-actions">
                  {asset.status === "ACTIVE" && asset.shares_available > 0 ? (
                    <button className="invest-button">Invest Now</button>
                  ) : asset.status === "PENDING" ? (
                    <button className="pending-button" disabled>
                      Pending Approval
                    </button>
                  ) : asset.status === "SOLD_OUT" ? (
                    <button className="sold-out-button" disabled>
                      Sold Out
                    </button>
                  ) : (
                    <button className="view-button">View Details</button>
                  )}
                </div>

                {/* Creator Info */}
                <div className="creator-info">
                  <span className="creator-label">Listed by:</span>
                  <span className="creator-name">{asset.created_by_username}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Listings;
