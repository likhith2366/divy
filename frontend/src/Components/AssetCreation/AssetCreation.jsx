import React, { useState, useEffect } from "react";
import "./AssetCreation.css";
// import Nav from '../Components/Nav/Nav';
import axios from "axios";
import Cookies from "js-cookie";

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
    // House-specific fields
    propertyType: "",
    bedrooms: "",
    bathrooms: "",
    squareFootage: "",
    yearBuilt: "",
    lotSize: "",
    parkingSpaces: "",
    propertyFeatures: [],
    amenities: [],
    propertyImage: null,
    titleDocument: null,
  });

  // Set file upload names
  // const [imageName, setImage] = useState('');
  // const [documentName, setDocument] = useState('');

  // Updating of form
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      if (name === 'propertyFeatures') {
        setForm(prev => ({
          ...prev,
          propertyFeatures: checked
            ? [...prev.propertyFeatures, value]
            : prev.propertyFeatures.filter(feature => feature !== value)
        }));
      } else if (name === 'amenities') {
        setForm(prev => ({
          ...prev,
          amenities: checked
            ? [...prev.amenities, value]
            : prev.amenities.filter(amenity => amenity !== value)
        }));
      }
    } else {
      setForm({ ...form, [name]: value });
    }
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
        total_price: parseFloat(form.price),
        total_shares: parseInt(form.sharesAvailable),
        // House-specific data
        property_details: {
          property_type: form.propertyType,
          bedrooms: parseInt(form.bedrooms),
          bathrooms: parseFloat(form.bathrooms),
          square_footage: parseInt(form.squareFootage),
          year_built: parseInt(form.yearBuilt),
          lot_size: form.lotSize,
          parking_spaces: parseInt(form.parkingSpaces),
          property_features: form.propertyFeatures,
          amenities: form.amenities,
        }
      };

      const response = await axios.post(
        "http://localhost:8000/marketplace/assets/create",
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
          sharesAvailable: "",
          propertyType: "",
          bedrooms: "",
          bathrooms: "",
          squareFootage: "",
          yearBuilt: "",
          lotSize: "",
          parkingSpaces: "",
          propertyFeatures: [],
          amenities: [],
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
          {/* Basic Information Section */}
          <div className="form-section">
            <h3 className="section-title">Basic Information</h3>
            <div className="form-columns">
              <div className="form-column">
                <div className="input-create">
                  <label htmlFor="title" className="form-label">
                    Property Title <span className="required">*</span>
                  </label>
                  <input
                    name="title"
                    type="text"
                    id="title"
                    placeholder="e.g., Modern 3BR Downtown Condo"
                    value={form.title}
                    onChange={handleChange}
                    className="create-field"
                    required
                  />
                </div>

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
                    <option value="">Select Property Type</option>
                    <option value="HOUSE">House</option>
                    <option value="CONDO">Condo</option>
                    <option value="TOWNHOUSE">Townhouse</option>
                    <option value="APARTMENT">Apartment</option>
                    <option value="LAND">Land</option>
                    <option value="COMMERCIAL">Commercial</option>
                  </select>
                </div>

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
              </div>

              <div className="form-column">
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
                      placeholder="500000"
                      value={form.price}
                      onChange={handleChange}
                      className="create-field with-icon"
                      required
                    />
                  </div>
                </div>

                <div className="input-create">
                  <label htmlFor="sharesAvailable" className="form-label">
                    Total Shares <span className="required">*</span>
                  </label>
                  <input
                    name="sharesAvailable"
                    type="number"
                    id="sharesAvailable"
                    placeholder="1000"
                    value={form.sharesAvailable}
                    onChange={handleChange}
                    className="create-field"
                    required
                  />
                </div>

                <div className="input-create">
                  <label htmlFor="description" className="form-label">
                    Description <span className="required">*</span>
                  </label>
                  <textarea
                    name="description"
                    id="description"
                    placeholder="Describe the property, neighborhood, and investment potential..."
                    value={form.description}
                    onChange={handleChange}
                    className="form-textarea"
                    rows="3"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Property Details Section */}
          <div className="form-section">
            <h3 className="section-title">Property Details</h3>
            <div className="form-columns">
              <div className="form-column">
                <div className="input-create">
                  <label htmlFor="bedrooms" className="form-label">
                    Bedrooms
                  </label>
                  <input
                    name="bedrooms"
                    type="number"
                    id="bedrooms"
                    placeholder="3"
                    value={form.bedrooms}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>

                <div className="input-create">
                  <label htmlFor="bathrooms" className="form-label">
                    Bathrooms
                  </label>
                  <input
                    name="bathrooms"
                    type="number"
                    step="0.5"
                    id="bathrooms"
                    placeholder="2.5"
                    value={form.bathrooms}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>

                <div className="input-create">
                  <label htmlFor="squareFootage" className="form-label">
                    Square Footage
                  </label>
                  <input
                    name="squareFootage"
                    type="number"
                    id="squareFootage"
                    placeholder="2000"
                    value={form.squareFootage}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>
              </div>

              <div className="form-column">
                <div className="input-create">
                  <label htmlFor="yearBuilt" className="form-label">
                    Year Built
                  </label>
                  <input
                    name="yearBuilt"
                    type="number"
                    id="yearBuilt"
                    placeholder="2020"
                    value={form.yearBuilt}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>

                <div className="input-create">
                  <label htmlFor="lotSize" className="form-label">
                    Lot Size
                  </label>
                  <input
                    name="lotSize"
                    type="text"
                    id="lotSize"
                    placeholder="0.25 acres"
                    value={form.lotSize}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>

                <div className="input-create">
                  <label htmlFor="parkingSpaces" className="form-label">
                    Parking Spaces
                  </label>
                  <input
                    name="parkingSpaces"
                    type="number"
                    id="parkingSpaces"
                    placeholder="2"
                    value={form.parkingSpaces}
                    onChange={handleChange}
                    className="create-field"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Property Features Section */}
          <div className="form-section">
            <h3 className="section-title">Property Features</h3>
            <div className="checkbox-grid">
              <h4>Interior Features</h4>
              <div className="checkbox-group">
                {[
                  'Hardwood Floors', 'Tile Floors', 'Carpet', 'Fireplace',
                  'Walk-in Closet', 'Laundry Room', 'Dishwasher', 'Microwave',
                  'Stainless Steel Appliances', 'Granite Countertops', 'Updated Kitchen',
                  'Master Suite', 'Vaulted Ceilings', 'Crown Molding'
                ].map(feature => (
                  <label key={feature} className="checkbox-label">
                    <input
                      type="checkbox"
                      name="propertyFeatures"
                      value={feature}
                      checked={form.propertyFeatures.includes(feature)}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    {feature}
                  </label>
                ))}
              </div>

              <h4>Exterior Features</h4>
              <div className="checkbox-group">
                {[
                  'Garage', 'Carport', 'Driveway', 'Deck', 'Patio', 'Balcony',
                  'Swimming Pool', 'Hot Tub', 'Garden', 'Landscaping', 'Fence',
                  'Shed', 'Workshop', 'Greenhouse'
                ].map(feature => (
                  <label key={feature} className="checkbox-label">
                    <input
                      type="checkbox"
                      name="propertyFeatures"
                      value={feature}
                      checked={form.propertyFeatures.includes(feature)}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    {feature}
                  </label>
                ))}
              </div>

              <h4>Amenities</h4>
              <div className="checkbox-group">
                {[
                  'Gym/Fitness Center', 'Community Pool', 'Tennis Court', 'Playground',
                  'Clubhouse', 'Security System', 'Elevator', 'Concierge', 'Doorman',
                  'Valet Parking', 'Business Center', 'Rooftop Terrace', 'BBQ Area'
                ].map(amenity => (
                  <label key={amenity} className="checkbox-label">
                    <input
                      type="checkbox"
                      name="amenities"
                      value={amenity}
                      checked={form.amenities.includes(amenity)}
                      onChange={handleChange}
                    />
                    <span className="checkmark"></span>
                    {amenity}
                  </label>
                ))}
              </div>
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
