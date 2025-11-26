import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import PropTypes from "prop-types";
import Nav from "./Components/Nav/Nav";
import Footer from "./Components/Footer/Footer";
import LoginForm from "./Components/LoginForm/LoginForm";
import Register from "./Components/Register/Register";
import Profile from "./Components/Profile/Profile";
import AssetForm from "./Components/AssetForm/AssetForm";
import AssetCreation from "./Components/AssetCreation/AssetCreation";
import Listings from "./Components/Listings/Listings";
import PropertyListings from "./Components/PropertyListings";
import PropertyListingForm from "./Components/PropertyListingForm";
import AssetDescription from "./Components/AssetDescription/AssetDescription";
import GroupsPage from "./Components/GroupsPage/GroupsPage";
import GroupList from "./Components/GroupList/GroupList";
import MyGroupsPage from "./Components/MyGroupsPage/MyGroupsPage";
import LandingPage from "./Pages/LandingPage";
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import "./App.css";

// redirects unauthenticated users to login page with message
const ProtectedRoute = ({ isLoggedIn, children }) => {
  if (!isLoggedIn) {
    // Redirect to login form - they need to log in to access this page
    return <Navigate to="/loginform" replace state={{ message: "Please log in to access this page" }} />;
  }
  return children;
};

ProtectedRoute.propTypes = {
  isLoggedIn: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
};
function App() {
  // Logged in state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // loading initialized to true
  const [loading, setLoading] = useState(true);

  // useEffct to run once on component mount
  useEffect(() => {
    // check for jwt token
    if (Cookies.get("jwt_token")) {
      setIsLoggedIn(true);
    }
    setLoading(false);
  }, []);

  const handleLogin = () => setIsLoggedIn(true);

  // Check if loading - laoding message
  if (loading) return <div className="loading-screen">Loading…</div>;

  return (
    <Router>
      <div className="layout">
        <Nav isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
        <main className="content-container">
          <Routes>
            {/* Public routes */}
            <Route
              // conditional if logged in vs not
              path="/"
              element={isLoggedIn ? <Navigate to="/profile" replace /> : <LandingPage />}
            />
            <Route path="/loginform" element={<LoginForm onLogin={handleLogin} />} />
            <Route path="/register" element={<Register />} />
            <Route path="/landingpage" element={<LandingPage isLoggedIn={isLoggedIn} />} />

            {/* Protected routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assetform"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <AssetForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assetcreation"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <AssetCreation />
                </ProtectedRoute>
              }
            />
            <Route path="/listings" element={<Listings />} />
            <Route path="/properties" element={<PropertyListings />} />
            <Route
              path="/list-property"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <PropertyListingForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/assetdescription/:id"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <AssetDescription />
                </ProtectedRoute>
              }
            />
            <Route
              path="/groups/:propertyId"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <GroupsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/grouplist"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <GroupList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-groups"
              element={
                <ProtectedRoute isLoggedIn={isLoggedIn}>
                  <MyGroupsPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="/landingpage" element={<Navigate to="/landingpage" replace />} />
          </Routes>
        </main>
        <Footer isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      </div>
    </Router>
  );
}

export default App;
