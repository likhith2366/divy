import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./AssetDescription.css";

const API_BASE_URL = "http://localhost:8000";

// Temporarily hard coded for placement
const mockAssetData = {
  images: [
    "/images/temp-img.jpg",
    "/images/temp-img2.jpg",
    "/images/temp-img3.jpg",
    "/images/temp-img4.png",
    "/images/temp-img5.png",
  ],
};

const AssetDescription = () => {
  const navigate = useNavigate();

  const { id } = useParams();
  const { state } = useLocation();

  const [asset, setAsset] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  // API Call
  useEffect(() => {
    if (state?.asset) {
      setAsset(state.asset);
      setLoading(false);
      return;
    }

    // error handle
    if (!id) {
      setLoading(false);
      setError("No asset ID provided.");
      return;
    }

    // backend navigation through id
    const fetchAsset = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await axios.get(`${API_BASE_URL}/marketplace/assets/get/${id}`);
        setAsset(res.data);
        // check for errors
        console.log("Response data:", res.data);
        console.log("Fetching asset:", `${API_BASE_URL}/marketplace/assets/get/${id}`);
      } catch (err) {
        console.error(err);
        setError("Asset not found.");
      }
    };
    fetchAsset();
  }, [id, state]);


  useEffect(() => {
    if (!asset) return;

    const images =
      Array.isArray(asset?.images) && asset.images.length > 0
        ? asset.images
        : mockAssetData.images;

    if (!images.length) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [asset]);

  // Loading state
  if (loading && !asset) {
    return (
      <div className="asset-info-container">
        <div className="asset-info-wrapper">
          <p>Loading asset details...</p>
        </div>
      </div>
    );
  }

  // Error / no asset
  if (!asset) {
    return (
      <div className="asset-info-container">
        <div className="asset-info-wrapper">
          <div className="error">{error || "Asset not available."}</div>
        </div>
      </div>
    );
  }

  // Determine which images to show
  const imagesToShow =
    Array.isArray(asset?.images) && asset.images.length > 0
      ? asset.images
      : asset?.property_image
      ? [asset.property_image]
      : mockAssetData.images;

  // Carousel buttons
  const nextSlide = () => {
    if (!imagesToShow.length) return;
    setCurrentSlide((prev) => (prev + 1) % imagesToShow.length);
  };

  const prevSlide = () => {
    if (!imagesToShow.length) return;
    setCurrentSlide(
      (prev) => (prev - 1 + imagesToShow.length) % imagesToShow.length
    );
  };

  return (
    <div className="asset-info-container">
      {error && <div className="error">{error}</div>}
      <div className="asset-info-wrapper">
        {/* Hero Section with Carousel Images */}
        <div className="carousel-container">
          <div
            className="carousel-track"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {imagesToShow.map((image, index) => (
              <div key={index} className="carousel-slide">
                <img
                  src={image}
                  alt={`${asset.title || "Property"} ${index + 1}`}
                  className="carousel-image"
                />
              </div>
            ))}
          </div>

          {/* Overlay */}
          <div className="hero-overlay">
            <h1 className="hero-title">{asset.title}</h1>
            <div className="hero-location">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{asset.address}</span>
            </div>
          </div>

          {/* Image Counter */}
          <div className="image-counter">
            {currentSlide + 1} / {imagesToShow.length}
          </div>

          {/* Carousel Navigation Buttons */}
          <button onClick={prevSlide} className="carousel-nav carousel-prev">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button onClick={nextSlide} className="carousel-nav carousel-next">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Content Section */}
        <div className="asset-content-section">

          {/* Details Banner */}
          <div className="price-banner">
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-currency-dollar"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Price</span>
                <span className="price-amount">{asset.total_price}
                </span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Share Price</span>
                <span className="price-amount">{asset.price_per_share}
                </span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Total Shares</span>
                <span className="price-amount">{asset.total_shares}
                </span>
              </div>
            </div>
          </div>

          {/* Details #2 Banner */}
          <div className="price-banner">
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Bedrooms</span>
                <span className="price-amount">{asset.bedrooms}
                </span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Bathrooms</span>
                <span className="price-amount">{asset.bathrooms}
                </span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Sqft</span>
                <span className="price-amount">{asset.sqft}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="description-section">
            <h2 className="section-title">About This Property</h2>
            <p className="description-text">{asset.description}</p>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button className="btn-first-action">Invest in Property</button>
            <button className="btn-second-action">
              <i className="bi bi-heart"></i>
              Save for Later
            </button>
            <button
              className="btn-third-action"
              onClick={() => navigate("/grouplist")}
            >
              <i className="bi bi-people"></i>
              Join a Group
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetDescription;
