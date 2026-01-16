# IIT News Portal

A full-stack Next.js application with a robust, production-ready JWT authentication system.

## Features

### Authentication & Security
- **JWT Authentication**: Short-lived Access Tokens (15m) and Long-lived Refresh Tokens (7d).
- **Secure Storage**: Tokens stored in HTTP-Only, Secure, SameSite=Lax cookies.
- **Token Rotation**: Refresh tokens are rotated on use to prevent replay attacks.
- **RBAC**: Role-Based Access Control (Admin vs User).
- **Middleware**: Edge-compatible middleware for protecting routes and verifying tokens.
- **Rate Limiting**: Custom in-memory rate limiter (100 reqs/min).
- **CORS**: Configured for API security.
- **Audit Logging**: Tracks critical actions (Login, Create News, Delete News) with IP tracking.
- **Soft Deletes**: News items are soft-deleted to preserve data history.
- **Password Reset**: Secure forgot/reset password flow (token-based).

### API Endpoints

#### Auth
- `POST /api/auth/register`: Register new user.
- `POST /api/auth/login`: Login (returns User object, sets cookies).
- `POST /api/auth/refresh`: Refresh access token using refresh token cookie.
- `POST /api/auth/logout`: Logout (clears cookies and DB token).
- `GET /api/auth/me`: Get current authenticated user.
- `POST /api/auth/forgot-password`: Request password reset token.
- `POST /api/auth/reset-password`: Reset password using token.

#### News
- `GET /api/news`: Public list of news (paginated, searchable).
- `POST /api/news`: Create news (Auth required).
- `PATCH /api/news/[id]`: Update news (Auth + Ownership/Admin required).
- `DELETE /api/news/[id]`: Soft delete news (Auth + Ownership/Admin required).
- `POST /api/news/[id]/comments`: Add comment (Auth required).

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: MongoDB (Mongoose)
- **Validation**: Zod
- **Auth**: JOSE / JWT
- **Deployment**: Docker / Docker Compose

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB

### Environment Variables
Create a `.env.local` file:
```env
MONGODB_URI=mongodb://localhost:27017/iitnews
JWT_SECRET=your_jwt_secret
REFRESH_SECRET=your_refresh_secret
```

### Run Locally
```bash
npm install
npm run dev
```

### Run with Docker
```bash
docker-compose up --build
```

## Testing
Run the linting and build checks:
```bash
npm run lint
npm run build
```

Run Auth Integration Test:
```bash
node scripts/test-auth.mjs
```
