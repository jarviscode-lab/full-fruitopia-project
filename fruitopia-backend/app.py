# Flask Backend

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pymysql
import os
import requests
import datetime
import base64
from requests.auth import HTTPBasicAuth

# Initialize app
app = Flask(__name__)

# Allow API to be used with server
CORS(app, origins=["http://localhost:3000", "http://localhost:5173","https://gavi.alwaysdata.net"])

# Store uploaded product images in static/images
app.config["UPLOAD_FOLDER"] = "static/images"
def serve_product_image(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

# Auth Endpoints

# POST /api/signup
@app.route("/api/signup", methods=["POST"])
def signup():
    username = request.form["username"]
    email = request.form["email"]
    password = request.form["password"]
    phone = request.form["phone"]

    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor()

    sql = "INSERT INTO users(username, password, email, phone) VALUES(%s, %s, %s, %s)"
    data = (username, password, email, phone)
    cursor.execute(sql, data)
    connection.commit()

    return jsonify({"message": "Thank you for joining"})


# POST /api/login
@app.route("/api/login", methods=["POST"])
def signin():
    email = request.form["email"]
    password = request.form["password"]

    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor(pymysql.cursors.DictCursor)

    sql = "SELECT * FROM users WHERE email=%s AND password=%s"
    data = (email, password)
    cursor.execute(sql, data)

    if cursor.rowcount == 0:
        return jsonify({"message": "Login failed"})
    else:
        user = cursor.fetchone()
        return jsonify({"message": "Login successful", "user": user})


# Product Endpoints 

# POST /api/addproducts
@app.route("/api/addproducts", methods=["POST"])
def addproduct():
    product_name = request.form["product_name"]
    product_description = request.form["product_description"]
    product_cost = request.form["product_cost"]
    product_photo = request.files["product_photo"]

    filename = product_photo.filename
    photopath = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    product_photo.save(photopath)

    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor()

    sql = "INSERT INTO product_details(product_name, product_description, product_cost, product_photo) VALUES(%s, %s, %s, %s)"
    data = (product_name, product_description, product_cost, filename)
    cursor.execute(sql, data)
    connection.commit()

    return jsonify({"message": "Product added successfully"})


# GET /api/getproductsdetails
@app.route("/api/getproductsdetails")
def getproductdetails():
    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor(pymysql.cursors.DictCursor)
    cursor.execute("SELECT * FROM product_details")
    productdetails = cursor.fetchall()

    return jsonify(list(productdetails))


# GET /api/product/<product_id>
# getting details of a single product for the product details page
@app.route("/api/product/<int:product_id>")
def get_product(product_id):
    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor(pymysql.cursors.DictCursor)
    cursor.execute("SELECT * FROM product_details WHERE product_id = %s", (product_id,))
    product = cursor.fetchone()

    return jsonify(product)


# Cart Endpoints

# POST /api/add_to_cart

@app.route("/api/add_to_cart", methods=["POST"])
def add_to_cart():
    user_id = request.form["user_id"]
    product_id = request.form["product_id"]
    quantity = request.form.get("quantity", 1)

    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor()
    sql = "INSERT INTO cart(user_id, product_id, quantity) VALUES(%s, %s, %s)"
    data = (user_id, product_id, quantity)
    cursor.execute(sql, data)
    connection.commit()

    return jsonify({"message": "Added to cart successfully"})
            


# GET /api/get_cart/<user_id>
@app.route("/api/get_cart/<int:user_id>")
def get_cart(user_id):
    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor(pymysql.cursors.DictCursor)

    sql = """
    SELECT 
        cart.cart_id,
        cart.quantity,
        product_details.product_id,
        product_details.product_name,
        product_details.product_description,
        product_details.product_cost,
        product_details.product_photo
    FROM cart
    INNER JOIN product_details
    ON cart.product_id = product_details.product_id
    WHERE cart.user_id = %s
    """
    cursor.execute(sql, (user_id,))
    items = cursor.fetchall()

    return jsonify(list(items))


# DELETE /api/remove_from_cart/<cart_id>
@app.route("/api/remove_from_cart/<int:cart_id>", methods=["DELETE"])
def remove_from_cart(cart_id):
    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor()
    cursor.execute("DELETE FROM cart WHERE cart_id = %s", (cart_id,))
    connection.commit()

    return jsonify({"message": "Item removed from cart"})


# DELETE /api/clear_cart/<user_id>
@app.route("/api/clear_cart/<int:user_id>", methods=["DELETE"])
def clear_cart(user_id):
    connection = pymysql.connect(
        user="gavi",
        host="mysql-gavi.alwaysdata.net",
        password="modcom1234",
        database="gavi_sokogarden"
    )
    cursor = connection.cursor()
    cursor.execute("DELETE FROM cart WHERE user_id = %s", (user_id,))
    connection.commit()

    return jsonify({"message": "Cart cleared"})


# Payment Endpoint 

# POST /api/mpesa_payment
@app.route("/api/mpesa_payment", methods=["POST"])
def mpesa_payment():
    amount = request.form["amount"]
    phone = request.form["phone"]

    # CLEAN THE PHONE NUMBER: Remove '+' if it exists
    if phone.startswith('+'):
        phone = phone.replace('+', '')

    consumer_key = "GTWADFxIpUfDoNikNGqq1C3023evM6UH"
    consumer_secret = "amFbAoUByPV2rM5A"

    api_URL = "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials"
    response = requests.get(api_URL, auth=HTTPBasicAuth(consumer_key, consumer_secret))
    data = response.json()

    access_token = "Bearer " + data["access_token"]

    # Use UTC time to ensure it matches Safaricom's expected window
    timestamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
    passkey = "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919"
    business_short_code = "174379"

    raw = business_short_code + passkey + timestamp
    encoded = base64.b64encode(raw.encode())
    password = encoded.decode()

    payload = {
    "BusinessShortCode": business_short_code,
    "Password": password,
    "Timestamp": timestamp,
    "TransactionType": "CustomerPayBillOnline",
    "Amount": amount, 
    "PartyA": phone,
    "PartyB": business_short_code,
    "PhoneNumber": phone,
    "CallBackURL": "https://coding.co.ke/api/confirm.php",
    "AccountReference": "Fruitopia", # Keep this short 
    "TransactionDesc": "Payment for Fruitopia order"
    }

    headers = {
        "Authorization": access_token,
        "Content-Type": "application/json"
    }

    url = "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest"
    response = requests.post(url, json=payload, headers=headers)
    
    # Debugging: check your terminal to see Safaricom's specific error code
    print(response.text) 

    return jsonify({"message": "An M-Pesa prompt has been sent to your phone. Please check and complete payment."})

# Run
# if __name__ == "__main__":
#     app.run(debug=True)
