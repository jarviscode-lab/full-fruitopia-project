# Farasi SokoGarden

A full-stack fruits and juices e-commerce web application built with React (Vite) and Flask.

---

## Project Structure

```
farasi-project/
├── farasi-backend/          Flask backend
│   ├── app.py               All API endpoints
│   ├── requirements.txt     Python dependencies
│   └── static/
│       └── images/          Uploaded product images (auto-created)
│
└── farasi-frontend/         React frontend (Vite)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── App.css
        ├── main.jsx
        ├── api/
        │   └── index.js         All fetch calls to Flask
        ├── context/
        │   └── AppContext.jsx   Global user + cart state
        ├── components/
        │   ├── Navbar.jsx / .css
        │   └── ProductCard.jsx / .css
        └── pages/
            ├── Home.jsx / .css
            ├── Shop.jsx / .css
            ├── Login.jsx
            ├── Signup.jsx
            ├── Cart.jsx / .css
            ├── Admin.jsx / .css
            └── Auth.css
```

---

## Setup & Running

### 1. Backend (Flask)

```bash
cd farasi-backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
```

### 2. Frontend (React + Vite)

```bash
cd farasi-frontend
npm install

# Either command works:
npm run dev
# or
npm start

# Runs on http://localhost:3000
```

---

## Database

Create a MySQL database named `farasisokogarden` with the following tables:

```sql
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100),
    email VARCHAR(100),
    password VARCHAR(255),
    phone VARCHAR(20)
);

CREATE TABLE product_details (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100),
    product_description TEXT,
    product_cost DECIMAL(10,2),
    product_photo VARCHAR(255),
    category VARCHAR(20) DEFAULT 'fruit'
);

CREATE TABLE cart (
    cart_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    product_id INT,
    quantity INT DEFAULT 1
);
```

---

## Testing with Insomnia

All POST endpoints accept **Form Data** (multipart/form-data).
In Insomnia: set Body to **Multipart Form** and add the fields listed below.

| Method | Endpoint | Form Fields |
|--------|----------|-------------|
| POST | `/api/signup` | `username`, `email`, `password`, `phone` |
| POST | `/api/signin` | `email`, `password` |
| POST | `/api/addproducts` | `product_name`, `product_description`, `product_cost`, `category`, `product_photo` (File) |
| GET  | `/api/getproductsdetails` | None |
| GET  | `/api/product/<id>` | None |
| POST | `/api/add_to_cart` | `user_id`, `product_id`, `quantity` |
| GET  | `/api/get_cart/<user_id>` | None |
| DELETE | `/api/remove_from_cart/<cart_id>` | None |
| DELETE | `/api/clear_cart/<user_id>` | None |
| POST | `/api/mpesa_payment` | `amount`, `phone` |

---

## Pages

| URL | Page | Login Required |
|-----|------|----------------|
| `/` | Home / landing | No |
| `/shop` | Product grid with category filter | No |
| `/login` | Sign in | No |
| `/signup` | Create account | No |
| `/cart` | Cart and M-Pesa checkout | Yes |
| `/admin` | Add new products | No |

---

## Notes

- Product images are served from `farasi-backend/static/images/`
- The Vite dev server proxies `/api` and `/static` requests to Flask automatically
- User session is stored in `localStorage` and survives page refresh
- M-Pesa integration uses the Safaricom sandbox — replace credentials for production
