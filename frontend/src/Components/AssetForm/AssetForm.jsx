import React, { useState } from "react";
import "./AssetForm.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Asset Creation
const AssetForm = () => {
  const navigate = useNavigate();
  // Submission Response
  const [responseMessage, setResponseMessage] = useState("");

  const [form, setForm] = useState({
    title: "",
    assetType: "",
    quantity: "",
    description: "",
    address: "",
    price: "",
    propertyImage: null,
    document: null,
    cutoff: "",
    bedrooms: "",
    bathrooms: "",
    sqft: "",
    hoa: "",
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
      const response = await axios.post(
        "http://localhost:8000/users/marketplace/assets/create",
        form
      );
      setResponseMessage("Data submitted successfully!");
      const newAsset = response.data;
      if (newAsset?.id) {
        navigate('/properties', {
          state: { message: 'Property listed successfully!' },
        });
      }
      // console.log(response.data); // Log the response from Django
    } catch (error) {
      setResponseMessage(
        "Cannot register. Either invalid information or the property already exists."
      );
      console.log("Error:", error);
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
                    placeholder="500,000"
                    value={form.price}
                    onChange={handleChange}
                    className="create-field with-icon"
                    required
                  />
                </div>
              </div>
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
              {/* Cutoff Date */}
              <div className="input-create">
                <label htmlFor="cutoff" className="form-label">
                  Cutoff Date:<span className="required">*</span>
                </label>
                <input
                  name="cutoff"
                  type="date"
                  id="cutoff"
                  value={form.cutoff}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>
              {/*Title Document - Bottom section */}
              <div className="input-create-full">
                <label htmlFor="document" className="form-label">
                  Title/Authentication Document <span className="required">*</span>
                </label>
                <div className="file-upload-container">
                  <input
                    name="document"
                    type="file"
                    id="document"
                    onChange={handleChange}
                    accept=".pdf,.doc,.docx"
                    className="file-input"
                    multiple
                    required
                  />
                </div>
              </div>
            </div>

            {/* Right Column Fields */}
            <div className="form-column">
              {/* Asset Type */}
              <div className="input-create">
                <label htmlFor="house-type" className="form-label">
                  Asset Type: <span className="required">*</span>
                </label>
                <select
                  name="assetType"
                  id="assetType"
                  placeholder="Select One"
                  className="create-field"
                  onChange={handleChange}
                  required
                >
                  <option value="">Select One</option>
                  <option value="stocks">Stocks</option>
                  <option value="singleFamily">Single Family</option>
                  <option value="LuxuryAsset">Luxury Asset</option>
                  <option value="condo">Condo</option>
                  <option value="multiFamily">Multi-Family</option>
                  <option value="apartmentBuilding">Apartment Building</option>
                  <option value="cottage">Cottage</option>
                  <option value="historical">Historical</option>
                  <option value="land">Land</option>
                </select>
              </div>
              {/* Quantity */}

              {/* Address */}
              <div className="input-create">
                <label htmlFor="address" className="form-label">
                  Address
                </label>
                <input
                  name="address"
                  type="text"
                  id="address"
                  placeholder="123 Main Street, City, State, ZIP"
                  value={form.address}
                  onChange={handleChange}
                  className="create-field"
                />
              </div>
              {/* Quantity */}
              <div className="input-create">
                <label htmlFor="quantity" className="form-label">
                  Quantity: <span className="required">*</span>
                </label>
                <input
                  name="quantity"
                  type="number"
                  id="quantity"
                  placeholder="2"
                  value={form.quantity}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>
              {/* Bedrooms */}
              <div className="input-create">
                <label htmlFor="bedrooms" className="form-label">
                  Bedrooms: <span className="required">*</span>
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
              <div className="input-create">
                <label htmlFor="bathrooms" className="form-label">
                  Bathrooms: <span className="required">*</span>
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
              <div className="input-create">
                <label htmlFor="sqft" className="form-label">
                  Sqft: <span className="required">*</span>
                </label>
                <input
                  name="sqft"
                  type="number"
                  id="sqft"
                  placeholder="1000"
                  value={form.sqft}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>
              <div className="input-create">
                <label htmlFor="hoa" className="form-label">
                  HOA:
                </label>
                <input
                  name="hoa"
                  type="number"
                  id="hoa"
                  placeholder="400"
                  value={form.hoa}
                  onChange={handleChange}
                  className="create-field"
                  required
                />
              </div>

              {/* Property Image Upload
                <div className="input-create">
                    <label htmlFor="propertyImage" className="form-label">
                        Image
                    </label>
                    <div className="file-upload-container">
                        <input
                            name="propertyImage"
                            type="file"
                            id="propertyImage"
                            onChange={handleChange}
                            accept=".jpg,.jpeg,.png,.pdf"
                            className="file-input"
                        />
                    </div>
                </div> */}
            </div>
          </div>
          {responseMessage && <p className="error">{responseMessage}</p>}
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

export default AssetForm;
