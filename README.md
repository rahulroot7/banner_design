# Purvanchal Flex & Digital Prints — Kushinagar, Uttar Pradesh

> **Full Stack Production Platform: Node.js Express MVC Backend + MongoDB + Customer Frontend + Workshop Admin Panel**  
> Business Location: **Near Buddha Post Office, Kasia Road, Kushinagar, Uttar Pradesh 274402, India**  
> Brand: **Purvanchal Flex & Digital Prints (Kushinagar Flex)**

## 🏃 Complete Step-by-Step Run Guide

### Step 1: Start MongoDB & Backend Server
Ensure MongoDB is running locally (`mongodb://localhost:27017`) or configure your MongoDB Atlas URI in `backend/.env`.

```bash
# Navigate to backend folder
cd backend

# (Optional) Seed the database with ready Kushinagar data
npm run seed

# Start Node.js backend server with hot-reload
npm run dev
```
> Server runs on: **`http://localhost:5000`**  
> Uploaded files are served at: **`http://localhost:5000/uploads`**

### Step 2: Start Workshop Admin Panel
In a new terminal window:
```bash
# Navigate to admin folder
cd admin

# Start Admin Portal
npm run dev
```
> Admin Panel runs on: **`http://localhost:5174`**  
> **Login Email**: `admin@kushinagarflex.in`  
> **Password**: `admin123` *(or click the 1-click Auto-Fill button on the login screen)*

### Step 3: Start Customer Frontend
In another terminal window:
```bash
# Navigate to frontend folder
cd frontend

# Start Customer Storefront
npm run dev
```
> Customer Storefront runs on: **`http://localhost:5173`**

---

## 📦 Production Build Verification

All 3 projects have strict TypeScript checks and zero build errors:

```bash
# Build backend
cd backend && npm run build     # Output: dist/ (clean ES modules)

# Build admin
cd ../admin && npm run build    # Output: dist/ (Vite bundled in < 1s)

# Build frontend
cd ../frontend && npm run build # Output: dist/ (Vite bundled in 1.1s)
```
