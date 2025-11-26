import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./GroupsPage.css";
import axios from "axios";
import Cookies from "js-cookie";

const API_BASE_URL = "http://localhost:8000";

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

const GroupsPage = () => {
  const { propertyId } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [myGroups, setMyGroups] = useState([]);
  const [activeGroups, setActiveGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearChatModal, setShowClearChatModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  // Get member's stored profile from localStorage (simulated)
  const getMemberProfile = (member) => {
    // In real app, this would fetch from backend
    const storedProfiles = JSON.parse(localStorage.getItem('memberProfiles') || '{}');
    return storedProfiles[member.user_id] || {
      fullName: member.user_username,
      occupation: 'Investor',
      bio: 'Real estate investment enthusiast',
      investmentExperience: 'intermediate',
      riskTolerance: 'moderate',
      investmentGoals: ['Capital Appreciation', 'Passive Income'],
      country: 'US'
    };
  };

  const handleMemberClick = (member) => {
    setSelectedMember({
      ...member,
      profile: getMemberProfile(member)
    });
    setShowMemberModal(true);
  };

  useEffect(() => {
    const userId = getUserId();
    setCurrentUserId(userId);
    console.log("Current user ID:", userId);
  }, []);

  // Create group form state
  const [createGroupForm, setCreateGroupForm] = useState({
    title: "",
    description: "",
    sharesToTake: "",
  });

  const [tokenStatus, setTokenStatus] = useState(null);

  useEffect(() => {
    fetchData();
    checkTokenStatus();

    // Refresh data when page becomes visible (user returns from payment approval)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchData(); // Refresh groups data
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [propertyId]);

  const checkTokenStatus = () => {
    const token = Cookies.get('jwt_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const exp = payload.exp * 1000;
        const now = Date.now();
        const expired = exp < now;
        const timeLeft = expired ? 0 : (exp - now) / 1000 / 60; // minutes

        setTokenStatus({
          valid: !expired,
          expiresAt: new Date(exp),
          timeLeft: timeLeft,
          expired: expired
        });
      } catch (e) {
        setTokenStatus({ valid: false, error: 'Invalid token format' });
      }
    } else {
      setTokenStatus({ valid: false, error: 'No token found' });
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch property details
      console.log("Fetching property details for ID:", propertyId);
      const propertyResponse = await axios.get(`${API_BASE_URL}/marketplace/assets/get/${propertyId}`);
      console.log("Property response:", propertyResponse);
      setProperty(propertyResponse.data);
      console.log("Property data:", propertyResponse.data);

      // Fetch user's groups
      const userGroupsResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/my-groups`, {
        headers: { Authorization: `Bearer ${Cookies.get('jwt_token')}` }
      });
      setMyGroups(userGroupsResponse.data);
      console.log("User groups:", userGroupsResponse.data);

      // Fetch active groups for this property
      const activeGroupsResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/property/${propertyId}/active`);
      setActiveGroups(activeGroupsResponse.data);
      console.log("Active groups for property:", activeGroupsResponse.data);

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    console.log("Form submitted");

    // Validate form data
    if (!createGroupForm.title.trim()) {
      alert("Please enter a group title");
      return;
    }
    if (!createGroupForm.description.trim()) {
      alert("Please enter a group description");
      return;
    }
    if (!createGroupForm.sharesToTake || parseInt(createGroupForm.sharesToTake) <= 0) {
      alert("Please enter a valid number of shares");
      return;
    }

    const sharesToTake = parseInt(createGroupForm.sharesToTake);
    const maxShares = property ? Math.floor(property.total_shares * 0.8) : 100;

    console.log(`Validating shares: ${sharesToTake} vs max ${maxShares}`);

    if (sharesToTake > maxShares) {
      alert(`You can take maximum ${maxShares} shares`);
      return;
    }

    console.log("Form validation passed");

    try {
      console.log("Creating group with data:", {
        ...createGroupForm,
        property_id: propertyId,
        shares_to_take: sharesToTake
      });

      const token = Cookies.get('jwt_token');
      const userId = Cookies.get('user_id');
      console.log("Auth token:", token ? "Present (" + token.substring(0, 50) + "...)" : "Missing");
      console.log("Token length:", token ? token.length : 0);
      console.log("User ID:", userId);
      console.log("All cookies:", Cookies.get());

      // Check if token is expired
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const exp = payload.exp * 1000; // Convert to milliseconds
          const now = Date.now();
          console.log("Token expires:", new Date(exp));
          console.log("Current time:", new Date(now));
          console.log("Token expired:", exp < now);
          console.log("Time until expiry:", (exp - now) / 1000 / 60, "minutes");

          if (exp < now) {
            // Session expired - redirect to landing page
            Cookies.remove('jwt_token');
            Cookies.remove('user_id');
            Cookies.remove('username');
            window.location.href = '/landingpage';
            return;
          }
        } catch (e) {
          console.error("Error parsing token:", e);
          alert("Invalid login session. Please log in again.");
          Cookies.remove('jwt_token');
          Cookies.remove('user_id');
          return;
        }
      }

      if (!token) {
        alert("You must be logged in to create a group");
        return;
      }

      console.log("Making API call with headers:", {
        Authorization: token ? `Bearer ${token.substring(0, 50)}...` : undefined,
        'Content-Type': 'application/json'
      });

      // Try to decode the token to see if it's valid
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          console.log("Token payload:", payload);
          console.log("Token expires:", new Date(payload.exp * 1000));
          console.log("Token expired:", payload.exp * 1000 < Date.now());
        } catch (e) {
          console.error("Error decoding token:", e);
        }
      }

      const response = await axios.post(`${API_BASE_URL}/marketplace/groups/create`, {
        title: createGroupForm.title.trim(),
        description: createGroupForm.description.trim(),
        property_id: propertyId,
        shares_to_take: sharesToTake
      }, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
          'Content-Type': 'application/json'
        }
      });

      console.log("Group created successfully:", response.data);

      // Immediately add the new group to the active groups list
      setActiveGroups(prevGroups => [response.data, ...prevGroups]);

      // Also add to my groups since the creator is automatically a member
      setMyGroups(prevGroups => [response.data, ...prevGroups]);

      setShowCreateGroup(false);
      setCreateGroupForm({ title: "", description: "", sharesToTake: "" });

      // Still refresh data in case there are any backend updates
      setTimeout(() => {
        fetchData(); // Refresh data
      }, 1000);

    } catch (error) {
      console.error("Error creating group:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      console.error("Error headers:", error.response?.headers);

      if (error.response?.status === 401) {
        alert("Authentication failed. Please log in again.");
      } else {
        alert("Failed to create group. Check console for details.");
      }
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      await axios.post(`${API_BASE_URL}/marketplace/groups/${groupId}/join`, {}, {
        headers: { Authorization: `Bearer ${Cookies.get('jwt_token')}` }
      });
      fetchData(); // Refresh data
    } catch (error) {
      console.error("Error joining group:", error);
    }
  };

  const handleSelectGroup = async (group) => {
    setSelectedGroup(group);

    // Fetch messages for this group
    try {
      const messagesResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/${group.id}/messages`, {
        headers: { Authorization: `Bearer ${Cookies.get('jwt_token')}` }
      });
      setMessages(messagesResponse.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedGroup) return;

    try {
      await axios.post(`${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages/send`, {
        message: newMessage
      }, {
        headers: { Authorization: `Bearer ${Cookies.get('jwt_token')}` }
      });

      setNewMessage("");

      // Refresh messages
      const messagesResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages`, {
        headers: { Authorization: `Bearer ${Cookies.get('jwt_token')}` }
      });
      setMessages(messagesResponse.data);
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const canAccessChat = (group) => {
    // User can access chat if they are a member with ACTIVE status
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
      // Refresh messages
      const messagesResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(messagesResponse.data);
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
      // Refresh messages
      const messagesResponse = await axios.get(`${API_BASE_URL}/marketplace/groups/${selectedGroup.id}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(messagesResponse.data);
    } catch (error) {
      console.error("Error clearing chat:", error);
      alert(error.response?.data?.error || "Failed to clear chat");
    }
  };

  if (loading || !property) {
    return (
      <div className="groups-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="groups-page">
      <div className="groups-header">
        <h1>Investment Groups</h1>
        <p>Pool funds together to invest in {property?.title}</p>
      </div>

      <div className="groups-layout">
        {/* Left Sidebar - My Groups */}
        <div className="my-groups-sidebar">
          <div className="sidebar-header">
            <h2>My Groups</h2>
            <span className="groups-count">{myGroups.length} groups</span>
          </div>

          <div className="groups-list">
            {myGroups.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <p>You haven't joined any groups yet</p>
              </div>
            ) : (
              myGroups.map((group) => (
                <div
                  key={group.id}
                  className={`group-item ${selectedGroup?.id === group.id ? 'active' : ''}`}
                  onClick={() => handleSelectGroup(group)}
                >
                  <div className="group-info">
                    <h3>{group.title}</h3>
                    <p>{group.property.title}</p>
                    <div className="group-status">
                      <span className={`status-badge ${group.status.toLowerCase()}`}>
                        {group.status}
                      </span>
                    </div>
                  </div>
                  <div className="group-progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${group.funding_percentage}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">
                      {group.shares_filled}/{group.total_shares_needed} shares
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Middle Section - Active Groups */}
        <div className="active-groups-section">
          <div className="section-header">
            <h2>Active Groups for {property?.title}</h2>
            <p>Join an existing group or create your own</p>
          </div>

          <div className="groups-grid">
            {activeGroups.map((group) => (
              <div key={group.id} className="group-card">
                <div className="group-card-header">
                  <h3>{group.title}</h3>
                  <span className={`group-status ${group.status.toLowerCase()}`}>
                    {group.status}
                  </span>
                </div>

                <p className="group-description">{group.description}</p>

                <div className="group-creator">
                  <span className="creator-label">Created by:</span>
                  <span className="creator-name">{group.creator.username}</span>
                </div>

                <div className="group-financials">
                  <div className="financial-item">
                    <span className="label">Total Value:</span>
                    <span className="value">${group.total_amount.toLocaleString()}</span>
                  </div>
                  <div className="financial-item">
                    <span className="label">Per Share:</span>
                    <span className="value">${group.price_per_share.toLocaleString()}</span>
                  </div>
                </div>

                <div className="funding-progress">
                  <div className="progress-header">
                    <span>Funding Progress</span>
                    <span className="progress-percentage">{group.funding_percentage.toFixed(1)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${group.funding_percentage}%` }}
                    ></div>
                  </div>
                  <div className="progress-details">
                    <span>{group.shares_filled} shares funded</span>
                    <span>{group.shares_remaining} remaining</span>
                  </div>
                </div>

                <div className="group-members-section">
                  <div className="members-header">
                    <span className="members-label">👥 Members ({group.members?.length || 0})</span>
                  </div>
                  <div className="members-list">
                    {group.members?.map((member) => (
                      <div
                        key={member.id}
                        className="member-item"
                        onClick={() => handleMemberClick(member)}
                        title={`Click to view ${member.user_username}'s profile`}
                      >
                        <div className="member-avatar">
                          {member.user_username?.charAt(0).toUpperCase()}
                        </div>
                        <div className="member-info">
                          <span className="member-name">{member.user_username}</span>
                          <span className="member-shares">{member.shares_committed} shares</span>
                        </div>
                        <span className={`member-status ${member.status?.toLowerCase()}`}>
                          {member.status === 'ACTIVE' ? '✓' : '⏳'}
                        </span>
                      </div>
                    ))}
                    {(!group.members || group.members.length === 0) && (
                      <div className="no-members">No members yet</div>
                    )}
                  </div>
                </div>

                <button
                  className="join-group-btn"
                  onClick={() => handleSelectGroup(group)}
                  disabled={myGroups.some(g => g.property?.id === group.property)}
                >
                  {myGroups.some(g => g.property?.id === group.property) ? 'Already in a group' : 'View Group'}
                </button>
              </div>
            ))}

            {activeGroups.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">💰</div>
                <p>No active groups for this property yet</p>
                <p>Be the first to create one!</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Create Group & Chat */}
        <div className="right-sidebar">
          {/* Create Group Section */}
          <div className="create-group-section">
            <button
              className="create-group-btn"
              onClick={() => setShowCreateGroup(!showCreateGroup)}
            >
              <span className="btn-icon">➕</span>
              Create New Group
            </button>

            {showCreateGroup && (
              <div className="create-group-form">
                <h3>Start a New Investment Group</h3>

                {/* Token Status Display */}
                {tokenStatus && (
                  <div className={`token-status ${tokenStatus.valid ? 'valid' : 'invalid'}`}>
                    <div className="token-status-icon">
                      {tokenStatus.valid ? '✅' : '❌'}
                    </div>
                    <div className="token-status-text">
                      {tokenStatus.valid ? (
                        <>
                          <strong>Login Active</strong><br/>
                          Expires: {tokenStatus.expiresAt.toLocaleString()}<br/>
                          Time left: {Math.floor(tokenStatus.timeLeft)} minutes
                        </>
                      ) : (
                        <>
                          <strong>Login Expired</strong><br/>
                          {tokenStatus.error || 'Please log in again'}
                        </>
                      )}
                    </div>
                  </div>
                )}
                <form onSubmit={handleCreateGroup}>
                  <div className="form-group">
                    <label>Group Title</label>
                    <input
                      type="text"
                      value={createGroupForm.title}
                      onChange={(e) => setCreateGroupForm({...createGroupForm, title: e.target.value})}
                      placeholder="e.g., Downtown Loft Investment Group"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={createGroupForm.description}
                      onChange={(e) => setCreateGroupForm({...createGroupForm, description: e.target.value})}
                      placeholder="Describe your investment strategy..."
                      rows={3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Shares You're Taking</label>
                    <input
                      type="number"
                      value={createGroupForm.sharesToTake}
                      onChange={(e) => setCreateGroupForm({...createGroupForm, sharesToTake: e.target.value})}
                      min="1"
                      max={property ? Math.floor(property.total_shares * 0.8) : 100}
                      required
                    />
                    <small>
                      Total shares needed: {property?.total_shares || 0}<br/>
                      Maximum you can take: {property ? Math.floor(property.total_shares * 0.8) : 80}
                    </small>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="submit-btn">Create Group</button>
                    <button type="button" onClick={() => setShowCreateGroup(false)} className="cancel-btn">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Chat Section */}
          <div className="chat-section">
            {selectedGroup ? (
              <>
                <div className="chat-header">
                  <h3>{selectedGroup.title}</h3>
                  <span className="member-count">👥 {selectedGroup.members?.length || 0} members</span>
                </div>

                {canAccessChat(selectedGroup) ? (
                  <>
                    {/* Clear Chat Button */}
                    <div className="chat-actions">
                      <button
                        className="clear-chat-btn"
                        onClick={() => setShowClearChatModal(true)}
                      >
                        🗑️ Clear Chat
                      </button>
                    </div>

                    <div className="chat-messages">
                      {messages.length === 0 ? (
                        <div className="no-messages">
                          <p>No messages yet. Start the conversation!</p>
                        </div>
                      ) : (
                        messages.map((message) => (
                          <div key={message.id} className={`message-item ${message.is_own ? 'own' : ''}`}>
                            {!message.is_own && (
                              <div className="message-author">{message.sender_username}</div>
                            )}
                            <div className="message-bubble">
                              <div className="message-content">{message.message}</div>
                              <button
                                className="message-delete-btn"
                                onClick={() => {
                                  setSelectedMessageId(message.id);
                                  setShowDeleteModal(true);
                                }}
                              >
                                ⋮
                              </button>
                            </div>
                            <div className="message-time">
                              {new Date(message.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <form className="chat-input" onSubmit={handleSendMessage}>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        required
                      />
                      <button type="submit">Send</button>
                    </form>
                  </>
                ) : (
                  <div className="chat-locked">
                    <div className="lock-icon">🔒</div>
                    <p>Chat is locked</p>
                    <p>Complete your payment to unlock group chat</p>
                    <button
                      className="unlock-btn"
                      onClick={() => window.location.href = '/profile?tab=transactions'}
                    >
                      Complete Payment
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="chat-placeholder">
                <div className="placeholder-icon">💬</div>
                <p>Select a group to start chatting</p>
              </div>
            )}
          </div>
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

      {/* Member Profile Modal */}
      {showMemberModal && selectedMember && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="member-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowMemberModal(false)}>×</button>
            
            <div className="member-modal-header">
              <div className="member-modal-avatar">
                {selectedMember.user_username?.charAt(0).toUpperCase()}
              </div>
              <div className="member-modal-info">
                <h2>{selectedMember.profile?.fullName || selectedMember.user_username}</h2>
                <p className="member-username">@{selectedMember.user_username}</p>
                <span className={`member-badge ${selectedMember.status?.toLowerCase()}`}>
                  {selectedMember.status === 'ACTIVE' ? '✓ Active Investor' : '⏳ Pending Payment'}
                </span>
              </div>
            </div>

            <div className="member-modal-body">
              <div className="member-stats">
                <div className="member-stat">
                  <span className="stat-value">{selectedMember.shares_committed}</span>
                  <span className="stat-label">Shares</span>
                </div>
                <div className="member-stat">
                  <span className="stat-value">${(selectedMember.shares_committed * (selectedMember.amount_paid / selectedMember.shares_committed || 0)).toLocaleString()}</span>
                  <span className="stat-label">Invested</span>
                </div>
                <div className="member-stat">
                  <span className="stat-value">{selectedMember.profile?.investmentExperience || 'N/A'}</span>
                  <span className="stat-label">Experience</span>
                </div>
              </div>

              {selectedMember.profile?.occupation && (
                <div className="member-detail">
                  <span className="detail-icon">💼</span>
                  <div className="detail-content">
                    <span className="detail-label">Occupation</span>
                    <span className="detail-value">{selectedMember.profile.occupation}</span>
                  </div>
                </div>
              )}

              {selectedMember.profile?.country && (
                <div className="member-detail">
                  <span className="detail-icon">📍</span>
                  <div className="detail-content">
                    <span className="detail-label">Location</span>
                    <span className="detail-value">
                      {selectedMember.profile.country === 'US' ? 'United States' : 
                       selectedMember.profile.country === 'CA' ? 'Canada' :
                       selectedMember.profile.country === 'UK' ? 'United Kingdom' :
                       selectedMember.profile.country}
                    </span>
                  </div>
                </div>
              )}

              {selectedMember.profile?.riskTolerance && (
                <div className="member-detail">
                  <span className="detail-icon">📊</span>
                  <div className="detail-content">
                    <span className="detail-label">Risk Tolerance</span>
                    <span className="detail-value risk-badge">
                      {selectedMember.profile.riskTolerance.charAt(0).toUpperCase() + selectedMember.profile.riskTolerance.slice(1)}
                    </span>
                  </div>
                </div>
              )}

              {selectedMember.profile?.bio && (
                <div className="member-bio">
                  <span className="bio-label">About</span>
                  <p>{selectedMember.profile.bio}</p>
                </div>
              )}

              {selectedMember.profile?.investmentGoals?.length > 0 && (
                <div className="member-goals">
                  <span className="goals-label">Investment Goals</span>
                  <div className="goals-tags">
                    {selectedMember.profile.investmentGoals.map((goal, idx) => (
                      <span key={idx} className="goal-tag">{goal}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="member-modal-footer">
              <p className="member-joined">Member since {new Date(selectedMember.joined_at).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupsPage;
