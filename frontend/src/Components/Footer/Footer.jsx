import { Link, useLocation } from "react-router-dom";
import logo from "../Assets/divy-logo-t.png";
import PropTypes from "prop-types";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import "./Footer.css";

// Footer
const Footer = ({ isLoggedIn, setIsLoggedIn }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check if on landing page for dark theme
  const isLandingPage = location.pathname === '/landingpage' || location.pathname === '/';
  const isDarkTheme = isLandingPage && !isLoggedIn;

  // Prop Types
  Footer.propTypes = {
    isLoggedIn: PropTypes.bool.isRequired,
    setIsLoggedIn: PropTypes.func.isRequired,
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    Cookies.remove("jwt_token");
    Cookies.remove("user_id");
    Cookies.remove("username");
    navigate("/landingpage");
  };

  return (
    <footer className={`footer ${isDarkTheme ? 'footer-dark' : ''}`}>
      <div className="footer-container">
        {/* Logo */}
        <Link to="/landingpage">
          <img src={logo} alt="Divy logo" className="footer-logo" />
        </Link>
        <div className="footer-group">
          <div className="footer-links">
            {isLoggedIn ? (
              <Link to="/register" className="footer-link">
                Register
              </Link>
            ) : (
              <Link to="/profile" className="footer-link">
                Profile
              </Link>
            )}
            <Link to="/landingpage#faq" className="footer-link">
              FAQ
            </Link>
            <Link to="/listings" className="footer-link">
              Listings
            </Link>
          </div>
          <div className="footer-links">
            <Link to="./landingpage#testimonials" className="footer-link">
              Testimonials
            </Link>
            <Link to="./" className="footer-link">
              Site Map
            </Link>
            {/* Login / Logout */}
            {isLoggedIn ? (
              <button onClick={handleLogout} className="footer-link logout-btn">
                Logout
              </button>
            ) : (
              <Link to="/loginform" className="footer-link">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
