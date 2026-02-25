# 🥗 FoodBridge - Food Surplus Redistribution Platform

FoodBridge is a comprehensive sustainability platform designed to bridge the gap between fresh food surplus and community needs. By connecting local food providers with NGOs and Students, we significantly reduce urban food waste while addressing food insecurity.

## 🌟 Core Mission
Every year, tons of perfectly edible food from restaurants and stores are discarded. FoodBridge provides a real-time marketplace where this surplus can be repurposed, creating a circular food economy that benefits both the environment and the community.

---

## 👥 Integrated Role Ecosystem

### 🏪 Food Providers (Restaurants, Hotels, Bakeries)
- **Surplus Management**: Easily list excess food with photos, categories, and pickup windows.
- **Smart Audience Targeting**: Choose to donate to NGOs (free) or offer discounted deals to Students.
- **Real-time Approval**: Approve or reject requests and manage pickup logistics.
- **Impact Analytics**: View metrics on food saved and community contributions.

### 🏢 NGOs & Community Organizations
- **Geo-Discovery**: Locate nearby food donations within a 25km radius.
- **Instant Requests**: Claim surplus items for immediate redistribution.
- **Notifications**: Receive alerts when high-volume donations are posted.
- **Pickup Mapping**: Integrated leaflet maps for precise navigation to providers.

### 🎓 Students (Campus Privilege)
- **Discount Deals**: Access low-cost, high-quality meals from local stores.
- **Inclusive Marketplace**: Find deals targeted specifically at students or "everyone".
- **ID Verification**: Secure system requiring University ID for verification during pickup.
- **Savings Dashboard**: Track personal savings and environmental impact.

---

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS (Glassmorphic UI), Recharts (Analytics)
- **Backend**: Node.js, Express, MongoDB (Mongoose)
- **Real-time**: Socket.io for instant notifications.
- **Cloud Infrastructure**: Cloudinary (Image Storage & Optimization).
- **Mapping**: Leaflet.js with OpenStreetMap.
- **Security**: JWT-based authentication with role-aware protected routes.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18+)
- **MongoDB** (Local instance or Atlas connection string)
- **Cloudinary Account** (for food image handling)

### 2. Environment Configuration
Create a `.env` file in the `/backend` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/foodbridge
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_NAME=your_name
CLOUDINARY_KEY=your_key
CLOUDINARY_SECRET=your_secret
```

### 3. Backend Setup
```bash
cd backend
npm install
npm run dev
```
*Server will start on `http://localhost:5000`*

### 4. Frontend Setup
```bash
cd web-frontend
npm install
npm run dev
```
*Application will be live on [http://localhost:3000](http://localhost:3000)*

---

## 📂 Project Structure

```text
foodbridge/
├── backend/            # Express.js Server & REST API
│   ├── controllers/    # Business logic for listings, users, and requests
│   ├── models/         # Mongoose schemas (Listing, User, Request)
│   ├── routes/         # API endpoint definitions
│   └── middleware/     # Auth and role-validation logic
├── web-frontend/       # React + Vite Application
│   ├── src/pages/      # Role-based dashboards and marketplaces
│   ├── src/components/ # Shared UI components (Layout, Maps, Nav)
│   └── src/context/    # Global State (Auth, Notifications)
└── mobile-app/         # Expo (React Native) implementation
```

---

## ✅ Recent Enhancements
- **Student Portal**: Fully integrated buyer role with specialized marketplace.
- **Connected Ecosystem**: Unified discovery map and inclusive filtering for all user types.
- **Glassmorphic UI**: Premium dark-mode design with smooth micro-animations.
- **Proximity Filtering**: Intelligent location-aware food discovery using 2dsphere indexing.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
