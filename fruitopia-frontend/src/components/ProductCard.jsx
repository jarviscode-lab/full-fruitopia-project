import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { addToCart, imageUrl } from "../api";
import "./ProductCard.css";

const ProductCard = ({ product }) => {
  const { user, refreshCart } = useApp();
  const navigate = useNavigate();

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    await addToCart({ user_id: user.user_id, product_id: product.product_id });
    await refreshCart();
  };

  const tag = product.category === "juice" ? "Juice" : "Fruit";

  return (
    <div className="product-card">
      <div className="product-img-wrap">
        <img
          src={imageUrl(product.product_photo)}
          alt={product.product_name}
          className="product-img"
          onError={(e) => { e.target.src = "/placeholder.png"; }}
        />
        <span className="product-tag">{tag}</span>
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.product_name}</h3>
        <p className="product-desc">{product.product_description}</p>
        <div className="product-footer">
          <span className="product-price">KSh {Number(product.product_cost).toLocaleString()}</span>
          <button className="add-cart-btn" onClick={handleAddToCart}>Add to Cart</button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
