# Mini ERP + CRM - Backend API Service

Production-ready backend API service built with Node.js, Express, TypeScript, and PostgreSQL (Neon).

## 📁 Directory Structure
```
backend/
├── src/
│   ├── config/          # Environment & Database pool configuration
│   ├── controllers/     # HTTP request handlers (Auth, Customer, Product, Inventory, Challan, Dashboard)
│   ├── database/        # Database scripts & schema initialization runner
│   ├── middleware/      # Authentication, RBAC, Rate-limiting & Error handlers
│   ├── models/ / repos/ # Database SQL query repositories
│   ├── routes/          # REST API endpoints (/api/v1)
│   ├── services/        # Domain business logic & transactions
│   ├── types/           # TypeScript DTOs & Entity interfaces
│   ├── utils/           # Response helpers & formatters
│   ├── app.ts           # Express application builder
│   └── server.ts        # HTTP server entry point & graceful shutdown
├── package.json
├── tsconfig.json
└── .env
```

## 🚀 Quick Start
```bash
# Install dependencies
npm install

# Run database schema migration & seed initial data
npm run db:setup

# Start development server with hot-reload
npm run dev

# Build production TypeScript output
npm run build
```
