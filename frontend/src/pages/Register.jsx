
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    date_of_birth: "",
    phone_number: "",
    gender: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    const patientData = {
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      date_of_birth: formData.date_of_birth,
      phone: formData.phone_number.trim(),
      gender: formData.gender,
    };

    try {
      await apiRequest("/patients/register", {
        method: "POST",
        body: JSON.stringify(patientData),
      });

      setSuccess("Your account has been created successfully!");

      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="brand-logo">✚</div>

        <h1>
          MediCare <span>AI</span>
        </h1>

        <p>Your Health, Our Priority</p>

        <div className="brand-message">
          <h2>Begin your journey towards better health.</h2>
          <p>
            Create your account and bring your healthcare
            information, appointments and medical insights
            together in one place.
          </p>
        </div>

        <div className="brand-footer">
          Intelligent Care. Healthier Tomorrow.
        </div>
      </div>

      <div className="login-form-section register-section">
        <div className="login-form-container register-container">
          <div className="mobile-brand">
            <span>✚</span> MediCare AI
          </div>

          <p className="welcome-label">GET STARTED</p>

          <h2>Create your account</h2>

          <p className="form-description">
            Enter your personal details to get started with MediCare AI.
          </p>

          {error && (
            <div
              role="alert"
              style={{
                color: "#b42318",
                background: "#fef3f2",
                padding: "12px",
                borderRadius: "6px",
                marginBottom: "16px",
              }}
            >
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              style={{
                color: "#067647",
                background: "#ecfdf3",
                padding: "12px",
                borderRadius: "6px",
                marginBottom: "16px",
              }}
            >
              {success} Redirecting to login...
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="full_name">Full name</label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
              minLength={2}
              required
            />

            <label htmlFor="register-email">Email address</label>
            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="register-password">Password</label>

            <div className="password-input">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <label htmlFor="date_of_birth">Date of birth</label>
            <input
              id="date_of_birth"
              name="date_of_birth"
              type="date"
              value={formData.date_of_birth}
              onChange={handleChange}
              required
            />

            <label htmlFor="phone_number">Phone number</label>
            <input
              id="phone_number"
              name="phone_number"
              type="tel"
              placeholder="Enter your phone number"
              value={formData.phone_number}
              onChange={handleChange}
              maxLength={15}
              pattern="[0-9+\-\s()]{7,15}"
              title="Enter a valid phone number (7–15 characters)"
              required
            />

            <label htmlFor="gender">Gender</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>

            <button
              type="submit"
              className="login-button"
              disabled={loading || Boolean(success)}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="register-link">
            Already have an account? <a href="/">Sign in</a>
          </p>

          <p className="security-note">
            Your health information deserves secure protection.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
