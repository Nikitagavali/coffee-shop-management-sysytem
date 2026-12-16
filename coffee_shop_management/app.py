import os
import re
import secrets
from decimal import Decimal, ROUND_HALF_UP
from functools import wraps
from urllib.parse import urlparse

from flask import (
    Flask,
    abort,
    flash,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from mysql.connector import Error
from werkzeug.security import check_password_hash
from werkzeug.utils import secure_filename

from config import Config
from database import get_db_connection

app = Flask(__name__)
app.config.from_object(Config)
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)


# ---------------------------------------------------------------------------
# Security & Helper Utilities
# ---------------------------------------------------------------------------

def allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in app.config["ALLOWED_EXTENSIONS"]
    )


def generate_csrf_token() -> str:
    if "_csrf_token" not in session:
        session["_csrf_token"] = secrets.token_hex(24)
    return session["_csrf_token"]


def validate_csrf_token() -> None:
    token = request.form.get("csrf_token", "")
    expected = session.get("_csrf_token")
    if not expected or not secrets.compare_digest(token, expected):
        abort(400, description="Invalid or missing CSRF token.")


app.jinja_env.globals["csrf_token"] = generate_csrf_token


def login_required(view_func):
    @wraps(view_func)
    def wrapped_view(*args, **kwargs):
        if "admin_id" not in session:
            flash("Please sign in to access the admin dashboard.", "warning")
            return redirect(url_for("login"))
        return view_func(*args, **kwargs)

    return wrapped_view


def save_uploaded_image(file_storage) -> str | None:
    if not file_storage or not file_storage.filename:
        return None
    if not allowed_file(file_storage.filename):
        raise ValueError("Unsupported image format. Use PNG, JPG, JPEG, WEBP, or SVG.")
    safe_name = secure_filename(file_storage.filename)
    name, ext = os.path.splitext(safe_name)
    unique_name = f"{name}_{secrets.token_hex(4)}{ext.lower()}"
    target_path = os.path.realpath(os.path.join(app.config["UPLOAD_FOLDER"], unique_name))
    base_dir = os.path.realpath(app.config["UPLOAD_FOLDER"])
    if not target_path.startswith(base_dir + os.sep):
        raise ValueError("Invalid upload destination.")
    file_storage.save(target_path)
    return unique_name


def is_safe_redirect(target: str) -> bool:
    if not target:
        return False
    parsed = urlparse(target)
    return not parsed.netloc and not parsed.scheme and target.startswith("/")


# ---------------------------------------------------------------------------
# Authentication Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    if "admin_id" in session:
        return redirect(url_for("dashboard"))
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if "admin_id" in session:
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        validate_csrf_token()
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if not username or not password:
            flash("Both username and password are required.", "danger")
            return render_template("login.html")

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor(dictionary=True)
            cursor.execute(
                "SELECT admin_id, username, password_hash, full_name FROM admin WHERE username = %s",
                (username,),
            )
            admin = cursor.fetchone()

            if admin and check_password_hash(admin["password_hash"], password):
                session.clear()
                session["admin_id"] = admin["admin_id"]
                session["admin_username"] = admin["username"]
                session["admin_name"] = admin["full_name"]
                flash(f"Welcome back, {admin['full_name']}.", "success")
                return redirect(url_for("dashboard"))

            flash("Invalid username or password.", "danger")
        except Error as err:
            flash(f"Database connection error: {err}", "danger")
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    flash("You have been logged out securely.", "info")
    return redirect(url_for("login"))


# ---------------------------------------------------------------------------
# Dashboard Route
# ---------------------------------------------------------------------------

