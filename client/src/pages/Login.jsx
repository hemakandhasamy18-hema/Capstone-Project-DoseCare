import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BrandMark,
  IconArrowRight,
} from "../components/Icons";
import { useDoseCare } from "../context/DoseCareContext";
import "../styles/auth.css";

const API_URL = "https://capstone-project-dosecare-1.onrender.com/api/auth/login";

function Login() {
  const navigate = useNavigate();
  const { syncUserFromStorage } = useDoseCare();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { email, password } = formData;

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.token) {
        throw new Error("Login token was not received.");
      }

      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("user");

      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("token", data.token);
      if (data.user) {
        storage.setItem("user", JSON.stringify(data.user));
      }

      syncUserFromStorage();
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend server is offline. Use Demo Workspace below or start the API server."
          : err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = () => {
    localStorage.setItem("token", "dosecare-demo-session");
    localStorage.setItem(
      "user",
      JSON.stringify({
        name: "Ananya Sharma",
        email: "ananya@dosecare.health",
      })
    );
    syncUserFromStorage();
    navigate("/dashboard");
  };

  const handleForgotPassword = () => {
    setError("Password reset link guidance will be sent once email service is configured.");
  };

  return (
    <div className="auth-page">
      <div className="auth-shell auth-shell--single">
        <div className="auth-card">
          <div className="auth-compact-brand">
            <BrandMark size={42} />
            <span className="auth-compact-brand-name">
              Dose<span>Care</span>
            </span>
            <p className="auth-compact-brand-tagline">
              Every Dose Matters, Every Life Counts
            </p>
          </div>

          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">
            Sign in to continue managing your daily health routine.
          </p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="forgot-link"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="auth-demo-divider">or preview instantly</div>

          <button
            type="button"
            className="auth-demo-btn"
            onClick={handleDemoAccess}
          >
            <span>Open Demo Health Workspace</span>
            <IconArrowRight size={16} />
          </button>

          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
