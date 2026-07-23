-- ====================================================================
-- MINI ERP + CRM OPERATIONS PORTAL MASTER SEED DATA
-- ====================================================================

-- 1. Insert Initial System Users (Password for all dev accounts: Password123!)
INSERT INTO users (id, email, password_hash, full_name, role, phone, is_active) VALUES
('11111111-1111-1111-1111-111111111111', 'admin@minierp.com', '$2b$10$jDYS9E12hIzb5/LC0BJEIOZdinpdviF22fy1i.kaPPO6PkdUobNJe', 'System Administrator', 'Admin', '+1-555-0101', true),
('22222222-2222-2222-2222-222222222222', 'sales@minierp.com', '$2b$10$jDYS9E12hIzb5/LC0BJEIOZdinpdviF22fy1i.kaPPO6PkdUobNJe', 'Sarah Jenkins (Sales Manager)', 'Sales', '+1-555-0102', true),
('33333333-3333-3333-3333-333333333333', 'warehouse@minierp.com', '$2b$10$jDYS9E12hIzb5/LC0BJEIOZdinpdviF22fy1i.kaPPO6PkdUobNJe', 'Robert Vance (Warehouse Lead)', 'Warehouse', '+1-555-0103', true),
('44444444-4444-4444-4444-444444444444', 'accounts@minierp.com', '$2b$10$jDYS9E12hIzb5/LC0BJEIOZdinpdviF22fy1i.kaPPO6PkdUobNJe', 'Emily Watson (Accountant)', 'Accounts', '+1-555-0104', true)
ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash;

-- 2. Insert CRM Customers (with Customer Name, Mobile Number, Business Name, GST Number, Customer Type, Status, Follow-up Date)
INSERT INTO customers (id, code, customer_name, business_name, mobile_number, email, gst_number, customer_type, address, shipping_address, credit_limit, status, followup_date, notes) VALUES
('a1111111-1111-1111-1111-111111111111', 'CUST-001', 'John Doe', 'Acme Corporation', '+1-555-9001', 'contact@acme.com', 'GST-US-9901', 'Wholesale', '100 Enterprise Way, Suite 400, New York, NY 10001', '100 Enterprise Way, Warehouse B, New York, NY 10001', 50000.00, 'Active', '2026-08-01', 'Key wholesale account.'),
('a2222222-2222-2222-2222-222222222222', 'CUST-002', 'Alice Smith', 'TechGlobal Solutions', '+1-555-9002', 'purchasing@techglobal.io', 'GST-US-9902', 'Distributor', '450 Innovation Blvd, Austin, TX 78701', '450 Innovation Blvd, Dock 2, Austin, TX 78701', 25000.00, 'Active', '2026-08-05', 'High volume distributor.'),
('a3333333-3333-3333-3333-333333333333', 'CUST-003', 'Michael Brown', 'Apex Retailers Inc', '+1-555-9003', 'mbrown@apexretail.com', 'GST-US-9903', 'Retail', '789 Commerce St, Chicago, IL 60601', '789 Commerce St, Chicago, IL 60601', 10000.00, 'Lead', '2026-07-30', 'Potential retail partner.'),
('a4444444-4444-4444-4444-444444444444', 'CUST-004', 'David Wilson', 'Starlight Logistics', '+1-555-9004', 'info@starlight.com', 'GST-US-9904', 'Wholesale', '321 Freight Ave, Seattle, WA 98101', '321 Freight Ave, Seattle, WA 98101', 15000.00, 'Active', '2026-08-10', 'Wholesale buyer.')
ON CONFLICT (id) DO NOTHING;

