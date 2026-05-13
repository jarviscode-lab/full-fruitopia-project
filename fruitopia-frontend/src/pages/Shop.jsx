import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts, imageUrl } from "../api";
import { useApp } from "../context/AppContext";
import "./Shop.css";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [addingId, setAddingId] = useState(null);

  const category = searchParams.get("category") || "all";
  const { addToCart: addToCartContext, user } = useApp();

  const [imageErrors, setImageErrors] = useState(new Set());

  useEffect(() => {
    setLoading(true);
    getProducts()
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load products. Please try again later.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchCategory = category === "all" || p.category === category;
    const matchSearch = p.product_name?.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleImageError = useCallback((productId) => {
    setImageErrors((prev) => new Set(prev).add(productId));
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) {
      alert("Please sign in to add items to your cart");
      return;
    }

    setAddingId(product.product_id);
    try {
      const result = await addToCartContext(product);
      if (result?.success || result?.message) {
        alert(`${product.product_name} added to cart!`);
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to add to cart");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="shop-page">
      <div className="shop-header">
        <h1 className="shop-title">Our Products</h1>

        <div className="shop-controls">
          <input
            className="shop-search"
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && <div className="shop-state">Loading products...</div>}
      {error && <div className="shop-state error">{error}</div>}

      {!loading && !error && (
        <>
          <p className="results-count">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>

          {filteredProducts.length === 0 ? (
            <div className="shop-state">No products found.</div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => {
                const hasError = imageErrors.has(product.product_id);
                const imgSrc = hasError ? "/placeholder.png" : imageUrl(product.product_photo);

                return (
                  <div key={product.product_id} className="product-card">
                    <div className="product-image-container">
                      <img
                        src={imgSrc}
                        alt={product.product_name}
                        className="product-image"
                        onError={() => handleImageError(product.product_id)}
                        loading="lazy"
                      />
                    </div>

                    <div className="product-info">
                      <h3 className="product-name">{product.product_name}</h3>
                      <p className="product-description">{product.product_description}</p>

                      <div className="product-price-row">
                        <span className="product-price">
                          KSh {parseFloat(product.product_cost || 0).toLocaleString()}
                        </span>
                      </div>

                      <button
                        className="add-to-cart-btn"
                        onClick={() => handleAddToCart(product)}
                        disabled={addingId === product.product_id}
                      >
                        {addingId === product.product_id ? "Adding..." : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Shop;