import React, { useState, useEffect } from "react";
import "./Profile.css";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";

// API Configuration
const API_BASE_URL = "http://localhost:8001/api";

// Connected to real backend API
export const Profile = () => {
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

  const [wallet, setWallet] = useState(null);
  const [portfolio, setPortfolio] = useState([]);
  const [transactions, setTransactions] = useState([]);

  // Modal states for wallet operations
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [amount, setAmount] = useState("");

  // Helper functions
  const getAuthHeaders = () => {
    const token = Cookies.get("jwt_token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchWalletData = async () => {
    try {
      const headers = getAuthHeaders();

      const [walletRes, portfolioRes, transactionsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/marketplace/wallet/get`, { headers }),
        axios.get(`${API_BASE_URL}/marketplace/portfolio/get`, { headers }),
        axios.get(`${API_BASE_URL}/marketplace/transactions/get`, { headers }),
      ]);

      setWallet(walletRes.data);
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
        portfolioValue: `$${totalInvested.toFixed(2)}`, // In real app, this would be current market value
        activeInvestments: portfolioRes.data.length,
      }));
    } catch (error) {
      console.error("Error fetching wallet data:", error);
    }
  };

  const handleDeposit = async () => {
    try {
      const headers = getAuthHeaders();
      await axios.post(
        `${API_BASE_URL}/marketplace/wallet/deposit`,
        { amount: parseFloat(amount) },
        { headers }
      );

      setShowDepositModal(false);
      setAmount("");
      fetchWalletData();
      alert("Deposit successful!");
    } catch (error) {
      console.error("Error depositing funds:", error);
      alert(error.response?.data?.error || "Failed to deposit funds");
    }
  };

  const handleWithdraw = async () => {
    try {
      const headers = getAuthHeaders();
      await axios.post(
        `${API_BASE_URL}/marketplace/wallet/withdraw`,
        { amount: parseFloat(amount) },
        { headers }
      );

      setShowWithdrawModal(false);
      setAmount("");
      fetchWalletData();
      alert("Withdrawal successful!");
    } catch (error) {
      console.error("Error withdrawing funds:", error);
      alert(error.response?.data?.error || "Failed to withdraw funds");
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

      let jwt_token = Cookies.get("jwt_token");
      let authToken = Cookies.get("authToken");

      if (jwt_token || authToken) {
        try {
          setIsLoggedIn(true);

          // Fetch user info
          if (jwt_token) {
            console.log("Token exists");
            const response = await axios.post(`${API_BASE_URL}/auth/user_info`, {
              jwt_token: jwt_token,
            });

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
            }
          }

          // Fetch wallet data if jwt_token exists
          if (jwt_token) {
            await fetchWalletData();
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

  return (
    <div className="profile-layout">
      <div className="profile-container">
        {/* Sidebar */}
        <div className="profile-sidebar">
          {/* User Profile Section */}
          <div className="sidebar-header">
            <div className="user-profile">
              <div className="user-avatar">
                {userData.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="user-info">
                <div className="user-name-row">
                  <h2 className="user-name">{userData.name}</h2>
                  {userData.verified && (
                    <svg className="verified-icon" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 0L12.5 7.5L20 10L12.5 12.5L10 20L7.5 12.5L0 10L7.5 7.5L10 0Z" />
                    </svg>
                  )}
                </div>
                <p className="user-email">{userData.email}</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="quick-stats">
              <div className="quick-stat-card">
                <div className="quick-stat-label">Wallet Balance</div>
                <div className="quick-stat-value">${wallet?.balance || "0.00"}</div>
                <div className="wallet-actions">
                  <button className="btn-deposit-small" onClick={() => setShowDepositModal(true)}>
                    Deposit
                  </button>
                  <button className="btn-withdraw-small" onClick={() => setShowWithdrawModal(true)}>
                    Withdraw
                  </button>
                </div>
              </div>
              <div className="quick-stat-card">
                <div className="quick-stat-label">Portfolio</div>
                <div className="quick-stat-value">{userData.portfolioValue}</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="sidebar-nav">
            <button
              onClick={() => setActiveTab("overview")}
              className={`nav-button ${activeTab === "overview" ? "active" : ""}`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => setActiveTab("investments")}
              className={`nav-button ${activeTab === "investments" ? "active" : ""}`}
            >
              💼 My Investments
            </button>
            <button
              onClick={() => setActiveTab("transactions")}
              className={`nav-button ${activeTab === "transactions" ? "active" : ""}`}
            >
              📜 Transactions
            </button>
            <button
              onClick={() => setActiveTab("wallet")}
              className={`nav-button ${activeTab === "wallet" ? "active" : ""}`}
            >
              💰 Wallet
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`nav-button ${activeTab === "settings" ? "active" : ""}`}
            >
              ⚙️ Settings
            </button>
          </nav>

          {/* Footer */}
          <div className="sidebar-footer">
            <p>Member since {userData.joinDate}</p>
          </div>
        </div>
      </div>
      {/* Main Content Area */}
      <div className="profile-content">
        <div className="content-wrapper">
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

          {activeTab === "investments" && (
            <div>
              <h1 className="page-title">My Investments</h1>
              {portfolio.length === 0 ? (
                <div className="empty-state">
                  <p>You haven't invested in any assets yet.</p>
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

          {activeTab === "wallet" && (
            <div>
              <h1 className="page-title">Wallet Management</h1>

              <div className="wallet-section">
                {/* Wallet Balance Card */}
                <div className="wallet-balance-card">
                  <div className="wallet-balance">${wallet?.balance || "0.00"}</div>
                  <div className="wallet-balance-label">Available Balance</div>

                  <div className="wallet-actions">
                    <button className="wallet-btn" onClick={() => setShowDepositModal(true)}>
                      💰 Deposit Funds
                    </button>
                    <button className="wallet-btn" onClick={() => setShowWithdrawModal(true)}>
                      💸 Withdraw Funds
                    </button>
                  </div>
                </div>

                {/* Wallet Info Cards */}
                <div className="wallet-info-grid">
                  <div className="wallet-info-card">
                    <div className="wallet-info-value">${userData.totalInvested}</div>
                    <div className="wallet-info-label">Total Invested</div>
                  </div>
                  <div className="wallet-info-card">
                    <div className="wallet-info-value">{userData.activeInvestments}</div>
                    <div className="wallet-info-label">Active Investments</div>
                  </div>
                </div>

                {/* Recent Wallet Transactions */}
                <div className="content-card">
                  <h2 className="card-title">Recent Wallet Activity</h2>
                  <div className="activity-list">
                    {transactions
                      .filter(
                        (tx) =>
                          tx.transaction_type === "DEPOSIT" || tx.transaction_type === "WITHDRAWAL"
                      )
                      .slice(0, 5)
                      .map((tx) => (
                        <div key={tx.id} className="activity-item">
                          <div className={`activity-badge ${tx.transaction_type.toLowerCase()}`}>
                            {tx.transaction_type === "DEPOSIT" ? "↑" : "↓"}
                          </div>
                          <div className="activity-details">
                            <div className="activity-name">
                              {tx.transaction_type === "DEPOSIT" ? "Deposit" : "Withdrawal"}
                            </div>
                            <div className="activity-date">{formatDate(tx.created_at)}</div>
                          </div>
                          <div className="activity-amount">
                            {tx.transaction_type === "DEPOSIT" ? "+" : "-"}${tx.amount}
                          </div>
                        </div>
                      ))}
                    {transactions.filter(
                      (tx) =>
                        tx.transaction_type === "DEPOSIT" || tx.transaction_type === "WITHDRAWAL"
                    ).length === 0 && <div className="no-activity">No wallet transactions yet</div>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "transactions" && (
            <div>
              <h1 className="page-title">Transaction History</h1>
              {transactions.length === 0 ? (
                <div className="empty-state">
                  <p>No transactions yet.</p>
                </div>
              ) : (
                <div className="transactions-table">
                  <div className="table-header-row">
                    <div>Type</div>
                    <div className="col-span-2">Description</div>
                    <div>Amount</div>
                    <div>Date</div>
                    <div>Status</div>
                  </div>
                  {transactions.map((tx) => (
                    <div key={tx.id} className="table-data-row">
                      <div>
                        <span
                          className={`transaction-type-badge ${tx.transaction_type.toLowerCase()}`}
                        >
                          {tx.transaction_type.replace("_", " ")}
                        </span>
                      </div>
                      <div className="col-span-2 transaction-asset">
                        {tx.description || tx.transaction_type.replace("_", " ")}
                        {tx.asset_title && <div className="asset-subtitle">{tx.asset_title}</div>}
                      </div>
                      <div className="transaction-amount">
                        ${tx.amount}
                        {tx.shares_quantity && (
                          <div className="shares-info">{tx.shares_quantity} shares</div>
                        )}
                      </div>
                      <div className="transaction-date">{formatDate(tx.created_at)}</div>
                      <div className="transaction-status">
                        <span className={`status-badge ${tx.status.toLowerCase()}`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Adjust this function */}
          {activeTab === "settings" && (
            <div>
              <h1 className="page-title">Account Settings</h1>
              <div className="settings-sections">
                {/* Personal Information */}
                <div className="settings-card">
                  <h2 className="settings-card-title">Personal Information</h2>
                  <div className="form-fields">
                    <div className="form-field">
                      <label className="field-label">Username</label>
                      <input
                        type="text"
                        value={userData.username}
                        readOnly
                        className="field-input"
                      />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Full Name</label>
                      <input type="text" value={userData.name} readOnly className="field-input" />
                    </div>
                    <div className="form-field">
                      <label className="field-label">Email Address</label>
                      <input type="email" value={userData.email} readOnly className="field-input" />
                    </div>
                    <button className="update-button">Update Information</button>
                  </div>
                </div>

                {/* Security */}
                <div className="settings-card">
                  <h2 className="settings-card-title">Security</h2>
                  <div className="security-options">
                    <div className="security-option">
                      <div className="security-option-info">
                        <h3 className="security-option-title">Change Password</h3>
                        <p className="security-option-desc">Update your password regularly</p>
                      </div>
                      <button className="security-button">Change</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">Loading...</div>
        </div>
      )}

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Deposit Funds</h3>
            <div className="modal-form">
              <label>
                Amount ($)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </label>
            </div>
            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={handleDeposit}
                disabled={!amount || parseFloat(amount) <= 0}
              >
                Deposit
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowDepositModal(false);
                  setAmount("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Withdraw Funds</h3>
            <div className="modal-info">
              <p>Available balance: ${wallet?.balance || "0.00"}</p>
            </div>
            <div className="modal-form">
              <label>
                Amount ($)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={wallet?.balance || 0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                />
              </label>
            </div>
            <div className="modal-actions">
              <button
                className="btn-primary"
                onClick={handleWithdraw}
                disabled={
                  !amount ||
                  parseFloat(amount) <= 0 ||
                  parseFloat(amount) > parseFloat(wallet?.balance || 0)
                }
              >
                Withdraw
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowWithdrawModal(false);
                  setAmount("");
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
