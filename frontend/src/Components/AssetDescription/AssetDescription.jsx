import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import axios from "axios";
import "./AssetDescription.css";

// Temporarily hard coded for placement
const mockAssetData = {
  id: 1,
  title: "Luxury Single Family Home",
  address: "123 Main Street, New York, NY 10002",
  description:
    "This stunning 2-bedroom apartment features modern amenities, floor-to-ceiling windows with breathtaking city views, hardwood floors throughout, and a spacious balcony. Located in the heart of downtown, you'll have easy access to fine dining, shopping, and entertainment. The building offers 24/7 concierge service, a state-of-the-art fitness center, and a rooftop pool with panoramic views.",
  price: 500000,
  sqft: 1000,
  images: [
    "./images/temp-img.jpg",
    "./images/temp-img2.jpg",
    "./images/temp-img3.jpg",
    "./images/temp-img4.png",
    "./images/temp-img5.png",
  ],
};

const AssetDescription = () => {
  const { id } = useParams();
  // Use navigate from previous data
  const { state } = useLocation();

  // Local component state for asset data, usign mockAssetData temporarily
  const [asset, setAsset] = useState(state?.asset || mockAssetData);
  const [error, setError] = useState("");
  // Carousel
  const [currentSlide, setCurrentSlide] = useState(0);

  // API Call
  useEffect(() => {
    const fetchAsset = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/assets/${id}`);
        setAsset(res.data);
      } catch (err) {
        console.error(err);
        setError("Asset not found.");
      }
    };

    if (id) fetchAsset();
  }, [id]);

  // Carousel
  useEffect(() => {
    if (!asset || !asset.images || asset.images.length === 0) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % asset.images.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [asset]);

  //Carousel buttons
  const nextSlide = () => {
    if (!asset || !asset.images || asset.images.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % asset.images.length);
  };

  const prevSlide = () => {
    if (!asset || !asset.images || asset.images.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + asset.images.length) % asset.images.length);
  };

  return (
    <div className="asset-info-container">
      {error && <div className="error">{error}</div>}
      <div className="asset-info-wrapper">
        {/* Hero Section with carousel Images */}
        {/* Carousel Section */}
        <div className="carousel-container">
          <div
            className="carousel-track"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {asset.images.map((image, index) => (
              <div key={index} className="carousel-slide">
                <img
                  src={image}
                  alt={`${asset.title} - Image ${index + 1}`}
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
            {currentSlide + 1} / {asset.images.length}
          </div>

          {/* Navigation Buttons */}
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
          {/* Price Banner */}
          <div className="price-banner">
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-currency-dollar"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Total Value</span>
                <span className="price-amount">${asset.price.toLocaleString()}</span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">HOA Fees</span>
                <span className="price-amount">$200</span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-pie-chart"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Groups Created</span>
                <span className="price-amount">2</span>
              </div>
            </div>
          </div>
          {/* Price Banner */}
          <div className="price-banner">
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-currency-dollar"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Bedrooms</span>
                <span className="price-amount">2</span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-tag"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Bathrooms</span>
                <span className="price-amount">2</span>
              </div>
            </div>
            <div className="price-item">
              <div className="price-icon">
                <i className="bi bi-pie-chart"></i>
              </div>
              <div className="price-info">
                <span className="price-label">Square Feet</span>
                <span className="price-amount">{asset.sqft}</span>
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
            <button className="btn-third-action">
              <i className="bi bi-people"></i>
              Start a Group
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetDescription;
