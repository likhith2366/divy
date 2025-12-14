import React from "react";
import { Link } from "react-router-dom";
import heroImg from "../../Components/Assets/backdrop2.jpg";
import "../../Pages/LandingPage.css";

export const HeroSection = () => {
  return (
    <div className="hero-bg" style={{ backgroundImage: `url(${heroImg})` }}>
      <div className="hero-overlay">
        <h1 className="hero-title-new">
          Find Your <br />
          New Home <br />
          With Us
        </h1>

        <p className="hero-subtext">
          Chosen For Our Service. <br />
          Famous For Our Results.
        </p>

        <Link to="../register" className="hero-btn-primary">
          Start Investing
        </Link>
      </div>
    </div>
  );
};

export default HeroSection;
