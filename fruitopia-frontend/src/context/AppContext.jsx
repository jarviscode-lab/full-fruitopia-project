import { createContext, useContext, useState, useEffect } from "react";

const AppContext = createContext(null);

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fruitopia_user")) || null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fruitopia_cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("fruitopia_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("fruitopia_user");
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("fruitopia_cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = async (productData) => {
    if (!user) throw new Error("Please sign in to add items to your cart.");
    if (!productData?.product_id) throw new Error("Product ID is required");

    setCart((prevCart) => {
      const existing = prevCart.find(item => item.product_id === productData.product_id);
      if (existing) {
        return prevCart.map(item =>
          item.product_id === productData.product_id
            ? { ...item, quantity: Number(item.quantity) + 1 }
            : item
        );
      } else {
        return [...prevCart, { ...productData, quantity: 1 }];
      }
    });

    return { message: "Item added successfully", success: true };
  };

  const removeFromCart = (product_id) => {
    setCart(prev => prev.filter(item => item.product_id !== product_id));
  };

  const clearCart = () => setCart([]);

  // TEMPORARY: Make "john" an admin for testing
  const isAdmin = () => {
    if (!user) return false;
    return user.username === "john" || 
           user.email?.includes("john") ||
           user.role === "admin";
  };

  const cartCount = cart.reduce((total, item) => total + (item.quantity || 0), 0);
  return (
    <AppContext.Provider
      value={{
        user,
        login: setUser,
        logout: () => {
          setUser(null);
          setCart([]);
          localStorage.removeItem("fruitopia_cart");
        },
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        isAdmin,
        cartCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be inside AppProvider");
  return ctx;
};

export { AppProvider, useApp };