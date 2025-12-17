import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../../Pages/LandingPage.css";

const API_BASE_URL = "http://3.146.69.136:8000";

export const FeaturedList = () => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // property placeholder images
  const getPropertyPlaceholderImage = (propertyType) => {
    const placeholders = {
      APARTMENT: "/images/apartment-placeholder.jpg",
      HOUSE: "/images/house-placeholder.jpg",
      LAND: "/images/land-placeholder.jpg",
      COMMERCIAL: "/images/commercial-placeholder.jpg",
      OTHER: "/images/other-placeholder.svg",
    };
    return placeholders[propertyType] || placeholders.OTHER;
  };

  // format price
  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);

  // get lsiting data
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_BASE_URL}/marketplace/assets/list`);
        setAssets(res.data || []);
      } catch (e) {
        console.error("FeaturedList fetch error:", e);
        setAssets([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAssets();
  }, []);

  // pick latest asset
  const latest = useMemo(() => {
    if (!assets.length) return null;

    const hasCreatedAt = assets[0]?.created_at != null;

    return assets.slice().sort((a, b) => {
      if (hasCreatedAt) return new Date(b.created_at) - new Date(a.created_at);
      return (b.id ?? 0) - (a.id ?? 0);
    })[0];
  }, [assets]);

  if (loading) return null;

  // if no listing
  if (!latest) {
    return (
      <div className="wrapper featured-wrapper">
        <div className="section-header">
          <h2 className="section-title">Featured Opportunity</h2>
          <p className="section-subtitle">No listings available yet.</p>
        </div>
        <div className="view-all-container">
          <Link to="./marketplace" className="view-all-btn">
            View All Assets
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrapper featured-wrapper">
      <div className="section-header">
        <h2 className="section-title">Featured Opportunity</h2>
        <p className="section-subtitle">
          Discover premium assets available for fractional investment
        </p>
      </div>

      <div className="featured-single-container">
        <div className="featured-single-card">
          <div className="featured-image-large">
            {latest.property_image ? (
              <img
                src={latest.property_image}
                alt={latest.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <img
                src={getPropertyPlaceholderImage(latest.property_type)}
                alt="placeholder"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
          </div>

          <div className="featured-content-large">
            <div className="featured-category">{latest.property_type || "Real Estate"}</div>
            <h3 className="featured-name">{latest.title}</h3>

            <div className="featured-stats-row">
              <div className="featured-stat-item">
                <span className="featured-stat-label">Total Value</span>
                <span className="featured-stat-value">{formatPrice(latest.total_price)}</span>
              </div>

              <div className="featured-stat-item">
                <span className="featured-stat-label">Per Share</span>
                <span className="featured-stat-value">{formatPrice(latest.price_per_share)}</span>
              </div>

              <div className="featured-stat-item">
                <span className="featured-stat-label">Available</span>
                <span className="featured-stat-value">
                  {latest.shares_available}/{latest.total_shares}
                </span>
              </div>

              <div className="featured-stat-item">
                <span className="featured-stat-label">Progress</span>
                <span className="featured-stat-value">
                  {latest.completion_percentage?.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="view-all-container">
          <Link to="./marketplace" className="view-all-btn">
            View All Assets
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M7.5 15L12.5 10L7.5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FeaturedList;
