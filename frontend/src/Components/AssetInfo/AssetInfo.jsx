import React, { useState } from 'react';
import axios from "axios";
import { useLocation } from "react-router-dom";
import './AssetInfo.css';
import tempImage from '../Assets/temp-img.jpg';

const AssetInfo = () => {

    // Use navigate from previous data
    const { state } = useLocation();

    // Temporarily hard coded for daat placement
    const mockAssetData = {
        id: 1,
        title: "Luxury Single Family Home",
        address: "123 Main Street, New York, NY 10002",
        description: "This stunning 2-bedroom apartment features modern amenities, floor-to-ceiling windows with breathtaking city views, hardwood floors throughout, and a spacious balcony. Located in the heart of downtown, you'll have easy access to fine dining, shopping, and entertainment. The building offers 24/7 concierge service, a state-of-the-art fitness center, and a rooftop pool with panoramic views.",
        price: 500000,
        sharesAvailable: '50'
    };

    // Local component state for asset data, usign mockAssetData temporarily
    const [asset] = useState(state?.asset || mockAssetData);

    // Error handling
    if (!asset) {
        return <div className="error">Asset not found</div>;
    }

    return (
        <div className="asset-info-container">
            <div className="asset-info-wrapper">
                {/* Hero Section with temp house image */}
                <div className="asset-hero-section">
                    <img src={tempImage} alt={asset.title} className="hero-image" />
                    <div className="hero-overlay">
                        <h1 className="hero-title">{asset.title}</h1>
                        <div className="hero-location">
                            <i className="bi bi-geo-alt"></i>
                            <span>{asset.address}</span>
                        </div>
                    </div>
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
                                <span className="price-label">Associated Monthly Fees</span>
                                <span className="price-amount">$200</span>
                            </div>
                        </div>
                        <div className="price-item">
                            <div className="price-icon">
                                <i className="bi bi-pie-chart"></i>
                            </div>
                            <div className="price-info">
                                <span className="price-label">Groups Created</span>
                                <span className="price-amount">1</span>
                            </div>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="description-section">
                        <h2 className="section-title">About This Property</h2>
                        <p className="description-text">{asset.description}</p>
                    </div>

                    {/* Group Section */}
                    <div className="group-section">
                        <h2 className="section-title">Group Details</h2>
                        <div className="group-grid">
                            <div className="group-item">
                                <span className="group-label">Share Price</span>
                                <span className="group-value">$5,000</span>
                            </div>
                            <div className="group-item">
                                <span className="group-label">Total Shares</span>
                                <span className="group-value">{asset.sharesAvailable}</span>
                            </div>
                            <div className="group-item">
                                <span className="group-label">Asset Type</span>
                                <span className="group-value">Real Estate</span>
                            </div>
                            <div className="group-item">
                                <span className="group-label">Status</span>
                                <span className="group-value status-active">Active</span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="action-buttons">
                        <button className="btn-first-action">
                            <i className="bi bi-cart-plus"></i>
                            Invest in This Property
                        </button>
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

export default AssetInfo;