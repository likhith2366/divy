import React, { useState, useEffect } from "react";
import "./Profile.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthUser } from "../../utils.js";
import Cookies from "js-cookie";
import axios from "axios";

// API Configuration
const API_BASE_URL = "http://localhost:8000";

// Connected to real backend API
export const Profile = () => {
  const user = useAuthUser();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("overview");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  // Real backend data
  const [userData, setUserData] = useState({
    name: "User",
    email: "",
    username: "",
    joinDate: "",
    totalInvested: "$0.00",
    portfolioValue: "$0.00",
    totalReturn: "+0.0%",
    activeInvestments: 0,
  });

  const [portfolio, setPortfolio] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Onboarding/Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    occupation: "",
    annualIncome: "",
    investmentExperience: "",
    riskTolerance: "",
    investmentGoals: [],
    preferredPropertyTypes: [],
    bio: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const handleProfileChange = (field, value) => {
    setProfileForm(prev => ({ ...prev, [field]: value }));
    setProfileSaved(false);
  };

  const handleCheckboxChange = (field, value) => {
    setProfileForm(prev => {
      const current = prev[field] || [];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
    setProfileSaved(false);
  };

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    // Simulate API call - in real app, this would save to backend
    setTimeout(() => {
      setProfileSaving(false);
      setProfileSaved(true);
      // Store in localStorage for persistence
      localStorage.setItem('userProfile', JSON.stringify(profileForm));
    }, 1000);
  };

  // Load saved profile on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      setProfileForm(JSON.parse(savedProfile));
    }
  }, []);

  // Helper functions
  const getAuthHeaders = () => {
    const token = Cookies.get("jwt_token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const handleTransactionApproval = async (transactionId, action) => {
    try {
      const headers = getAuthHeaders();
      const response = await axios.post(
        `${API_BASE_URL}/marketplace/transactions/${transactionId}/${action}`,
        {},
        { headers }
      );

      if (response.data.success) {
        // Refresh transactions data
        fetchData();
        alert(`${action === 'approve' ? 'Approved' : 'Declined'} transaction successfully!`);

        // If this was a group investment approval, redirect back to My Groups page
        if (action === 'approve') {
          // Check if this was a group investment transaction by looking at the current URL or transaction type
          // For now, we'll redirect to My Groups page after any approval
          setTimeout(() => {
            console.log("Redirecting to My Groups page after transaction approval...");
            window.location.href = '/my-groups';
          }, 2000); // Give more time for backend processing
        }
      }
    } catch (error) {
      console.error("Error approving transaction:", error);
      alert("Failed to process transaction. Please try again.");
    }
  };

  const fetchData = async () => {
    try {
      const headers = getAuthHeaders();

      const [portfolioRes, transactionsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/marketplace/portfolio/get`, { headers }),
        axios.get(`${API_BASE_URL}/marketplace/transactions/get`, { headers }),
      ]);

      setPortfolio(portfolioRes.data);
      setTransactions(transactionsRes.data);

      // Calculate portfolio stats
      const totalInvested = portfolioRes.data.reduce(
        (sum, item) => sum + parseFloat(item.total_investment),
        0
      );
      setUserData((prev) => ({
        ...prev,
        totalInvested: `$${totalInvested.toFixed(2)}`,
        portfolioValue: `$${totalInvested.toFixed(2)}`,
        activeInvestments: portfolioRes.data.length,
      }));
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    const initializeProfile = async () => {
      console.log("profile useEffect");
      setLoading(true);

      if (user) {
        try {
          setIsLoggedIn(true);

          const response = await axios.get(`${API_BASE_URL}/users/get/${user.user_id}`, {});
          if (response.status === 200) {
            const data = response.data;
            const dateObject = new Date(data["created_at"]);
            const formattedDate = dateObject.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            });

            setUserData((prev) => ({
              ...prev,
              name: data["username"],
              username: data["username"],
              email: data["email"],
              joinDate: formattedDate,
            }));

            await fetchData();
          }
        } catch (error) {
          console.error("Error initializing profile:", error);
          setIsLoggedIn(false);
        }
      } else {
        setIsLoggedIn(false);
      }

      setLoading(false);
    };

    initializeProfile();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get("tab");

    if (tab) {
      setActiveTab(tab);
    }
  }, [location.search]);

  return (
    <div className="profile-page">
      {/* Top Header */}
      <div className="profile-header">
        <div className="profile-user-info">
          <div className="profile-avatar">
            {userData.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div className="profile-details">
            <h1 className="profile-name">{userData.name}</h1>
            <p className="profile-email">{userData.email}</p>
            <span className="profile-member-since">Member since {userData.joinDate}</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="profile-tabs">
        <button
          onClick={() => setActiveTab("overview")}
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab("groups")}
          className={`tab-btn ${activeTab === "groups" ? "active" : ""}`}
        >
          My Groups
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`tab-btn ${activeTab === "transactions" ? "active" : ""}`}
        >
          Transactions
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`tab-btn ${activeTab === "settings" ? "active" : ""}`}
        >
          Settings
        </button>
      </div>

      {/* Main Content */}
      <div className="profile-main">
          {activeTab === "overview" && (
            <div>
              <h1 className="page-title">Portfolio Overview</h1>

              {/* Stats Grid */}
              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-box-label">Total Invested</div>
                  <div className="stat-box-value">{userData.totalInvested}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Portfolio Value</div>
                  <div className="stat-box-value">{userData.portfolioValue}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Total Return</div>
                  <div className="stat-box-value positive">{userData.totalReturn}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Active Investments</div>
                  <div className="stat-box-value">{userData.activeInvestments}</div>
                </div>
              </div>

              {/* Content Grid */}
              <div className="content-grid">
                {/* Recent Activity */}
                <div className="content-card">
                  <h2 className="card-title">Recent Activity</h2>
                  <div className="activity-list">
                    {transactions.slice(0, 3).map((tx) => (
                      <div key={tx.id} className="activity-item">
                        <div className={`activity-badge ${tx.transaction_type.toLowerCase()}`}>
                          {tx.transaction_type === "DEPOSIT" || tx.transaction_type === "ASSET_SALE"
                            ? "↑"
                            : "↓"}
                        </div>
                        <div className="activity-details">
                          <div className="activity-name">
                            {tx.description || tx.transaction_type.replace("_", " ")}
                          </div>
                          <div className="activity-date">{formatDate(tx.created_at)}</div>
                        </div>
                        <div className="activity-amount">
                          {tx.transaction_type === "DEPOSIT" || tx.transaction_type === "ASSET_SALE"
                            ? "+"
                            : "-"}
                          ${tx.amount}
                        </div>
                      </div>
                    ))}
                    {transactions.length === 0 && (
                      <div className="no-activity">No recent activity</div>
                    )}
                  </div>
                </div>

                {/* Top Performers */}
                <div className="content-card">
                  <h2 className="card-title">Top Performers</h2>
                  <div className="performer-list">
                    {portfolio.slice(0, 3).map((inv) => (
                      <div key={inv.id} className="performer-item">
                        <div className="performer-icon">🏠</div>
                        <div className="performer-details">
                          <div className="performer-name">{inv.asset_title}</div>
                          <div className="performer-category">Real Estate</div>
                        </div>
                        <div className="performer-return">
                          {inv.ownership_percentage.toFixed(1)}% owned
                        </div>
                      </div>
                    ))}
                    {portfolio.length === 0 && (
                      <div className="no-activity">No investments yet</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "groups" && (
            <div>
              <h1 className="page-title">My Groups</h1>
              {portfolio.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't joined any groups yet.</p>
                  <p>Start investing to build your portfolio!</p>
                </div>
              ) : (
                <div className="investments-list">
                  {portfolio.map((investment) => (
                    <div key={investment.id} className="investment-row">
                      <div className="investment-icon-box">🏠</div>
                      <div className="investment-info">
                        <h3 className="investment-name">{investment.asset_title}</h3>
                        <p className="investment-category">Real Estate</p>
                      </div>
                      <div className="investment-stat-item">
                        <div className="investment-stat-label">Shares</div>
                        <div className="investment-stat-value">{investment.shares_owned}</div>
                      </div>
                      <div className="investment-stat-item">
                        <div className="investment-stat-label">Investment</div>
                        <div className="investment-stat-value">${investment.total_investment}</div>
                      </div>
                      <div className="investment-stat-item">
                        <div className="investment-stat-label">Ownership</div>
                        <div className="investment-stat-value positive">
                          {investment.ownership_percentage.toFixed(2)}%
                        </div>
                      </div>
                      <div className="investment-stat-item">
                        <div className="investment-stat-label">Avg Price</div>
                        <div className="investment-stat-value">
                          ${investment.purchase_price_per_share}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "transactions" && (
            <div className="transactions-page">
              <h1 className="transactions-title">Transactions</h1>

              {/* Pending Payments Section */}
              <div className="pending-section">
                <h2 className="section-heading">
                  <span className="heading-icon">⏳</span>
                  Pending Payments
                </h2>
                
                {transactions.filter(tx => tx.transaction_type === "GROUP_INVESTMENT" && tx.status === "PENDING").length === 0 ? (
                  <div className="no-pending">
                    <p>✓ No pending payments</p>
                  </div>
                ) : (
                  <div className="pending-list">
                    {transactions
                      .filter(tx => tx.transaction_type === "GROUP_INVESTMENT" && tx.status === "PENDING")
                      .map((tx) => (
                        <div key={tx.id} className="pending-card">
                          <div className="pending-info">
                            <div className="pending-title">{tx.description}</div>
                            <div className="pending-details">
                              <span className="pending-amount">${tx.amount}</span>
                              <span className="pending-shares">{tx.shares_quantity} shares</span>
                              <span className="pending-date">{formatDate(tx.created_at)}</span>
                            </div>
                          </div>
                          <div className="pending-actions">
                            <button
                              className="btn-accept"
                              onClick={() => handleTransactionApproval(tx.id, "approve")}
                            >
                              ✓ Accept
                            </button>
                            <button
                              className="btn-decline"
                              onClick={() => handleTransactionApproval(tx.id, "decline")}
                            >
                              ✗ Decline
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Completed Section */}
              <div className="completed-section">
                <h2 className="section-heading">
                  <span className="heading-icon">✅</span>
                  History
                </h2>
                
                {transactions.filter(tx => tx.transaction_type === "GROUP_INVESTMENT" && tx.status !== "PENDING").length === 0 ? (
                  <div className="no-history">
                    <p>No transaction history yet</p>
                  </div>
                ) : (
                  <div className="history-list">
                    {transactions
                      .filter(tx => tx.transaction_type === "GROUP_INVESTMENT" && tx.status !== "PENDING")
                      .map((tx) => (
                        <div key={tx.id} className={`history-item ${tx.status.toLowerCase()}`}>
                          <div className="history-icon">
                            {tx.status === "COMPLETED" ? "✓" : "✗"}
                          </div>
                          <div className="history-info">
                            <div className="history-title">{tx.description}</div>
                            <div className="history-meta">
                              ${tx.amount} • {tx.shares_quantity} shares • {formatDate(tx.created_at)}
                            </div>
                          </div>
                          <div className={`history-status ${tx.status.toLowerCase()}`}>
                            {tx.status}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="onboarding-page">
              <div className="onboarding-header">
                <h1 className="page-title">My Profile</h1>
                <p className="onboarding-subtitle">Tell us about yourself to personalize your experience</p>
              </div>

              {profileSaved && (
                <div className="save-success">
                  ✓ Profile saved successfully!
                </div>
              )}

              <div className="onboarding-sections">
                {/* Personal Information */}
                <div className="onboarding-card">
                  <div className="card-header-icon">👤</div>
                  <h2 className="onboarding-card-title">Personal Information</h2>
                  
                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">Full Name</label>
                      <input
                        type="text"
                        value={profileForm.fullName}
                        onChange={(e) => handleProfileChange('fullName', e.target.value)}
                        placeholder="John Doe"
                        className="field-input"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Phone Number</label>
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) => handleProfileChange('phone', e.target.value)}
                        placeholder="+1 (555) 123-4567"
                        className="field-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">Date of Birth</label>
                      <input
                        type="date"
                        value={profileForm.dateOfBirth}
                        onChange={(e) => handleProfileChange('dateOfBirth', e.target.value)}
                        className="field-input"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Occupation</label>
                      <input
                        type="text"
                        value={profileForm.occupation}
                        onChange={(e) => handleProfileChange('occupation', e.target.value)}
                        placeholder="Software Engineer"
                        className="field-input"
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="field-label">Bio</label>
                    <textarea
                      value={profileForm.bio}
                      onChange={(e) => handleProfileChange('bio', e.target.value)}
                      placeholder="Tell us a bit about yourself..."
                      className="field-textarea"
                      rows="3"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="onboarding-card">
                  <div className="card-header-icon">🏠</div>
                  <h2 className="onboarding-card-title">Address</h2>
                  
                  <div className="form-field">
                    <label className="field-label">Street Address</label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) => handleProfileChange('address', e.target.value)}
                      placeholder="123 Main Street"
                      className="field-input"
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">City</label>
                      <input
                        type="text"
                        value={profileForm.city}
                        onChange={(e) => handleProfileChange('city', e.target.value)}
                        placeholder="New York"
                        className="field-input"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">State</label>
                      <input
                        type="text"
                        value={profileForm.state}
                        onChange={(e) => handleProfileChange('state', e.target.value)}
                        placeholder="NY"
                        className="field-input"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">ZIP Code</label>
                      <input
                        type="text"
                        value={profileForm.zipCode}
                        onChange={(e) => handleProfileChange('zipCode', e.target.value)}
                        placeholder="10001"
                        className="field-input"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Country</label>
                      <select
                        value={profileForm.country}
                        onChange={(e) => handleProfileChange('country', e.target.value)}
                        className="field-input"
                      >
                        <option value="">Select Country</option>
                        <option value="US">United States</option>
                        <option value="CA">Canada</option>
                        <option value="UK">United Kingdom</option>
                        <option value="AU">Australia</option>
                        <option value="IN">India</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Financial Information */}
                <div className="onboarding-card">
                  <div className="card-header-icon">💰</div>
                  <h2 className="onboarding-card-title">Financial Profile</h2>
                  
                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">Annual Income</label>
                      <select
                        value={profileForm.annualIncome}
                        onChange={(e) => handleProfileChange('annualIncome', e.target.value)}
                        className="field-input"
                      >
                        <option value="">Select Range</option>
                        <option value="0-50k">Under $50,000</option>
                        <option value="50k-100k">$50,000 - $100,000</option>
                        <option value="100k-250k">$100,000 - $250,000</option>
                        <option value="250k-500k">$250,000 - $500,000</option>
                        <option value="500k+">$500,000+</option>
                      </select>
                    </div>
                    <div className="form-field">
                      <label className="field-label">Investment Experience</label>
                      <select
                        value={profileForm.investmentExperience}
                        onChange={(e) => handleProfileChange('investmentExperience', e.target.value)}
                        className="field-input"
                      >
                        <option value="">Select Experience</option>
                        <option value="beginner">Beginner (0-2 years)</option>
                        <option value="intermediate">Intermediate (2-5 years)</option>
                        <option value="experienced">Experienced (5-10 years)</option>
                        <option value="expert">Expert (10+ years)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="field-label">Risk Tolerance</label>
                    <div className="risk-options">
                      {['Conservative', 'Moderate', 'Aggressive'].map((risk) => (
                        <label key={risk} className={`risk-option ${profileForm.riskTolerance === risk.toLowerCase() ? 'selected' : ''}`}>
                          <input
                            type="radio"
                            name="riskTolerance"
                            value={risk.toLowerCase()}
                            checked={profileForm.riskTolerance === risk.toLowerCase()}
                            onChange={(e) => handleProfileChange('riskTolerance', e.target.value)}
                          />
                          <span className="risk-label">{risk}</span>
                          <span className="risk-desc">
                            {risk === 'Conservative' && 'Low risk, steady returns'}
                            {risk === 'Moderate' && 'Balanced risk and returns'}
                            {risk === 'Aggressive' && 'High risk, high potential'}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Investment Preferences */}
                <div className="onboarding-card">
                  <div className="card-header-icon">🎯</div>
                  <h2 className="onboarding-card-title">Investment Preferences</h2>
                  
                  <div className="form-field">
                    <label className="field-label">Investment Goals (Select all that apply)</label>
                    <div className="checkbox-grid">
                      {['Passive Income', 'Capital Appreciation', 'Portfolio Diversification', 'Retirement Planning', 'Wealth Building', 'Tax Benefits'].map((goal) => (
                        <label key={goal} className={`checkbox-option ${profileForm.investmentGoals?.includes(goal) ? 'selected' : ''}`}>
                          <input
                            type="checkbox"
                            checked={profileForm.investmentGoals?.includes(goal)}
                            onChange={() => handleCheckboxChange('investmentGoals', goal)}
                          />
                          <span>{goal}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="field-label">Preferred Property Types</label>
                    <div className="checkbox-grid">
                      {['Residential', 'Commercial', 'Industrial', 'Retail', 'Mixed-Use', 'Vacation/Resort'].map((type) => (
                        <label key={type} className={`checkbox-option ${profileForm.preferredPropertyTypes?.includes(type) ? 'selected' : ''}`}>
                          <input
                            type="checkbox"
                            checked={profileForm.preferredPropertyTypes?.includes(type)}
                            onChange={() => handleCheckboxChange('preferredPropertyTypes', type)}
                          />
                          <span>{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Account Settings */}
                <div className="onboarding-card">
                  <div className="card-header-icon">⚙️</div>
                  <h2 className="onboarding-card-title">Account Settings</h2>
                  
                  <div className="form-row">
                    <div className="form-field">
                      <label className="field-label">Username</label>
                      <input
                        type="text"
                        value={userData.username}
                        readOnly
                        className="field-input readonly"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Email</label>
                      <input
                        type="email"
                        value={userData.email}
                        readOnly
                        className="field-input readonly"
                      />
                    </div>
                  </div>

                  <div className="security-section">
                    <div className="security-item">
                      <div className="security-info">
                        <span className="security-icon">🔒</span>
                        <div>
                          <h4>Password</h4>
                          <p>Last changed: Never</p>
                        </div>
                      </div>
                      <button className="security-btn">Change Password</button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="save-section">
                <button 
                  className={`save-profile-btn ${profileSaving ? 'saving' : ''}`}
                  onClick={handleSaveProfile}
                  disabled={profileSaving}
                >
                  {profileSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>
          )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="profile-loading">
          <div className="loading-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
