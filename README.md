# FinTrust Bank - Secure Digital Banking Management System

A complete, production-ready digital banking application with React frontend, Node.js backend, and PostgreSQL database support.

## Features

- **User Authentication** - Register, Login, JWT tokens, Forgot Password
- **Dashboard** - Account overview, balance, recent transactions
- **Check Balance** - Animated balance display in Indian Rupees (₹)
- **Fund Transfer** - Send money between accounts with validation
- **Transaction History** - Filter, paginate, and view all transactions
- **Admin Panel** - Manage users, accounts, freeze/unfreeze, analytics
- **Security** - Helmet, rate limiting, input validation, bcrypt hashing

## Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Frontend   | React 18, Tailwind CSS, Vite  |
| Backend    | Node.js, Express.js           |
| Database   | PostgreSQL (Aiven Cloud)      |
| Auth       | JWT, bcrypt                   |
| Animations | Framer Motion                 |

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Configure Environment

Edit `backend/.env` with your settings. For local development, the defaults work with the in-memory database.

For Aiven PostgreSQL, update:
```
AIVEN_HOST=your-host.aivencloud.com
AIVEN_PORT=12345
AIVEN_USER=avnadmin
AIVEN_PASSWORD=your-password
AIVEN_DATABASE=defaultdb
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser.

## Default Behavior

- New accounts start with ₹5,00,000.00 balance
- The app works immediately with an in-memory database
- Connect to Aiven PostgreSQL by updating the `.env` file
- Run `schema.sql` on your PostgreSQL instance for persistent storage

## API Endpoints

| Method | Endpoint                       | Description              | Auth     |
|--------|--------------------------------|--------------------------|----------|
| POST   | /api/auth/register             | Register new user        | No       |
| POST   | /api/auth/login                | Login                    | No       |
| POST   | /api/auth/forgot-password      | Request password reset   | No       |
| POST   | /api/auth/reset-password       | Reset password           | No       |
| GET    | /api/account                   | Get account details      | User     |
| GET    | /api/account/balance           | Check balance            | User     |
| POST   | /api/transactions/transfer     | Transfer funds           | User     |
| GET    | /api/transactions              | Get transaction history  | User     |
| GET    | /api/admin/users               | List all users           | Admin    |
| GET    | /api/admin/accounts            | List all accounts        | Admin    |
| GET    | /api/admin/analytics           | Dashboard analytics      | Admin    |
| PUT    | /api/admin/accounts/:id/freeze | Freeze account           | Admin    |
| PUT    | /api/admin/accounts/:id/unfreeze | Unfreeze account       | Admin    |
| DELETE | /api/admin/accounts/:id        | Delete account           | Admin    |

## Docker Deployment

```bash
docker-compose up --build
```

## Security Checklist

- [x] JWT authentication
- [x] bcrypt password hashing
- [x] Helmet security headers
- [x] Rate limiting
- [x] Input validation
- [x] CORS configuration
- [x] Environment-based secrets
- [x] SQL injection prevention
- [x] Account lockout after failed attempts
- [x] Audit logging
