import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import "./MyGroupsPage.css";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000";

// Helper function to get user_id from JWT token or cookie
const getUserId = () => {
  // First try to get from cookie
  const cookieUserId = Cookies.get('user_id');
  if (cookieUserId) {
    return parseInt(cookieUserId);
  }

  // Fallback: extract from JWT token
  const token = Cookies.get('jwt_token');
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      console.log("Extracted user_id from JWT:", payload.user_id);
      // Also set it in cookie for future use
      if (payload.user_id) {
        Cookies.set("user_id", payload.user_id.toString(), {
          expires: 1,
          secure: true,
          sameSite: "strict",
        });
      }
      return payload.user_id;
    } catch (e) {
      console.error("Failed to extract user_id from JWT:", e);
    }
  }

  return null;
};

const SESSION_TIMEOUT = 15 * 60 * 1000; // 15 minutes in milliseconds

const MyGroupsPage = () => {
  const [myGroups, setMyGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearChatModal, setShowClearChatModal] = useState(false);

  // Session timeout with activity detection
  useEffect(() => {
    let sessionTimer;

    const resetSessionTimer = () => {
      if (sessionTimer) clearTimeout(sessionTimer);
      sessionTimer = setTimeout(() => {
        // Session expired - log out user and redirect to landing page
        Cookies.remove('jwt_token');
        Cookies.remove('user_id');
        Cookies.remove('username');
        window.location.href = '/landingpage';
      }, SESSION_TIMEOUT);
    };

    // Activity events that reset the timer
    const activityEvents = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];

    activityEvents.forEach(event => {
      document.addEventListener(event, resetSessionTimer);
    });

    // Start the timer
    resetSessionTimer();

    return () => {
      if (sessionTimer) clearTimeout(sessionTimer);
      activityEvents.forEach(event => {
        document.removeEventListener(event, resetSessionTimer);
      });
    };
  }, []);

  useEffect(() => {
    const userId = getUserId();
    setCurrentUserId(userId);
  }, []);

  useEffect(() => {
    fetchMyGroups();

    // Refresh data when page becomes visible (user returns from payment approval)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchMyGroups();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchMyGroups = async () => {
    try {
      setLoading(true);
      const token = Cookies.get('jwt_token');

      if (!token) {
        alert("You must be logged in to view your groups");
        return;
      }

      console.log("Fetching my groups...");
      const response = await axios.get(`${API_BASE_URL}/marketplace/groups/my-groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("My groups response:", response.data);
      setMyGroups(response.data);

      // Auto-select first group if available, or update selected group if it still exists
      if (response.data.length > 0) {
        let groupToSelect = response.data[0];

        // If we already have a selected group, try to find it in the updated data
        if (selectedGroup) {
          const updatedSelectedGroup = response.data.find(g => g.id === selectedGroup.id);
          if (updatedSelectedGroup) {
            groupToSelect = updatedSelectedGroup;
            console.log("Updated selected group with fresh data:", updatedSelectedGroup);
          }
        }

        setSelectedGroup(groupToSelect);
        fetchMessages(groupToSelect.id);
      } else {
        setSelectedGroup(null);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
      if (error.response?.status === 401) {
        // Session expired - redirect to landing page
        Cookies.remove('jwt_token');
        Cookies.remove('user_id');
        Cookies.remove('username');
        window.location.href = '/landingpage';
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (groupId) => {
    try {
      const token = Cookies.get('jwt_token');
      const response = await axios.get(`${API_BASE_URL}/marketplace/groups/${groupId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedGroup) return;

    try {
      const token = Cookies.get('jwt_token');
      await axios.post(`${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages/send`, {
        message: newMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setNewMessage("");
      fetchMessages(selectedGroup.id); // Refresh messages
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const selectGroup = (group) => {
    setSelectedGroup(group);
    fetchMessages(group.id);
  };

  // Delete message function
  const handleDeleteMessage = async (messageId, deleteType) => {
    try {
      const token = Cookies.get('jwt_token');
      await axios.delete(
        `${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages/${messageId}/delete?type=${deleteType}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowDeleteModal(false);
      setSelectedMessageId(null);
      fetchMessages(selectedGroup.id); // Refresh messages
    } catch (error) {
      console.error("Error deleting message:", error);
      alert(error.response?.data?.error || "Failed to delete message");
    }
  };

  // Clear chat function
  const handleClearChat = async () => {
    try {
      const token = Cookies.get('jwt_token');
      await axios.post(
        `${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/clear-chat`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowClearChatModal(false);
      fetchMessages(selectedGroup.id); // Refresh messages
    } catch (error) {
      console.error("Error clearing chat:", error);
      alert(error.response?.data?.error || "Failed to clear chat");
    }
  };

  // Open delete modal on long press / right click
  const handleMessageContextMenu = (e, messageId) => {
    e.preventDefault();
    setSelectedMessageId(messageId);
    setShowDeleteModal(true);
  };

  const canAccessChat = (group) => {
    // Check if user has ACTIVE status in this group (payment approved)
    const userId = currentUserId || getUserId();
    const hasAccess = group.members?.some(member =>
      member.user_id === userId && member.status === 'ACTIVE'
    );

    console.log(`Checking chat access for group ${group.title}:`, {
      userId,
      members: group.members,
      hasAccess
    });

    return hasAccess;
  };

  if (loading) {
    return (
      <div className="my-groups-page">
        <div className="loading-screen">
          <div className="loading-animation">
            <div className="loading-circle"></div>
            <div className="loading-circle"></div>
            <div className="loading-circle"></div>
          </div>
          <p className="loading-text">Loading your groups</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-groups-page">
      <div className="my-groups-header">
        <h1>My Investment Groups</h1>
        <p>Manage your investment groups and communicate with fellow investors</p>
      </div>

      <div className="my-groups-content">
        {/* Left Side: Groups List */}
        <div className="groups-sidebar">
          <div className="groups-header">
            <h2>Your Groups ({myGroups.length})</h2>
            <button
              className="refresh-btn"
              onClick={() => fetchMyGroups()}
              title="Refresh groups"
            >
              🔄
            </button>
          </div>

          {myGroups.length === 0 ? (
            <div className="no-groups">
              <p>You haven't joined any investment groups yet.</p>
              <p>Browse properties and click "Invest Now" to join groups!</p>
            </div>
          ) : (
            <div className="groups-list">
              {myGroups.map((group) => (
                <div
                  key={group.id}
                  className={`group-item ${selectedGroup?.id === group.id ? 'active' : ''}`}
                  onClick={() => selectGroup(group)}
                >
                  <div className="group-header">
                    <h3>{group.title}</h3>
                    <span className={`group-status ${group.status.toLowerCase()}`}>
                      {group.status}
                    </span>
                  </div>

                  <div className="group-details">
                    <p className="group-description">{group.description}</p>
                    <div className="group-stats">
                      <span>Property: {group.property_title}</span>
                      <span>Shares: {group.members?.find(m => m.status === 'ACTIVE')?.shares_committed || 0}</span>
                    </div>
                    <div className="group-progress">
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${group.funding_percentage}%` }}
                        ></div>
                      </div>
                      <span className="progress-text">
                        {group.funding_percentage?.toFixed(1)}% funded
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Chat */}
        <div className="chat-section">
          {selectedGroup ? (
            <>
              <div className="chat-header">
                <h2>Group Chat: {selectedGroup.title}</h2>
                <div className="chat-info">
                  <span>Members: {selectedGroup.members?.length || 0}</span>
                  <span>•</span>
                  <span>Status: {selectedGroup.status}</span>
                </div>
              </div>

              {canAccessChat(selectedGroup) ? (
                <>
                  {/* Chat Header with Clear Chat option */}
                  <div className="chat-actions">
                    <button
                      className="clear-chat-btn"
                      onClick={() => setShowClearChatModal(true)}
                      title="Clear chat"
                    >
                      🗑️ Clear
                    </button>
                  </div>

                  <div className="messages-container">
                    {messages.length === 0 ? (
                      <div className="no-messages">
                        <div className="no-messages-icon">💬</div>
                        <p>No messages yet</p>
                        <span>Start the conversation!</span>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className={`chat-message ${message.is_own ? 'sent' : 'received'}`}
                          onContextMenu={(e) => handleMessageContextMenu(e, message.id)}
                        >
                          {!message.is_own && (
                            <div className="msg-sender">{message.sender_username}</div>
                          )}
                          <div className="msg-bubble">
                            <p className="msg-text">{message.message}</p>
                            <div className="msg-meta">
                              <span className="msg-time">
                                {new Date(message.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                              {message.is_own && <span className="msg-status">✓✓</span>}
                            </div>
                            <button
                              className="msg-menu-btn"
                              onClick={() => {
                                setSelectedMessageId(message.id);
                                setShowDeleteModal(true);
                              }}
                              title="Delete message"
                            >
                              ⋮
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="chat-input-form">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="chat-input"
                    />
                    <button
                      type="submit"
                      className="chat-send-btn"
                      disabled={!newMessage.trim()}
                    >
                      <svg viewBox="0 0 24 24" width="24" height="24">
                        <path fill="currentColor" d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                      </svg>
                    </button>
                  </form>
                </>
              ) : (
                <div className="chat-locked">
                  <div className="locked-icon">🔒</div>
                  <h3>Chat Unavailable</h3>
                  <p>You need to complete payment to access group chat.</p>
                  <p>Status: {selectedGroup.members?.find(m => m.status !== 'ACTIVE')?.status || 'Pending'}</p>
                  <button
                    className="complete-payment-btn"
                    onClick={() => window.location.href = '/profile?tab=transactions'}
                  >
                    Complete Payment
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="no-chat-icon">💬</div>
              <h3>Select a Group</h3>
              <p>Choose a group from the left to start chatting with fellow investors.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Message Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Message</h3>
            <p>How would you like to delete this message?</p>
            <div className="modal-actions">
              <button
                className="modal-btn delete-for-me"
                onClick={() => handleDeleteMessage(selectedMessageId, 'me')}
              >
                🗑️ Delete for Me
              </button>
              {messages.find(m => m.id === selectedMessageId)?.is_own && (
                <button
                  className="modal-btn delete-for-everyone"
                  onClick={() => handleDeleteMessage(selectedMessageId, 'everyone')}
                >
                  🗑️ Delete for Everyone
                </button>
              )}
              <button
                className="modal-btn cancel-btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Chat Modal */}
      {showClearChatModal && (
        <div className="modal-overlay" onClick={() => setShowClearChatModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Clear Chat</h3>
            <p>Are you sure you want to clear all messages? This will only affect your view.</p>
            <div className="modal-actions">
              <button
                className="modal-btn delete-for-me"
                onClick={handleClearChat}
              >
                🗑️ Clear Chat
              </button>
              <button
                className="modal-btn cancel-btn"
                onClick={() => setShowClearChatModal(false)}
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

export default MyGroupsPage;
