import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addProduct } from "../api";
import { useApp } from "../context/AppContext";
import "./Admin.css";

const Admin = () => {
  const [form, setForm] = useState({
    product_name: "",
    product_description: "",
    product_cost: "",
  });
  const [photo, setPhoto] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, isAdmin } = useApp();
  const navigate = useNavigate();

  // Debug info
  useEffect(() => {
    console.log("Current User:", user);
    console.log("Is Admin?", isAdmin());
  }, [user, isAdmin]);

  useEffect(() => {
    if (!user) {
      navigate("/signin");
    } else if (!isAdmin()) {
      navigate("/shop");
    }
  }, [user, navigate, isAdmin]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

    const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photo) {
      setError("Please select a product photo.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const data = await addProduct({ 
        ...form, 
        product_photo: photo 
      });

      setMessage("Product added successfully!");
      
      // Reset form
      setForm({
        product_name: "",
        product_description: "",
        product_cost: "",
      });
      setPhoto(null);
      document.getElementById("photo-input").value = "";
      
    } catch (err) {
      console.error("Add product error:", err);
      
      if (err.message?.includes("500") || err.message?.includes("<!doctype")) {
        setError("Server Error: Something went wrong on the backend. Check your Flask server.");
      } else {
        setError(err.message || "Failed to add product. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user || !isAdmin()) {
    return <div className="shop-state">Redirecting...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-card">
        <h1 className="admin-title">Admin Dashboard</h1>
        <p className="admin-sub">Add new products with images</p>

        {message && <div className="admin-success">{message}</div>}
        {error && <div className="admin-error">{error}</div>}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="field-group">
            <label className="field-label">Product Name</label>
            <input type="text" name="product_name" className="field-input" value={form.product_name} onChange={handleChange} required />
          </div>

          <div className="field-group">
            <label className="field-label">Description</label>
            <textarea name="product_description" className="field-input field-textarea" value={form.product_description} onChange={handleChange} required rows={3} />
          </div>

          <div className="field-group">
            <label className="field-label">Price (KSh)</label>
            <input type="number" name="product_cost" className="field-input" value={form.product_cost} onChange={handleChange} required min="1" />
          </div>

          <div className="field-group">
            <label className="field-label">Product Photo</label>
            <input id="photo-input" type="file" className="field-input" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} required />
            {photo && <p className="photo-name">Selected: {photo.name}</p>}
          </div>

          <button type="submit" className="admin-btn" disabled={loading}>
            {loading ? "Adding..." : "Add Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Admin;