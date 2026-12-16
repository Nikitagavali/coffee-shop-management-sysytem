# Coffee Shop Management System (MCA Mini Project)

A beginner-friendly, full-stack Coffee Shop Management System built with **Python (Flask)**, **MySQL**, **HTML5**, **CSS3**, **Bootstrap 5**, and **JavaScript**.

## 1. Prerequisites
- Python 3.10+
- MySQL Server 8.0+ (or XAMPP / MySQL Workbench)
- VS Code

## 2. Installation Commands
```bash
cd coffee_shop_management
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

## 3. Connect MySQL with Flask
1. Start your MySQL Server.
2. Run the SQL script (`schema.sql`) in MySQL Workbench or terminal:
   ```bash
   mysql -u root -p < schema.sql
   ```
3. Set your MySQL password if needed (or update `config.py`):
   ```bash
   export MYSQL_USER=root
   export MYSQL_PASSWORD=your_mysql_password
   export MYSQL_DATABASE=coffee_shop_db
   ```
4. Initialize the database tables, default admin account, and sample menu items:
   ```bash
   python database.py
   ```

## 4. Run in VS Code
1. Open the `coffee_shop_management` folder in VS Code.
2. Select the Python virtual environment interpreter (`Ctrl+Shift+P` -> `Python: Select Interpreter`).
3. Run `python app.py` in the VS Code terminal.
4. Open `http://127.0.0.1:5000` in your browser.

## 5. Sample Admin Login Credentials
- **Username**: `admin`
- **Password**: `admin123`
