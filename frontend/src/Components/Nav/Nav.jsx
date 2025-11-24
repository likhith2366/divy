import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import logo from "../Assets/divy-logo-t.png";
import "./Nav.css";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { isJwtExpired } from "../../utils";
import Cookies from "js-cookie";
import axios from "axios";

// Nav logic
const Nav = ({ isLoggedIn, setIsLoggedIn }) => {
  const navigate = useNavigate();

  // PropTypes
  Nav.propTypes = {
    isLoggedIn: PropTypes.bool.isRequired,
    setIsLoggedIn: PropTypes.func.isRequired,
  };

  useEffect(() => {
    console.log("navbar useEffect");

    let jwt_token = Cookies.get("jwt_token");

    (async () => {
      if (isJwtExpired(jwt_token)) {
        setIsLoggedIn(false);
        return;
      } else {
        setIsLoggedIn(true);
      }
    })();
  }, [isLoggedIn]);

  const handleLogout = () => {
    setIsLoggedIn(false);
    Cookies.remove("jwt_token");
    navigate("/landingpage");
  };

  return (
    <nav className="nav">
      <div className="nav-container">
        {/* Logo */}
        <Link to="/landingpage">
          <img src={logo} alt="Divy logo" className="logo-img" />
        </Link>
        {/* Navigation Links */}
        <div className="nav-links">
          {/* Home/Profile */}
          {isLoggedIn ? (
            <div className="nav-dropdown">
              <Link to="/profile" className="nav-link nav-dropdown-trigger">
                Profile ▾
              </Link>
              <div className="nav-dropdown-menu">
                <Link to="/profile?tab=overview" className="dropdown-item">
                  My Profile
                </Link>
                <Link to="/profile?tab=groups" className="dropdown-item">
                  My Groups
                </Link>
                <Link to="/profile?tab=transactions" className="dropdown-item">
                  Transactions
                </Link>
                <Link to="/profile?tab=wallet" className="dropdown-item">
                  Wallet
                </Link>
                <button onClick={handleLogout} className="dropdown-item nav-logout-btn">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link to="/landingpage" className="nav-link">
              Home
            </Link>
          )}

          {/* Listings - always visible */}
          <Link to="/listings" className="nav-link">
            Listings
          </Link>

          {/* Group List - only when logged in */}
          {isLoggedIn && (
            <Link to="/grouplist" className="nav-link">
              Groups
            </Link>
          )}

          {/* Create Listing - only when logged in */}
          {isLoggedIn && (
            <Link to="/assetform" className="nav-link">
              Create Listing (Elle)
            </Link>
          )}

          {/* Create Listing - only when logged in */}
          {isLoggedIn && (
            <Link to="/assetcreation" className="nav-link">
              Create Listing (Srikar)
            </Link>
          )}

          {/* Auth Button */}
          <div className="nav-auth">
            {isLoggedIn ? (
              <button onClick={handleLogout} className="nav-btn-logout">
                Logout
              </button>
            ) : (
              <Link to="/loginform" className="nav-btn-login">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;
