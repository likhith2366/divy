import React from "react";
import { Link } from "react-router-dom";
import heroImg from "../../Components/Assets/backdrop2.jpg";
import "../../Pages/LandingPage.css";

export const HeroSection = () => {
  return (
    <div className="hero-bg" style={{ backgroundImage: `url(${heroImg})` }}>
      <div className="hero-overlay">
        <h1 className="hero-title-new">
          Own Premium Assets <br />
          Without the Premium Price <br />
        </h1>

        <p className="hero-subtext">
          Own a piece of premium assets with ease. DIVY lets you invest in high-value items through
          fractional ownership. <br />
          Join others, pool funds, and trade your shares securely anytime.
        </p>

        <Link to="../register" className="hero-btn-primary">
          Start Investing
        </Link>
      </div>
    </div>
  );
};

export default HeroSection;
