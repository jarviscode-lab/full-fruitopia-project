import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api";
import "./Auth.css";

const Signup = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "", phone: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const data = await signup(form);
      if (data.message) {
        setMessage(data.message);
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch {
      setError("Network error. Is the Flask server running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Join Fruitopia today</p>

        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-success">{message}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="field-label">Username</label>
          <input
            type="text"
            name="username"
            className="field-input"
            placeholder="Your name"
            value={form.username}
            onChange={handleChange}
            required
          />

          <label className="field-label">Email</label>
          <input
            type="email"
            name="email"
            className="field-input"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label className="field-label">Password</label>
          <input
            type="password"
            name="password"
            className="field-input"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <label className="field-label">Phone (for M-Pesa)</label>
          <input
            type="tel"
            name="phone"
            className="field-input"
            placeholder="e.g. 0712345678"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