@app.route("/dashboard")
@login_required
def dashboard():
    conn = None
    cursor = None
    stats = {
        "total_products": 0,
        "total_orders": 0,
        "total_customers": 0,
        "total_sales": Decimal("0.00"),
    }
    recent_orders = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) AS count FROM products")
        stats["total_products"] = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM orders")
        stats["total_orders"] = cursor.fetchone()["count"]

        cursor.execute("SELECT COUNT(*) AS count FROM customers")
        stats["total_customers"] = cursor.fetchone()["count"]

        cursor.execute("SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders")
        stats["total_sales"] = cursor.fetchone()["total"]

        cursor.execute(
            """
            SELECT o.order_id, o.order_date, o.total_amount, o.payment_status,
                   c.customer_name, c.mobile_number,
                   COALESCE(SUM(oi.quantity), 0) AS item_count
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            LEFT JOIN order_items oi ON o.order_id = oi.order_id
            GROUP BY o.order_id, o.order_date, o.total_amount, o.payment_status,
                     c.customer_name, c.mobile_number
            ORDER BY o.order_date DESC, o.order_id DESC
            LIMIT 6
            """
        )
        recent_orders = cursor.fetchall()
    except Error as err:
        flash(f"Unable to load dashboard metrics: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("dashboard.html", stats=stats, recent_orders=recent_orders)


# ---------------------------------------------------------------------------
# Product Management Routes
# ---------------------------------------------------------------------------

@app.route("/products")
@login_required
def products():
    search_query = request.args.get("q", "").strip()
    selected_category = request.args.get("category", "").strip()

    conn = None
    cursor = None
    product_list = []
    categories = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT DISTINCT category FROM products ORDER BY category")
        categories = [row["category"] for row in cursor.fetchall()]

        query = "SELECT * FROM products WHERE 1=1"
        params = []

        if search_query:
            query += " AND (product_name LIKE %s OR description LIKE %s)"
            like_term = f"%{search_query}%"
            params.extend([like_term, like_term])

        if selected_category:
            query += " AND category = %s"
            params.append(selected_category)

        query += " ORDER BY product_id DESC"
        cursor.execute(query, tuple(params))
        product_list = cursor.fetchall()
    except Error as err:
        flash(f"Failed to load products: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template(
        "products.html",
        products=product_list,
        categories=categories,
        search_query=search_query,
        selected_category=selected_category,
    )


@app.route("/products/add", methods=["GET", "POST"])
@login_required
def add_product():
    if request.method == "POST":
        validate_csrf_token()
        name = request.form.get("product_name", "").strip()
        category = request.form.get("category", "").strip()
        price_raw = request.form.get("price", "").strip()
        description = request.form.get("description", "").strip()
        preset_image = request.form.get("preset_image", "cappuccino.jpg").strip()
        uploaded_file = request.files.get("product_image")

        if not name or not category or not price_raw:
            flash("Product name, category, and price are required.", "danger")
            return render_template("add_product.html")

        try:
            price = Decimal(price_raw).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            if price < 0:
                raise ValueError("Price cannot be negative.")
        except Exception:
            flash("Please enter a valid non-negative price.", "danger")
            return render_template("add_product.html")

        try:
            image_path = save_uploaded_image(uploaded_file) or secure_filename(preset_image) or "cappuccino.jpg"
        except ValueError as err:
            flash(str(err), "danger")
            return render_template("add_product.html")

        conn = None
        cursor = None
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO products (product_name, category, price, description, image_path)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (name, category, price, description, image_path),
            )
            conn.commit()
            flash(f"Product '{name}' added successfully.", "success")
            return redirect(url_for("products"))
        except Error as err:
            flash(f"Error adding product: {err}", "danger")
        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()

    return render_template("add_product.html")


