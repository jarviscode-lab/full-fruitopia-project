import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, cartCount } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-name">Fruitopia</span>
      </Link>

      <div className="navbar-links">
        <Link to="/shop" className="nav-link">Shop</Link>

        {user ? (
          <>
            <Link to="/cart" className="nav-link cart-link">
              Cart
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
            <span className="nav-username">Hi, {user.username}</span>
            <button className="nav-btn outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-btn outline">Login</Link>
            <Link to="/signup" className="nav-btn filled">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
