import React from "react";
import { HeroSection } from "../Components/LandingPage/HeroSection";
import Features from "../Components/LandingPage/Features";
import FeaturedList from "../Components/LandingPage/FeaturedList";
import Testimonials from "../Components/LandingPage/Testimonials";
import Cta from "../Components/LandingPage/Cta";
import Faq from "../Components/LandingPage/Faq";
import "./LandingPage.css";


// Login Form Component
const LandingPage = ({ isLoggedIn }) => {
  return (
    <div className="landing-page">
      <HeroSection />
      <Features />
      <FeaturedList />
      <Testimonials />
      {!isLoggedIn && <Cta />}
      <Faq />
    </div>
  );
};

export default LandingPage;
