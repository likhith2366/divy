import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import "./LoginForm.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";

// Particle background component
const ParticleBackground = () => {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    size: Math.random() * 3 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="particle-background">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle-dot"
          style={{
            '--size': `${p.size}px`,
            '--x': `${p.x}%`,
            '--y': `${p.y}%`,
            '--duration': `${p.duration}s`,
            '--delay': `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

// Grid background
const GridBg = () => (
  <div className="grid-bg">
    <div className="grid-lines"></div>
    <div className="grid-glow-center"></div>
  </div>
);

// Login Form Component
const LoginForm = ({ onLogin }) => {
  const navigate = useNavigate();
  const [responseMessage, setResponseMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Login useState
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  // Track mouse for glow effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Updating of form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // Clear error on input change
  };

  // Form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResponseMessage("");

    try {
      const response = await axios.post("http://localhost:8000/auth/login", form);

      if (response.status === 200) {
        Cookies.set("jwt_token", response.data["token"], {
          expires: 1,
          secure: true,
          sameSite: "strict",
        });

        // Store user_id and username for chat and other features
        if (response.data.user_id) {
          Cookies.set("user_id", response.data.user_id.toString(), {
            expires: 1,
            secure: true,
            sameSite: "strict",
          });
        }
        if (response.data.username) {
          Cookies.set("username", response.data.username, {
            expires: 1,
            secure: true,
            sameSite: "strict",
          });
        }

        setResponseMessage("Login successful! Redirecting...");
        onLogin();
        setTimeout(() => {
          navigate("/profile");
        }, 500);
      }
    } catch (error) {
      console.log("Error:", error);
      const errorMsg = error.response?.data?.error || "Invalid username or password. Please try again.";
      setError(errorMsg);
      setResponseMessage("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-dark">
      <ParticleBackground />
      <GridBg />
      
      {/* Cursor glow */}
      <div 
        className="cursor-glow-auth"
        style={{ 
          left: mousePosition.x, 
          top: mousePosition.y 
        }}
      />

      <div className="login-container-dark">
        <div className="login-card-dark">
          <div className="card-glow-effect"></div>
          
          <div className="login-header-dark">
            <div className="logo-icon-dark">◈</div>
            <h1 className="login-title-dark">Welcome Back</h1>
            <p className="login-subtitle-dark">Sign in to continue your investment journey</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form-dark">
            {/* Username Field */}
            <div className="input-group-dark">
              <div className="input-icon-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 10C12.7614 10 15 7.76142 15 5C15 2.23858 12.7614 0 10 0C7.23858 0 5 2.23858 5 5C5 7.76142 7.23858 10 10 10Z" fill="currentColor"/>
                  <path d="M10 12C5.58172 12 2 13.7909 2 16V20H18V16C18 13.7909 14.4183 12 10 12Z" fill="currentColor"/>
                </svg>
              </div>
              <input
                name="username"
                type="text"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                required
                className="input-field-dark"
              />
            </div>

            {/* Password Field */}
            <div className="input-group-dark">
              <div className="input-icon-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 0C7.23858 0 5 2.23858 5 5V7H3C1.89543 7 1 7.89543 1 9V17C1 18.1046 1.89543 19 3 19H17C18.1046 19 19 18.1046 19 17V9C19 7.89543 18.1046 7 17 7H15V5C15 2.23858 12.7614 0 10 0ZM7 5C7 3.34315 8.34315 2 10 2C11.6569 2 13 3.34315 13 5V7H7V5Z" fill="currentColor"/>
                </svg>
              </div>
              <input
                name="password"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
                className="input-field-dark"
              />
            </div>

            {/* Forgot Password */}
            <div className="forgot-password-dark">
              <Link to="#" className="forgot-link-dark">Forgot password?</Link>
            </div>

            {/* Error Message */}
            {error && (
              <div className="error-message-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 18C14.4183 18 18 14.4183 18 10C18 5.58172 14.4183 2 10 2C5.58172 2 2 5.58172 2 10C2 14.4183 5.58172 18 10 18Z" fill="currentColor"/>
                  <path d="M10 6V10" stroke="#0a0a0f" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M10 14H10.01" stroke="#0a0a0f" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* Success Message */}
            {responseMessage && !error && (
              <div className="success-message-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 0C4.47715 0 0 4.47715 0 10C0 15.5228 4.47715 20 10 20C15.5228 20 20 15.5228 20 10C20 4.47715 15.5228 0 10 0Z" fill="currentColor"/>
                  <path d="M7 10L9 12L13 8" stroke="#0a0a0f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>{responseMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button type="submit" className="btn-login-dark" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="register-link-dark">
            <span>Don't have an account?</span>
            <button 
              type="button"
              onClick={() => navigate("/register")} 
              className="register-link-text-dark"
            >
              Sign Up
            </button>
          </div>

          {/* Divider */}
          <div className="divider-dark">
            <span>or</span>
          </div>

          {/* Back to Home */}
          <button 
            type="button"
            onClick={() => navigate("/landingpage")} 
            className="back-home-link-dark"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1L1 8L8 15M1 8H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

LoginForm.propTypes = {
  onLogin: PropTypes.func.isRequired,
};

export default LoginForm;
