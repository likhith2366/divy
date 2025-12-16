import React, { useState, useEffect } from "react";
import "./Listings.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://3.146.69.136:8000";

const Listings = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("ALL"); // ALL, ACTIVE, PENDING
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [propertyType, setPropertyType] = useState("ALL");
  const [bedrooms, setBedrooms] = useState("ALL");
  const [bathrooms, setBathrooms] = useState("ALL");
  const [sqftRange, setSqftRange] = useState({ min: "", max: "" });

  const navigate = useNavigate();

  // Helper function to get property-specific placeholder image
  const getPropertyPlaceholderImage = (propertyType) => {
    const placeholders = {
      APARTMENT: "/images/apartment-placeholder.jpg",
      HOUSE: "/images/house-placeholder.jpg",
      LAND: "/images/land-placeholder.jpg",
      COMMERCIAL: "/images/commercial-placeholder.jpg",
      OTHER: "/images/other-placeholder.svg",
    };
    return placeholders[propertyType] || placeholders["OTHER"];
  };

  // Helper function to get property-specific icon
  const getPropertyIcon = (propertyType) => {
    const icons = {
      APARTMENT: "🏢",
      HOUSE: "🏠",
      LAND: "🌿",
      COMMERCIAL: "🏢",
      OTHER: "🏘️",
    };
    return icons[propertyType] || icons["OTHER"];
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

    // Status filter
    if (filter !== "ALL") {
      filtered = filtered.filter((asset) => asset.status === filter);
    }

    // Price range filter
    if (priceRange.min && priceRange.min !== "") {
      filtered = filtered.filter(
        (asset) => parseFloat(asset.total_price) >= parseFloat(priceRange.min)
      );
    }
    if (priceRange.max && priceRange.max !== "") {
      filtered = filtered.filter(
        (asset) => parseFloat(asset.total_price) <= parseFloat(priceRange.max)
      );
    }

    // Property type filter
    if (propertyType !== "ALL") {
      filtered = filtered.filter(
        (asset) =>
          asset.property_type === propertyType || (!asset.property_type && propertyType === "OTHER")
      );
    }

    // Bedrooms filter (only for apartments and houses)
    if (bedrooms !== "ALL") {
      filtered = filtered.filter((asset) => {
        if (!asset.property_type || asset.property_type === "OTHER") return true; // Show legacy assets
        return (
          (asset.property_type === "APARTMENT" || asset.property_type === "HOUSE") &&
          asset.bedrooms === parseInt(bedrooms)
        );
      });
    }

    // Bathrooms filter (only for apartments and houses)
    if (bathrooms !== "ALL") {
      filtered = filtered.filter((asset) => {
        if (!asset.property_type || asset.property_type === "OTHER") return true; // Show legacy assets
        return (
          (asset.property_type === "APARTMENT" || asset.property_type === "HOUSE") &&
          asset.bathrooms === parseInt(bathrooms)
        );
      });
    }

    // Square footage filter
    if (sqftRange.min && sqftRange.min !== "") {
      filtered = filtered.filter((asset) => asset.sqft >= parseInt(sqftRange.min));
    }
    if (sqftRange.max && sqftRange.max !== "") {
      filtered = filtered.filter((asset) => asset.sqft <= parseInt(sqftRange.max));
    }

    return filtered;
  };

  const clearFilters = () => {
    setFilter("ALL");
    setPriceRange({ min: "", max: "" });
    setPropertyType("ALL");
    setBedrooms("ALL");
    setBathrooms("ALL");
    setSqftRange({ min: "", max: "" });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getPropertyTypeDisplay = (propertyType) => {
    const types = {
      APARTMENT: "Apartment",
      HOUSE: "House",
      LAND: "Land",
      COMMERCIAL: "Commercial",
      OTHER: "Other",
    };
    return types[propertyType] || "Property";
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
    <div className="listings-page">
      {/* Left Sidebar - Filters */}
      <div className="listings-sidebar">
        <div className="sidebar-header">
          <h2 className="sidebar-title">Filters</h2>
        </div>

        {/* Status Filter */}
        <div className="filter-section">
          <h3>Status</h3>
          <div className="status-filters">
            <button
              className={`status-filter-btn ${filter === "ALL" ? "active" : ""}`}
              onClick={() => setFilter("ALL")}
            >
              <span className="filter-label">All</span>
              <span className="filter-count">{assets.length}</span>
            </button>
            <button
              className={`status-filter-btn ${filter === "ACTIVE" ? "active" : ""}`}
              onClick={() => setFilter("ACTIVE")}
            >
              <span className="filter-label">Active</span>
              <span className="filter-count">
                {assets.filter((asset) => asset.status === "ACTIVE").length}
              </span>
            </button>
            <button
              className={`status-filter-btn ${filter === "PENDING" ? "active" : ""}`}
              onClick={() => setFilter("PENDING")}
            >
              <span className="filter-label">Pending</span>
              <span className="filter-count">
                {assets.filter((asset) => asset.status === "PENDING").length}
              </span>
            </button>
            <button
              className={`status-filter-btn ${filter === "SOLD_OUT" ? "active" : ""}`}
              onClick={() => setFilter("SOLD_OUT")}
            >
              <span className="filter-label">Sold Out</span>
              <span className="filter-count">
                {assets.filter((asset) => asset.status === "SOLD_OUT").length}
              </span>
            </button>
          </div>
        </div>

        {/* Property Type Filter */}
        <div className="filter-section">
          <h3>Property Type</h3>
          <select
            className="sidebar-select"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
          >
            <option value="ALL">All Types</option>
            <option value="APARTMENT">Apartment</option>
            <option value="HOUSE">House</option>
            <option value="LAND">Land</option>
            <option value="COMMERCIAL">Commercial</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        {/* Price Range Filter */}
        <div className="filter-section">
          <h3>Price Range</h3>
          <div className="range-inputs-vertical">
            <input
              type="number"
              placeholder="Min Price"
              className="sidebar-input"
              value={priceRange.min}
              onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
            />
            <input
              type="number"
              placeholder="Max Price"
              className="sidebar-input"
              value={priceRange.max}
              onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
            />
          </div>
        </div>

        {/* Property Details Filters */}
        <div className="filter-section">
          <h3>Property Details</h3>
          <div className="property-filters">
            <div className="property-filter-group">
              <label>Bedrooms</label>
              <select
                className="sidebar-select-small"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
              >
                <option value="ALL">Any</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4+</option>
              </select>
            </div>

            <div className="property-filter-group">
              <label>Bathrooms</label>
              <select
                className="sidebar-select-small"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
              >
                <option value="ALL">Any</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4+</option>
              </select>
            </div>
          </div>
        </div>

        {/* Square Feet Filter */}
        <div className="filter-section">
          <h3>Square Feet</h3>
          <div className="range-inputs-vertical">
            <input
              type="number"
              placeholder="Min Sq Ft"
              className="sidebar-input"
              value={sqftRange.min}
              onChange={(e) => setSqftRange({ ...sqftRange, min: e.target.value })}
            />
            <input
              type="number"
              placeholder="Max Sq Ft"
              className="sidebar-input"
              value={sqftRange.max}
              onChange={(e) => setSqftRange({ ...sqftRange, max: e.target.value })}
            />
          </div>
        </div>

        <button onClick={clearFilters} className="clear-filters-btn">
          Clear All Filters
        </button>
      </div>

      {/* Main Content Area */}
      <div className="listings-main">
        <div className="listings-header">
          <h1 className="listings-title">Asset Listings</h1>
          <p className="listings-subtitle">
            Browse and invest in fractional ownership opportunities
          </p>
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
          <div className="assets-grid">
            {filteredAssets.map((asset) => (
              <div key={asset.id} className="asset-card">
                {/* Asset Image Placeholder */}
                <div className="asset-image">
                  {asset.property_image ? (
                    <img src={asset.property_image} alt={asset.title} />
                  ) : (
                    <img
                      src={getPropertyPlaceholderImage(asset.property_type)}
                      alt={`${asset.property_type} placeholder`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  )}
                  <div className={`status-badge ${getStatusBadgeClass(asset.status)}`}>
                    {asset.status.replace("_", " ")}
                  </div>
                </div>

                {/* Asset Details */}
                <div className="asset-content">
                  <h3 className="listing-title">{asset.title}</h3>
                  <p className="asset-address">{asset.address}</p>

                  {/* Property Type and Details */}
                  <div className="property-info">
                    <span className="property-type">
                      {getPropertyTypeDisplay(asset.property_type)}
                    </span>
                    {(asset.property_type === "APARTMENT" || asset.property_type === "HOUSE") &&
                      asset.bedrooms &&
                      asset.bathrooms && (
                        <div className="property-details">
                          <span>{asset.bedrooms} bed</span>
                          <span>•</span>
                          <span>{asset.bathrooms} bath</span>
                          {asset.sqft && (
                            <>
                              <span>•</span>
                              <span>{asset.sqft.toLocaleString()} sq ft</span>
                            </>
                          )}
                        </div>
                      )}
                    {asset.property_type === "LAND" && asset.sqft && (
                      <div className="property-details">
                        <span>{asset.sqft.toLocaleString()} sq ft</span>
                      </div>
                    )}
                  </div>

                  <p className="asset-description">
                    {asset.description.length > 100
                      ? asset.description.substring(0, 100) + "..."
                      : asset.description}
                  </p>

                  {/* Asset Stats */}
                  <div className="asset-stats">
                    <div className="stat-item">
                      <span className="stat-label">Total Value</span>
                      <span className="listing-stat-value">
                        {formatCurrency(asset.total_price)}
                      </span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Price per Share</span>
                      <span className="listing-stat-value">
                        {formatCurrency(asset.price_per_share)}
                      </span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Available Shares</span>
                      <span className="listing-stat-value">
                        {asset.shares_available}/{asset.total_shares}
                      </span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Progress</span>
                      <span className="listing-stat-value">
                        {asset.completion_percentage.toFixed(1)}%
                      </span>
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
                    <button
                      className="view-button"
                      onClick={() => navigate(`/asset-details/${asset.id}`)}
                    >
                      View Details
                    </button>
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
    </div>
  );
};

export default Listings;
