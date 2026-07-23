# Mini ERP + CRM Operations Portal

> **Full Stack Developer Case Study Submission**  
> A production-ready, full-stack ERP & CRM operations portal built for wholesale/distribution businesses.

---

## 🌟 Executive Summary

The **Mini ERP + CRM Operations Portal** provides an integrated management solution for handling **Customer CRM**, **Product Catalog Master**, **Warehouse Inventory Control (Stock IN / Stock OUT)**, **Sales Delivery Challans (Draft, Confirm, Cancel)**, and **Executive Real-time Analytics**.

---

## 🛠️ Technology Stack

- **Backend**: Node.js (v20+), Express.js, TypeScript, PostgreSQL (Neon Serverless compatible), `bcryptjs`, `jsonwebtoken`, `express-validator`.
- **Frontend**: React (v18+), TypeScript, Vite, Vanilla CSS / CSS Modules (Dark mode UI theme `#0b0f19`).
- **Database**: PostgreSQL 14+ with pessimistic row locking (`SELECT FOR UPDATE`) for transaction safety.
- **DevOps**: Render (Backend Web Service), Vercel (Frontend SPA), Docker (`docker-compose.yml`), Postman Collection.

---

## 🔑 Demo Account Credentials (All Roles Supported)

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@minierp.com` | `Password123!` | Full System Administration & All Modules |
| **Sales** | `sales@minierp.com` | `Password123!` | Customer CRM & Delivery Challans Creation |
| **Warehouse** | `warehouse@minierp.com` | `Password123!` | Stock IN / Stock OUT Operations & Audit Log |
| **Accounts** | `accounts@minierp.com` | `Password123!` | Financial Reports & Challan Audit Ledger |

---

## 🚀 Quick Start (Local Setup)

### 1. Database Setup
```bash
# In backend directory:
cd backend
npm install
npm run db:setup
```

### 2. Run Backend API Server
```bash
cd backend
npm run dev
# Server running at http://localhost:5000
```

### 3. Run Frontend Portal
```bash
cd frontend
npm install
npm run dev
# Portal running at http://localhost:5173
```

---

## 📊 End-to-End Automated Verification Test

Run the complete integration suite verifying all 7 system modules:
```bash
cd backend
npx ts-node src/database/testApp.ts
```

---

## 📋 Case Study Modules Implemented

1. **Authentication & Role-Based Authorization (RBAC)**
   - Simple JWT access tokens.
   - Roles: `Admin`, `Sales`, `Warehouse`, `Accounts`.
2. **Customer CRM Module**
   - Fields: Customer Name, Business Name, Mobile Number, Email, GST Number, Customer Type (`Retail`, `Wholesale`, `Distributor`), Address, Status (`Lead`, `Active`, `Inactive`), Follow-up Date, Notes.
   - Operations: Add, Edit, Search, View Details, Add Follow-up Notes.
3. **Product & Inventory Module**
   - Fields: Product Name, SKU/Code, Category, Unit Price, Current Stock, Minimum Stock Alert Qty, Location/Warehouse.
   - Stock movement ledger tracking: Product, Quantity Changed, Movement Type (`IN` / `OUT`), Reason, Created By, Timestamp.
4. **Sales Challan Module**
   - Customer selection, multi-item builder, auto-generated sequence number (`CHAL-YYYY-XXXX`).
   - Save as `Draft` or `Confirmed`.
   - Business Logic: Deducts stock **ONLY** when confirmed. Prevents negative stock. Stores immutable product snapshots.

---

## 📄 License & Case Study Documentation
- SRS Specification: [`docs/SoftwareRequirementsSpecification.md`](file:///c:/Users/baddu/Mini-ERP-CRM/docs/SoftwareRequirementsSpecification.md)
- Deployment Guide: [`DEPLOYMENT.md`](file:///c:/Users/baddu/Mini-ERP-CRM/DEPLOYMENT.md)
- Postman Collection: [`postman/MiniERP.postman_collection.json`](file:///c:/Users/baddu/Mini-ERP-CRM/postman/MiniERP.postman_collection.json)
