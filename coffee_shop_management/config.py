import os
import secrets


class Config:
    """Application configuration for Flask and MySQL."""

    SECRET_KEY = os.environ.get("SECRET_KEY") or secrets.token_hex(32)

    MYSQL_HOST = os.environ.get("MYSQL_HOST", "localhost")
    MYSQL_PORT = int(os.environ.get("MYSQL_PORT", "3306"))
    MYSQL_USER = os.environ.get("MYSQL_USER", "root")
    MYSQL_PASSWORD = os.environ.get("MYSQL_PASSWORD", "")
    MYSQL_DATABASE = os.environ.get("MYSQL_DATABASE", "coffee_shop_db")

    UPLOAD_FOLDER = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "static", "images"
    )
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "svg"}
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB max upload size

    SHOP_NAME = "Roast & Crumb Coffee House"
    SHOP_ADDRESS = "42 Brewmaster Lane, Indiranagar, Bengaluru 560038"
    SHOP_PHONE = "+91 98765 43210"
    TAX_RATE = 0.05  # 5% GST