-- 2B. Insert Customer Follow-up Activity Notes
INSERT INTO customer_notes (id, customer_id, note, created_by) VALUES
('f1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Initial onboarding discovery meeting completed. Customer requested Q3 office equipment expansion proposal.', '22222222-2222-2222-2222-222222222222'),
('f2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Follow-up call with John Doe. Confirmed satisfaction with Sales Challan CHAL-2026-0001 delivery.', '22222222-2222-2222-2222-222222222222'),
('f3333333-3333-3333-3333-333333333333', 'a3333333-3333-3333-3333-333333333333', 'Sent draft pricing quotation for docking stations. Awaiting approval from procurement team.', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Product Catalog Items (with Product Name, SKU/Code, Category, Unit Price, Current Stock, Min Stock Alert & Location/Warehouse)
INSERT INTO products (id, sku, barcode, product_name, description, category, uom, cost_price, unit_price, current_stock, min_stock_alert, location_warehouse, is_active) VALUES
('b1111111-1111-1111-1111-111111111111', 'PROD-001', '8901234567891', 'Ergonomic Office Chair', 'High-back mesh chair with lumbar support', 'Furniture', 'PCS', 120.00, 240.00, 50, 10, 'Main Warehouse Dock A', true),
('b2222222-2222-2222-2222-222222222222', 'PROD-002', '8901234567892', 'Wireless Mechanical Keyboard', 'RGB backlight tactile switch Bluetooth keyboard', 'Electronics', 'PCS', 45.00, 95.00, 120, 15, 'Tech Storage Bay 2', true),
('b3333333-3333-3333-3333-333333333333', 'PROD-003', '8901234567893', 'UltraWide 34-inch Monitor', 'Curved WQHD 144Hz IPS display panel monitor', 'Electronics', 'PCS', 350.00, 650.00, 25, 5, 'Tech Storage Bay 1', true),
('b4444444-4444-4444-4444-444444444444', 'PROD-004', '8901234567894', 'Standing Desk Dual-Motor', 'Electric height-adjustable desk frame with walnut top', 'Furniture', 'PCS', 280.00, 520.00, 15, 5, 'Main Warehouse Dock B', true),
('b5555555-5555-5555-5555-555555555555', 'PROD-005', '8901234567895', 'USB-C Docking Station 11-in-1', 'Dual 4K HDMI, 100W Power Delivery dock', 'Accessories', 'PCS', 30.00, 75.00, 8, 10, 'Accessories Rack C', true),
('b6666666-6666-6666-6666-666666666666', 'PROD-006', '8901234567896', 'Heavy-Duty Packaging Box', 'Double-wall shipping box 18x18x18 inches', 'Packaging', 'PCS', 0.50, 1.80, 500, 100, 'Packaging Yard 4', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Insert Stock Movement Transactions (Tracking Product, Quantity changed, Movement type (IN/OUT), Reason, Created by, Timestamp)
INSERT INTO stock_movements (id, reference_number, product_id, movement_type, quantity, previous_quantity, new_quantity, reason, created_by) VALUES
('c1111111-1111-1111-1111-111111111111', 'MOV-IN-2026001', 'b1111111-1111-1111-1111-111111111111', 'IN', 50, 0, 50, 'Initial purchase order stock receipt from factory vendor', '33333333-3333-3333-3333-333333333333'),
('c2222222-2222-2222-2222-222222222222', 'MOV-IN-2026002', 'b2222222-2222-2222-2222-222222222222', 'IN', 120, 0, 120, 'Bulk shipment receipt from tech distributor', '33333333-3333-3333-3333-333333333333'),
('c3333333-3333-3333-3333-333333333333', 'MOV-OUT-2026001', 'b4444444-4444-4444-4444-444444444444', 'OUT', -5, 20, 15, 'Dispatched for sales order fulfillment', '33333333-3333-3333-3333-333333333333'),
('c4444444-4444-4444-4444-444444444444', 'MOV-ADJ-2026001', 'b5555555-5555-5555-5555-555555555555', 'ADJUSTMENT', -2, 10, 8, 'Physical audit adjustment: Damaged units written off during inspection', '33333333-3333-3333-3333-333333333333')
ON CONFLICT (id) DO NOTHING;

-- 5. Insert Sales Delivery Challans (Stores Challan number, Customer, Total Quantity, Status (Draft, Confirmed, Cancelled), Created by, Created date)
INSERT INTO challans (id, challan_number, customer_id, challan_date, total_quantity, subtotal, tax_amount, discount_amount, grand_total, status, notes, created_by) VALUES
('d1111111-1111-1111-1111-111111111111', 'CHAL-2026-0001', 'a1111111-1111-1111-1111-111111111111', '2026-07-20', 5, 765.00, 137.70, 0.00, 902.70, 'Confirmed', 'Delivered via Express Logistics. Goods received in good condition.', '22222222-2222-2222-2222-222222222222'),
('d2222222-2222-2222-2222-222222222222', 'CHAL-2026-0002', 'a2222222-2222-2222-2222-222222222222', '2026-07-21', 2, 1300.00, 234.00, 50.00, 1484.00, 'Confirmed', 'Dispatch confirmed, stock deducted.', '22222222-2222-2222-2222-222222222222'),
('d3333333-3333-3333-3333-333333333333', 'CHAL-2026-0003', 'a3333333-3333-3333-3333-333333333333', '2026-07-22', 5, 375.00, 67.50, 0.00, 442.50, 'Draft', 'Draft proposal for corporate expansion quote.', '22222222-2222-2222-2222-222222222222')
ON CONFLICT (id) DO NOTHING;

-- 6. Insert Sales Delivery Challan Items (with Snapshots)
INSERT INTO challan_items (id, challan_id, product_id, product_name_snapshot, product_sku_snapshot, quantity, unit_price, tax_rate, tax_amount, total_price) VALUES
('e1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'Ergonomic Office Chair', 'PROD-001', 2, 240.00, 18.00, 86.40, 566.40),
('e2222222-2222-2222-2222-222222222222', 'd1111111-1111-1111-1111-111111111111', 'b2222222-2222-2222-2222-222222222222', 'Wireless Mechanical Keyboard', 'PROD-002', 3, 95.00, 18.00, 51.30, 336.30),
('e3333333-3333-3333-3333-333333333333', 'd2222222-2222-2222-2222-222222222222', 'b3333333-3333-3333-3333-333333333333', 'UltraWide 34-inch Monitor', 'PROD-003', 2, 650.00, 18.00, 234.00, 1534.00),
('e4444444-4444-4444-4444-444444444444', 'd3333333-3333-3333-3333-333333333333', 'b5555555-5555-5555-5555-555555555555', 'USB-C Docking Station 11-in-1', 'PROD-005', 5, 75.00, 18.00, 67.50, 442.50)
ON CONFLICT (id) DO NOTHING;
