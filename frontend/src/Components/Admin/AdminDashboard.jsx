import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("pending");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [pendingAssets, setPendingAssets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE_URL = "http://3.146.69.136:8000";
  const token = Cookies.get("jwt_token");

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchStats(),
        fetchUsers(),
        fetchAssets(),
        fetchPendingAssets(),
        fetchTransactions(),
      ]);
    } catch (err) {
      setError("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/marketplace/admin/dashboard`, axiosConfig);
      setStats(response.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/marketplace/admin/users`, axiosConfig);
      setUsers(response.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchAssets = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/marketplace/admin/assets`, axiosConfig);
      setAssets(response.data);
    } catch (err) {
      console.error("Error fetching assets:", err);
    }
  };

  const fetchPendingAssets = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/marketplace/admin/assets/pending`,
        axiosConfig
      );
      setPendingAssets(response.data);
    } catch (err) {
      console.error("Error fetching pending assets:", err);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/marketplace/admin/transactions`,
        axiosConfig
      );
      setTransactions(response.data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
    }
  };

  const approveAsset = async (assetId) => {
    try {
      await axios.put(
        `${API_BASE_URL}/marketplace/admin/assets/${assetId}/approve`,
        {},
        axiosConfig
      );
      alert("Asset approved successfully!");
      await fetchPendingAssets();
      await fetchAssets();
      await fetchStats();
    } catch (err) {
      alert("Error approving asset");
    }
  };

  const rejectAsset = async (assetId) => {
    try {
      await axios.put(
        `${API_BASE_URL}/marketplace/admin/assets/${assetId}/reject`,
        {},
        axiosConfig
      );
      alert("Asset rejected");
      await fetchPendingAssets();
      await fetchAssets();
      await fetchStats();
    } catch (err) {
      alert("Error rejecting asset");
    }
  };

  const updateUserRole = async (userId, newRole) => {
    try {
      await axios.put(
        `${API_BASE_URL}/marketplace/admin/users/${userId}/role`,
        { role: newRole },
        axiosConfig
      );
      alert("User role updated successfully!");
      await fetchUsers();
    } catch (err) {
      alert("Error updating user role");
    }
  };

  const addFundsToUser = async (userId, amount) => {
    try {
      await axios.post(
        `${API_BASE_URL}/marketplace/admin/users/${userId}/add-funds`,
        { amount },
        axiosConfig
      );
      alert(`Added $${amount} successfully!`);
      await fetchUsers();
    } catch (err) {
      alert("Error adding funds");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="admin-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-container">
        <div className="error-state">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1 className="admin-title">Admin Dashboard</h1>
        <p className="admin-subtitle">Manage users, assets, and platform operations</p>
      </div>

      {/* Statistics Cards - Always visible */}
      <div className="stats-grid">
        <div className="stat-card users">
          <div className="stat-value">{stats.total_users || 0}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card assets">
          <div className="stat-value">{stats.total_assets || 0}</div>
          <div className="stat-label">Total Assets</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-value">{stats.pending_assets || 0}</div>
          <div className="stat-label">Pending Approvals</div>
        </div>
        <div className="stat-card transactions">
          <div className="stat-value">{stats.total_transactions || 0}</div>
          <div className="stat-label">Total Transactions</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="admin-nav">
        <button
          className={`admin-nav-btn ${activeTab === "pending" ? "active" : ""}`}
          onClick={() => setActiveTab("pending")}
        >
          Pending Assets ({pendingAssets.length})
        </button>
        <button
          className={`admin-nav-btn ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
        <button
          className={`admin-nav-btn ${activeTab === "assets" ? "active" : ""}`}
          onClick={() => setActiveTab("assets")}
        >
          All Assets
        </button>
        <button
          className={`admin-nav-btn ${activeTab === "transactions" ? "active" : ""}`}
          onClick={() => setActiveTab("transactions")}
        >
          Transactions
        </button>
      </div>

      {/* Pending Assets Tab */}
      {activeTab === "pending" && (
        <div className="admin-section">
          <div className="section-header">
            <h2 className="section-title">Pending Asset Approvals</h2>
          </div>
          <div className="section-content">
            {pendingAssets.length === 0 ? (
              <p>No pending assets for approval</p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Asset</th>
                    <th>Creator</th>
                    <th>Price</th>
                    <th>Shares</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingAssets.map((asset) => (
                    <tr key={asset.id}>
                      <td>
                        <strong>{asset.title}</strong>
                        <br />
                        <small>{asset.asset_type}</small>
                      </td>
                      <td>{asset.created_by_username}</td>
                      <td>{formatCurrency(asset.total_price)}</td>
                      <td>{asset.total_shares}</td>
                      <td>{formatDate(asset.created_at)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-approve"
                            onClick={() => approveAsset(asset.id)}
                          >
                            Approve
                          </button>
                          <button className="btn btn-reject" onClick={() => rejectAsset(asset.id)}>
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="admin-section">
          <div className="section-header">
            <h2 className="section-title">User Management</h2>
          </div>
          <div className="section-content">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Wallet Balance</th>
                  <th>Assets Created</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong>{user.username}</strong>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.is_admin ? "role-admin" : "role-user"}`}>
                        {user.is_admin ? "Admin" : "User"}
                      </span>
                    </td>
                    <td>{formatCurrency(user.wallet_balance || 0)}</td>
                    <td>{user.assets_created || 0}</td>
                    <td>{formatDate(user.created_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="btn btn-edit"
                          onClick={() => updateUserRole(user.id, user.role === 1 ? 0 : 1)}
                        >
                          {user.is_admin ? "Make User" : "Make Admin"}
                        </button>
                        <button
                          className="btn btn-approve"
                          onClick={() => {
                            const amount = prompt("Enter amount to add:");
                            if (amount && !isNaN(amount)) {
                              addFundsToUser(user.id, parseFloat(amount));
                            }
                          }}
                        >
                          Add Funds
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Assets Tab */}
      {activeTab === "assets" && (
        <div className="admin-section">
          <div className="section-header">
            <h2 className="section-title">All Assets</h2>
          </div>
          <div className="section-content">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Asset</th>
                  <th>Creator</th>
                  <th>Status</th>
                  <th>Price</th>
                  <th>Progress</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>
                      <strong>{asset.title}</strong>
                      <br />
                      <small>{asset.asset_type}</small>
                    </td>
                    <td>{asset.created_by_username}</td>
                    <td>
                      <span
                        className={`status-badge status-${asset.status.toLowerCase().replace("_", "-")}`}
                      >
                        {asset.status}
                      </span>
                    </td>
                    <td>{formatCurrency(asset.total_price)}</td>
                    <td>
                      {asset.shares_sold}/{asset.total_shares} shares
                      <br />
                      <small>({asset.completion_percentage.toFixed(1)}%)</small>
                    </td>
                    <td>{formatDate(asset.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === "transactions" && (
        <div className="admin-section">
          <div className="section-header">
            <h2 className="section-title">Recent Transactions</h2>
          </div>
          <div className="section-content">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Asset</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 20).map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.username}</td>
                    <td>{transaction.transaction_type}</td>
                    <td>{formatCurrency(transaction.amount)}</td>
                    <td>{transaction.asset_title || "-"}</td>
                    <td>
                      <span className={`status-badge status-${transaction.status.toLowerCase()}`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td>{formatDate(transaction.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
