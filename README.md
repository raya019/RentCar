# SewaMobil - Car Rental Application

A full-stack web application for car rental management with user authentication features, car catalog, rental booking, and integrated payment system.

---

## 📋 Table of Contents

- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [System Requirements](#system-requirements)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Contributing](#contributing)

---

## 🚗 Main Features

### For Users

- ✅ Registration and Login with JWT
- ✅ Browse available cars catalog
- ✅ View detailed car information
- ✅ Reserve/book cars with flexible dates
- ✅ Integrated payment system (Midtrans)
- ✅ User profile management
- ✅ Change password
- ✅ Upload avatar/profile photo
- ✅ Transaction/booking history

### For Admin

- ✅ Car data management (CRUD)
- ✅ Upload car images
- ✅ Manage car status (AVAILABLE/RENTED)
- ✅ View all user rentals
- ✅ User management

---

## 🛠️ Technology Stack

### Backend

- **Runtime**: Node.js (v20.19.0 or v22.12.0+)
- **Framework**: Express.js 5.1.0
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Payment Gateway**: Midtrans Client
- **File Upload**: Multer
- **Logging**: Winston
- **Validation**: Zod
- **Testing**: Jest & Supertest

### Frontend

- **Framework**: Vue 3
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Pinia
- **HTTP Client**: Axios
- **Routing**: Vue Router
- **Form Validation**: Vee-validate + Zod
- **UI Components**: Reka UI (Shadcn/ui for Vue)
- **Icons**: Lucide Vue Next
- **Notifications**: Vue Sonner

---

## 🚀 Installation and Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd RentCar
```

### 2. Setup Backend

```bash
cd backend/SewaMobil

# Install dependencies
npm install

# Setup database with Prisma
npx prisma migrate dev --name initial

# Seed database (optional)
npx prisma db seed
```

### 3. Setup Frontend

```bash
cd frontend/SewaMobil

# Install dependencies
npm install
```

---

## 🔐 Environment Configuration

### Backend - Create `.env` file in `backend/SewaMobil/`

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/sewamobil_db

# Server
PORT=3000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your_jwt_secret_key_here_min_32_chars

# Midtrans Payment Gateway
MIDTRANS_SERVER_KEY=your_midtrans_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_IS_PRODUCTION=false

# CORS
FRONTEND_URL=http://localhost:5173
```

### Frontend - Create `.env` file in `frontend/SewaMobil/`

```env
VITE_API_URL=http://localhost:3000
VITE_MIDTRANS_CLIENT_KEY=your_midtrans_client_key
```

---

## ▶️ Running the Application

### Development Mode

#### Terminal 1 - Backend Server

```bash
cd backend/SewaMobil
npm run dev
# Server will run at http://localhost:3000
```

#### Terminal 2 - Frontend Dev Server

```bash
cd frontend/SewaMobil
npm run dev
# Frontend will run at http://localhost:5173
```

### Production Build

#### Backend

```bash
cd backend/SewaMobil
# Ensure DATABASE_URL points to production database
npm start
```

#### Frontend

```bash
cd frontend/SewaMobil
npm run build
npm run preview
```

---

## 📡 API Documentation

### Authentication Endpoints

#### Register

```
POST /api/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login

```
POST /api/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Car Endpoints

#### Get All Cars

```
GET /api/getCar?page=1&size=10
```

#### Get Car Details

```
GET /api/getCarDetail/:id
```

### User/Auth Endpoints (Protected - Requires JWT)

#### Get Current User

```
GET /api/auth/current
Authorization: Bearer <token>
```

#### Update Profile

```
PUT /api/auth/current
Authorization: Bearer <token>
Content-Type: application/json

{
  "phone_number": "081234567890",
  "address": "Jl. Example No.1"
}
```

#### Update Avatar

```
PUT /api/auth/updateImage
Authorization: Bearer <token>
Content-Type: multipart/form-data

[avatar file]
```

#### Change Password

```
POST /api/auth/changePassword
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

#### Refresh Token

```
POST /api/auth/refreshtoken
Authorization: Bearer <token>
```

#### Logout

```
POST /api/auth/logout
Authorization: Bearer <token>
```

### Payment Endpoints (Protected)

```
POST /api/transaction/create
PUT /api/transaction/:id
GET /api/transaction
GET /api/transaction/:id
```

### Admin Endpoints (Protected - Admin Only)

```
GET    /api/admin/cars
POST   /api/admin/cars
PUT    /api/admin/cars/:id
DELETE /api/admin/cars/:id
POST   /api/admin/cars/:id/upload-image
```

---

## 🗄️ Database Schema

### Models

#### User

- `id` (UUID) - Primary Key
- `name` - User name
- `email` - Email (unique)
- `password` - Password (hashed)
- `phone_number` - Phone number (optional)
- `address` - Address (optional)
- `avatar` - Avatar URL
- `role` - ADMIN or USER
- `created_at`, `updated_at`

#### Car

- `id` (UUID) - Primary Key
- `name` - Car name
- `brand` - Car brand
- `year` - Production year
- `color` - Car color
- `license_car` - License plate (unique)
- `price` - Price per day (IDR)
- `thumbnail` - Thumbnail image URL
- `status` - AVAILABLE or RENTED
- `created_at`, `updated_at`

#### Rental

- `id` (UUID) - Primary Key
- `user_id` - Foreign Key to User
- `car_id` - Foreign Key to Car
- `start_date` - Rental start date
- `end_date` - Rental end date
- `total_price` - Total rental price (IDR)
- `created_at`, `updated_at`

#### Payment

- `id` (UUID) - Primary Key
- `rental_id` - Foreign Key to Rental
- `order_id` - Order ID from Midtrans
- `amount` - Payment amount (IDR)
- `status` - PENDING, PAID, FAILED, EXPIRED, or CANCELED
- `payment_type` - Payment type (credit_card, transfer, etc)
- `transaction_id` - Transaction ID from Midtrans
- `payment_date` - Payment date
- `created_at`, `updated_at`

#### CarImage

- `id` (UUID) - Primary Key
- `car_id` - Foreign Key to Car
- `image_url` - Image URL

#### Token

- `id` (UUID) - Primary Key
- `user_id` - Foreign Key to User
- `token` - JWT Token
- `expired_at` - Token expiration time
- `is_logged_out` - Logout flag

---

## 🔧 Common Commands

### Backend

```bash
# Development
npm run dev

# Prisma commands
npx prisma migrate dev
npx prisma migrate status
npx prisma studio
npx prisma generate

# Testing
npm test

# Seed database
npx prisma db seed
```

### Frontend

```bash
# Development
npm run dev

# Build
npm run build

# Linting
npm run lint

# Format code
npm run format

# Preview build
npm run preview
```

---

### Uploads Folder

- User avatars are stored in `backend/SewaMobil/uploads/avatars`
- Car images are stored in `backend/SewaMobil/uploads/cars`
- Ensure these folders have proper permissions

### Database Migrations

- All schema changes must go through Prisma migrations
- Do not edit `schema.prisma` without creating a migration
- Use `npx prisma migrate dev` for development

### JWT Token

- Tokens are stored in database for tracking
- Tokens can be logged out via `POST /api/auth/logout`
- Refresh token before expiration with `POST /api/auth/refreshtoken`

### Payment Integration

- Uses Midtrans as payment gateway
- Webhook callback handled in `PaymentCallback.vue`
- Test environment when `MIDTRANS_IS_PRODUCTION=false`

---
