import { useState, useEffect } from "react";
import "./Register.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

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

// Register Component
const Register = () => {
  const navigate = useNavigate();
  const [responseMessage, setResponseMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Register useState
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });

  // Track mouse for glow effect
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Check password strength
  useEffect(() => {
    if (form.password) {
      let strength = 0;
      if (form.password.length >= 8) strength++;
      if (/[a-z]/.test(form.password)) strength++;
      if (/[A-Z]/.test(form.password)) strength++;
      if (/[0-9]/.test(form.password)) strength++;
      if (/[^A-Za-z0-9]/.test(form.password)) strength++;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [form.password]);

  // Updating of form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // Clear error on input change
  };

  // Handles form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResponseMessage("");

    // Password validation
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      setLoading(false);
      return;
    }

    // POST Request
    try {
      const response = await axios.post("http://localhost:8000/users/create", form);
      
      if (response.status === 201) {
        setResponseMessage("Account created successfully! Redirecting to login...");
        setTimeout(() => {
          navigate("/loginform");
        }, 2000);
      }
    } catch (error) {
      console.log("Error:", error);
      const errorMsg =
        error.response?.data?.error ||
        "Cannot register. Either invalid information (username, email, and/or phone), or a user with same information could already exist";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return "#ef4444";
    if (passwordStrength <= 3) return "#f59e0b";
    return "#22c55e";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 2) return "Weak";
    if (passwordStrength <= 3) return "Medium";
    return "Strong";
  };

  return (
    <div className="register-page-dark">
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

      <div className="register-container-dark">
        <div className="register-card-dark">
          <div className="card-glow-effect"></div>
          
          <div className="register-header-dark">
            <div className="logo-icon-dark">◇</div>
            <h1 className="register-title-dark">Create Account</h1>
            <p className="register-subtitle-dark">Join DIVY and start investing in premium real estate</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form-dark">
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

            {/* Email Field */}
            <div className="input-group-dark">
              <div className="input-icon-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2 4L10 10L18 4M2 4H18V16H2V4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <input
                name="email"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
                className="input-field-dark"
              />
            </div>

            {/* Phone Field */}
            <div className="input-group-dark">
              <div className="input-icon-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2 3C2 2.44772 2.44772 2 3 2H5.15287C5.64171 2 6.0589 2.35341 6.13927 2.8356L6.87858 7.27147C6.95075 7.70451 6.73206 8.13397 6.3394 8.3303L4.79126 9.10437C5.90756 11.8783 8.12168 14.0924 10.8956 15.2087L11.6697 13.6606C11.866 13.2679 12.2955 13.0492 12.7285 13.1214L17.1644 13.8607C17.6466 13.9411 18 14.3583 18 14.8471V17C18 17.5523 17.5523 18 17 18H15C7.8203 18 2 12.1797 2 5V3Z" fill="currentColor"/>
                </svg>
              </div>
              <input
                name="phone"
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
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
                placeholder="Create Password"
                value={form.password}
                onChange={handleChange}
                required
                className="input-field-dark"
              />
            </div>

            {/* Password Strength Indicator */}
            {form.password && (
              <div className="password-strength-dark">
                <div className="strength-bar-container">
                  <div 
                    className="strength-bar"
                    style={{
                      width: `${(passwordStrength / 5) * 100}%`,
                      background: getPasswordStrengthColor()
                    }}
                  ></div>
                </div>
                <span className="strength-text" style={{ color: getPasswordStrengthColor() }}>
                  {getPasswordStrengthText()}
                </span>
              </div>
            )}

            {/* Confirm Password Field */}
            <div className="input-group-dark">
              <div className="input-icon-dark">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 0C7.23858 0 5 2.23858 5 5V7H3C1.89543 7 1 7.89543 1 9V17C1 18.1046 1.89543 19 3 19H17C18.1046 19 19 18.1046 19 17V9C19 7.89543 18.1046 7 17 7H15V5C15 2.23858 12.7614 0 10 0ZM7 5C7 3.34315 8.34315 2 10 2C11.6569 2 13 3.34315 13 5V7H7V5Z" fill="currentColor"/>
                </svg>
              </div>
              <input
                name="confirm"
                type="password"
                placeholder="Confirm Password"
                value={form.confirm}
                onChange={handleChange}
                required
                className="input-field-dark"
              />
            </div>

            {/* Password Match Indicator */}
            {form.confirm && form.password && (
              <div className={`password-match-dark ${form.password === form.confirm ? 'match' : 'no-match'}`}>
                {form.password === form.confirm ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0Z" fill="#22c55e"/>
                      <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Passwords match</span>
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0Z" fill="#ef4444"/>
                      <path d="M5 5L11 11M11 5L5 11" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <span>Passwords do not match</span>
                  </>
                )}
              </div>
            )}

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
            <button type="submit" className="btn-register-dark" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner-small"></div>
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <div className="login-link-dark">
            <span>Already have an account?</span>
            <button 
              type="button"
              onClick={() => navigate("/loginform")} 
              className="login-link-text-dark"
            >
              Sign In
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

export default Register;
