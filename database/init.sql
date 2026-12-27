CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    stock INT NOT NULL DEFAULT 10,
    image_emoji VARCHAR(10) DEFAULT '📦'
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    items_summary TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products
(name, category, price, stock, image_emoji)
VALUES
('Laptop Developer Pro 14', 'Elektronik', 14500000, 8, '💻'),
('Mechanical Keyboard RGB', 'Aksesoris', 850000, 15, '⌨️'),
('Wireless Ergonomic Mouse', 'Aksesoris', 420000, 20, '🖱️'),
('Monitor 27 Inch 4K IPS', 'Elektronik', 4750000, 5, '🖥️');