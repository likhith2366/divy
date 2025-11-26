import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./PropertyListingForm.css";
import axios from "axios";
import Cookies from "js-cookie";

const API_BASE_URL = "http://localhost:8000";

const PropertyListingForm = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Form data state
  const [formData, setFormData] = useState({
    // Basic Information
    propertyType: "",
    listingType: "sale",
    title: "",
    description: "",

    // Location
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "USA",
    latitude: "",
    longitude: "",

    // Property Details
    bedrooms: "",
    bathrooms: "",
    fullBathrooms: "",
    halfBathrooms: "",
    squareFootage: "",
    lotSize: "",
    yearBuilt: "",
    garageSpaces: "",
    parkingSpaces: "",
    stories: "",
    architecturalStyle: "",
    constructionType: "",
    roofType: "",
    foundationType: "",
    basementFinished: false,
    atticFinished: false,
    hasFireplace: false,
    fireplaceCount: "",

    // Pricing & Financials
    price: "",
    pricePerSqFt: "",
    hoaFees: "",
    propertyTaxes: "",
    estimatedMonthlyPayment: "",
    downPaymentRequired: "",
    financingAvailable: true,

    // Features & Amenities
    interiorFeatures: [],
    exteriorFeatures: [],
    appliances: [],
    communityAmenities: [],

    // Media
    propertyImages: [],
    floorPlan: null,
    virtualTour: "",
    videoTour: "",

    // Legal & Documents
    propertyDocuments: [],
    titleDocument: null,

    // Additional Information
    propertyCondition: "",
    zoning: "",
    utilities: [],
    petPolicy: "",
    smokingPolicy: "",
    furnished: false,
    leaseTerm: "",
    availableDate: "",
    hasBasement: false,
    basementFinished: false,
    hasAttic: false,
    atticFinished: false,
    hasFireplace: false,
    fireplaceCount: "",
    energyEfficiency: [],
    smartHomeFeatures: [],

    // Neighborhood & Location
    walkScore: "",
    transitScore: "",
    bikeScore: "",
    nearbySchools: "",
    schoolDistrict: "",
    crimeRate: "",
    noiseLevel: "",
    neighborhoodDescription: "",
    nearbyAttractions: [],
    publicTransportation: "",
    shoppingCenters: "",
    restaurants: "",

    // Listing Information
    listingDate: "",
    daysOnMarket: "",
    mlsNumber: "",
    listingAgent: "",
    agentPhone: "",
    agentEmail: "",
    listingOffice: "",

    // Contact Information
    showContactInfo: true,
    contactName: "",
    contactPhone: "",
    contactEmail: "",

    // Marketing
    highlights: [],
    nearbySchools: [],
    nearbyAttractions: [],
    transportation: "",
  });

  // Available options for dropdowns and checkboxes
  const propertyTypes = [
    "House", "Condo", "Townhouse", "Apartment", "Land", "Commercial",
    "Duplex", "Triplex", "Mobile Home", "Farm", "Other"
  ];

  const interiorFeatures = [
    "Hardwood Floors", "Tile Floors", "Carpet", "Laminate", "Vinyl",
    "Fireplace", "Walk-in Closet", "Master Suite", "Vaulted Ceilings",
    "Crown Molding", "Chair Rail", "Baseboards", "Updated Kitchen",
    "Granite Countertops", "Stainless Steel Appliances", "Island",
    "Breakfast Bar", "Pantry", "Laundry Room", "Mudroom", "Home Office",
    "Bonus Room", "Loft", "Basement", "Finished Basement", "Attic",
    "Storage", "Built-in Shelves", "Bay Windows", "French Doors"
  ];

  const exteriorFeatures = [
    "Garage", "Attached Garage", "Detached Garage", "Carport", "Driveway",
    "Front Porch", "Back Deck", "Patio", "Balcony", "Swimming Pool",
    "Hot Tub", "Spa", "Garden", "Landscaping", "Sprinkler System",
    "Fence", "Privacy Fence", "Shed", "Workshop", "Greenhouse", "Playground",
    "Outdoor Kitchen", "Fire Pit", "Pergola", "Gazebo", "Storage Building"
  ];

  const appliances = [
    "Dishwasher", "Garbage Disposal", "Refrigerator", "Range/Oven",
    "Microwave", "Washer", "Dryer", "Washer/Dryer Hookups",
    "Water Heater", "HVAC", "Central Air", "Ceiling Fans",
    "Water Softener", "Security System", "Intercom", "Smart Home Features"
  ];

  const communityAmenities = [
    "Fitness Center", "Swimming Pool", "Tennis Court", "Basketball Court",
    "Playground", "Clubhouse", "Business Center", "Conference Room",
    "Party Room", "Game Room", "Movie Theater", "Library", "Sauna",
    "Spa", "Hot Tub", "Barbecue Area", "Picnic Area", "Dog Park",
    "Walking Trails", "Lake Access", "Marina", "Golf Course", "Security",
    "Gated Community", "Concierge", "Valet Parking", "Guest Parking"
  ];

  const utilities = [
    "Electricity", "Gas", "Water", "Sewer", "Internet", "Cable",
    "Trash Collection", "Recycling", "Public Transportation"
  ];

  useEffect(() => {
    // Check authentication
    const token = Cookies.get("jwt_token");
    setIsAuthenticated(!!token);

    // Auto-calculate price per sq ft
    if (formData.price && formData.squareFootage) {
      const pricePerSqFt = (parseFloat(formData.price.replace(/[,$]/g, '')) / parseFloat(formData.squareFootage)).toFixed(2);
      setFormData(prev => ({ ...prev, pricePerSqFt }));
    }
  }, [formData.price, formData.squareFootage]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      if (Array.isArray(formData[name])) {
        setFormData(prev => ({
          ...prev,
          [name]: checked
            ? [...prev[name], value]
            : prev[name].filter(item => item !== value)
        }));
      } else {
        setFormData(prev => ({ ...prev, [name]: checked }));
      }
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = (e, fieldName) => {
    const files = Array.from(e.target.files);
    if (fieldName === 'propertyImages') {
      setFormData(prev => ({
        ...prev,
        propertyImages: [...prev.propertyImages, ...files]
      }));
    } else {
      setFormData(prev => ({ ...prev, [fieldName]: files[0] }));
    }
  };

  const removeFile = (fieldName, index = null) => {
    if (index !== null) {
      setFormData(prev => ({
        ...prev,
        [fieldName]: prev[fieldName].filter((_, i) => i !== index)
      }));
    } else {
      setFormData(prev => ({ ...prev, [fieldName]: null }));
    }
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 7));
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      alert("Please log in to list a property");
      navigate("/loginform");
      return;
    }

    setIsLoading(true);

    try {
      const token = Cookies.get("jwt_token");

      // Calculate bathrooms
      const totalBathrooms = parseFloat(formData.fullBathrooms || 0) + (parseFloat(formData.halfBathrooms || 0) * 0.5);

      const assetData = {
        title: formData.title || `${formData.bedrooms}BR ${formData.propertyType} in ${formData.city}`,
        description: formData.description,
        address: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`,
        asset_type: "REAL_ESTATE",
        total_price: parseFloat(formData.price.replace(/[,$]/g, '')),
        total_shares: Math.floor(parseFloat(formData.price.replace(/[,$]/g, '')) / 100), // Default shares calculation
        property_details: {
          property_type: formData.propertyType,
          bedrooms: parseInt(formData.bedrooms),
          bathrooms: totalBathrooms,
          square_footage: parseInt(formData.squareFootage),
          year_built: parseInt(formData.yearBuilt),
          lot_size: formData.lotSize,
          parking_spaces: parseInt(formData.parkingSpaces || formData.garageSpaces || 0),

          // Architectural details
          stories: formData.stories,
          architectural_style: formData.architecturalStyle,
          construction_type: formData.constructionType,
          roof_type: formData.roofType,
          foundation_type: formData.foundationType,
          basement_finished: formData.basementFinished,
          attic_finished: formData.atticFinished,
          has_fireplace: formData.hasFireplace,
          fireplace_count: parseInt(formData.fireplaceCount || 0),

          // Features and amenities
          property_features: [...formData.interiorFeatures, ...formData.exteriorFeatures],
          appliances: formData.appliances,
          community_amenities: formData.communityAmenities,

          // Additional details
          property_condition: formData.propertyCondition,
          zoning: formData.zoning,
          furnished: formData.furnished,
          utilities: formData.utilities,

          // Financial details
          hoa_fees: parseFloat(formData.hoaFees || 0),
          property_taxes: parseFloat(formData.propertyTaxes || 0),
          estimated_monthly_payment: parseFloat(formData.estimatedMonthlyPayment || 0),
          down_payment_required: parseFloat(formData.downPaymentRequired || 0),
          financing_available: formData.financingAvailable,

          // Neighborhood information
          walk_score: parseInt(formData.walkScore || 0),
          transit_score: parseInt(formData.transitScore || 0),
          bike_score: parseInt(formData.bikeScore || 0),
          nearby_schools: formData.nearbySchools,
          school_district: formData.schoolDistrict,
          noise_level: formData.noiseLevel,
          neighborhood_description: formData.neighborhoodDescription,

          // Listing information
          listing_agent: formData.listingAgent,
          agent_phone: formData.agentPhone,
          agent_email: formData.agentEmail,
          listing_office: formData.listingOffice,
          mls_number: formData.mlsNumber,
          days_on_market: parseInt(formData.daysOnMarket || 0)
        }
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

      if (response.status === 201) {
        alert("Property listed successfully!");
        navigate("/properties");
      }
    } catch (error) {
      console.error("Error creating listing:", error);
      alert("Failed to list property. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="step-indicator">
      {['Basic Info', 'Location', 'Details', 'Features', 'Architecture', 'Media', 'Neighborhood'].map((step, index) => (
        <div key={step} className={`step ${currentStep > index + 1 ? 'completed' : currentStep === index + 1 ? 'active' : ''}`}>
          <div className="step-number">{index + 1}</div>
          <div className="step-label">{step}</div>
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="form-step">
      <h2>Basic Information</h2>

      <div className="form-row">
        <div className="form-group">
          <label>Property Type *</label>
          <select name="propertyType" value={formData.propertyType} onChange={handleInputChange} required>
            <option value="">Select Property Type</option>
            {propertyTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Listing Type</label>
          <select name="listingType" value={formData.listingType} onChange={handleInputChange}>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
            <option value="lease">For Lease</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Property Title *</label>
        <input
          type="text"
          name="title"
          placeholder="e.g., Beautiful 3BR Colonial in Quiet Neighborhood"
          value={formData.title}
          onChange={handleInputChange}
          required
        />
        <small className="form-hint">If left blank, we'll generate a title based on your property details</small>
      </div>

      <div className="form-group">
        <label>Description *</label>
        <textarea
          name="description"
          rows="6"
          placeholder="Describe your property's best features, neighborhood highlights, and what makes it special..."
          value={formData.description}
          onChange={handleInputChange}
          required
        />
        <small className="form-hint">Be descriptive - include unique features, recent updates, and neighborhood perks</small>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="form-step">
      <h2>Location</h2>

      <div className="form-group">
        <label>Street Address *</label>
        <input
          type="text"
          name="address"
          placeholder="123 Main Street"
          value={formData.address}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>City *</label>
          <input
            type="text"
            name="city"
            placeholder="New York"
            value={formData.city}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>State *</label>
          <input
            type="text"
            name="state"
            placeholder="NY"
            value={formData.state}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>ZIP Code *</label>
          <input
            type="text"
            name="zipCode"
            placeholder="10001"
            value={formData.zipCode}
            onChange={handleInputChange}
            required
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="form-step">
      <h2>Property Details</h2>

      <div className="form-row">
        <div className="form-group">
          <label>Bedrooms</label>
          <input
            type="number"
            name="bedrooms"
            min="0"
            step="1"
            placeholder="3"
            value={formData.bedrooms}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Full Bathrooms</label>
          <input
            type="number"
            name="fullBathrooms"
            min="0"
            step="1"
            placeholder="2"
            value={formData.fullBathrooms}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Half Bathrooms</label>
          <input
            type="number"
            name="halfBathrooms"
            min="0"
            step="1"
            placeholder="1"
            value={formData.halfBathrooms}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Square Footage</label>
          <input
            type="number"
            name="squareFootage"
            placeholder="2000"
            value={formData.squareFootage}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Lot Size</label>
          <input
            type="text"
            name="lotSize"
            placeholder="0.25 acres"
            value={formData.lotSize}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Year Built</label>
          <input
            type="number"
            name="yearBuilt"
            min="1800"
            max={new Date().getFullYear()}
            placeholder="2020"
            value={formData.yearBuilt}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Garage Spaces</label>
          <input
            type="number"
            name="garageSpaces"
            min="0"
            placeholder="2"
            value={formData.garageSpaces}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Additional Parking</label>
          <input
            type="number"
            name="parkingSpaces"
            min="0"
            placeholder="0"
            value={formData.parkingSpaces}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Property Condition</label>
          <select name="propertyCondition" value={formData.propertyCondition} onChange={handleInputChange}>
            <option value="">Select Condition</option>
            <option value="excellent">Excellent</option>
            <option value="very-good">Very Good</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="needs-work">Needs Work</option>
          </select>
        </div>
      </div>

      <div className="form-section">
        <h3>Pricing Information</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Price *</label>
            <div className="input-with-prefix">
              <span>$</span>
              <input
                type="text"
                name="price"
                placeholder="500,000"
                value={formData.price}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^\d,]/g, '');
                  handleInputChange({ target: { name: 'price', value } });
                }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Price per Sq Ft</label>
            <input
              type="text"
              name="pricePerSqFt"
              value={formData.pricePerSqFt}
              readOnly
              placeholder="Auto-calculated"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>HOA Fees (Monthly)</label>
            <div className="input-with-prefix">
              <span>$</span>
              <input
                type="number"
                name="hoaFees"
                placeholder="150"
                value={formData.hoaFees}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Property Taxes (Yearly)</label>
            <div className="input-with-prefix">
              <span>$</span>
              <input
                type="number"
                name="propertyTaxes"
                placeholder="6000"
                value={formData.propertyTaxes}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="form-step">
      <h2>Features & Amenities</h2>

      <div className="features-section">
        <div className="feature-category">
          <h3>Interior Features</h3>
          <div className="checkbox-grid">
            {interiorFeatures.map(feature => (
              <label key={feature} className="checkbox-item">
                <input
                  type="checkbox"
                  name="interiorFeatures"
                  value={feature}
                  checked={formData.interiorFeatures.includes(feature)}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                {feature}
              </label>
            ))}
          </div>
        </div>

        <div className="feature-category">
          <h3>Exterior Features</h3>
          <div className="checkbox-grid">
            {exteriorFeatures.map(feature => (
              <label key={feature} className="checkbox-item">
                <input
                  type="checkbox"
                  name="exteriorFeatures"
                  value={feature}
                  checked={formData.exteriorFeatures.includes(feature)}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                {feature}
              </label>
            ))}
          </div>
        </div>

        <div className="feature-category">
          <h3>Appliances Included</h3>
          <div className="checkbox-grid">
            {appliances.map(appliance => (
              <label key={appliance} className="checkbox-item">
                <input
                  type="checkbox"
                  name="appliances"
                  value={appliance}
                  checked={formData.appliances.includes(appliance)}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                {appliance}
              </label>
            ))}
          </div>
        </div>

        <div className="feature-category">
          <h3>Community Amenities</h3>
          <div className="checkbox-grid">
            {communityAmenities.map(amenity => (
              <label key={amenity} className="checkbox-item">
                <input
                  type="checkbox"
                  name="communityAmenities"
                  value={amenity}
                  checked={formData.communityAmenities.includes(amenity)}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                {amenity}
              </label>
            ))}
          </div>
        </div>

        <div className="feature-category">
          <h3>Utilities</h3>
          <div className="checkbox-grid">
            {utilities.map(utility => (
              <label key={utility} className="checkbox-item">
                <input
                  type="checkbox"
                  name="utilities"
                  value={utility}
                  checked={formData.utilities.includes(utility)}
                  onChange={handleInputChange}
                />
                <span className="checkmark"></span>
                {utility}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep5 = () => (
    <div className="form-step">
      <h2>Property Architecture & Financials</h2>

      <div className="form-section">
        <h3>Architectural Details</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Stories</label>
            <select name="stories" value={formData.stories} onChange={handleInputChange}>
              <option value="">Select Stories</option>
              <option value="1">1 Story</option>
              <option value="1.5">1.5 Stories</option>
              <option value="2">2 Stories</option>
              <option value="3">3+ Stories</option>
            </select>
          </div>

          <div className="form-group">
            <label>Architectural Style</label>
            <select name="architecturalStyle" value={formData.architecturalStyle} onChange={handleInputChange}>
              <option value="">Select Style</option>
              <option value="colonial">Colonial</option>
              <option value="contemporary">Contemporary</option>
              <option value="craftsman">Craftsman</option>
              <option value="ranch">Ranch</option>
              <option value="victorian">Victorian</option>
              <option value="modern">Modern</option>
              <option value="traditional">Traditional</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Construction Type</label>
            <select name="constructionType" value={formData.constructionType} onChange={handleInputChange}>
              <option value="">Select Construction</option>
              <option value="brick">Brick</option>
              <option value="vinyl">Vinyl Siding</option>
              <option value="wood">Wood</option>
              <option value="stucco">Stucco</option>
              <option value="stone">Stone</option>
              <option value="concrete">Concrete</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Roof Type</label>
            <select name="roofType" value={formData.roofType} onChange={handleInputChange}>
              <option value="">Select Roof Type</option>
              <option value="shingle">Shingle</option>
              <option value="tile">Tile</option>
              <option value="metal">Metal</option>
              <option value="flat">Flat</option>
              <option value="slate">Slate</option>
            </select>
          </div>

          <div className="form-group">
            <label>Foundation Type</label>
            <select name="foundationType" value={formData.foundationType} onChange={handleInputChange}>
              <option value="">Select Foundation</option>
              <option value="slab">Slab</option>
              <option value="crawl">Crawl Space</option>
              <option value="basement">Basement</option>
              <option value="pier">Pier & Beam</option>
            </select>
          </div>

          <div className="form-group">
            <label>Fireplace Count</label>
            <input
              type="number"
              name="fireplaceCount"
              min="0"
              placeholder="0"
              value={formData.fireplaceCount}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="checkbox-group-inline">
          <label className="checkbox-item">
            <input
              type="checkbox"
              name="basementFinished"
              checked={formData.basementFinished}
              onChange={handleInputChange}
            />
            <span className="checkmark"></span>
            Finished Basement
          </label>
          <label className="checkbox-item">
            <input
              type="checkbox"
              name="atticFinished"
              checked={formData.atticFinished}
              onChange={handleInputChange}
            />
            <span className="checkmark"></span>
            Finished Attic
          </label>
          <label className="checkbox-item">
            <input
              type="checkbox"
              name="hasFireplace"
              checked={formData.hasFireplace}
              onChange={handleInputChange}
            />
            <span className="checkmark"></span>
            Has Fireplace
          </label>
        </div>
      </div>

      <div className="form-section">
        <h3>Financial Information</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Estimated Monthly Payment</label>
            <div className="input-with-prefix">
              <span>$</span>
              <input
                type="number"
                name="estimatedMonthlyPayment"
                placeholder="2500"
                value={formData.estimatedMonthlyPayment}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Down Payment Required</label>
            <div className="input-with-prefix">
              <span>$</span>
              <input
                type="number"
                name="downPaymentRequired"
                placeholder="50000"
                value={formData.downPaymentRequired}
                onChange={handleInputChange}
              />
            </div>
          </div>
        </div>

        <div className="checkbox-group-inline">
          <label className="checkbox-item">
            <input
              type="checkbox"
              name="financingAvailable"
              checked={formData.financingAvailable}
              onChange={handleInputChange}
            />
            <span className="checkmark"></span>
            Financing Available
          </label>
        </div>
      </div>
    </div>
  );

  const renderStep6 = () => (
    <div className="form-step">
      <h2>Media & Documents</h2>

      <div className="media-section">
        <div className="upload-group">
          <h3>Property Photos</h3>
          <div className="file-upload-area">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleFileUpload(e, 'propertyImages')}
              id="property-images"
              style={{ display: 'none' }}
            />
            <label htmlFor="property-images" className="upload-btn">
              <div className="upload-icon">📸</div>
              <div className="upload-text">Click to upload property photos</div>
              <div className="upload-hint">JPG, PNG up to 10MB each</div>
            </label>
          </div>

          {formData.propertyImages.length > 0 && (
            <div className="uploaded-files">
              <h4>Uploaded Images ({formData.propertyImages.length})</h4>
              <div className="file-list">
                {formData.propertyImages.map((file, index) => (
                  <div key={index} className="file-item">
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                    <button
                      type="button"
                      onClick={() => removeFile('propertyImages', index)}
                      className="remove-file"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="upload-group">
          <h3>Property Documents</h3>
          <div className="file-upload-area">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFileUpload(e, 'titleDocument')}
              id="title-document"
              style={{ display: 'none' }}
            />
            <label htmlFor="title-document" className="upload-btn">
              <div className="upload-icon">📄</div>
              <div className="upload-text">Upload Title Document</div>
              <div className="upload-hint">PDF, DOC, DOCX up to 10MB</div>
            </label>
          </div>

          {formData.titleDocument && (
            <div className="uploaded-files">
              <div className="file-item">
                <span className="file-name">{formData.titleDocument.name}</span>
                <span className="file-size">({(formData.titleDocument.size / 1024 / 1024).toFixed(2)} MB)</span>
                <button
                  type="button"
                  onClick={() => removeFile('titleDocument')}
                  className="remove-file"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Virtual Tour URL</label>
          <input
            type="url"
            name="virtualTour"
            placeholder="https://..."
            value={formData.virtualTour}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label>Video Tour URL</label>
          <input
            type="url"
            name="videoTour"
            placeholder="https://youtube.com/..."
            value={formData.videoTour}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="button" onClick={prevStep} className="btn-secondary">
          Previous
        </button>
        <button type="submit" onClick={handleSubmit} className="btn-primary" disabled={isLoading}>
          {isLoading ? 'Listing Property...' : 'List Property'}
        </button>
      </div>
    </div>
  );

  const renderStep7 = () => (
    <div className="form-step">
      <h2>Neighborhood & Listing Information</h2>

      <div className="form-section">
        <h3>Neighborhood Information</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Walk Score</label>
            <input
              type="number"
              name="walkScore"
              min="0"
              max="100"
              placeholder="85"
              value={formData.walkScore}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Transit Score</label>
            <input
              type="number"
              name="transitScore"
              min="0"
              max="100"
              placeholder="75"
              value={formData.transitScore}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Bike Score</label>
            <input
              type="number"
              name="bikeScore"
              min="0"
              max="100"
              placeholder="70"
              value={formData.bikeScore}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Nearby Schools</label>
          <textarea
            name="nearbySchools"
            rows="2"
            placeholder="e.g., Lincoln Elementary (0.5 miles), Jefferson Middle School (1.2 miles), Washington High School (2.1 miles)"
            value={formData.nearbySchools}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>School District</label>
            <input
              type="text"
              name="schoolDistrict"
              placeholder="City School District"
              value={formData.schoolDistrict}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Noise Level</label>
            <select name="noiseLevel" value={formData.noiseLevel} onChange={handleInputChange}>
              <option value="">Select Noise Level</option>
              <option value="quiet">Very Quiet</option>
              <option value="moderate">Moderate</option>
              <option value="busy">Somewhat Busy</option>
              <option value="very-busy">Very Busy</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Neighborhood Description</label>
          <textarea
            name="neighborhoodDescription"
            rows="3"
            placeholder="Describe the neighborhood, local amenities, parks, shopping, dining, etc."
            value={formData.neighborhoodDescription}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Listing Agent Information</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Listing Agent Name</label>
            <input
              type="text"
              name="listingAgent"
              placeholder="John Doe"
              value={formData.listingAgent}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Agent Phone</label>
            <input
              type="tel"
              name="agentPhone"
              placeholder="(555) 123-4567"
              value={formData.agentPhone}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Agent Email</label>
            <input
              type="email"
              name="agentEmail"
              placeholder="agent@realty.com"
              value={formData.agentEmail}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Listing Office</label>
            <input
              type="text"
              name="listingOffice"
              placeholder="Premier Realty"
              value={formData.listingOffice}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>MLS Number</label>
            <input
              type="text"
              name="mlsNumber"
              placeholder="MLS123456"
              value={formData.mlsNumber}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label>Days on Market</label>
            <input
              type="number"
              name="daysOnMarket"
              min="0"
              placeholder="15"
              value={formData.daysOnMarket}
              onChange={handleInputChange}
            />
          </div>
        </div>
      </div>
    </div>
  );


  return (
    <div className="property-listing-form">
      <div className="form-container">
        <div className="form-header">
          <h1>List Your Property</h1>
          <p>Join thousands of property owners showcasing their real estate</p>
        </div>

        {renderStepIndicator()}

        <form onSubmit={handleSubmit} className="multi-step-form">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderStep5()}
          {currentStep === 6 && renderStep6()}
          {currentStep === 7 && renderStep7()}

          {currentStep < 7 && (
            <div className="form-actions">
              {currentStep > 1 && (
                <button type="button" onClick={prevStep} className="btn-secondary">
                  Previous
                </button>
              )}
              <button type="button" onClick={nextStep} className="btn-primary">
                Next Step
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default PropertyListingForm;
