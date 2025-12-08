import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import './TransactionHistory.css';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL, DEPOSIT, WITHDRAWAL, ASSET_PURCHASE, ASSET_SALE

  const API_BASE_URL = 'http://127.0.0.1:8000';
  const token = Cookies.get('jwt_token');

  const axiosConfig = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  useEffect(() => {
    if (token) {
      fetchTransactions();
    } else {
      setError('Please log in to view transaction history');
      setLoading(false);
    }
  }, [token]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/marketplace/transactions/get`, axiosConfig);
      setTransactions(response.data);
    } catch (err) {
      setError('Failed to load transaction history');
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTransactions = () => {
    if (filter === 'ALL') return transactions;
    return transactions.filter(transaction => transaction.transaction_type === filter);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTransactionTypeDisplay = (type) => {
    const types = {
      'DEPOSIT': 'Deposit',
      'WITHDRAWAL': 'Withdrawal',
      'ASSET_PURCHASE': 'Asset Purchase',
      'ASSET_SALE': 'Asset Sale',
      'TRANSFER': 'Transfer'
    };
    return types[type] || type;
  };

  const getTransactionIcon = (type) => {
    const icons = {
      'DEPOSIT': '💰',
      'WITHDRAWAL': '💸',
      'ASSET_PURCHASE': '🏠',
      'ASSET_SALE': '💵',
      'TRANSFER': '🔄'
    };
    return icons[type] || '📄';
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'COMPLETED':
        return 'status-completed';
      case 'PENDING':
        return 'status-pending';
      case 'FAILED':
        return 'status-failed';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  };

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading transaction history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error-state">
          <h2>Error</h2>
          <p>{error}</p>
          {token && (
            <button onClick={fetchTransactions} className="btn btn-primary">
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  const filteredTransactions = getFilteredTransactions();

  return (
    <div className="transaction-history-container">
      <div className="transaction-history-wrapper">
        <div className="transaction-header">
          <h1 className="transaction-title">Transaction History</h1>
          <p className="transaction-subtitle">View all your financial activities</p>
        </div>

        {/* Filter Bar */}
        <div className="transaction-filter-bar">
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilter('ALL')}
            >
              All ({transactions.length})
            </button>
            <button
              className={`filter-btn ${filter === 'DEPOSIT' ? 'active' : ''}`}
              onClick={() => setFilter('DEPOSIT')}
            >
              Deposits ({transactions.filter(t => t.transaction_type === 'DEPOSIT').length})
            </button>
            <button
              className={`filter-btn ${filter === 'WITHDRAWAL' ? 'active' : ''}`}
              onClick={() => setFilter('WITHDRAWAL')}
            >
              Withdrawals ({transactions.filter(t => t.transaction_type === 'WITHDRAWAL').length})
            </button>
            <button
              className={`filter-btn ${filter === 'ASSET_PURCHASE' ? 'active' : ''}`}
              onClick={() => setFilter('ASSET_PURCHASE')}
            >
              Purchases ({transactions.filter(t => t.transaction_type === 'ASSET_PURCHASE').length})
            </button>
            <button
              className={`filter-btn ${filter === 'ASSET_SALE' ? 'active' : ''}`}
              onClick={() => setFilter('ASSET_SALE')}
            >
              Sales ({transactions.filter(t => t.transaction_type === 'ASSET_SALE').length})
            </button>
          </div>
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No transactions found</h3>
            <p>
              {filter === 'ALL'
                ? "You haven't made any transactions yet."
                : `No ${getTransactionTypeDisplay(filter).toLowerCase()} transactions found.`}
            </p>
          </div>
        ) : (
          <div className="transactions-list">
            {filteredTransactions.map((transaction) => (
              <div key={transaction.id} className="transaction-item">
                <div className="transaction-icon">
                  {getTransactionIcon(transaction.transaction_type)}
                </div>
                
                <div className="transaction-details">
                  <div className="transaction-main">
                    <h3 className="transaction-type">
                      {getTransactionTypeDisplay(transaction.transaction_type)}
                    </h3>
                    <div className="transaction-amount">
                      <span className={`amount ${transaction.transaction_type === 'WITHDRAWAL' || transaction.transaction_type === 'ASSET_PURCHASE' ? 'negative' : 'positive'}`}>
                        {(transaction.transaction_type === 'WITHDRAWAL' || transaction.transaction_type === 'ASSET_PURCHASE') ? '-' : '+'}
                        {formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="transaction-meta">
                    <div className="transaction-info">
                      {transaction.asset_title && (
                        <span className="asset-info">
                          Asset: {transaction.asset_title}
                        </span>
                      )}
                      {transaction.shares_quantity && (
                        <span className="shares-info">
                          Shares: {transaction.shares_quantity}
                        </span>
                      )}
                      {transaction.description && (
                        <span className="description">
                          {transaction.description}
                        </span>
                      )}
                    </div>
                    
                    <div className="transaction-timestamp">
                      {formatDate(transaction.created_at)}
                    </div>
                  </div>
                </div>
                
                <div className="transaction-status">
                  <span className={`status-badge ${getStatusBadgeClass(transaction.status)}`}>
                    {transaction.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
