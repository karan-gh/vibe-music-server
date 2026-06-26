# 🎵 VIBE Music Server 

Backend API for the VIBE Music Streaming Platform.

## Frontend Repository

https://github.com/karan-gh/vibe-music-client

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- ImageKit
- Multer

## Environment Variables

```env
MONGO_URI=
JWT_SECRET=
IMAGEKIT_PRIVATE_KEY=
FRONTEND_URL=
NODE_ENV=
```

## Run Locally

```bash
npm install
npm run dev
```

## API Endpoints

### Authentication

- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me

### Music

- POST /api/music/upload
- GET /api/music
- POST /api/music/create-album
- GET /api/music/albums