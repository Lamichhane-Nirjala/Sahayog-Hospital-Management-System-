# Sahayog Backend

Simple Express server for Sahayog authentication and user management.

## Setup

```bash
cd backend
npm install
npm run dev
```

Server runs on http://localhost:5000

## API Endpoints

- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /` - Health check

## Environment Variables

Create a `.env` file:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```