@app.route("/products/edit/<int:product_id>", methods=["GET", "POST"])
@login_required
def edit_product(product_id: int):
    conn = None
    cursor = None
    product = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM products WHERE product_id = %s", (product_id,))
        product = cursor.fetchone()

        if not product:
            flash("Product not found.", "warning")
            return redirect(url_for("products"))

        if request.method == "POST":
            validate_csrf_token()
            name = request.form.get("product_name", "").strip()
            category = request.form.get("category", "").strip()
            price_raw = request.form.get("price", "").strip()
            description = request.form.get("description", "").strip()
            uploaded_file = request.files.get("product_image")
            preset_image = request.form.get("preset_image", "").strip()

            if not name or not category or not price_raw:
                flash("Product name, category, and price are required.", "danger")
                return render_template("edit_product.html", product=product)

            try:
                price = Decimal(price_raw).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                if price < 0:
                    raise ValueError("Price cannot be negative.")
            except Exception:
                flash("Please enter a valid non-negative price.", "danger")
                return render_template("edit_product.html", product=product)

            try:
                new_image = save_uploaded_image(uploaded_file)
                image_path = new_image or (secure_filename(preset_image) if preset_image else product["image_path"])
            except ValueError as err:
                flash(str(err), "danger")
                return render_template("edit_product.html", product=product)

            cursor.execute(
                """
                UPDATE products
                SET product_name = %s, category = %s, price = %s, description = %s, image_path = %s
                WHERE product_id = %s
                """,
                (name, category, price, description, image_path, product_id),
            )
            conn.commit()
            flash(f"Product '{name}' updated successfully.", "success")
            return redirect(url_for("products"))
    except Error as err:
        flash(f"Error updating product: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("edit_product.html", product=product)


@app.route("/products/delete/<int:product_id>", methods=["POST"])
@login_required
def delete_product(product_id: int):
    validate_csrf_token()
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM products WHERE product_id = %s", (product_id,))
        conn.commit()
        flash("Product deleted successfully.", "success")
    except Error as err:
        if err.errno == 1451:
            flash("Cannot delete this product because it is linked to existing orders.", "warning")
        else:
            flash(f"Error deleting product: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return redirect(url_for("products"))


# ---------------------------------------------------------------------------
# Order Management Routes
# ---------------------------------------------------------------------------

@app.route("/orders")
@login_required
def orders():
    search_query = request.args.get("q", "").strip()
    conn = None
    cursor = None
    order_list = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
            SELECT o.order_id, o.order_date, o.subtotal, o.tax_amount, o.total_amount,
                   o.payment_status, c.customer_name, c.mobile_number,
                   GROUP_CONCAT(CONCAT(p.product_name, ' x', oi.quantity) SEPARATOR ', ') AS items_summary
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            LEFT JOIN order_items oi ON o.order_id = oi.order_id
            LEFT JOIN products p ON oi.product_id = p.product_id
            WHERE 1=1
        """
        params = []
        if search_query:
            query += " AND (c.customer_name LIKE %s OR c.mobile_number LIKE %s OR CAST(o.order_id AS CHAR) LIKE %s)"
            like_term = f"%{search_query}%"
            params.extend([like_term, like_term, like_term])

        query += """
            GROUP BY o.order_id, o.order_date, o.subtotal, o.tax_amount, o.total_amount,
                     o.payment_status, c.customer_name, c.mobile_number
            ORDER BY o.order_date DESC, o.order_id DESC
        """
        cursor.execute(query, tuple(params))
        order_list = cursor.fetchall()
    except Error as err:
        flash(f"Error loading orders: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("orders.html", orders=order_list, search_query=search_query)


@app.route("/orders/add", methods=["GET", "POST"])
@login_required
def add_order():
    conn = None
    cursor = None
    customers = []
    products = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT customer_id, customer_name, mobile_number FROM customers ORDER BY customer_name")
        customers = cursor.fetchall()
        cursor.execute("SELECT product_id, product_name, category, price FROM products ORDER BY product_name")
        products = cursor.fetchall()

        if request.method == "POST":
            validate_csrf_token()
            customer_id_raw = request.form.get("customer_id", "").strip()
            product_ids = request.form.getlist("product_id[]")
            quantities = request.form.getlist("quantity[]")

            if not customer_id_raw.isdigit():
                flash("Please select a valid customer.", "danger")
                return render_template("add_order.html", customers=customers, products=products)

            customer_id = int(customer_id_raw)
            if not product_ids or len(product_ids) != len(quantities):
                flash("Please add at least one product to the order.", "danger")
                return render_template("add_order.html", customers=customers, products=products)

            # Aggregate quantities by product_id and compute prices strictly on server
            aggregated_items: dict[int, int] = {}
            for pid_raw, qty_raw in zip(product_ids, quantities):
                if not pid_raw.isdigit() or not qty_raw.isdigit():
                    flash("Invalid product or quantity submitted.", "danger")
                    return render_template("add_order.html", customers=customers, products=products)
                pid = int(pid_raw)
                qty = int(qty_raw)
                if qty <= 0:
                    flash("Product quantity must be at least 1.", "danger")
                    return render_template("add_order.html", customers=customers, products=products)
                aggregated_items[pid] = aggregated_items.get(pid, 0) + qty

            product_map = {p["product_id"]: Decimal(str(p["price"])) for p in products}
            order_lines = []
            subtotal = Decimal("0.00")

            for pid, qty in aggregated_items.items():
                if pid not in product_map:
                    flash("One of the selected products does not exist.", "danger")
                    return render_template("add_order.html", customers=customers, products=products)
                unit_price = product_map[pid]
                line_total = (unit_price * qty).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
                subtotal += line_total
                order_lines.append((pid, qty, unit_price, line_total))

            tax_amount = (subtotal * Decimal(str(app.config["TAX_RATE"]))).quantize(
                Decimal("0.01"), rounding=ROUND_HALF_UP
            )
            grand_total = (subtotal + tax_amount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

            cursor.execute(
                """
                INSERT INTO orders (customer_id, subtotal, tax_amount, total_amount, payment_status)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (customer_id, subtotal, tax_amount, grand_total, "Paid"),
            )
            order_id = cursor.lastrowid

            for pid, qty, unit_price, line_total in order_lines:
                cursor.execute(
                    """
                    INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (order_id, pid, qty, unit_price, line_total),
                )

            conn.commit()
            flash(f"Order #{order_id} created successfully.", "success")
            return redirect(url_for("billing_detail", order_id=order_id))
    except Error as err:
        if conn:
            conn.rollback()
        flash(f"Failed to create order: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("add_order.html", customers=customers, products=products)


# ---------------------------------------------------------------------------
# Customer Management Routes
# ---------------------------------------------------------------------------

@app.route("/customers", methods=["GET", "POST"])
@login_required
def customers():
    conn = None
    cursor = None
    search_query = request.args.get("q", "").strip()
    customer_list = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        if request.method == "POST":
            validate_csrf_token()
            name = request.form.get("customer_name", "").strip()
            mobile = request.form.get("mobile_number", "").strip()
            email = request.form.get("email", "").strip()

            if not name or not mobile or not email:
                flash("Name, mobile number, and email are required.", "danger")
            elif not re.fullmatch(r"[0-9+\-\s]{7,15}", mobile):
                flash("Please enter a valid 7 to 15 digit mobile number.", "danger")
            elif not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
                flash("Please enter a valid email address.", "danger")
            else:
                cursor.execute(
                    "INSERT INTO customers (customer_name, mobile_number, email) VALUES (%s, %s, %s)",
                    (name, mobile, email),
                )
                conn.commit()
                flash(f"Customer '{name}' added successfully.", "success")
                return redirect(url_for("customers"))

        query = "SELECT * FROM customers WHERE 1=1"
        params = []
        if search_query:
            query += " AND (customer_name LIKE %s OR mobile_number LIKE %s OR email LIKE %s)"
            like_term = f"%{search_query}%"
            params.extend([like_term, like_term, like_term])
        query += " ORDER BY customer_id DESC"

        cursor.execute(query, tuple(params))
        customer_list = cursor.fetchall()
    except Error as err:
        if err.errno == 1062:
            flash("A customer with this mobile number already exists.", "warning")
        else:
            flash(f"Customer operation error: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template("customers.html", customers=customer_list, search_query=search_query)


@app.route("/customers/edit/<int:customer_id>", methods=["POST"])
@login_required
def edit_customer(customer_id: int):
    validate_csrf_token()
    name = request.form.get("customer_name", "").strip()
    mobile = request.form.get("mobile_number", "").strip()
    email = request.form.get("email", "").strip()

    if not name or not mobile or not email:
        flash("All customer fields are required.", "danger")
        return redirect(url_for("customers"))

    if not re.fullmatch(r"[0-9+\-\s]{7,15}", mobile):
        flash("Please enter a valid mobile number.", "danger")
        return redirect(url_for("customers"))

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        flash("Please enter a valid email address.", "danger")
        return redirect(url_for("customers"))

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE customers
            SET customer_name = %s, mobile_number = %s, email = %s
            WHERE customer_id = %s
            """,
            (name, mobile, email, customer_id),
        )
        conn.commit()
        flash("Customer details updated successfully.", "success")
    except Error as err:
        if err.errno == 1062:
            flash("That mobile number is already assigned to another customer.", "warning")
        else:
            flash(f"Error updating customer: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return redirect(url_for("customers"))


@app.route("/customers/delete/<int:customer_id>", methods=["POST"])
@login_required
def delete_customer(customer_id: int):
    validate_csrf_token()
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM customers WHERE customer_id = %s", (customer_id,))
        conn.commit()
        flash("Customer deleted successfully.", "success")
    except Error as err:
        if err.errno == 1451:
            flash("Cannot delete customer because they have existing orders.", "warning")
        else:
            flash(f"Error deleting customer: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return redirect(url_for("customers"))


# ---------------------------------------------------------------------------
# Billing & Invoice Routes
# ---------------------------------------------------------------------------

@app.route("/billing")
@login_required
def billing():
    conn = None
    cursor = None
    latest_order_id = None

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT order_id FROM orders ORDER BY order_date DESC, order_id DESC LIMIT 1")
        row = cursor.fetchone()
        if row:
            latest_order_id = row["order_id"]
    except Error as err:
        flash(f"Unable to load billing history: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    if latest_order_id:
        return redirect(url_for("billing_detail", order_id=latest_order_id))

    return render_template("billing.html", orders=[], selected_order=None, order_items=[], shop=app.config)


@app.route("/billing/<int:order_id>")
@login_required
def billing_detail(order_id: int):
    conn = None
    cursor = None
    all_orders = []
    selected_order = None
    order_items = []

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT o.order_id, o.order_date, o.total_amount, c.customer_name
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            ORDER BY o.order_date DESC, o.order_id DESC
            """
        )
        all_orders = cursor.fetchall()

        cursor.execute(
            """
            SELECT o.*, c.customer_name, c.mobile_number, c.email
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            WHERE o.order_id = %s
            """,
            (order_id,),
        )
        selected_order = cursor.fetchone()

        if selected_order:
            cursor.execute(
                """
                SELECT oi.quantity, oi.unit_price, oi.line_total, p.product_name, p.category
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                WHERE oi.order_id = %s
                """,
                (order_id,),
            )
            order_items = cursor.fetchall()
        else:
            flash("Requested invoice was not found.", "warning")
    except Error as err:
        flash(f"Failed to load invoice: {err}", "danger")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return render_template(
        "billing.html",
        orders=all_orders,
        selected_order=selected_order,
        order_items=order_items,
        shop=app.config,
    )


if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
