-- ====================================================================
-- MINI ERP + CRM OPERATIONS PORTAL MASTER DATABASE SCHEMA
-- DBMS: PostgreSQL 14+ / Neon PostgreSQL
-- Case Study Project Title: Mini ERP + CRM Operations Portal
-- ====================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Drop Tables if Exists (In reverse dependency order)
DROP TABLE IF EXISTS customer_notes CASCADE;
DROP TABLE IF EXISTS challan_items CASCADE;
DROP TABLE IF EXISTS challans CASCADE;
DROP TABLE IF EXISTS stock_movements CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 3. Automatic Updated_At Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ====================================================================
-- TABLE 1: USERS
-- Stores user credentials & roles (Admin, Sales, Warehouse, Accounts)
-- ====================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'Sales' 
        CONSTRAINT chk_user_role CHECK (role IN ('Admin', 'Sales', 'Warehouse', 'Accounts', 'ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS', 'SALES_MANAGER', 'INVENTORY_MANAGER', 'STAFF')),
    phone VARCHAR(20),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ====================================================================
-- TABLE 2: CUSTOMERS (CRM Module)
-- Stores Customer Name, Mobile Number, Email, Business Name, GST Number, Customer Type, Address, Status, Follow-up Date & Notes
-- ====================================================================
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    business_name VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    gst_number VARCHAR(50),
    customer_type VARCHAR(20) NOT NULL DEFAULT 'Wholesale' 
        CONSTRAINT chk_customer_type CHECK (customer_type IN ('Retail', 'Wholesale', 'Distributor')),
    address TEXT NOT NULL,
    shipping_address TEXT,
    credit_limit NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_customer_credit CHECK (credit_limit >= 0.00),
    status VARCHAR(20) NOT NULL DEFAULT 'Active' 
        CONSTRAINT chk_customer_status CHECK (status IN ('Lead', 'Active', 'Inactive', 'PROSPECT', 'LEAD', 'ACTIVE', 'INACTIVE')),
    followup_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ====================================================================
-- TABLE 2B: CUSTOMER_NOTES
-- Follow-up activity logs per customer
-- ====================================================================
CREATE TABLE customer_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- TABLE 3: PRODUCTS (Product & Stock Module)
-- Stores Product Name, SKU/Code, Category, Unit Price, Current Stock, Minimum Stock Alert Qty & Location/Warehouse
-- ====================================================================
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    barcode VARCHAR(100) UNIQUE,
    product_name VARCHAR(150) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL DEFAULT 'General',
    uom VARCHAR(20) NOT NULL DEFAULT 'PCS',
    cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_product_cost CHECK (cost_price >= 0.00),
    unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_product_unit_price CHECK (unit_price >= 0.00),
    current_stock INT NOT NULL DEFAULT 0 CONSTRAINT chk_product_stock CHECK (current_stock >= 0),
    min_stock_alert INT NOT NULL DEFAULT 10 CONSTRAINT chk_product_min_alert CHECK (min_stock_alert >= 0),
    location_warehouse VARCHAR(100) NOT NULL DEFAULT 'Main Warehouse Dock A',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ====================================================================
-- TABLE 4: STOCK_MOVEMENTS
-- Tracks Product, Quantity changed, Movement type (IN or OUT), Reason, Created by & Timestamp
-- ====================================================================
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reference_number VARCHAR(100) UNIQUE NOT NULL,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    movement_type VARCHAR(30) NOT NULL 
        CONSTRAINT chk_movement_type CHECK (movement_type IN ('IN', 'OUT', 'STOCK_IN', 'STOCK_OUT', 'TRANSFER', 'ADJUSTMENT')),
    quantity INT NOT NULL CONSTRAINT chk_movement_qty CHECK (quantity <> 0),
    previous_quantity INT NOT NULL CONSTRAINT chk_prev_qty CHECK (previous_quantity >= 0),
    new_quantity INT NOT NULL CONSTRAINT chk_new_qty CHECK (new_quantity >= 0),
    reason TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- TABLE 5: CHALLANS (Sales Delivery Challans Module)
-- Stores Challan Number, Customer, Products, Total Quantity, Status (Draft, Confirmed, Cancelled), Created by, Created date
-- ====================================================================
CREATE TABLE challans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    challan_number VARCHAR(100) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    challan_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_quantity INT NOT NULL DEFAULT 0 CONSTRAINT chk_total_qty CHECK (total_quantity >= 0),
    subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_challan_subtotal CHECK (subtotal >= 0.00),
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_challan_tax CHECK (tax_amount >= 0.00),
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_challan_discount CHECK (discount_amount >= 0.00),
    grand_total NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_challan_grand_total CHECK (grand_total >= 0.00),
    status VARCHAR(20) NOT NULL DEFAULT 'Draft' 
        CONSTRAINT chk_challan_status CHECK (status IN ('Draft', 'Confirmed', 'Cancelled', 'DRAFT', 'CONFIRMED', 'ISSUED', 'DELIVERED', 'CANCELLED')),
    notes TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_challans_updated_at
    BEFORE UPDATE ON challans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ====================================================================
-- TABLE 6: CHALLAN_ITEMS
-- Stores Line Items with Product Snapshot Data (Name, SKU, Price)
-- ====================================================================
CREATE TABLE challan_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    challan_id UUID NOT NULL REFERENCES challans(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    product_name_snapshot VARCHAR(150) NOT NULL,
    product_sku_snapshot VARCHAR(100) NOT NULL,
    quantity INT NOT NULL CONSTRAINT chk_item_quantity CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL CONSTRAINT chk_item_price CHECK (unit_price >= 0.00),
    tax_rate NUMERIC(5, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_item_tax_rate CHECK (tax_rate >= 0.00),
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CONSTRAINT chk_item_tax_amount CHECK (tax_amount >= 0.00),
    total_price NUMERIC(12, 2) NOT NULL CONSTRAINT chk_item_total CHECK (total_price >= 0.00)
);

-- ====================================================================
-- PERFORMANCE INDEXES
-- ====================================================================
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_customers_code ON customers(code);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_customer_notes_customer ON customer_notes(customer_id);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_stock ON products(current_stock);

CREATE INDEX idx_stock_movements_product ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_type ON stock_movements(movement_type);
CREATE INDEX idx_stock_movements_created ON stock_movements(created_at DESC);

CREATE INDEX idx_challans_number ON challans(challan_number);
CREATE INDEX idx_challans_customer ON challans(customer_id);
CREATE INDEX idx_challans_status ON challans(status);
CREATE INDEX idx_challans_date ON challans(challan_date DESC);

CREATE INDEX idx_challan_items_challan ON challan_items(challan_id);
CREATE INDEX idx_challan_items_product ON challan_items(product_id);
