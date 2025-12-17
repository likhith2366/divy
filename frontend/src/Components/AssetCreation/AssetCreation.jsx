import React, { useState, useEffect } from "react";
import "./AssetCreation.css";
// import Nav from '../Components/Nav/Nav';
import axios from "axios";
import Cookies from "js-cookie";
import { API_BASE_URL } from "../../config";

// Asset Creation
const AssetCreation = () => {
  // Submission Response
  const [responseMessage, setResponseMessage] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication on component mount
  useEffect(() => {
    const token = Cookies.get("jwt_token");
    setIsAuthenticated(!!token);
  }, []);

  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    price: "",
    sharesAvailable: "",
    bedrooms: "",
    bathrooms: "",
    sqft: "",
    propertyType: "APARTMENT",
    propertyImage: null,
    titleDocument: null,
  });

  // Set file upload names
  // const [imageName, setImage] = useState('');
  // const [documentName, setDocument] = useState('');

  // Updating of form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // // Image Upload
  // const handleImageUpload = (e) => {
  //     const file = e.target.files[0];
  //     if (file) {
  //         setForm({
  //             ...form,
  //             propertyImage: file
  //         });
  //         setImage(file.name);
  //     }
  // };

  // // Title Doc upload
  // const handleDocumentUpload = (e) => {
  //     const file = e.target.files[0];
  //     if (file) {
  //         setForm({
  //             ...form,
  //             titleDocument: file
  //         });
  //         setDocument(file.name);
  //     }
  // };

  //******* */
  // Handles form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // Get the JWT token from cookies
      const token = Cookies.get("jwt_token");

      if (!token) {
        alert("Please log in to create an asset listing.");
        return;
      }

      // Prepare the data for the API
      const assetData = {
        title: form.title,
        description: form.description,
        address: form.address,
        asset_type: "REAL_ESTATE", // Default to real estate
        property_type: form.propertyType,
        total_price: parseFloat(form.price),
        total_shares: parseInt(form.sharesAvailable),
        bedrooms: parseInt(form.bedrooms) || 0,
        bathrooms: parseInt(form.bathrooms) || 0,
        sqft: parseInt(form.sqft) || 0,
      };

      const response = await axios.post(
        `${API_BASE_URL}/marketplace/assets/create`,
        assetData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setResponseMessage("Asset created successfully!");
      console.log(response.data);

      if (response.status === 201) {
        alert("Asset listing created successfully! It's now pending approval.");
        // Reset form
        setForm({
          title: "",
          description: "",
          address: "",
          price: "",
          bedrooms: "",
          bathrooms: "",
          sqft: "",
          propertyType: "APARTMENT",
          sharesAvailable: "",
          propertyImage: null,
          titleDocument: null,
        });
      }
    } catch (error) {
      setResponseMessage("Error creating asset listing.");
      console.log("Error:", error);
      console.log("Error response:", error.response?.data);

      if (error.response?.status === 401) {
        alert("Please log in to create an asset listing.");
      } else if (error.response?.data?.error) {
        alert(`Error: ${error.response.data.error}`);
      } else if (error.response?.data) {
        // Show validation errors
        const errors = error.response.data;
        const errorMessages = Object.entries(errors)
          .map(
            ([field, messages]) =>
              `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`
          )
          .join("\n");
        alert(`Validation errors:\n${errorMessages}`);
      } else {
        alert("Failed to create asset listing. Please check your input and try again.");
      }
    }
  };

  return (
    // Create Asst Listing
    <div className="create-asset-container">
      <div className="create-asset-wrapper">
        {/* Header */}
        <div className="create-asset-header">
          <h1 className="create-asset-title">Create New Asset Listing</h1>
          <p className="create-asset-subtitle">Fill in the details below to list a new asset</p>
        </div>

        {/* Creation Form */}
        <form onSubmit={handleSubmit} className="create-asset-form">
          <div className="form-columns">
            {/* Left Column Fields */}
            <div className="form-column">
              {/* Title */}
              <div className="input-create">
                <label htmlFor="title" className="form-label">
                  Asset Title <span className="required">*</span>
                </label>
                <input
                  name="title"
                  type="text"
                  id="title"
                  placeholder="e.g., Luxury Downtown Apartment"
                  value={form.title}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>

              {/* Address */}
              <div className="input-create">
                <label htmlFor="address" className="form-label">
                  Address <span className="required">*</span>
                </label>
                <input
                  name="address"
                  type="text"
                  id="address"
                  placeholder="123 Main Street, City, State, ZIP"
                  value={form.address}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>

              {/* Property Type */}
              <div className="input-create">
                <label htmlFor="propertyType" className="form-label">
                  Property Type <span className="required">*</span>
                </label>
                <select
                  name="propertyType"
                  id="propertyType"
                  value={form.propertyType}
                  onChange={handleChange}
                  className="create-field"
                  required
                >
                  <option value="APARTMENT">Apartment</option>
                  <option value="HOUSE">House</option>
                  <option value="LAND">Land</option>
                  <option value="COMMERCIAL">Commercial</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              {/* Price */}
              <div className="input-create">
                <label htmlFor="price" className="form-label">
                  Total Price <span className="required">*</span>
                </label>
                <div className="input-with-icon">
                  <span className="input-icon">$</span>
                  <input
                    name="price"
                    type="number"
                    id="price"
                    placeholder="50000"
                    value={form.price}
                    onChange={handleChange}
                    className="create-field with-icon"
                    required
                  />
                </div>
              </div>

              {/* Shares Available */}
              <div className="input-create">
                <label htmlFor="sharesAvailable" className="form-label">
                  Shares Available <span className="required">*</span>
                </label>
                <input
                  name="sharesAvailable"
                  type="number"
                  id="sharesAvailable"
                  placeholder="100"
                  value={form.sharesAvailable}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>
            </div>

            {/* Right Column Fields */}
            <div className="form-column">
              {/* Description */}
              <div className="input-create">
                <label htmlFor="description" className="form-label">
                  Description <span className="required">*</span>
                </label>
                <textarea
                  name="description"
                  id="description"
                  placeholder="Provide a detailed description..."
                  value={form.description}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="3"
                  required
                />
              </div>

              {/* Bedrooms - Only for Apartments and Houses */}
              {(form.propertyType === "APARTMENT" || form.propertyType === "HOUSE") && (
                <div className="input-create">
                  <label htmlFor="bedrooms" className="form-label">
                    Bedrooms <span className="required">*</span>
                  </label>
                  <input
                    name="bedrooms"
                    type="number"
                    id="bedrooms"
                    placeholder="2"
                    value={form.bedrooms}
                    onChange={handleChange}
                    className="create-field"
                    required
                  />
                </div>
              )}

              {/* Bathrooms - Only for Apartments and Houses */}
              {(form.propertyType === "APARTMENT" || form.propertyType === "HOUSE") && (
                <div className="input-create">
                  <label htmlFor="bathrooms" className="form-label">
                    Bathrooms <span className="required">*</span>
                  </label>
                  <input
                    name="bathrooms"
                    type="number"
                    id="bathrooms"
                    placeholder="2"
                    value={form.bathrooms}
                    onChange={handleChange}
                    className="create-field"
                    required
                  />
                </div>
              )}

              {/* Square footage */}
              <div className="input-create">
                <label htmlFor="sqft" className="form-label">
                  {form.propertyType === "LAND" ? "Land Area (sq ft)" : "Square Feet"}{" "}
                  <span className="required">*</span>
                </label>
                <input
                  name="sqft"
                  type="number"
                  id="sqft"
                  placeholder={form.propertyType === "LAND" ? "5000" : "1000"}
                  value={form.sqft}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>

              {/* Property Image Upload
                            <div className="input-create">
                                <label htmlFor="propertyImage" className="form-label">
                                    Property Image <span className="required">*</span>
                                </label>
                                <div className="file-upload-container">
                                    <input
                                        name="propertyImage"
                                        type="file"
                                        id="propertyImage"
                                        onChange={handleImageUpload}
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        className="file-input"
                                        required
                                    />
                                </div>
                            </div> */}
            </div>
          </div>

          {/* Title Document - Bottom section */}
          {/* <div className="input-create-full">
                        <label htmlFor="titleDocument" className="form-label">
                            Title Document <span className="required">*</span>
                        </label>
                        <div className="file-upload-container">
                            <input
                                name="titleDocument"
                                type="file"
                                id="titleDocument"
                                onChange={handleDocumentUpload}
                                accept=".pdf,.doc,.docx"
                                className="file-input"
                                required
                            />
                        </div>
                    </div> */}

          {/* Submit Button */}
          <div className="submit-create">
            <button type="submit" className="btn-submit">
              Create New Listing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssetCreation;
