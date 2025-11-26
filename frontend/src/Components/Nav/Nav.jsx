import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../Assets/divy-logo-t.png";
import "./Nav.css";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { isJwtExpired } from "../../utils";
import Cookies from "js-cookie";

// Nav logic
const Nav = ({ isLoggedIn, setIsLoggedIn }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // Check if on landing page for dark theme
  useEffect(() => {
    const isLandingPage = location.pathname === '/landingpage' || location.pathname === '/';
    setIsDarkTheme(isLandingPage && !isLoggedIn);
  }, [location.pathname, isLoggedIn]);

  // PropTypes
  Nav.propTypes = {
    isLoggedIn: PropTypes.bool.isRequired,
    setIsLoggedIn: PropTypes.func.isRequired,
  };

  useEffect(() => {
    let jwt_token = Cookies.get("jwt_token");

    if (isJwtExpired(jwt_token)) {
      // Token expired - clean up and redirect
      if (isLoggedIn) {
        setIsLoggedIn(false);
        Cookies.remove("jwt_token");
        Cookies.remove("user_id");
        Cookies.remove("username");
        navigate("/landingpage");
      }
    } else if (jwt_token) {
      setIsLoggedIn(true);
    }
  }, [isLoggedIn, setIsLoggedIn, navigate]);

  const handleLogout = () => {
    setIsLoggedIn(false);
    Cookies.remove("jwt_token");
    Cookies.remove("user_id");
    Cookies.remove("username");
    navigate("/landingpage");
  };

  // Handle protected navigation - redirect to login if not logged in
  const handleProtectedClick = (e, path) => {
    if (!isLoggedIn) {
      e.preventDefault();
      navigate("/loginform");
    }
  };

  return (
    <nav className={`nav ${isDarkTheme ? 'nav-dark' : ''}`}>
      <div className="nav-container">
        {/* Logo */}
        <Link to="/landingpage">
          <img src={logo} alt="Divy logo" className="logo-img" />
        </Link>
        {/* Navigation Links */}
        <div className="nav-links">
          {/* Home - always visible */}
          <Link to="/landingpage" className="nav-link">
            Home
          </Link>

          {/* Listings - always visible (public) */}
          <div className="nav-dropdown">
            <span className="nav-link nav-dropdown-trigger">
              Listings ▾
            </span>
            <div className="nav-dropdown-menu">
              <Link to="/listings" className="dropdown-item">
                Classic View
              </Link>
              <Link to="/properties" className="dropdown-item">
                Modern View
              </Link>
            </div>
          </div>

          {/* Profile - only when logged in */}
          {isLoggedIn && (
            <div className="nav-dropdown">
              <Link to="/profile" className="nav-link nav-dropdown-trigger">
                Profile ▾
              </Link>
              <div className="nav-dropdown-menu">
                <Link to="/profile?tab=overview" className="dropdown-item">
                  My Profile
                </Link>
                <Link to="/profile?tab=transactions" className="dropdown-item">
                  Transactions
                </Link>
                <Link to="/profile?tab=settings" className="dropdown-item">
                  Settings
                </Link>
              </div>
            </div>
          )}

          {/* My Groups - only when logged in */}
          {isLoggedIn && (
            <Link to="/my-groups" className="nav-link">
              My Groups
            </Link>
          )}

          {/* List Property - only when logged in */}
          {isLoggedIn && (
            <Link to="/list-property" className="nav-link">
              List Property
            </Link>
          )}

          {/* Auth Button */}
          <div className="nav-auth">
            {isLoggedIn ? (
              <button onClick={handleLogout} className="nav-btn-logout">
                Logout
              </button>
            ) : (
              <>
                <Link to="/loginform" className="nav-btn-login">
                  Login
                </Link>
                <Link to="/register" className="nav-btn-register">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
