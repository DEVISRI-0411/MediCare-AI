
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiRequest from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/patients/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      // Verify that the backend returned an access token
      if (!data || !data.access_token) {
        throw new Error("Login successful, but access token was not received.");
      }

      // Clear previous login information
      localStorage.removeItem("access_token");
      sessionStorage.removeItem("access_token");
      localStorage.removeItem("patient");
      sessionStorage.removeItem("patient");

      // Select storage based on Remember Me
      const storage = rememberMe ? localStorage : sessionStorage;

      // Save authentication information
      storage.setItem("access_token", data.access_token);
      storage.setItem("patient", JSON.stringify(data.patient));

      // Verify that the token was saved
      const savedToken = storage.getItem("access_token");

      if (!savedToken) {
        throw new Error("Authentication token could not be saved.");
      }

      // Navigate only after successful token storage
      navigate("/dashboard");

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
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
          <h2>Healthcare made simpler, smarter and closer.</h2>
          <p>
            Take control of your health with intelligent healthcare
            management, medical insights and personalized care.
          </p>
        </div>

        <div className="brand-footer">
          Intelligent Care. Healthier Tomorrow.
        </div>
      </div>

      <div className="login-form-section">
        <div className="login-form-container">
          <div className="mobile-brand">
            <span>✚</span> MediCare AI
          </div>

          <p className="welcome-label">WELCOME BACK</p>
          <h2>Sign in to your account</h2>

          <p className="form-description">
            Enter your details to access your healthcare dashboard.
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

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-label-row">
              <label htmlFor="password">Password</label>
              <a href="#forgot-password">Forgot password?</a>
            </div>

            <div className="password-input">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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

            <label className="remember-option">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="register-link">
            Don't have an account? <a href="/register">Create account</a>
          </p>

          <p className="security-note">
            Your health information deserves secure protection.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
