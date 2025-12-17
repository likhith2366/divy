import { useState } from "react";
import "./Register.css";
import { Link } from "react-router-dom";
// import { registerUser } from "api";
import axios from "axios";
import { API_BASE_URL } from "../../config";

// Register Component
const Register = () => {
  const [responseMessage, setResponseMessage] = useState("");

  // Register useState
  const [form, setForm] = useState({
    // firstName: '',
    // lastName: '',
    username: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    // idImg: null,
    // profilePic: null
  });

  // console.log(form)

  // Updating of form
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handles form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password validation
    if (form.password !== form.confirm) {
      alert("Passwords do not match.");
      return;
    }

    // POST Request

    try {
      const response = await axios.post(`${API_BASE_URL}/users/create`, form);
      setResponseMessage("Data submitted successfully!");
      // console.log(response.data); // Log the response from Django

      if (response.status === 201) {
        alert("You are registered!");
      }
    } catch (error) {
      setResponseMessage("Error submitting data.");
      console.log("Error:", error);

      // Show specific error message from backend
      const errorMessage =
        error.response?.data?.error ||
        "Cannot register. Either invalid information (username, email, and/or phone), or a user with same information could already exist";

      alert(errorMessage);
    }

    // on success navigate to dashboard (landing for now)
    // navigate('/landingpage');
  };

  return (
    <div className="rwrapper">
      <form onSubmit={handleSubmit}>
        {/* Sign Up Field */}
        <h1>Register</h1>
        {/* <div className="r-input">
                    <input
                        name="firstName"
                        type="text"
                        placeholder="First Name"
                        value={form.firstName}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="r-input">
                    <input
                        name="lastName"
                        type="text"
                        placeholder="Last Name"
                        value={form.lastName}
                        onChange={handleChange}
                        required
                    />
                </div> */}
        <div className="r-input">
          <input
            name="username"
            type="text"
            id="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            required
          />
        </div>
        <div className="r-input">
          <input
            name="email"
            type="email"
            id="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="r-input">
          <input
            name="phone"
            type="phone"
            id="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </div>

        {/* Create Password */}
        <div className="r-input">
          <input
            name="password"
            type="password"
            id="password"
            placeholder="Create Password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <i className="bi bi-lock-fill"></i>
        </div>
        {/* Retype */}
        <div className="r-input">
          <input
            name="confirm"
            type="password"
            id="confirm"
            placeholder="Retype Password"
            value={form.confirm}
            onChange={handleChange}
            required
          />
        </div>

        {/* Upload ID  image - Required*/}
        {/* <div className="uploads">
                    <label htmlFor="idImg" id='uploadImg' >Upload ID*</label>
                    <input
                        id="idImg"
                        name="idImg"
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={handleChange}
                        required
                    />
                </div> */}

        {/* Profile Picture – Optional */}
        {/* <div className="uploads">
                    <label htmlFor="profile-pic">Profile Picture (Optional)</label>
                    <input
                        id="profile-pic"
                        name="profile"
                        type="file"
                        accept=".jpg,.jpeg,.svg,.png,.pdf"
                        onChange={handleChange}
                    />
                </div> */}
        {/* Error */}
        {responseMessage && <p className="error">{responseMessage}</p>}
        {/* Submit  */}
        <button type="submit">Create Account</button>

        {/* Register Link */}
        <div className="register-link">
          <Link to="/loginform">Already have an account?</Link>
        </div>
      </form>
    </div>
  );
};

export default Register;
