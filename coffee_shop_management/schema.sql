-- ============================================================
-- Coffee Shop Management System - MySQL Database Script
-- Database: coffee_shop_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS coffee_shop_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE coffee_shop_db;

-- 1. Admin Table
CREATE TABLE IF NOT EXISTS admin (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL DEFAULT 'Store Administrator',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Products Table
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    description TEXT,
    image_path VARCHAR(255) NOT NULL DEFAULT 'cappuccino.jpg',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Customers Table
CREATE TABLE IF NOT EXISTS customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'Paid',
    CONSTRAINT fk_orders_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id)
        REFERENCES orders(order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ============================================================
-- Seed Data for Local Testing
-- ============================================================

INSERT INTO products (product_name, category, price, description, image_path) VALUES
('Cappuccino', 'Hot Coffee', 160.00, 'Double espresso topped with steamed milk and dense microfoam.', 'cappuccino.jpg'),
('Espresso', 'Hot Coffee', 120.00, 'Rich, aromatic single-origin double shot with golden crema.', 'espresso.jpg'),
('Cold Coffee', 'Cold Beverages', 180.00, 'Chilled espresso blended with creamy milk and ice cubes.', 'cold_coffee.jpg'),
('Latte', 'Hot Coffee', 170.00, 'Smooth espresso balanced with velvety steamed milk.', 'latte.jpg'),
('Americano', 'Hot Coffee', 130.00, 'Bold double espresso diluted with hot filtered water.', 'americano.jpg'),
('Mocha', 'Hot Coffee', 190.00, 'Espresso combined with dark chocolate syrup and steamed milk.', 'mocha.jpg'),
('Tea', 'Tea & Infusions', 90.00, 'Hand-brewed spiced Assam chai and classic black tea.', 'tea.jpg'),
('Sandwich', 'Snacks & Bakery', 210.00, 'Toasted sourdough grilled cheese with roasted bell peppers and herbs.', 'sandwich.jpg'),
('Iced Americano', 'Cold Beverages', 140.00, 'Double espresso poured over crystal ice and chilled filtered water.', 'iced_americano.jpg'),
('Iced Caramel Latte', 'Cold Beverages', 195.00, 'Chilled espresso layered with cold milk and house caramel syrup over ice.', 'iced_caramel_latte.jpg'),
('Cold Brew', 'Cold Beverages', 175.00, 'Slow-steeped 18-hour single-origin dark roast served crisp over ice.', 'cold_brew.jpg'),
('Chocolate Frappe', 'Cold Beverages', 210.00, 'Blended iced espresso with rich Belgian cocoa and frothy cream.', 'chocolate_frappe.jpg'),
('Masala Chai', 'Tea & Infusions', 110.00, 'Assam tea simmered with crushed cardamom, ginger, cinnamon, and milk.', 'masala_chai.jpg'),
('Green Tea', 'Tea & Infusions', 100.00, 'Delicate steamed whole-leaf green tea with clean floral notes.', 'green_tea.jpg'),
('Iced Peach Tea', 'Tea & Infusions', 145.00, 'Chilled black tea infused with ripe orchard peach and fresh mint.', 'iced_peach_tea.jpg'),
('Chamomile Infusion', 'Tea & Infusions', 130.00, 'Caffeine-free whole chamomile blossoms steeped for a calming finish.', 'chamomile_infusion.jpg'),
('Butter Croissant', 'Snacks & Bakery', 150.00, 'Flaky golden French-style pastry baked fresh every morning.', 'butter_croissant.jpg'),
('Chocolate Muffin', 'Snacks & Bakery', 135.00, 'Soft double-cocoa bakery muffin studded with dark chocolate chunks.', 'chocolate_muffin.jpg'),
('Blueberry Cheesecake', 'Snacks & Bakery', 240.00, 'Creamy baked cheesecake on a graham crust topped with blueberry compote.', 'blueberry_cheesecake.jpg'),
('Garlic Cheese Toast', 'Snacks & Bakery', 160.00, 'Crisp artisanal baguette slices baked with herb butter and mozzarella.', 'garlic_cheese_toast.jpg');

INSERT INTO customers (customer_name, mobile_number, email) VALUES
('Aarav Sharma', '9876543210', 'aarav.sharma@example.com'),
('Priya Nair', '9823456789', 'priya.nair@example.com'),
('Rohan Kulkarni', '9765432109', 'rohan.k@example.com');
