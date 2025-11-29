import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import axios from "axios";
import "./LandingPage.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000";

// Spark effect component
const SparkEffect = ({ isActive }) => {
  const sparks = Array.from({ length: 12 }, (_, i) => i);
  
  return (
    <div className={`spark-container ${isActive ? 'active' : ''}`}>
      {sparks.map((i) => (
        <div key={i} className="spark" style={{ '--i': i }} />
      ))}
    </div>
  );
};

// Animated counter component
const AnimatedCounter = ({ end, duration = 2000, suffix = '' }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          let start = 0;
          const step = end / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= end) {
              setCount(end);
              clearInterval(timer);
            } else {
              setCount(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.5 }
    );
    
    if (countRef.current) observer.observe(countRef.current);
    return () => observer.disconnect();
  }, [end, duration]);
  
  return <span ref={countRef}>{count.toLocaleString()}{suffix}</span>;
};

// Floating particles background
const ParticleField = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="particle-field">
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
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

// Grid lines background
const GridBackground = () => (
  <div className="grid-background">
    <div className="grid-lines"></div>
    <div className="grid-glow"></div>
  </div>
);

const LandingPage = ({ isLoggedIn }) => {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Fetch properties
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoadingProperties(true);
        const response = await axios.get(`${API_BASE_URL}/marketplace/assets/list`);
        // Get first 3 properties
        const topProperties = response.data.slice(0, 3);
        setProperties(topProperties);
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        setLoadingProperties(false);
      }
    };
    fetchProperties();
  }, []);

  const getDefaultImage = (assetId) => {
    const defaultImages = [
      'beachfront-temp.jpg',
      'condo-temp.jpg',
      'loft-temp.jpg',
      'temp-img.jpg',
      'temp-img2.jpg',
      'temp-img3.jpg',
      'temp-img4.png',
      'temp-img5.png'
    ];
    const index = assetId % defaultImages.length;
    return defaultImages[index];
  };

  const handlePropertyClick = (propertyId) => {
    if (isLoggedIn) {
      navigate(`/assetdescription/${propertyId}`);
    } else {
      navigate('/loginform');
    }
  };

  const features = [
    {
      icon: "◈",
      title: "Fractional Ownership",
      description: "Own portions of premium real estate starting from $50. No massive capital required.",
      gradient: "linear-gradient(135deg, #00f5d4 0%, #00bbf9 100%)",
    },
    {
      icon: "◇",
      title: "Smart Analytics",
      description: "AI-powered insights, real-time tracking, and predictive market analysis.",
      gradient: "linear-gradient(135deg, #f72585 0%, #7209b7 100%)",
    },
    {
      icon: "⬡",
      title: "Group Investment",
      description: "Pool resources with other investors. Chat, collaborate, and grow together.",
      gradient: "linear-gradient(135deg, #ffd60a 0%, #ff6b35 100%)",
    },
    {
      icon: "◎",
      title: "Instant Liquidity",
      description: "Trade your shares anytime on our marketplace. No lock-in periods.",
      gradient: "linear-gradient(135deg, #06ffa5 0%, #17c3b2 100%)",
    },
  ];

  const stats = [
    { value: 15000, suffix: '+', label: 'Active Investors' },
    { value: 250, suffix: 'M+', label: 'Assets Under Management' },
    { value: 98, suffix: '%', label: 'Satisfaction Rate' },
    { value: 24, suffix: '/7', label: 'Support Available' },
  ];

  const testimonials = [
    {
      name: "Alex Chen",
      role: "Tech Entrepreneur",
      avatar: "AC",
      text: "DIVY transformed how I think about real estate. I now own pieces of properties I never thought possible.",
      rating: 5,
    },
    {
      name: "Sarah Miller",
      role: "Financial Analyst",
      avatar: "SM",
      text: "The analytics dashboard is incredible. Real-time insights that rival institutional tools.",
      rating: 5,
    },
    {
      name: "James Wilson",
      role: "Portfolio Manager",
      avatar: "JW",
      text: "Group investing feature is a game-changer. Collaborating with like-minded investors has never been easier.",
      rating: 5,
    },
  ];

  const faqs = [
    {
      question: "What is fractional ownership?",
      answer: "Fractional ownership allows you to own a percentage of high-value real estate by purchasing shares. Instead of buying an entire property, you can invest in a portion and benefit from its appreciation and rental income.",
    },
    {
      question: "How do I start investing?",
      answer: "Simply create an account, complete verification, browse available properties, and purchase shares starting from $50. Your ownership is immediately recorded on our secure platform.",
    },
    {
      question: "Can I sell my shares anytime?",
      answer: "Yes! Our marketplace provides liquidity by allowing you to list and sell your shares at any time. Other investors can purchase your shares, giving you flexibility to exit when needed.",
    },
    {
      question: "How are properties verified?",
      answer: "All properties undergo thorough due diligence including legal verification, property inspection, market analysis, and financial auditing before being listed on our platform.",
    },
  ];

  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="landing-dark">
      <ParticleField />
      <GridBackground />
      
      {/* Cursor glow effect */}
      <div 
        className="cursor-glow"
        style={{ 
          left: mousePosition.x, 
          top: mousePosition.y 
        }}
      />

      {/* Hero Section */}
      <section className="hero-dark">
        <div className="hero-content-dark">
          <div className="hero-badge-dark">
            <span className="badge-pulse"></span>
            <span className="badge-text">🚀 The Future of Real Estate Investment</span>
          </div>
          
          <h1 className="hero-title-dark">
            <span className="title-line">Own Premium Assets</span>
            <span className="title-line gradient-text-dark">Without Premium Prices</span>
          </h1>
          
          <p className="hero-description-dark">
            Democratizing real estate investment through fractional ownership. 
            Join thousands of investors building wealth, one share at a time.
          </p>
          
          <div className="hero-actions-dark">
            <Link to="/register" className="btn-glow primary">
              <span className="btn-text">Start Investing</span>
              <span className="btn-shine"></span>
              <svg className="btn-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <Link to="/properties" className="btn-glow secondary">
              <span className="btn-text">Explore Properties</span>
            </Link>
          </div>

          <div className="hero-stats-dark">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item-dark">
                <span className="stat-value-dark">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </span>
                <span className="stat-label-dark">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Animated 3D Card */}
        <div className="hero-visual">
          <div className="floating-card">
            <div className="card-glow"></div>
            <div className="card-content">
              <div className="card-header">
                <span className="card-badge">Featured Property</span>
                <span className="card-live">● Live</span>
              </div>
              <div className="card-image">
                <div className="image-placeholder">🏠</div>
              </div>
              <div className="card-details">
                <h3>Luxury Downtown Condo</h3>
                <div className="card-stats">
                  <div className="card-stat">
                    <span className="label">Total Value</span>
                    <span className="value">$850,000</span>
                  </div>
                  <div className="card-stat">
                    <span className="label">Per Share</span>
                    <span className="value">$500</span>
                  </div>
                  <div className="card-stat">
                    <span className="label">ROI</span>
                    <span className="value positive">+12.5%</span>
                  </div>
                </div>
                <div className="card-progress">
                  <div className="progress-bar-dark">
                    <div className="progress-fill-dark" style={{ width: '68%' }}></div>
                  </div>
                  <span className="progress-text-dark">68% Funded</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-dark">
        <div className="section-header-dark">
          <span className="section-tag">Why DIVY</span>
          <h2 className="section-title-dark">Powerful Features for Smart Investors</h2>
          <p className="section-subtitle-dark">Everything you need to build wealth through real estate</p>
        </div>

        <div className="features-grid-dark">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`feature-card-dark ${activeFeature === index ? 'active' : ''}`}
              onMouseEnter={() => setActiveFeature(index)}
              onMouseLeave={() => setActiveFeature(null)}
            >
              <SparkEffect isActive={activeFeature === index} />
              <div className="feature-icon-dark" style={{ background: feature.gradient }}>
                {feature.icon}
              </div>
              <h3 className="feature-title-dark">{feature.title}</h3>
              <p className="feature-description-dark">{feature.description}</p>
              <div className="feature-glow" style={{ background: feature.gradient }}></div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Properties Section */}
      <section className="properties-dark">
        <div className="section-header-dark">
          <span className="section-tag">Properties</span>
          <h2 className="section-title-dark">Featured Investment Opportunities</h2>
          <p className="section-subtitle-dark">Explore premium real estate available for fractional ownership</p>
        </div>

        {loadingProperties ? (
          <div className="properties-loading">
            <div className="loading-spinner"></div>
            <p>Loading properties...</p>
          </div>
        ) : properties.length > 0 ? (
          <div className="properties-grid-dark">
            {properties.map((property) => (
              <div 
                key={property.id} 
                className="property-card-dark"
                onClick={() => handlePropertyClick(property.id)}
              >
                <div className="property-image-container-dark">
                  <img 
                    src={`/images/${getDefaultImage(property.id)}`} 
                    alt={property.title}
                    className="property-image-dark"
                    onError={(e) => {
                      e.target.src = '/images/temp-img.jpg';
                    }}
                  />
                  <div className="property-overlay-dark">
                    <span className="property-status-dark">{property.status}</span>
                  </div>
                </div>
                
                <div className="property-content-dark">
                  <div className="property-header-dark">
                    <h3 className="property-title-dark">{property.title}</h3>
                    <span className="property-location-dark">📍 {property.address}</span>
                  </div>
                  
                  <div className="property-stats-dark">
                    <div className="property-stat-item-dark">
                      <span className="stat-label-dark">Total Value</span>
                      <span className="stat-value-dark">${Math.round(property.total_price)?.toLocaleString()}</span>
                    </div>
                    <div className="property-stat-item-dark">
                      <span className="stat-label-dark">Per Share</span>
                      <span className="stat-value-dark">${Math.round(property.price_per_share)?.toLocaleString()}</span>
                    </div>
                    <div className="property-stat-item-dark">
                      <span className="stat-label-dark">Progress</span>
                      <span className="stat-value-dark">{Math.round(property.completion_percentage || 0)}%</span>
                    </div>
                  </div>

                  <div className="property-progress-dark">
                    <div className="progress-bar-dark">
                      <div 
                        className="progress-fill-dark" 
                        style={{ width: `${property.completion_percentage || 0}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="property-actions-dark">
                    <button 
                      className="btn-glow primary small"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isLoggedIn) {
                          navigate(`/assetdescription/${property.id}`);
                        } else {
                          navigate('/loginform');
                        }
                      }}
                    >
                      <span className="btn-text">View Details</span>
                    </button>
                    {isLoggedIn && (
                      <button 
                        className="btn-glow secondary small"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/groups/${property.id}`);
                        }}
                      >
                        <span className="btn-text">Invest Now</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="properties-empty">
            <p>No properties available at the moment. Check back soon!</p>
          </div>
        )}

        <div className="properties-cta">
          <Link to="/properties" className="btn-glow secondary">
            <span className="btn-text">View All Properties</span>
            <svg className="btn-arrow" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-dark">
        <div className="section-header-dark">
          <span className="section-tag">Process</span>
          <h2 className="section-title-dark">Start Investing in 3 Simple Steps</h2>
        </div>

        <div className="steps-container">
          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-content">
              <h3>Create Account</h3>
              <p>Sign up in minutes with just your email. Complete verification to unlock all features.</p>
            </div>
            <div className="step-line"></div>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-content">
              <h3>Browse Properties</h3>
              <p>Explore curated real estate opportunities. View detailed analytics and projections.</p>
            </div>
            <div className="step-line"></div>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-content">
              <h3>Invest & Grow</h3>
              <p>Purchase shares starting from $50. Track your portfolio and watch your wealth grow.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-dark">
        <div className="section-header-dark">
          <span className="section-tag">Testimonials</span>
          <h2 className="section-title-dark">Trusted by Thousands</h2>
        </div>

        <div className="testimonials-grid-dark">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card-dark">
              <div className="testimonial-stars">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <span key={i} className="star">★</span>
                ))}
              </div>
              <p className="testimonial-text-dark">"{testimonial.text}"</p>
              <div className="testimonial-author-dark">
                <div className="author-avatar-dark">{testimonial.avatar}</div>
                <div className="author-info-dark">
                  <span className="author-name-dark">{testimonial.name}</span>
                  <span className="author-role-dark">{testimonial.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-dark">
        <div className="section-header-dark">
          <span className="section-tag">FAQ</span>
          <h2 className="section-title-dark">Common Questions</h2>
        </div>

        <div className="faq-container-dark">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`faq-item-dark ${openFaq === index ? 'open' : ''}`}
              onClick={() => setOpenFaq(openFaq === index ? null : index)}
            >
              <div className="faq-question-dark">
                <span>{faq.question}</span>
                <span className="faq-icon-dark">{openFaq === index ? '−' : '+'}</span>
              </div>
              <div className="faq-answer-dark">
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      {!isLoggedIn && (
        <section className="cta-dark">
          <div className="cta-glow"></div>
          <div className="cta-content-dark">
            <h2 className="cta-title-dark">Ready to Start Building Wealth?</h2>
            <p className="cta-description-dark">
              Join thousands of investors who are already diversifying their portfolios 
              with premium real estate. Start with as little as $50.
            </p>
            <div className="cta-actions-dark">
              <Link to="/register" className="btn-glow primary large">
                <span className="btn-text">Create Free Account</span>
                <span className="btn-shine"></span>
              </Link>
            </div>
            <div className="cta-features">
              <span>✓ No credit card required</span>
              <span>✓ Start from $50</span>
              <span>✓ 24/7 Support</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

LandingPage.propTypes = {
  isLoggedIn: PropTypes.bool,
};

export default LandingPage;
