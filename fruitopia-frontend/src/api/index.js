// Base URL — change this to your Flask server address
const BASE_URL = "http://gavi.alwaysdata.net";

// Helper: build FormData from a plain object
const toFormData = (obj) => {
  const fd = new FormData();
  Object.entries(obj).forEach(([k, v]) => v !== undefined && fd.append(k, v));
  return fd;
};

// Auth 

export const signup = async ({ username, email, password, phone }) => {
  const res = await fetch(`${BASE_URL}/api/signup`, {
    method: "POST",
    body: toFormData({ username, email, password, phone }),
  });
  return res.json();
};

export const loginUser = async ({ email, password }) => {
  const res = await fetch(`${BASE_URL}/api/login`, {
    method: "POST",
    body: toFormData({ email, password }),
  });
  return res.json();
};

// Products 

export const getProducts = async () => {
  const res = await fetch(`${BASE_URL}/api/getproductsdetails`);
  return res.json();
};

export const getProduct = async (id) => {
  const res = await fetch(`${BASE_URL}/api/product/${id}`);
  return res.json();
};

export const addProduct = async ({
  product_name,
  product_description,
  product_cost,
  product_photo,
}) => {
  const fd = toFormData({ product_name, product_description, product_cost });
  fd.append("product_photo", product_photo);
  const res = await fetch(`${BASE_URL}/api/addproducts`, {
    method: "POST",
    body: fd,
  });
  return res.json();
};

// Cart

export const addToCart = async ({ user_id, product_id, quantity = 1 }) => {
  const fd = toFormData({ user_id, product_id, quantity });

  const res = await fetch(`${BASE_URL}/api/add_to_cart`, {
    method: "POST",
    body: fd,
  });

  // Important: Check if response is ok before parsing
  if (!res.ok) {
    const text = await res.text();
    console.error("Add to cart failed with status:", res.status, text);
    throw new Error(`Server error: ${res.status}`);
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON:", text);
    throw new Error("Invalid response from server");
  }
};

export const getCart = async (user_id) => {
  if (!user_id) throw new Error("User ID is required");

  const res = await fetch(`${BASE_URL}/api/get_cart?user_id=${user_id}`);
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch cart: ${res.status}`);
  }
  
  const data = await res.json();
  return Array.isArray(data) ? data : [];
};

export const removeFromCart = async (cart_id) => {
  const fd = toFormData({ cart_id });
  const res = await fetch(`${BASE_URL}/api/remove_from_cart`, {
    method: "POST",
    body: fd,
  });
  return res.json();
};

export const clearCart = async (user_id) => {
  const fd = toFormData({ user_id });
  const res = await fetch(`${BASE_URL}/api/clear_cart`, {
    method: "POST",
    body: fd,
  });
  return res.json();
};

// Payment

export const mpesaPayment = async ({ amount, phone }) => {
  const res = await fetch(`${BASE_URL}/api/mpesa_payment`, {
    method: "POST",
    body: toFormData({ amount, phone }),
  });
  return res.json();
};

// Image helper

export const imageUrl = (filename) => `${BASE_URL}/static/images/${filename}`;
