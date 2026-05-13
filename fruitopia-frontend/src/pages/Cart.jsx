import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { mpesaPayment, imageUrl } from "../api";   // Only keep mpesaPayment
import "./Cart.css";

const Cart = () => {
  const { 
    user, 
    cart, 
    cartLoading, 
    removeFromCart, 
    clearCart 
  } = useApp();

  const navigate = useNavigate();
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState("");
  const [payError, setPayError] = useState("");
  const [phone, setPhone] = useState(user?.phone || "");

  // Refresh phone number when user changes
  useEffect(() => {
    if (user?.phone) {
      setPhone(user.phone);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="cart-empty-page">
        <p>Please <Link to="/login">sign in</Link> to view your cart.</p>
      </div>
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.product_cost || 0) * Number(item.quantity || 0),
    0
  );

  const handleRemove = (product_id) => {
    if (!product_id) return;
    removeFromCart(product_id);
  };

  const handlePayment = async () => {
    if (cart.length === 0) return;
    if (!phone) {
      setPayError("Enter your M-Pesa phone number.");
      return;
    }

    setPayError("");
    setPaying(true);
    setPayMsg("");

    try {
      const data = await mpesaPayment({ amount: total, phone });
      
      setPayMsg(data.message || "Payment initiated successfully!");

      // Clear cart after payment request
      clearCart();

    } catch (err) {
      console.error(err);
      setPayError("Payment request failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  if (cartLoading) {
    return <div className="cart-state">Loading your cart...</div>;
  }

  if (cart.length === 0 && !payMsg) {
    return (
      <div className="cart-empty-page">
        <h2>Your cart is empty</h2>
        <p>Add some fruits or juices to get started!</p>
        <Link to="/shop" className="cart-shop-btn">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h1 className="cart-title">Your Cart</h1>

      {payMsg && (
        <div className="pay-success">
          {payMsg}
          <div style={{ marginTop: "1rem" }}>
            <Link to="/shop" className="cart-shop-btn">Continue Shopping</Link>
          </div>
        </div>
      )}

      {!payMsg && (
        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items">
            {cart.map((item) => (
              <div key={item.product_id} className="cart-item">
                <img
                  src={imageUrl(item.product_photo)}
                  alt={item.product_name}
                  className="cart-item-img"
                  onError={(e) => { 
                    e.target.onerror = null;
                    e.target.src = "/placeholder.png"; }}
                />
                <div className="cart-item-info">
                  <p className="cart-item-name">{item.product_name}</p>
                  <p className="cart-item-desc">{item.product_description}</p>
                  <p className="cart-item-meta">
                    Quantity: {item.quantity} &nbsp;&middot;&nbsp;
                    <span className="cart-item-price">
                      KSh {(Number(item.product_cost || 0) * Number(item.quantity || 0)).toLocaleString()}
                    </span>
                  </p>
                </div>
                <button 
                  className="remove-btn" 
                  onClick={() => handleRemove(item.product_id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="cart-summary">
            <h2 className="summary-title">Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal ({cart.length} item{cart.length > 1 ? "s" : ""})</span>
              <span>KSh {total.toLocaleString()}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>KSh {total.toLocaleString()}</span>
            </div>

            <div className="mpesa-section">
              <label className="field-label">M-Pesa Phone Number</label>
              <input
                type="tel"
                className="phone-input"
                placeholder="start with 254 712345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {payError && <p className="pay-error">{payError}</p>}
              <button 
                className="pay-btn" 
                onClick={handlePayment} 
                disabled={paying || cart.length === 0}
              >
                {paying ? "Sending prompt..." : "Pay with M-Pesa"}
              </button>
              <p className="mpesa-note">
                You will receive an M-Pesa STK push on your phone. Enter your PIN to complete payment.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;