# Production Deployment Guide (Render + Vercel + Neon PostgreSQL)

This guide provides step-by-step instructions for deploying the **Mini ERP + CRM System** to production.

---

## 🗄️ Step 1: Deploy Database on Neon PostgreSQL

1. **Create Neon Account & Database**:
   - Navigate to [Neon Console](https://console.neon.tech/) and sign in.
   - Create a new project named `mini-erp-prod`.
   - Copy the Pooled Connection String from the Neon dashboard (e.g. `postgres://neondb_owner:PASSWORD@ep-sample.us-east-2.aws.neon.tech/neondb?sslmode=require`).

2. **Initialize Database Schema & Seeds**:
   - Connect using `psql` or Neon's SQL Editor and execute:
     1. [`database/schema.sql`](file:///c:/Users/baddu/Mini-ERP-CRM/database/schema.sql)
     2. [`database/seed.sql`](file:///c:/Users/baddu/Mini-ERP-CRM/database/seed.sql)

---

## 🚀 Step 2: Deploy Backend Web Service on Render

1. **Create Web Service on Render**:
   - Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Web Service**.
   - Connect your GitHub repository `Mini-ERP-CRM`.

2. **Configure Service Settings**:
   - **Name**: `minierp-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`

3. **Set Environment Variables**:
   | Key | Value |
   | :--- | :--- |
   | `NODE_ENV` | `production` |
   | `PORT` | `10000` |
   | `DATABASE_URL` | *Your Neon PostgreSQL connection URI* |
   | `JWT_SECRET` | *Strong 64-character random string* |
   | `CORS_ORIGIN` | `https://minierp-frontend.vercel.app` |

4. **Deploy & Verify**:
   - Trigger deployment. Render will execute `npm run build` and launch `dist/server.js`.
   - Verify health check endpoint: `https://minierp-backend.onrender.com/api/v1/health` -> `{"status":"UP"}`.

---

## 🌐 Step 3: Deploy Frontend SPA on Vercel

1. **Create Project on Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard) -> **Add New** -> **Project**.
   - Import your GitHub repository `Mini-ERP-CRM`.

2. **Configure Project Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

3. **Set Environment Variables**:
   | Key | Value |
   | :--- | :--- |
   | `VITE_API_URL` | `https://minierp-backend.onrender.com/api/v1` |

4. **Deploy & Test**:
   - Click **Deploy**. Vercel will build the React SPA bundle and deploy to global CDN.
   - Access production URL: `https://minierp-frontend.vercel.app`.
   - Sign in using `admin@minierp.com` / `Password123!`.

---

## 🔒 Security & Performance Checklist
- ✅ SSL/TLS encrypted database connections (`sslmode=require`).
- ✅ Strict CORS origin restriction set to Vercel production domain.
- ✅ Short-lived JWT Access Tokens with secure refresh token handling.
- ✅ Pessimistic DB Row Locking (`SELECT FOR UPDATE`) preventing race conditions and negative inventory stock.
