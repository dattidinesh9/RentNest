# RentNest

RentNest is a role-based rental marketplace with a React/Tailwind dashboard and an Express/MongoDB API. Tenant, owner, and administrator accounts share one sign-in system; verified tenants can search approved, available properties. Owner submissions are saved as pending and appear in tenant search after an administrator approves them.

## Requirements

- Node.js 20.19 or newer and npm
- MongoDB 6+ running locally, or a MongoDB connection string

## Configure the API

```powershell
cd RentNest\backend
Copy-Item .env.example .env
```

Edit `backend\.env` and set a unique `JWT_SECRET` of at least 32 characters, your MongoDB URI, and a strong `ADMIN_PASSWORD`. On first startup, RentNest creates the administrator account configured by `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Public registration only permits tenant and owner roles.

Start the API:

```powershell
npm.cmd install
npm.cmd run dev
```

The API listens internally on `http://localhost:5000`. The frontend proxies API requests and uploaded images, so use `http://localhost:5173` as the single local URL. Its `/api/health` path reports API status. Uploaded listing images are stored under `backend\uploads`.

## Configure and run the web app

In another PowerShell terminal:

```powershell
cd RentNest\frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. The frontend reads the API address from `VITE_API_URL`.

For a production frontend build:

```powershell
cd RentNest\frontend
npm.cmd run build
npm.cmd run preview
```

## Main API capabilities

- `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me`
- Tenant property search with monthly-rent and security-deposit range filters; owner listing CRUD and multi-image upload
- Tenant favourites, recently viewed listings, and rental enquiries
- Owner enquiry responses and tenant-owner messages
- Admin user controls, listing verification, correction requests, and property reports
- Role-aware dashboard aggregates and MongoDB-backed analytics

All protected API requests use `Authorization: Bearer <token>`. Admin accounts are provisioned through environment configuration rather than public registration.
